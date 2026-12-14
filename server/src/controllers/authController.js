const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');

const authResponse = (res, status, user) =>
  res.status(status).json({ success: true, token: signToken(user._id), user });

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, company, phone } = req.body;
  if (await User.exists({ email })) throw ApiError.conflict('Bu email bilan foydalanuvchi allaqachon mavjud');
  const user = await User.create({ name, email, password, role, company, phone });
  authResponse(res, 201, user);
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Email yoki parol noto\'g\'ri');
  }
  authResponse(res, 200, user);
});

// GET /api/auth/me
exports.me = (req, res) => res.json({ success: true, user: req.user });

// PUT /api/auth/me
exports.updateMe = asyncHandler(async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (name) user.name = name;
  ['role', 'company', 'phone'].forEach((f) => { if (req.body[f] !== undefined) user[f] = req.body[f]; });
  if (newPassword) {
    if (!currentPassword || !(await user.comparePassword(currentPassword))) {
      throw ApiError.badRequest('Joriy parol noto\'g\'ri');
    }
    user.password = newPassword;
  }
  await user.save();
  res.json({ success: true, user });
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
