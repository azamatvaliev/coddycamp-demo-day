const mongoose = require('mongoose');

// Har bir kirish (qurilma) — alohida sessiya. JWT ichidagi `sid` shu hujjatga ishora qiladi.
const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userAgent: { type: String, default: '' },
    ip: { type: String, default: '' },
    method: { type: String, enum: ['password', 'google', 'reset'], default: 'password' },
    remember: { type: Boolean, default: false },
    lastUsedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// Muddati o'tgan sessiyalar MongoDB tomonidan avtomatik o'chiriladi (TTL index)
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Session', sessionSchema);
