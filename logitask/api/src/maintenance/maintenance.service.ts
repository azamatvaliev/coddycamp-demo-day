import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DAY_MS } from '../common/util';
import { PrismaService } from '../prisma/prisma.service';

/** Har soatda eskirgan ma'lumotlarni tozalash: sessiyalar, kodlar */
@Injectable()
export class MaintenanceService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger('Maintenance');
  private timer?: NodeJS.Timeout;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.timer = setInterval(() => void this.run(), 3600_000);
    this.timer.unref();
    setTimeout(() => void this.run(), 10_000).unref();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  async run() {
    try {
      const now = new Date();
      const old = new Date(Date.now() - 2 * DAY_MS);
      const [sessions, codes, verify] = await Promise.all([
        this.prisma.session.deleteMany({ where: { expiresAt: { lt: now } } }),
        this.prisma.loginCode.deleteMany({ where: { createdAt: { lt: old } } }),
        this.prisma.verifyCode.deleteMany({ where: { createdAt: { lt: old } } }),
      ]);
      if (sessions.count + codes.count + verify.count) {
        this.log.log(`Tozalandi: ${sessions.count} sessiya, ${codes.count + verify.count} kod`);
      }
    } catch (e) {
      this.log.error(`Tozalashda xato: ${(e as Error).message}`);
    }
  }
}
