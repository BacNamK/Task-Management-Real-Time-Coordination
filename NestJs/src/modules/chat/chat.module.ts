import { Module } from '@nestjs/common';
import { ChatRepository } from './chat.repository.js';
import { ChatService } from './chat.service.js';
import { UsersRepository } from '../users/users.Repository.js';
import { AppCacheModule } from '../../infrastructure/cache/redis-cache.module.js';
import { ChatGateway } from '../../realtime/chat/chat.gateway.js';

@Module({
  imports: [AppCacheModule],
  providers: [ChatGateway, ChatRepository, ChatService, UsersRepository],
  exports: [ChatService],
})
export class ChatModule {}
