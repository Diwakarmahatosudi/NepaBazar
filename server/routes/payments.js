const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

// eSewa payment initiation (stub)
router.post('/esewa/initiate', protect, async (req, res) => {
    try {
        const { amount, orderId } = req.body;
        // In production, this would generate a signed form/redirect to eSewa
        const paymentData = {
            gateway: 'esewa',
            merchantId: process.env.ESEWA_MERCHANT_ID || 'EPAYTEST',
            amount,
            orderId,
            redirectUrl: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/payment/success`,
            failureUrl: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/payment/failure`,
            // eSewa test URL
            paymentUrl: 'https://uat.esewa.com.np/epay/main',
        };
        res.json(paymentData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// eSewa payment verification (stub)
router.post('/esewa/verify', protect, async (req, res) => {
    try {
        const { referenceId, amount, orderId } = req.body;
        // In production, verify with eSewa API
        console.log(`Verifying eSewa payment: ${referenceId} for order ${orderId}`);
        res.json({ verified: true, referenceId, orderId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Khalti payment initiation (stub)
router.post('/khalti/initiate', protect, async (req, res) => {
    try {
        const { amount, orderId, customerName, customerEmail } = req.body;
        // In production, this calls Khalti's API to create payment
        const paymentData = {
            gateway: 'khalti',
            pidx: `khalti_${Date.now()}_${orderId}`,
            amount: amount * 100, // Khalti uses paisa
            orderId,
            paymentUrl: `https://test-pay.khalti.com/?pidx=khalti_${Date.now()}_${orderId}`,
        };
        res.json(paymentData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Khalti payment verification (stub)
router.post('/khalti/verify', protect, async (req, res) => {
    try {
        const { pidx, orderId } = req.body;
        console.log(`Verifying Khalti payment: ${pidx} for order ${orderId}`);
        res.json({ verified: true, pidx, orderId, status: 'Completed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// COD (Cash on Delivery)
router.post('/cod', protect, async (req, res) => {
    try {
        const { orderId } = req.body;
        res.json({
            gateway: 'cod',
            orderId,
            status: 'confirmed',
            message: 'Cash on Delivery order confirmed. Pay upon delivery.',
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
