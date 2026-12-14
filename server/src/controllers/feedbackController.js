const jwt = require('jsonwebtoken');
const Feedback = require('../models/Feedback');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/feedback — ochiq marshrut; token bo'lsa foydalanuvchiga bog'lanadi
exports.create = asyncHandler(async (req, res) => {
  let user = null;
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme === 'Bearer' && token) {
    try { user = jwt.verify(token, process.env.JWT_SECRET).id; } catch { /* anonim */ }
  }
  const { name, email, topic, message } = req.body;
  const fb = await Feedback.create({ name, email, topic, message, user });
  res.status(201).json({ success: true, id: fb._id });
});

// GET /api/feedback/mine — foydalanuvchining o'z savollari
exports.mine = asyncHandler(async (req, res) => {
  const items = await Feedback.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
  res.json({ success: true, items });
});
