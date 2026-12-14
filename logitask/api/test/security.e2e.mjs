// Xavfsizlik testlari — ishlab turgan API ga qarshi (lokal, test rejimida: Telegram bot yo'q, kodlar javobda).
// Ishga tushirish:  API_URL=http://localhost:4000/api node test/security.e2e.mjs
// Demo ma'lumotlar kerak: yuk@ / mashina@ / admin@ (npm run db:seed).
const API = process.env.API_URL ?? 'http://localhost:4000/api';
const ORIGIN_OK = process.env.WEB_ORIGIN_TEST ?? 'http://localhost:3100';
let passed = 0;
const failed = [];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function req(method, path, { token, body, headers = {}, raw } = {}, retry = true) {
  const res = await fetch(API + path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  // So'rovlar chegarasiga urilsak — bir daqiqa kutib qayta urinamiz (testlar ko'p so'rov yuboradi)
  if (res.status === 429 && retry && !raw) { process.stdout.write('  ⏳ chegara — 61 s kutilmoqda…\n'); await sleep(61_000); return req(method, path, { token, body, headers, raw }, false); }
  if (raw) return res;
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, headers: res.headers };
}
async function test(name, fn) {
  try { await fn(); passed++; console.log(`  ✔ ${name}`); }
  catch (e) { failed.push(name); console.log(`  ✘ ${name}\n      ${e.message}`); }
}
function expect(cond, msg) { if (!cond) throw new Error(msg); }
const rnd = () => Math.random().toString(36).slice(2, 8);
const login = async (email, password) => (await req('POST', '/auth/login', { body: { email, password } })).data.token;
const register = async (extra = {}) => {
  const email = `t_${rnd()}@test.uz`;
  const r = await req('POST', '/auth/register', { body: { name: 'Test User', email, password: 'Test12345', role: 'SHIPPER', ...extra } });
  expect(r.status === 201, `ro'yxat: ${r.status} ${JSON.stringify(r.data)}`);
  return { email, token: r.data.token, user: r.data.user };
};
const listingBody = (over = {}) => ({
  type: 'CARGO', fromId: 'uz-toshkent-shahri', toId: 'ru-moskva', dateFrom: new Date(Date.now() + 86_400_000).toISOString(),
  cargoName: 'Sinov yuki', category: 'OTHER', bodyType: 'TENT', weightT: 10, currency: 'USD', payment: 'CASH', contactPhone: '+998901112233', ...over,
});

console.log(`\nLogiTask xavfsizlik testlari → ${API}\n`);

const yuk = await login('yuk@logitask.uz', 'Demo12345');
const mashina = await login('mashina@logitask.uz', 'Demo12345');
const admin = await login('admin@logitask.uz', 'Admin12345');
expect(yuk && mashina && admin, 'Demo hisoblarga kirib bo\'lmadi — npm run db:seed');

console.log('Server va sozlamalar');
await test('health baza bilan ishlaydi', async () => {
  const r = await req('GET', '/health'); expect(r.status === 200 && r.data.ok, JSON.stringify(r.data));
});
await test('xavfsizlik sarlavhalari (helmet) bor, X-Powered-By yo\'q', async () => {
  const r = await req('GET', '/health');
  expect(r.headers.get('x-content-type-options') === 'nosniff', 'nosniff yo\'q');
  expect(r.headers.get('x-frame-options'), 'x-frame-options yo\'q');
  expect(!r.headers.get('x-powered-by'), 'x-powered-by bor');
});
await test('CORS: begona sayt ruxsat olmaydi, o\'z saytimiz oladi', async () => {
  const bad = await req('GET', '/health', { headers: { Origin: 'https://evil.example' } });
  expect(!bad.headers.get('access-control-allow-origin'), 'begona origin ruxsat oldi');
  const ok = await req('GET', '/health', { headers: { Origin: ORIGIN_OK } });
  expect(ok.headers.get('access-control-allow-origin') === ORIGIN_OK, 'o\'z origin ruxsat olmadi');
});

console.log('Avtorizatsiya');
await test('tokensiz yopiq marshrutlar → 401', async () => {
  for (const p of ['/conversations', '/listings/mine', '/auth/me', '/admin/stats', '/users/me/referrals']) {
    const r = await req('GET', p); expect(r.status === 401, `${p} → ${r.status}`);
  }
});
await test('soxta / buzilgan token → 401', async () => {
  const forged = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ4Iiwic2lkIjoieSJ9.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  expect((await req('GET', '/auth/me', { token: forged })).status === 401, 'soxta token o\'tdi');
  expect((await req('GET', '/auth/me', { token: yuk.slice(0, -2) + 'xx' })).status === 401, 'buzilgan token o\'tdi');
  const none = Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url') + '.' + Buffer.from('{"sub":"a","sid":"b"}').toString('base64url') + '.';
  expect((await req('GET', '/auth/me', { token: none })).status === 401, 'alg=none token o\'tdi');
});
await test('oddiy foydalanuvchi admin panelga kira olmaydi → 403', async () => {
  for (const [m, p] of [['GET', '/admin/stats'], ['GET', '/admin/users'], ['POST', '/admin/users/x/block']]) {
    const r = await req(m, p, { token: yuk }); expect(r.status === 403, `${p} → ${r.status}`);
  }
});
await test('ro\'yxatda ADMIN rolini tanlab bo\'lmaydi', async () => {
  const r = await req('POST', '/auth/register', { body: { name: 'Hack', email: `h_${rnd()}@t.uz`, password: 'Test12345', role: 'ADMIN' } });
  expect(r.status === 400, `status ${r.status}`);
});
await test('profilda rolni ADMIN qilib bo\'lmaydi, ortiqcha maydonlar rad etiladi', async () => {
  expect((await req('PATCH', '/users/me', { token: yuk, body: { role: 'ADMIN' } })).status === 400, 'role ADMIN o\'tdi');
  expect((await req('PATCH', '/users/me', { token: yuk, body: { isBlocked: false, boostDays: 999 } })).status === 400, 'ortiqcha maydon o\'tdi');
});

console.log('Boshqalarning ma\'lumotlari (IDOR)');
const mine = await req('POST', '/listings', { token: yuk, body: listingBody() });
await test('yuk egasi e\'lon yarata oladi', async () => expect(mine.status === 201, `${mine.status} ${JSON.stringify(mine.data)}`));
const lid = mine.data.id;
await test('boshqa odam e\'lonni tahrirlay/o\'chira/yopa olmaydi', async () => {
  expect((await req('PATCH', `/listings/${lid}`, { token: mashina, body: { weightT: 1 } })).status === 403, 'PATCH o\'tdi');
  expect((await req('DELETE', `/listings/${lid}`, { token: mashina })).status === 403, 'DELETE o\'tdi');
  expect((await req('POST', `/listings/${lid}/close`, { token: mashina })).status === 403, 'close o\'tdi');
});
await test('mehmon telefon raqamni ko\'rmaydi, a\'zo ko\'radi', async () => {
  const g = await req('GET', `/listings/${lid}`); expect(g.data.contactPhone === null && g.data.contactHidden, 'mehmonga telefon ko\'rindi');
  const u = await req('GET', `/listings/${lid}`, { token: mashina }); expect(u.data.contactPhone, 'a\'zoga telefon ko\'rinmadi');
});
const conv = await req('POST', '/conversations', { token: mashina, body: { listingId: lid } });
await test('begona odam suhbatni o\'qiy/yozа olmaydi', async () => {
  expect(conv.status === 201, `suhbat: ${conv.status} ${JSON.stringify(conv.data)}`);
  const outsider = await login('dispetcher@logitask.uz', 'Demo12345');
  expect((await req('GET', `/conversations/${conv.data.id}`, { token: outsider })).status === 404, 'o\'qidi');
  expect((await req('GET', `/conversations/${conv.data.id}/messages`, { token: outsider })).status === 404, 'xabarlarni o\'qidi');
  expect((await req('POST', `/conversations/${conv.data.id}/messages`, { token: outsider, body: { body: 'x' } })).status === 404, 'yozdi');
});
await test('noto\'g\'ri "before" parametri 500 emas, 400 beradi', async () => {
  const r = await req('GET', `/conversations/${conv.data.id}/messages?before=xxx`, { token: mashina }); expect(r.status === 400, `status ${r.status}`);
});
await test('suhbat qatnashchisi bo\'lmagan odam baho qo\'ya olmaydi', async () => {
  const outsider = await login('dispetcher@logitask.uz', 'Demo12345');
  expect((await req('POST', '/ratings', { token: outsider, body: { conversationId: conv.data.id, stars: 1 } })).status === 404, 'baho qo\'ydi');
});

console.log('Avatar');
const A = await register();
await test('rasm emas fayl (soxta PNG) rad etiladi', async () => {
  const fake = 'data:image/png;base64,' + Buffer.from('<script>alert(1)</script>').toString('base64');
  const r = await req('PUT', '/users/me/avatar', { token: A.token, body: { dataUrl: fake } }); expect(r.status === 400, `status ${r.status}`);
});
await test('haqiqiy PNG qabul qilinadi va xavfsiz sarlavhalar bilan beriladi', async () => {
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  const r = await req('PUT', '/users/me/avatar', { token: A.token, body: { dataUrl: 'data:image/png;base64,' + png } });
  expect(r.status === 200 && r.data.avatarUrl?.startsWith(`/users/${A.user.id}/avatar`), JSON.stringify(r.data).slice(0, 200));
  const img = await req('GET', r.data.avatarUrl, { raw: true });
  expect(img.status === 200 && img.headers.get('content-type') === 'image/png', 'rasm berilmadi');
  expect(img.headers.get('x-content-type-options') === 'nosniff', 'nosniff yo\'q');
});
await test('e\'lonlar ro\'yxatida rasm baytlari (data:) yuborilmaydi', async () => {
  const r = await req('GET', '/listings?limit=50'); expect(!JSON.stringify(r.data).includes('data:image'), 'data URL topildi');
});

console.log('Telefon tasdiqlash (spamga qarshi)');
await test('telefoni tasdiqlanmagan hisob e\'lon bera olmaydi → PHONE_REQUIRED', async () => {
  const r = await req('POST', '/listings', { token: A.token, body: listingBody() }); expect(r.status === 403 && r.data.code === 'PHONE_REQUIRED', `${r.status} ${r.data.code}`);
});
await test('telefoni tasdiqlanmagan hisob yangi suhbat boshlay olmaydi', async () => {
  const r = await req('POST', '/conversations', { token: A.token, body: { listingId: lid } }); expect(r.data.code === 'PHONE_REQUIRED', `${r.status} ${r.data.code}`);
});
await test('boshqaning raqamini ulab bo\'lmaydi → PHONE_TAKEN', async () => {
  const r = await req('POST', '/users/me/phone/start', { token: A.token, body: { phone: '+998901112233' } }); expect(r.data.code === 'PHONE_TAKEN', `${r.status} ${r.data.code}`);
});
const phoneA = '+99893' + String(Math.floor(1e6 + Math.random() * 8e6));
await test('noto\'g\'ri kod rad etiladi, to\'g\'ri kod bilan telefon ulanadi va e\'lon berish ochiladi', async () => {
  const s = await req('POST', '/users/me/phone/start', { token: A.token, body: { phone: phoneA } });
  expect(s.status === 200 && s.data.devCode, `start ${s.status} ${JSON.stringify(s.data)}`);
  const bad = await req('POST', '/users/me/phone/verify', { token: A.token, body: { phone: phoneA, code: s.data.devCode === '111111' ? '222222' : '111111' } });
  expect(bad.data.code === 'CODE_INVALID', `noto'g'ri kod: ${bad.data.code}`);
  const ok = await req('POST', '/users/me/phone/verify', { token: A.token, body: { phone: phoneA, code: s.data.devCode } });
  expect(ok.status === 200 && ok.data.phoneVerified, `verify ${ok.status} ${JSON.stringify(ok.data)}`);
  const reuse = await req('POST', '/users/me/phone/verify', { token: A.token, body: { phone: phoneA, code: s.data.devCode } });
  expect(reuse.status === 400, 'kod ikkinchi marta ishladi');
  const l = await req('POST', '/listings', { token: A.token, body: listingBody({ contactPhone: phoneA }) });
  expect(l.status === 201, `e'lon ${l.status}`);
});

console.log('Parol');
const C = await register();
await test('parolni o\'zgartirish joriy parolsiz/noto\'g\'ri parol bilan ishlamaydi', async () => {
  expect((await req('POST', '/users/me/password', { token: C.token, body: { password: 'New12345x' } })).data.code === 'WRONG_PASSWORD', 'joriy parolsiz o\'tdi');
  expect((await req('POST', '/users/me/password', { token: C.token, body: { current: 'xxx', password: 'New12345x' } })).data.code === 'WRONG_PASSWORD', 'noto\'g\'ri parol bilan o\'tdi');
});
await test('parol o\'zgarganda boshqa qurilmalardagi sessiyalar yopiladi', async () => {
  const other = await login(C.email, 'Test12345');
  const r = await req('POST', '/users/me/password', { token: C.token, body: { current: 'Test12345', password: 'New12345x' } });
  expect(r.status === 200, `status ${r.status}`);
  expect((await req('GET', '/auth/me', { token: other })).status === 401, 'boshqa sessiya ochiq qoldi');
  expect((await req('GET', '/auth/me', { token: C.token })).status === 200, 'joriy sessiya yopilib qoldi');
});
await test('"parolni unutdim" javobi email bor-yo\'qligini oshkor qilmaydi', async () => {
  const a = await req('POST', '/auth/password/forgot', { body: { email: `nobody_${rnd()}@x.uz` } });
  expect(a.status === 200 && a.data.ok && !a.data.devCode, `yo'q email: ${JSON.stringify(a.data)}`);
});
await test('parolni tiklash: noto\'g\'ri kod rad etiladi, to\'g\'risi bilan barcha eski sessiyalar yopiladi', async () => {
  const f = await req('POST', '/auth/password/forgot', { body: { email: C.email } });
  expect(f.data.devCode, `devCode yo'q: ${JSON.stringify(f.data)}`);
  const bad = await req('POST', '/auth/password/reset', { body: { email: C.email, code: f.data.devCode === '000000' ? '000001' : '000000', password: 'Reset12345' } });
  expect(bad.data.code === 'CODE_INVALID', `noto'g'ri kod: ${bad.data.code}`);
  const ok = await req('POST', '/auth/password/reset', { body: { email: C.email, code: f.data.devCode, password: 'Reset12345' } });
  expect(ok.status === 200 && ok.data.token, `reset ${ok.status}`);
  expect((await req('GET', '/auth/me', { token: C.token })).status === 401, 'eski sessiya ochiq qoldi');
  expect((await login(C.email, 'Reset12345')), 'yangi parol bilan kirib bo\'lmadi');
});
await test('chiqqandan keyin token ishlamaydi', async () => {
  const t = await login(C.email, 'Reset12345');
  await req('POST', '/auth/logout', { token: t });
  expect((await req('GET', '/auth/me', { token: t })).status === 401, 'token ishlayapti');
});

console.log('Hisobni o\'chirish');
await test('noto\'g\'ri parol bilan o\'chirib bo\'lmaydi; to\'g\'ri parol bilan ma\'lumotlar o\'chadi', async () => {
  expect((await req('POST', '/users/me/delete', { token: A.token, body: { confirm: 'DELETE', password: 'wrong' } })).data.code === 'WRONG_PASSWORD', 'noto\'g\'ri parol bilan o\'chdi');
  const r = await req('POST', '/users/me/delete', { token: A.token, body: { confirm: 'DELETE', password: 'Test12345' } });
  expect(r.status === 200, `status ${r.status}`);
  expect((await req('GET', '/auth/me', { token: A.token })).status === 401, 'sessiya ochiq qoldi');
  expect((await req('POST', '/auth/login', { body: { email: A.email, password: 'Test12345' } })).status === 401, 'o\'chgan hisobga kirdi');
  expect((await req('GET', `/users/${A.user.id}`)).status === 404, 'ochiq profil ko\'rinyapti');
  expect((await req('GET', `/users/${A.user.id}/avatar`)).status === 404, 'avatar qoldi');
});

console.log('Kirish himoyasi');
const B = await register();
await test('5 marta noto\'g\'ri parol → hisob vaqtincha bloklanadi (to\'g\'ri parol ham ishlamaydi)', async () => {
  let last;
  for (let i = 0; i < 5; i++) last = await req('POST', '/auth/login', { body: { email: B.email, password: 'Wrong12345' } });
  expect(last.data.code === 'AUTH_LOCKED', `oxirgi javob: ${last.data.code}`);
  const right = await req('POST', '/auth/login', { body: { email: B.email, password: 'Test12345' } });
  expect(right.data.code === 'AUTH_LOCKED', `to'g'ri parol: ${right.data.code}`);
});
await test('telefon kodi so\'rovlari IP bo\'yicha cheklangan → 429', async () => {
  let got429 = false;
  for (let i = 0; i < 8 && !got429; i++) {
    const r = await req('POST', '/auth/phone/start', { body: { phone: '+99890' + String(1000000 + i * 7919 + Math.floor(Math.random() * 1000)) }, raw: true });
    if (r.status === 429) got429 = true;
  }
  expect(got429, '429 qaytmadi');
});

// Tozalash: sinov e'loni
await req('DELETE', `/listings/${lid}`, { token: yuk });

console.log(`\n${passed} ta o'tdi, ${failed.length} ta xato${failed.length ? ':\n  - ' + failed.join('\n  - ') : ''}\n`);
process.exit(failed.length ? 1 : 0);
