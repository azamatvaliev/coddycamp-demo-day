const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Ism majburiy'], trim: true, minlength: 2, maxlength: 50 },
    email: {
      type: String,
      required: [true, 'Email majburiy'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email noto\'g\'ri'],
    },
    // Google orqali yaratilgan hisobda parol bo'lmasligi mumkin
    password: { type: String, minlength: 6, select: false },
    googleId: { type: String, index: true, sparse: true },
    role: { type: String, enum: ['shipper', 'carrier', 'forwarder', 'manager'], default: 'manager' },
    company: { type: String, trim: true, maxlength: 100, default: '' },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    avatar: { type: String, default: '' }, // data URL yoki Google rasm havolasi

    // Brute-force himoyasi
    failedLogins: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },

    // Parolni tiklash kodi (sha256 hash)
    resetCodeHash: { type: String, select: false },
    resetExpires: { type: Date, select: false },
    resetAttempts: { type: Number, default: 0, select: false },
    hasPassword: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
  this.hasPassword = true;
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.isLocked = function isLocked() {
  return Boolean(this.lockUntil && this.lockUntil > new Date());
};

userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  ['password', '__v', 'failedLogins', 'lockUntil', 'resetCodeHash', 'resetExpires', 'resetAttempts', 'googleId'].forEach((k) => delete obj[k]);
  obj.googleLinked = Boolean(this.googleId);
  return obj;
};

module.exports = mongoose.model('User', userSchema);
