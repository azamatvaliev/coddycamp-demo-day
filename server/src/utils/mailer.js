const nodemailer = require('nodemailer');

// SMTP sozlanmagan bo'lsa — test rejimi: xat yuborilmaydi, kod konsolga chiqadi
const smtpReady = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const transporter = smtpReady
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

// Test rejimi: kod API javobida ham qaytariladi.
// XAVFSIZLIK: production'da faqat MAIL_DEV_SHOW=true aniq yoqilganda (aks holda istalgan hisobni egallash mumkin bo'lardi)
const devMode = () => process.env.MAIL_DEV_SHOW === 'true' || (!smtpReady && process.env.NODE_ENV !== 'production');

const TEXT = {
  uz: { subject: 'LogiTask — parolni tiklash kodi', hello: 'Salom', body: 'Parolni tiklash uchun tasdiqlash kodingiz:', valid: 'Kod 15 daqiqa amal qiladi. Agar siz so\'ramagan bo\'lsangiz, bu xatni e\'tiborsiz qoldiring.' },
  ru: { subject: 'LogiTask — код восстановления пароля', hello: 'Здравствуйте', body: 'Ваш код для восстановления пароля:', valid: 'Код действует 15 минут. Если вы не запрашивали восстановление, просто проигнорируйте это письмо.' },
};

async function sendResetCode({ to, name, code, lang = 'uz' }) {
  const t = TEXT[lang] || TEXT.uz;
  if (!transporter) {
    console.log(`📧 [TEST REJIM] ${to} uchun parol tiklash kodi: ${code}`);
    return;
  }
  await transporter.sendMail({
    from: process.env.MAIL_FROM || `LogiTask <${process.env.SMTP_USER}>`,
    to,
    subject: t.subject,
    text: `${t.hello}, ${name}!\n\n${t.body} ${code}\n\n${t.valid}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #d9e8f2;border-radius:12px">
      <h2 style="color:#0077b6;margin:0 0 16px">LogiTask</h2>
      <p>${t.hello}, <b>${name}</b>!</p><p>${t.body}</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:700;color:#023e8a;background:#e7f5fc;padding:12px;text-align:center;border-radius:8px">${code}</p>
      <p style="color:#677487;font-size:13px">${t.valid}</p></div>`,
  });
}

module.exports = { sendResetCode, devMode, smtpReady };
