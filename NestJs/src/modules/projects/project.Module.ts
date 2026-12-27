import { Module } from '@nestjs/common';
import { projectController } from './project.Controller.js';
import { projectService } from './service/project.Service.js';
import { projectRepository } from './project.Repository.js';
import { UsersRepository } from '../users/users.Repository.js';
import { ChatRepository } from '../chat/chat.repository.js';
import { notificationModule } from '../../realtime/notifications/noitification.module.js';
import { NotificationRepository } from '../notifications/notification.Repository.js';
import { projectMembersService } from './service/project-members.service.js';
import { ProjectNotificationService } from './service/project-notification.service.js';

@Module({
  controllers: [projectController],
  providers: [
    projectService,
    projectRepository,
    UsersRepository,
    ChatRepository,
    NotificationRepository,
    projectMembersService,
    ProjectNotificationService,
  ],
  imports: [notificationModule],
  exports: [projectRepository, ProjectNotificationService],
})
export class projectModule {}
