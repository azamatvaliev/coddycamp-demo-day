import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authApi, tokenStore } from '../api/client';
import { tr } from '../i18n/LangContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const clear = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // Sahifa yangilanganda token va sessiyani tekshirish
  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi.me().then(setUser).catch(clear).finally(() => setLoading(false));
  }, [clear]);

  // Server 401 qaytarsa (sessiya boshqa qurilmadan yopilgan va h.k.)
  useEffect(() => {
    const onExpired = () => {
      setUser((u) => {
        if (u) toast.error(tr('a2.sessionExpired'));
        return null;
      });
    };
    window.addEventListener('auth:logout', onExpired);
    return () => window.removeEventListener('auth:logout', onExpired);
  }, []);

  const handleAuth = ({ token, user: u }, remember) => {
    tokenStore.set(token, remember);
    setUser(u);
    return u;
  };

  const value = {
    user,
    setUser,
    loading,
    login: async ({ remember, ...data }) => handleAuth(await authApi.login({ ...data, remember }), remember),
    register: async (data) => handleAuth(await authApi.register(data), false),
    google: async (credential, role) => handleAuth(await authApi.google(credential, role), true),
    applyAuth: handleAuth, // parol tiklangandan keyin
    logout: async () => {
      try { await authApi.logout(); } catch { /* token allaqachon yaroqsiz bo'lishi mumkin */ }
      clear();
      toast.success(tr('a2.loggedOut'));
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
