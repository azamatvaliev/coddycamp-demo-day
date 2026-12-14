// API mijozi: token, xatolar (kod bilan), til sarlavhasi
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
export const WS_URL = BASE.replace(/\/api\/?$/, '') + '/ws';
const TOKEN_KEY = 'lt_token';

/** API dagi fayl (masalan avatar: "/users/<id>/avatar?v=2") uchun to'liq manzil */
export const assetUrl = (p: string | null | undefined) => (!p ? null : /^https?:|^data:/.test(p) ? p : BASE + p);

/** Ichki yo'naltirish xavfsizmi: faqat o'z saytimizdagi yo'l ("//evil.com" va "https://..." emas) */
export const safeNext = (n: string | null | undefined, fallback = '/') => (n && /^\/(?![/\\])/.test(n) ? n : fallback);

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public data: Record<string, unknown> = {}) {
    super(message);
  }
}

export const tokenStore = {
  get(): string | null {
    if (typeof window === 'undefined') return null;
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(t: string) { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* */ } },
  clear() { try { localStorage.removeItem(TOKEN_KEY); } catch { /* */ } },
};

type Opts = { method?: string; body?: unknown; query?: Record<string, string | number | undefined | null> };

export async function api<T>(path: string, opts: Opts = {}): Promise<T> {
  const url = new URL(BASE + path);
  Object.entries(opts.query ?? {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v)); });
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(url, {
      method: opts.method ?? (opts.body ? 'POST' : 'GET'),
      headers: { ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Network error');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && data.code === 'UNAUTHORIZED') {
      tokenStore.clear();
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('lt:logout'));
    }
    throw new ApiError(res.status, data.code ?? 'INTERNAL', data.message ?? 'Error', data);
  }
  return data as T;
}
