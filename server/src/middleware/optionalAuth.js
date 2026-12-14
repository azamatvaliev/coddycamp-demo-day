const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

// Token bo'lsa req.user o'rnatiladi, bo'lmasa — mehmon sifatida davom etadi
module.exports = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      const { id, sid } = jwt.verify(token, process.env.JWT_SECRET);
      if (sid && (await Session.exists({ _id: sid, user: id }))) req.user = await User.findById(id);
    } catch { /* mehmon */ }
  }
  next();
};
