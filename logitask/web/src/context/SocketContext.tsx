'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { api, tokenStore, WS_URL } from '@/lib/api';
import type { Message } from '@/lib/types';
import { useAuth } from './AuthContext';

type Ctx = { socket: Socket | null; unread: number; refreshUnread: () => void };
const SocketCtx = createContext<Ctx>({ socket: null, unread: 0, refreshUnread: () => undefined });

/** Kirgan foydalanuvchi uchun jonli ulanish + o'qilmagan xabarlar soni */
export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [unread, setUnread] = useState(0);
  const userId = useRef<string | null>(null);

  const refreshUnread = () => { api<{ count: number }>('/conversations/unread').then((r) => setUnread(r.count)).catch(() => undefined); };

  useEffect(() => {
    userId.current = user?.id ?? null;
    if (!user) { setSocket(null); setUnread(0); return; }
    const s = io(WS_URL, { auth: { token: tokenStore.get() }, transports: ['websocket'], reconnectionDelayMax: 8000 });
    s.on('message', (m: Message) => { if (m.senderId !== userId.current) setUnread((n) => n + 1); });
    s.on('connect', refreshUnread);
    setSocket(s);
    return () => { s.close(); };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return <SocketCtx.Provider value={{ socket, unread, refreshUnread }}>{children}</SocketCtx.Provider>;
}

export const useSocket = () => useContext(SocketCtx);
