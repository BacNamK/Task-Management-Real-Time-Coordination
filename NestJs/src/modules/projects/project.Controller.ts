import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ProjectService } from './project.Service.js';
import { CreateDto } from './project.Dto.js';
import { UserId } from '../../common/decorators/decorator-id.js';
import { ProjectNotificationService } from './service/project-notification.service.js';
@Controller('/projects')
export class ProjectController {
  constructor(
    private readonly projectService: ProjectService,
    private readonly projectNotificationService: ProjectNotificationService,
  ) {}

  @Post('/create')
  async create(@Body() body: CreateDto, @UserId() userId: bigint) {
    return this.projectService.create(body.projectName, userId);
  }

  @Get('/target')
  async targetUuid(@Query('uuid') uuid: string) {
    return this.projectService.findByUuid(uuid);
  }

  @Get('/yourworkspace')
  async yourWorkspace(@UserId() userId: bigint) {
    return this.projectService.findYourWorkspace(userId);
  }

  @Post('/acceptinvite')
  async acceptAction(
    @UserId() userId: bigint,
    @Body() Body: { acctionId: string },
  ) {
    const result = await this.projectNotificationService.acceptInviteProject(
      Body.acctionId,
      userId,
    );

    if (!result) return { success: false };

    return { data: result, success: true };
  }

  @Get('/:uuid/preview')
  async preview(@UserId() userId: string, @Param('uuid') uuid: string) {
    const result = await this.projectService.verify(userId, uuid);

    if (!result) return { success: false };

    return result;
  }
}
