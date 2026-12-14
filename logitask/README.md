# Fast Logistika — yuk va transport birjasi

Yuk egalari mashina topadi, mashina egalari yuk topadi.
Stack: **Next.js 15 + Tailwind v4 + Framer Motion** (web), **NestJS 11 + Prisma + PostgreSQL + Socket.io + grammY** (api).

## Lokal ishga tushirish

```bash
npm run setup          # barcha paketlarni o'rnatish (bir marta)
npm run db             # 1-terminal: lokal PostgreSQL (5433-port, .pgdata papkasi)
npm run db:migrate     # bir marta: jadvallar
npm run db:seed        # bir marta: 669 ta joy + demo ma'lumotlar
npm run dev            # db + api (4000) + web (3100) birga
```

Sayt: http://localhost:3100 · API: http://localhost:4000/api/health

### Demo akkauntlar (faqat lokal)

| Rol | Email | Parol |
|---|---|---|
| Admin | admin@logitask.uz | Admin12345 |
| Yuk egasi | yuk@logitask.uz | Demo12345 |
| Mashina egasi | mashina@logitask.uz | Demo12345 |
| Dispetcher | dispetcher@logitask.uz | Demo12345 |

Telegram bot tokeni bo'lmasa — **test rejimi**: tasdiqlash kodlari ekranda ko'rinadi (faqat development).

### Xavfsizlik testlari

```bash
cd api && npm run test:security     # API ishlab turgan bo'lishi kerak; 29 ta tekshiruv
```

## Internetga chiqarish (bepul)

1. **Baza — Neon** (neon.tech): loyiha oching → "Pooled connection" satrini oling (`…?sslmode=require`).
2. **Telegram bot** — @BotFather → `/newbot` → token va bot nomi. Production'da telefon orqali kirish va tasdiqlash shu bot orqali ishlaydi.
3. **API — Render** (render.com): New → Blueprint → repozitoriy → `render.yaml`. Panelda kiriting:
   `DATABASE_URL`, `WEB_ORIGIN` (Vercel manzili, https), `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
   `JWT_SECRET` avtomatik yaratiladi. Ishga tushishda migratsiyalar, joylar ro'yxati va admin hisobi o'zi yaratiladi.
4. **Sayt — Vercel** (vercel.com): Import → Root Directory: `web`. Environment:
   `NEXT_PUBLIC_API_URL=https://<render-nomi>.onrender.com/api`, `NEXT_PUBLIC_SITE_URL=https://<vercel-nomi>.vercel.app`,
   ixtiyoriy `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_SUPPORT_TELEGRAM`.
5. Render'dagi `WEB_ORIGIN` ni Vercel manziliga to'g'rilang va admin bilan kirib tekshiring.

Barcha sozlamalar izohlari: `api/.env.example`, `web/.env.example`.

> Render bepul tarifida server 15 daqiqa so'rovsiz qolsa "uxlaydi" (birinchi so'rov ~30–50 s). Doimiy ishlashi uchun pullik tarif ($7/oy) tavsiya etiladi — aks holda Telegram bot ham uxlab qoladi.

## Xavfsizlik (qisqacha)

- Parollar bcrypt (12), kodlar sha256 bilan saqlanadi; kodlar qisqa muddatli, urinishlar va kunlik soni cheklangan.
- 5 ta noto'g'ri paroldan keyin hisob 15 daqiqaga bloklanadi; kirish vaqti email bor-yo'qligini oshkor qilmaydi.
- JWT + bazadagi sessiya: chiqish, parol almashtirish, bloklash va hisobni o'chirishda tokenlar darhol bekor bo'ladi.
- Har bir marshrutda egalik tekshiriladi (boshqaning e'loni/suhbatini o'zgartirib yoki o'qib bo'lmaydi), admin marshrutlari rol bilan himoyalangan.
- So'rovlar chegarasi (IP bo'yicha), e'lon berishga kunlik limit, yangi e'lon va suhbat uchun telefon tasdiqlash (spamga qarshi).
- Barcha kirish ma'lumotlari validatsiya qilinadi, ortiqcha maydonlar rad etiladi; avatar fayl imzosi bo'yicha tekshiriladi.
- Helmet + CSP + HSTS, CORS faqat o'z saytimizga; production'da xavfli sozlama bo'lsa server ishga tushmaydi.
- Hisobni o'chirish (shaxsiy ma'lumotlar anonimlashtiriladi), "Foydalanish shartlari" va "Maxfiylik siyosati" sahifalari.
