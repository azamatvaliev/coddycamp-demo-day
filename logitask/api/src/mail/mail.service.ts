import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';

/**
 * Email yuborish (ixtiyoriy). SMTP_HOST berilmasa — o'chiq.
 * Masalan: Gmail (App password), Yandex, Mailgun, Brevo SMTP.
 */
@Injectable()
export class MailService {
  private readonly log = new Logger('Mail');
  private readonly tx: Transporter | null;

  constructor(private readonly config: ConfigService) {
    const host = config.get<string>('SMTP_HOST');
    this.tx = host
      ? createTransport({
        host, port: Number(config.get('SMTP_PORT') ?? 587), secure: config.get('SMTP_SECURE') === 'true',
        auth: config.get('SMTP_USER') ? { user: config.get<string>('SMTP_USER'), pass: config.get<string>('SMTP_PASS') } : undefined,
      })
      : null;
  }

  get enabled() {
    return !!this.tx;
  }

  async send(to: string, subject: string, text: string): Promise<boolean> {
    if (!this.tx) return false;
    try {
      await this.tx.sendMail({ from: this.config.get<string>('MAIL_FROM'), to, subject, text });
      return true;
    } catch (e) {
      this.log.error(`Email yuborilmadi: ${(e as Error).message}`);
      return false;
    }
  }
}
