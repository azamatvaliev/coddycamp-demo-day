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
                          Tasks, Board (Kanban), Calendar, Profile
```

**So'rov oqimi:** React → `api/client.js` (Bearer token) → Express route → `auth` middleware → validator → controller → `access.js` (huquq) → Mongoose → MongoDB → JSON javob.

## 🗄 Ma'lumotlar modellari

- **User**: name, email (unique), password (bcrypt hash, `select:false`), role (`shipper | carrier | forwarder | manager`), company, phone, avatar, createdAt
- **Project**: title, description, color, owner → User, members → [User], createdAt
- **Task**: title, description, status (`todo | in_progress | done`), priority (`low | medium | high`), deadline, project → Project, owner → User, assignee → User, createdAt

Loyiha o'chirilsa, uning vazifalari ham o'chadi.

## 🔌 REST API

| Metod | Marshrut | Tavsif |
|---|---|---|
| POST | `/api/auth/register` | Ro'yxatdan o'tish |
| POST | `/api/auth/login` | Kirish → JWT |
| GET / PUT | `/api/auth/me` | Profil / tahrirlash (ism, parol) |
| POST / DELETE | `/api/auth/me/avatar` | Avatar yuklash / o'chirish |
| GET / POST | `/api/projects` | Loyihalar ro'yxati / yaratish |
| GET / PUT / DELETE | `/api/projects/:id` | Bitta loyiha (PUT/DELETE — faqat egasi) |
| POST | `/api/projects/:id/members` | A'zo qo'shish (email bo'yicha) |
| DELETE | `/api/projects/:id/members/:userId` | A'zoni o'chirish / loyihadan chiqish |
| GET | `/api/tasks?search=&status=&priority=&project=&sort=` | Vazifalar (qidiruv, filtr, saralash) |
| POST | `/api/tasks` | Vazifa yaratish |
| GET / PUT / DELETE | `/api/tasks/:id` | Bitta vazifa |
| PATCH | `/api/tasks/:id/status` | Statusni o'zgartirish (Kanban) |
| GET | `/api/stats` | Statistika |
| GET | `/api/notifications` | Yaqinlashgan / o'tgan dedlaynlar |

Postman: `LogiTask.postman_collection.json` ni import qiling. Login so'rovi tokenni avtomatik saqlaydi.

**HTTP statuslar:** 200, 201, 400 (validatsiya), 401 (token yo'q/yaroqsiz), 403 (huquq yo'q), 404, 409 (email band), 429 (juda ko'p so'rov), 500.

## 🔒 Xavfsizlik

- Parollar **bcrypt** (12 round) bilan hashlanadi, javoblarda qaytarilmaydi
- **JWT** autentifikatsiya, barcha shaxsiy marshrutlar `auth` middleware bilan himoyalangan
- Huquq tekshiruvi: foydalanuvchi faqat o'zi egasi yoki a'zosi bo'lgan loyiha va vazifalarni ko'radi. Loyihani tahrirlash/o'chirish faqat egasiga ruxsat etiladi
- Validatsiya ham frontendda, ham backendda (`express-validator`)
- `helmet`, CORS whitelist, rate limit (login: 15 daqiqada 20 urinish), NoSQL injection sanitizatsiyasi, JSON hajmi cheklovi
- Maxfiy ma'lumotlar `.env` da saqlanadi

## ⭐ Qo'shimcha funksiyalar (8 tadan 8 tasi)

1. 📊 Statistika: bajarilish foizi, status va prioritet bo'yicha, loyihalar progressi, 7 kunlik grafik
2. 🗂 Kanban doska
3. 🖱 Drag & Drop orqali statusni o'zgartirish (mobilda: tugmalar)
4. 📅 Dedlaynlar kalendari (kunni bosib vazifa qo'shish mumkin)
5. 🔔 Dedlayn bildirishnomalari (3 kun ichidagi va muddati o'tgan vazifalar)
6. 👥 Birgalikda ishlash: email orqali a'zo qo'shish, mas'ul shaxs biriktirish
7. 🖼 Avatar yuklash (MongoDB'da base64, 1 MB gacha)
8. 🌗 Yorug' va qorong'i mavzu
9. 🌐 Ikki til (UZ / RU): interfeys `client/src/i18n/translations.js` da, backend xatolari `Accept-Language` sarlavhasi bo'yicha tarjima qilinadi (`server/src/utils/i18n.js`)
10. 🧭 ATI uslubidagi 2 qadamli ro'yxatdan o'tish: faoliyat turini tanlash, keyin ma'lumotlar, parol kuchi ko'rsatkichi

## 🌐 Deploy (Render + MongoDB Atlas)

1. [MongoDB Atlas](https://www.mongodb.com/atlas) da bepul klaster yarating, Network Access → `0.0.0.0/0`, ulanish satrini oling
2. Loyihani GitHub'ga yuklang
3. Render → **New → Blueprint** → repozitoriyani tanlang (`render.yaml` avtomatik o'qiladi)
4. `MONGO_URI` va `CLIENT_URL` (Render bergan manzil) ni kiriting
5. Deploydan keyin demo ma'lumotlar uchun lokal kompyuterda: `MONGO_URI="<atlas satri>" npm run seed --prefix server`

Backend frontend build'ini ham beradi, shuning uchun bitta servis yetarli.
