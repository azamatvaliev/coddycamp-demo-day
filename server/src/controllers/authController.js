const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const Session = require('../models/Session');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createSession } = require('../utils/token');
const { sendResetCode, devMode } = require('../utils/mailer');
const { langOf, translate } = require('../utils/i18n');

const MAX_ATTEMPTS = 5; // shuncha noto'g'ri urinishdan keyin bloklanadi
const LOCK_MINUTES = 15;
const RESET_MINUTES = 15;
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

async function authResponse(req, res, status, user, opts) {
  const { token, session } = await createSession(req, user, opts);
  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
  res.status(status).json({ success: true, token, expiresAt: session.expiresAt, user });
}

// GET /api/auth/config — frontend uchun ochiq sozlamalar
exports.config = (req, res) => res.json({
  success: true,
  googleClientId: process.env.GOOGLE_CLIENT_ID || null,
  mailDevMode: devMode(),
});

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, company, phone, remember } = req.body;
  if (await User.exists({ email })) throw ApiError.conflict('Bu email bilan foydalanuvchi allaqachon mavjud');
  const user = await User.create({ name, email, password, role, company, phone });
  await authResponse(req, res, 201, user, { remember: Boolean(remember) });
});

// POST /api/auth/login — 5 marta xato bo'lsa 15 daqiqaga bloklanadi
exports.login = asyncHandler(async (req, res) => {
  const { email, password, remember } = req.body;
  const user = await User.findOne({ email }).select('+password +failedLogins +lockUntil');

  // Foydalanuvchi mavjudligini oshkor qilmaslik uchun bir xil xabar
  if (!user) throw ApiError.unauthorized('Email yoki parol noto\'g\'ri', { code: 'BAD_CREDENTIALS' });

  if (user.isLocked()) {
    const minutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
    throw ApiError.locked('Hisob vaqtincha bloklangan', { code: 'LOCKED', minutes, lockUntil: user.lockUntil });
  }

  if (!user.password) {
    throw ApiError.badRequest('Bu hisob Google orqali yaratilgan. "Google bilan kirish" tugmasidan foydalaning', undefined, { code: 'GOOGLE_ONLY' });
  }

  if (!(await user.comparePassword(password))) {
    user.failedLogins = (user.failedLogins || 0) + 1;
    if (user.failedLogins >= MAX_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60000);
      user.failedLogins = 0;
      await user.save({ validateModifiedOnly: true });
      throw ApiError.locked('Hisob vaqtincha bloklangan', { code: 'LOCKED', minutes: LOCK_MINUTES, lockUntil: user.lockUntil });
    }
    await user.save({ validateModifiedOnly: true });
    throw ApiError.unauthorized('Email yoki parol noto\'g\'ri', { code: 'BAD_CREDENTIALS', attemptsLeft: MAX_ATTEMPTS - user.failedLogins });
  }

  if (user.failedLogins || user.lockUntil) {
    user.failedLogins = 0;
    user.lockUntil = null;
    await user.save({ validateModifiedOnly: true });
  }
  await authResponse(req, res, 200, user, { remember: Boolean(remember) });
});

// POST /api/auth/google  { credential } — Google ID token'ni tekshiradi
exports.google = asyncHandler(async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw ApiError.badRequest('Google orqali kirish sozlanmagan');

  let payload;
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({ idToken: req.body.credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('Google tokeni yaroqsiz');
  }
  if (!payload?.email || !payload.email_verified) throw ApiError.unauthorized('Google emaili tasdiqlanmagan');

  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email.toLowerCase() }] });
  let status = 200;
  if (!user) {
    user = await User.create({
      name: (payload.name || payload.email.split('@')[0]).slice(0, 50),
      email: payload.email,
      googleId: payload.sub,
      avatar: payload.picture || '',
      role: req.body.role || 'manager',
      hasPassword: false,
    });
    status = 201;
  } else if (!user.googleId) {
    user.googleId = payload.sub; // mavjud email hisobiga Google bog'lanadi
    if (!user.avatar && payload.picture) user.avatar = payload.picture;
    await user.save({ validateModifiedOnly: true });
  }
  await authResponse(req, res, status, user, { remember: true, method: 'google' });
});

// POST /api/auth/forgot  { email } — tiklash kodini yuboradi
exports.forgot = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  const response = { success: true, message: translate('Agar bu email ro\'yxatdan o\'tgan bo\'lsa, unga kod yuborildi', langOf(req)) };

  if (user) {
    const code = String(crypto.randomInt(100000, 1000000));
    user.resetCodeHash = sha256(code);
    user.resetExpires = new Date(Date.now() + RESET_MINUTES * 60000);
    user.resetAttempts = 0;
    await user.save({ validateModifiedOnly: true });
    await sendResetCode({ to: user.email, name: user.name, code, lang: langOf(req) });
    if (devMode()) response.devCode = code; // faqat test rejimida
  }
  // Email mavjud-mavjud emasligini oshkor qilmaymiz
  res.json(response);
});

// POST /api/auth/reset  { email, code, password } — yangi parol o'rnatadi va tizimga kiritadi
exports.reset = asyncHandler(async (req, res) => {
  const { email, code, password } = req.body;
  const user = await User.findOne({ email }).select('+resetCodeHash +resetExpires +resetAttempts');
  const invalid = () => ApiError.badRequest('Kod noto\'g\'ri yoki muddati tugagan', undefined, { code: 'BAD_CODE' });

  if (!user || !user.resetCodeHash || !user.resetExpires || user.resetExpires < new Date()) throw invalid();
  if (user.resetAttempts >= 5) {
    user.resetCodeHash = undefined;
    await user.save({ validateModifiedOnly: true });
    throw ApiError.badRequest('Urinishlar soni tugadi. Yangi kod so\'rang', undefined, { code: 'CODE_ATTEMPTS' });
  }
  if (sha256(code) !== user.resetCodeHash) {
    user.resetAttempts += 1;
    await user.save({ validateModifiedOnly: true });
    throw invalid();
  }

  user.password = password;
  user.resetCodeHash = undefined;
  user.resetExpires = undefined;
  user.resetAttempts = 0;
  user.failedLogins = 0;
  user.lockUntil = null;
  await user.save();
  await Session.deleteMany({ user: user._id }); // barcha eski sessiyalar yopiladi
  await authResponse(req, res, 200, user, { method: 'reset' });
});

// GET /api/auth/me
exports.me = (req, res) => res.json({ success: true, user: req.user, sessionId: req.session._id });

// POST /api/auth/logout — joriy sessiyani yopadi
exports.logout = asyncHandler(async (req, res) => {
  await Session.deleteOne({ _id: req.session._id });
  res.json({ success: true });
});

// GET /api/auth/sessions — faol qurilmalar
exports.sessions = asyncHandler(async (req, res) => {
  const list = await Session.find({ user: req.user._id, expiresAt: { $gt: new Date() } }).sort({ lastUsedAt: -1 });
  res.json({
    success: true,
    sessions: list.map((s) => ({
      _id: s._id, userAgent: s.userAgent, ip: s.ip, method: s.method, remember: s.remember,
      createdAt: s.createdAt, lastUsedAt: s.lastUsedAt, expiresAt: s.expiresAt,
      current: String(s._id) === String(req.session._id),
    })),
  });
});

// DELETE /api/auth/sessions/:id — bitta qurilmadan chiqarish
exports.revokeSession = asyncHandler(async (req, res) => {
  const { deletedCount } = await Session.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!deletedCount) throw ApiError.notFound('Sessiya topilmadi');
  res.json({ success: true });
});

// DELETE /api/auth/sessions — joriydan boshqa barcha qurilmalardan chiqish
exports.revokeOthers = asyncHandler(async (req, res) => {
  const { deletedCount } = await Session.deleteMany({ user: req.user._id, _id: { $ne: req.session._id } });
  res.json({ success: true, revoked: deletedCount });
});

// PUT /api/auth/me
exports.updateMe = asyncHandler(async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (name) user.name = name;
  ['role', 'company', 'phone'].forEach((f) => { if (req.body[f] !== undefined) user[f] = req.body[f]; });
  let revoked = 0;
  if (newPassword) {
    // Google hisobida parol bo'lmasa — joriy parol so'ralmaydi (birinchi marta o'rnatish)
    if (user.password && (!currentPassword || !(await user.comparePassword(currentPassword)))) {
      throw ApiError.badRequest('Joriy parol noto\'g\'ri', [{ field: 'currentPassword', message: 'Joriy parol noto\'g\'ri' }]);
    }
    user.password = newPassword;
    // Parol o'zgarsa — boshqa qurilmalardagi sessiyalar yopiladi
    ({ deletedCount: revoked } = await Session.deleteMany({ user: user._id, _id: { $ne: req.session._id } }));
  }
  await user.save();
  res.json({ success: true, user, revokedSessions: revoked });
});

// POST /api/auth/me/avatar  (multipart/form-data, field: avatar)
exports.uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Rasm fayli yuborilmadi');
  const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: dataUrl }, { new: true });
  res.json({ success: true, user });
});

// DELETE /api/auth/me/avatar
exports.removeAvatar = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: '' }, { new: true });
  res.json({ success: true, user });
});
