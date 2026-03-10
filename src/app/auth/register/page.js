'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import Link from 'next/link';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.message || 'Registration failed');

            login(data);
            router.push('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl)' }}>
            <div className="card" style={{ padding: 'var(--space-2xl)', width: '100%', maxWidth: '440px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-xl)' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', textAlign: 'center', marginBottom: 'var(--space-lg)' }}>Create Account</h1>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)' }}>
                    Join NepaBazar and get access to exclusive deals
                </p>

                {error && (
                    <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-lg)', fontSize: '0.9rem', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Full Name</label>
                        <input type="text" required className="input" value={name} onChange={e => setName(e.target.value)} />
                    </div>

                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Email Address</label>
                        <input type="email" required className="input" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>

                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Password</label>
                        <input type="password" required className="input" value={password} onChange={e => setPassword(e.target.value)} minLength="6" />
                    </div>

                    <div style={{ marginBottom: 'var(--space-xl)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Confirm Password</label>
                        <input type="password" required className="input" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength="6" />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '48px', fontSize: '1.1rem' }} disabled={loading}>
                        {loading ? 'Creating...' : 'Create Account'}
                    </button>
                </form>

                <div style={{ marginTop: 'var(--space-xl)', textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    Already have an account? <Link href="/auth/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
}
