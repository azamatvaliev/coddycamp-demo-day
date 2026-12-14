# 🚚 LogiTask — Task Management System

Logistika jamoalari uchun loyiha va vazifalarni boshqarish tizimi. Interfeys Della uslubida, ro'yxatdan o'tish ATI.su uslubida. **Ikki tilli: o'zbekcha / ruscha.**

**Stack:** React 18 (JSX, Vite) · Node.js + Express · MongoDB (Mongoose) · JWT

## 🔑 Test akkaunt

| Email | Parol | Izoh |
|---|---|---|
| `demo@logitask.uz` | `demo1234` | Asosiy demo foydalanuvchi |
| `ali@logitask.uz` | `demo1234` | Ikkinchi foydalanuvchi (birgalikda ishlashni ko'rsatish uchun) |

## ⚡ Ishga tushirish (lokal)

```bash
npm run install:all          # server + client paketlari

# 1-terminal: backend  → http://localhost:5050
cd server && npm run dev

# 2-terminal: frontend → http://localhost:5173
cd client && npm run dev
```

`server/.env` dagi `MONGO_URI` bo'sh bo'lsa, **xotiradagi MongoDB** avtomatik ishga tushadi va demo ma'lumotlar yuklanadi (MongoDB o'rnatish shart emas). Haqiqiy baza uchun `MONGO_URI` ga MongoDB Atlas satrini yozing va `npm run seed` ni ishga tushiring.

> macOS'da 5000-port AirPlay tomonidan band, shuning uchun backend 5050-portda.

## 📁 Arxitektura

```
server/src
├── config/db.js          MongoDB ulanishi
├── models/               User, Project, Task (Mongoose sxemalari)
├── controllers/          Biznes mantiq (auth, project, task, stats)
├── routes/               REST marshrutlar
├── middleware/
│   ├── auth.js           JWT tekshiruvi → req.user
│   ├── validators.js     express-validator qoidalari
│   ├── validate.js       Validatsiya xatolari → 400
│   ├── sanitize.js       NoSQL injection himoyasi
│   └── error.js          Markaziy xato ishlovchi (HTTP statuslar)
├── utils/access.js       Loyiha/vazifaga kirish huquqini tekshirish
├── app.js                Express sozlamalari (helmet, CORS, rate limit)
└── index.js              Kirish nuqtasi

client/src
├── api/client.js         Axios + JWT interceptor, barcha API chaqiruvlar
├── i18n/                 LangContext + UZ/RU tarjimalar
├── context/              AuthContext, ThemeContext
├── components/           UI, formalar, Kanban, jadval, filtrlar, hooklar
└── pages/                Login, Register, Dashboard, Projects, ProjectDetail,
                          Tasks, Board (Kanban), Listings, Faq, Profile
```

**So'rov oqimi:** React → `api/client.js` (Bearer token) → Express route → `auth` middleware → validator → controller → `access.js` (huquq) → Mongoose → MongoDB → JSON javob.

## 🗄 Ma'lumotlar modellari

- **User**: name, email (unique), password (bcrypt hash, `select:false`), role (`shipper | carrier | forwarder | manager`), company, phone, avatar, createdAt
- **Project**: title, description, color, owner → User, members → [User], createdAt
- **Listing**: type (`cargo | transport`), from/to (city, region, country), dateFrom, dateTo, cargoName, bodyType, weight, volume, price, currency, payment, contactName, contactPhone, note, status, owner → User
- **Feedback**: name, email, topic, message, user, status
- **Task**: title, description, status (`todo | in_progress | done`), priority (`low | medium | high`), deadline, project → Project, owner → User, assignee → User, createdAt

Loyiha o'chirilsa, uning vazifalari ham o'chadi.

## 🔌 REST API

| Metod | Marshrut | Tavsif |
|---|---|---|
| POST | `/api/auth/register` | Ro'yxatdan o'tish |
| POST | `/api/auth/login` | Kirish → JWT |
| GET / PUT | `/api/auth/me` | Profil / tahrirlash (ism, parol) |
| POST | `/api/auth/logout` | Joriy sessiyadan chiqish |
| GET | `/api/auth/sessions` | Faol qurilmalar |
| DELETE | `/api/auth/sessions[/:id]` | Bitta / boshqa barcha qurilmalardan chiqarish |
| POST | `/api/auth/forgot` | Parol tiklash kodi (6 xonali, 15 daqiqa) |
| POST | `/api/auth/reset` | Kod bilan yangi parol o'rnatish |
| POST | `/api/auth/google` | Google ID token bilan kirish |
| GET | `/api/auth/config` | Google Client ID, email test rejimi |
| POST / DELETE | `/api/auth/me/avatar` | Avatar yuklash / o'chirish |
| GET / POST | `/api/projects` | Loyihalar ro'yxati / yaratish |
| GET / PUT / DELETE | `/api/projects/:id` | Bitta loyiha (PUT/DELETE — faqat egasi) |
| POST | `/api/projects/:id/members` | A'zo qo'shish (email bo'yicha) |
| DELETE | `/api/projects/:id/members/:userId` | A'zoni o'chirish / loyihadan chiqish |
| GET | `/api/tasks?search=&status=&priority=&project=&sort=` | Vazifalar (qidiruv, filtr, saralash) |
| POST | `/api/tasks` | Vazifa yaratish |
| GET / PUT / DELETE | `/api/tasks/:id` | Bitta vazifa |
| PATCH | `/api/tasks/:id/status` | Statusni o'zgartirish (Kanban) |
| GET | `/api/listings?type=cargo|transport&fromRegion=&fromCity=&toRegion=&toCity=&date=&bodyType=&minWeight=&maxWeight=&mine=1&page=` | Yuk/transport e'lonlari (ochiq; mehmonga kontaktlar yashirin) |
| GET | `/api/listings/counts` | Faol e'lonlar soni |
| POST / PUT / DELETE | `/api/listings[/:id]` | E'lon qo'shish / tahrirlash / o'chirish (faqat egasi) |
| POST | `/api/feedback` | Savol-javob formasidan savol yuborish |
| GET | `/api/stats` | Statistika |
| GET | `/api/notifications` | Yaqinlashgan / o'tgan dedlaynlar |

Postman: `LogiTask.postman_collection.json` ni import qiling. Login so'rovi tokenni avtomatik saqlaydi.

**HTTP statuslar:** 200, 201, 400 (validatsiya), 401 (token yo'q/yaroqsiz), 403 (huquq yo'q), 404, 409 (email band), 429 (juda ko'p so'rov), 500.

## 🔒 Xavfsizlik

- Parollar **bcrypt** (12 round) bilan hashlanadi, javoblarda qaytarilmaydi
- **JWT + sessiyalar**: har bir kirish `Session` hujjati (qurilma, IP, muddat). Chiqish yoki "boshqa qurilmalardan chiqish" tokenni darhol bekor qiladi. "Eslab qolish": 30 kun, aks holda 1 kun
- **Bloklash**: 5 ta noto'g'ri paroldan keyin hisob 15 daqiqaga bloklanadi
- **Parolni tiklash**: 6 xonali kod (sha256 hash, 15 daqiqa, 5 urinish), email mavjudligi oshkor qilinmaydi; tiklangach barcha sessiyalar yopiladi
- **Google orqali kirish**: ID token server tomonida `google-auth-library` bilan tekshiriladi
- Huquq tekshiruvi: foydalanuvchi faqat o'zi egasi yoki a'zosi bo'lgan loyiha va vazifalarni ko'radi. Loyihani tahrirlash/o'chirish faqat egasiga ruxsat etiladi
- Validatsiya ham frontendda, ham backendda (`express-validator`)
- `helmet`, CORS whitelist, rate limit (login: 15 daqiqada 20 urinish), NoSQL injection sanitizatsiyasi, JSON hajmi cheklovi
- Maxfiy ma'lumotlar `.env` da saqlanadi

## ⭐ Qo'shimcha funksiyalar 

1. 📊 Statistika: bajarilish foizi, status va prioritet bo'yicha, loyihalar progressi, 7 kunlik grafik
2. 🗂 Kanban doska
3. 🖱 Drag & Drop orqali statusni o'zgartirish (mobilda: tugmalar)
4. 🔔 Dedlayn bildirishnomalari (3 kun ichidagi va muddati o'tgan vazifalar)
5. 👥 Birgalikda ishlash: email orqali a'zo qo'shish, mas'ul shaxs biriktirish
6. 🖼 Avatar yuklash (MongoDB'da base64, 1 MB gacha)
7. 🌗 Yorug' va qorong'i mavzu
8. 🌐 Ikki til (UZ / RU): interfeys `client/src/i18n/translations.js` da, backend xatolari `Accept-Language` sarlavhasi bo'yicha tarjima qilinadi (`server/src/utils/i18n.js`)
9. 📦 Yuk va 🚚 transport e'lonlari: "Qayerdan → Qayerga" qidiruv (mintaqa/shahar, sana, kuzov, og'irlik), kontaktlar faqat ro'yxatdan o'tganlarga
10. ❓ Savol-javob sahifasi (qidiruv, toifalar, savol yuborish formasi → MongoDB)
11. 🧭 ATI uslubidagi 2 qadamli ro'yxatdan o'tish: faoliyat turini tanlash, keyin ma'lumotlar, parol kuchi ko'rsatkichi

## 🌐 Deploy (Render + MongoDB Atlas)

1. [MongoDB Atlas](https://www.mongodb.com/atlas) da bepul klaster yarating, Network Access → `0.0.0.0/0`, ulanish satrini oling
2. Loyihani GitHub'ga yuklang
3. Render → **New → Blueprint** → repozitoriyani tanlang (`render.yaml` avtomatik o'qiladi)
4. `MONGO_URI` va `CLIENT_URL` (Render bergan manzil) ni kiriting
5. Deploydan keyin demo ma'lumotlar uchun lokal kompyuterda: `MONGO_URI="<atlas satri>" npm run seed --prefix server`

Backend frontend build'ini ham beradi, shuning uchun bitta servis yetarli.
