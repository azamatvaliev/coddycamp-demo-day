/**
 * Muhit o'zgaruvchilarini ishga tushishda tekshirish.
 * Production'da xavfli sozlama bo'lsa — server umuman ishga tushmaydi (xato bilan to'xtaydi).
 */
export function validateEnv(raw: Record<string, unknown>) {
  const env = raw as Record<string, string | undefined>;
  const prod = env.NODE_ENV === 'production';
  const errors: string[] = [];

  if (!env.DATABASE_URL) errors.push('DATABASE_URL berilmagan');
  const secret = env.JWT_SECRET ?? '';
  if (secret.length < 32) errors.push('JWT_SECRET kamida 32 belgidan iborat tasodifiy satr bo\'lishi kerak');
  if (/maxfiy|secret|change|uzun-tasodifiy/i.test(secret) && prod) errors.push('JWT_SECRET namunaviy qiymat — haqiqiy tasodifiy kalit qo\'ying');

  const origins = (env.WEB_ORIGIN ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (prod) {
    if (!origins.length) errors.push('WEB_ORIGIN berilmagan (masalan https://logitask.vercel.app)');
    if (origins.some((o) => !/^https:\/\//.test(o))) errors.push('Production\'da WEB_ORIGIN faqat https:// bilan bo\'lishi kerak');
    if (env.AUTH_DEV_CODES === 'true') errors.push('AUTH_DEV_CODES=true production\'da taqiqlangan (kodlar javobda ko\'rinib qoladi)');
  }
  if (env.SMTP_HOST && !env.MAIL_FROM) errors.push('SMTP_HOST berilgan, lekin MAIL_FROM yo\'q');

  if (errors.length) throw new Error('Sozlamalar xatosi:\n  - ' + errors.join('\n  - '));
  return raw;
}

/** CORS uchun ruxsat etilgan manzillar */
export const webOrigins = () => (process.env.WEB_ORIGIN ?? 'http://localhost:3100').split(',').map((s) => s.trim()).filter(Boolean);
export const isProd = () => process.env.NODE_ENV === 'production';
