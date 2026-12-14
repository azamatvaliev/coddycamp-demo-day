# Fast Logistika — Yuk va transport birjasi (haqiqiy loyiha)

> Bu fayl — loyiha bo'yicha kelishilgan barcha qarorlar. Har qanday ish shu faylga mos bo'lishi kerak.
> Eski TZ (vazifalar menejeri) endi **kerak emas**. Eski `server/` va `client/` papkalari faqat arxiv.

## Maqsad
Yuki bor odam — mashina topadi. Mashinasi bor odam — yuk topadi. Sayt chiroyli (premium), tushunarli, qulay.
**Ustuvorlik: sifat.** Tezlik ikkinchi o'rinda.

## Texnologiyalar
| Qism | Texnologiya |
|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion |
| Backend | NestJS (TypeScript) |
| Baza | PostgreSQL + Prisma (lokal: embedded-postgres, prod: Neon) |
| Jonli chat | Socket.io |
| Telegram | grammY (hozircha test rejimi — kod ekranda ko'rinadi) |
| Hosting | Vercel (web), Render (api), Neon (db) |

## Dizayn
Tasdiqlangan dizayn: `dizayn/Fast Logistika-dizayn.html` (6 ekran, kompyuter/planshet/telefon).
- Ranglar: qora-dengiz `#06090F`, okean `#0B74C8`, chuqur okean `#062A4D`, firuza `#2DD4BF`, oltin `#D4AF6A` (kam).
- Shrift: Sora (sarlavha), Inter (matn).
- Logotip A: marshrut "L" (chizilib paydo bo'ladi).
- Bosh sahifa: sokin aurora hero, shisha qidiruv, jonli marshrut xaritasi, statistika tasmasi; ro'yxat — yorug' fon.
- Animatsiyalar: sekin/nafis; 3D egilish va magnit tugmalar (faqat kompyuter); telefonda yengil.
- "Tezkor e'lon" rejimi **yo'q**.

## Rollar
1. Yuk egasi 2. Mashina egasi (tashuvchi) 3. Dispetcher/ekspeditor 4. Admin (ro'yxatda tanlanmaydi).
- Rolni profildan almashtirsa bo'ladi.
- **Hamma rol hamma turdagi e'lonni** bera oladi — rol bo'yicha cheklov qo'yilmaydi (foydalanuvchi qarori, 2026-12-12).

## Kirish
- Telefon + **Telegram orqali kod** (hozir test rejimi: kod ekranda/konsolda).
- Email + parol ham bor. Google — yo'q.

## Funksiyalar (1-versiya)
1. Ro'yxatdan o'tish + rollar 2. Yuk va transport e'lonlari 3. Qidiruv + filtrlar (qayerdan/qayerga, sana, kuzov, og'irlik, hajm, narx so'm/$/₽, to'lov)
4. Jonli chat (Socket.io) 5. Reyting — faqat chatda yozishganlar bir-biriga 6. Mening e'lonlarim — 7 kun faol
7. Telegram'da ulashish 8. Do'stni taklif qilish (kod) 9. Oddiy admin panel (e'lon/foydalanuvchi o'chirish, shikoyatlar)
10. Bildirishnomalar — Telegram orqali (bot ulanganda)
- E'lon darhol chiqadi; shikoyat bo'lsa admin o'chiradi. E'lon soni cheklanmaydi.
- Shaharlar: O'zbekistonning barcha viloyat va tumanlari + MDH/Yevropa/Osiyo asosiy shaharlari.
- Masofa hisoblash — yo'q.
- Tillar: o'zbek (lotin), o'zbek (kirill), rus.
- Telefon raqami faqat ro'yxatdan o'tganlarga ko'rinadi. Sayt bepul.
- Qo'shimcha: oxirgi qidiruvlar, "Yangi" belgisi, profil to'liqligi, e'lon joylanganda muvaffaqiyat oynasi.

## Ishga tushirish
- Domen: hozircha bepul (`*.vercel.app` / `*.onrender.com`). Baza ulanishi bo'yicha alohida gaplashiladi.
- Ish tartibi: hammasini yozib, oxirida ko'rsatish (har qism tekshirib boriladi).
