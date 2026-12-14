'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DICTS, translate, type Dict, type TKey } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

type Ctx = { lang: Lang; d: Dict; t: (k: TKey, v?: Record<string, string | number>) => string; setLang: (l: Lang) => void };
const LangCtx = createContext<Ctx | null>(null);
const KEY = 'lt_lang';

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('UZ');

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY) as Lang | null;
      if (s && s in DICTS) setLangState(s);
    } catch { /* */ }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'RU' ? 'ru' : lang === 'UZC' ? 'uz-Cyrl' : 'uz';
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch { /* */ }
  }, []);

  const value = useMemo<Ctx>(() => {
    const d = DICTS[lang];
    return { lang, d, setLang, t: (k, v) => translate(d, k, v) };
  }, [lang, setLang]);

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useT() {
  const c = useContext(LangCtx);
  if (!c) throw new Error('LangProvider yo\'q');
  return c;
}

/** Xato kodini foydalanuvchi tilidagi matnga aylantirish */
export function useErrorText() {
  const { d, t } = useT();
  return (e: unknown) => {
    const err = e as { code?: string; data?: Record<string, unknown> };
    const code = err?.code ?? 'INTERNAL';
    const tpl = (d.errors as Record<string, string>)[code];
    if (code === 'CODE_TOO_OFTEN') return t('errors.CODE_TOO_OFTEN', { n: Number(err.data?.retryIn ?? 60) });
    if (code === 'AUTH_INVALID' && err.data?.attemptsLeft != null) return `${d.errors.AUTH_INVALID}. ${t('auth.attemptsLeft', { n: Number(err.data.attemptsLeft) })}`;
    if (code === 'VALIDATION' && typeof (err as { message?: string }).message === 'string') return (err as { message: string }).message;
    return tpl ?? d.errors.INTERNAL;
  };
}
