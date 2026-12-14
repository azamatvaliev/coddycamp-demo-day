import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';

/** Yagona xato formati: { statusCode, code, message, errors? } */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly log = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const req = host.switchToHttp().getRequest<Request>();
    const where = `${req.method} ${req.path}`; // so'rov parametrlarisiz — shaxsiy ma'lumot jurnalga tushmasin
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: Record<string, unknown> = { code: 'INTERNAL', message: 'Server xatosi' };

    if (exception instanceof ThrottlerException) {
      status = HttpStatus.TOO_MANY_REQUESTS;
      body = { code: 'RATE_LIMIT', message: 'Juda ko\'p so\'rov. Birozdan so\'ng urinib ko\'ring' };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const r = exception.getResponse();
      if (typeof r === 'object' && r !== null && 'code' in r) {
        body = r as Record<string, unknown>;
      } else if (status === HttpStatus.BAD_REQUEST && typeof r === 'object' && r !== null && Array.isArray((r as { message?: unknown }).message)) {
        // class-validator xatolari
        const errors = (r as { message: string[] }).message;
        body = { code: 'VALIDATION', message: errors[0] ?? 'Ma\'lumot noto\'g\'ri', errors };
      } else {
        const map: Record<number, string> = { 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT_FOUND' };
        body = { code: map[status] ?? 'INTERNAL', message: exception.message };
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        body = { code: 'NOT_FOUND', message: 'Topilmadi' };
      } else if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        body = { code: 'VALIDATION', message: 'Bunday yozuv allaqachon mavjud' };
      } else {
        this.log.error(`${where} ${exception.code}: ${exception.message}`);
      }
    } else {
      this.log.error(`${where} ${exception instanceof Error ? exception.stack : String(exception)}`);
    }

    res.status(status).json({ statusCode: status, ...body });
  }
}
