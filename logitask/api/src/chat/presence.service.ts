import { Injectable } from '@nestjs/common';

/** Kim hozir onlayn (socket ulanishlari soni bo'yicha) */
@Injectable()
export class PresenceService {
  private readonly sockets = new Map<string, number>();

  add(userId: string) {
    this.sockets.set(userId, (this.sockets.get(userId) ?? 0) + 1);
  }

  remove(userId: string) {
    const n = (this.sockets.get(userId) ?? 1) - 1;
    if (n <= 0) this.sockets.delete(userId);
    else this.sockets.set(userId, n);
  }

  isOnline(userId: string) {
    return this.sockets.has(userId);
  }

  onlineCount() {
    return this.sockets.size;
  }
}
