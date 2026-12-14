import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/decorators';
import { ChatService } from './chat.service';
import { SendMessageDto, StartConversationDto } from './dto';

@Controller('conversations')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.chat.list(user.id);
  }

  @Get('unread')
  unread(@CurrentUser() user: AuthUser) {
    return this.chat.unreadTotal(user.id);
  }

  @Post()
  start(@Body() dto: StartConversationDto, @CurrentUser() user: AuthUser) {
    return this.chat.start(user.id, dto.listingId);
  }

  @Get(':id')
  get(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.chat.get(user.id, id);
  }

  @Get(':id/messages')
  messages(@Param('id') id: string, @CurrentUser() user: AuthUser, @Query('before') before?: string) {
    return this.chat.messages(user.id, id, before);
  }

  @Throttle({ default: { limit: 40, ttl: 60_000 } })
  @Post(':id/messages')
  send(@Param('id') id: string, @Body() dto: SendMessageDto, @CurrentUser() user: AuthUser) {
    return this.chat.send(user.id, id, dto.body);
  }

  @Post(':id/read') @HttpCode(200)
  read(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.chat.markRead(user.id, id);
  }
}
