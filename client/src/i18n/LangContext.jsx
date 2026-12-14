import { createContext, useContext, useEffect, useState } from 'react';
import dict from './translations';

export const LANGS = [{ code: 'uz', label: 'O\'zbekcha', short: 'UZ' }, { code: 'ru', label: 'Русский', short: 'RU' }];

let current = (() => {
  try { const l = localStorage.getItem('lang'); if (l === 'uz' || l === 'ru') return l; } catch { /* */ }
  return 'uz';
})();
export const getLang = () => current;

const lookup = (lang, key) => key.split('.').reduce((o, k) => o?.[k], dict[lang]);

// Komponentdan tashqarida ham ishlatiladi: tr('task.title'), tr('dash.hello', { name })
export function tr(key, vars) {
  const val = lookup(current, key) ?? lookup('uz', key) ?? key;
  if (!vars || typeof val !== 'string') return val;
  return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

const LangContext = createContext({ lang: current, setLang: () => {}, t: tr });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(current);
  const setLang = (l) => {
    current = l; // sinxron yangilanadi — keyingi render darhol yangi tilda
    try { localStorage.setItem('lang', l); } catch { /* */ }
    setLangState(l);
  };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return <LangContext.Provider value={{ lang, setLang, t: tr }}>{children}</LangContext.Provider>;
}

export const useT = () => useContext(LangContext);
