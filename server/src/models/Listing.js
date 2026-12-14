const mongoose = require('mongoose');
const { CITY_IDS, REGIONS, BODY_TYPES, PAYMENTS, CURRENCIES, regionOf, countryOf } = require('../data/geo');

const placeSchema = new mongoose.Schema(
  {
    city: { type: String, enum: CITY_IDS, required: true },
    region: { type: String, enum: REGIONS },
    country: { type: String },
  },
  { _id: false }
);

// Yuk yoki transport e'loni
const listingSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['cargo', 'transport'], required: true, index: true },
    from: { type: placeSchema, required: true },
    to: { type: placeSchema, required: true },
    dateFrom: { type: Date, required: true, index: true },
    dateTo: { type: Date, default: null },
    cargoName: { type: String, trim: true, maxlength: 100, default: '' }, // faqat yuk uchun
    bodyType: { type: String, enum: BODY_TYPES, required: true },
    weight: { type: Number, min: 0.1, max: 100, required: true }, // tonna (yuk og'irligi yoki mashina sig'imi)
    volume: { type: Number, min: 0, max: 200, default: null }, // m³
    price: { type: Number, min: 0, default: null },
    currency: { type: String, enum: CURRENCIES, default: 'UZS' },
    payment: { type: String, enum: PAYMENTS, default: 'negotiable' },
    contactName: { type: String, trim: true, maxlength: 50, default: '' },
    contactPhone: { type: String, trim: true, maxlength: 20, required: true },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: ['active', 'closed'], default: 'active', index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

listingSchema.index({ 'from.city': 1, 'to.city': 1 });
listingSchema.index({ 'from.region': 1, 'to.region': 1 });

// Mintaqa va davlat shahar id'sidan avtomatik aniqlanadi
listingSchema.pre('validate', function fillPlaces() {
  ['from', 'to'].forEach((k) => {
    if (this[k]?.city) {
      this[k].region = regionOf(this[k].city);
      this[k].country = countryOf(this[k].city);
    }
  });
});

module.exports = mongoose.model('Listing', listingSchema);
