'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '../../components/ProductCard';
import { useLanguage } from '../../context/LanguageContext';
import Link from 'next/link';

export default function SearchPage() {
    const searchParams = useSearchParams();
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    const trending = searchParams.get('trending');
    const featured = searchParams.get('featured');
    const flashSale = searchParams.get('flashSale');

    const { t } = useLanguage();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);

    // Filters
    const [sort, setSort] = useState('popular');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
            .then(res => res.json())
            .then(data => setCategories(data));
    }, []);

    useEffect(() => {
        const fetchResults = async () => {
            setLoading(true);
            try {
                let url = `${process.env.NEXT_PUBLIC_API_URL}/products?`;
                if (q) {
                    url = `${process.env.NEXT_PUBLIC_API_URL}/search?q=${encodeURIComponent(q)}&`;
                }

                const params = new URLSearchParams();
                if (cat) params.append('category', cat);
                if (trending) params.append('trending', 'true');
                if (featured) params.append('featured', 'true');
                if (flashSale) params.append('flashSale', 'true');
                if (sort) params.append('sort', sort);
                if (minPrice) params.append('minPrice', minPrice);
                if (maxPrice) params.append('maxPrice', maxPrice);

                url += params.toString();

                const res = await fetch(url);
                const data = await res.json();
                setProducts(data.products || data || []);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, [q, cat, trending, featured, flashSale, sort, minPrice, maxPrice]);

    return (
        <div className="container" style={{ padding: 'var(--space-xl) var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: '800' }}>
                    {q ? `Search results for "${q}"` :
                        cat ? `Category Results` :
                            flashSale ? 'Flash Sales' :
                                trending ? 'Trending Products' :
                                    featured ? 'Featured Products' :
                                        'All Products'}
                </h1>
                <div style={{ color: 'var(--text-secondary)' }}>
                    {products.length} {t('items')}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 4fr', gap: 'var(--space-2xl)' }}>
                {/* Filters Sidebar */}
                <div className="card" style={{ padding: 'var(--space-md)', alignSelf: 'start', position: 'sticky', top: '90px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: 'var(--space-md)' }}>Filters</h3>

                    <div style={{ marginBottom: 'var(--space-lg)' }}>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '8px', color: 'var(--text-secondary)' }}>Sort By</h4>
                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            className="input"
                        >
                            <option value="popular">Popularity</option>
                            <option value="rating">Top Rated</option>
                            <option value="newest">Newest First</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: 'var(--space-lg)' }}>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '8px', color: 'var(--text-secondary)' }}>Price Range (NPR)</h4>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <input
                                type="number"
                                placeholder="Min"
                                className="input"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                            />
                            <span style={{ color: 'var(--text-tertiary)' }}>-</span>
                            <input
                                type="number"
                                placeholder="Max"
                                className="input"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: 'var(--space-lg)' }}>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '8px', color: 'var(--text-secondary)' }}>Categories</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <Link
                                href={q ? `/search?q=${q}` : '/search'}
                                style={{ fontSize: '0.9rem', color: !cat ? 'var(--primary)' : 'var(--text-primary)', fontWeight: !cat ? '600' : '400' }}
                            >
                                All Categories
                            </Link>
                            {categories.slice(0, 8).map(c => (
                                <Link
                                    key={c._id}
                                    href={`/search?category=${c._id}${q ? `&q=${q}` : ''}`}
                                    style={{ fontSize: '0.9rem', color: cat === c._id ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: cat === c._id ? '600' : '400' }}
                                >
                                    {c.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <button
                        className="btn btn-secondary w-100"
                        style={{ width: '100%' }}
                        onClick={() => { setMinPrice(''); setMaxPrice(''); setSort('popular'); }}
                    >
                        Clear Filters
                    </button>
                </div>

                {/* Results Grid */}
                <div>
                    {loading ? (
                        <div className="product-grid">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="skeleton" style={{ height: '320px' }}></div>)}
                        </div>
                    ) : products.length > 0 ? (
                        <div className="product-grid">
                            {products.map(product => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '60px 20px', textAlign: 'center', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                            <p style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</p>
                            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '8px' }}>No products found</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search or filters to find what you're looking for.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
