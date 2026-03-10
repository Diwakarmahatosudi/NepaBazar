const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { sendOrderConfirmation, sendShippingUpdate } = require('../utils/email');

const router = express.Router();

// Create order
router.post('/', protect, async (req, res) => {
    try {
        const { items, shippingAddress, paymentMethod, couponCode } = req.body;
        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        // Verify stock and calculate prices
        let itemsPrice = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findById(item.product);
            if (!product) return res.status(404).json({ message: `Product not found: ${item.product}` });
            if (product.stock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
            }

            const price = product.isFlashSale && product.flashSalePrice ? product.flashSalePrice : product.price;
            itemsPrice += price * item.quantity;
            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.images[0]?.url || '',
                price,
                quantity: item.quantity,
                variant: item.variant,
            });

            // Decrease stock
            product.stock -= item.quantity;
            product.sold += item.quantity;
            await product.save();
        }

        const shippingPrice = itemsPrice > 5000 ? 0 : 150;
        const taxPrice = Math.round(itemsPrice * 0.13);
        let discount = 0;
        // Simple coupon system
        if (couponCode === 'WELCOME10') discount = Math.round(itemsPrice * 0.1);
        if (couponCode === 'NEPAL20') discount = Math.round(itemsPrice * 0.2);

        const totalPrice = itemsPrice + shippingPrice + taxPrice - discount;

        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            taxPrice,
            totalPrice,
            discount,
            couponCode,
            isPaid: paymentMethod === 'cod' ? false : true,
            paidAt: paymentMethod === 'cod' ? null : Date.now(),
            estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        });

        // Award gamification points
        const User = require('../models/User');
        const user = await User.findById(req.user._id);
        if (user) {
            user.gamification.points += Math.floor(totalPrice / 100);
            user.gamification.level = Math.floor(user.gamification.points / 100) + 1;

            // Badge check
            const orderCount = await Order.countDocuments({ user: req.user._id });
            if (orderCount === 1 && !user.gamification.badges.find(b => b.name === 'First Purchase')) {
                user.gamification.badges.push({ name: 'First Purchase', earnedAt: new Date(), icon: '🛍️' });
            }
            if (orderCount >= 10 && !user.gamification.badges.find(b => b.name === 'Loyal Shopper')) {
                user.gamification.badges.push({ name: 'Loyal Shopper', earnedAt: new Date(), icon: '⭐' });
            }
            await user.save();
        }

        // Send email
        sendOrderConfirmation(req.user.email, order);

        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get user orders
router.get('/my', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .populate('items.product', 'name images slug');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get order by ID
router.get('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('items.product', 'name images slug');
        if (!order) return res.status(404).json({ message: 'Order not found' });
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update order status (admin)
router.put('/:id/status', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        order.status = req.body.status;
        if (req.body.trackingNumber) order.trackingNumber = req.body.trackingNumber;

        if (req.body.status === 'delivered') {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
        }
        if (req.body.status === 'shipped') {
            sendShippingUpdate(req.user.email, order);
        }

        const updated = await order.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
