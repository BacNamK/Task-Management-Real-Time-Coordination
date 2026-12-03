import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Namespace, Socket } from 'socket.io';
import { Inject, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Redis } from 'ioredis';
import { WsAuthGuard } from '../../../auth/ws.auth.guard.js';
import { prisma } from '../../../lib/prisma.Client.js';
import { REDIS_CLIENT } from '../../../redis/redis.constants.js';

type CursorPosition = { x: number; y: number };
type DrawPoint = { x: number; y: number };
type DrawItem = {
  id: string;
  type: 'pen' | 'rect';
  color: string;
  width: number;
  points?: DrawPoint[];
  x?: number;
  y?: number;
  w?: number;
  h?: number;
};
const MAX_DRAW_ITEMS = 500;
const TASK_DRAWING_CHANNEL = 'task:drawing:events';
const CLEAR_ACTIVE_SOCKETS_IF_EMPTY = `
  if redis.call('SCARD', KEYS[1]) == 0 then
    redis.call('DEL', KEYS[1])
    return 1
  end
  return 0
`;
const APPEND_DRAWING = `
  redis.call('RPUSH', KEYS[1], ARGV[1])
  redis.call('LTRIM', KEYS[1], -ARGV[2], -1)
  return 1
`;

@WebSocketGateway({
  namespace: '/connect2',
  cors: { origin: ['http://localhost:3000'], methods: ['GET', 'POST'] },
})
export class ConTwoGateway implements OnGatewayDisconnect, OnModuleInit, OnModuleDestroy {
  private drawingSubscriber!: Redis;

  constructor(
    private readonly wsAuthGuard: WsAuthGuard,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  @WebSocketServer()
  server!: Namespace;

  afterInit(server: Namespace) {
    server.use((client, next) => this.wsAuthGuard.use(client, next));
  }

  async onModuleInit() {
    this.drawingSubscriber = this.redis.duplicate();
    await this.drawingSubscriber.subscribe(TASK_DRAWING_CHANNEL);
    this.drawingSubscriber.on('message', (channel, message) => {
      if (channel !== TASK_DRAWING_CHANNEL) return;
      try {
        const event = JSON.parse(message) as {
          taskId?: unknown;
          type?: unknown;
          item?: DrawItem;
          id?: unknown;
        };
        if (typeof event.taskId !== 'string' || !/^\d+$/.test(event.taskId)) return;
        const room = `task:${event.taskId}`;
        if (event.type === 'add' && event.item) {
          this.server?.to(room).emit('task:drawing:add', event.item);
        } else if (event.type === 'preview' && event.item) {
          this.server?.to(room).emit('task:drawing:preview', event.item);
        } else if (event.type === 'preview-clear' && typeof event.id === 'string') {
          this.server?.to(room).emit('task:drawing:preview:clear', { id: event.id });
        } else if (event.type === 'clear') {
          this.server?.to(room).emit('task:drawing:clear');
        }
      } catch (error) {
        console.error('Invalid task drawing pub/sub message:', error);
      }
    });
  }

  async onModuleDestroy() {
    if (this.drawingSubscriber) await this.drawingSubscriber.quit();
  }

  @SubscribeMessage('task:join')
  async joinTask(@ConnectedSocket() client: Socket, @MessageBody() taskId: string) {
    if (typeof taskId !== 'string' || !/^\d+$/.test(taskId)) return;
    const userId = client.data.user?.userId;
    if (typeof userId !== 'string' || !/^\d+$/.test(userId)) return;

    const task = await prisma.task.findFirst({
      where: {
        id: BigInt(taskId),
        isDelete: false,
        board: { project: { members: { some: { userId: BigInt(userId) } } } },
      },
      select: { id: true },
    });
    if (!task) {
      client.emit('task:error', { message: 'TASK_ACCESS_DENIED' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: BigInt(userId) }, select: { name: true } });
    if (!user) return;

    const room = `task:${taskId}`;
    const previousRoom = client.data.taskCursorRoom as string | undefined;
    if (previousRoom && previousRoom !== room) await this.leaveRoom(client, previousRoom);
    client.data.taskCursorRoom = room;
    client.data.taskCursorUser = { userId, name: user.name };
    await client.join(room);
    await this.redis.sadd(this.activeSocketsKey(taskId), client.id);

    const drawing = await this.redis.lrange(this.drawingKey(taskId), 0, -1);
    client.emit('task:drawing:snapshot', drawing.map((item) => JSON.parse(item)));

    const sockets = await this.server.in(room).fetchSockets();
    client.emit(
      'task:cursor:snapshot',
      sockets
        .filter((socket) => socket.id !== client.id && socket.data.taskCursorPosition)
        .map((socket) => ({ ...socket.data.taskCursorUser, ...socket.data.taskCursorPosition })),
    );
    client.emit('task:joined');
  }

  @SubscribeMessage('task:leave')
  async leaveTask(@ConnectedSocket() client: Socket) {
    const room = client.data.taskCursorRoom as string | undefined;
    if (room) await this.leaveRoom(client, room);
  }

  @SubscribeMessage('task:cursor:move')
  moveCursor(@ConnectedSocket() client: Socket, @MessageBody() position: CursorPosition) {
    const room = client.data.taskCursorRoom as string | undefined;
    const user = client.data.taskCursorUser as { userId: string; name: string } | undefined;
    if (
      !room || !user || !Number.isFinite(position?.x) || !Number.isFinite(position?.y) ||
      position.x < 0 || position.x > 1 || position.y < 0 || position.y > 1
    ) return;

    client.data.taskCursorPosition = { x: position.x, y: position.y };
    client.to(room).emit('task:cursor:update', { ...user, ...position });
  }

  @SubscribeMessage('task:drawing:add')
  async addDrawing(
    @ConnectedSocket() client: Socket,
    @MessageBody() item: DrawItem,
  ) {
    const taskId = this.getTaskId(client.data.taskCursorRoom);
    const user = client.data.taskCursorUser as { userId: string; name: string } | undefined;
    if (!taskId || !user || !this.isValidDrawItem(item)) return;

    const savedItem = { ...item, userId: user.userId };
    await this.redis.eval(
      APPEND_DRAWING,
      1,
      this.drawingKey(taskId),
      JSON.stringify(savedItem),
      MAX_DRAW_ITEMS,
    );
    await this.redis.publish(
      TASK_DRAWING_CHANNEL,
      JSON.stringify({ taskId, type: 'add', item: savedItem }),
    );
  }

  @SubscribeMessage('task:drawing:preview')
  async previewDrawing(
    @ConnectedSocket() client: Socket,
    @MessageBody() item: DrawItem,
  ) {
    const taskId = this.getTaskId(client.data.taskCursorRoom);
    const user = client.data.taskCursorUser as { userId: string; name: string } | undefined;
    if (!taskId || !user || !this.isValidDrawItem(item)) return;
    const preview = { ...item, userId: user.userId };
    await this.redis.publish(
      TASK_DRAWING_CHANNEL,
      JSON.stringify({ taskId, type: 'preview', item: preview }),
    );
  }

  @SubscribeMessage('task:drawing:preview:clear')
  async clearDrawingPreview(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { id?: unknown },
  ) {
    const taskId = this.getTaskId(client.data.taskCursorRoom);
    if (!taskId || typeof payload?.id !== 'string') return;
    await this.redis.publish(
      TASK_DRAWING_CHANNEL,
      JSON.stringify({ taskId, type: 'preview-clear', id: payload.id }),
    );
  }

  @SubscribeMessage('task:drawing:clear')
  async clearDrawing(@ConnectedSocket() client: Socket) {
    const taskId = this.getTaskId(client.data.taskCursorRoom);
    if (!taskId) return;
    await this.redis.del(this.drawingKey(taskId));
    await this.redis.publish(
      TASK_DRAWING_CHANNEL,
      JSON.stringify({ taskId, type: 'clear' }),
    );
  }

  async handleDisconnect(client: Socket) {
    const room = client.data.taskCursorRoom as string | undefined;
    if (room) await this.leaveRoom(client, room);
  }

  private async leaveRoom(client: Socket, room: string) {
    const user = client.data.taskCursorUser as { userId: string } | undefined;
    await client.leave(room);
    client.to(room).emit('task:cursor:left', { userId: user?.userId });
    const taskId = this.getTaskId(room);
    if (taskId) {
      const socketsKey = this.activeSocketsKey(taskId);
      await this.redis.srem(socketsKey, client.id);
      await this.redis.eval(
        CLEAR_ACTIVE_SOCKETS_IF_EMPTY,
        1,
        socketsKey,
      );
    }
    delete client.data.taskCursorRoom;
    delete client.data.taskCursorPosition;
    delete client.data.taskCursorUser;
  }

  private getTaskId(room: unknown): string | null {
    if (typeof room !== 'string') return null;
    const match = /^task:(\d+)$/.exec(room);
    return match?.[1] ?? null;
  }

  private activeSocketsKey(taskId: string) {
    return `task:${taskId}:active-sockets`;
  }

  private drawingKey(taskId: string) {
    return `task:${taskId}:drawing`;
  }

  private isValidDrawItem(item: DrawItem): boolean {
    if (!item || typeof item.id !== 'string' || item.id.length > 100) return false;
    if (item.type !== 'pen' && item.type !== 'rect') return false;
    if (typeof item.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(item.color)) return false;
    if (!Number.isFinite(item.width) || item.width < 0.001 || item.width > 0.02) return false;
    const isPoint = (point: DrawPoint) =>
      Number.isFinite(point?.x) && Number.isFinite(point?.y) &&
      point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1;
    if (item.type === 'pen')
      return Array.isArray(item.points) && item.points.length > 1 &&
        item.points.length <= 2000 && item.points.every(isPoint);
    return [item.x, item.y, item.w, item.h].every(Number.isFinite) &&
      item.x! >= 0 && item.x! <= 1 && item.y! >= 0 && item.y! <= 1 &&
      item.w! >= 0 && item.w! <= 1 && item.h! >= 0 && item.h! <= 1;
  }
}
