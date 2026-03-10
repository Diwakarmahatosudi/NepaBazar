'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../context/LanguageContext';
import Link from 'next/link';

export default function SearchBar() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const { t } = useLanguage();
    const router = useRouter();
    const wrapperRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const fetchResults = async () => {
            if (query.length < 2) {
                setResults([]);
                return;
            }
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/search/autocomplete?q=${encodeURIComponent(query)}`);
                const data = await res.json();
                setResults(data);
                setIsOpen(true);
            } catch (error) {
                console.error('Search error', error);
            }
        };

        const timeoutId = setTimeout(fetchResults, 300);
        return () => clearTimeout(timeoutId);
    }, [query]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            setIsOpen(false);
            router.push(`/search?q=${encodeURIComponent(query)}`);
        }
    };

    return (
        <div className="search-bar-wrapper" ref={wrapperRef}>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    className="search-bar"
                    placeholder={t('search')}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                />
                <button type="submit" className="search-btn">🔍</button>
            </form>

            {isOpen && results.length > 0 && (
                <div className="search-dropdown">
                    {results.map((product) => (
                        <Link
                            key={product._id}
                            href={`/products/${product.slug}`}
                            className="search-item"
                            onClick={() => setIsOpen(false)}
                        >
                            {product.images && product.images[0] && (
                                <img src={product.images[0].url} alt={product.name} />
                            )}
                            <div className="search-item-info">
                                <h4>{product.name}</h4>
                                <p>NPR {product.price}</p>
                            </div>
                        </Link>
                    ))}
                    <Link
                        href={`/search?q=${encodeURIComponent(query)}`}
                        className="search-item"
                        style={{ justifyContent: 'center', color: 'var(--primary)', fontWeight: '600' }}
                        onClick={() => setIsOpen(false)}
                    >
                        {t('viewAll')}
                    </Link>
                </div>
            )}
        </div>
    );
}
