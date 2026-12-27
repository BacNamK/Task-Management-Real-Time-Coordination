import { Module } from '@nestjs/common';
import { TaskController } from './task.Controller.js';
import { TaskRepository } from './task.Repository.js';
import { TaskService } from './task.Service.js';
import { NotificationsModule } from '../notifications/notification.Module.js';
import { TaskNotificationService } from './task-notification.service.js';
import { notificationModule } from '../../realtime/notifications/noitification.module.js';

@Module({
  imports: [NotificationsModule, notificationModule],
  controllers: [TaskController],
  providers: [TaskService, TaskRepository, TaskNotificationService],
})
export class TaskModule {}
