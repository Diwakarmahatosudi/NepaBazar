const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nepabazar';

const categories = [
    { name: 'Electronics', icon: '📱', description: 'Smartphones, laptops, gadgets', order: 1 },
    { name: 'Fashion', icon: '👗', description: 'Clothing, shoes, accessories', order: 2 },
    { name: 'Home & Living', icon: '🏠', description: 'Furniture, decor, kitchen', order: 3 },
    { name: 'Beauty & Health', icon: '💄', description: 'Skincare, makeup, wellness', order: 4 },
    { name: 'Sports & Outdoors', icon: '⚽', description: 'Sports gear, outdoor equipment', order: 5 },
    { name: 'Books & Stationery', icon: '📚', description: 'Books, notebooks, school supplies', order: 6 },
    { name: 'Groceries', icon: '🛒', description: 'Food, beverages, household essentials', order: 7 },
    { name: 'Baby & Kids', icon: '👶', description: 'Baby products, toys, children clothing', order: 8 },
];

const subCategories = {
    Electronics: ['Smartphones', 'Laptops', 'Tablets', 'Headphones', 'Cameras', 'Smart Watches'],
    Fashion: ['Men\'s Clothing', 'Women\'s Clothing', 'Shoes', 'Bags', 'Jewelry', 'Sunglasses'],
    'Home & Living': ['Furniture', 'Kitchen', 'Bedding', 'Lighting', 'Decor', 'Storage'],
    'Beauty & Health': ['Skincare', 'Makeup', 'Hair Care', 'Fragrances', 'Supplements', 'Personal Care'],
};

const sampleProducts = [
    { name: 'Samsung Galaxy S24 Ultra', price: 169999, comparePrice: 189999, description: 'Latest Samsung flagship with S Pen, 200MP camera, Snapdragon 8 Gen 3, 5000mAh battery. Experience the next level of Galaxy AI with circle search, live translate, and more.', brand: 'Samsung', tags: ['smartphone', 'samsung', 'flagship', '5G'], stock: 50, isFeatured: true, isTrending: true, rating: 4.7, numReviews: 234, sold: 1250, images: [{ url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600', alt: 'Samsung Galaxy S24 Ultra' }], specifications: [{ key: 'Display', value: '6.8" Dynamic AMOLED 2X' }, { key: 'Processor', value: 'Snapdragon 8 Gen 3' }, { key: 'RAM', value: '12GB' }, { key: 'Storage', value: '256GB' }, { key: 'Camera', value: '200MP + 50MP + 12MP + 10MP' }], variants: [{ name: 'Color', options: [{ label: 'Titanium Black', value: 'black', priceModifier: 0 }, { label: 'Titanium Gray', value: 'gray', priceModifier: 0 }, { label: 'Titanium Violet', value: 'violet', priceModifier: 5000 }] }, { name: 'Storage', options: [{ label: '256GB', value: '256', priceModifier: 0 }, { label: '512GB', value: '512', priceModifier: 20000 }] }] },
    { name: 'MacBook Air M3', price: 199999, comparePrice: 219999, description: 'Apple MacBook Air with M3 chip, 15.3" Liquid Retina display, 18-hour battery life, MagSafe charging. Supercharged by M3 for exceptional performance.', brand: 'Apple', tags: ['laptop', 'apple', 'macbook', 'ultrabook'], stock: 30, isFeatured: true, rating: 4.9, numReviews: 156, sold: 890, images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600', alt: 'MacBook Air M3' }], specifications: [{ key: 'Chip', value: 'Apple M3' }, { key: 'Display', value: '15.3" Liquid Retina' }, { key: 'RAM', value: '8GB unified' }, { key: 'Storage', value: '256GB SSD' }] },
    { name: 'Sony WH-1000XM5 Headphones', price: 42999, comparePrice: 49999, description: 'Industry-leading noise cancellation, 30-hour battery, crystal clear calls, multipoint connection. The best wireless headphones just got better.', brand: 'Sony', tags: ['headphones', 'wireless', 'noise-cancelling', 'sony'], stock: 100, isFeatured: true, isTrending: true, rating: 4.8, numReviews: 567, sold: 2340, images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', alt: 'Sony WH-1000XM5' }], isFlashSale: true, flashSalePrice: 35999, flashSaleEnd: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    { name: 'Nike Air Max 270 React', price: 18999, comparePrice: 22999, description: 'Combining two of Nike\'s best technologies for a comfortable, stylish sneaker. React foam midsole for incredible responsiveness.', brand: 'Nike', tags: ['shoes', 'sneakers', 'nike', 'sports'], stock: 75, isTrending: true, rating: 4.5, numReviews: 890, sold: 3200, images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', alt: 'Nike Air Max 270' }], isFlashSale: true, flashSalePrice: 14999, flashSaleEnd: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
    { name: 'The North Face Himalayan Parka', price: 34999, comparePrice: 42999, description: 'Premium 700-fill goose down insulated parka, perfect for Nepali winters. Waterproof DryVent outer shell, adjustable hood.', brand: 'The North Face', tags: ['jacket', 'winter', 'outdoor', 'fashion'], stock: 40, isFeatured: true, rating: 4.6, numReviews: 123, sold: 567, images: [{ url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600', alt: 'North Face Parka' }] },
    { name: 'iPad Air (M2)', price: 109999, comparePrice: 119999, description: 'Supercharged by M2 chip, 11-inch Liquid Retina display, works with Apple Pencil Pro, Magic Keyboard compatible.', brand: 'Apple', tags: ['tablet', 'apple', 'ipad', 'creative'], stock: 45, isFeatured: true, rating: 4.8, numReviews: 234, sold: 1100, images: [{ url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600', alt: 'iPad Air M2' }] },
    { name: 'Organic Nepali Tea Collection', price: 1499, comparePrice: 1999, description: 'Premium handpicked tea from Ilam, Nepal. Collection includes Green Tea, Black Tea, White Tea, and Oolong. 100% organic and sustainably sourced.', brand: 'Himali Organics', tags: ['tea', 'organic', 'nepali', 'gift'], stock: 200, isTrending: true, rating: 4.9, numReviews: 456, sold: 5600, images: [{ url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600', alt: 'Nepali Tea' }] },
    { name: 'Dhaka Topi - Premium Handwoven', price: 899, comparePrice: 1299, description: 'Authentic Nepali Dhaka Topi, handwoven by artisans from Palpa district. Perfect for festivals and traditional occasions.', brand: 'Nepal Crafts', tags: ['traditional', 'nepali', 'culture', 'hat'], stock: 150, isFeatured: true, rating: 4.7, numReviews: 89, sold: 1890, images: [{ url: 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?w=600', alt: 'Dhaka Topi' }] },
    { name: 'JBL Charge 5 Speaker', price: 17999, comparePrice: 21999, description: 'Portable Bluetooth speaker with powerful JBL Pro Sound, IP67 waterproof and dustproof, 20 hours playtime, with power bank feature.', brand: 'JBL', tags: ['speaker', 'bluetooth', 'portable', 'music'], stock: 60, isTrending: true, rating: 4.6, numReviews: 345, sold: 1560, images: [{ url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600', alt: 'JBL Speaker' }], isFlashSale: true, flashSalePrice: 13999, flashSaleEnd: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
    { name: 'Himalayan Singing Bowl Set', price: 3499, comparePrice: 4999, description: 'Authentic handcrafted Tibetan singing bowl from Nepal. Includes wooden mallet and cushion. Perfect for meditation and healing.', brand: 'Himalayan Crafts', tags: ['meditation', 'spiritual', 'handcraft', 'gift', 'nepali'], stock: 80, isFeatured: true, rating: 4.8, numReviews: 167, sold: 890, images: [{ url: 'https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?w=600', alt: 'Singing Bowl' }] },
    { name: 'Pashmina Shawl - Kashmir Blend', price: 5999, comparePrice: 8999, description: 'Luxurious hand-loomed Pashmina shawl with intricate Nepali patterns. 70% Pashmina, 30% Silk blend. Available in multiple colors.', brand: 'Everest Pashmina', tags: ['fashion', 'nepali', 'luxury', 'gift', 'handmade'], stock: 45, isFeatured: true, isTrending: true, rating: 4.9, numReviews: 234, sold: 2100, images: [{ url: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc64?w=600', alt: 'Pashmina Shawl' }] },
    { name: 'Canon EOS R50 Camera', price: 89999, comparePrice: 99999, description: 'Mirrorless camera with 24.2MP APS-C sensor, 4K video, advanced subject detection AF, and creative assist features.', brand: 'Canon', tags: ['camera', 'mirrorless', 'photography', 'canon'], stock: 25, rating: 4.6, numReviews: 78, sold: 234, images: [{ url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600', alt: 'Canon Camera' }] },
    { name: 'Khukuri - Traditional Nepali Knife', price: 2999, comparePrice: 3999, description: 'Handforged traditional Gurkha Khukuri from Dharan. Carbon steel blade with rosewood handle. Comes with leather sheath.', brand: 'Gurkha Crafts', tags: ['traditional', 'nepali', 'handcraft', 'collectible'], stock: 60, isTrending: true, rating: 4.7, numReviews: 189, sold: 1450, images: [{ url: 'https://images.unsplash.com/photo-1593642532400-2682810df593?w=600', alt: 'Khukuri' }] },
    { name: 'Samsung 55" Crystal 4K TV', price: 79999, comparePrice: 99999, description: 'Crystal Processor 4K, HDR10+, Smart TV powered by Tizen, AirSlim design. Crystal clear picture quality for immersive viewing.', brand: 'Samsung', tags: ['tv', 'samsung', '4k', 'smart-tv'], stock: 20, isFlashSale: true, flashSalePrice: 64999, flashSaleEnd: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), rating: 4.5, numReviews: 156, sold: 670, images: [{ url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600', alt: 'Samsung TV' }] },
    { name: 'Yoga Mat - Premium Cork', price: 3999, comparePrice: 5499, description: 'Eco-friendly cork yoga mat with natural rubber base. Non-slip, antimicrobial, 6mm thick. Perfect for yoga, pilates, and meditation.', brand: 'Zen Life', tags: ['yoga', 'fitness', 'eco-friendly', 'sports'], stock: 90, rating: 4.8, numReviews: 234, sold: 1670, images: [{ url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600', alt: 'Yoga Mat' }] },
    { name: 'Instant Pot Duo 7-in-1', price: 12999, comparePrice: 15999, description: 'Multi-use programmable pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker, and warmer. 6-quart capacity.', brand: 'Instant Pot', tags: ['kitchen', 'cooking', 'appliance', 'home'], stock: 35, isFeatured: true, isTrending: true, rating: 4.7, numReviews: 890, sold: 3400, images: [{ url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600', alt: 'Instant Pot' }] },
];

async function seed() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        const Category = require('../models/Category');
        const Product = require('../models/Product');
        const User = require('../models/User');

        await Category.deleteMany({});
        await Product.deleteMany({});
        await User.deleteMany({});

        // Create admin user
        const adminUser = await User.create({
            name: 'Admin',
            email: 'admin@nepabazar.com',
            password: 'admin123',
            role: 'admin',
            isVerified: true,
            gamification: { points: 500, streak: 30, level: 6, badges: [{ name: 'Admin', earnedAt: new Date(), icon: '👑' }] },
        });

        // Create demo buyer
        const buyerUser = await User.create({
            name: 'Ram Sharma',
            email: 'ram@example.com',
            password: 'buyer123',
            role: 'buyer',
            isVerified: true,
            address: { street: 'Thamel', city: 'Kathmandu', district: 'Kathmandu', province: 'Bagmati', postalCode: '44600' },
            gamification: { points: 150, streak: 7, level: 2, badges: [{ name: 'First Purchase', earnedAt: new Date(), icon: '🛍️' }] },
        });

        // Create seller
        const sellerUser = await User.create({
            name: 'Sita Electronics',
            email: 'seller@example.com',
            password: 'seller123',
            role: 'seller',
            isVerified: true,
        });

        console.log('✅ Users created');

        // Create main categories
        const createdCategories = {};
        for (const cat of categories) {
            const created = await Category.create(cat);
            createdCategories[cat.name] = created;
        }

        // Create subcategories
        for (const [parentName, subs] of Object.entries(subCategories)) {
            const parent = createdCategories[parentName];
            if (parent) {
                for (const subName of subs) {
                    await Category.create({ name: subName, parent: parent._id, order: 0 });
                }
            }
        }

        console.log('✅ Categories created');

        // Create products
        const electronicsCategory = createdCategories['Electronics'];
        const fashionCategory = createdCategories['Fashion'];
        const homeCategory = createdCategories['Home & Living'];
        const beautyCategory = createdCategories['Beauty & Health'];
        const sportsCategory = createdCategories['Sports & Outdoors'];
        const groceriesCategory = createdCategories['Groceries'];

        const categoryMap = {
            0: electronicsCategory, 1: electronicsCategory, 2: electronicsCategory, // Samsung, MacBook, Sony
            3: fashionCategory, 4: fashionCategory, // Nike, North Face
            5: electronicsCategory, // iPad
            6: groceriesCategory, // Tea
            7: fashionCategory, // Dhaka Topi
            8: electronicsCategory, // JBL
            9: homeCategory, // Singing Bowl
            10: fashionCategory, // Pashmina
            11: electronicsCategory, // Canon
            12: homeCategory, // Khukuri
            13: electronicsCategory, // Samsung TV
            14: sportsCategory, // Yoga Mat
            15: homeCategory, // Instant Pot
        };

        for (let i = 0; i < sampleProducts.length; i++) {
            await Product.create({
                ...sampleProducts[i],
                category: categoryMap[i]?._id || electronicsCategory._id,
                seller: sellerUser._id,
                status: 'approved',
            });
        }

        console.log('✅ Products created');
        console.log('\n🎉 Seed completed successfully!');
        console.log('\nTest Accounts:');
        console.log('  Admin: admin@nepabazar.com / admin123');
        console.log('  Buyer: ram@example.com / buyer123');
        console.log('  Seller: seller@example.com / seller123');

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
}

seed();
