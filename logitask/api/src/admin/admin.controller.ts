import { Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminActionType } from '@prisma/client';
import { publicView } from '../auth/user-view';
import { AppError } from '../common/app-error';
import { CurrentUser, Roles } from '../common/decorators';
import type { AuthUser } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { LocationsService } from '../locations/locations.service';
import { PresenceService } from '../chat/presence.service';

const page = (p?: string) => Math.max(1, parseInt(p ?? '1', 10) || 1);
const TAKE = 30;

/** Oddiy admin panel: shikoyatlar, e'lonlar, foydalanuvchilar */
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService, private readonly presence: PresenceService) {}

  /** Kim, nima qildi — keyin tekshirish uchun jurnalga yoziladi */
  private audit(adminId: string, action: AdminActionType, targetId: string) {
    return this.prisma.adminAction.create({ data: { adminId, action, targetId } });
  }

  @Get('stats')
  async stats() {
    const now = new Date();
    const [users, blocked, listings, active, removed, complaints, messages] = await Promise.all([
      this.prisma.user.count(), this.prisma.user.count({ where: { isBlocked: true } }),
      this.prisma.listing.count(), this.prisma.listing.count({ where: { status: 'ACTIVE', expiresAt: { gt: now } } }),
      this.prisma.listing.count({ where: { status: 'REMOVED' } }), this.prisma.complaint.count({ where: { status: 'OPEN' } }),
      this.prisma.message.count(),
    ]);
    return { users, blocked, listings, active, removed, openComplaints: complaints, messages };
  }

  @Get('complaints')
  async complaints(@Query('status') status = 'OPEN', @Query('page') p?: string) {
    const where: Prisma.ComplaintWhereInput = status === 'RESOLVED' ? { status: 'RESOLVED' } : { status: 'OPEN' };
    const rows = await this.prisma.complaint.findMany({
      where, orderBy: { createdAt: 'desc' }, skip: (page(p) - 1) * TAKE, take: TAKE,
      include: { reporter: true, listing: { include: { owner: true, from: true, to: true } } },
    });
    return rows.map((c) => ({
      id: c.id, reason: c.reason, status: c.status, createdAt: c.createdAt, reporter: publicView(c.reporter),
      listing: {
        id: c.listing.id, status: c.listing.status, type: c.listing.type, cargoName: c.listing.cargoName,
        route: `${c.listing.from.nameUz} → ${c.listing.to?.nameUz ?? '…'}`, owner: { ...publicView(c.listing.owner), isBlocked: c.listing.owner.isBlocked },
      },
    }));
  }

  @Post('complaints/:id/resolve') @HttpCode(200)
  async resolve(@Param('id') id: string, @CurrentUser() me: AuthUser) {
    await this.prisma.$transaction([
      this.prisma.complaint.update({ where: { id }, data: { status: 'RESOLVED' } }),
      this.audit(me.id, 'RESOLVE_COMPLAINT', id),
    ]);
    return { ok: true };
  }

  @Get('listings')
  async listings(@Query('q') q = '', @Query('page') p?: string) {
    const where: Prisma.ListingWhereInput = q
      ? { OR: [{ cargoName: { contains: q, mode: 'insensitive' } }, { owner: { name: { contains: q, mode: 'insensitive' } } }, { contactPhone: { contains: q } }] }
      : {};
    const rows = await this.prisma.listing.findMany({
      where, orderBy: { createdAt: 'desc' }, skip: (page(p) - 1) * TAKE, take: TAKE,
      include: { owner: true, from: { include: { parent: true } }, to: { include: { parent: true } }, _count: { select: { complaints: true } } },
    });
    return rows.map((l) => ({
      id: l.id, type: l.type, status: l.status, cargoName: l.cargoName, createdAt: l.createdAt, expiresAt: l.expiresAt,
      from: LocationsService.view(l.from), to: l.to ? LocationsService.view(l.to) : null,
      owner: publicView(l.owner), complaints: l._count.complaints,
    }));
  }

  @Post('listings/:id/remove') @HttpCode(200)
  async removeListing(@Param('id') id: string, @CurrentUser() me: AuthUser) {
    await this.prisma.$transaction([
      this.prisma.listing.update({ where: { id }, data: { status: 'REMOVED' } }),
      this.prisma.complaint.updateMany({ where: { listingId: id }, data: { status: 'RESOLVED' } }),
      this.audit(me.id, 'REMOVE_LISTING', id),
    ]);
    return { ok: true };
  }

  @Post('listings/:id/restore') @HttpCode(200)
  async restoreListing(@Param('id') id: string, @CurrentUser() me: AuthUser) {
    const l = await this.prisma.listing.findUnique({ where: { id }, select: { contactPhone: true } });
    if (!l) throw AppError.notFound('E\'lon topilmadi');
    // Telefoni tozalangan — e'lonni egasining o'zi o'chirgan, uni tiklab bo'lmaydi
    if (!l.contactPhone) throw AppError.badRequest('VALIDATION', 'Bu e\'lonni egasi o\'chirgan, tiklab bo\'lmaydi');
    await this.prisma.$transaction([
      this.prisma.listing.update({ where: { id }, data: { status: 'ACTIVE' } }),
      this.audit(me.id, 'RESTORE_LISTING', id),
    ]);
    return { ok: true };
  }

  @Get('users')
  async users(@Query('q') q = '', @Query('page') p?: string) {
    const where: Prisma.UserWhereInput = q
      ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }, { company: { contains: q, mode: 'insensitive' } }] }
      : {};
    const rows = await this.prisma.user.findMany({
      where, orderBy: { createdAt: 'desc' }, skip: (page(p) - 1) * TAKE, take: TAKE,
      include: { _count: { select: { listings: true } } },
    });
    return rows.map((u) => ({ ...publicView(u), email: u.email, phone: u.phone, isBlocked: u.isBlocked, listings: u._count.listings, lastSeenAt: u.lastSeenAt }));
  }

  @Post('users/:id/block') @HttpCode(200)
  async block(@Param('id') id: string, @CurrentUser() me: AuthUser) {
    if (id === me.id) throw AppError.badRequest('VALIDATION', 'O\'zingizni bloklab bo\'lmaydi');
    const u = await this.prisma.user.findUnique({ where: { id } });
    if (!u) throw AppError.notFound();
    if (u.role === 'ADMIN') throw AppError.forbidden();
    // Bloklanganda barcha sessiyalari yopiladi
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { isBlocked: true } }),
      this.prisma.session.deleteMany({ where: { userId: id } }),
      this.audit(me.id, 'BLOCK_USER', id),
    ]);
    this.presence.kick(id);
    return { ok: true };
  }

  @Post('users/:id/unblock') @HttpCode(200)
  async unblock(@Param('id') id: string, @CurrentUser() me: AuthUser) {
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { isBlocked: false } }),
      this.audit(me.id, 'UNBLOCK_USER', id),
    ]);
    return { ok: true };
  }
}
