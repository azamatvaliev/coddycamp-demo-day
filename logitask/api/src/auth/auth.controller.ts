import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { CurrentUser, Public } from '../common/decorators';
import type { AuthUser } from '../common/decorators';
import { AuthService, ReqMeta } from './auth.service';
import { ForgotPasswordDto, LoginDto, PhoneStartDto, PhoneVerifyDto, RegisterDto, ResetPasswordDto } from './dto';

const meta = (req: Request): ReqMeta => ({ ip: req.ip, userAgent: req.headers['user-agent'] });

/** Kirish marshrutlari IP bo'yicha qattiq cheklangan (parol/kod terish hujumlariga qarshi) */
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public() @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  register(@Body() dto: RegisterDto, @Req() req: Request) {
    return this.auth.register(dto, meta(req));
  }

  @Public() @Throttle({ default: { limit: 10, ttl: 60_000 } }) @HttpCode(200)
  @Post('login')
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.auth.login(dto, meta(req));
  }

  @Public() @Throttle({ default: { limit: 5, ttl: 60_000 } }) @HttpCode(200)
  @Post('phone/start')
  phoneStart(@Body() dto: PhoneStartDto) {
    return this.auth.phoneStart(dto);
  }

  @Public() @Throttle({ default: { limit: 10, ttl: 60_000 } }) @HttpCode(200)
  @Post('phone/verify')
  phoneVerify(@Body() dto: PhoneVerifyDto, @Req() req: Request) {
    return this.auth.phoneVerify(dto, meta(req));
  }

  @Public() @Throttle({ default: { limit: 3, ttl: 60_000 } }) @HttpCode(200)
  @Post('password/forgot')
  forgot(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto.email);
  }

  @Public() @Throttle({ default: { limit: 10, ttl: 60_000 } }) @HttpCode(200)
  @Post('password/reset')
  reset(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    return this.auth.resetPassword(dto.email, dto.code, dto.password, meta(req));
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  @Post('logout') @HttpCode(200)
  logout(@CurrentUser() user: AuthUser) {
    return this.auth.logout(user.sessionId);
  }

  @Post('logout-others') @HttpCode(200)
  logoutOthers(@CurrentUser() user: AuthUser) {
    return this.auth.logoutOthers(user.id, user.sessionId);
  }
}
