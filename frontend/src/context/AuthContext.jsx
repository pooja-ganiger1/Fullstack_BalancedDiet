import { createContext, useContext, useMemo, useState } from 'react';
import { clearAuth, setAuth } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nutribalance-user')) || null; } catch { return null; }
  });
  const signIn = (result) => {
    setAuth(result.token, result.user);
    setUser(result.user);
  };
  const signOut = () => {
    clearAuth();
    setUser(null);
  };
  const value = useMemo(() => ({ user, signIn, signOut }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
