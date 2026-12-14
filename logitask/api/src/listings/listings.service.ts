import { Injectable } from '@nestjs/common';
import { BodyType, CargoCategory, Payment, Prisma, VehicleKind } from '@prisma/client';
import { AppError } from '../common/app-error';
import { DAY_MS, LISTING_TTL_DAYS, normalizePhone } from '../common/util';
import { LocationsService } from '../locations/locations.service';
import { PrismaService } from '../prisma/prisma.service';
import { PresenceService } from '../chat/presence.service';
import type { ComplaintDto, CreateListingDto, ListQueryDto, UpdateListingDto } from './dto';
import { LISTING_INCLUDE, listingView, ListingWithRels } from './listing-view';
import { OPTIONS, cleanOptions } from './options';
import { requireVerifiedPhone } from '../common/phone-gate';

const LISTINGS_PER_DAY = 50; // bitta foydalanuvchi kuniga ko'pi bilan (spamga qarshi)
const VIEW_DEDUP_MS = 6 * 3600_000;

const BOOST_DAYS = 3;

/** "TENT,XXX" → faqat mavjud qiymatlar. Noma'lum qiymat bazaga yetib bormaydi */
const pick = <T extends string>(csv: string, all: Record<string, T>): T[] => csv.split(',').filter((c): c is T => Object.hasOwn(all, c));

@Injectable()
export class ListingsService {
  private lastBoostCleanup = 0;
  /** Ko'rishlar sonini sun'iy oshirmaslik: bir xil tashrif 6 soatda bir marta sanaladi */
  private readonly seen = new Map<string, number>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly locations: LocationsService,
    private readonly presence: PresenceService,
  ) {}

  /** E'lon egalarining reytingi (bitta so'rovda) */
  private async ratingsFor(ownerIds: string[]) {
    const ids = [...new Set(ownerIds)];
    const rows = ids.length
      ? await this.prisma.rating.groupBy({ by: ['toId'], where: { toId: { in: ids } }, _avg: { stars: true }, _count: { _all: true } })
      : [];
    return new Map(rows.map((r) => [r.toId, { avg: r._avg.stars ? Math.round(r._avg.stars * 10) / 10 : null, count: r._count._all }]));
  }

  private async views(rows: ListingWithRels[], viewerId: string | null) {
    const ratings = await this.ratingsFor(rows.map((r) => r.ownerId));
    return rows.map((r) => listingView(r, viewerId, ratings));
  }

  private activeWhere(): Prisma.ListingWhereInput {
    return { status: 'ACTIVE', expiresAt: { gt: new Date() }, owner: { isBlocked: false, deletedAt: null } };
  }

  async list(q: ListQueryDto, viewerId: string | null) {
    // Muddati o'tgan "tepada turish" bonuslarini tozalash (tartiblash to'g'ri bo'lishi uchun)
    if (Date.now() - this.lastBoostCleanup > 60_000) {
      this.lastBoostCleanup = Date.now();
      await this.prisma.listing.updateMany({ where: { boostedUntil: { lt: new Date() } }, data: { boostedUntil: null } });
    }

    const where: Prisma.ListingWhereInput = { ...this.activeWhere() };
    const and: Prisma.ListingWhereInput[] = [];
    if (q.type) where.type = q.type;
    if (q.owner) where.ownerId = q.owner;
    if (q.from) where.fromId = { in: await this.locations.expand(q.from) };
    else if (q.fromCountry) where.from = { country: q.fromCountry.toUpperCase() };
    if (q.to) where.toId = { in: await this.locations.expand(q.to) };
    else if (q.toCountry) where.to = { country: q.toCountry.toUpperCase() };
    if (q.body) where.bodyType = { in: pick(q.body, BodyType) };
    if (q.cat) where.category = { in: pick(q.cat, CargoCategory) };
    if (q.vk) where.vehicleKind = { in: pick(q.vk, VehicleKind) };
    // FULL — alohida mashina kerak/beradi; PARTIAL — dogruz (dogruz va "dogruz mumkin")
    if (q.mode) where.loadMode = q.mode === 'FULL' ? { in: ['FULL', 'PARTIAL_OK'] } : { in: ['PARTIAL', 'PARTIAL_OK'] };
    if (q.gps) where.hasGps = true;
    if (q.hum) where.humanitarian = true;
    if (q.opt) where.options = { hasEvery: pick(q.opt, OPTIONS as Record<string, string>) };
    if (q.pay) where.payment = { in: pick(q.pay, Payment) };
    if (q.wMin != null || q.wMax != null) where.weightT = { gte: q.wMin, lte: q.wMax };
    if (q.vMin != null) where.volumeM3 = { gte: q.vMin };
    if (q.cur && (q.pMin != null || q.pMax != null)) {
      where.currency = q.cur;
      where.price = { gte: q.pMin, lte: q.pMax };
    }
    if (q.date) {
      // Tanlangan kun e'lon sanalari oralig'iga tushadi
      const d = new Date(q.date);
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const end = new Date(start.getTime() + DAY_MS - 1);
      and.push({ dateFrom: { lte: end } }, { OR: [{ dateTo: { gte: start } }, { dateTo: null, dateFrom: { gte: start } }] });
    }
    if (and.length) where.AND = and;

    const orderBy: Prisma.ListingOrderByWithRelationInput[] = [{ boostedUntil: { sort: 'desc', nulls: 'last' } }];
    if (q.sort === 'price_asc') orderBy.push({ price: { sort: 'asc', nulls: 'last' } });
    else if (q.sort === 'price_desc') orderBy.push({ price: { sort: 'desc', nulls: 'last' } });
    else if (q.sort === 'date') orderBy.push({ dateFrom: 'asc' });
    orderBy.push({ createdAt: 'desc' });

    const page = q.page ?? 1;
    const limit = q.limit ?? 20;
    const [rows, total] = await Promise.all([
      this.prisma.listing.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, include: LISTING_INCLUDE }),
      this.prisma.listing.count({ where }),
    ]);
    return { items: await this.views(rows, viewerId), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  }

  async get(id: string, viewerId: string | null, visitor = '') {
    const l = await this.prisma.listing.findUnique({ where: { id }, include: LISTING_INCLUDE });
    const hidden = l && l.ownerId !== viewerId && (l.owner.isBlocked || l.owner.deletedAt);
    if (!l || l.status === 'REMOVED' || hidden) throw AppError.notFound('E\'lon topilmadi');
    if (viewerId !== l.ownerId && this.firstView(`${id}|${viewerId ?? visitor}`)) {
      await this.prisma.listing.update({ where: { id }, data: { views: { increment: 1 } } });
    }
    const [view] = await this.views([l], viewerId);
    const similar = await this.prisma.listing.findMany({
      where: { ...this.activeWhere(), type: l.type, id: { not: l.id }, OR: l.toId ? [{ fromId: l.fromId }, { toId: l.toId }] : [{ fromId: l.fromId }] },
      take: 3, orderBy: { createdAt: 'desc' }, include: LISTING_INCLUDE,
    });
    return { ...view, similar: await this.views(similar, viewerId) };
  }

  private async validateRefs(fromId?: string, toId?: string | null) {
    if (fromId && !(await this.locations.exists(fromId))) throw AppError.badRequest('VALIDATION', 'Jo\'nash joyi topilmadi');
    if (toId && !(await this.locations.exists(toId))) throw AppError.badRequest('VALIDATION', 'Borish joyi topilmadi');
    if (fromId && toId && fromId === toId) throw AppError.badRequest('VALIDATION', 'Jo\'nash va borish joyi bir xil bo\'lmasin');
  }

  /** Qo'shimcha ma'lumotlarni tekshirish (options berilmasa — null, o'zgarmaydi) */
  private opts(codes?: string[], values?: Record<string, string>) {
    if (!codes) return null;
    const r = cleanOptions(codes, values ?? {});
    if (typeof r === 'string') throw AppError.badRequest('VALIDATION', r);
    return r;
  }

  /** 2-yuklash / 2-tushirish joylari mavjudligini tekshirish */
  private async validateVia(from2Id?: string | null, to2Id?: string | null) {
    for (const id of [from2Id, to2Id]) if (id && !(await this.locations.exists(id))) throw AppError.badRequest('VALIDATION', 'Joy topilmadi');
  }

  private validateDates(dateFrom: Date, dateTo: Date | null) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (dateFrom < new Date(today.getTime() - DAY_MS)) throw AppError.badRequest('VALIDATION', 'Sana o\'tib ketgan');
    if (dateTo && dateTo < dateFrom) throw AppError.badRequest('VALIDATION', 'Tugash sanasi boshlanishdan oldin bo\'lmasin');
  }

  private firstView(key: string) {
    const now = Date.now();
    const last = this.seen.get(key);
    if (last && now - last < VIEW_DEDUP_MS) return false;
    this.seen.set(key, now);
    if (this.seen.size > 50_000) for (const [k, t] of this.seen) if (now - t > VIEW_DEDUP_MS) this.seen.delete(k);
    return true;
  }

  async create(dto: CreateListingDto, ownerId: string) {
    await requireVerifiedPhone(this.prisma, ownerId);
    const today = await this.prisma.listing.count({ where: { ownerId, createdAt: { gte: new Date(Date.now() - DAY_MS) } } });
    if (today >= LISTINGS_PER_DAY) throw AppError.tooMany('DAILY_LIMIT', `Kuniga ko'pi bilan ${LISTINGS_PER_DAY} ta e'lon berish mumkin`);
    const toId = dto.type === 'CARGO' ? dto.toId : dto.toId || null;
    await this.validateRefs(dto.fromId, toId);
    await this.validateVia(dto.from2Id, dto.to2Id);
    const opts = this.opts(dto.options, dto.optionValues);
    const dateFrom = new Date(dto.dateFrom);
    const dateTo = dto.dateTo ? new Date(dto.dateTo) : null;
    this.validateDates(dateFrom, dateTo);
    const phone = normalizePhone(dto.contactPhone);
    if (!phone) throw AppError.badRequest('VALIDATION', 'Telefon raqami noto\'g\'ri');

    const l = await this.prisma.listing.create({
      data: {
        type: dto.type, ownerId, fromId: dto.fromId, toId: toId ?? null, dateFrom, dateTo,
        from2Id: dto.from2Id || null, to2Id: dto.to2Id || null,
        cargoName: dto.type === 'CARGO' ? dto.cargoName : null, bodyType: dto.bodyType,
        category: dto.type === 'CARGO' ? dto.category ?? null : null,
        vehicleKind: dto.vehicleKind ?? null, trucks: dto.trucks ?? 1, loadMode: dto.loadMode ?? 'FULL',
        lengthM: dto.lengthM ?? null, widthM: dto.widthM ?? null, heightM: dto.heightM ?? null,
        hasGps: dto.type === 'TRANSPORT' ? !!dto.hasGps : false, priceUnit: dto.priceUnit ?? 'TOTAL',
        messengers: [...new Set(dto.messengers ?? [])],
        humanitarian: !!dto.humanitarian, options: opts?.options ?? [], optionValues: opts?.optionValues ?? Prisma.DbNull,
        weightT: dto.weightT, volumeM3: dto.volumeM3 ?? null, price: dto.price ?? null,
        currency: dto.currency, payment: dto.payment, contactName: dto.contactName || null,
        contactPhone: phone, note: dto.note || null,
        expiresAt: new Date(Date.now() + LISTING_TTL_DAYS * DAY_MS),
      },
      include: LISTING_INCLUDE,
    });
    const [view] = await this.views([l], ownerId);
    return view;
  }

  private async owned(id: string, userId: string) {
    const l = await this.prisma.listing.findUnique({ where: { id } });
    if (!l || l.status === 'REMOVED') throw AppError.notFound('E\'lon topilmadi');
    if (l.ownerId !== userId) throw AppError.forbidden('FORBIDDEN', 'Bu sizning e\'loningiz emas');
    return l;
  }

  async update(id: string, dto: UpdateListingDto, userId: string) {
    const l = await this.owned(id, userId);
    await this.validateRefs(dto.fromId ?? l.fromId, dto.toId === undefined ? l.toId : dto.toId);
    const dateFrom = dto.dateFrom ? new Date(dto.dateFrom) : l.dateFrom;
    const dateTo = dto.dateTo === undefined ? l.dateTo : dto.dateTo ? new Date(dto.dateTo) : null;
    if (dto.dateFrom || dto.dateTo !== undefined) this.validateDates(dateFrom, dateTo);
    await this.validateVia(dto.from2Id, dto.to2Id);
    const opts = this.opts(dto.options, dto.optionValues);
    if (l.type === 'CARGO' && dto.toId === null) throw AppError.badRequest('VALIDATION', 'Borish joyini tanlang');
    if (l.type === 'CARGO' && dto.category === null) throw AppError.badRequest('VALIDATION', 'Yuk turini tanlang');
    let contactPhone: string | undefined;
    if (dto.contactPhone) {
      const p = normalizePhone(dto.contactPhone);
      if (!p) throw AppError.badRequest('VALIDATION', 'Telefon raqami noto\'g\'ri');
      contactPhone = p;
    }
    const updated = await this.prisma.listing.update({
      where: { id },
      data: {
        fromId: dto.fromId, toId: dto.toId, dateFrom, dateTo, cargoName: dto.cargoName, bodyType: dto.bodyType,
        weightT: dto.weightT, volumeM3: dto.volumeM3, price: dto.price, currency: dto.currency, payment: dto.payment,
        contactName: dto.contactName, contactPhone, note: dto.note,
        from2Id: dto.from2Id, to2Id: dto.to2Id, category: l.type === 'CARGO' ? dto.category ?? undefined : undefined,
        vehicleKind: dto.vehicleKind, trucks: dto.trucks, loadMode: dto.loadMode,
        lengthM: dto.lengthM, widthM: dto.widthM, heightM: dto.heightM,
        hasGps: l.type === 'TRANSPORT' ? dto.hasGps : undefined, priceUnit: dto.priceUnit,
        messengers: dto.messengers ? [...new Set(dto.messengers)] : undefined,
        humanitarian: dto.humanitarian, ...(opts ? { options: opts.options, optionValues: opts.optionValues ?? Prisma.DbNull } : {}),
      },
      include: LISTING_INCLUDE,
    });
    const [view] = await this.views([updated], userId);
    return view;
  }

  async setStatus(id: string, userId: string, action: 'close' | 'reopen') {
    await this.owned(id, userId);
    const data: Prisma.ListingUpdateInput = action === 'close'
      ? { status: 'CLOSED' }
      : { status: 'ACTIVE', expiresAt: new Date(Date.now() + LISTING_TTL_DAYS * DAY_MS) }; // muddat yana 7 kunga uzayadi
    const l = await this.prisma.listing.update({ where: { id }, data, include: LISTING_INCLUDE });
    const [view] = await this.views([l], userId);
    return view;
  }

  async remove(id: string, userId: string) {
    await this.owned(id, userId);
    const chats = await this.prisma.conversation.count({ where: { listingId: id } });
    if (chats) {
      // Yozishma va baholar e'longa bog'langan: butunlay o'chirilsa, egasi yomon bahodan qutulib olardi.
      // Shuning uchun e'lon yashiriladi, aloqa ma'lumotlari tozalanadi
      await this.prisma.listing.update({ where: { id }, data: { status: 'REMOVED', contactPhone: '', contactName: null, boostedUntil: null } });
    } else {
      await this.prisma.listing.delete({ where: { id } });
    }
    return { ok: true };
  }

  /** Do'st taklif qilish bonusi: e'lonni 3 kun ro'yxat boshida ushlab turish */
  async boost(id: string, userId: string) {
    const l = await this.owned(id, userId);
    if (l.status !== 'ACTIVE' || l.expiresAt < new Date()) throw AppError.badRequest('LISTING_INACTIVE', 'E\'lon faol emas');
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.boostDays < 1) throw AppError.badRequest('NO_BOOST_DAYS', 'Bonus kunlaringiz yo\'q. Do\'stingizni taklif qiling');
    const days = Math.min(BOOST_DAYS, user.boostDays);
    const base = l.boostedUntil && l.boostedUntil > new Date() ? l.boostedUntil.getTime() : Date.now();
    await this.prisma.$transaction(async (tx) => {
      // Shartli ayirish: bir vaqtda kelgan so'rovlar bitta bonusni ikki marta sarflay olmaydi
      const { count } = await tx.user.updateMany({ where: { id: userId, boostDays: { gte: days } }, data: { boostDays: { decrement: days } } });
      if (!count) throw AppError.badRequest('NO_BOOST_DAYS', 'Bonus kunlaringiz yo\'q. Do\'stingizni taklif qiling');
      await tx.listing.update({ where: { id }, data: { boostedUntil: new Date(base + days * DAY_MS) } });
    });
    return this.get(id, userId);
  }

  async share(id: string) {
    await this.prisma.listing.update({ where: { id }, data: { shares: { increment: 1 } } });
    return { ok: true };
  }

  async mine(userId: string, tab: 'active' | 'expired' | 'closed') {
    const now = new Date();
    const tabs: Record<string, Prisma.ListingWhereInput> = {
      active: { status: 'ACTIVE', expiresAt: { gt: now } },
      expired: { status: 'ACTIVE', expiresAt: { lte: now } },
      closed: { status: 'CLOSED' },
    };
    const base = { ownerId: userId };
    const [rows, active, expired, closed] = await Promise.all([
      this.prisma.listing.findMany({ where: { ...base, ...tabs[tab] }, orderBy: { createdAt: 'desc' }, include: LISTING_INCLUDE }),
      this.prisma.listing.count({ where: { ...base, ...tabs.active } }),
      this.prisma.listing.count({ where: { ...base, ...tabs.expired } }),
      this.prisma.listing.count({ where: { ...base, ...tabs.closed } }),
    ]);
    return { items: await this.views(rows, userId), counts: { active, expired, closed } };
  }

  async complain(id: string, userId: string, dto: ComplaintDto) {
    const l = await this.prisma.listing.findUnique({ where: { id } });
    if (!l || l.status === 'REMOVED') throw AppError.notFound('E\'lon topilmadi');
    if (l.ownerId === userId) throw AppError.badRequest('OWN_LISTING', 'O\'z e\'loningizga shikoyat qilib bo\'lmaydi');
    const exists = await this.prisma.complaint.findUnique({ where: { listingId_reporterId: { listingId: id, reporterId: userId } } });
    if (exists) throw AppError.conflict('ALREADY_REPORTED', 'Siz allaqachon shikoyat qilgansiz');
    await this.prisma.complaint.create({ data: { listingId: id, reporterId: userId, reason: dto.reason } });
    return { ok: true };
  }

  /** Bosh sahifa statistikasi (real ma'lumot) */
  async stats() {
    const active = this.activeWhere();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [cargo, transport, todayNew, users] = await Promise.all([
      this.prisma.listing.count({ where: { ...active, type: 'CARGO' } }),
      this.prisma.listing.count({ where: { ...active, type: 'TRANSPORT' } }),
      this.prisma.listing.count({ where: { createdAt: { gte: today }, status: { not: 'REMOVED' } } }),
      this.prisma.user.count({ where: { isBlocked: false, deletedAt: null, role: { not: 'ADMIN' } } }),
    ]);
    return { cargo, transport, todayNew, users, online: this.presence.onlineCount() };
  }

  /** Eng ko'p e'lon bo'lgan yo'nalishlar */
  async popularRoutes() {
    const rows = await this.prisma.listing.groupBy({
      by: ['fromId', 'toId'], where: { ...this.activeWhere(), toId: { not: null } },
      _count: { _all: true }, orderBy: { _count: { id: 'desc' } }, take: 8,
    });
    const ids = rows.flatMap((r) => [r.fromId, r.toId!]);
    const locs = await this.prisma.location.findMany({ where: { id: { in: ids } }, include: { parent: true } });
    const byId = new Map(locs.map((l) => [l.id, LocationsService.view(l)]));
    return rows.map((r) => ({ from: byId.get(r.fromId), to: byId.get(r.toId!), count: r._count._all }));
  }
}
