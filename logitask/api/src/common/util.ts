import { Prisma } from '@prisma/client';
import { createHash, timingSafeEqual } from 'crypto';

/** Telefonni yagona ko'rinishga keltirish: +998901234567. Noto'g'ri bo'lsa null */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  if (/^998\d{9}$/.test(digits)) return '+' + digits;
  if (/^\d{9}$/.test(digits)) return '+998' + digits;
  if (/^\d{10,15}$/.test(digits)) return '+' + digits; // xorijiy raqamlar
  return null;
}

export const num = (d: Prisma.Decimal | null | undefined): number | null => (d == null ? null : Number(d));

export const DAY_MS = 86_400_000;
export const LISTING_TTL_DAYS = 7;

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
export const sameHash = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Telegram HTML xabarlari uchun: foydalanuvchi matnidagi < > & belgilarini zararsizlantirish */
export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
