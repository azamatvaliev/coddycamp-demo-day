import type { User } from '@prisma/client';

/** Avatar manzili (API ga nisbatan): /users/<id>/avatar?v=<versiya>. Versiya o'zgarsa — brauzer keshi yangilanadi */
const avatarPath = (u: Pick<User, 'id' | 'avatarVersion'>) => (u.avatarVersion > 0 ? `/users/${u.id}/avatar?v=${u.avatarVersion}` : null);
export const DELETED_NAME = 'O\'chirilgan foydalanuvchi';

/** O'zi uchun to'liq profil (maxfiy maydonlarsiz: parol xeshi, Telegram chat id va h.k. chiqmaydi) */
export function selfView(u: User, extra: { rating: { avg: number | null; count: number }; listings: number }) {
  const checks = [u.phoneVerified, !!u.company, u.avatarVersion > 0, !!u.telegramChatId, extra.listings > 0];
  return {
    id: u.id, name: u.name, role: u.role, company: u.company, avatarUrl: avatarPath(u), lang: u.lang,
    phone: u.phone, phoneVerified: u.phoneVerified, email: u.email, hasPassword: !!u.passwordHash,
    telegramLinked: !!u.telegramChatId, referralCode: u.referralCode, boostDays: u.boostDays,
    createdAt: u.createdAt, rating: extra.rating,
    profile: {
      percent: Math.round((checks.filter(Boolean).length / checks.length) * 100),
      phoneVerified: u.phoneVerified, company: !!u.company, avatar: u.avatarVersion > 0, telegram: !!u.telegramChatId, firstListing: extra.listings > 0,
    },
  };
}

/** Boshqalarga ko'rinadigan qisqa profil (telefon, email ko'rinmaydi) */
export function publicView(u: Pick<User, 'id' | 'name' | 'role' | 'company' | 'avatarVersion' | 'createdAt' | 'phoneVerified'> & { deletedAt?: Date | null }) {
  if (u.deletedAt) return { id: u.id, name: DELETED_NAME, role: u.role, company: null, avatarUrl: null, phoneVerified: false, createdAt: u.createdAt };
  return { id: u.id, name: u.name, role: u.role, company: u.company, avatarUrl: avatarPath(u), phoneVerified: u.phoneVerified, createdAt: u.createdAt };
}
