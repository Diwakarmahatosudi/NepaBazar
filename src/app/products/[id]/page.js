'use client';
import { useState, useEffect } from 'react';
import { useCart } from '../../../context/CartContext';
import { useLanguage } from '../../../context/LanguageContext';
import ProductCard from '../../../components/ProductCard';
import Link from 'next/link'; import { useParams } from 'next/navigation';

export default function ProductDetail() {
    const params = useParams();
    const id = params?.id;
    const { t } = useLanguage();
    const { addItem } = useCart();
    const [product, setProduct] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [reviews, setReviews] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qty, setQty] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedVariants, setSelectedVariants] = useState({});

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${id}`);
                if (!res.ok) throw new Error('Product not found');
                const data = await res.json();
                setProduct(data.product);
                setRecommendations(data.recommendations);

                // Fetch reviews
                const revRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/product/${data.product._id}`);
                const revData = await revRes.json();
                setReviews(revData);

                // Set default variants
                if (data.product.variants) {
                    const defaults = {};
                    data.product.variants.forEach(v => {
                        if (v.options.length > 0) {
                            defaults[v.name] = v.options[0];
                        }
                    });
                    setSelectedVariants(defaults);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="container" style={{ padding: 'var(--space-3xl) var(--space-lg)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2xl)' }}>
                    <div className="skeleton" style={{ height: '500px', borderRadius: 'var(--radius-lg)' }}></div>
                    <div>
                        <div className="skeleton" style={{ height: '40px', width: '80%', marginBottom: '20px' }}></div>
                        <div className="skeleton" style={{ height: '20px', width: '40%', marginBottom: '40px' }}></div>
                        <div className="skeleton" style={{ height: '200px', marginBottom: '20px' }}></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
                <h2>Product Not Found</h2>
                <Link href="/" className="btn btn-primary" style={{ marginTop: '20px' }}>Return Home</Link>
            </div>
        );
    }

    const currentPrice = product.isFlashSale && product.flashSalePrice
        ? product.flashSalePrice
        : product.price;

    let finalPrice = currentPrice;
    Object.values(selectedVariants).forEach(v => {
        if (v.priceModifier) finalPrice += v.priceModifier;
    });

    const handleAddToCart = () => {
        // Combine all selected variants into one string for simple cart handling
        const variantStr = Object.entries(selectedVariants)
            .map(([k, v]) => `${k}: ${v.label}`)
            .join(', ');

        const variantData = variantStr ? { name: 'Options', label: variantStr, value: variantStr } : null;

        // Override price if variants change it
        const productToAdd = { ...product, price: finalPrice };
        if (product.isFlashSale) productToAdd.flashSalePrice = finalPrice;

        addItem(productToAdd, qty, variantData);
    };

    return (
        <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
            {/* Breadcrumb */}
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
                <Link href="/">{t('home')}</Link>
                <span style={{ margin: '0 8px' }}>/</span>
                {product.category && (
                    <>
                        <Link href={`/search?category=${product.category._id}`}>{product.category.name}</Link>
                        <span style={{ margin: '0 8px' }}>/</span>
                    </>
                )}
                <span style={{ color: 'var(--text-primary)' }}>{product.name}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 'var(--space-3xl)' }}>

                {/* Images Area */}
                <div>
                    <div style={{
                        aspectRatio: '1',
                        borderRadius: 'var(--radius-lg)',
                        overflow: 'hidden',
                        background: 'var(--bg-tertiary)',
                        marginBottom: 'var(--space-md)',
                        border: '1px solid var(--border-color)',
                        position: 'relative'
                    }}>
                        <img
                            src={product.images?.[selectedImage]?.url || '/placeholder.jpg'}
                            alt={product.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        {product.isFlashSale && (
                            <span className="badge badge-flash" style={{ position: 'absolute', top: '16px', left: '16px', fontSize: '1rem', padding: '6px 12px' }}>
                                {t('flashSale')}
                            </span>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--space-sm)', overflowX: 'auto', paddingBottom: '8px' }}>
                        {product.images?.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => setSelectedImage(idx)}
                                style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: 'var(--radius-md)',
                                    border: `2px solid ${idx === selectedImage ? 'var(--primary)' : 'var(--border-color)'}`,
                                    overflow: 'hidden',
                                    flexShrink: 0
                                }}
                            >
                                <img src={img.url} alt={`Thumbnail ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info Area */}
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: 'var(--space-sm)', lineHeight: '1.2' }}>
                        {product.name}
                    </h1>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                        <div className="product-card-rating">
                            <div className="stars">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <span key={star} className={`star ${star <= Math.round(product.rating) ? 'filled' : ''}`}>★</span>
                                ))}
                            </div>
                            <span style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '600' }}>
                                {product.rating.toFixed(1)} {t('ratings')}
                            </span>
                        </div>
                        <span style={{ color: 'var(--text-tertiary)' }}>•</span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {product.sold} {t('sold')}
                        </span>
                        <span style={{ color: 'var(--text-tertiary)' }}>•</span>
                        <span style={{ fontSize: '0.9rem', color: product.stock > 0 ? 'var(--success)' : 'var(--error)', fontWeight: '600' }}>
                            {product.stock > 0 ? t('inStock') : t('outOfStock')} ({product.stock})
                        </span>
                    </div>

                    <div style={{
                        padding: 'var(--space-lg)',
                        background: 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-lg)',
                        marginBottom: 'var(--space-xl)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary)' }}>
                                NPR {finalPrice.toLocaleString()}
                            </span>
                            {product.comparePrice && product.comparePrice > finalPrice && (
                                <span style={{ textDecoration: 'line-through', color: 'var(--text-tertiary)', fontSize: '1.2rem' }}>
                                    NPR {product.comparePrice.toLocaleString()}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Variants */}
                    {product.variants?.map((variant) => (
                        <div key={variant.name} style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '8px' }}>
                                {variant.name}: <span style={{ color: 'var(--primary)' }}>{selectedVariants[variant.name]?.label}</span>
                            </h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {variant.options.map(opt => (
                                    <button
                                        key={opt.label}
                                        onClick={() => setSelectedVariants(prev => ({ ...prev, [variant.name]: opt }))}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: 'var(--radius-sm)',
                                            border: `1px solid ${selectedVariants[variant.name]?.label === opt.label ? 'var(--primary)' : 'var(--border-color)'}`,
                                            background: selectedVariants[variant.name]?.label === opt.label ? 'var(--primary-glow)' : 'var(--bg-card)',
                                            color: selectedVariants[variant.name]?.label === opt.label ? 'var(--primary)' : 'var(--text-primary)',
                                            fontWeight: selectedVariants[variant.name]?.label === opt.label ? '600' : '400',
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-card)',
                            overflow: 'hidden'
                        }}>
                            <button
                                onClick={() => setQty(Math.max(1, qty - 1))}
                                style={{ width: '48px', height: '48px', fontSize: '1.2rem', background: 'var(--bg-tertiary)' }}
                            >-</button>
                            <input
                                type="number"
                                value={qty}
                                onChange={(e) => setQty(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                                style={{ width: '60px', height: '48px', textAlign: 'center', border: 'none', background: 'transparent', fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)' }}
                                readOnly
                            />
                            <button
                                onClick={() => setQty(Math.min(product.stock, qty + 1))}
                                style={{ width: '48px', height: '48px', fontSize: '1.2rem', background: 'var(--bg-tertiary)' }}
                            >+</button>
                        </div>

                        <button
                            className="btn btn-primary"
                            style={{ flex: 1, height: '48px', fontSize: '1.1rem' }}
                            onClick={handleAddToCart}
                            disabled={product.stock === 0}
                        >
                            {product.stock === 0 ? t('outOfStock') : t('addToCart')}
                        </button>
                    </div>

                    {/* Delivery Info */}
                    <div style={{
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--space-md)',
                        background: 'var(--bg-card)',
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <span style={{ fontSize: '1.2rem' }}>🚚</span>
                            <div>
                                <p style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Standard Delivery</p>
                                <p>2-5 business days. Free for orders above NPR 5k.</p>
                            </div>
                        </div>
                        <div style={{ borderTop: '1px solid var(--border-color)', margin: '12px 0' }}></div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '1.2rem' }}>🛡️</span>
                            <div>
                                <p style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Return Policy</p>
                                <p>7-day easy returns for damaged items.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Tabs */}
            <div style={{ marginTop: 'var(--space-3xl)' }}>
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: 'var(--space-lg)' }}>
                    <button style={{ padding: '12px 24px', fontWeight: '600', color: 'var(--primary)', borderBottom: '2px solid var(--primary)' }}>
                        {t('description')}
                    </button>
                    <button style={{ padding: '12px 24px', fontWeight: '500', color: 'var(--text-secondary)' }}>
                        {t('specifications')}
                    </button>
                </div>

                <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
                    <p>{product.description}</p>

                    {product.specifications?.length > 0 && (
                        <div style={{ marginTop: 'var(--space-lg)' }}>
                            <h3 style={{ color: 'var(--text-primary)', marginBottom: '12px' }}>{t('specifications')}</h3>
                            <table style={{ width: '100%', maxWidth: '600px', borderCollapse: 'collapse' }}>
                                <tbody>
                                    {product.specifications.map((spec, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--border-color)', background: i % 2 === 0 ? 'var(--bg-tertiary)' : 'transparent' }}>
                                            <td style={{ padding: '10px 16px', fontWeight: '600', width: '40%' }}>{spec.key}</td>
                                            <td style={{ padding: '10px 16px' }}>{spec.value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Reviews Section */}
            {reviews && (
                <div style={{ marginTop: 'var(--space-3xl)' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: 'var(--space-lg)' }}>{t('reviews')}</h2>

                    <div className="card" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-xl)', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1))', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '1.5rem' }}>✨</span>
                            <h3 style={{ color: '#3B82F6', fontWeight: '700' }}>AI Review Summary</h3>
                        </div>
                        <p style={{ color: 'var(--text-secondary)' }}>{reviews.aiSummary || 'No reviews available to generate summary.'}</p>
                    </div>

                    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                        {reviews.reviews?.length > 0 ? reviews.reviews.map(review => (
                            <div key={review._id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--space-md)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.8rem' }}>
                                            {review.user?.name?.charAt(0) || 'U'}
                                        </div>
                                        <span style={{ fontWeight: '600' }}>{review.user?.name || 'User'}</span>
                                        {review.isVerifiedPurchase && <span className="badge" style={{ background: 'var(--success)', color: 'white', padding: '2px 6px', fontSize: '0.65rem' }}>Verified Purchase</span>}
                                    </div>
                                    <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="stars" style={{ marginBottom: '8px' }}>
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <span key={star} className={`star ${star <= review.rating ? 'filled' : ''}`}>★</span>
                                    ))}
                                </div>
                                {review.title && <h4 style={{ fontWeight: '600', marginBottom: '4px' }}>{review.title}</h4>}
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{review.comment}</p>
                            </div>
                        )) : (
                            <p style={{ color: 'var(--text-tertiary)' }}>No reviews yet. Be the first to review!</p>
                        )}
                    </div>
                </div>
            )}

            {/* Recommendations */}
            {recommendations?.length > 0 && (
                <div style={{ marginTop: 'var(--space-3xl)' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: 'var(--space-lg)' }}>{t('relatedProducts')}</h2>
                    <div className="product-grid">
                        {recommendations.slice(0, 4).map(product => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
