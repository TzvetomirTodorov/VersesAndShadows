// ─── Auth Context ────────────────────────────────────────────────
// Provides user authentication state to the entire React app.
// Handles login, registration, logout, and auto-session restore.
// Components can access auth via: const { user, login } = useAuth();
// ─────────────────────────────────────────────────────────────────

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ─── Restore session from localStorage on mount ────────────────
  // If a token exists, validate it by calling /api/auth/me.
  // If the token is expired or invalid, the interceptor clears it.
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('vs_token');
      const storedUser = localStorage.getItem('vs_user');

      if (token && storedUser) {
        try {
          // Validate token is still good
          const { data } = await authAPI.getMe();
          setUser(data);
        } catch {
          // Token invalid — clear everything
          localStorage.removeItem('vs_token');
          localStorage.removeItem('vs_user');
        }
      }
      setLoading(false);
    };
    restoreSession();
  }, []);

  // ─── Login ─────────────────────────────────────────────────────
  const login = useCallback(async (username, password) => {
    const { data } = await authAPI.login({ username, password });
    localStorage.setItem('vs_token', data.token);
    localStorage.setItem('vs_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  // ─── Register ──────────────────────────────────────────────────
  const register = useCallback(async (username, password, penName, email) => {
    const { data } = await authAPI.register({ username, password, penName, email });
    localStorage.setItem('vs_token', data.token);
    localStorage.setItem('vs_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  // ─── Logout ────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('vs_token');
    localStorage.removeItem('vs_user');
    setUser(null);
  }, []);

  // ─── Update Profile ────────────────────────────────────────────
  const updateProfile = useCallback(async (updates) => {
    const { data } = await authAPI.updateMe(updates);
    const updatedUser = data.user;
    localStorage.setItem('vs_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    return updatedUser;
  }, []);

  return (
    <AuthContext.Provider value={{
      user, loading, login, register, logout, updateProfile,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Custom Hook ─────────────────────────────────────────────────
// Usage: const { user, login, logout } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
