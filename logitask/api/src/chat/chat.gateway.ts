import { Logger } from '@nestjs/common';
import {
  ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { webOrigins } from '../config/env';
import { PresenceService } from './presence.service';

type SocketData = { userId?: string; lastTyping?: number };

/**
 * Jonli chat. Mijoz `auth: { token }` bilan ulanadi va o'z "u:<id>" xonasiga qo'shiladi.
 * Token tekshiriladi, shuning uchun CORS keng (cookie ishlatilmaydi).
 */
@WebSocketGateway({ namespace: '/ws', cors: { origin: webOrigins() }, maxHttpBufferSize: 10_000 })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly log = new Logger('Chat');

  constructor(private readonly auth: AuthService, private readonly presence: PresenceService, private readonly prisma: PrismaService) {}

  async handleConnection(client: Socket) {
    const token = (client.handshake.auth as { token?: string } | undefined)?.token;
    const user = token ? await this.auth.verifyToken(token) : null;
    if (!user) {
      client.disconnect(true);
      return;
    }
    (client.data as SocketData).userId = user.id;
    await client.join(`u:${user.id}`);
    if (client.connected) this.presence.add(user.id, user.sessionId, client); // tekshiruv paytida uzilib qolgan bo'lishi mumkin
  }

  handleDisconnect(client: Socket) {
    const id = (client.data as SocketData).userId;
    if (id) {
      this.presence.remove(id, client);
      void this.prisma.user.update({ where: { id }, data: { lastSeenAt: new Date() } }).catch(() => undefined);
    }
  }

  /** "Yozmoqda..." — faqat suhbatdoshga uzatiladi */
  @SubscribeMessage('typing')
  async typing(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId?: string }) {
    const data = client.data as SocketData;
    const me = data.userId;
    if (!me || typeof body?.conversationId !== 'string' || body.conversationId.length > 40) return;
    // Ko'pi bilan sekundiga bir marta (bazaga ortiqcha so'rov yubormaslik uchun)
    if (data.lastTyping && Date.now() - data.lastTyping < 1000) return;
    data.lastTyping = Date.now();
    const c = await this.prisma.conversation.findUnique({ where: { id: body.conversationId }, select: { starterId: true, ownerId: true } });
    if (!c || (c.starterId !== me && c.ownerId !== me)) return;
    const other = c.starterId === me ? c.ownerId : c.starterId;
    this.server.to(`u:${other}`).emit('typing', { conversationId: body.conversationId, userId: me });
  }

  emitTo(userId: string, event: string, payload: unknown) {
    this.server.to(`u:${userId}`).emit(event, payload);
  }
}
