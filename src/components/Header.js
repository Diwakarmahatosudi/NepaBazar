'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';
import LanguageToggle from './LanguageToggle';

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [showMegaMenu, setShowMegaMenu] = useState(false);
    const { totalItems, setIsOpen } = useCart();
    const { user, logout } = useAuth();
    const { t } = useLanguage();
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
            .then(res => res.json())
            .then(data => setCategories(data))
            .catch(err => console.error('Failed to load categories', err));
    }, []);

    return (
        <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
            <div className="header-inner">
                {/* Logo */}
                <Link href="/" className="logo-wrapper">
                    <span className="logo">NepaBazar</span>
                    <span className="logo-sub">Nepal's Premier Marketplace</span>
                </Link>

                {/* Categories Mega Menu Toggle */}
                <div
                    className="mega-menu-wrapper"
                    onMouseEnter={() => setShowMegaMenu(true)}
                    onMouseLeave={() => setShowMegaMenu(false)}
                >
                    <button className="mega-menu-trigger">
                        <span>☰</span> {t('categories')}
                    </button>

                    {showMegaMenu && (
                        <div className="mega-menu">
                            <div className="mega-menu-inner">
                                {categories.slice(0, 4).map(cat => (
                                    <div key={cat._id} className="mega-menu-col">
                                        <Link href={`/search?category=${cat._id}`}>
                                            <h3>{cat.icon} {cat.name}</h3>
                                        </Link>
                                        {cat.children?.map(sub => (
                                            <Link key={sub._id} href={`/search?category=${sub._id}`}>
                                                {sub.name}
                                            </Link>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Search */}
                <SearchBar />

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <LanguageToggle />
                    <ThemeToggle />

                    <button className="btn-icon" style={{ position: 'relative' }} onClick={() => setIsOpen(true)}>
                        🛒
                        {totalItems > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: '0',
                                right: '0',
                                background: 'var(--primary)',
                                color: 'white',
                                fontSize: '10px',
                                fontWeight: 'bold',
                                width: '18px',
                                height: '18px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '50%',
                            }}>
                                {totalItems > 99 ? '99+' : totalItems}
                            </span>
                        )}
                    </button>

                    {user ? (
                        <div className="user-menu" style={{ position: 'relative' }}>
                            <Link href="/dashboard" className="btn-icon">
                                {user.avatar ? (
                                    <img src={user.avatar} alt={user.name} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                                ) : (
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        background: 'var(--primary)',
                                        color: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold'
                                    }}>
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </Link>
                        </div>
                    ) : (
                        <>
                            <Link href="/auth/register-seller" className="btn btn-ghost btn-sm" style={{ color: 'var(--primary)', fontWeight: '600' }}>
                                Become a Seller
                            </Link>
                            <Link href="/auth/login" className="btn btn-primary btn-sm">
                                {t('login')}
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
