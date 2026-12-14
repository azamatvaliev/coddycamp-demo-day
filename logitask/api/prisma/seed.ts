// Ma'lumotnomalar (joylar) har doim yangilanadi.
// Demo ma'lumotlar faqat SEED_DEMO=true bo'lsa va baza bo'sh bo'lsa yaratiladi.
import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { buildLocations } from './locations';

const prisma = new PrismaClient();
const DAY = 86_400_000;
const code = () => randomBytes(4).toString('hex').toUpperCase().slice(0, 6);

async function seedLocations() {
  const locs = buildLocations();
  // Avval ota (viloyatlar), keyin bolalar — tashqi kalit tartibi uchun
  const ordered = [...locs.filter((l) => !l.parentId), ...locs.filter((l) => l.parentId)];
  for (const l of ordered) {
    await prisma.location.upsert({ where: { id: l.id }, create: l, update: l });
  }
  console.log(`📍 Joylar: ${locs.length} ta`);
}

async function seedDemo() {
  if ((await prisma.user.count()) > 0) {
    console.log('ℹ️  Foydalanuvchilar bor — demo ma\'lumotlar qo\'shilmadi');
    return;
  }
  const hash = await bcrypt.hash('Demo12345', 12);
  const mk = (data: Omit<Prisma.UserCreateInput, 'referralCode' | 'passwordHash'>) =>
    prisma.user.create({ data: { ...data, passwordHash: hash, referralCode: code() } });

  const admin = await prisma.user.create({
    data: { name: 'Administrator', email: 'admin@logitask.uz', passwordHash: await bcrypt.hash('Admin12345', 12), role: 'ADMIN', referralCode: code() },
  });
  const shipper = await mk({ name: 'Dilshod Karimov', email: 'yuk@logitask.uz', phone: '+998901112233', phoneVerified: true, role: 'SHIPPER', company: 'AgroExport' });
  const carrier = await mk({ name: 'Ali Valiyev', email: 'mashina@logitask.uz', phone: '+998935554433', phoneVerified: true, role: 'CARRIER', company: 'Ali Trans' });
  const dispatcher = await mk({ name: 'Malika Yusupova', email: 'dispetcher@logitask.uz', phone: '+998977778899', phoneVerified: true, role: 'DISPATCHER', company: 'LogiTrans Group' });

  const now = Date.now();
  const L = (
    type: 'CARGO' | 'TRANSPORT', owner: { id: string; name: string; phone: string | null }, fromId: string, toId: string | null,
    d1: number, d2: number | null, extra: Partial<Prisma.ListingUncheckedCreateInput>,
  ): Prisma.ListingUncheckedCreateInput => ({
    type, ownerId: owner.id, fromId, toId,
    dateFrom: new Date(now + d1 * DAY), dateTo: d2 == null ? null : new Date(now + d2 * DAY),
    contactName: owner.name, contactPhone: owner.phone ?? '+998900000000',
    expiresAt: new Date(now + 7 * DAY), bodyType: 'TENT', weightT: 20, ...extra,
  });

  await prisma.listing.createMany({
    data: [
      L('CARGO', shipper, 'uz-toshkent-shahri--sergeli-t', 'ru-moskva', 1, 4, { cargoName: 'Paxta tolasi', category: 'COTTON', vehicleKind: 'SEMI', messengers: ['TELEGRAM'], weightT: 20, volumeM3: 82, price: 2800, currency: 'USD', payment: 'TRANSFER', note: 'Yuklash ertalab 9:00 dan' }),
      L('CARGO', dispatcher, 'uz-samarqand-viloyati--samarqand', 'kz-olmaota', 2, 5, { cargoName: 'Quritilgan meva', category: 'FRUIT_VEG', vehicleKind: 'SEMI', trucks: 2, bodyType: 'REFRIGERATOR', weightT: 18, volumeM3: 76, price: 1900, currency: 'USD', payment: 'CASH' }),
      L('CARGO', shipper, 'uz-fargona-viloyati--fargona', 'uz-toshkent-shahri--chilonzor-t', 0.5, 2, { cargoName: 'Qurilish mollari', category: 'BUILDING', vehicleKind: 'TRUCK', bodyType: 'OPEN', weightT: 15, price: 4500000, currency: 'UZS', payment: 'CARD' }),
      L('CARGO', dispatcher, 'tr-istanbul', 'uz-toshkent-shahri--yunusobod-t', 3, 8, { cargoName: 'Ofis mebeli', category: 'FURNITURE', loadMode: 'PARTIAL_OK', lengthM: 13.6, widthM: 2.45, heightM: 2.7, messengers: ['TELEGRAM', 'WHATSAPP'], weightT: 10, volumeM3: 90, price: 3600, currency: 'USD', payment: 'TRANSFER' }),
      L('CARGO', shipper, 'ru-qozon', 'uz-samarqand-viloyati--samarqand', 2, 4, { cargoName: 'Metall prokat', category: 'METAL', vehicleKind: 'SEMI', priceUnit: 'TOTAL', bodyType: 'OPEN', weightT: 24, price: 285000, currency: 'RUB', payment: 'TRANSFER' }),
      L('CARGO', dispatcher, 'uz-andijon-viloyati--andijon', 'kg-bishkek', 3, 5, { cargoName: 'Ehtiyot qismlar', category: 'AUTO', loadMode: 'PARTIAL', weightT: 5, volumeM3: 30, payment: 'NEGOTIABLE' }),
      L('TRANSPORT', carrier, 'uz-toshkent-shahri--sergeli-t', 'ru-moskva', 1, 3, { bodyType: 'TENT', weightT: 20, volumeM3: 86, price: 2700, currency: 'USD', payment: 'TRANSFER', note: 'MAN TGX, 2019. Gidrobort bor', vehicleKind: 'SEMI', hasGps: true, messengers: ['TELEGRAM', 'WHATSAPP'] }),
      L('TRANSPORT', carrier, 'kz-olmaota', 'uz-toshkent-shahri--yashnobod-t', 2, 4, { bodyType: 'ISOTHERM', vehicleKind: 'SEMI', loadMode: 'PARTIAL_OK', weightT: 18, volumeM3: 80, price: 1500, currency: 'USD', payment: 'CASH' }),
      L('TRANSPORT', dispatcher, 'uz-toshkent-viloyati--chirchiq', null, 1, null, { bodyType: 'REFRIGERATOR', vehicleKind: 'TRUCK', hasGps: true, weightT: 10, volumeM3: 45, payment: 'NEGOTIABLE', note: 'Istalgan yo\'nalish' }),
    ],
  });

  // Demo chat va reyting
  const first = await prisma.listing.findFirstOrThrow({ where: { ownerId: shipper.id, type: 'CARGO' }, orderBy: { createdAt: 'asc' } });
  const conv = await prisma.conversation.create({ data: { listingId: first.id, starterId: carrier.id, ownerId: shipper.id } });
  await prisma.message.createMany({
    data: [
      { conversationId: conv.id, senderId: carrier.id, body: 'Assalomu alaykum! Paxta yuki hali bormi? Bizda 20 t tentli fura bor.' },
      { conversationId: conv.id, senderId: shipper.id, body: 'Va alaykum assalom! Ha, bor. Yuklash 9:00 da.' },
    ],
  });
  await prisma.rating.create({ data: { fromId: shipper.id, toId: carrier.id, conversationId: conv.id, stars: 5, comment: 'Vaqtida keldi, ishonchli' } });
  console.log('🧪 Demo: yuk@logitask.uz, mashina@logitask.uz, dispetcher@logitask.uz (parol Demo12345); admin@logitask.uz (Admin12345)');
  void admin;
}

/**
 * Production administratori: ADMIN_EMAIL va ADMIN_PASSWORD berilsa va bunday hisob bo'lmasa — yaratiladi.
 * Parol kamida 12 belgi, harf va raqam bilan. Keyin bu o'zgaruvchilarni o'chirib qo'yish mumkin.
 */
async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 12 || !/\d/.test(password) || !/[A-Za-z]/.test(password)) {
    throw new Error('ADMIN_PASSWORD kamida 12 belgi, harf va raqamdan iborat bo\'lishi kerak');
  }
  if (await prisma.user.findUnique({ where: { email } })) {
    console.log('👤 Administrator allaqachon mavjud');
    return;
  }
  await prisma.user.create({
    data: { name: 'Administrator', email, passwordHash: await bcrypt.hash(password, 12), role: 'ADMIN', referralCode: code() },
  });
  console.log('👤 Administrator yaratildi');
}

async function main() {
  await seedLocations();
  await seedAdmin();
  if (process.env.SEED_DEMO === 'true') await seedDemo();
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
