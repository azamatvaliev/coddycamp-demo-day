import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Barcha xatolar mashina o'qiy oladigan `code` bilan qaytadi.
 * Frontend shu kod bo'yicha foydalanuvchi tilida xabar chiqaradi.
 */
export type ErrorCode =
  | 'VALIDATION' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'RATE_LIMIT' | 'INTERNAL'
  | 'AUTH_INVALID' | 'AUTH_LOCKED' | 'USER_BLOCKED' | 'EMAIL_TAKEN' | 'PHONE_TAKEN'
  | 'CODE_INVALID' | 'CODE_EXPIRED' | 'CODE_TOO_OFTEN' | 'REGISTRATION_REQUIRED' | 'NO_PASSWORD'
  | 'OWN_LISTING' | 'LISTING_INACTIVE' | 'NO_BOOST_DAYS'
  | 'RATING_NOT_ALLOWED' | 'ALREADY_RATED' | 'ALREADY_REPORTED' | 'BAD_REFERRAL'
  | 'PHONE_REQUIRED' | 'WRONG_PASSWORD' | 'DAILY_LIMIT' | 'CODE_NOT_SENT';

export class AppError extends HttpException {
  constructor(status: HttpStatus, public readonly code: ErrorCode, message: string, public readonly extra?: Record<string, unknown>) {
    super({ code, message, ...extra }, status);
  }

  static badRequest(code: ErrorCode, message: string, extra?: Record<string, unknown>) {
    return new AppError(HttpStatus.BAD_REQUEST, code, message, extra);
  }
  static unauthorized(code: ErrorCode = 'UNAUTHORIZED', message = 'Avtorizatsiya talab qilinadi', extra?: Record<string, unknown>) {
    return new AppError(HttpStatus.UNAUTHORIZED, code, message, extra);
  }
  static forbidden(code: ErrorCode = 'FORBIDDEN', message = 'Ruxsat yo\'q', extra?: Record<string, unknown>) {
    return new AppError(HttpStatus.FORBIDDEN, code, message, extra);
  }
  static notFound(message = 'Topilmadi') {
    return new AppError(HttpStatus.NOT_FOUND, 'NOT_FOUND', message);
  }
  static tooMany(code: ErrorCode, message: string, extra?: Record<string, unknown>) {
    return new AppError(HttpStatus.TOO_MANY_REQUESTS, code, message, extra);
  }
  static conflict(code: ErrorCode, message: string) {
    return new AppError(HttpStatus.CONFLICT, code, message);
  }
}
