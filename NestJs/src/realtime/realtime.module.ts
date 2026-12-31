import { Module } from '@nestjs/common';
import { ChatModule } from '../modules/chat/chat.module.js';
import { ConnectionOne } from './connection.gateway.js';
import { WsAuthGuard } from '../modules/auth/ws.auth.guard.js';
import { PresenceModule } from './presence/presence.module.js';
import { projectModule } from '../modules/projects/project.Module.js';
import { notificationModule } from './notifications/noitification.module.js';
import { ProjectMembersModule } from '../modules/project_members/project_members.module.js';
import { UsersModule } from '../modules/users/user.Module.js';

@Module({
  imports: [
    ChatModule,
    notificationModule,
    PresenceModule,
    projectModule,
    ProjectMembersModule,
    UsersModule,
  ],
  providers: [ConnectionOne, WsAuthGuard],
  exports: [WsAuthGuard],
})
export class ConOneModel {}
