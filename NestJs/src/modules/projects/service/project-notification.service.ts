import { Injectable } from '@nestjs/common';
import { NotificationRepository } from '../../notifications/notification.Repository.js';

@Injectable()
export class ProjectNotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async acceptInviteProject(actionId: string, userId: string) {
    return this.notificationRepository.acceptInviteProject(actionId, userId);
  }
}
