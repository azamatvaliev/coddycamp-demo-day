const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Loyiha nomi majburiy'], trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    color: { type: String, default: '#1f5fbf' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Birgalikda ishlash: loyihaga qo'shilgan foydalanuvchilar
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  },
  { timestamps: true }
);

// Foydalanuvchi ushbu loyihaga kira oladimi?
projectSchema.methods.hasAccess = function hasAccess(userId) {
  const id = String(userId);
  return String(this.owner._id || this.owner) === id || this.members.some((m) => String(m._id || m) === id);
};

projectSchema.methods.isOwner = function isOwner(userId) {
  return String(this.owner._id || this.owner) === String(userId);
};

// Foydalanuvchi kira oladigan barcha loyihalar uchun filter
projectSchema.statics.accessFilter = function accessFilter(userId) {
  return { $or: [{ owner: userId }, { members: userId }] };
};

module.exports = mongoose.model('Project', projectSchema);
