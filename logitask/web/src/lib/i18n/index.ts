import type { Lang } from '../types';
import ru from './ru';
import { translitDeep } from './translit';
import uz, { type Dict } from './uz';

const uzc = translitDeep(uz);
export const DICTS: Record<Lang, Dict> = { UZ: uz, UZC: uzc, RU: ru };
export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'UZ', label: "O'zbekcha", short: "O'zb" },
  { code: 'UZC', label: 'Ўзбекча', short: 'Ўзб' },
  { code: 'RU', label: 'Русский', short: 'Рус' },
];

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : T[K] extends readonly unknown[] ? never : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];
export type TKey = Leaves<Dict>;

/** t('home.online', { n: 5 }) */
export function translate(dict: Dict, key: TKey, vars?: Record<string, string | number>): string {
  const val = key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], dict);
  const s = typeof val === 'string' ? val : key;
  return vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : s;
}
export type { Dict };
