import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ProjectService } from './service/project.Service.js';
import { CreateDto } from './project.Dto.js';
import { UserId } from '../../common/decorators/decorator-id.js';
import { ProjectNotificationService } from './service/project-notification.service.js';
import { ProjectMembersService } from '../project_members/project_members.service.js';
@Controller('/projects')
export class ProjectController {
  constructor(
    private readonly projectService: ProjectService,
    private readonly projectNotificationService: ProjectNotificationService,
    private readonly projectMembersService: ProjectMembersService,
  ) {}

  @Post('/create')
  async create(@Body() body: CreateDto, @UserId() userId: string) {
    return this.projectService.create(body.projectName, userId);
  }

  @Get()
  async findMany(@UserId() userId: string) {
    return this.projectMembersService.findManyByMember(userId);
  }

  @Get('/target')
  async targetUuid(@Query('uuid') uuid: string) {
    return this.projectService.findByUuid(uuid);
  }

  @Post('/acceptinvite')
  async acceptAction(
    @UserId() userId: string,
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
