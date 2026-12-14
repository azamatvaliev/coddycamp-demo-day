const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Authorization: Bearer <token> ni tekshiradi va req.user ni o'rnatadi
module.exports = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    throw ApiError.unauthorized(e.name === 'TokenExpiredError' ? 'Sessiya muddati tugagan' : 'Token yaroqsiz');
  }

  const user = await User.findById(payload.id);
  if (!user) throw ApiError.unauthorized('Foydalanuvchi topilmadi');
  req.user = user;
  next();
});
