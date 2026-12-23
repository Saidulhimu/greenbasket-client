import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('gb_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('gb_token'));
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem('gb_token') && !localStorage.getItem('gb_user'))
  );

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem('gb_token', nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      localStorage.setItem('gb_user', JSON.stringify(nextUser));
      setUser(nextUser);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('gb_token');
    localStorage.removeItem('gb_user');
    setToken(null);
    setUser(null);
  }, []);

  const verifyCurrentUser = useCallback(async () => {
    const existingToken = localStorage.getItem('gb_token');
    if (!existingToken) {
      setAuthLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      const verifiedUser = data?.user || data?.data;
      if (verifiedUser) {
        persistSession(existingToken, verifiedUser);
      } else {
        clearSession();
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        clearSession();
      }
    } finally {
      setAuthLoading(false);
    }
  }, [clearSession, persistSession]);

  useEffect(() => {
    verifyCurrentUser();
  }, [verifyCurrentUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const nextToken = data?.token;
    const nextUser = data?.user;
    if (!nextToken || !nextUser) {
      throw new Error('Invalid login response from server.');
    }
    persistSession(nextToken, nextUser);
    return nextUser;
  };

  const register = async (payload, { autoLogin = false } = {}) => {
    const { data } = await api.post('/auth/register', payload);
    const nextToken = data?.token;
    const nextUser = data?.user;
    if (autoLogin && nextToken && nextUser) {
      persistSession(nextToken, nextUser);
    }
    return nextUser || data;
  };

  const googleLogin = async (payload) => {
    const { data } = await api.post('/auth/google', payload);
    const nextToken = data?.token;
    const nextUser = data?.user;
    if (!nextToken || !nextUser) {
      throw new Error('Invalid Google login response from server.');
    }
    persistSession(nextToken, nextUser);
    return nextUser;
  };

  const updateProfile = async (updates) => {
    const { data } = await api.patch('/auth/profile', updates);
    const updatedUser = data?.user || data?.data;
    if (updatedUser) {
      persistSession(localStorage.getItem('gb_token'), updatedUser);
    }
    return updatedUser;
  };

  const logout = () => {
    clearSession();
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'admin') return '/dashboard/admin';
    if (role === 'manager' || role === 'store_manager') return '/dashboard/manager';
    return '/dashboard/customer';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        googleLogin,
        updateProfile,
        logout,
        refreshUser: verifyCurrentUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
