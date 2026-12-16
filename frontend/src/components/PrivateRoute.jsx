import React, { useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";

const PrivateRoute = ({ children }) => {
    const [authCheck, setAuthCheck] = useState('checking');
    const location = useLocation();
    const { isAuthenticated } = useAuth();

    
    useEffect(() => {
        const token = localStorage.getItem("token");
        // Check both token existence and validity
        if (!token) {
            setAuthCheck('not-authenticated');
            return;
        }

        // Optional: You could add token validation here
        try {
            // Basic check if token is in correct JWT format
            const tokenParts = token.split('.');
            if (tokenParts.length !== 3) {
                throw new Error('Invalid token format');
            }
            setAuthCheck('authenticated');
        } catch (error) {
            console.error('Invalid token:', error);
            localStorage.removeItem('token');  // Clear invalid token
            setAuthCheck('not-authenticated');
        }
    }, [isAuthenticated]);

    
    if (authCheck === 'checking') {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl mb-4">Checking Authentication...</h2>
                </div>
            </div>
        );
    }
    
    if (authCheck === 'not-authenticated') {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    
    return children;
};

export default PrivateRoute;