// Content-based product recommendation engine
const Product = require('../models/Product');

const getRecommendations = async (productId, limit = 8) => {
    try {
        const product = await Product.findById(productId);
        if (!product) return [];

        // Find similar products by category, tags, and price range
        const priceRange = product.price * 0.3;
        const recommendations = await Product.find({
            _id: { $ne: productId },
            isActive: true,
            $or: [
                { category: product.category },
                { tags: { $in: product.tags || [] } },
                { brand: product.brand },
                { price: { $gte: product.price - priceRange, $lte: product.price + priceRange } },
            ],
        })
            .sort({ rating: -1, sold: -1 })
            .limit(limit)
            .select('name slug price comparePrice images rating numReviews');

        return recommendations;
    } catch (error) {
        console.error('Recommendation error:', error);
        return [];
    }
};

const getPersonalizedRecommendations = async (userId, limit = 12) => {
    try {
        const Order = require('../models/Order');
        const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).limit(5);

        const purchasedProductIds = orders.flatMap(o => o.items.map(i => i.product));

        if (purchasedProductIds.length === 0) {
            return Product.find({ isActive: true, isFeatured: true })
                .sort({ rating: -1 })
                .limit(limit);
        }

        const purchasedProducts = await Product.find({ _id: { $in: purchasedProductIds } });
        const categories = [...new Set(purchasedProducts.map(p => p.category?.toString()))];
        const tags = [...new Set(purchasedProducts.flatMap(p => p.tags || []))];

        return Product.find({
            _id: { $nin: purchasedProductIds },
            isActive: true,
            $or: [
                { category: { $in: categories } },
                { tags: { $in: tags } },
            ],
        })
            .sort({ rating: -1, sold: -1 })
            .limit(limit);
    } catch (error) {
        console.error('Personalized recommendation error:', error);
        return [];
    }
};

const generateAISummary = (reviews) => {
    if (!reviews || reviews.length === 0) return 'No reviews yet.';

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const positiveCount = reviews.filter(r => r.rating >= 4).length;
    const negativeCount = reviews.filter(r => r.rating <= 2).length;

    const positiveKeywords = [];
    const negativeKeywords = [];

    const positiveWords = ['great', 'excellent', 'good', 'perfect', 'love', 'amazing', 'best', 'quality', 'fast', 'recommend'];
    const negativeWords = ['bad', 'poor', 'slow', 'broken', 'cheap', 'worst', 'terrible', 'disappointed', 'waste'];

    reviews.forEach(r => {
        const words = r.comment.toLowerCase().split(/\s+/);
        words.forEach(w => {
            if (positiveWords.includes(w)) positiveKeywords.push(w);
            if (negativeWords.includes(w)) negativeKeywords.push(w);
        });
    });

    let summary = `Based on ${reviews.length} reviews (avg ${avgRating.toFixed(1)}★): `;
    if (positiveCount > negativeCount) {
        summary += `${positiveCount} customers rated this positively. `;
        if (positiveKeywords.length) summary += `Customers praise: ${[...new Set(positiveKeywords)].slice(0, 3).join(', ')}. `;
    } else {
        summary += `Mixed reviews from customers. `;
    }
    if (negativeKeywords.length > 0) {
        summary += `Some concerns: ${[...new Set(negativeKeywords)].slice(0, 3).join(', ')}.`;
    }

    return summary;
};

module.exports = { getRecommendations, getPersonalizedRecommendations, generateAISummary };
