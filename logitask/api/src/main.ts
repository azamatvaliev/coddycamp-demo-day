import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import compression from 'compression';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/http-exception.filter';
import { isProd, webOrigins } from './config/env';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: true, logger: isProd() ? ['log', 'warn', 'error'] : undefined });
  app.set('trust proxy', 1); // Render kabi proxy ortida haqiqiy IP (so'rovlar chegarasi to'g'ri ishlashi uchun)
  app.disable('x-powered-by');
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // avatar rasmlari boshqa domendagi saytda ko'rinishi uchun
    contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } }, // API faqat JSON beradi
    hsts: isProd() ? { maxAge: 31536000, includeSubDomains: true } : false,
  }));
  app.use(compression());
  app.useBodyParser('json', {
    limit: '600kb',
    // PostgreSQL matnda nol baytni qabul qilmaydi — oldindan olib tashlanadi
    reviver: (_key: string, v: unknown) => (typeof v === 'string' ? v.replaceAll('\0', '') : v),
  }); // avatar (data URL) uchun; qolgan so'rovlar kichik
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: webOrigins(), methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language'], maxAge: 600,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();

  // Production'da sekin yoki xatoli so'rovlarni qayd etish (shaxsiy ma'lumotlarsiz)
  if (isProd()) {
    const http = new Logger('HTTP');
    app.use((req: Request, res: Response, next: NextFunction) => {
      const t = Date.now();
      res.on('finish', () => {
        const ms = Date.now() - t;
        if (res.statusCode >= 500 || ms > 2000) http.warn(`${req.method} ${req.path} ${res.statusCode} ${ms}ms`);
      });
      next();
    });
  }

  const port = Number(process.env.PORT ?? 4000);
  // "::" — IPv6 va IPv4 ikkalasida tinglash (Safari localhost ni avval ::1 orqali ochadi).
  // IPv6 o'chiq serverlarda — 0.0.0.0 ga qaytadi
  try {
    await app.listen(port, '::');
  } catch {
    await app.listen(port, '0.0.0.0');
  }
  new Logger('App').log(`🚀 API: http://localhost:${port}/api (${isProd() ? 'production' : 'development'})`);
}
void bootstrap();
