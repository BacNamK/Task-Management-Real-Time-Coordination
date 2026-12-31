import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ProjectMemberService } from './project-member.service.js';
import { UserId } from '../../common/decorators/decorator-id.js';
import { NotificationGateway } from '../../realtime/notifications/notification.gateway.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Controller('/project-members')
export class ProjectMembersController {
  constructor(
    private readonly projectMemberService: ProjectMemberService,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  @Get()
  async findManyByMember(@UserId() userId: string) {
    return this.projectMemberService.findManyByMember(userId);
  }

  @Get('/check')
  async findCandidate(
    @Query('projectUuid') projectUuid: string,
    @Query('userName') userName: string,
  ) {
    const result = await this.projectMemberService.findCandidate(projectUuid, userName);
    return result ? serializeBigInt(result) : result;
  }

  @Get('/:projectUuid')
  async findMembers(@Param('projectUuid') projectUuid: string) {
    return this.projectMemberService.findMembers(projectUuid);
  }

  @Post('/invite')
  async invite(
    @Query('projectUuid') projectUuid: string,
    @Query('userId') userId: string,
    @UserId() actorId: string,
  ) {
    const result = await this.projectMemberService.createInvitation(
      projectUuid,
      userId,
      actorId,
    );
    this.notificationGateway.payloadUserActives(userId, result.noti);
    return { success: true };
  }
}
