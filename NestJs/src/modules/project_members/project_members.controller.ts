import { Controller } from '@nestjs/common';
import { ProjectMembersService } from './project_members.service.js';

@Controller('/project-members')
export class ProjectMembersController {
  constructor(
    private readonly projectMembersService: ProjectMembersService,
  ) {}
}
