const Listing = require('../models/Listing');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { assertId } = require('../utils/access');

const FIELDS = ['from', 'to', 'dateFrom', 'dateTo', 'cargoName', 'bodyType', 'weight', 'volume', 'price', 'currency', 'payment', 'contactName', 'contactPhone', 'note', 'status'];
const startOfDay = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Mehmonlarga kontaktlar ko'rsatilmaydi (Della kabi: faqat ro'yxatdan o'tganlarga)
function present(listing, user) {
  const obj = listing.toObject();
  obj.isMine = Boolean(user && String(obj.owner?._id || obj.owner) === String(user._id));
  if (!user) {
    obj.contactPhone = '';
    obj.contactName = '';
    obj.contactHidden = true;
  }
  return obj;
}

async function getOwned(id, user) {
  assertId(id, 'ID');
  const listing = await Listing.findById(id);
  if (!listing) throw ApiError.notFound('E\'lon topilmadi');
  if (String(listing.owner) !== String(user._id)) throw ApiError.forbidden('Faqat e\'lon egasi bu amalni bajara oladi');
  return listing;
}

// GET /api/listings?type=&fromRegion=&fromCity=&toRegion=&toCity=&date=&bodyType=&minWeight=&maxWeight=&mine=1&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const { type, fromRegion, fromCity, toRegion, toCity, date, bodyType, minWeight, maxWeight, mine } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = {};

  if (type) filter.type = type;
  if (fromCity) filter['from.city'] = fromCity;
  else if (fromRegion) filter['from.region'] = fromRegion;
  if (toCity) filter['to.city'] = toCity;
  else if (toRegion) filter['to.region'] = toRegion;
  if (bodyType) filter.bodyType = bodyType;
  if (minWeight || maxWeight) {
    filter.weight = {};
    if (minWeight) filter.weight.$gte = Number(minWeight);
    if (maxWeight) filter.weight.$lte = Number(maxWeight);
  }

  if (mine === '1') {
    if (!req.user) throw ApiError.unauthorized();
    filter.owner = req.user._id;
  } else {
    // Ochiq ro'yxat: faqat faol va muddati o'tmagan e'lonlar
    filter.status = 'active';
    filter.$or = [{ dateTo: { $gte: startOfDay() } }, { dateTo: null, dateFrom: { $gte: startOfDay() } }];
  }

  // Tanlangan sana e'lon oralig'iga tushadi
  if (date) {
    const d = startOfDay(new Date(date));
    const end = new Date(d.getTime() + 86400000 - 1);
    filter.dateFrom = { $lte: end };
    filter.$and = [{ $or: [{ dateTo: { $gte: d } }, { dateTo: null, dateFrom: { $gte: d } }] }];
  }

  const [items, total] = await Promise.all([
    Listing.find(filter).populate('owner', 'name company role avatar').sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit),
    Listing.countDocuments(filter),
  ]);
  res.json({ success: true, total, page, pages: Math.ceil(total / limit), items: items.map((x) => present(x, req.user)) });
});

// GET /api/listings/counts — bosh sahifa hisoblagichlari
exports.counts = asyncHandler(async (req, res) => {
  const active = { status: 'active', $or: [{ dateTo: { $gte: startOfDay() } }, { dateTo: null, dateFrom: { $gte: startOfDay() } }] };
  const [cargo, transport, today] = await Promise.all([
    Listing.countDocuments({ ...active, type: 'cargo' }),
    Listing.countDocuments({ ...active, type: 'transport' }),
    Listing.countDocuments({ createdAt: { $gte: startOfDay() } }),
  ]);
  res.json({ success: true, counts: { cargo, transport, today } });
});

// GET /api/listings/:id
exports.get = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'ID');
  const listing = await Listing.findById(req.params.id).populate('owner', 'name company role avatar');
  if (!listing) throw ApiError.notFound('E\'lon topilmadi');
  res.json({ success: true, item: present(listing, req.user) });
});

// POST /api/listings
exports.create = asyncHandler(async (req, res) => {
  const data = Object.fromEntries(FIELDS.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]]));
  if (data.dateTo && new Date(data.dateTo) < new Date(data.dateFrom)) throw ApiError.badRequest('Tugash sanasi boshlanish sanasidan oldin bo\'lishi mumkin emas');
  const listing = await Listing.create({ ...data, type: req.body.type, owner: req.user._id });
  await listing.populate('owner', 'name company role avatar');
  res.status(201).json({ success: true, item: present(listing, req.user) });
});

// PUT /api/listings/:id (faqat egasi)
exports.update = asyncHandler(async (req, res) => {
  const listing = await getOwned(req.params.id, req.user);
  FIELDS.forEach((f) => { if (req.body[f] !== undefined) listing[f] = req.body[f] === '' ? null : req.body[f]; });
  if (listing.dateTo && listing.dateTo < listing.dateFrom) throw ApiError.badRequest('Tugash sanasi boshlanish sanasidan oldin bo\'lishi mumkin emas');
  await listing.save();
  await listing.populate('owner', 'name company role avatar');
  res.json({ success: true, item: present(listing, req.user) });
});

// DELETE /api/listings/:id (faqat egasi)
exports.remove = asyncHandler(async (req, res) => {
  const listing = await getOwned(req.params.id, req.user);
  await listing.deleteOne();
  res.json({ success: true, message: 'E\'lon o\'chirildi' });
});
