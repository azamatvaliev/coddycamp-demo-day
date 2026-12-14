require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET muhit o\'zgaruvchisi berilmagan (.env faylini tekshiring)');
  process.exit(1);
}

const PORT = process.env.PORT || 5050;

connectDB()
  .then(async ({ inMemory }) => {
    // Xotiradagi DB yoki SEED_DEMO=true (baza bo'sh bo'lsa) — demo akkaunt va ma'lumotlar
    const User = require('./models/User');
    if (inMemory || (process.env.SEED_DEMO === 'true' && (await User.estimatedDocumentCount()) === 0)) {
      await require('./seed').seed({ silent: true });
    }
    app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server: http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`));
  })
  .catch((err) => {
    console.error('❌ MongoDB ulanish xatosi:', err.message);
    process.exit(1);
  });
