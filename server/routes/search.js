const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// Full-text search with autocomplete
router.get('/', async (req, res) => {
    try {
        const { q, category, minPrice, maxPrice, rating, sort, page = 1, limit = 20 } = req.query;

        if (!q) return res.status(400).json({ message: 'Search query is required' });

        const filter = {
            isActive: true,
            $text: { $search: q },
        };

        if (category) filter.category = category;
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = parseFloat(minPrice);
            if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
        }
        if (rating) filter.rating = { $gte: parseFloat(rating) };

        let sortBy = { score: { $meta: 'textScore' } };
        if (sort === 'price_asc') sortBy = { price: 1 };
        else if (sort === 'price_desc') sortBy = { price: -1 };
        else if (sort === 'rating') sortBy = { rating: -1 };
        else if (sort === 'popular') sortBy = { sold: -1 };

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [products, total] = await Promise.all([
            Product.find(filter, { score: { $meta: 'textScore' } })
                .populate('category', 'name slug')
                .sort(sortBy)
                .skip(skip)
                .limit(parseInt(limit)),
            Product.countDocuments(filter),
        ]);

        res.json({
            products,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            total,
            query: q,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Autocomplete suggestions
router.get('/autocomplete', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.length < 2) return res.json([]);

        const products = await Product.find({
            isActive: true,
            name: { $regex: q, $options: 'i' },
        })
            .select('name slug images price')
            .limit(8);

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
