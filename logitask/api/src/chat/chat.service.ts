import { Injectable } from '@nestjs/common';
import type { Conversation, Listing, Location, Message, User } from '@prisma/client';
import { publicView } from '../auth/user-view';
import { AppError } from '../common/app-error';
import { escapeHtml, num } from '../common/util';
import { requireVerifiedPhone } from '../common/phone-gate';
import { LocationsService } from '../locations/locations.service';
import { PrismaService } from '../prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import { ChatGateway } from './chat.gateway';
import { PresenceService } from './presence.service';

type ConvFull = Conversation & {
  listing: Listing & { from: Location & { parent: Location | null }; to: (Location & { parent: Location | null }) | null };
  starter: User;
  owner: User;
};

const CONV_INCLUDE = {
  listing: { include: { from: { include: { parent: true } }, to: { include: { parent: true } } } },
  starter: true,
  owner: true,
} as const;

const msgView = (m: Message) => ({ id: m.id, conversationId: m.conversationId, senderId: m.senderId, body: m.body, readAt: m.readAt, createdAt: m.createdAt });

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: ChatGateway,
    private readonly presence: PresenceService,
    private readonly telegram: TelegramService,
  ) {}

  private async participant(convId: string, userId: string): Promise<ConvFull> {
    const c = await this.prisma.conversation.findUnique({ where: { id: convId }, include: CONV_INCLUDE });
    if (!c || (c.starterId !== userId && c.ownerId !== userId)) throw AppError.notFound('Suhbat topilmadi');
    return c;
  }

  /** Reyting qo'yish mumkinmi: ikkala tomon ham kamida bitta xabar yozgan bo'lishi kerak */
  private async ratingState(c: Conversation, userId: string) {
    const [mine, senders] = await Promise.all([
      this.prisma.rating.findUnique({ where: { fromId_conversationId: { fromId: userId, conversationId: c.id } } }),
      this.prisma.message.groupBy({ by: ['senderId'], where: { conversationId: c.id } }),
    ]);
    const ids = new Set(senders.map((s) => s.senderId));
    return { mine: mine?.stars ?? null, canRate: !mine && ids.has(c.starterId) && ids.has(c.ownerId) };
  }

  private convView(c: ConvFull, userId: string, extra: { last?: Message | null; unread?: number; rating?: { mine: number | null; canRate: boolean } }) {
    const other = c.starterId === userId ? c.owner : c.starter;
    return {
      id: c.id,
      listing: {
        id: c.listing.id, type: c.listing.type, status: c.listing.status, cargoName: c.listing.cargoName,
        from: LocationsService.view(c.listing.from), to: c.listing.to ? LocationsService.view(c.listing.to) : null,
        price: num(c.listing.price), currency: c.listing.currency, weightT: num(c.listing.weightT),
      },
      other: { ...publicView(other), online: this.presence.isOnline(other.id) },
      iAmOwner: c.ownerId === userId,
      lastMessage: extra.last ? msgView(extra.last) : null,
      unread: extra.unread ?? 0,
      rating: extra.rating,
      lastMessageAt: c.lastMessageAt,
    };
  }

  async list(userId: string) {
    const convs = await this.prisma.conversation.findMany({
      where: { OR: [{ starterId: userId }, { ownerId: userId }] },
      include: { ...CONV_INCLUDE, messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { lastMessageAt: 'desc' },
      take: 100,
    });
    const unread = await this.prisma.message.groupBy({
      by: ['conversationId'], where: { conversationId: { in: convs.map((c) => c.id) }, senderId: { not: userId }, readAt: null }, _count: { _all: true },
    });
    const u = new Map(unread.map((r) => [r.conversationId, r._count._all]));
    return convs.map((c) => this.convView(c, userId, { last: c.messages[0] ?? null, unread: u.get(c.id) ?? 0 }));
  }

  async unreadTotal(userId: string) {
    const count = await this.prisma.message.count({
      where: { readAt: null, senderId: { not: userId }, conversation: { OR: [{ starterId: userId }, { ownerId: userId }] } },
    });
    return { count };
  }

  /** E'lon bo'yicha suhbat boshlash (yoki mavjudini qaytarish) */
  async start(userId: string, listingId: string) {
    const l = await this.prisma.listing.findUnique({ where: { id: listingId }, include: { owner: { select: { isBlocked: true, deletedAt: true } } } });
    if (!l || l.status === 'REMOVED' || l.owner.isBlocked || l.owner.deletedAt) throw AppError.notFound('E\'lon topilmadi');
    if (l.ownerId === userId) throw AppError.badRequest('OWN_LISTING', 'O\'z e\'loningizga yozib bo\'lmaydi');
    const existing = await this.prisma.conversation.findUnique({ where: { listingId_starterId: { listingId, starterId: userId } } });
    if (existing) return this.get(userId, existing.id);
    // Yangi suhbat: e'lon faol bo'lishi va yozuvchining telefoni tasdiqlangan bo'lishi kerak (spamga qarshi)
    if (l.status !== 'ACTIVE' || l.expiresAt < new Date()) throw AppError.badRequest('LISTING_INACTIVE', 'E\'lon faol emas');
    await requireVerifiedPhone(this.prisma, userId);
    const c = await this.prisma.conversation.upsert({
      where: { listingId_starterId: { listingId, starterId: userId } },
      create: { listingId, starterId: userId, ownerId: l.ownerId },
      update: {},
    });
    return this.get(userId, c.id);
  }

  async get(userId: string, convId: string) {
    const c = await this.participant(convId, userId);
    return this.convView(c, userId, { rating: await this.ratingState(c, userId) });
  }

  async messages(userId: string, convId: string, before?: string) {
    await this.participant(convId, userId);
    const beforeDate = before ? new Date(before) : null;
    if (beforeDate && Number.isNaN(beforeDate.getTime())) throw AppError.badRequest('VALIDATION', 'Sana noto\'g\'ri');
    const rows = await this.prisma.message.findMany({
      where: { conversationId: convId, ...(beforeDate ? { createdAt: { lt: beforeDate } } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return { items: rows.reverse().map(msgView), hasMore: rows.length === 50 };
  }

  async send(userId: string, convId: string, body: string) {
    const c = await this.participant(convId, userId);
    const otherUser = c.starterId === userId ? c.owner : c.starter;
    if (otherUser.deletedAt || otherUser.isBlocked) throw AppError.badRequest('LISTING_INACTIVE', 'Bu foydalanuvchiga yozib bo\'lmaydi');
    const [m] = await this.prisma.$transaction([
      this.prisma.message.create({ data: { conversationId: convId, senderId: userId, body } }),
      this.prisma.conversation.update({ where: { id: convId }, data: { lastMessageAt: new Date() } }),
    ]);
    const view = msgView(m);
    const other = c.starterId === userId ? c.ownerId : c.starterId;
    this.gateway.emitTo(other, 'message', view);
    this.gateway.emitTo(userId, 'message', view); // boshqa qurilmalarimiz uchun
    if (!this.presence.isOnline(other)) {
      const sender = c.starterId === userId ? c.starter : c.owner;
      const route = `${c.listing.from.nameUz} → ${c.listing.to?.nameUz ?? '…'}`;
      // Foydalanuvchi matni HTML sifatida talqin qilinmasligi uchun zararsizlantiriladi
      void this.telegram.notify(other, `💬 <b>${escapeHtml(sender.name)}</b> sizga yozdi (${escapeHtml(route)}):\n\n${escapeHtml(body.slice(0, 300))}`);
    }
    return view;
  }

  async markRead(userId: string, convId: string) {
    const c = await this.participant(convId, userId);
    const { count } = await this.prisma.message.updateMany({
      where: { conversationId: convId, senderId: { not: userId }, readAt: null }, data: { readAt: new Date() },
    });
    if (count) this.gateway.emitTo(c.starterId === userId ? c.ownerId : c.starterId, 'read', { conversationId: convId, by: userId });
    return { ok: true, count };
  }
}
