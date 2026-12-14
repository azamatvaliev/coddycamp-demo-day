import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')));

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  // Sahifa yangilanganda tokenni tekshirish
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    authApi.me().then(setUser).catch(logout).finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const handleAuth = ({ token, user: u }) => {
    localStorage.setItem('token', token);
    setUser(u);
  };

  const value = {
    user,
    setUser,
    loading,
    login: async (data) => handleAuth(await authApi.login(data)),
    register: async (data) => handleAuth(await authApi.register(data)),
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
