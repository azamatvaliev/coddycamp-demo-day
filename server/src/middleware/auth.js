const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Authorization: Bearer <token> — token va sessiyani tekshiradi, req.user / req.session ni o'rnatadi
module.exports = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    throw ApiError.unauthorized(e.name === 'TokenExpiredError' ? 'Sessiya muddati tugagan' : 'Token yaroqsiz');
  }

  // Sessiya o'chirilgan bo'lsa (chiqish / "hamma joydan chiqish") token ham yaroqsiz
  const session = payload.sid ? await Session.findById(payload.sid) : null;
  if (!session || String(session.user) !== String(payload.id)) throw ApiError.unauthorized('Sessiya muddati tugagan');

  const user = await User.findById(payload.id);
  if (!user) throw ApiError.unauthorized('Foydalanuvchi topilmadi');

  // Faollik vaqtini kamida 1 daqiqada bir yangilaymiz
  if (Date.now() - session.lastUsedAt.getTime() > 60000) {
    Session.updateOne({ _id: session._id }, { lastUsedAt: new Date() }).catch(() => {});
  }
  req.user = user;
  req.session = session;
  next();
});
