/** O'zbek lotin → o'zbek kirill (UI matnlari uchun) */
export function toCyrillic(input: string): string {
  // {n} kabi o'rinbosarlar va $, ₽, m³ kabi belgilar o'zgarmaydi
  return input.split(/(\{[a-z]+\})/g).map((part) => (part.startsWith('{') ? part : conv(part))).join('');
}

function conv(s0: string): string {
  let s = s0.replace(/[‘’`ʻʼ]/g, "'");
  const pairs: [RegExp, string][] = [
    [/Telegram'?/g, 'Телеграм'],
    [/O'/g, 'Ў'], [/o'/g, 'ў'], [/G'/g, 'Ғ'], [/g'/g, 'ғ'],
    [/([A-Za-z])'([A-Za-z])/g, '$1ъ$2'], // tutuq belgisi: e'lon → эълон
    [/SH/g, 'Ш'], [/Sh/g, 'Ш'], [/sh/g, 'ш'], [/CH/g, 'Ч'], [/Ch/g, 'Ч'], [/ch/g, 'ч'],
    [/Yo/g, 'Ё'], [/yo/g, 'ё'], [/Yu/g, 'Ю'], [/yu/g, 'ю'], [/Ya/g, 'Я'], [/ya/g, 'я'],
    [/(^|[^A-Za-z])Ye/g, '$1Е'], [/(^|[^A-Za-z])ye/g, '$1е'], [/(^|[^A-Za-z])E/g, '$1Э'], [/(^|[^A-Za-z])e/g, '$1э'],
  ];
  for (const [re, rep] of pairs) s = s.replace(re, rep);
  const map: Record<string, string> = {
    A: 'А', a: 'а', B: 'Б', b: 'б', D: 'Д', d: 'д', E: 'Е', e: 'е', F: 'Ф', f: 'ф', G: 'Г', g: 'г', H: 'Ҳ', h: 'ҳ',
    I: 'И', i: 'и', J: 'Ж', j: 'ж', K: 'К', k: 'к', L: 'Л', l: 'л', M: 'М', m: 'м', N: 'Н', n: 'н', O: 'О', o: 'о',
    P: 'П', p: 'п', Q: 'Қ', q: 'қ', R: 'Р', r: 'р', S: 'С', s: 'с', T: 'Т', t: 'т', U: 'У', u: 'у', V: 'В', v: 'в',
    X: 'Х', x: 'х', Y: 'Й', y: 'й', Z: 'З', z: 'з', C: 'С', c: 'с', W: 'В', w: 'в',
  };
  // Lotin nomlar (Telegram, MDH, km, TOP) kirillga o'tkazilmaydi
  return s.replace(/\b(Fast Logistika|Fast|Logistika|TOP|KB|km|Email|email|GPS|ADR|CMR|TIR)\b|[A-Za-z]/g, (m) => (m.length > 1 ? m : map[m] ?? m));
}

/** Lug'atni chuqur o'girish */
export function translitDeep<T>(obj: T): T {
  if (typeof obj === 'string') return toCyrillic(obj) as T;
  if (Array.isArray(obj)) return obj.map((x) => translitDeep(x)) as T;
  if (obj && typeof obj === 'object') {
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, translitDeep(v)])) as T;
  }
  return obj;
}
