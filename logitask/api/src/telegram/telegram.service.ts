import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Bot, Keyboard } from 'grammy';
import { normalizePhone } from '../common/util';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Telegram bot: kirish kodlari va bildirishnomalar.
 * TELEGRAM_BOT_TOKEN bo'lmasa — o'chiq (test rejimi), hech narsa yuborilmaydi.
 */
@Injectable()
export class TelegramService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger('Telegram');
  private bot: Bot | null = null;

  constructor(private readonly config: ConfigService, private readonly prisma: PrismaService) {}

  get enabled() {
    return !!this.bot;
  }

  startLink() {
    const u = this.config.get<string>('TELEGRAM_BOT_USERNAME');
    return u ? `https://t.me/${u.replace(/^@/, '')}?start=login` : null;
  }

  onModuleInit() {
    const token = this.config.get<string>('TELEGRAM_BOT_TOKEN');
    if (!token) {
      this.log.warn('TELEGRAM_BOT_TOKEN yo\'q — test rejimi (kodlar konsolga chiqadi)');
      return;
    }
    const bot = new Bot(token);
    const askContact = new Keyboard().requestContact('📱 Raqamni yuborish').resized().oneTime();

    bot.command('start', (ctx) =>
      ctx.reply('Assalomu alaykum! Fast Logistika kirish kodlarini olish uchun telefon raqamingizni yuboring 👇', { reply_markup: askContact }),
    );
    bot.on('message:contact', async (ctx) => {
      const c = ctx.message.contact;
      // Faqat o'z raqamini yuborishga ruxsat
      if (c.user_id !== ctx.from.id) return ctx.reply('Iltimos, o\'zingizning raqamingizni yuboring.');
      const phone = normalizePhone(c.phone_number);
      if (!phone) return ctx.reply('Raqam noto\'g\'ri.');
      const chatId = String(ctx.chat.id);
      await this.releaseChat(chatId, phone);
      await this.prisma.telegramLink.upsert({ where: { phone }, create: { phone, chatId }, update: { chatId } });
      await this.prisma.user.updateMany({ where: { phone }, data: { telegramChatId: chatId } });
      return ctx.reply('✅ Raqamingiz ulandi. Endi saytga qaytib, "Kod olish" tugmasini bosing.', { reply_markup: { remove_keyboard: true } });
    });
    bot.catch((e) => this.log.error(e.message));
    bot.start({ drop_pending_updates: true }).catch((e: Error) => this.log.error(`Bot ishga tushmadi: ${e.message}`));
    this.bot = bot;
    this.log.log('Telegram bot ishga tushdi');
  }

  async onModuleDestroy() {
    await this.bot?.stop();
  }

  /** Kirish kodini yuborish. Yuborilgan bo'lsa true */
  async sendLoginCode(phone: string, code: string): Promise<boolean> {
    if (!this.bot) return false;
    const link = await this.prisma.telegramLink.findUnique({ where: { phone } });
    if (!link) return false;
    try {
      await this.bot.api.sendMessage(link.chatId, `🔐 Fast Logistika kirish kodi: <b>${code}</b>\n\nKod 5 daqiqa amal qiladi. Uni hech kimga bermang — Fast Logistika xodimlari kodni hech qachon so'ramaydi.`, { parse_mode: 'HTML' });
      return true;
    } catch (e) {
      this.log.error(`Kod yuborilmadi: ${(e as Error).message}`);
      return false;
    }
  }

  /**
   * Bitta Telegram chat — bitta raqam. Odam raqamini almashtirsa, eski bog'lanish avval uziladi
   * (aks holda "unique" cheklovi tufayli bot jim qolardi va yangi raqam ulanmasdi).
   */
  async releaseChat(chatId: string, phone: string) {
    await this.prisma.$transaction([
      this.prisma.telegramLink.deleteMany({ where: { chatId, phone: { not: phone } } }),
      this.prisma.user.updateMany({ where: { telegramChatId: chatId, OR: [{ phone: null }, { phone: { not: phone } }] }, data: { telegramChatId: null } }),
    ]);
  }

  /** Telefon raqamiga ulangan Telegram chatini topish */
  async chatIdForPhone(phone: string): Promise<string | null> {
    if (!this.bot) return null;
    return (await this.prisma.telegramLink.findUnique({ where: { phone } }))?.chatId ?? null;
  }

  /** Istalgan tasdiqlash kodini chatga yuborish. Yuborilgan bo'lsa true */
  async sendCode(chatId: string, title: string, code: string): Promise<boolean> {
    if (!this.bot) return false;
    try {
      await this.bot.api.sendMessage(chatId, `🔐 ${title}: <b>${code}</b>\n\nKod 10 daqiqa amal qiladi. Uni hech kimga bermang — Fast Logistika xodimlari kodni hech qachon so'ramaydi.`, { parse_mode: 'HTML' });
      return true;
    } catch (e) {
      this.log.error(`Kod yuborilmadi: ${(e as Error).message}`);
      return false;
    }
  }

  /** Foydalanuvchiga bildirishnoma (bot ulangan bo'lsa). Matn HTML — foydalanuvchi matni oldindan escapeHtml qilinishi shart */
  async notify(userId: string, text: string) {
    if (!this.bot) return;
    const u = await this.prisma.user.findUnique({ where: { id: userId }, select: { telegramChatId: true } });
    if (!u?.telegramChatId) return;
    await this.bot.api.sendMessage(u.telegramChatId, text, { parse_mode: 'HTML' }).catch((e: Error) => this.log.warn(e.message));
  }
}
