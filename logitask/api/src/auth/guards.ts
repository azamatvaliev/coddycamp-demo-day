import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '@prisma/client';
import type { Request } from 'express';
import { AppError } from '../common/app-error';
import { AuthUser, IS_PUBLIC, ROLES } from '../common/decorators';
import { AuthService } from './auth.service';

/** Global: tokenni tekshiradi. @Public() marshrutlarda token ixtiyoriy */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly auth: AuthService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme === 'Bearer' && token) {
      const user = await this.auth.verifyToken(token);
      if (user) req.user = user;
      else if (!isPublic) throw AppError.unauthorized('UNAUTHORIZED', 'Sessiya tugagan, qayta kiring');
    }
    if (!isPublic && !req.user) throw AppError.unauthorized();
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES, [ctx.getHandler(), ctx.getClass()]);
    if (!roles?.length) return true;
    const user = ctx.switchToHttp().getRequest<{ user?: AuthUser }>().user;
    if (!user || !roles.includes(user.role)) throw AppError.forbidden();
    return true;
  }
}
