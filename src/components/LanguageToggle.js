'use client';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageToggle() {
    const { lang, toggleLanguage } = useLanguage();

    return (
        <button onClick={toggleLanguage} className="btn-icon font-semibold" aria-label="Toggle Language" style={{ fontSize: '0.9rem' }}>
            {lang === 'en' ? 'NE' : 'EN'}
        </button>
    );
}
