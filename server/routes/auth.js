const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerValidation, loginValidation } = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const router = express.Router();

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '30d' });
};

// Register
router.post('/register', registerValidation, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const user = await User.create({ name, email, password, role: role || 'buyer' });
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Login
router.post('/login', loginValidation, async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Update gamification streak
        const now = new Date();
        const lastLogin = user.gamification.lastLogin;
        if (lastLogin) {
            const diffHours = (now - lastLogin) / (1000 * 60 * 60);
            if (diffHours < 48) {
                user.gamification.streak += 1;
            } else {
                user.gamification.streak = 1;
            }
        } else {
            user.gamification.streak = 1;
        }
        user.gamification.lastLogin = now;
        user.gamification.points += 5;

        // Level up every 100 points
        user.gamification.level = Math.floor(user.gamification.points / 100) + 1;

        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            gamification: user.gamification,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get profile
router.get('/profile', protect, async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
});

// Update profile
router.put('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.name = req.body.name || user.name;
        user.phone = req.body.phone || user.phone;
        user.avatar = req.body.avatar || user.avatar;
        user.language = req.body.language || user.language;
        if (req.body.address) user.address = { ...user.address, ...req.body.address };
        if (req.body.password) user.password = req.body.password;

        const updated = await user.save();
        res.json({
            _id: updated._id,
            name: updated.name,
            email: updated.email,
            role: updated.role,
            phone: updated.phone,
            address: updated.address,
            gamification: updated.gamification,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
