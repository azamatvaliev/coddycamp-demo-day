import { Body, Controller, Post } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { AppError } from '../common/app-error';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';

class RateDto {
  @IsString() @Length(5, 40) conversationId!: string;
  @IsInt() @Min(1, { message: 'Baho 1–5' }) @Max(5, { message: 'Baho 1–5' }) stars!: number;
  @IsOptional() @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)) @IsString() @MaxLength(500) comment?: string;
}

@Controller('ratings')
export class RatingsController {
  constructor(private readonly prisma: PrismaService) {}

  /** Faqat suhbatdoshlar, ikkalasi ham xabar yozgan bo'lsa, suhbat bo'yicha bir marta */
  @Post()
  async rate(@Body() dto: RateDto, @CurrentUser() user: AuthUser) {
    const c = await this.prisma.conversation.findUnique({ where: { id: dto.conversationId } });
    if (!c || (c.starterId !== user.id && c.ownerId !== user.id)) throw AppError.notFound('Suhbat topilmadi');
    const senders = new Set((await this.prisma.message.groupBy({ by: ['senderId'], where: { conversationId: c.id } })).map((s) => s.senderId));
    if (!senders.has(c.starterId) || !senders.has(c.ownerId)) {
      throw AppError.badRequest('RATING_NOT_ALLOWED', 'Baho qo\'yish uchun ikkala tomon ham chatda yozishgan bo\'lishi kerak');
    }
    const exists = await this.prisma.rating.findUnique({ where: { fromId_conversationId: { fromId: user.id, conversationId: c.id } } });
    if (exists) throw AppError.conflict('ALREADY_RATED', 'Siz allaqachon baho qo\'ygansiz');
    const toId = c.starterId === user.id ? c.ownerId : c.starterId;
    const r = await this.prisma.rating.create({ data: { fromId: user.id, toId, conversationId: c.id, stars: dto.stars, comment: dto.comment || null } });
    return { id: r.id, stars: r.stars };
  }
}
