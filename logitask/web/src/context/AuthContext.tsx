'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '@/lib/api';
import type { Me } from '@/lib/types';

type AuthResult = { token: string; user: Me };
type Ctx = {
  user: Me | null; ready: boolean;
  applyAuth: (r: AuthResult) => Me;
  refresh: () => Promise<void>;
  setUser: (u: Me) => void;
  logout: () => Promise<void>;
};
const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) { setUser(null); return; }
    try { setUser(await api<Me>('/auth/me')); } catch { setUser(null); }
  }, []);

  useEffect(() => { refresh().finally(() => setReady(true)); }, [refresh]);

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('lt:logout', onLogout);
    return () => window.removeEventListener('lt:logout', onLogout);
  }, []);

  const applyAuth = useCallback((r: AuthResult) => {
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  }, []);

  const logout = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* token allaqachon yaroqsiz */ }
    tokenStore.clear();
    setUser(null);
  }, []);

  return <AuthCtx.Provider value={{ user, ready, applyAuth, refresh, setUser, logout }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error('AuthProvider yo\'q');
  return c;
}
