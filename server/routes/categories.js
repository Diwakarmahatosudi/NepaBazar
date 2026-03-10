const express = require('express');
const Category = require('../models/Category');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Get all categories (tree structure)
router.get('/', async (req, res) => {
    try {
        const categories = await Category.find({ isActive: true }).sort({ order: 1 });

        // Build tree
        const tree = [];
        const map = {};
        categories.forEach(cat => { map[cat._id] = { ...cat.toObject(), children: [] }; });
        categories.forEach(cat => {
            if (cat.parent && map[cat.parent]) {
                map[cat.parent].children.push(map[cat._id]);
            } else {
                tree.push(map[cat._id]);
            }
        });

        res.json(tree);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get category by slug
router.get('/:slug', async (req, res) => {
    try {
        const category = await Category.findOne({ slug: req.params.slug, isActive: true });
        if (!category) return res.status(404).json({ message: 'Category not found' });

        const children = await Category.find({ parent: category._id, isActive: true });
        res.json({ ...category.toObject(), children });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create category (admin)
router.post('/', protect, admin, async (req, res) => {
    try {
        const category = await Category.create(req.body);
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update category (admin)
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete category (admin)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        await Category.findByIdAndUpdate(req.params.id, { isActive: false });
        res.json({ message: 'Category removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
