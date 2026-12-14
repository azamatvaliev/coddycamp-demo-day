import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Length, Matches, MaxLength, ValidateIf } from 'class-validator';
import type { Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { ChangePasswordDto, DeleteAccountDto, LinkPhoneVerifyDto, PhoneStartDto, PUBLIC_ROLES } from '../auth/dto';
import type { PublicRole } from '../auth/dto';
import { publicView } from '../auth/user-view';
import { AppError } from '../common/app-error';
import { CurrentUser, Public } from '../common/decorators';
import type { AuthUser } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
const IfSent = () => ValidateIf((_, v) => v !== undefined); // null — xato
const AVATAR_MAX_BYTES = 300 * 1024;

class UpdateMeDto {
  @IfSent() @trim() @IsString() @Length(2, 60, { message: 'Ism 2–60 belgi' }) name?: string;
  @IsOptional() @trim() @IsString() @MaxLength(80) company?: string;
  @IfSent() @IsIn(PUBLIC_ROLES, { message: 'Rol noto\'g\'ri' }) role?: PublicRole;
  @IfSent() @IsIn(['UZ', 'UZC', 'RU']) lang?: 'UZ' | 'UZC' | 'RU';
}

class AvatarDto {
  @IsString() @MaxLength(420_000, { message: 'Rasm hajmi juda katta' })
  @Matches(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, { message: 'Rasm formati noto\'g\'ri (PNG, JPG yoki WEBP)' })
  dataUrl!: string;
}

/** Fayl mazmuni haqiqatan rasmmi — birinchi baytlar (imzo) bo'yicha tekshirish */
function sniffImage(buf: Buffer): string | null {
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService, private readonly auth: AuthService) {}

  @Patch('me')
  async updateMe(@Body() dto: UpdateMeDto, @CurrentUser() user: AuthUser) {
    if (user.role === 'ADMIN' && dto.role) throw AppError.forbidden();
    await this.prisma.user.update({
      where: { id: user.id },
      data: { name: dto.name, company: dto.company === '' ? null : dto.company, role: dto.role, lang: dto.lang },
    });
    return this.auth.me(user.id);
  }

  /** Avatar yuklash: data URL → tekshirilgan baytlar alohida jadvalga */
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Put('me/avatar')
  async setAvatar(@Body() dto: AvatarDto, @CurrentUser() user: AuthUser) {
    const buf = Buffer.from(dto.dataUrl.slice(dto.dataUrl.indexOf(',') + 1), 'base64');
    if (buf.length > AVATAR_MAX_BYTES) throw AppError.badRequest('VALIDATION', 'Rasm 300 KB dan oshmasin');
    const mime = sniffImage(buf);
    if (!mime) throw AppError.badRequest('VALIDATION', 'Fayl rasm emas');
    await this.prisma.$transaction([
      this.prisma.avatar.upsert({ where: { userId: user.id }, create: { userId: user.id, mime, data: buf }, update: { mime, data: buf } }),
      this.prisma.user.update({ where: { id: user.id }, data: { avatarVersion: { increment: 1 } } }),
    ]);
    return this.auth.me(user.id);
  }

  @Delete('me/avatar')
  async removeAvatar(@CurrentUser() user: AuthUser) {
    await this.prisma.$transaction([
      this.prisma.avatar.deleteMany({ where: { userId: user.id } }),
      this.prisma.user.update({ where: { id: user.id }, data: { avatarVersion: 0 } }),
    ]);
    return this.auth.me(user.id);
  }

  /** Avatar rasmi (ochiq). Manzilda versiya bor — uzoq keshlash xavfsiz */
  @Public() @Get(':id/avatar')
  async avatar(@Param('id') id: string, @Res() res: Response) {
    const a = await this.prisma.avatar.findUnique({ where: { userId: id } });
    if (!a) throw AppError.notFound();
    res.set({
      'Content-Type': a.mime, 'Cache-Control': 'public, max-age=31536000, immutable',
      'Cross-Origin-Resource-Policy': 'cross-origin', 'Content-Security-Policy': 'default-src \'none\'',
    });
    res.send(Buffer.from(a.data));
  }

  /** Email foydalanuvchisi telefonini ulaydi */
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) @HttpCode(200)
  @Post('me/phone/start')
  phoneStart(@Body() dto: PhoneStartDto, @CurrentUser() user: AuthUser) {
    return this.auth.linkPhoneStart(user.id, dto.phone);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } }) @HttpCode(200)
  @Post('me/phone/verify')
  phoneVerify(@Body() dto: LinkPhoneVerifyDto, @CurrentUser() user: AuthUser) {
    return this.auth.linkPhoneVerify(user.id, dto.phone, dto.code);
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } }) @HttpCode(200)
  @Post('me/password')
  changePassword(@Body() dto: ChangePasswordDto, @CurrentUser() user: AuthUser) {
    return this.auth.changePassword(user, dto.current, dto.password);
  }

  @Throttle({ default: { limit: 3, ttl: 60_000 } }) @HttpCode(200)
  @Post('me/delete')
  deleteAccount(@Body() dto: DeleteAccountDto, @CurrentUser() user: AuthUser) {
    return this.auth.deleteAccount(user, dto.password);
  }

  @Get('me/referrals')
  async referrals(@CurrentUser() user: AuthUser) {
    const u = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { referralCode: true, boostDays: true, _count: { select: { referrals: true } } } });
    return { code: u.referralCode, invited: u._count.referrals, boostDays: u.boostDays };
  }

  /** Ochiq profil: reyting, sharhlar, faol e'lonlar soni */
  @Public() @Get(':id')
  async profile(@Param('id') id: string) {
    const u = await this.prisma.user.findUnique({ where: { id } });
    if (!u || u.isBlocked || u.deletedAt || u.role === 'ADMIN') throw AppError.notFound('Foydalanuvchi topilmadi');
    const [agg, reviews, active, deals] = await Promise.all([
      this.prisma.rating.aggregate({ where: { toId: id }, _avg: { stars: true }, _count: true }),
      this.prisma.rating.findMany({ where: { toId: id }, orderBy: { createdAt: 'desc' }, take: 10, include: { from: true } }),
      this.prisma.listing.count({ where: { ownerId: id, status: 'ACTIVE', expiresAt: { gt: new Date() } } }),
      this.prisma.conversation.count({ where: { OR: [{ ownerId: id }, { starterId: id }] } }),
    ]);
    const dist = await this.prisma.rating.groupBy({ by: ['stars'], where: { toId: id }, _count: { _all: true } });
    return {
      ...publicView(u),
      rating: { avg: agg._avg.stars ? Math.round(agg._avg.stars * 10) / 10 : null, count: agg._count, dist: Object.fromEntries(dist.map((d) => [d.stars, d._count._all])) },
      activeListings: active, conversations: deals,
      reviews: reviews.map((r) => ({ id: r.id, stars: r.stars, comment: r.comment, createdAt: r.createdAt, from: publicView(r.from) })),
    };
  }
}
