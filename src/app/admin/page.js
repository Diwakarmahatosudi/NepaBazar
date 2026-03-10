'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
    const { user, getToken } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState(null);
    const [orders, setOrders] = useState([]);
    const [pendingProducts, setPendingProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            router.push('/auth/login');
            return;
        }
        if (user.role !== 'admin') {
            router.push('/dashboard');
            return;
        }

        const fetchAdminData = async () => {
            try {
                const [statsRes, ordersRes, pendingRes] = await Promise.all([
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/dashboard`, {
                        headers: { Authorization: `Bearer ${getToken()}` },
                    }),
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/orders?limit=10`, {
                        headers: { Authorization: `Bearer ${getToken()}` },
                    }),
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/products/pending`, {
                        headers: { Authorization: `Bearer ${getToken()}` },
                    })
                ]);

                if (statsRes.ok) {
                    const s = await statsRes.json();
                    setStats(s);
                }
                if (ordersRes.ok) {
                    const o = await ordersRes.json();
                    setOrders(o.orders);
                }
                if (pendingRes.ok) {
                    const p = await pendingRes.json();
                    setPendingProducts(p);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, [user, getToken, router]);

    const updateOrderStatus = async (orderId, status) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setOrders(orders.map(o => o._id === orderId ? { ...o, status } : o));
            }
        } catch (error) {
            alert('Error updating status');
        }
    };

    const updateProductStatus = async (productId, status) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/products/${productId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setPendingProducts(pendingProducts.filter(p => p._id !== productId));
                alert(`Product successfully ${status}`);
            } else {
                alert('Error updating product status');
            }
        } catch (error) {
            alert('Error updating product status');
        }
    };

    if (loading || !stats) return <div style={{ padding: '100px', textAlign: 'center' }}>Loading Admin Panel...</div>;

    return (
        <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2xl)' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Admin Dashboard</h1>
                <div className="badge" style={{ background: 'var(--error)', padding: '8px 16px', fontSize: '1rem' }}>
                    Restricted Access
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-3xl)' }}>
                <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white' }}>
                    <div style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.8, marginBottom: '8px' }}>Total Revenue</div>
                    <div style={{ fontSize: '2rem', fontWeight: '800' }}>NPR {stats.stats.revenue.toLocaleString()}</div>
                </div>
                <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Total Orders</div>
                    <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--secondary)' }}>{stats.stats.totalOrders}</div>
                </div>
                <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Total Users</div>
                    <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--info)' }}>{stats.stats.totalUsers}</div>
                </div>
                <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Active Products</div>
                    <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--success)' }}>{stats.stats.totalProducts}</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-xl)' }}>
                <div className="card" style={{ padding: 'var(--space-xl)' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: 'var(--space-lg)' }}>Recent Orders Management</h2>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600' }}>Order ID</th>
                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600' }}>User</th>
                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600' }}>Amount</th>
                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600' }}>Status</th>
                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(order => (
                                <tr key={order._id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '16px 8px', fontWeight: '500' }}>#{order._id.substring(18, 24)}</td>
                                    <td style={{ padding: '16px 8px' }}>{order.user?.name || 'Guest'}</td>
                                    <td style={{ padding: '16px 8px', fontWeight: '600' }}>NPR {order.totalPrice}</td>
                                    <td style={{ padding: '16px 8px' }}>
                                        <span className="badge" style={{ background: order.status === 'delivered' ? 'var(--success)' : (order.status === 'pending' ? 'var(--warning)' : 'var(--info)'), color: 'white' }}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 8px', textAlign: 'right' }}>
                                        <select
                                            className="input"
                                            style={{ padding: '6px 12px', width: 'auto', display: 'inline-block' }}
                                            value={order.status}
                                            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div style={{ marginTop: 'var(--space-2xl)' }}>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: 'var(--space-lg)' }}>Pending Product Approvals</h2>
                        {pendingProducts.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)' }}>No products pending approval.</p>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                        <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600' }}>Product Name</th>
                                        <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600' }}>Seller</th>
                                        <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600' }}>Price</th>
                                        <th style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontWeight: '600', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingProducts.map(product => (
                                        <tr key={product._id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                            <td style={{ padding: '16px 8px', fontWeight: '500' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <img src={product.images[0]?.url} alt="" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                                                    {product.name}
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px 8px' }}>{product.seller?.name || 'Unknown'}</td>
                                            <td style={{ padding: '16px 8px', fontWeight: '600' }}>NPR {product.price}</td>
                                            <td style={{ padding: '16px 8px', textAlign: 'right' }}>
                                                <button onClick={() => updateProductStatus(product._id, 'approved')} className="btn btn-success btn-sm" style={{ marginRight: '8px' }}>Approve</button>
                                                <button onClick={() => updateProductStatus(product._id, 'rejected')} className="btn btn-error btn-sm">Reject</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                <div className="card" style={{ padding: 'var(--space-xl)' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: 'var(--space-lg)' }}>Top Products by Sales</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {stats.topProducts.slice(0, 5).map((product, idx) => (
                            <div key={product._id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: 'var(--text-secondary)' }}>
                                    {idx + 1}
                                </div>
                                <img src={product.images[0]?.url} alt="" style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: '600', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{product.sold} sold</div>
                                </div>
                                <div style={{ fontWeight: '700', color: 'var(--primary)' }}>NPR {product.price}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
