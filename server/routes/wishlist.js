const express = require('express');
const Wishlist = require('../models/Wishlist');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get user's wishlist
router.get('/', protect, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id })
            .populate('products', 'name slug price comparePrice images rating numReviews stock');
        if (!wishlist) wishlist = { products: [] };
        res.json(wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add to wishlist
router.post('/:productId', protect, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id });
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, products: [req.params.productId] });
        } else {
            if (!wishlist.products.includes(req.params.productId)) {
                wishlist.products.push(req.params.productId);
                await wishlist.save();
            }
        }
        res.json(wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Remove from wishlist
router.delete('/:productId', protect, async (req, res) => {
    try {
        const wishlist = await Wishlist.findOne({ user: req.user._id });
        if (wishlist) {
            wishlist.products = wishlist.products.filter(p => p.toString() !== req.params.productId);
            await wishlist.save();
        }
        res.json(wishlist || { products: [] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
