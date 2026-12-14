// Backend xabarlarini ruschaga tarjima qilish (Accept-Language: ru)
const RU = {
  'Avtorizatsiya talab qilinadi': 'Требуется авторизация',
  'Bu email bilan foydalanuvchi allaqachon mavjud': 'Пользователь с таким email уже существует',
  'Bu email bilan foydalanuvchi topilmadi': 'Пользователь с таким email не найден',
  "Bu loyihaga kirish huquqingiz yo'q": 'У вас нет доступа к этому проекту',
  "Dedlayn sanasi noto'g'ri": 'Некорректная дата дедлайна',
  'Email majburiy': 'Email обязателен',
  "Email noto'g'ri": 'Некорректный email',
  "Email yoki parol noto'g'ri": 'Неверный email или пароль',
  "Faqat loyiha egasi a'zolarni o'chira oladi": 'Только владелец проекта может удалять участников',
  'Faqat loyiha egasi bu amalni bajara oladi': 'Только владелец проекта может выполнить это действие',
  'Fayl hajmi 1 MB dan oshmasligi kerak': 'Размер файла не должен превышать 1 МБ',
  "Foydalanuvchi allaqachon loyiha a'zosi": 'Пользователь уже является участником проекта',
  'Foydalanuvchi topilmadi': 'Пользователь не найден',
  "ID noto'g'ri": 'Некорректный ID',
  "Ism 2–50 belgidan iborat bo'lishi kerak": 'Имя должно содержать от 2 до 50 символов',
  'Ism majburiy': 'Имя обязательно',
  "Joriy parol noto'g'ri": 'Текущий пароль неверен',
  "JSON formati noto'g'ri": 'Некорректный формат JSON',
  "Loyiha egasini a'zo sifatida qo'shib bo'lmaydi": 'Нельзя добавить владельца проекта как участника',
  "Loyiha ID noto'g'ri": 'Некорректный ID проекта',
  "Loyiha nomi 2–100 belgi bo'lishi kerak": 'Название проекта должно содержать от 2 до 100 символов',
  'Loyiha nomi majburiy': 'Название проекта обязательно',
  'Loyiha topilmadi': 'Проект не найден',
  'Loyihani tanlang': 'Выберите проект',
  "Mas'ul shaxs ID noto'g'ri": 'Некорректный ID ответственного',
  "Mas'ul shaxs loyiha a'zosi bo'lishi kerak": 'Ответственный должен быть участником проекта',
  "Parol kamida 6 belgidan iborat bo'lishi kerak": 'Пароль должен содержать минимум 6 символов',
  "Parolda kamida bitta raqam bo'lishi kerak": 'Пароль должен содержать хотя бы одну цифру',
  'Parolni kiriting': 'Введите пароль',
  "Prioritet noto'g'ri": 'Некорректный приоритет',
  "Rang formati noto'g'ri (#RRGGBB)": 'Некорректный формат цвета (#RRGGBB)',
  'Rasm fayli yuborilmadi': 'Файл изображения не отправлен',
  "Ruxsat yo'q": 'Доступ запрещён',
  "Saralash turi noto'g'ri": 'Некорректный тип сортировки',
  'Server xatosi': 'Ошибка сервера',
  'Sessiya muddati tugagan': 'Срок сессии истёк',
  "Status noto'g'ri": 'Некорректный статус',
  'Tavsif 1000 belgidan oshmasin': 'Описание не должно превышать 1000 символов',
  'Tavsif 2000 belgidan oshmasin': 'Описание не должно превышать 2000 символов',
  'Token yaroqsiz': 'Недействительный токен',
  'Validatsiya xatosi': 'Ошибка валидации',
  "Vazifa nomi 2–150 belgi bo'lishi kerak": 'Название задачи должно содержать от 2 до 150 символов',
  'Vazifa nomi majburiy': 'Название задачи обязательно',
  'Vazifa topilmadi': 'Задача не найдена',
  "Vazifani faqat uning muallifi yoki loyiha egasi o'chira oladi": 'Удалить задачу может только её автор или владелец проекта',
  'Yangi parol kamida 6 belgi': 'Новый пароль — минимум 6 символов',
  'Faqat rasm fayllari (png, jpg, webp, gif)': 'Только изображения (png, jpg, webp, gif)',
  "Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring": 'Слишком много попыток. Повторите через 15 минут',
  "Faoliyat turi noto'g'ri": 'Некорректный вид деятельности',
  "Telefon raqami noto'g'ri": 'Некорректный номер телефона',
  'Kompaniya nomi 100 belgidan oshmasin': 'Название компании не должно превышать 100 символов',
  "Noto'g'ri loyiha ID": 'Некорректный ID проекта',
  "Noto'g'ri vazifa ID": 'Некорректный ID задачи',
  "Noto'g'ri foydalanuvchi ID": 'Некорректный ID пользователя',
  "Mavzu noto'g'ri": 'Некорректная тема',
  "Savol 10–2000 belgidan iborat bo'lishi kerak": 'Вопрос должен содержать от 10 до 2000 символов',
};

const PREFIX = [
  ['Marshrut topilmadi:', 'Маршрут не найден:'],
  ["Noto'g'ri ID:", 'Некорректный ID:'],
  ['CORS:', 'CORS:'],
];

function translate(message, lang) {
  if (lang !== 'ru' || !message) return message;
  if (RU[message]) return RU[message];
  const p = PREFIX.find(([uz]) => message.startsWith(uz));
  if (p) return p[1] + message.slice(p[0].length).replace(" manziliga ruxsat yo'q", ' — доступ запрещён');
  return message;
}

const langOf = (req) => (String(req.headers['accept-language'] || '').toLowerCase().startsWith('ru') ? 'ru' : 'uz');

module.exports = { translate, langOf };
