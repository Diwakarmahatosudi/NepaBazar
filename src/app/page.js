'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import ProductCard from '../components/ProductCard';
import FlashSale from '../components/FlashSale';

export default function Home() {
  const { t } = useLanguage();
  const [data, setData] = useState({
    categories: [],
    flashSale: [],
    trending: [],
    featured: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, flashRes, trendingRes, featuredRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/flash-sale`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/trending`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/featured`)
        ]);

        setData({
          categories: await catRes.json(),
          flashSale: await flashRes.json(),
          trending: await trendingRes.json(),
          featured: await featuredRes.json(),
        });
      } catch (error) {
        console.error('Failed to load home data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: 'var(--space-2xl)' }}>
        <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-xl)', marginBottom: 'var(--space-2xl)' }}></div>
        <div className="product-grid">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton" style={{ height: '320px' }}></div>)}
        </div>
      </div>
    );
  }

  // Categories without parent (top level)
  const topCategories = data.categories.filter(c => !c.parent);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text animate-fade-in-up">
            <h1>
              {t('heroTitle').split(' ').slice(0, 1).join(' ')}{' '}
              <span>{t('heroTitle').split(' ').slice(1).join(' ')}</span>
            </h1>
            <p>{t('heroSubtitle')}</p>
            <Link href="/search" className="btn btn-primary btn-lg">
              {t('shopNow')} →
            </Link>

            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-value">50k+</div>
                <div className="hero-stat-label">Products</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">1M+</div>
                <div className="hero-stat-label">Customers</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">24h</div>
                <div className="hero-stat-label">Delivery</div>
              </div>
            </div>
          </div>

          <div className="hero-cards">
            {data.featured.slice(0, 4).map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <div className="categories-bar animate-fade-in">
        <div className="categories-list">
          {topCategories.map(cat => (
            <Link key={cat._id} href={`/search?category=${cat._id}`} className="category-chip">
              <span className="category-chip-icon">{cat.icon}</span>
              {cat.name}
            </Link>
          ))}
          <Link href="/categories" className="category-chip">
            <span className="category-chip-icon">🗂️</span>
            {t('allCategories')}
          </Link>
        </div>
      </div>

      <FlashSale products={data.flashSale} />

      <section className="container" style={{ padding: 'var(--space-3xl) var(--space-lg)' }}>
        <div className="section-header">
          <h2 className="section-title">{t('trending')}</h2>
          <Link href="/search?trending=true" className="btn btn-ghost">
            {t('viewAll')} →
          </Link>
        </div>
        <div className="product-grid">
          {data.trending.slice(0, 8).map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      <section className="container" style={{ padding: '0 var(--space-lg) var(--space-3xl)' }}>
        <div className="section-header">
          <h2 className="section-title"><span>{t('featured')}</span></h2>
          <Link href="/search?featured=true" className="btn btn-ghost">
            {t('viewAll')} →
          </Link>
        </div>
        <div className="product-grid">
          {data.featured.slice(0, 12).map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
