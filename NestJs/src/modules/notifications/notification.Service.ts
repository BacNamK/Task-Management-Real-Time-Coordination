import { Injectable } from '@nestjs/common';
import { NotificationRepository } from './notification.Repository.js';

@Injectable()
export class NotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async findByRecipientId(recipientId: string) {
    return this.notificationRepository.findByRecipientId(BigInt(recipientId));
  }

  async updateStatus(notificationIds: string[]) {
    await this.notificationRepository.updateStatus(notificationIds);
  }
}
