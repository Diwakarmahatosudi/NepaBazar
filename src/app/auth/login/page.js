'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import Link from 'next/link';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirect = searchParams.get('redirect') || '/dashboard';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.message || 'Login failed');

            login(data);
            router.push(redirect);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl)' }}>
            <div className="card" style={{ padding: 'var(--space-2xl)', width: '100%', maxWidth: '440px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-xl)' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', textAlign: 'center', marginBottom: 'var(--space-lg)' }}>Welcome Back</h1>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)' }}>
                    Sign in to your NepaBazar account
                </p>

                {error && (
                    <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-lg)', fontSize: '0.9rem', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Email Address</label>
                        <input
                            type="email"
                            required
                            className="input"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="ram@example.com"
                        />
                    </div>

                    <div style={{ marginBottom: 'var(--space-xl)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <label style={{ fontSize: '0.9rem', fontWeight: '500' }}>Password</label>
                            <a href="#" style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>Forgot password?</a>
                        </div>
                        <input
                            type="password"
                            required
                            className="input"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', height: '48px', fontSize: '1.1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div style={{ marginTop: 'var(--space-xl)', textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    Don't have an account? <Link href="/auth/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>Sign up</Link>
                </div>

                {/* Test Accounts Info */}
                <div style={{ marginTop: 'var(--space-2xl)', padding: 'var(--space-md)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <p style={{ fontWeight: '600', marginBottom: '8px' }}>Demo Accounts:</p>
                    <ul style={{ paddingLeft: '16px' }}>
                        <li>Admin: admin@nepabazar.com / admin123</li>
                        <li>Buyer: ram@example.com / buyer123</li>
                        <li>Seller: seller@example.com / seller123</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
