// Regressiya testlari — topilgan xatolar qaytib kelmasligi uchun (ishlab turgan API ga qarshi, test rejimida).
// Ishga tushirish:  API_URL=http://localhost:4000/api npm run test:regression
// DIQQAT: sinov hisoblari va e'lonlar yaratadi — faqat lokal yoki alohida sinov bazasida ishlating.
import { io } from 'socket.io-client';

const API = process.env.API_URL ?? 'http://localhost:4000/api';
let passed = 0;
const failed = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = () => Math.random().toString(36).slice(2, 8);

async function req(method, path, { token, body } = {}, retry = true) {
  const res = await fetch(API + path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 429 && retry) {
    const t = await res.clone().json().catch(() => ({}));
    if (t.code === 'RATE_LIMIT') { process.stdout.write('  ⏳ chegara — 61 s kutilmoqda…\n'); await sleep(61_000); return req(method, path, { token, body }, false); }
  }
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data };
}
async function test(name, fn) {
  try { await fn(); passed++; console.log(`  ✔ ${name}`); }
  catch (e) { failed.push(name); console.log(`  ✘ ${name}\n      ${e.message}`); }
}
const expect = (cond, msg) => { if (!cond) throw new Error(msg); };
const login = async (email, password) => (await req('POST', '/auth/login', { body: { email, password } })).data.token;
const listing = (over = {}) => ({
  type: 'CARGO', fromId: 'uz-toshkent-shahri', toId: 'ru-moskva', dateFrom: new Date(Date.now() + 86_400_000).toISOString(),
  cargoName: 'Sinov yuki', category: 'OTHER', bodyType: 'TENT', weightT: 10, currency: 'USD', payment: 'CASH', contactPhone: '+998901112233', ...over,
});
/** Telefon orqali yangi (tasdiqlangan) hisob */
async function phoneUser(extra = {}) {
  const phone = '+99891' + String(Math.floor(1e6 + Math.random() * 8.9e6));
  const s = await req('POST', '/auth/phone/start', { body: { phone } });
  const v = await req('POST', '/auth/phone/verify', { body: { phone, code: s.data.devCode, name: 'Sinov', role: 'CARRIER', ...extra } });
  return { ...v.data, phone, code: s.data.devCode, status: v.status, raw: v.data };
}

console.log(`\nRegressiya testlari → ${API}\n`);
const yuk = await login('yuk@logitask.uz', 'Demo12345');
const mashina = await login('mashina@logitask.uz', 'Demo12345');
const admin = await login('admin@logitask.uz', 'Admin12345');
expect(yuk && mashina && admin, 'Demo hisoblarga kirib bo\'lmadi — npm run db:seed');
const mashinaId = (await req('GET', '/auth/me', { token: mashina })).data.id;

console.log('Noto\'g\'ri so\'rovlar server xatosi (500) bermaydi');
await test('ro\'yxat filtrlarida noma\'lum qiymat', async () => {
  for (const q of ['body=XXX', 'cat=XXX', 'vk=XXX', 'pay=XXX', 'opt=constructor', 'from=%00', 'body=TENT,XXX']) {
    const r = await req('GET', `/listings?${q}`); expect(r.status < 500, `?${q} → ${r.status}`);
  }
  const some = await req('GET', '/listings?body=TENT,XXX'); expect(some.data.total > 0, 'to\'g\'ri qiymat ham ishlamay qoldi');
});
const own = (await req('POST', '/listings', { token: yuk, body: listing() })).data;
await test('e\'lonni tahrirlashda majburiy maydonni null qilib bo\'lmaydi', async () => {
  for (const body of [{ weightT: null }, { cargoName: null }, { toId: null }, { bodyType: null }, { fromId: null }]) {
    const r = await req('PATCH', `/listings/${own.id}`, { token: yuk, body }); expect(r.status === 400, `${JSON.stringify(body)} → ${r.status}`);
  }
});
await test('profilda ism va rolni null qilib bo\'lmaydi', async () => {
  for (const body of [{ name: null }, { role: null }]) {
    const r = await req('PATCH', '/users/me', { token: yuk, body }); expect(r.status === 400, `${JSON.stringify(body)} → ${r.status}`);
  }
});

console.log('Reyting va e\'lon');
await test('e\'lonni o\'chirish egasiga berilgan bahoni o\'chirib yubormaydi', async () => {
  const before = (await req('GET', `/users/${mashinaId}`)).data.rating.count;
  const l = (await req('POST', '/listings', { token: mashina, body: listing({ type: 'TRANSPORT' }) })).data;
  const c = (await req('POST', '/conversations', { token: yuk, body: { listingId: l.id } })).data;
  await req('POST', `/conversations/${c.id}/messages`, { token: yuk, body: { body: 'salom' } });
  await req('POST', `/conversations/${c.id}/messages`, { token: mashina, body: { body: 'salom' } });
  expect((await req('POST', '/ratings', { token: yuk, body: { conversationId: c.id, stars: 1, comment: 'sinov' } })).status === 201, 'baho qo\'yilmadi');
  expect((await req('DELETE', `/listings/${l.id}`, { token: mashina })).status === 200, 'e\'lon o\'chmadi');
  expect((await req('GET', `/listings/${l.id}`)).status === 404, 'o\'chgan e\'lon ochilyapti');
  const after = (await req('GET', `/users/${mashinaId}`)).data.rating.count;
  expect(after === before + 1, `baholar: ${before} → ${after}`);
  expect((await req('GET', `/conversations/${c.id}/messages`, { token: yuk })).status === 200, 'yozishma yo\'qoldi');
  const r = await req('POST', `/admin/listings/${l.id}/restore`, { token: admin }); expect(r.status === 400, `egasi o'chirgan e'lon tiklandi: ${r.status}`);
});

console.log('Bir vaqtdagi so\'rovlar');
await test('noto\'g\'ri taklif kodi SMS kodni "yoqib" yubormaydi', async () => {
  const u = await phoneUser({ referralCode: 'ZZZZZZ' });
  expect(u.raw.code === 'BAD_REFERRAL', `javob: ${JSON.stringify(u.raw).slice(0, 120)}`);
  const s = await req('POST', '/auth/phone/verify', { body: { phone: u.phone, code: u.code, name: 'Sinov', role: 'CARRIER' } });
  expect(s.status === 200, `o'sha kod ikkinchi urinishda: ${s.status} ${s.data.code}`);
});
await test('bonus kunlar parallel so\'rovda ikki marta sarflanmaydi', async () => {
  const boss = await phoneUser();
  await phoneUser({ referralCode: boss.user.referralCode }); // +3 kun
  const ls = [];
  for (let i = 0; i < 4; i++) ls.push((await req('POST', '/listings', { token: boss.token, body: listing({ type: 'TRANSPORT', contactPhone: boss.phone }) })).data.id);
  const rs = await Promise.all(ls.map((id) => req('POST', `/listings/${id}/boost`, { token: boss.token })));
  const days = (await req('GET', '/auth/me', { token: boss.token })).data.boostDays;
  expect(rs.filter((r) => r.status === 200).length === 1 && days === 0, `muvaffaqiyatli: ${rs.filter((r) => r.status === 200).length}, qolgan kun: ${days}`);
});
await test('kodni parallel terishda ham 5 tadan ortiq urinish bo\'lmaydi', async () => {
  const phone = '+99894' + String(Math.floor(1e6 + Math.random() * 8.9e6));
  const s = await req('POST', '/auth/phone/start', { body: { phone } });
  const wrong = (i) => { const c = String(100000 + i); return c === s.data.devCode ? '999999' : c; };
  await sleep(61_000); // "verify" chegarasi (10/daq) toza bo'lishi uchun
  const rs = await Promise.all(Array.from({ length: 9 }, (_, i) => req('POST', '/auth/phone/verify', { body: { phone, code: wrong(i) } }, false)));
  const checked = rs.filter((r) => r.data.attemptsLeft !== undefined).length;
  expect(checked <= 5, `${checked} ta urinish tekshirildi`);
});

console.log('Hisob bor-yo\'qligi oshkor bo\'lmaydi');
await test('login: mavjud va mavjud bo\'lmagan email bir xil javob beradi', async () => {
  const email = `a_${rnd()}@test.uz`;
  expect((await req('POST', '/auth/register', { body: { name: 'Sinov', email, password: 'Test12345', role: 'SHIPPER' } })).status === 201, 'ro\'yxat');
  for (let i = 0; i < 5; i++) {
    const a = await req('POST', '/auth/login', { body: { email, password: 'Xato12345' } });
    const b = await req('POST', '/auth/login', { body: { email: `yoq_${email}`, password: 'Xato12345' } });
    const shape = (r) => JSON.stringify([r.status, r.data.code, r.data.attemptsLeft]);
    expect(shape(a) === shape(b), `${i + 1}-urinish: bor ${shape(a)} / yo'q ${shape(b)}`);
  }
});
await test('"parolni unutdim" ketma-ket so\'ralganda ham farq qilmaydi', async () => {
  const ask = async (email) => { const r = await req('POST', '/auth/password/forgot', { body: { email } }); return r; };
  await ask('dispetcher@logitask.uz');
  const a = await ask('dispetcher@logitask.uz');
  const b = await ask(`yoq_${rnd()}@test.uz`);
  expect(a.status === b.status && a.data.code === b.data.code, `bor ${a.status} ${a.data.code} / yo'q ${b.status} ${b.data.code}`);
});

console.log('Jonli chat ulanishi');
await test('hisob bloklanganda ochiq chat ulanishi ham uziladi', async () => {
  const u = await phoneUser();
  expect(u.token, `hisob ochilmadi: ${JSON.stringify(u.raw).slice(0, 120)}`);
  const s = io(API.replace(/\/api$/, '') + '/ws', { auth: { token: u.token }, transports: ['websocket'], reconnection: false });
  await new Promise((ok, no) => { s.on('connect', ok); s.on('connect_error', no); });
  await sleep(400);
  expect(s.connected, 'ulanmadi');
  await req('POST', `/admin/users/${u.user.id}/block`, { token: admin });
  await sleep(600);
  const still = s.connected; s.close();
  expect(!still, 'bloklangan foydalanuvchi hali ham ulangan');
});

await req('DELETE', `/listings/${own.id}`, { token: yuk });
console.log(`\n${passed} ta o'tdi, ${failed.length} ta xato${failed.length ? ':\n  - ' + failed.join('\n  - ') : ''}\n`);
process.exit(failed.length ? 1 : 0);
