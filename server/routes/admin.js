const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Dashboard stats
router.get('/dashboard', protect, admin, async (req, res) => {
    try {
        const [totalUsers, totalProducts, totalOrders, totalCategories] = await Promise.all([
            User.countDocuments(),
            Product.countDocuments({ isActive: true }),
            Order.countDocuments(),
            Category.countDocuments({ isActive: true }),
        ]);

        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('user', 'name email');

        const revenue = await Order.aggregate([
            { $match: { isPaid: true } },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]);

        const monthlySales = await Order.aggregate([
            { $match: { isPaid: true } },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    sales: { $sum: '$totalPrice' },
                    orders: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        const topProducts = await Product.find({ isActive: true })
            .sort({ sold: -1 })
            .limit(10)
            .select('name price sold rating images');

        const ordersByStatus = await Order.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);

        res.json({
            stats: { totalUsers, totalProducts, totalOrders, totalCategories, revenue: revenue[0]?.total || 0 },
            recentOrders,
            monthlySales,
            topProducts,
            ordersByStatus,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Manage users
router.get('/users', protect, admin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 20;
        const skip = (page - 1) * limit;
        const [users, total] = await Promise.all([
            User.find().select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
            User.countDocuments(),
        ]);
        res.json({ users, page, pages: Math.ceil(total / limit), total });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update user role
router.put('/users/:id/role', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        user.role = req.body.role;
        await user.save();
        res.json({ _id: user._id, name: user.name, role: user.role });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get pending products for review
router.get('/products/pending', protect, admin, async (req, res) => {
    try {
        const products = await Product.find({ status: 'pending' })
            .populate('category', 'name')
            .populate('seller', 'name email')
            .sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update product status (approve/reject)
router.put('/products/:id/status', protect, admin, async (req, res) => {
    try {
        const { status } = req.body;
        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        product.status = status;
        await product.save();
        res.json({ _id: product._id, status: product.status, name: product.name });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Manage all orders
router.get('/orders', protect, admin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 20;
        const skip = (page - 1) * limit;
        const filter = {};
        if (req.query.status) filter.status = req.query.status;

        const [orders, total] = await Promise.all([
            Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
            Order.countDocuments(filter),
        ]);
        res.json({ orders, page, pages: Math.ceil(total / limit), total });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Flash sale management
router.post('/flash-sale', protect, admin, async (req, res) => {
    try {
        const { productIds, salePrice, endDate } = req.body;
        await Product.updateMany(
            { _id: { $in: productIds } },
            { isFlashSale: true, flashSalePrice: salePrice, flashSaleEnd: new Date(endDate) }
        );
        res.json({ message: 'Flash sale created', count: productIds.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Analytics
router.get('/analytics', protect, admin, async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 30;
        const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        const dailyOrders = await Order.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    orders: { $sum: 1 },
                    revenue: { $sum: '$totalPrice' },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        const newUsers = await User.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        const topCategories = await Order.aggregate([
            { $unwind: '$items' },
            {
                $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'product' },
            },
            { $unwind: '$product' },
            {
                $group: {
                    _id: '$product.category',
                    revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
                    count: { $sum: '$items.quantity' },
                },
            },
            { $sort: { revenue: -1 } },
            { $limit: 10 },
        ]);

        res.json({ dailyOrders, newUsers, topCategories });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
