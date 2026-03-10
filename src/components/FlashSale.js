'use client';
import { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import { useLanguage } from '../context/LanguageContext';
import Link from 'next/link';

export default function FlashSale({ products }) {
    const { t } = useLanguage();
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        // Determine target time (earliest ending flash sale or fallback 12h)
        let targetTime = new Date().getTime() + 12 * 60 * 60 * 1000;

        if (products && products.length > 0) {
            const validEnds = products
                .map(p => new Date(p.flashSaleEnd).getTime())
                .filter(time => time > new Date().getTime());

            if (validEnds.length > 0) {
                targetTime = Math.min(...validEnds);
            }
        }

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const difference = targetTime - now;

            if (difference <= 0) {
                clearInterval(timer);
                setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
            } else {
                setTimeLeft({
                    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
                    seconds: Math.floor((difference % (1000 * 60)) / 1000),
                });
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [products]);

    if (!products || products.length === 0) return null;

    const pad = (num) => String(num).padStart(2, '0');

    return (
        <section className="flash-sale">
            <div className="container">
                <div className="flash-sale-header">
                    <div className="flash-sale-title">
                        <h2>{t('flashSale')}</h2>
                        <span className="lightning">⚡</span>
                        <div className="countdown">
                            <span className="countdown-label" style={{ alignSelf: 'center', marginRight: '4px', color: 'white' }}>{t('endsIn')}:</span>
                            <div className="countdown-item">
                                <span className="countdown-value">{pad(timeLeft.hours)}</span>
                                <span className="countdown-label">h</span>
                            </div>
                            <div className="countdown-item">
                                <span className="countdown-value">{pad(timeLeft.minutes)}</span>
                                <span className="countdown-label">m</span>
                            </div>
                            <div className="countdown-item">
                                <span className="countdown-value">{pad(timeLeft.seconds)}</span>
                                <span className="countdown-label">s</span>
                            </div>
                        </div>
                    </div>
                    <Link href="/search?flashSale=true" className="btn btn-ghost" style={{ color: 'white' }}>
                        {t('viewAll')} →
                    </Link>
                </div>

                <div className="flash-scroll">
                    {products.map(product => (
                        <ProductCard key={product._id} product={product} isFlash={true} />
                    ))}
                </div>
            </div>
        </section>
    );
}
