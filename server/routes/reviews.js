const express = require('express');
const Review = require('../models/Review');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { reviewValidation } = require('../middleware/validate');
const { generateAISummary } = require('../utils/recommendations');

const router = express.Router();

// Get reviews for product
router.get('/product/:productId', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const [reviews, total] = await Promise.all([
            Review.find({ product: req.params.productId })
                .populate('user', 'name avatar')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Review.countDocuments({ product: req.params.productId }),
        ]);

        const allReviews = await Review.find({ product: req.params.productId });
        const aiSummary = generateAISummary(allReviews);

        const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        allReviews.forEach(r => { ratingDistribution[r.rating]++; });

        res.json({
            reviews,
            page,
            pages: Math.ceil(total / limit),
            total,
            aiSummary,
            ratingDistribution,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create review
router.post('/:productId', protect, reviewValidation, async (req, res) => {
    try {
        const existing = await Review.findOne({ product: req.params.productId, user: req.user._id });
        if (existing) return res.status(400).json({ message: 'You already reviewed this product' });

        const review = await Review.create({
            product: req.params.productId,
            user: req.user._id,
            rating: req.body.rating,
            title: req.body.title,
            comment: req.body.comment,
            images: req.body.images || [],
        });

        // Update product rating
        const reviews = await Review.find({ product: req.params.productId });
        const product = await Product.findById(req.params.productId);
        product.numReviews = reviews.length;
        product.rating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        product.aiSummary = generateAISummary(reviews);
        await product.save();

        // Award review points
        const User = require('../models/User');
        const user = await User.findById(req.user._id);
        if (user) {
            user.gamification.points += 10;
            const reviewCount = await Review.countDocuments({ user: req.user._id });
            if (reviewCount >= 5 && !user.gamification.badges.find(b => b.name === 'Reviewer')) {
                user.gamification.badges.push({ name: 'Reviewer', earnedAt: new Date(), icon: '✍️' });
            }
            await user.save();
        }

        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Mark review as helpful
router.put('/:id/helpful', async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });
        review.helpful += 1;
        await review.save();
        res.json({ helpful: review.helpful });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
