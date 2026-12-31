import { Module } from '@nestjs/common';
import { ProjectController } from './project.Controller.js';
import { ProjectService } from './service/project.Service.js';
import { ProjectRepository } from './project.Repository.js';
import { ChatRepository } from '../chat/chat.repository.js';
import { notificationModule } from '../../realtime/notifications/noitification.module.js';
import { NotificationRepository } from '../notifications/notification.Repository.js';
import { ProjectNotificationService } from './service/project-notification.service.js';
import { ProjectMembersModule } from '../project_members/project_members.module.js';

@Module({
  controllers: [ProjectController],
  providers: [
    ProjectService,
    ProjectRepository,
    ChatRepository,
    NotificationRepository,
    ProjectNotificationService,
  ],
  imports: [notificationModule, ProjectMembersModule],
  exports: [ProjectRepository, ProjectNotificationService],
})
export class projectModule {}
