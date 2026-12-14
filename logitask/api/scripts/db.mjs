// Lokal ishlab chiqish uchun PostgreSQL (tizimga o'rnatmasdan, loyiha ichida)
// Ishga tushirish: npm run db
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve('.pgdata');
const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: 'postgres',
  password: 'postgres',
  port: 5433,
  persistent: true,
});

const fresh = !existsSync(path.join(dataDir, 'PG_VERSION'));
if (fresh) await pg.initialise();
await pg.start();
try { await pg.createDatabase('logitask'); } catch { /* allaqachon bor */ }
console.log('✅ PostgreSQL ishlayapti: postgresql://postgres:postgres@localhost:5433/logitask');

const stop = async () => { await pg.stop(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
setInterval(() => {}, 1 << 30);
