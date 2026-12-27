import { Injectable } from '@nestjs/common';
import { NotificationGateway } from '../../realtime/notifications/notification.gateway.js';
import { NotificationRepository } from '../notifications/notification.Repository.js';

@Injectable()
export class TaskNotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  async handleAssigneeds(
    actorId: string,
    task: { id: bigint | string; title: string },
    assignees: Array<{ userId: string }>,
    link: string,
  ) {
    if (!assignees.length) return;

    const notifications =
      await this.notificationRepository.notificationAssigneeds(
        actorId,
        task,
        assignees.map(({ userId }) => userId),
        link,
      );

    if (notifications?.length) {
      this.notificationGateway.handleAssigneeds(notifications);
    }
  }
}
