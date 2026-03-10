'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
    const [items, setItems] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('nepabazar-cart');
        if (saved) setItems(JSON.parse(saved));
    }, []);

    useEffect(() => {
        localStorage.setItem('nepabazar-cart', JSON.stringify(items));
    }, [items]);

    const addItem = (product, quantity = 1, variant = null) => {
        setItems(prev => {
            const key = `${product._id || product.id}-${variant?.value || ''}`;
            const existing = prev.find(i => i.key === key);
            if (existing) {
                return prev.map(i => i.key === key ? { ...i, quantity: i.quantity + quantity } : i);
            }
            return [...prev, {
                key,
                id: product._id || product.id,
                name: product.name,
                price: product.isFlashSale && product.flashSalePrice ? product.flashSalePrice : product.price,
                image: product.images?.[0]?.url || product.image || '',
                quantity,
                variant,
                stock: product.stock,
            }];
        });
        setIsOpen(true);
    };

    const removeItem = (key) => {
        setItems(prev => prev.filter(i => i.key !== key));
    };

    const updateQuantity = (key, quantity) => {
        if (quantity < 1) return removeItem(key);
        setItems(prev => prev.map(i => i.key === key ? { ...i, quantity } : i));
    };

    const clearCart = () => setItems([]);

    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return (
        <CartContext.Provider value={{
            items, isOpen, setIsOpen, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice,
        }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
