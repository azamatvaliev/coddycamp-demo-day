const jwt = require('jsonwebtoken');
const Session = require('../models/Session');

const DAY = 24 * 60 * 60 * 1000;

// Yangi sessiya yaratib, unga bog'langan JWT qaytaradi
async function createSession(req, user, { remember = false, method = 'password' } = {}) {
  const ttl = remember ? 30 * DAY : DAY; // "Eslab qolish": 30 kun, aks holda 1 kun
  const session = await Session.create({
    user: user._id,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
    ip: req.ip,
    method,
    remember,
    expiresAt: new Date(Date.now() + ttl),
  });
  const token = jwt.sign({ id: user._id, sid: session._id }, process.env.JWT_SECRET, { expiresIn: Math.floor(ttl / 1000) });
  return { token, session };
}

module.exports = { createSession };
