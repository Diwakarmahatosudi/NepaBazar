'use client';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import Link from 'next/link';

export default function CartDrawer() {
    const { items, isOpen, setIsOpen, updateQuantity, removeItem, totalPrice } = useCart();
    const { t } = useLanguage();

    if (!isOpen) return null;

    return (
        <>
            <div className="cart-overlay" onClick={() => setIsOpen(false)}></div>
            <div className="cart-drawer">
                <div className="cart-header">
                    <h2>{t('cart')} ({items.length})</h2>
                    <button onClick={() => setIsOpen(false)} className="btn-icon">✕</button>
                </div>

                <div className="cart-items">
                    {items.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
                            <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</p>
                            <p>{t('emptyCart')}</p>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="btn btn-primary"
                                style={{ marginTop: '1rem' }}
                            >
                                {t('startShopping')}
                            </button>
                        </div>
                    ) : (
                        items.map(item => (
                            <div key={item.key} className="cart-item">
                                <img src={item.image || '/placeholder.jpg'} alt={item.name} />
                                <div className="cart-item-info">
                                    <h4 className="cart-item-name">{item.name}</h4>
                                    {item.variant && (
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                                            {item.variant.name}: {item.variant.label}
                                        </p>
                                    )}
                                    <p className="cart-item-price">NPR {item.price}</p>

                                    <div className="cart-item-qty">
                                        <button className="qty-btn" onClick={() => updateQuantity(item.key, item.quantity - 1)}>-</button>
                                        <span>{item.quantity}</span>
                                        <button className="qty-btn" onClick={() => updateQuantity(item.key, item.quantity + 1)}>+</button>
                                        <button
                                            className="btn-icon"
                                            onClick={() => removeItem(item.key)}
                                            style={{ marginLeft: 'auto', color: 'var(--error)' }}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="cart-footer">
                        <div className="cart-total">
                            <span>{t('subtotal')}</span>
                            <span className="cart-total-value">NPR {totalPrice}</span>
                        </div>
                        <Link
                            href="/checkout"
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            onClick={() => setIsOpen(false)}
                        >
                            {t('proceedToCheckout')}
                        </Link>
                    </div>
                )}
            </div>
        </>
    );
}
