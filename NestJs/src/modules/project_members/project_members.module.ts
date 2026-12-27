import { Module } from '@nestjs/common';
import { ProjectMembersController } from './project_members.controller.js';
import { ProjectMembersRepository } from './project_members.repository.js';
import { ProjectMembersService } from './project_members.service.js';

@Module({
  controllers: [ProjectMembersController],
  providers: [ProjectMembersService, ProjectMembersRepository],
  exports: [ProjectMembersService, ProjectMembersRepository],
})
export class ProjectMembersModule {}
