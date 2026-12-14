// Shaharlar ma'lumotnomasi (frontend'dagi client/src/utils/geo.js bilan bir xil id'lar)
// r — mintaqa: UZ (O'zbekiston), CIS (MDH), EU (Yevropa), ASIA (Osiyo); c — davlat kodi
const CITIES = [
  ['tashkent', 'UZ', 'UZ'], ['samarkand', 'UZ', 'UZ'], ['bukhara', 'UZ', 'UZ'], ['andijan', 'UZ', 'UZ'],
  ['namangan', 'UZ', 'UZ'], ['fergana', 'UZ', 'UZ'], ['kokand', 'UZ', 'UZ'], ['nukus', 'UZ', 'UZ'],
  ['karshi', 'UZ', 'UZ'], ['termez', 'UZ', 'UZ'], ['navoi', 'UZ', 'UZ'], ['jizzakh', 'UZ', 'UZ'],
  ['gulistan', 'UZ', 'UZ'], ['urgench', 'UZ', 'UZ'], ['chirchik', 'UZ', 'UZ'], ['angren', 'UZ', 'UZ'],
  ['moscow', 'CIS', 'RU'], ['spb', 'CIS', 'RU'], ['kazan', 'CIS', 'RU'], ['yekaterinburg', 'CIS', 'RU'],
  ['novosibirsk', 'CIS', 'RU'], ['almaty', 'CIS', 'KZ'], ['astana', 'CIS', 'KZ'], ['shymkent', 'CIS', 'KZ'],
  ['bishkek', 'CIS', 'KG'], ['osh', 'CIS', 'KG'], ['dushanbe', 'CIS', 'TJ'], ['khujand', 'CIS', 'TJ'],
  ['ashgabat', 'CIS', 'TM'], ['minsk', 'CIS', 'BY'], ['baku', 'CIS', 'AZ'],
  ['istanbul', 'EU', 'TR'], ['warsaw', 'EU', 'PL'], ['berlin', 'EU', 'DE'], ['riga', 'EU', 'LV'],
  ['vilnius', 'EU', 'LT'], ['milan', 'EU', 'IT'],
  ['urumqi', 'ASIA', 'CN'], ['kashgar', 'ASIA', 'CN'], ['beijing', 'ASIA', 'CN'], ['tehran', 'ASIA', 'IR'],
  ['kabul', 'ASIA', 'AF'], ['dubai', 'ASIA', 'AE'], ['delhi', 'ASIA', 'IN'],
].map(([id, r, c]) => ({ id, r, c }));

const CITY_IDS = CITIES.map((x) => x.id);
const REGIONS = ['UZ', 'CIS', 'EU', 'ASIA'];
const BODY_TYPES = ['tent', 'ref', 'isotherm', 'container', 'open', 'tanker', 'carcarrier'];
const PAYMENTS = ['cash', 'transfer', 'card', 'negotiable'];
const CURRENCIES = ['UZS', 'USD'];
const regionOf = (id) => CITIES.find((x) => x.id === id)?.r;
const countryOf = (id) => CITIES.find((x) => x.id === id)?.c;

module.exports = { CITIES, CITY_IDS, REGIONS, BODY_TYPES, PAYMENTS, CURRENCIES, regionOf, countryOf };
