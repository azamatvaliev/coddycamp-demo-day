// Huquqiy sahifalar matni. O'zbek (lotin) va rus tilida; kirillcha avtomatik hosil qilinadi.
// Diqqat: bu namunaviy matn. Saytni rasmiy ishga tushirishdan oldin yuristga ko'rsatish tavsiya etiladi.
import type { Lang } from './types';
import { translitDeep } from './i18n/translit';

export type Section = { h: string; p: string[] };
export type Doc = { title: string; intro: string; sections: Section[] };
export const LEGAL_UPDATED = '2026-12-14';

const terms: Record<'uz' | 'ru', Doc> = {
  uz: {
    title: 'Foydalanish shartlari',
    intro: "Fast Logistika — yuk egalari, tashuvchilar va dispetcherlarni bog'laydigan e'lonlar platformasi. Saytdan foydalanish orqali siz quyidagi shartlarga rozilik bildirasiz.",
    sections: [
      { h: '1. Platformaning roli', p: [
        "Fast Logistika axborot xizmati hisoblanadi: foydalanuvchilarga yuk va transport e'lonlarini joylash, qidirish va o'zaro bog'lanish imkonini beradi.",
        "Fast Logistika tashish shartnomasining tarafi emas, yukni tashimaydi, to'lovlarni qabul qilmaydi va foydalanuvchilar o'rtasidagi kelishuvlar bajarilishini kafolatlamaydi.",
      ] },
      { h: "2. Ro'yxatdan o'tish va hisob", p: [
        "Ro'yxatdan o'tishda to'g'ri ma'lumot kiritishingiz shart. E'lon berish va yozishish uchun telefon raqamingiz tasdiqlangan bo'lishi kerak.",
        "Hisobingiz xavfsizligi uchun o'zingiz javobgarsiz: parolni va tasdiqlash kodlarini hech kimga bermang. Fast Logistika xodimlari kodni hech qachon so'ramaydi.",
        "Bitta shaxs bir nechta soxta hisob ochishi taqiqlanadi.",
      ] },
      { h: "3. E'lonlar", p: [
        "E'lon haqiqiy yuk yoki transportga tegishli bo'lishi, marshrut, sana, og'irlik va narx to'g'ri ko'rsatilishi kerak.",
        "E'lon joylangandan keyin 7 kun faol turadi, so'ng uni uzaytirish mumkin.",
        "Taqiqlanadi: qonun bilan taqiqlangan yuklar, soxta yoki chalg'ituvchi e'lonlar, boshqa shaxs nomidan ruxsatsiz e'lon berish, reklama va spam, haqoratli matnlar.",
      ] },
      { h: '4. Moderatsiya', p: [
        "Har qanday foydalanuvchi shubhali e'lon ustidan shikoyat qilishi mumkin. Administrator qoidabuzar e'lonlarni olib tashlashi va hisobni bloklashi mumkin.",
      ] },
      { h: '5. Kelishuvlar va javobgarlik', p: [
        "Narx, to'lov va tashish shartlari foydalanuvchilar o'rtasida bevosita kelishiladi. Hamkorni tanlashda reyting va sharhlarga e'tibor bering, hujjatlarni tekshiring, oldindan to'lov qilishda ehtiyot bo'ling.",
        "Fast Logistika foydalanuvchilar o'rtasidagi kelishuvlardan kelib chiqqan zarar uchun javobgar emas.",
      ] },
      { h: '6. Reyting va sharhlar', p: [
        "Baho faqat chatda haqiqatan yozishgan foydalanuvchilar o'rtasida qo'yiladi. Sharhlar halol va hurmatli bo'lishi kerak.",
      ] },
      { h: "7. Hisobni o'chirish", p: [
        "Profil sahifasida hisobingizni istalgan vaqtda o'chirishingiz mumkin. Bunda shaxsiy ma'lumotlaringiz va e'lonlaringiz o'chiriladi.",
      ] },
      { h: "8. O'zgarishlar", p: [
        "Shartlar yangilanishi mumkin. Muhim o'zgarishlar haqida saytda xabar beriladi.",
      ] },
    ],
  },
  ru: {
    title: 'Условия использования',
    intro: 'Fast Logistika — площадка объявлений, соединяющая грузовладельцев, перевозчиков и диспетчеров. Пользуясь сайтом, вы соглашаетесь со следующими условиями.',
    sections: [
      { h: '1. Роль платформы', p: [
        'Fast Logistika — информационный сервис: позволяет размещать и искать объявления о грузах и транспорте и связываться друг с другом.',
        'Fast Logistika не является стороной договора перевозки, не перевозит грузы, не принимает платежи и не гарантирует исполнение договорённостей между пользователями.',
      ] },
      { h: '2. Регистрация и аккаунт', p: [
        'При регистрации необходимо указывать достоверные данные. Для размещения объявлений и переписки номер телефона должен быть подтверждён.',
        'Вы отвечаете за безопасность аккаунта: никому не сообщайте пароль и коды подтверждения. Сотрудники Fast Logistika никогда не запрашивают коды.',
        'Запрещено создавать несколько фиктивных аккаунтов.',
      ] },
      { h: '3. Объявления', p: [
        'Объявление должно относиться к реальному грузу или транспорту; маршрут, дата, вес и цена указываются достоверно.',
        'Объявление активно 7 дней после размещения, затем его можно продлить.',
        'Запрещено: грузы, запрещённые законом, ложные или вводящие в заблуждение объявления, объявления от чужого имени без разрешения, реклама и спам, оскорбления.',
      ] },
      { h: '4. Модерация', p: [
        'Любой пользователь может пожаловаться на подозрительное объявление. Администратор вправе удалять объявления-нарушители и блокировать аккаунты.',
      ] },
      { h: '5. Сделки и ответственность', p: [
        'Цена, оплата и условия перевозки согласуются пользователями напрямую. При выборе партнёра учитывайте рейтинг и отзывы, проверяйте документы, будьте осторожны с предоплатой.',
        'Fast Logistika не несёт ответственности за ущерб, возникший из договорённостей между пользователями.',
      ] },
      { h: '6. Рейтинг и отзывы', p: [
        'Оценку могут ставить только пользователи, которые действительно переписывались в чате. Отзывы должны быть честными и корректными.',
      ] },
      { h: '7. Удаление аккаунта', p: [
        'Вы можете удалить аккаунт в любое время на странице профиля. При этом удаляются ваши личные данные и объявления.',
      ] },
      { h: '8. Изменения', p: ['Условия могут обновляться. О существенных изменениях сообщается на сайте.'] },
    ],
  },
};

const privacy: Record<'uz' | 'ru', Doc> = {
  uz: {
    title: 'Maxfiylik siyosati',
    intro: "Ushbu hujjat Fast Logistika qanday shaxsiy ma'lumotlarni yig'ishi, ulardan qanday foydalanishi va ularni qanday himoya qilishini tushuntiradi.",
    sections: [
      { h: "1. Qanday ma'lumotlar yig'iladi", p: [
        "Hisob: ism, telefon raqami, email (email orqali ro'yxatdan o'tsangiz), kompaniya nomi, faoliyat turi, profil rasmi.",
        "E'lonlar va chat: e'lon ma'lumotlari, aloqa telefoni, foydalanuvchilar o'rtasidagi xabarlar, baholar va sharhlar.",
        "Texnik: kirish vaqti, IP manzil va brauzer turi — faqat hisob xavfsizligi uchun (shubhali kirishlarni aniqlash).",
        "Telegram: botga raqamingizni yuborsangiz — Telegram chat identifikatori (kod va bildirishnomalar yuborish uchun).",
      ] },
      { h: "2. Ma'lumotlardan foydalanish", p: [
        "Xizmatni ko'rsatish: e'lonlarni ko'rsatish, chat, kirish kodlarini va bildirishnomalarni yuborish.",
        "Xavfsizlik: firibgarlik, spam va hisobga ruxsatsiz kirishning oldini olish.",
        "Ma'lumotlaringiz sotilmaydi va reklama maqsadida uchinchi shaxslarga berilmaydi.",
      ] },
      { h: "3. Kim nimani ko'radi", p: [
        "Ismingiz, kompaniyangiz, rasmingiz, reytingingiz va e'lonlaringiz hammaga ko'rinadi.",
        "E'londagi aloqa telefoni faqat tizimga kirgan foydalanuvchilarga ko'rinadi.",
        "Email manzilingiz boshqa foydalanuvchilarga ko'rsatilmaydi. Xabarlarni faqat suhbat ishtirokchilari ko'radi.",
      ] },
      { h: '4. Himoya', p: [
        "Parollar qaytarib bo'lmaydigan shaklda (bcrypt) saqlanadi. Tasdiqlash kodlari shifrlangan holda saqlanadi va qisqa muddat amal qiladi.",
        "Sayt bilan aloqa shifrlangan (HTTPS). Kirishga urinishlar soni cheklangan.",
      ] },
      { h: '5. Saqlash muddati', p: [
        "Ma'lumotlar hisobingiz mavjud bo'lgan davrda saqlanadi. Eskirgan sessiyalar va kodlar avtomatik o'chiriladi.",
      ] },
      { h: '6. Sizning huquqlaringiz', p: [
        "Profil sahifasida ma'lumotlaringizni o'zgartirishingiz, barcha qurilmalardan chiqishingiz va hisobingizni butunlay o'chirishingiz mumkin.",
        "Hisob o'chirilganda shaxsiy ma'lumotlar o'chiriladi; boshqa foydalanuvchilar bilan yozishmalar ularda \"O'chirilgan foydalanuvchi\" nomi bilan qoladi.",
      ] },
      { h: '7. Brauzer xotirasi', p: [
        "Sayt kirish tokeni, tanlangan til va oxirgi qidiruvlarni brauzeringiz xotirasida (localStorage) saqlaydi. Reklama cookie'lari ishlatilmaydi.",
      ] },
    ],
  },
  ru: {
    title: 'Политика конфиденциальности',
    intro: 'Этот документ объясняет, какие персональные данные собирает Fast Logistika, как они используются и защищаются.',
    sections: [
      { h: '1. Какие данные собираются', p: [
        'Аккаунт: имя, номер телефона, email (при регистрации по email), название компании, вид деятельности, фото профиля.',
        'Объявления и чат: данные объявлений, контактный телефон, сообщения между пользователями, оценки и отзывы.',
        'Технические: время входа, IP-адрес и тип браузера — только для безопасности аккаунта.',
        'Telegram: если вы отправили номер боту — идентификатор чата Telegram (для отправки кодов и уведомлений).',
      ] },
      { h: '2. Использование данных', p: [
        'Оказание услуги: показ объявлений, чат, отправка кодов входа и уведомлений.',
        'Безопасность: предотвращение мошенничества, спама и несанкционированного доступа.',
        'Ваши данные не продаются и не передаются третьим лицам в рекламных целях.',
      ] },
      { h: '3. Кто что видит', p: [
        'Имя, компания, фото, рейтинг и объявления видны всем.',
        'Контактный телефон в объявлении виден только авторизованным пользователям.',
        'Email не показывается другим пользователям. Сообщения видят только участники переписки.',
      ] },
      { h: '4. Защита', p: [
        'Пароли хранятся в необратимом виде (bcrypt). Коды подтверждения хранятся в хешированном виде и действуют недолго.',
        'Соединение с сайтом шифруется (HTTPS). Количество попыток входа ограничено.',
      ] },
      { h: '5. Срок хранения', p: ['Данные хранятся, пока существует аккаунт. Устаревшие сессии и коды удаляются автоматически.'] },
      { h: '6. Ваши права', p: [
        'В профиле вы можете изменить данные, выйти со всех устройств и полностью удалить аккаунт.',
        'При удалении аккаунта личные данные удаляются; переписка у собеседников остаётся с именем «Удалённый пользователь».',
      ] },
      { h: '7. Хранилище браузера', p: ['Сайт хранит токен входа, выбранный язык и последние поиски в памяти браузера (localStorage). Рекламные cookie не используются.'] },
    ],
  },
};

const faq: Record<'uz' | 'ru', Doc> = {
  uz: {
    title: 'Savol-javob',
    intro: "Fast Logistika haqida eng ko'p beriladigan savollar.",
    sections: [
      { h: 'Sayt pullikmi?', p: ["Yo'q. Ro'yxatdan o'tish, e'lon berish, qidirish va chat — bepul."] },
      { h: "Nega telefonni tasdiqlash kerak?", p: ["Firibgarlar va soxta e'lonlardan himoya qilish uchun. Kod Telegram bot orqali keladi: botga kirib \"Raqamni yuborish\" tugmasini bosing."] },
      { h: "E'lon qancha turadi?", p: ["7 kun. Muddati tugagach, \"Mening e'lonlarim\" sahifasida bir tugma bilan yana 7 kunga uzaytirish mumkin."] },
      { h: "E'lonimni qanday tepaga chiqaraman?", p: ["Do'stingizni taklif kodingiz bilan taklif qiling. Do'stingiz telefonini tasdiqlagach, sizga 3 kunlik bonus beriladi."] },
      { h: 'Hamkorga ishonsam bo\'ladimi?', p: ["Reyting va sharhlarni ko'ring, hujjatlarni tekshiring, katta oldindan to'lovdan saqlaning. Shubhali e'lon ustidan \"Shikoyat qilish\" tugmasi orqali xabar bering."] },
      { h: 'Parolni unutdim', p: ["Kirish sahifasida \"Parolni unutdingizmi?\" tugmasini bosing. Kod Telegram'ga yoki emailingizga keladi. Telefon orqali ro'yxatdan o'tgan bo'lsangiz — parol kerak emas, kod bilan kirasiz."] },
      { h: "Hisobimni qanday o'chiraman?", p: ["Profil → Xavfsizlik → \"Hisobni o'chirish\"."] },
    ],
  },
  ru: {
    title: 'Вопросы и ответы',
    intro: 'Часто задаваемые вопросы о Fast Logistika.',
    sections: [
      { h: 'Сайт платный?', p: ['Нет. Регистрация, размещение объявлений, поиск и чат — бесплатно.'] },
      { h: 'Зачем подтверждать телефон?', p: ['Для защиты от мошенников и фиктивных объявлений. Код приходит через Telegram-бота: откройте бота и нажмите «Отправить номер».'] },
      { h: 'Сколько действует объявление?', p: ['7 дней. После окончания срока его можно продлить ещё на 7 дней одной кнопкой в «Мои объявления».'] },
      { h: 'Как поднять объявление наверх?', p: ['Пригласите друга по своему коду. Когда друг подтвердит телефон, вы получите бонус на 3 дня.'] },
      { h: 'Можно ли доверять партнёру?', p: ['Смотрите рейтинг и отзывы, проверяйте документы, избегайте крупной предоплаты. О подозрительном объявлении сообщите кнопкой «Пожаловаться».'] },
      { h: 'Забыл пароль', p: ['На странице входа нажмите «Забыли пароль?». Код придёт в Telegram или на email. Если вы регистрировались по телефону — пароль не нужен, вход по коду.'] },
      { h: 'Как удалить аккаунт?', p: ['Профиль → Безопасность → «Удалить аккаунт».'] },
    ],
  },
};

const pick = (docs: Record<'uz' | 'ru', Doc>, lang: Lang): Doc => (lang === 'RU' ? docs.ru : lang === 'UZC' ? translitDeep(docs.uz) : docs.uz);
export const getDoc = (kind: 'terms' | 'privacy' | 'faq', lang: Lang) => pick({ terms, privacy, faq }[kind], lang);

/** Qo'llab-quvvatlash kontaktlari (hostingda NEXT_PUBLIC_SUPPORT_* orqali beriladi; berilmasa ko'rsatilmaydi) */
export const SUPPORT = {
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || null,
  telegram: process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM || null, // masalan: logitask_support
};
