// O'zbekiston hududlari va tumanlari + xorijiy shaharlar ma'lumotnomasi
// Kirillcha nomlar lotinchadan avtomatik o'giriladi. Ruscha nomlar viloyat va yirik shaharlar uchun
// qo'lda berilgan, qolganlari kirillchadan soddalashtirilgan transliteratsiya.

import { COUNTRIES } from './world';
import COORDS from './coords.json';

export type Loc = {
  id: string;
  kind: 'REGION' | 'DISTRICT' | 'CITY' | 'COUNTRY';
  country: string;
  parentId: string | null;
  nameUz: string;
  nameUzc: string;
  nameRu: string;
  sort: number;
  lat?: number | null;
  lng?: number | null;
};

const slug = (s: string) =>
  s.toLowerCase().replace(/[‘’`']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** O'zbek lotin → o'zbek kirill */
export function toCyrillic(input: string): string {
  const s = input.replace(/[‘’`ʻʼ]/g, "'");
  const pairs: [RegExp, string][] = [
    [/O'/g, 'Ў'], [/o'/g, 'ў'], [/G'/g, 'Ғ'], [/g'/g, 'ғ'],
    [/Sh/g, 'Ш'], [/sh/g, 'ш'], [/SH/g, 'Ш'], [/Ch/g, 'Ч'], [/ch/g, 'ч'],
    [/Yo/g, 'Ё'], [/yo/g, 'ё'], [/Yu/g, 'Ю'], [/yu/g, 'ю'], [/Ya/g, 'Я'], [/ya/g, 'я'],
    [/\bYe/g, 'Е'], [/\bye/g, 'е'], [/\bE/g, 'Э'], [/\be/g, 'э'],
    [/'/g, 'ъ'],
  ];
  let out = s;
  for (const [re, rep] of pairs) out = out.replace(re, rep);
  const map: Record<string, string> = {
    A: 'А', a: 'а', B: 'Б', b: 'б', D: 'Д', d: 'д', E: 'Е', e: 'е', F: 'Ф', f: 'ф', G: 'Г', g: 'г',
    H: 'Ҳ', h: 'ҳ', I: 'И', i: 'и', J: 'Ж', j: 'ж', K: 'К', k: 'к', L: 'Л', l: 'л', M: 'М', m: 'м',
    N: 'Н', n: 'н', O: 'О', o: 'о', P: 'П', p: 'п', Q: 'Қ', q: 'қ', R: 'Р', r: 'р', S: 'С', s: 'с',
    T: 'Т', t: 'т', U: 'У', u: 'у', V: 'В', v: 'в', X: 'Х', x: 'х', Y: 'Й', y: 'й', Z: 'З', z: 'з',
    C: 'С', c: 'с', W: 'В', w: 'в',
  };
  return out.replace(/[A-Za-z]/g, (ch) => map[ch] ?? ch);
}

/** O'zbek kirill → rus yozuviga yaqin transliteratsiya (tumanlar uchun) */
function cyrToRu(s: string): string {
  return s.replace(/Ў/g, 'У').replace(/ў/g, 'у').replace(/Ғ/g, 'Г').replace(/ғ/g, 'г')
    .replace(/Қ/g, 'К').replace(/қ/g, 'к').replace(/Ҳ/g, 'Х').replace(/ҳ/g, 'х').replace(/ъ/g, '');
}

// [viloyat lotin, viloyat ruscha, ma'muriy markaz, [ [nom, 'c'|'t', ruscha?], ... ] ]
type D = [string, 'c' | 't', string?];
const UZ: [string, string, D[]][] = [
  ["Toshkent shahri", 'г. Ташкент', [
    ['Bektemir', 't', 'Бектемир'], ['Chilonzor', 't', 'Чиланзар'], ['Mirobod', 't', 'Мирабад'], ["Mirzo Ulug'bek", 't', 'Мирзо-Улугбек'],
    ['Olmazor', 't', 'Алмазар'], ['Sergeli', 't', 'Сергели'], ['Shayxontohur', 't', 'Шайхантахур'], ['Uchtepa', 't', 'Учтепа'],
    ['Yakkasaroy', 't', 'Яккасарай'], ['Yashnobod', 't', 'Яшнабад'], ['Yunusobod', 't', 'Юнусабад'], ['Yangihayot', 't', 'Янгихаят'],
  ]],
  ["Toshkent viloyati", 'Ташкентская область', [
    ['Nurafshon', 'c', 'Нурафшан'], ['Angren', 'c', 'Ангрен'], ['Bekobod', 'c', 'Бекабад'], ['Chirchiq', 'c', 'Чирчик'],
    ['Olmaliq', 'c', 'Алмалык'], ['Ohangaron', 'c', 'Ахангаран'], ["Yangiyo'l", 'c', 'Янгиюль'],
    ['Bekobod', 't', 'Бекабадский'], ["Bo'stonliq", 't', 'Бостанлыкский'], ["Bo'ka", 't', 'Букинский'], ['Chinoz', 't', 'Чиназский'],
    ['Qibray', 't', 'Кибрайский'], ['Ohangaron', 't', 'Ахангаранский'], ["Oqqo'rg'on", 't', 'Аккурганский'], ['Parkent', 't', 'Паркентский'],
    ['Piskent', 't', 'Пскентский'], ['Quyi Chirchiq', 't', 'Куйичирчикский'], ["O'rta Chirchiq", 't', 'Уртачирчикский'],
    ["Yangiyo'l", 't', 'Янгиюльский'], ['Yuqori Chirchiq', 't', 'Юкоричирчикский'], ['Zangiota', 't', 'Зангиатинский'], ['Toshkent', 't', 'Ташкентский'],
  ]],
  ["Andijon viloyati", 'Андижанская область', [
    ['Andijon', 'c', 'Андижан'], ['Xonobod', 'c', 'Ханабад'], ['Andijon', 't', 'Андижанский'], ['Asaka', 't', 'Асакинский'],
    ['Baliqchi', 't', 'Балыкчинский'], ["Bo'ston", 't', 'Бустанский'], ['Buloqboshi', 't', 'Булакбашинский'], ['Izboskan', 't', 'Избасканский'],
    ['Jalaquduq', 't', 'Джалакудукский'], ["Xo'jaobod", 't', 'Ходжаабадский'], ["Qo'rg'ontepa", 't', 'Кургантепинский'], ['Marhamat', 't', 'Мархаматский'],
    ["Oltinko'l", 't', 'Алтынкульский'], ['Paxtaobod', 't', 'Пахтаабадский'], ['Shahrixon', 't', 'Шахриханский'], ["Ulug'nor", 't', 'Улугнорский'],
  ]],
  ["Buxoro viloyati", 'Бухарская область', [
    ['Buxoro', 'c', 'Бухара'], ['Kogon', 'c', 'Каган'], ['Buxoro', 't', 'Бухарский'], ["G'ijduvon", 't', 'Гиждуванский'],
    ['Jondor', 't', 'Жондорский'], ['Kogon', 't', 'Каганский'], ['Olot', 't', 'Алатский'], ['Peshku', 't', 'Пешкунский'],
    ["Qorako'l", 't', 'Каракульский'], ['Qorovulbozor', 't', 'Караулбазарский'], ['Romitan', 't', 'Ромитанский'], ['Shofirkon', 't', 'Шафирканский'], ['Vobkent', 't', 'Вабкентский'],
  ]],
  ["Farg'ona viloyati", 'Ферганская область', [
    ["Farg'ona", 'c', 'Фергана'], ["Marg'ilon", 'c', 'Маргилан'], ["Qo'qon", 'c', 'Коканд'], ['Quvasoy', 'c', 'Кувасай'],
    ['Oltiariq', 't', 'Алтыарыкский'], ["Bag'dod", 't', 'Багдадский'], ['Beshariq', 't', 'Бешарыкский'], ['Buvayda', 't', 'Бувайдинский'],
    ["Dang'ara", 't', 'Дангаринский'], ["Farg'ona", 't', 'Ферганский'], ['Furqat', 't', 'Фуркатский'], ["Qo'shtepa", 't', 'Куштепинский'],
    ['Quva', 't', 'Кувинский'], ['Rishton', 't', 'Риштанский'], ["So'x", 't', 'Сохский'], ['Toshloq', 't', 'Ташлакский'],
    ["Uchko'prik", 't', 'Учкуприкский'], ["O'zbekiston", 't', 'Узбекистанский'], ['Yozyovon', 't', 'Язъяванский'],
  ]],
  ["Jizzax viloyati", 'Джизакская область', [
    ['Jizzax', 'c', 'Джизак'], ['Arnasoy', 't', 'Арнасайский'], ['Baxmal', 't', 'Бахмальский'], ["Do'stlik", 't', 'Дустликский'],
    ['Forish', 't', 'Фаришский'], ["G'allaorol", 't', 'Галляаральский'], ['Sharof Rashidov', 't', 'Шараф-Рашидовский'], ["Mirzacho'l", 't', 'Мирзачульский'],
    ['Paxtakor', 't', 'Пахтакорский'], ['Yangiobod', 't', 'Янгиабадский'], ['Zafarobod', 't', 'Зафарабадский'], ['Zarbdor', 't', 'Зарбдарский'], ['Zomin', 't', 'Зааминский'],
  ]],
  ["Xorazm viloyati", 'Хорезмская область', [
    ['Urganch', 'c', 'Ургенч'], ['Xiva', 'c', 'Хива'], ["Bog'ot", 't', 'Багатский'], ['Gurlan', 't', 'Гурленский'], ['Xonqa', 't', 'Ханкинский'],
    ['Hazorasp', 't', 'Хазараспский'], ['Xiva', 't', 'Хивинский'], ["Qo'shko'pir", 't', 'Кошкупырский'], ['Shovot', 't', 'Шаватский'],
    ['Urganch', 't', 'Ургенчский'], ['Yangiariq', 't', 'Янгиарыкский'], ['Yangibozor', 't', 'Янгибазарский'], ["Tuproqqal'a", 't', 'Тупраккалинский'],
  ]],
  ["Namangan viloyati", 'Наманганская область', [
    ['Namangan', 'c', 'Наманган'], ['Chortoq', 't', 'Чартакский'], ['Chust', 't', 'Чустский'], ['Kosonsoy', 't', 'Касансайский'],
    ['Mingbuloq', 't', 'Мингбулакский'], ['Namangan', 't', 'Наманганский'], ['Norin', 't', 'Нарынский'], ['Pop', 't', 'Папский'],
    ["To'raqo'rg'on", 't', 'Туракурганский'], ["Uchqo'rg'on", 't', 'Учкурганский'], ['Uychi', 't', 'Уйчинский'], ["Yangiqo'rg'on", 't', 'Янгикурганский'], ['Davlatobod', 't', 'Давлатабадский'],
  ]],
  ["Navoiy viloyati", 'Навоийская область', [
    ['Navoiy', 'c', 'Навои'], ['Zarafshon', 'c', 'Зарафшан'], ["G'ozg'on", 'c', 'Газган'], ['Konimex', 't', 'Канимехский'], ['Karmana', 't', 'Карманинский'],
    ['Qiziltepa', 't', 'Кызылтепинский'], ['Xatirchi', 't', 'Хатырчинский'], ['Navbahor', 't', 'Навбахорский'], ['Nurota', 't', 'Нуратинский'],
    ['Tomdi', 't', 'Тамдынский'], ['Uchquduq', 't', 'Учкудукский'],
  ]],
  ["Qashqadaryo viloyati", 'Кашкадарьинская область', [
    ['Qarshi', 'c', 'Карши'], ['Shahrisabz', 'c', 'Шахрисабз'], ['Chiroqchi', 't', 'Чиракчинский'], ['Dehqonobod', 't', 'Дехканабадский'],
    ["G'uzor", 't', 'Гузарский'], ['Qamashi', 't', 'Камашинский'], ['Qarshi', 't', 'Каршинский'], ['Kasbi', 't', 'Касбийский'],
    ['Kitob', 't', 'Китабский'], ['Koson', 't', 'Касанский'], ['Mirishkor', 't', 'Миришкорский'], ['Muborak', 't', 'Мубарекский'],
    ['Nishon', 't', 'Нишанский'], ['Shahrisabz', 't', 'Шахрисабзский'], ["Yakkabog'", 't', 'Яккабагский'], ["Ko'kdala", 't', 'Кукдалинский'],
  ]],
  ["Samarqand viloyati", 'Самаркандская область', [
    ['Samarqand', 'c', 'Самарканд'], ["Kattaqo'rg'on", 'c', 'Каттакурган'], ["Bulung'ur", 't', 'Булунгурский'], ['Ishtixon', 't', 'Иштыханский'],
    ['Jomboy', 't', 'Джамбайский'], ["Kattaqo'rg'on", 't', 'Каттакурганский'], ['Narpay', 't', 'Нарпайский'], ['Nurobod', 't', 'Нурабадский'],
    ['Oqdaryo', 't', 'Акдарьинский'], ['Paxtachi', 't', 'Пахтачийский'], ['Payariq', 't', 'Пайарыкский'], ["Pastdarg'om", 't', 'Пастдаргомский'],
    ["Qo'shrabot", 't', 'Кошрабадский'], ['Samarqand', 't', 'Самаркандский'], ['Toyloq', 't', 'Тайлакский'], ['Urgut', 't', 'Ургутский'],
  ]],
  ["Sirdaryo viloyati", 'Сырдарьинская область', [
    ['Guliston', 'c', 'Гулистан'], ['Yangiyer', 'c', 'Янгиер'], ['Shirin', 'c', 'Ширин'], ['Boyovut', 't', 'Баяутский'],
    ['Guliston', 't', 'Гулистанский'], ['Xovos', 't', 'Хавастский'], ['Mirzaobod', 't', 'Мирзаабадский'], ['Oqoltin', 't', 'Акалтынский'],
    ['Sardoba', 't', 'Сардобинский'], ['Sayxunobod', 't', 'Сайхунабадский'], ['Sirdaryo', 't', 'Сырдарьинский'],
  ]],
  ["Surxondaryo viloyati", 'Сурхандарьинская область', [
    ['Termiz', 'c', 'Термез'], ['Angor', 't', 'Ангорский'], ['Bandixon', 't', 'Бандиханский'], ['Boysun', 't', 'Байсунский'],
    ['Denov', 't', 'Денауский'], ["Jarqo'rg'on", 't', 'Джаркурганский'], ['Qiziriq', 't', 'Кизирикский'], ["Qumqo'rg'on", 't', 'Кумкурганский'],
    ['Muzrabot', 't', 'Музрабадский'], ['Oltinsoy', 't', 'Алтынсайский'], ['Sariosiyo', 't', 'Сариасийский'], ['Sherobod', 't', 'Шерабадский'],
    ["Sho'rchi", 't', 'Шурчинский'], ['Termiz', 't', 'Термезский'], ['Uzun', 't', 'Узунский'],
  ]],
  ["Qoraqalpog'iston Respublikasi", 'Республика Каракалпакстан', [
    ['Nukus', 'c', 'Нукус'], ['Taxiatosh', 'c', 'Тахиаташ'], ['Amudaryo', 't', 'Амударьинский'], ['Beruniy', 't', 'Берунийский'],
    ["Bo'zatov", 't', 'Бозатауский'], ['Chimboy', 't', 'Чимбайский'], ["Ellikqal'a", 't', 'Элликкалинский'], ['Kegeyli', 't', 'Кегейлийский'],
    ["Mo'ynoq", 't', 'Муйнакский'], ['Nukus', 't', 'Нукусский'], ["Qanliko'l", 't', 'Канлыкульский'], ["Qo'ng'irot", 't', 'Кунградский'],
    ["Qorao'zak", 't', 'Караузякский'], ['Shumanay', 't', 'Шуманайский'], ["Taxtako'pir", 't', 'Тахтакупырский'], ["To'rtko'l", 't', 'Турткульский'], ["Xo'jayli", 't', 'Ходжейлийский'],
  ]],
];


export function buildLocations(): Loc[] {
  const out: Loc[] = [];
  UZ.forEach(([region, regionRu, items], ri) => {
    const rid = 'uz-' + slug(region);
    out.push({ id: rid, kind: 'REGION', country: 'UZ', parentId: null, nameUz: region, nameUzc: toCyrillic(region), nameRu: regionRu, sort: ri });
    items.forEach(([name, t, ru], di) => {
      const isCity = t === 'c';
      const nameUz = isCity ? name : `${name} tumani`;
      const nameUzc = isCity ? toCyrillic(name) : `${toCyrillic(name)} тумани`;
      const base = ru ?? cyrToRu(toCyrillic(name));
      const nameRu = isCity ? base : `${base} район`;
      out.push({ id: `${rid}--${slug(name)}${isCity ? '' : '-t'}`, kind: 'DISTRICT', country: 'UZ', parentId: rid, nameUz, nameUzc, nameRu, sort: isCity ? di : 100 + di });
    });
  });
  // Davlatlar: O'zbekiston (viloyatlari o'z holicha) va xorij — shaharlar davlatga bog'lanadi
  out.push({ id: 'uz', kind: 'COUNTRY', country: 'UZ', parentId: null, nameUz: "O'zbekiston", nameUzc: toCyrillic("O'zbekiston"), nameRu: 'Узбекистан', sort: 900 });
  COUNTRIES.forEach(([cc, cuz, cru, cities], ci) => {
    const cid = cc.toLowerCase();
    out.push({ id: cid, kind: 'COUNTRY', country: cc, parentId: null, nameUz: cuz, nameUzc: toCyrillic(cuz), nameRu: cru, sort: 901 + ci });
    cities.forEach(([uz, ru], i) => {
      out.push({ id: `${cid}-${slug(uz)}`, kind: 'CITY', country: cc, parentId: cid, nameUz: uz, nameUzc: toCyrillic(uz), nameRu: ru, sort: 1000 + ci * 100 + i });
    });
  });
  // Koordinatalar (GeoNames, CC BY 4.0) — xaritada marshrut chizish uchun
  const C = COORDS as Record<string, [number, number]>;
  for (const x of out) { const c = C[x.id]; x.lat = c ? c[0] : null; x.lng = c ? c[1] : null; }
  return out;
}
