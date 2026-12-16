// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import api from './api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);

    const fetchUser = async () => {
        try {
            const res = await api.get('/api/auth/me');
            setUser(res.data);
        } catch (err) {
            console.error('Failed to fetch user:', err);
            setUser(null);
        }   
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);
        if (token) {
            fetchUser();
        }
    }, []);

    const logout = () => {
        // Clear all possible tokens
        localStorage.removeItem('token');
        localStorage.removeItem('auth');
        localStorage.removeItem('authToken');
        
        // Clear axios defaults
        delete axios.defaults.headers.common['Authorization'];
        axios.defaults.withCredentials = false;
        
        setIsAuthenticated(false);
        setUser(null);
    };


    return (
        <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated, user, fetchUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
