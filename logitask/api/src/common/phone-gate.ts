import { AppError } from './app-error';
import type { PrismaService } from '../prisma/prisma.service';

/**
 * E'lon berish va yangi suhbat boshlash uchun telefon tasdiqlangan bo'lishi kerak (spam va soxta hisoblarga qarshi).
 * REQUIRE_PHONE=false qilib o'chirish mumkin.
 */
export async function requireVerifiedPhone(prisma: PrismaService, userId: string) {
  if (process.env.REQUIRE_PHONE === 'false') return;
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { phoneVerified: true, role: true } });
  if (u?.role === 'ADMIN' || u?.phoneVerified) return;
  throw AppError.forbidden('PHONE_REQUIRED', 'Avval telefon raqamingizni tasdiqlang');
}
