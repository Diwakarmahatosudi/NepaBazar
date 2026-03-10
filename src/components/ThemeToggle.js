'use client';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button onClick={toggleTheme} className="btn-icon" aria-label="Toggle Theme">
            {theme === 'light' ? '🌙' : '☀️'}
        </button>
    );
}
