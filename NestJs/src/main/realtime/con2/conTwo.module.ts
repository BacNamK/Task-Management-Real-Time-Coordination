import { Module } from '@nestjs/common';
import { WsAuthGuard } from '../../../auth/ws.auth.guard.js';
import { ConTwoGateway } from './conTwo.gateway.js';
import { RedisModule } from '../../../redis/redis.module.js';

@Module({ imports: [RedisModule], providers: [ConTwoGateway, WsAuthGuard] })
export class ConTwoModule {}
