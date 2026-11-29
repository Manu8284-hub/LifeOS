import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { checkBackendHealth } from '../api/client';
import { mockUser } from '../data/mock';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('lifeos_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    checkBackendHealth().then(({ demoMode }) => {
      setDemoMode(demoMode);
    });
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('lifeos_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lifeos_user');
    }
  }, [user]);

  // Sync /auth/me on mount if token exists
  useEffect(() => {
    const token = localStorage.getItem('lifeos_token');
    if (!token) return;

    api.get('/auth/me')
      .then(({ data }) => {
        if (data.user) {
          localStorage.setItem('lifeos_user', JSON.stringify(data.user));
          setUser(data.user);
        }
      })
      .catch((err) => {
        if ([401, 404].includes(err.response?.status)) {
          localStorage.removeItem('lifeos_token');
          localStorage.removeItem('lifeos_user');
          setUser(null);
        }
      });
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('lifeos_token', data.token);
      localStorage.setItem('lifeos_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } catch (err) {
      // Fallback demo login if demo credentials match or server is unreachable
      if (email === 'demo@lifeos.ai' && password === 'demo123') {
        const demo = { ...mockUser, email };
        localStorage.setItem('lifeos_token', 'demo-jwt-token-active');
        localStorage.setItem('lifeos_user', JSON.stringify(demo));
        setUser(demo);
        return demo;
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async (credential) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/google', { credential });
      localStorage.setItem('lifeos_token', data.token);
      localStorage.setItem('lifeos_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (profile) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', profile);
      localStorage.setItem('lifeos_token', data.token);
      localStorage.setItem('lifeos_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const enterDemoMode = () => {
    localStorage.setItem('lifeos_token', 'demo-jwt-token-active');
    localStorage.setItem('lifeos_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setDemoMode(true);
    return mockUser;
  };

  const logout = () => {
    localStorage.removeItem('lifeos_token');
    localStorage.removeItem('lifeos_user');
    setUser(null);
  };

  const updateUserProfile = (updatedFields) => {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : prev));
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      demoMode,
      setDemoMode,
      login,
      loginWithGoogle,
      register,
      enterDemoMode,
      logout,
      updateUserProfile,
      isAuthenticated: Boolean(user),
    }),
    [user, loading, demoMode]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
