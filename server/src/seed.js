// Demo ma'lumotlar: `npm run seed` (MONGO_URI dagi bazani tozalab, qayta to'ldiradi)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');

const DAY = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * DAY);

async function seed({ silent = false } = {}) {
  await Promise.all([User.deleteMany({}), Project.deleteMany({}), Task.deleteMany({})]);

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
