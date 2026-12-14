// Demo ma'lumotlar: `npm run seed` (MONGO_URI dagi bazani tozalab, qayta to'ldiradi)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Listing = require('./models/Listing');
const Session = require('./models/Session');

const DAY = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * DAY);

async function seed({ silent = false } = {}) {
  await Promise.all([User.deleteMany({}), Project.deleteMany({}), Task.deleteMany({}), Listing.deleteMany({}), Session.deleteMany({})]);

  const demo = await User.create({ name: 'Demo Foydalanuvchi', email: 'demo@logitask.uz', password: 'demo1234', role: 'forwarder', company: 'LogiTrans Group', phone: '+998 90 123 45 67' });
  const ali = await User.create({ name: 'Ali Valiyev', email: 'ali@logitask.uz', password: 'demo1234', role: 'carrier', company: 'Ali Trans' });

  const [p1, p2, p3] = await Project.create([
    { title: 'Toshkent — Moskva yuk tashish', description: 'Xalqaro yuk tashish marshrutini tashkil etish va hujjatlar', color: '#1f5fbf', owner: demo._id, members: [ali._id] },
    { title: 'Ombor avtomatlashtirish', description: 'Sergeli omborida WMS tizimini joriy qilish', color: '#e8590c', owner: demo._id },
    { title: 'Avtopark texnik ko\'rigi', description: 'Fura va treylerlarning rejali texnik xizmati', color: '#2f9e44', owner: ali._id, members: [demo._id] },
  ]);

  const t = (project, owner, title, description, status, priority, deadline, assignee = null, createdDaysAgo = 0) => ({
    project: project._id, owner: owner._id, title, description, status, priority, deadline, assignee: assignee && assignee._id,
    createdAt: inDays(-createdDaysAgo),
  });

  await Task.create([
    t(p1, demo, 'CMR hujjatlarini tayyorlash', 'Xalqaro yuk xati va invoyslarni rasmiylashtirish', 'in_progress', 'high', inDays(1), demo, 5),
    t(p1, demo, 'Bojxona deklaratsiyasi', 'Yallama postida bojxona rasmiylashtiruvi', 'todo', 'high', inDays(3), ali, 4),
    t(p1, ali, 'Tashuvchi bilan shartnoma', '20 tonnalik tentli fura, narx kelishuvi', 'done', 'medium', inDays(-2), ali, 6),
    t(p1, demo, 'Yukni sug\'urtalash', 'CARGO sug\'urta polisi', 'todo', 'medium', inDays(6), null, 2),
    t(p1, demo, 'GPS-monitoringni ulash', 'Mijoz uchun real vaqt kuzatuv havolasi', 'todo', 'low', inDays(10), null, 1),
    t(p2, demo, 'WMS yetkazib beruvchini tanlash', '3 ta taklifni solishtirish', 'done', 'high', inDays(-5), demo, 6),
    t(p2, demo, 'Shtrix-kod skanerlarini xarid qilish', '12 dona, Zebra TC21', 'in_progress', 'medium', inDays(2), demo, 3),
    t(p2, demo, 'Xodimlarni o\'qitish', 'Omborchilar uchun 2 kunlik trening', 'todo', 'low', inDays(14), null, 1),
    t(p2, demo, 'Yacheykalarni belgilash', 'A-D qatorlar adreslash tizimi', 'todo', 'medium', inDays(-1), null, 0),
    t(p3, ali, 'MAN TGX moy almashtirish', 'Davlat raqami 01 A 777 AA', 'in_progress', 'high', inDays(0.5), demo, 2),
    t(p3, ali, 'Shinalarni tekshirish', 'Qishki shinalarga almashtirish', 'todo', 'medium', inDays(4), ali, 1),
    t(p3, demo, 'Taxograf kalibrovkasi', 'Yillik majburiy tekshiruv', 'done', 'low', inDays(-3), demo, 0),
  ]);

  // Yuk va transport e'lonlari
  const L = (type, owner, from, to, d1, d2, extra) => ({
    type, owner: owner._id, from: { city: from }, to: { city: to },
    dateFrom: inDays(d1), dateTo: d2 == null ? null : inDays(d2),
    contactName: owner.name, contactPhone: owner === demo ? '+998 90 123 45 67' : '+998 93 555 44 33', ...extra,
  });
  await Listing.create([
    L('cargo', demo, 'tashkent', 'moscow', 1, 4, { cargoName: 'Paxta tolasi', bodyType: 'tent', weight: 20, volume: 82, price: 2800, currency: 'USD', payment: 'transfer', note: 'Yuklash Chirchiq omboridan' }),
    L('cargo', ali, 'samarkand', 'almaty', 2, 5, { cargoName: 'Quritilgan meva', bodyType: 'ref', weight: 18, volume: 76, price: 1900, currency: 'USD', payment: 'cash' }),
    L('cargo', demo, 'fergana', 'tashkent', 0.5, 2, { cargoName: 'Qurilish materiallari', bodyType: 'open', weight: 15, price: 4500000, currency: 'UZS', payment: 'card' }),
    L('cargo', ali, 'istanbul', 'tashkent', 3, 8, { cargoName: 'Mebel', bodyType: 'tent', weight: 10, volume: 90, price: 3600, currency: 'USD', payment: 'transfer' }),
    L('cargo', demo, 'bukhara', 'urumqi', 4, 9, { cargoName: 'Ip-kalava', bodyType: 'container', weight: 22, volume: 67, payment: 'negotiable' }),
    L('cargo', ali, 'tashkent', 'nukus', 1, null, { cargoName: 'Oziq-ovqat mahsulotlari', bodyType: 'isotherm', weight: 8, volume: 40, price: 6000000, currency: 'UZS', payment: 'cash' }),
    L('cargo', demo, 'andijan', 'bishkek', 2, 3, { cargoName: 'Avtomobil ehtiyot qismlari', bodyType: 'tent', weight: 5, volume: 30, price: 900, currency: 'USD', payment: 'transfer' }),
    L('cargo', ali, 'kazan', 'samarkand', 5, 10, { cargoName: 'Metall prokat', bodyType: 'open', weight: 24, price: 3100, currency: 'USD', payment: 'transfer' }),
    L('cargo', demo, 'navoi', 'dushanbe', 1, 2, { cargoName: 'Sement (qoplarda)', bodyType: 'tent', weight: 20, price: 1200, currency: 'USD', payment: 'cash' }),
    L('cargo', ali, 'tashkent', 'karshi', 0.3, null, { cargoName: "Yoqilg'i", bodyType: 'tanker', weight: 25, price: 7500000, currency: 'UZS', payment: 'transfer' }),
    L('transport', ali, 'tashkent', 'moscow', 1, 3, { bodyType: 'tent', weight: 20, volume: 86, price: 2700, currency: 'USD', payment: 'transfer', note: 'MAN TGX, 2019. Gidrobort bor' }),
    L('transport', demo, 'samarkand', 'tashkent', 0.5, 1, { bodyType: 'ref', weight: 10, volume: 45, payment: 'negotiable' }),
    L('transport', ali, 'almaty', 'tashkent', 2, 4, { bodyType: 'isotherm', weight: 18, volume: 80, price: 1500, currency: 'USD', payment: 'cash' }),
    L('transport', demo, 'tashkent', 'istanbul', 3, 6, { bodyType: 'tent', weight: 22, volume: 92, price: 3800, currency: 'USD', payment: 'transfer' }),
    L('transport', ali, 'fergana', 'andijan', 0.2, null, { bodyType: 'open', weight: 12, price: 1800000, currency: 'UZS', payment: 'cash' }),
    L('transport', demo, 'tashkent', 'kashgar', 4, 7, { bodyType: 'carcarrier', weight: 15, payment: 'negotiable', note: "8 ta yengil avtomobil sig'adi" }),
  ]);

  if (!silent) console.log('✅ Demo ma\'lumotlar yaratildi: demo@logitask.uz / demo1234, ali@logitask.uz / demo1234');
  else console.log('🧪 Demo akkaunt: demo@logitask.uz / demo1234');
}

module.exports = { seed };

if (require.main === module) {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI berilmagan');
    process.exit(1);
  }
  mongoose.connect(process.env.MONGO_URI)
    .then(() => seed())
    .then(() => mongoose.disconnect())
    .catch((e) => { console.error(e); process.exit(1); });
}
