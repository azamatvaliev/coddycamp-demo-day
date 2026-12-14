import { getLang } from '../i18n/LangContext';

// Shaharlar (id'lar server/src/data/geo.js bilan bir xil)
export const CITIES = [
  ['tashkent', 'UZ', 'UZ', 'Toshkent', 'Ташкент'], ['samarkand', 'UZ', 'UZ', 'Samarqand', 'Самарканд'],
  ['bukhara', 'UZ', 'UZ', 'Buxoro', 'Бухара'], ['andijan', 'UZ', 'UZ', 'Andijon', 'Андижан'],
  ['namangan', 'UZ', 'UZ', 'Namangan', 'Наманган'], ['fergana', 'UZ', 'UZ', 'Farg\'ona', 'Фергана'],
  ['kokand', 'UZ', 'UZ', 'Qo\'qon', 'Коканд'], ['nukus', 'UZ', 'UZ', 'Nukus', 'Нукус'],
  ['karshi', 'UZ', 'UZ', 'Qarshi', 'Карши'], ['termez', 'UZ', 'UZ', 'Termiz', 'Термез'],
  ['navoi', 'UZ', 'UZ', 'Navoiy', 'Навои'], ['jizzakh', 'UZ', 'UZ', 'Jizzax', 'Джизак'],
  ['gulistan', 'UZ', 'UZ', 'Guliston', 'Гулистан'], ['urgench', 'UZ', 'UZ', 'Urganch', 'Ургенч'],
  ['chirchik', 'UZ', 'UZ', 'Chirchiq', 'Чирчик'], ['angren', 'UZ', 'UZ', 'Angren', 'Ангрен'],
  ['moscow', 'CIS', 'RU', 'Moskva', 'Москва'], ['spb', 'CIS', 'RU', 'Sankt-Peterburg', 'Санкт-Петербург'],
  ['kazan', 'CIS', 'RU', 'Qozon', 'Казань'], ['yekaterinburg', 'CIS', 'RU', 'Yekaterinburg', 'Екатеринбург'],
  ['novosibirsk', 'CIS', 'RU', 'Novosibirsk', 'Новосибирск'], ['almaty', 'CIS', 'KZ', 'Olmaota', 'Алматы'],
  ['astana', 'CIS', 'KZ', 'Astana', 'Астана'], ['shymkent', 'CIS', 'KZ', 'Chimkent', 'Шымкент'],
  ['bishkek', 'CIS', 'KG', 'Bishkek', 'Бишкек'], ['osh', 'CIS', 'KG', 'O\'sh', 'Ош'],
  ['dushanbe', 'CIS', 'TJ', 'Dushanbe', 'Душанбе'], ['khujand', 'CIS', 'TJ', 'Xo\'jand', 'Худжанд'],
  ['ashgabat', 'CIS', 'TM', 'Ashxobod', 'Ашхабад'], ['minsk', 'CIS', 'BY', 'Minsk', 'Минск'],
  ['baku', 'CIS', 'AZ', 'Boku', 'Баку'],
  ['istanbul', 'EU', 'TR', 'Istanbul', 'Стамбул'], ['warsaw', 'EU', 'PL', 'Varshava', 'Варшава'],
  ['berlin', 'EU', 'DE', 'Berlin', 'Берлин'], ['riga', 'EU', 'LV', 'Riga', 'Рига'],
  ['vilnius', 'EU', 'LT', 'Vilnyus', 'Вильнюс'], ['milan', 'EU', 'IT', 'Milan', 'Милан'],
  ['urumqi', 'ASIA', 'CN', 'Urumchi', 'Урумчи'], ['kashgar', 'ASIA', 'CN', 'Qashqar', 'Кашгар'],
  ['beijing', 'ASIA', 'CN', 'Pekin', 'Пекин'], ['tehran', 'ASIA', 'IR', 'Tehron', 'Тегеран'],
  ['kabul', 'ASIA', 'AF', 'Kobul', 'Кабул'], ['dubai', 'ASIA', 'AE', 'Dubay', 'Дубай'],
  ['delhi', 'ASIA', 'IN', 'Dehli', 'Дели'],
].map(([id, r, c, uz, ru]) => ({ id, r, c, uz, ru }));

export const REGIONS = ['UZ', 'CIS', 'EU', 'ASIA'];
export const BODY_TYPES = ['tent', 'ref', 'isotherm', 'container', 'open', 'tanker', 'carcarrier'];
export const PAYMENTS = ['cash', 'transfer', 'card', 'negotiable'];
export const CURRENCIES = ['UZS', 'USD'];

export const cityName = (id) => {
  const c = CITIES.find((x) => x.id === id);
  return c ? c[getLang()] : id;
};
export const cityCountry = (id) => CITIES.find((x) => x.id === id)?.c || '';
export const citiesOf = (region) => CITIES.filter((x) => !region || x.r === region);

export const fmtMoney = (n, cur) => {
  if (n == null) return null;
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return cur === 'USD' ? `$${s}` : `${s} ${getLang() === 'ru' ? 'сум' : 'so\'m'}`;
};
