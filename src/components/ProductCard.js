'use client';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useState } from 'react';

export default function ProductCard({ product, isFlash = false }) {
    const { addItem } = useCart();
    const { user, getToken } = useAuth();
    const { t } = useLanguage();
    const [inWishlist, setInWishlist] = useState(
        user?.wishlist?.includes(product._id) || false
    );

    const discount = product.comparePrice
        ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
        : 0;

    const currentPrice = product.isFlashSale && product.flashSalePrice
        ? product.flashSalePrice
        : product.price;

    const toggleWishlist = async (e) => {
        e.preventDefault();
        if (!user) return alert('Please login to add to wishlist');

        try {
            const method = inWishlist ? 'DELETE' : 'POST';
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist/${product._id}`, {
                method,
                headers: { Authorization: `Bearer ${getToken()}` },
            });
            if (res.ok) setInWishlist(!inWishlist);
        } catch (error) {
            console.error('Wishlist error', error);
        }
    };

    const handleAdd = (e) => {
        e.preventDefault();
        if (product.variants && product.variants.length > 0) {
            // For simplified UX, add with first default variant, 
            // ideally would open a quick-view modal
            const defaultVariant = {
                name: product.variants[0].name,
                label: product.variants[0].options[0].label,
                value: product.variants[0].options[0].value
            };
            addItem(product, 1, defaultVariant);
        } else {
            addItem(product);
        }
    };

    const CardWrap = ({ children, className }) => (
        <Link href={`/products/${product.slug}`} className={className}>
            {children}
        </Link>
    );

    return (
        <CardWrap className={isFlash ? 'flash-product-card' : 'product-card'}>
            <div className="product-card-image">
                <img
                    src={product.images?.[0]?.url || '/placeholder.jpg'}
                    alt={product.name}
                    loading="lazy"
                />
                <div className="product-card-badges">
                    {product.isFlashSale && <span className="badge badge-flash">{t('flashSale')}</span>}
                    {discount > 0 && <span className="badge badge-sale">{discount}% {t('off')}</span>}
                    {product.isTrending && <span className="badge badge-trending">Hot</span>}
                </div>

                <div className="product-card-actions">
                    <button
                        className="product-card-action-btn"
                        onClick={toggleWishlist}
                        style={{ color: inWishlist ? 'var(--error)' : 'inherit' }}
                        title="Wishlist"
                    >
                        {inWishlist ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>

            <div className="product-card-info">
                {product.category?.name && (
                    <span className="product-card-category">{product.category.name}</span>
                )}
                <h3 className="product-card-name" title={product.name}>{product.name}</h3>

                <div className="product-card-rating">
                    <div className="stars">
                        {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} className={`star ${star <= Math.round(product.rating) ? 'filled' : ''}`}>
                                ★
                            </span>
                        ))}
                    </div>
                    <span className="product-card-rating-count">({product.numReviews})</span>
                </div>

                <div className="product-card-pricing">
                    <span className="product-card-price">NPR {currentPrice.toLocaleString()}</span>
                    {product.comparePrice && product.comparePrice > currentPrice && (
                        <span className="product-card-compare">NPR {product.comparePrice.toLocaleString()}</span>
                    )}
                </div>

                {isFlash && (
                    <div className="flash-progress">
                        <div
                            className="flash-progress-bar"
                            style={{ width: `${Math.min(100, (product.sold / (product.stock + product.sold)) * 100)}%` }}
                        ></div>
                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginTop: '4px', textAlign: 'right' }}>
                            {product.sold} {t('sold')}
                        </div>
                    </div>
                )}

                {!isFlash && (
                    <button
                        className="product-card-add"
                        onClick={handleAdd}
                        disabled={product.stock === 0}
                        style={{ opacity: product.stock === 0 ? 0.5 : '' }}
                    >
                        {product.stock === 0 ? t('outOfStock') : t('addToCart')}
                    </button>
                )}
            </div>
        </CardWrap>
    );
}
