import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { CodePurpose, User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { randomBytes, randomInt } from 'crypto';
import { AppError } from '../common/app-error';
import type { AuthUser } from '../common/decorators';
import { DAY_MS, normalizePhone, sameHash, sha256 } from '../common/util';
import { MailService } from '../mail/mail.service';
import { PresenceService } from '../chat/presence.service';
import { PrismaService } from '../prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import type { LoginDto, PhoneStartDto, PhoneVerifyDto, RegisterDto } from './dto';
import { DELETED_NAME, selfView } from './user-view';

const SESSION_DAYS = 30;
const MAX_FAILED = 5; // ketma-ket noto'g'ri parol → vaqtinchalik blok
const LOCK_MIN = 15;
const BCRYPT_COST = 12;
const CODE_TTL_MIN = 5; // kirish kodi
const VERIFY_TTL_MIN = 10; // telefon ulash / parol tiklash kodi
const CODE_RESEND_SEC = 60;
const CODE_MAX_ATTEMPTS = 5;
const CODES_PER_DAY = 10; // bitta raqam/hisob uchun kuniga ko'pi bilan
const REFERRAL_BONUS_DAYS = 3;

export type ReqMeta = { ip?: string; userAgent?: string };

@Injectable()
export class AuthService {
  private readonly log = new Logger('Auth');
  /** Mavjud bo'lmagan email bilan kirishda ham bcrypt ishlaydi — javob vaqtidan email borligini bilib bo'lmaydi */
  private readonly dummyHash = bcrypt.hashSync(randomBytes(16).toString('hex'), BCRYPT_COST);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly telegram: TelegramService,
    private readonly mail: MailService,
    private readonly presence: PresenceService,
  ) {}

  /** Ro'yxatda yo'q emaillar uchun ham urinishlar sanaladi — javobdan email bor-yo'qligini bilib bo'lmaydi */
  private readonly ghosts = new Map<string, { fails: number; lockedUntil?: Date; at: number }>();

  private ghostLogin(email: string): AppError {
    const now = Date.now();
    if (this.ghosts.size > 10_000) for (const [k, g] of this.ghosts) if (now - g.at > LOCK_MIN * 60_000) this.ghosts.delete(k);
    if (this.ghosts.size > 20_000) this.ghosts.clear();
    const g = this.ghosts.get(email) ?? { fails: 0, at: now };
    this.ghosts.set(email, g);
    g.at = now;
    if (g.lockedUntil && g.lockedUntil.getTime() > now) return AppError.unauthorized('AUTH_LOCKED', 'Hisob vaqtincha bloklangan', { retryAt: g.lockedUntil });
    g.fails++;
    if (g.fails >= MAX_FAILED) {
      g.fails = 0;
      g.lockedUntil = new Date(now + LOCK_MIN * 60_000);
      return AppError.unauthorized('AUTH_LOCKED', 'Hisob vaqtincha bloklangan', { retryAt: g.lockedUntil });
    }
    return AppError.unauthorized('AUTH_INVALID', 'Email yoki parol noto\'g\'ri', { attemptsLeft: MAX_FAILED - g.fails });
  }

  /** Test rejimi: bot yo'q va production emas (yoki AUTH_DEV_CODES=true) — kod javobda qaytadi */
  private get devCodes() {
    if (this.config.get('AUTH_DEV_CODES') === 'true') return true;
    return !this.telegram.enabled && this.config.get('NODE_ENV') !== 'production';
  }

  private async uniqueReferralCode(): Promise<string> {
    for (;;) {
      const c = randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
      if (!(await this.prisma.user.findUnique({ where: { referralCode: c } }))) return c;
    }
  }

  private async resolveReferrer(code?: string): Promise<string | undefined> {
    if (!code) return undefined;
    const ref = await this.prisma.user.findUnique({ where: { referralCode: code.toUpperCase() } });
    if (!ref || ref.deletedAt) throw AppError.badRequest('BAD_REFERRAL', 'Taklif kodi topilmadi');
    return ref.id;
  }

  /**
   * Taklif bonusi faqat telefoni tasdiqlangan foydalanuvchi uchun beriladi —
   * aks holda soxta email hisoblar bilan bonus "yig'ib" olish mumkin bo'lardi.
   */
  private async rewardReferral(user: Pick<User, 'id' | 'referredById' | 'referralRewarded' | 'phoneVerified'>) {
    if (!user.referredById || user.referralRewarded || !user.phoneVerified) return;
    const referrerId = user.referredById;
    await this.prisma.$transaction(async (tx) => {
      // Shartli yangilash: parallel so'rovlardan faqat bittasi bonus beradi
      const { count } = await tx.user.updateMany({ where: { id: user.id, referralRewarded: false }, data: { referralRewarded: true } });
      if (count) await tx.user.update({ where: { id: referrerId }, data: { boostDays: { increment: REFERRAL_BONUS_DAYS } } });
    });
  }

  /** Sessiya ochish va token berish */
  private async issue(user: User, meta: ReqMeta) {
    if (user.deletedAt) throw AppError.unauthorized('AUTH_INVALID', 'Hisob topilmadi');
    if (user.isBlocked) throw AppError.forbidden('USER_BLOCKED', 'Hisob bloklangan');
    const session = await this.prisma.session.create({
      data: { userId: user.id, ip: meta.ip, userAgent: meta.userAgent?.slice(0, 300), expiresAt: new Date(Date.now() + SESSION_DAYS * DAY_MS) },
    });
    const token = await this.jwt.signAsync({ sub: user.id, sid: session.id }, { expiresIn: `${SESSION_DAYS}d` });
    await this.prisma.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });
    return { token, user: await this.me(user.id) };
  }

  /** Token → foydalanuvchi (HTTP va WebSocket uchun umumiy). Sessiya o'chirilsa token darhol bekor bo'ladi */
  async verifyToken(token: string): Promise<AuthUser | null> {
    try {
      const p = await this.jwt.verifyAsync<{ sub: string; sid: string }>(token, { algorithms: ['HS256'] });
      const s = await this.prisma.session.findUnique({ where: { id: p.sid }, include: { user: { select: { id: true, role: true, isBlocked: true, deletedAt: true } } } });
      if (!s || s.userId !== p.sub || s.expiresAt < new Date() || s.user.isBlocked || s.user.deletedAt) return null;
      return { id: s.user.id, role: s.user.role, sessionId: s.id };
    } catch {
      return null;
    }
  }

  async me(userId: string) {
    const u = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!u || u.deletedAt) throw AppError.unauthorized();
    const [agg, listings] = await Promise.all([
      this.prisma.rating.aggregate({ where: { toId: userId }, _avg: { stars: true }, _count: true }),
      this.prisma.listing.count({ where: { ownerId: userId } }),
    ]);
    return selfView(u, { rating: { avg: agg._avg.stars ? Math.round(agg._avg.stars * 10) / 10 : null, count: agg._count }, listings });
  }

  /* ===================== Email + parol ===================== */

  async register(dto: RegisterDto, meta: ReqMeta) {
    if (await this.prisma.user.findUnique({ where: { email: dto.email } })) throw AppError.conflict('EMAIL_TAKEN', 'Bu email bilan hisob mavjud');
    const referredById = await this.resolveReferrer(dto.referralCode);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name, email: dto.email, passwordHash: await bcrypt.hash(dto.password, BCRYPT_COST), role: dto.role,
        company: dto.company || null, referralCode: await this.uniqueReferralCode(), referredById,
      },
    });
    // Bonus telefon tasdiqlanganda beriladi (rewardReferral)
    return this.issue(user, meta);
  }

  async login(dto: LoginDto, meta: ReqMeta) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || user.deletedAt || !user.passwordHash) {
      await bcrypt.compare(dto.password, this.dummyHash); // vaqt bo'yicha farq qilmasligi uchun
      throw this.ghostLogin(dto.email);
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw AppError.unauthorized('AUTH_LOCKED', 'Hisob vaqtincha bloklangan', { retryAt: user.lockedUntil });
    }
    if (!(await bcrypt.compare(dto.password, user.passwordHash))) {
      // Atomar oshirish: parallel so'rovlar hisobni chetlab o'tolmaydi
      const { failedLogins } = await this.prisma.user.update({ where: { id: user.id }, data: { failedLogins: { increment: 1 } }, select: { failedLogins: true } });
      if (failedLogins >= MAX_FAILED) {
        const retryAt = new Date(Date.now() + LOCK_MIN * 60_000);
        await this.prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: retryAt } });
        this.log.warn(`Hisob vaqtincha bloklandi (ko'p noto'g'ri parol): ${user.id}, ip=${meta.ip}`);
        throw AppError.unauthorized('AUTH_LOCKED', 'Hisob vaqtincha bloklangan', { retryAt });
      }
      throw AppError.unauthorized('AUTH_INVALID', 'Email yoki parol noto\'g\'ri', { attemptsLeft: MAX_FAILED - failedLogins });
    }
    if (user.failedLogins || user.lockedUntil) {
      await this.prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
    }
    return this.issue(user, meta);
  }

  /* ===================== Telefon + kod (kirish) ===================== */

  /** Bitta raqamga kuniga yuboriladigan kodlar soni va qayta yuborish oralig'ini tekshirish */
  private async loginCodeLimits(phone: string) {
    const since = new Date(Date.now() - DAY_MS);
    const [last, today] = await Promise.all([
      this.prisma.loginCode.findFirst({ where: { phone }, orderBy: { createdAt: 'desc' } }),
      this.prisma.loginCode.count({ where: { phone, createdAt: { gte: since } } }),
    ]);
    if (today >= CODES_PER_DAY) throw AppError.tooMany('DAILY_LIMIT', 'Bugun bu raqamga juda ko\'p kod so\'raldi. Ertaga urinib ko\'ring');
    if (last && Date.now() - last.createdAt.getTime() < CODE_RESEND_SEC * 1000) {
      const retryIn = Math.ceil((CODE_RESEND_SEC * 1000 - (Date.now() - last.createdAt.getTime())) / 1000);
      throw AppError.badRequest('CODE_TOO_OFTEN', 'Kodni biroz keyin qayta so\'rang', { retryIn });
    }
  }

  /** 1-qadam: telefonga (Telegram orqali) kod yuborish */
  async phoneStart(dto: PhoneStartDto) {
    const phone = normalizePhone(dto.phone);
    if (!phone) throw AppError.badRequest('VALIDATION', 'Telefon raqami noto\'g\'ri');
    await this.loginCodeLimits(phone);

    const code = String(randomInt(100000, 1000000));
    await this.prisma.loginCode.create({ data: { phone, codeHash: sha256(`${phone}:${code}`), expiresAt: new Date(Date.now() + CODE_TTL_MIN * 60_000) } });
    const existing = await this.prisma.user.findUnique({ where: { phone } });
    const isNew = !existing || !!existing.deletedAt;
    const delivered = await this.telegram.sendLoginCode(phone, code);
    if (!delivered && this.devCodes) this.log.log(`📨 [TEST REJIM] ${phone} uchun kirish kodi: ${code}`);

    return {
      phone, isNew, delivered, resendIn: CODE_RESEND_SEC,
      // Bot ulangan, lekin raqam botga ulanmagan — foydalanuvchi avval botga kontakt yuborishi kerak
      botLink: !delivered && this.telegram.enabled ? this.telegram.startLink() : null,
      devCode: !delivered && this.devCodes ? code : undefined,
    };
  }

  /** 2-qadam: kodni tekshirish → kirish yoki ro'yxatdan o'tish */
  async phoneVerify(dto: PhoneVerifyDto, meta: ReqMeta) {
    const phone = normalizePhone(dto.phone);
    if (!phone) throw AppError.badRequest('VALIDATION', 'Telefon raqami noto\'g\'ri');
    const rec = await this.prisma.loginCode.findFirst({ where: { phone, consumedAt: null }, orderBy: { createdAt: 'desc' } });
    if (!rec || rec.attempts >= CODE_MAX_ATTEMPTS) throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri. Yangi kod so\'rang');
    if (rec.expiresAt < new Date()) throw AppError.badRequest('CODE_EXPIRED', 'Kod muddati tugagan');
    // Urinish solishtirishdan OLDIN band qilinadi — parallel so'rovlar chegarani aylanib o'tolmaydi
    const slot = await this.prisma.loginCode.updateMany({ where: { id: rec.id, attempts: { lt: CODE_MAX_ATTEMPTS } }, data: { attempts: { increment: 1 } } });
    if (!slot.count) throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri. Yangi kod so\'rang');
    if (!sameHash(rec.codeHash, sha256(`${phone}:${dto.code}`))) {
      throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri', { attemptsLeft: CODE_MAX_ATTEMPTS - rec.attempts - 1 });
    }

    let user = await this.prisma.user.findUnique({ where: { phone } });
    if (user?.deletedAt) {
      // O'chirilgan hisob raqami bo'shatiladi — yangi hisob ochiladi
      await this.prisma.user.update({ where: { id: user.id }, data: { phone: null } });
      user = null;
    }
    if (!user && (!dto.name || !dto.role)) {
      // Kod to'g'ri, lekin yangi foydalanuvchi uchun ism va rol kerak (kod hali ishlatilmaydi)
      await this.prisma.loginCode.update({ where: { id: rec.id }, data: { attempts: { decrement: 1 } } });
      throw AppError.badRequest('REGISTRATION_REQUIRED', 'Ism va faoliyat turini kiriting');
    }
    // Taklif kodi kod sarflanishidan oldin tekshiriladi — xato yozilsa, SMS kod kuyib ketmasin
    const referredById = user ? undefined : await this.resolveReferrer(dto.referralCode);
    // Kod faqat bir marta ishlatiladi (parallel so'rovlarda ham)
    const consumed = await this.prisma.loginCode.updateMany({ where: { id: rec.id, consumedAt: null }, data: { consumedAt: new Date() } });
    if (!consumed.count) throw AppError.badRequest('CODE_INVALID', 'Kod allaqachon ishlatilgan. Yangi kod so\'rang');
    const link = await this.prisma.telegramLink.findUnique({ where: { phone } });

    if (link) await this.telegram.releaseChat(link.chatId, phone);
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          name: dto.name!, phone, phoneVerified: true, role: dto.role!, company: dto.company || null,
          telegramChatId: link?.chatId ?? null, referralCode: await this.uniqueReferralCode(), referredById,
        },
      });
    } else if (!user.phoneVerified || (link && !user.telegramChatId)) {
      user = await this.prisma.user.update({ where: { id: user.id }, data: { phoneVerified: true, telegramChatId: user.telegramChatId ?? link?.chatId ?? null } });
    }
    await this.rewardReferral(user);
    return this.issue(user, meta);
  }

  async logout(sessionId: string) {
    const s = await this.prisma.session.findUnique({ where: { id: sessionId }, select: { userId: true } });
    await this.prisma.session.deleteMany({ where: { id: sessionId } });
    if (s) this.presence.kick(s.userId, { only: sessionId });
    return { ok: true };
  }

  /** Boshqa barcha qurilmalardan chiqish (joriy sessiya qoladi) */
  async logoutOthers(userId: string, sessionId: string) {
    const { count } = await this.prisma.session.deleteMany({ where: { userId, id: { not: sessionId } } });
    this.presence.kick(userId, { except: sessionId });
    return { ok: true, count };
  }

  /* ===================== Tasdiqlash kodlari (telefon ulash, parol tiklash) ===================== */

  private async createVerifyCode(userId: string, purpose: CodePurpose, target: string) {
    const since = new Date(Date.now() - DAY_MS);
    const [last, today] = await Promise.all([
      this.prisma.verifyCode.findFirst({ where: { userId, purpose }, orderBy: { createdAt: 'desc' } }),
      this.prisma.verifyCode.count({ where: { userId, purpose, createdAt: { gte: since } } }),
    ]);
    if (today >= CODES_PER_DAY) throw AppError.tooMany('DAILY_LIMIT', 'Bugun juda ko\'p kod so\'raldi. Ertaga urinib ko\'ring');
    if (last && Date.now() - last.createdAt.getTime() < CODE_RESEND_SEC * 1000) {
      const retryIn = Math.ceil((CODE_RESEND_SEC * 1000 - (Date.now() - last.createdAt.getTime())) / 1000);
      throw AppError.badRequest('CODE_TOO_OFTEN', 'Kodni biroz keyin qayta so\'rang', { retryIn });
    }
    const code = String(randomInt(100000, 1000000));
    await this.prisma.verifyCode.create({
      data: { userId, purpose, target, codeHash: sha256(`${purpose}:${target}:${code}`), expiresAt: new Date(Date.now() + VERIFY_TTL_MIN * 60_000) },
    });
    return code;
  }

  private async checkVerifyCode(userId: string, purpose: CodePurpose, target: string, code: string) {
    const rec = await this.prisma.verifyCode.findFirst({ where: { userId, purpose, consumedAt: null }, orderBy: { createdAt: 'desc' } });
    if (!rec || rec.attempts >= CODE_MAX_ATTEMPTS || rec.target !== target) throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri. Yangi kod so\'rang');
    if (rec.expiresAt < new Date()) throw AppError.badRequest('CODE_EXPIRED', 'Kod muddati tugagan');
    const slot = await this.prisma.verifyCode.updateMany({ where: { id: rec.id, attempts: { lt: CODE_MAX_ATTEMPTS } }, data: { attempts: { increment: 1 } } });
    if (!slot.count) throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri. Yangi kod so\'rang');
    if (!sameHash(rec.codeHash, sha256(`${purpose}:${target}:${code}`))) {
      throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri', { attemptsLeft: CODE_MAX_ATTEMPTS - rec.attempts - 1 });
    }
    const used = await this.prisma.verifyCode.updateMany({ where: { id: rec.id, consumedAt: null }, data: { consumedAt: new Date() } });
    if (!used.count) throw AppError.badRequest('CODE_INVALID', 'Kod allaqachon ishlatilgan');
  }

  /** Email bilan ro'yxatdan o'tgan foydalanuvchi telefonini ulaydi (Telegram orqali kod) */
  async linkPhoneStart(userId: string, rawPhone: string) {
    const phone = normalizePhone(rawPhone);
    if (!phone) throw AppError.badRequest('VALIDATION', 'Telefon raqami noto\'g\'ri');
    const owner = await this.prisma.user.findUnique({ where: { phone } });
    if (owner && owner.id !== userId && !owner.deletedAt) throw AppError.conflict('PHONE_TAKEN', 'Bu raqam boshqa hisobga bog\'langan');
    const code = await this.createVerifyCode(userId, 'LINK_PHONE', phone);
    const chatId = await this.telegram.chatIdForPhone(phone);
    const delivered = chatId ? await this.telegram.sendCode(chatId, 'Fast Logistika: telefonni tasdiqlash kodi', code) : false;
    if (!delivered && this.devCodes) this.log.log(`📨 [TEST REJIM] ${phone} — telefon ulash kodi: ${code}`);
    return {
      phone, delivered, resendIn: CODE_RESEND_SEC,
      botLink: !delivered && this.telegram.enabled ? this.telegram.startLink() : null,
      devCode: !delivered && this.devCodes ? code : undefined,
    };
  }

  async linkPhoneVerify(userId: string, rawPhone: string, code: string) {
    const phone = normalizePhone(rawPhone);
    if (!phone) throw AppError.badRequest('VALIDATION', 'Telefon raqami noto\'g\'ri');
    await this.checkVerifyCode(userId, 'LINK_PHONE', phone, code);
    const owner = await this.prisma.user.findUnique({ where: { phone } });
    if (owner && owner.id !== userId) {
      if (!owner.deletedAt) throw AppError.conflict('PHONE_TAKEN', 'Bu raqam boshqa hisobga bog\'langan');
      await this.prisma.user.update({ where: { id: owner.id }, data: { phone: null } });
    }
    const chatId = await this.telegram.chatIdForPhone(phone);
    if (chatId) await this.telegram.releaseChat(chatId, phone);
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { phone, phoneVerified: true, ...(chatId ? { telegramChatId: chatId } : {}) },
    });
    await this.rewardReferral(user);
    return this.me(userId);
  }

  /**
   * Parolni unutdim: kod Telegram (telefon ulangan bo'lsa) yoki email (SMTP sozlangan bo'lsa) orqali yuboriladi.
   * Javob har doim bir xil — email ro'yxatda bor-yo'qligini bilib bo'lmaydi.
   */
  async forgotPassword(email: string) {
    const generic = { ok: true, resendIn: CODE_RESEND_SEC };
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.deletedAt || user.isBlocked || !user.passwordHash) return generic;
    let code: string;
    try {
      code = await this.createVerifyCode(user.id, 'RESET_PASSWORD', email);
    } catch (e) {
      // "Juda tez-tez" / "kunlik chegara" xatosi faqat mavjud hisobda chiqadi — email borligini oshkor qilmaslik uchun yashiriladi
      if (e instanceof AppError) return generic;
      throw e;
    }
    let delivered = false;
    if (user.telegramChatId) delivered = await this.telegram.sendCode(user.telegramChatId, 'Fast Logistika: parolni tiklash kodi', code);
    if (!delivered && this.mail.enabled) {
      delivered = await this.mail.send(email, 'Fast Logistika — parolni tiklash kodi',
        `Parolni tiklash kodi: ${code}\n\nKod 10 daqiqa amal qiladi. Agar siz so'ramagan bo'lsangiz — bu xatni e'tiborsiz qoldiring.`);
    }
    if (!delivered && this.devCodes) {
      this.log.log(`📨 [TEST REJIM] ${email} — parol tiklash kodi: ${code}`);
      return { ...generic, devCode: code };
    }
    if (!delivered) this.log.warn(`Parol tiklash kodi yetkazilmadi (Telegram/email yo'q): ${user.id}`);
    return generic;
  }

  async resetPassword(email: string, code: string, password: string, meta: ReqMeta) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.deletedAt || !user.passwordHash) throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri');
    try {
      await this.checkVerifyCode(user.id, 'RESET_PASSWORD', email, code);
    } catch (e) {
      // Tafsilotlar (qolgan urinishlar, muddat) hisob borligini bildirib qo'yadi — javob bir xil bo'lsin
      if (e instanceof AppError) throw AppError.badRequest('CODE_INVALID', 'Kod noto\'g\'ri');
      throw e;
    }
    // Yangi parol — barcha eski sessiyalar yopiladi (kimdir hisobga kirgan bo'lsa ham chiqariladi)
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, BCRYPT_COST), failedLogins: 0, lockedUntil: null } }),
      this.prisma.session.deleteMany({ where: { userId: user.id } }),
    ]);
    this.presence.kick(user.id);
    const fresh = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    return this.issue(fresh, meta);
  }

  /** Parolni o'zgartirish (joriy parol bilan). Boshqa qurilmalardagi sessiyalar yopiladi */
  async changePassword(user: AuthUser, current: string | undefined, next: string) {
    const u = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    if (!u.passwordHash) throw AppError.badRequest('NO_PASSWORD', 'Bu hisobda parol yo\'q — telefon orqali kiriladi');
    if (!current || !(await bcrypt.compare(current, u.passwordHash))) throw AppError.badRequest('WRONG_PASSWORD', 'Joriy parol noto\'g\'ri');
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(next, BCRYPT_COST) } }),
      this.prisma.session.deleteMany({ where: { userId: u.id, id: { not: user.sessionId } } }),
    ]);
    this.presence.kick(u.id, { except: user.sessionId });
    return { ok: true };
  }

  /**
   * Hisobni o'chirish: shaxsiy ma'lumotlar o'chiriladi (anonimlashtiriladi), e'lonlar olib tashlanadi.
   * Boshqalar bilan yozishmalar ularda qoladi ("O'chirilgan foydalanuvchi" nomi bilan).
   */
  async deleteAccount(user: AuthUser, password?: string) {
    const u = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    if (u.role === 'ADMIN') throw AppError.forbidden('FORBIDDEN', 'Administrator hisobini o\'chirib bo\'lmaydi');
    if (u.passwordHash && (!password || !(await bcrypt.compare(password, u.passwordHash)))) {
      throw AppError.badRequest('WRONG_PASSWORD', 'Parol noto\'g\'ri');
    }
    await this.prisma.$transaction([
      this.prisma.listing.updateMany({ where: { ownerId: u.id }, data: { status: 'REMOVED', contactPhone: '', contactName: null, boostedUntil: null } }),
      this.prisma.avatar.deleteMany({ where: { userId: u.id } }),
      this.prisma.session.deleteMany({ where: { userId: u.id } }),
      this.prisma.verifyCode.deleteMany({ where: { userId: u.id } }),
      this.prisma.user.update({
        where: { id: u.id },
        data: {
          deletedAt: new Date(), name: DELETED_NAME, email: null, phone: null, phoneVerified: false, passwordHash: null,
          telegramChatId: null, company: null, avatarVersion: 0, boostDays: 0,
        },
      }),
    ]);
    this.presence.kick(u.id);
    if (u.phone) await this.prisma.telegramLink.deleteMany({ where: { phone: u.phone } });
    return { ok: true };
  }
}
