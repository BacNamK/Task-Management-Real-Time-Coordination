import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { UserId } from '../../common/decorators/decorator-id.js';
import { NotificationService } from './notification.Service.js';
import { ProjectNotificationService } from '../projects/service/project-notification.service.js';

@Controller('notifications')
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly projectNotificationService: ProjectNotificationService,
  ) {}

  @Get()
  findForCurrentUser(@UserId() userId: string) {
    return this.notificationService.findByRecipientId(userId);
  }

  @Post('/acceptinvite')
  async acceptInvite(
    @UserId() userId: string,
    @Body() body: { acctionId: string },
  ) {
    const result = await this.projectNotificationService.acceptInviteProject(
      body.acctionId,
      userId,
    );

    if (!result) return { success: false };
    return { data: result, success: true };
  }

  @Patch('/updatesatus')
  async updateStatus(@Body() body: string[]) {
    await this.notificationService.updateStatus(body);
    return { success: true };
  }
}
