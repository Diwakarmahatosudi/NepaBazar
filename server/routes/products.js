const express = require('express');
const Product = require('../models/Product');
const { protect, seller } = require('../middleware/auth');
const { productValidation } = require('../middleware/validate');
const { getRecommendations } = require('../utils/recommendations');

const router = express.Router();

// Get all products with pagination, filtering, sorting
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = { isActive: true, status: 'approved' };
        if (req.query.category) filter.category = req.query.category;
        if (req.query.brand) filter.brand = req.query.brand;
        if (req.query.minPrice || req.query.maxPrice) {
            filter.price = {};
            if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice);
            if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice);
        }
        if (req.query.rating) filter.rating = { $gte: parseFloat(req.query.rating) };
        if (req.query.flashSale === 'true') filter.isFlashSale = true;
        if (req.query.featured === 'true') filter.isFeatured = true;
        if (req.query.trending === 'true') filter.isTrending = true;

        let sortBy = { createdAt: -1 };
        if (req.query.sort === 'price_asc') sortBy = { price: 1 };
        else if (req.query.sort === 'price_desc') sortBy = { price: -1 };
        else if (req.query.sort === 'rating') sortBy = { rating: -1 };
        else if (req.query.sort === 'popular') sortBy = { sold: -1 };
        else if (req.query.sort === 'newest') sortBy = { createdAt: -1 };

        const [products, total] = await Promise.all([
            Product.find(filter).populate('category', 'name slug').sort(sortBy).skip(skip).limit(limit),
            Product.countDocuments(filter),
        ]);

        res.json({
            products,
            page,
            pages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get featured products
router.get('/featured', async (req, res) => {
    try {
        const products = await Product.find({ isFeatured: true, isActive: true, status: 'approved' })
            .populate('category', 'name slug')
            .sort({ rating: -1 })
            .limit(12);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get flash sale products
router.get('/flash-sale', async (req, res) => {
    try {
        const products = await Product.find({
            isFlashSale: true,
            isActive: true,
            status: 'approved',
            flashSaleEnd: { $gte: new Date() },
        })
            .populate('category', 'name slug')
            .sort({ flashSaleEnd: 1 })
            .limit(20);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get trending products
router.get('/trending', async (req, res) => {
    try {
        const products = await Product.find({ isTrending: true, isActive: true, status: 'approved' })
            .populate('category', 'name slug')
            .sort({ sold: -1 })
            .limit(12);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    try {
        const isObjectId = req.params.id.match(/^[0-9a-fA-F]{24}$/);
        const query = isObjectId ? { _id: req.params.id } : { slug: req.params.id };
        const product = await Product.findOne(query).populate('category', 'name slug').populate('seller', 'name');
        if (!product) return res.status(404).json({ message: 'Product not found' });

        // Increment views
        product.views += 1;
        await product.save();

        // Get recommendations
        const recommendations = await getRecommendations(product._id);

        res.json({ product, recommendations });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create product (seller/admin)
router.post('/', protect, seller, productValidation, async (req, res) => {
    try {
        // Enforce pending status unless admin
        const status = req.user.role === 'admin' ? 'approved' : 'pending';
        const product = await Product.create({ ...req.body, seller: req.user._id, status });
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update product
router.put('/:id', protect, seller, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        Object.assign(product, req.body);
        const updated = await product.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete product
router.delete('/:id', protect, seller, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        product.isActive = false;
        await product.save();
        res.json({ message: 'Product removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
