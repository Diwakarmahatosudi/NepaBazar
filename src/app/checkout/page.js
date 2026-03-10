'use client';
import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Checkout() {
    const { items, totalPrice, totalItems, clearCart } = useCart();
    const { user, getToken } = useAuth();
    const { t } = useLanguage();
    const router = useRouter();

    const [shippingAddress, setShippingAddress] = useState({
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: user?.address?.street || '',
        city: user?.address?.city || '',
        district: user?.address?.district || 'Kathmandu',
        province: user?.address?.province || 'Bagmati',
        postalCode: user?.address?.postalCode || '',
    });

    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [coupon, setCoupon] = useState('');
    const [discount, setDiscount] = useState(0);
    const [loading, setLoading] = useState(false);

    // Calculates
    const shippingPrice = totalPrice > 5000 ? 0 : 150;
    const taxPrice = Math.round(totalPrice * 0.13); // 13% VAT
    const finalTotal = totalPrice + shippingPrice + taxPrice - discount;

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        if (coupon === 'WELCOME10') {
            setDiscount(Math.round(totalPrice * 0.1));
            alert('Coupon Applied! 10% Discount');
        } else if (coupon === 'NEPAL20') {
            setDiscount(Math.round(totalPrice * 0.2));
            alert('Coupon Applied! 20% Discount');
        } else {
            alert('Invalid Coupon');
            setDiscount(0);
        }
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (!user) {
            alert('Please login to place an order');
            router.push('/auth/login?redirect=/checkout');
            return;
        }

        setLoading(true);

        try {
            const orderData = {
                items: items.map(i => ({
                    product: i.id,
                    quantity: i.quantity,
                    variant: i.variant
                })),
                shippingAddress,
                paymentMethod,
                couponCode: coupon || undefined
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify(orderData)
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.message || 'Error placing order');

            clearCart();

            // Handle payment gateways mock logic
            if (paymentMethod === 'esewa') {
                const payRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payments/esewa/initiate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${getToken()}`
                    },
                    body: JSON.stringify({ amount: finalTotal, orderId: data._id })
                });
                const payData = await payRes.json();
                // Redirect to mocked eSewa UAT
                window.location.href = `${payData.paymentUrl}?tAmt=${payData.amount}&amt=${payData.amount}&txAmt=0&psc=0&pdc=0&scd=${payData.merchantId}&pid=${payData.orderId}&su=${encodeURIComponent(payData.redirectUrl)}&fu=${encodeURIComponent(payData.failureUrl)}`;
            } else if (paymentMethod === 'khalti') {
                router.push(`/dashboard?tab=orders&msg=Placed with Khalti stub`);
            } else {
                // COD
                router.push(`/dashboard?tab=orders&success=1`);
            }

        } catch (error) {
            alert(error.message);
            setLoading(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '16px' }}>Your Cart is Empty</h2>
                <Link href="/" className="btn btn-primary">Go Shopping</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: 'var(--space-xl)' }}>Checkout</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-3xl)' }}>

                {/* Left Col - Forms */}
                <form id="checkout-form" onSubmit={handlePlaceOrder}>
                    <div className="card" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: 'var(--space-md)' }}>1. Shipping Address</h2>

                        {!user && (
                            <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}>
                                You are checking out as a Guest. <Link href="/auth/login?redirect=/checkout" style={{ color: 'var(--primary)', fontWeight: '600' }}>Login</Link> for faster checkout.
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Full Name *</label>
                                <input required className="input" value={shippingAddress.fullName} onChange={e => setShippingAddress({ ...shippingAddress, fullName: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Phone Number *</label>
                                <input required className="input" value={shippingAddress.phone} onChange={e => setShippingAddress({ ...shippingAddress, phone: e.target.value })} />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>Street Address *</label>
                                <input required className="input" value={shippingAddress.street} onChange={e => setShippingAddress({ ...shippingAddress, street: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>City / Tole *</label>
                                <input required className="input" value={shippingAddress.city} onChange={e => setShippingAddress({ ...shippingAddress, city: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '500' }}>District *</label>
                                <select className="input" required value={shippingAddress.district} onChange={e => setShippingAddress({ ...shippingAddress, district: e.target.value })}>
                                    <option value="Kathmandu">Kathmandu</option>
                                    <option value="Lalitpur">Lalitpur</option>
                                    <option value="Bhaktapur">Bhaktapur</option>
                                    <option value="Kaski">Kaski (Pokhara)</option>
                                    <option value="Chitwan">Chitwan</option>
                                    <option value="Morang">Morang (Biratnagar)</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: 'var(--space-md)' }}>2. Payment Method</h2>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <label style={{
                                border: `2px solid ${paymentMethod === 'cod' ? 'var(--primary)' : 'var(--border-color)'}`,
                                padding: '16px', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
                                background: paymentMethod === 'cod' ? 'var(--primary-glow)' : 'transparent'
                            }}>
                                <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                                <div>
                                    <div style={{ fontWeight: '600' }}>Cash on Delivery</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pay when you receive</div>
                                </div>
                            </label>

                            <label style={{
                                border: `2px solid ${paymentMethod === 'esewa' ? '#5C2D91' : 'var(--border-color)'}`,
                                padding: '16px', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
                                background: paymentMethod === 'esewa' ? 'rgba(92, 45, 145, 0.1)' : 'transparent'
                            }}>
                                <input type="radio" name="payment" checked={paymentMethod === 'esewa'} onChange={() => setPaymentMethod('esewa')} />
                                <div>
                                    <div style={{ fontWeight: '600', color: '#5C2D91' }}>eSewa</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Digital Wallet</div>
                                </div>
                            </label>

                            <label style={{
                                border: `2px solid ${paymentMethod === 'khalti' ? '#5C2D91' : 'var(--border-color)'}`,
                                padding: '16px', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
                                background: paymentMethod === 'khalti' ? 'rgba(92, 45, 145, 0.1)' : 'transparent'
                            }}>
                                <input type="radio" name="payment" checked={paymentMethod === 'khalti'} onChange={() => setPaymentMethod('khalti')} />
                                <div>
                                    <div style={{ fontWeight: '600', color: '#5C2D91' }}>Khalti</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Digital Wallet</div>
                                </div>
                            </label>

                            <label style={{
                                border: `2px solid ${paymentMethod === 'card' ? '#1A1F71' : 'var(--border-color)'}`,
                                padding: '16px', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
                                background: paymentMethod === 'card' ? 'rgba(26, 31, 113, 0.1)' : 'transparent'
                            }}>
                                <input type="radio" name="payment" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                                <div>
                                    <div style={{ fontWeight: '600', color: '#1A1F71' }}>Card</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Visa / MasterCard</div>
                                </div>
                            </label>
                        </div>
                    </div>
                </form>

                {/* Right Col - Summary */}
                <div>
                    <div className="card" style={{ padding: 'var(--space-lg)', position: 'sticky', top: '90px' }}>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: 'var(--space-md)' }}>Order Summary</h2>

                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            {items.map(item => (
                                <div key={item.key} style={{ display: 'flex', gap: '12px', marginBottom: '12px', fontSize: '0.9rem' }}>
                                    <img src={item.image} style={{ width: '50px', height: '50px', borderRadius: '4px', objectFit: 'cover' }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '500', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.name}</div>
                                        <div style={{ color: 'var(--text-tertiary)' }}>{item.quantity} x NPR {item.price}</div>
                                    </div>
                                    <div style={{ fontWeight: '600' }}>NPR {item.price * item.quantity}</div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: '8px', marginBottom: 'var(--space-lg)' }}>
                            <input
                                type="text"
                                placeholder="Coupon Code (e.g., WELCOME10)"
                                className="input"
                                value={coupon}
                                onChange={e => setCoupon(e.target.value.toUpperCase())}
                            />
                            <button className="btn btn-secondary" onClick={handleApplyCoupon}>Apply</button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                                <span>Subtotal ({totalItems} items)</span>
                                <span>NPR {totalPrice}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                                <span>Shipping</span>
                                <span>{shippingPrice === 0 ? <span style={{ color: 'var(--success)', fontWeight: '600' }}>FREE</span> : `NPR ${shippingPrice}`}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                                <span>VAT (13%)</span>
                                <span>NPR {taxPrice}</span>
                            </div>
                            {discount > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                                    <span>Discount</span>
                                    <span>- NPR {discount}</span>
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '800', marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                                <span>Total</span>
                                <span style={{ color: 'var(--primary)' }}>NPR {finalTotal}</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            form="checkout-form"
                            className="btn btn-primary"
                            style={{ width: '100%', marginTop: 'var(--space-xl)', height: '50px', fontSize: '1.1rem' }}
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : `Pay NPR ${finalTotal}`}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
