import type { Dict } from './i18n';
import type { Currency, Lang, Loc } from './types';

export const locName = (l: { name: { uz: string; uzc: string; ru: string } } | null | undefined, lang: Lang) =>
  !l ? '' : lang === 'RU' ? l.name.ru : lang === 'UZC' ? l.name.uzc : l.name.uz;

/** "Sergeli tumani" → qisqa ko'rinish uchun viloyat nomi bilan */
export const locFull = (l: Loc | null | undefined, lang: Lang) => (!l ? '' : l.parent ? `${locName(l, lang)}, ${locName(l.parent, lang)}` : locName(l, lang));

const group = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function money(n: number | null, cur: Currency, d: Dict): string | null {
  if (n == null) return null;
  if (cur === 'USD') return `$${group(n)}`;
  if (cur === 'RUB') return `${group(n)} ₽`;
  if (cur === 'KZT') return `${group(n)} ₸`;
  return `${group(n)} ${d.currency.UZS}`;
}

/** Narx + birligi: "$2 500/km" */
export function priceOf(l: { price: number | null; currency: Currency; priceUnit?: 'TOTAL' | 'PER_KM' | 'PER_TON' }, d: Dict): string | null {
  const m = money(l.price, l.currency, d);
  return m && l.priceUnit ? m + d.unitShort[l.priceUnit] : m;
}

export const dm = (iso: string) => {
  const x = new Date(iso);
  return `${String(x.getDate()).padStart(2, '0')}.${String(x.getMonth() + 1).padStart(2, '0')}`;
};

export const dateLong = (iso: string, d: Dict) => {
  const x = new Date(iso);
  return `${x.getDate()} ${d.months[x.getMonth()]} ${x.getFullYear()}`;
};

export const hm = (iso: string) => {
  const x = new Date(iso);
  return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`;
};

export function ago(iso: string, d: Dict, fmt: (s: string, v: Record<string, number>) => string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 60000;
  if (diff < 1) return d.time.now;
  if (diff < 60) return fmt(d.time.min, { n: Math.floor(diff) });
  if (diff < 1440) return fmt(d.time.hour, { n: Math.floor(diff / 60) });
  return fmt(d.time.day, { n: Math.floor(diff / 1440) });
}

export const daysLeft = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));

/** Telefon: +998 90 123 45 67 */
export function phoneFmt(p: string | null) {
  if (!p) return '';
  const m = p.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
}

export const initials = (name: string) => name.split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase();
