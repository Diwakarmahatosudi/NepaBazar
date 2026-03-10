'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem('nepabazar-user');
        if (saved) {
            try { setUser(JSON.parse(saved)); } catch { }
        }
        setLoading(false);
    }, []);

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('nepabazar-user', JSON.stringify(userData));
        localStorage.setItem('nepabazar-token', userData.token);
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('nepabazar-user');
        localStorage.removeItem('nepabazar-token');
    };

    const getToken = () => localStorage.getItem('nepabazar-token');

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, getToken }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
