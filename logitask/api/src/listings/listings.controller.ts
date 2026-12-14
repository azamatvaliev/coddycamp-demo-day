import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { CurrentUser, Public } from '../common/decorators';
import type { AuthUser } from '../common/decorators';
import { ComplaintDto, CreateListingDto, ListQueryDto, UpdateListingDto } from './dto';
import { ListingsService } from './listings.service';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Public() @Get()
  list(@Query() q: ListQueryDto, @CurrentUser() user: AuthUser | null) {
    return this.listings.list(q, user?.id ?? null);
  }

  @Public() @Get('stats')
  stats() {
    return this.listings.stats();
  }

  @Public() @Get('popular-routes')
  popular() {
    return this.listings.popularRoutes();
  }

  @Get('mine')
  mine(@CurrentUser() user: AuthUser, @Query('tab') tab = 'active') {
    const t = (['active', 'expired', 'closed'] as const).find((x) => x === tab) ?? 'active';
    return this.listings.mine(user.id, t);
  }

  @Public() @Get(':id')
  get(@Param('id') id: string, @CurrentUser() user: AuthUser | null, @Req() req: Request) {
    return this.listings.get(id, user?.id ?? null, req.ip ?? '');
  }

  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post()
  create(@Body() dto: CreateListingDto, @CurrentUser() user: AuthUser) {
    return this.listings.create(dto, user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateListingDto, @CurrentUser() user: AuthUser) {
    return this.listings.update(id, dto, user.id);
  }

  @Post(':id/close') @HttpCode(200)
  close(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.listings.setStatus(id, user.id, 'close');
  }

  @Post(':id/reopen') @HttpCode(200)
  reopen(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.listings.setStatus(id, user.id, 'reopen');
  }

  @Post(':id/boost') @HttpCode(200)
  boost(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.listings.boost(id, user.id);
  }

  @Public() @Throttle({ default: { limit: 30, ttl: 60_000 } }) @Post(':id/share') @HttpCode(200)
  share(@Param('id') id: string) {
    return this.listings.share(id);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } }) @Post(':id/complaints')
  complain(@Param('id') id: string, @Body() dto: ComplaintDto, @CurrentUser() user: AuthUser) {
    return this.listings.complain(id, user.id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.listings.remove(id, user.id);
  }
}
