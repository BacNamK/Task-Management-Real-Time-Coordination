import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ProjectMembersService } from './project_members.service.js';
import { UserId } from '../../common/decorators/decorator-id.js';
import { NotificationGateway } from '../../realtime/notifications/notification.gateway.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Controller('/project-members')
export class ProjectMembersController {
  constructor(
    private readonly projectMembersService: ProjectMembersService,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  @Get('/check')
  async findCandidate(
    @Query('projectUuid') projectUuid: string,
    @Query('userName') userName: string,
  ) {
    const result = await this.projectMembersService.findCandidate(projectUuid, userName);
    return result ? serializeBigInt(result) : result;
  }

  @Get('/:projectUuid')
  async findMembers(@Param('projectUuid') projectUuid: string) {
    return this.projectMembersService.findMembers(projectUuid);
  }

  @Post('/invite')
  async invite(
    @Query('projectUuid') projectUuid: string,
    @Query('userId') userId: string,
    @UserId() actorId: string,
  ) {
    const result = await this.projectMembersService.createInvitation(
      projectUuid,
      userId,
      actorId,
    );
    this.notificationGateway.payloadUserActives(userId, result.noti);
    return { success: true };
  }
}
