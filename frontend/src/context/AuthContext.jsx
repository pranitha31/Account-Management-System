import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token: newToken, user: returnedUser } = response.data;
      setToken(newToken);
      setUser(returnedUser);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(returnedUser));
      axios.defaults.headers.common.Authorization = `Bearer ${newToken}`;
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setLoading(false);
      return false;
    }
  };

  const signup = async (name, email, password) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/api/auth/signup', { name, email, password });
      const { token: newToken, user: returnedUser } = response.data;
      setToken(newToken);
      setUser(returnedUser);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(returnedUser));
      axios.defaults.headers.common.Authorization = `Bearer ${newToken}`;
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common.Authorization;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, signup, logout, setError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
