'use client';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="footer">
            <div className="footer-grid">
                <div className="footer-brand">
                    <div className="logo">NepaBazar</div>
                    <p>{t('aboutDesc')}</p>
                    <div className="footer-socials">
                        <a href="#" className="social-btn">📱</a>
                        <a href="#" className="social-btn">📘</a>
                        <a href="#" className="social-btn">📸</a>
                        <a href="#" className="social-btn">🐦</a>
                    </div>
                </div>

                <div className="footer-col">
                    <h4>{t('quickLinks')}</h4>
                    <Link href="/">{t('home')}</Link>
                    <Link href="/search?featured=true">{t('featured')}</Link>
                    <Link href="/search?trending=true">{t('trending')}</Link>
                    <Link href="/search?flashSale=true">{t('flashSale')}</Link>
                </div>

                <div className="footer-col">
                    <h4>{t('customerService')}</h4>
                    <Link href="/dashboard">{t('myOrders')}</Link>
                    <Link href="/dashboard?tab=wishlist">{t('wishlist')}</Link>
                    <Link href="/contact">{t('contactUs')}</Link>
                    <Link href="/returns">{t('returnPolicy')}</Link>
                </div>

                <div className="footer-col">
                    <h4>{t('aboutUs')}</h4>
                    <Link href="/about">{t('aboutUs')}</Link>
                    <Link href="/careers">Careers</Link>
                    <Link href="/privacy">{t('privacyPolicy')}</Link>
                    <Link href="/terms">{t('termsOfService')}</Link>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} NepaBazar. {t('allRightsReserved')}.</p>
                <div className="payment-methods">
                    <span className="payment-icon" style={{ background: '#5C2D91' }}>eSewa</span>
                    <span className="payment-icon" style={{ background: '#5C2D91' }}>Khalti</span>
                    <span className="payment-icon" style={{ background: '#1A1F71' }}>Visa</span>
                    <span className="payment-icon" style={{ background: '#EB001B' }}>MasterCard</span>
                    <span className="payment-icon" style={{ background: '#00A650' }}>COD</span>
                </div>
            </div>
        </footer>
    );
}
