import { Module } from '@nestjs/common';
import { NotificationController } from './notification.Controller.js';
import { NotificationRepository } from './notification.Repository.js';
import { notificationModule } from '../../realtime/notifications/noitification.module.js';
import { NotificationService } from './notification.Service.js';
import { projectModule } from '../projects/project.Module.js';

@Module({
  controllers: [NotificationController],
  imports: [notificationModule, projectModule],
  providers: [NotificationRepository, NotificationService],
  exports: [NotificationRepository],
})
export class NotificationsModule {}
