import { Injectable } from '@nestjs/common';
import type { Socket } from 'socket.io';

/** Ochiq chat ulanishlari: kim onlayn va qaysi sessiya bilan ulangan */
@Injectable()
export class PresenceService {
  private readonly sockets = new Map<string, Map<Socket, string>>(); // userId → (ulanish → sessionId)

  add(userId: string, sessionId: string, client: Socket) {
    const mine = this.sockets.get(userId) ?? new Map<Socket, string>();
    mine.set(client, sessionId);
    this.sockets.set(userId, mine);
  }

  remove(userId: string, client: Socket) {
    const mine = this.sockets.get(userId);
    mine?.delete(client);
    if (!mine?.size) this.sockets.delete(userId);
  }

  isOnline(userId: string) {
    return this.sockets.has(userId);
  }

  onlineCount() {
    return this.sockets.size;
  }

  /**
   * Sessiya bekor qilinganda (chiqish, bloklash, parol almashtirish) ochiq ulanishlarni ham uzish.
   * Token faqat ulanish paytida tekshiriladi — uzilmasa, bloklangan odam xabarlarni olishda davom etardi.
   */
  kick(userId: string, filter: { only?: string; except?: string } = {}) {
    for (const [client, sid] of [...(this.sockets.get(userId) ?? [])]) {
      if (filter.only && sid !== filter.only) continue;
      if (filter.except && sid === filter.except) continue;
      client.disconnect(true);
    }
  }
}
