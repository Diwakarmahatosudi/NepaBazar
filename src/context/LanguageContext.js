'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
    en: {
        home: 'Home',
        categories: 'Categories',
        flashSale: 'Flash Sale',
        trending: 'Trending Now',
        featured: 'Featured Products',
        recommended: 'Recommended For You',
        search: 'Search products, brands, categories...',
        addToCart: 'Add to Cart',
        buyNow: 'Buy Now',
        viewAll: 'View All',
        cart: 'Cart',
        checkout: 'Checkout',
        myOrders: 'My Orders',
        wishlist: 'Wishlist',
        profile: 'Profile',
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        freeShipping: 'Free shipping on orders above NPR 5,000',
        heroTitle: 'Shop Nepal\'s Best Deals',
        heroSubtitle: 'Discover thousands of products from local and international brands with unbeatable prices and lightning-fast delivery.',
        shopNow: 'Shop Now',
        allCategories: 'All Categories',
        price: 'Price',
        reviews: 'Reviews',
        inStock: 'In Stock',
        outOfStock: 'Out of Stock',
        description: 'Description',
        specifications: 'Specifications',
        relatedProducts: 'Related Products',
        continueShopping: 'Continue Shopping',
        subtotal: 'Subtotal',
        shipping: 'Shipping',
        tax: 'Tax (13% VAT)',
        total: 'Total',
        orderPlaced: 'Order Placed!',
        trackOrder: 'Track Order',
        paymentMethods: 'Payment Methods',
        dashboard: 'Dashboard',
        points: 'Points',
        level: 'Level',
        streak: 'Day Streak',
        badges: 'Badges',
        welcome: 'Welcome back',
        newArrivals: 'New Arrivals',
        bestSellers: 'Best Sellers',
        deals: 'Today\'s Deals',
        support: 'Customer Support',
        chatWithUs: 'Chat with us',
        aboutUs: 'About NepaBazar',
        aboutDesc: 'Nepal\'s premier online marketplace bringing you the best products from local and global brands.',
        quickLinks: 'Quick Links',
        customerService: 'Customer Service',
        contactUs: 'Contact Us',
        returnPolicy: 'Return Policy',
        faqs: 'FAQs',
        privacyPolicy: 'Privacy Policy',
        termsOfService: 'Terms of Service',
        followUs: 'Follow Us',
        newsletter: 'Newsletter',
        allRightsReserved: 'All rights reserved',
        endsIn: 'Ends in',
        off: 'OFF',
        sold: 'sold',
        ratings: 'ratings',
        items: 'items',
        emptyCart: 'Your cart is empty',
        startShopping: 'Start Shopping',
        proceedToCheckout: 'Proceed to Checkout',
    },
    ne: {
        home: 'गृहपृष्ठ',
        categories: 'श्रेणीहरू',
        flashSale: 'फ्ल्यास सेल',
        trending: 'ट्रेन्डिङ',
        featured: 'विशेष उत्पादनहरू',
        recommended: 'तपाईंको लागि सिफारिस',
        search: 'उत्पादन, ब्राण्ड, श्रेणी खोज्नुहोस्...',
        addToCart: 'कार्टमा थप्नुहोस्',
        buyNow: 'अहिले किन्नुहोस्',
        viewAll: 'सबै हेर्नुहोस्',
        cart: 'कार्ट',
        checkout: 'चेकआउट',
        myOrders: 'मेरो अर्डरहरू',
        wishlist: 'इच्छासूची',
        profile: 'प्रोफाइल',
        login: 'लग इन',
        register: 'दर्ता',
        logout: 'लग आउट',
        freeShipping: 'रु ५,००० माथिको अर्डरमा निःशुल्क ढुवानी',
        heroTitle: 'नेपालका सर्वोत्तम डिलहरू',
        heroSubtitle: 'स्थानीय र अन्तर्राष्ट्रिय ब्राण्डका हजारौं उत्पादनहरू अझ सस्तो मूल्यमा पाउनुहोस्।',
        shopNow: 'अहिले किनमेल गर्नुहोस्',
        allCategories: 'सबै श्रेणीहरू',
        price: 'मूल्य',
        reviews: 'समीक्षाहरू',
        inStock: 'स्टकमा छ',
        outOfStock: 'स्टकमा छैन',
        description: 'विवरण',
        specifications: 'विशेषताहरू',
        relatedProducts: 'सम्बन्धित उत्पादनहरू',
        continueShopping: 'किनमेल जारी राख्नुहोस्',
        subtotal: 'उप-जम्मा',
        shipping: 'ढुवानी',
        tax: 'कर (१३% भ्याट)',
        total: 'जम्मा',
        orderPlaced: 'अर्डर राखियो!',
        trackOrder: 'अर्डर ट्र्याक',
        paymentMethods: 'भुक्तानी विधिहरू',
        dashboard: 'ड्यासबोर्ड',
        points: 'अंकहरू',
        level: 'स्तर',
        streak: 'दिन स्ट्रिक',
        badges: 'ब्याजहरू',
        welcome: 'स्वागत छ',
        newArrivals: 'नयाँ आगमन',
        bestSellers: 'सबैभन्दा बिक्री',
        deals: 'आजको डिल',
        support: 'ग्राहक सहयोग',
        chatWithUs: 'हामीसँग कुरा गर्नुहोस्',
        aboutUs: 'NepaBazar बारेमा',
        aboutDesc: 'नेपालको प्रमुख अनलाइन बजार।',
        quickLinks: 'द्रुत लिंकहरू',
        customerService: 'ग्राहक सेवा',
        contactUs: 'सम्पर्क गर्नुहोस्',
        returnPolicy: 'फिर्ता नीति',
        faqs: 'प्रश्नहरू',
        privacyPolicy: 'गोपनीयता नीति',
        termsOfService: 'सेवाका सर्तहरू',
        followUs: 'फलो गर्नुहोस्',
        newsletter: 'न्युजलेटर',
        allRightsReserved: 'सर्वाधिकार सुरक्षित',
        endsIn: 'समाप्ति',
        off: 'छुट',
        sold: 'बिक्री',
        ratings: 'मूल्याङ्कन',
        items: 'वस्तुहरू',
        emptyCart: 'तपाईंको कार्ट खाली छ',
        startShopping: 'किनमेल सुरु गर्नुहोस्',
        proceedToCheckout: 'चेकआउटमा जानुहोस्',
    },
};

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState('en');

    useEffect(() => {
        const saved = localStorage.getItem('nepabazar-lang') || 'en';
        setLang(saved);
    }, []);

    const toggleLanguage = () => {
        const next = lang === 'en' ? 'ne' : 'en';
        setLang(next);
        localStorage.setItem('nepabazar-lang', next);
    };

    const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

    return (
        <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export const useLanguage = () => useContext(LanguageContext);
