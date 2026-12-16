import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api'; // Import the API
import logoImage from '../images/dogtor1.png'; // Import the logo image
import {useAuth} from '../AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { fetchUser } = useAuth();
const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const response = await api.post('/api/auth/login', {
            username,
            password
        });

        console.log('Login successful:', response.data);
      
        if (response.status === 200) {
            const token = response.data.token;
            console.log('Setting token:', token);
            
            // Store token - use 'token' as the key to match the interceptor
            localStorage.setItem('token', token);
            
            // No need to set defaults here as the interceptor handles this
            // Remove this line:
            // api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            // Store username if needed
            localStorage.setItem('username', username);

            //Fetch user data
            await fetchUser();
            
            // Navigate to dashboard
            const from = location.state?.from?.pathname || '/dashboard';
                navigate(from, { replace: true });

        }
    } catch(error) {
        console.error('Login failed:', error);
        setError('Login failed. Please check your credentials and try again.');
    }
};


  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center">
        <img src={logoImage} alt="VetApp Logo" className="w-128 h-64 mb-6" style={{filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))'}} />
        <form onSubmit={handleSubmit} className="p-4 max-w-md w-full mx-4 shadow-xl rounded-lg bg-paleOregano -mt-20">
        <h2 className="text-2xl font-bold mb-6 text-center">Employee Login</h2>
        
        {error && (
          <div className="bg-brick border border-brick text-white px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">
            Username
          </label>
          <input 
            type="text" 
            placeholder="Enter your username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-sm font-bold mb-2">
            Password
          </label>
          <input 
            type="password" 
            placeholder="Enter your password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        
        <button 
          type="submit" 

          className="w-full py-3 px-4 rounded-lg text-white font-semibold bg-driedThyme hover:bg-shade-grown"
        >
          Sign In
        </button>
        </form>
      </div>
    </div>
  );
};

export default Login;