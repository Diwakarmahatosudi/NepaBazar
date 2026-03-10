'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import Link from 'next/link';

export default function RegisterSeller() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [businessName, setBusinessName] = useState('');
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
            // Register with forced role: 'seller'
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Notice we attach role explicitly here to the backend
                body: JSON.stringify({ name: businessName || name, email, password, role: 'seller' })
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
        <div style={{ minHeight: '85vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl)', background: 'linear-gradient(135deg, var(--bg-primary) 0%, rgba(255, 107, 53, 0.05) 100%)' }}>
            <div className="card" style={{ padding: 'var(--space-2xl)', width: '100%', maxWidth: '500px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-xl)', borderTop: '4px solid var(--primary)' }}>
                <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
                    <span style={{ display: 'inline-block', padding: '8px 16px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: '700', marginBottom: '12px' }}>
                        SELLER PORTAL
                    </span>
                    <h1 style={{ fontSize: '2rem', fontWeight: '900', letterSpacing: '-0.02em', lineHeight: '1.2' }}>Sell on NepaBazar</h1>
                </div>

                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)', fontSize: '1.05rem' }}>
                    Reach massive audiences and grow your business across Nepal.
                </p>

                {error && (
                    <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', borderLeft: '4px solid var(--error)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-lg)', fontSize: '0.9rem', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Business/Store Name</label>
                        <input type="text" required className="input" placeholder="e.g. Kathmandu Electronics" value={businessName} onChange={e => setBusinessName(e.target.value)} />
                    </div>

                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Your Full Name</label>
                        <input type="text" required className="input" value={name} onChange={e => setName(e.target.value)} />
                    </div>

                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Business Email Address</label>
                        <input type="email" required className="input" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Password</label>
                            <input type="password" required className="input" value={password} onChange={e => setPassword(e.target.value)} minLength="6" />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Confirm</label>
                            <input type="password" required className="input" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength="6" />
                        </div>
                    </div>

                    <div style={{ marginBottom: 'var(--space-xl)', fontSize: '0.85rem', color: 'var(--text-tertiary)', lineHeight: '1.5' }}>
                        By creating a seller account, you agree to our <a href="#" style={{ color: 'var(--primary)' }}>Seller Terms of Service</a> and acknowledge our <a href="#" style={{ color: 'var(--primary)' }}>Privacy Policy</a>. Pending items are subject to review.
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '52px', fontSize: '1.1rem', fontWeight: '700' }} disabled={loading}>
                        {loading ? 'Setting up shop...' : 'Register as Seller'}
                    </button>
                </form>

                <div style={{ marginTop: 'var(--space-xl)', textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    Already have a seller account? <Link href="/auth/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
}
