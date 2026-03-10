'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import ProductCard from '../../components/ProductCard';
import Link from 'next/link';

export default function Dashboard() {
    const { user, getToken, logout } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const defaultTab = searchParams.get('tab') || 'overview';

    const [activeTab, setActiveTab] = useState(defaultTab);
    const [orders, setOrders] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [myProducts, setMyProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const [newProduct, setNewProduct] = useState({
        name: '', description: '', price: '', stock: '', category: '', images: '', brand: ''
    });

    useEffect(() => {
        if (!user) {
            router.push('/auth/login');
            return;
        }

        const fetchData = async () => {
            try {
                const [ordersRes, wishRes, catsRes] = await Promise.all([
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/my`, {
                        headers: { Authorization: `Bearer ${getToken()}` },
                    }),
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist`, {
                        headers: { Authorization: `Bearer ${getToken()}` },
                    }),
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
                ]);

                if (user.role === 'seller' || user.role === 'admin') {
                    const productsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?limit=100`, {
                        headers: { Authorization: `Bearer ${getToken()}` },
                    });
                    if (productsRes.ok) {
                        const data = await productsRes.json();
                        // Filter products to just this seller's products (client side just for dashboard simplicity)
                        setMyProducts(data.products.filter(p => p.seller === user._id || p.seller?._id === user._id));
                    }
                }

                if (ordersRes.ok) {
                    const o = await ordersRes.json();
                    setOrders(o);
                }
                if (wishRes.ok) {
                    const w = await wishRes.json();
                    setWishlist(w.products || []);
                }
                if (catsRes.ok) {
                    const c = await catsRes.json();
                    setCategories(c);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user, getToken, router]);

    if (!user || loading) return <div style={{ padding: '100px', textAlign: 'center' }}>Loading dashboard...</div>;

    const getStatusColor = (status) => {
        switch (status) {
            case 'delivered': return 'var(--success)';
            case 'pending': return 'var(--warning)';
            case 'cancelled': return 'var(--error)';
            case 'shipped': return 'var(--info)';
            default: return 'var(--text-secondary)';
        }
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        try {
            const productData = {
                ...newProduct,
                price: Number(newProduct.price),
                stock: Number(newProduct.stock),
                images: newProduct.images ? [{ url: newProduct.images }] : []
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify(productData)
            });

            if (res.ok) {
                const addedProduct = await res.json();
                setMyProducts([addedProduct, ...myProducts]);
                setNewProduct({ name: '', description: '', price: '', stock: '', category: '', images: '', brand: '' });
                alert('Product submitted for review successfully!');
            } else {
                const err = await res.json();
                alert(err.message || 'Error submitting product');
            }
        } catch (error) {
            alert('Error creating product');
        }
    };

    return (
        <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
            {/* Gamification Bar */}
            <div className="card" style={{
                padding: 'var(--space-lg)',
                marginBottom: 'var(--space-xl)',
                background: 'linear-gradient(135deg, var(--secondary), var(--secondary-light))',
                color: 'white',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-lg)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <div style={{
                        width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 'bold'
                    }}>
                        {user.avatar ? <img src={user.avatar} style={{ borderRadius: '50%' }} /> : user.name.charAt(0)}
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>Hello, {user.name}</h1>
                        <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>{user.email}</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-xl)' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7 }}>Level</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--primary-light)' }}>{user.gamification?.level || 1}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7 }}>Points</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--accent-light)' }}>{user.gamification?.points || 0}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7 }}>Streak</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#10B981' }}>{user.gamification?.streak || 0} 🔥</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: 'var(--space-2xl)' }}>
                {/* Sidebar */}
                <div className="card" style={{ padding: 'var(--space-md)', alignSelf: 'start' }}>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {[
                            { id: 'overview', label: 'Overview', icon: '📊' },
                            { id: 'orders', label: 'My Orders', icon: '📦' },
                            { id: 'wishlist', label: 'Wishlist', icon: '❤️' },
                            { id: 'badges', label: 'My Badges', icon: '🏆' },
                            { id: 'settings', label: 'Settings', icon: '⚙️' },
                        ].map(tab => (
                            <li key={tab.id} style={{ marginBottom: '8px' }}>
                                <button
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        width: '100%',
                                        textAlign: 'left',
                                        padding: '12px 16px',
                                        borderRadius: 'var(--radius-md)',
                                        background: activeTab === tab.id ? 'var(--bg-tertiary)' : 'transparent',
                                        color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-primary)',
                                        fontWeight: activeTab === tab.id ? '600' : '500',
                                        transition: 'all 0.2s',
                                        fontSize: '1rem',
                                    }}
                                >
                                    <span style={{ marginRight: '12px' }}>{tab.icon}</span>
                                    {tab.label}
                                </button>
                            </li>
                        ))}
                        {(user.role === 'seller' || user.role === 'admin') && (
                            <li style={{ marginBottom: '8px' }}>
                                <button
                                    onClick={() => setActiveTab('my-products')}
                                    style={{ width: '100%', textAlign: 'left', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: activeTab === 'my-products' ? 'var(--bg-tertiary)' : 'transparent', color: activeTab === 'my-products' ? 'var(--primary)' : 'var(--text-primary)', fontWeight: activeTab === 'my-products' ? '600' : '500' }}
                                >
                                    <span style={{ marginRight: '12px' }}>🏬</span> My Products
                                </button>
                            </li>
                        )}
                        {user.role === 'admin' && (
                            <li style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                                <Link href="/admin" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                                    <span style={{ marginRight: '12px' }}>🔒</span> Admin Panel
                                </Link>
                            </li>
                        )}
                        <li style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                            <button
                                onClick={handleLogout}
                                style={{ width: '100%', textAlign: 'left', padding: '12px 16px', color: 'var(--error)', fontWeight: '500' }}
                            >
                                <span style={{ marginRight: '12px' }}>🚪</span> Logout
                            </button>
                        </li>
                    </ul>
                </div>

                {/* Content Area */}
                <div>
                    {activeTab === 'overview' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
                            <div className="card" style={{ padding: 'var(--space-xl)' }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px' }}>Recent Order</h3>
                                {orders.length > 0 ? (
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <span style={{ fontWeight: '600' }}>#{orders[0]._id.substring(18, 24)}</span>
                                            <span style={{ color: getStatusColor(orders[0].status), fontWeight: '600', textTransform: 'capitalize' }}>
                                                {orders[0].status}
                                            </span>
                                        </div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                                            {orders[0].items.length} item(s) • NPR {orders[0].totalPrice}
                                        </div>
                                        <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('orders')}>View All Orders</button>
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-secondary)' }}>No orders yet.</p>
                                )}
                            </div>

                            <div className="card" style={{ padding: 'var(--space-xl)' }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px' }}>Latest Badge</h3>
                                {user.gamification?.badges?.length > 0 ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={{ fontSize: '3rem' }}>
                                            {user.gamification.badges[user.gamification.badges.length - 1].icon}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>
                                                {user.gamification.badges[user.gamification.badges.length - 1].name}
                                            </div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                Earned: {new Date(user.gamification.badges[user.gamification.badges.length - 1].earnedAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-secondary)' }}>Complete actions to earn badges!</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div className="card" style={{ padding: 'var(--space-xl)' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: 'var(--space-xl)' }}>Order History</h2>

                            {orders.length === 0 ? (
                                <p>No orders found.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                                    {orders.map(order => (
                                        <div key={order._id} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 'var(--space-md)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '16px' }}>
                                                <div>
                                                    <div style={{ fontWeight: '700' }}>Order #{order._id.substring(18, 24).toUpperCase()}</div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                        {new Date(order.createdAt).toLocaleString()}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <span className="badge" style={{ background: getStatusColor(order.status), color: 'white', textTransform: 'capitalize' }}>
                                                        {order.status}
                                                    </span>
                                                    <div style={{ fontWeight: '800', color: 'var(--primary)', marginTop: '4px' }}>
                                                        NPR {order.totalPrice}
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
                                                {order.items.map((item, idx) => (
                                                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '250px' }}>
                                                        <img src={item.product?.images?.[0]?.url || item.image} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} />
                                                        <div>
                                                            <div style={{ fontWeight: '600', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.name}</div>
                                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Qty: {item.quantity}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'wishlist' && (
                        <div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: 'var(--space-xl)' }}>My Wishlist</h2>
                            {wishlist.length === 0 ? (
                                <p className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    Your wishlist is empty. Start adding products you love!
                                </p>
                            ) : (
                                <div className="product-grid">
                                    {wishlist.map(product => (
                                        <ProductCard key={product._id} product={product} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'badges' && (
                        <div className="card" style={{ padding: 'var(--space-xl)' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: 'var(--space-xl)' }}>Achievement Badges</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--space-lg)' }}>
                                {user.gamification?.badges?.map((badge, idx) => (
                                    <div key={idx} style={{ padding: 'var(--space-xl) var(--space-md)', textAlign: 'center', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                                        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>{badge.icon}</div>
                                        <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{badge.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                                            {new Date(badge.earnedAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="card" style={{ padding: 'var(--space-xl)' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: 'var(--space-xl)' }}>Account Settings</h2>
                            <form
                                style={{ display: 'grid', gap: 'var(--space-lg)', maxWidth: '500px' }}
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    alert('Settings updated successfully!');
                                }}
                            >
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Full Name</label>
                                    <input type="text" className="input" defaultValue={user.name} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Email Address</label>
                                    <input type="email" className="input" defaultValue={user.email} disabled style={{ backgroundColor: 'var(--bg-tertiary)', opacity: 0.7 }} />
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Contact support to change your email address.</p>
                                </div>
                                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-lg)', marginTop: 'var(--space-sm)' }}>
                                    <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px' }}>Change Password</h3>
                                    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Current Password</label>
                                            <input type="password" className="input" placeholder="••••••••" />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>New Password</label>
                                            <input type="password" className="input" placeholder="Leave blank to keep current" />
                                        </div>
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ marginTop: 'var(--space-md)' }}>Save Changes</button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'my-products' && (
                        <div style={{ display: 'grid', gap: 'var(--space-2xl)' }}>
                            <div className="card" style={{ padding: 'var(--space-xl)' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: 'var(--space-md)' }}>My Store Products</h2>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
                                    Manage your inventory. New items require approval from the admin team before appearing in the public store.
                                </p>

                                {myProducts.length === 0 ? (
                                    <div style={{ padding: 'var(--space-xl)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                                        No products yet. Add your first item below!
                                    </div>
                                ) : (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>Item</th>
                                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>Price</th>
                                                <th style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {myProducts.map(p => (
                                                <tr key={p._id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                                    <td style={{ padding: '16px 8px', fontWeight: '500' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            {p.images?.[0] ? <img src={p.images[0].url} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} /> : <div style={{ width: 40, height: 40, background: '#eee' }}></div>}
                                                            {p.name}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px 8px', fontWeight: '600' }}>NPR {p.price}</td>
                                                    <td style={{ padding: '16px 8px' }}>
                                                        <span className="badge" style={{ background: p.status === 'approved' ? 'var(--success)' : (p.status === 'rejected' ? 'var(--error)' : 'var(--warning)'), color: 'white' }}>
                                                            {p.status || 'pending'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            <div className="card" style={{ padding: 'var(--space-xl)' }}>
                                <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: 'var(--space-xl)' }}>Add New Product</h2>
                                <form onSubmit={handleCreateProduct} style={{ display: 'grid', gap: 'var(--space-lg)' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Product Name</label>
                                            <input type="text" required className="input" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Brand (Optional)</label>
                                            <input type="text" className="input" value={newProduct.brand} onChange={e => setNewProduct({ ...newProduct, brand: e.target.value })} />
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-lg)' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Price (NPR)</label>
                                            <input type="number" required min="0" className="input" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Stock Quantity</label>
                                            <input type="number" required min="0" className="input" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Category</label>
                                            <select required className="input" value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}>
                                                <option value="">Select a category</option>
                                                {categories.map(c => (
                                                    <option key={c._id} value={c._id}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Image URL</label>
                                        <input type="url" className="input" placeholder="https://unsplash.com/..." value={newProduct.images} onChange={e => setNewProduct({ ...newProduct, images: e.target.value })} />
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Description</label>
                                        <textarea required className="input" rows="4" value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}></textarea>
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ width: '200px' }}>Submit Product</button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
