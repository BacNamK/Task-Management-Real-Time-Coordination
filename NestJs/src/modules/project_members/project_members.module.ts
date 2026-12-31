import { Module } from '@nestjs/common';
import { ProjectMembersController } from './project_members.controller.js';
import { ProjectMembersRepository } from './project_members.repository.js';
import { ProjectMemberService } from './project-member.service.js';
import { UsersModule } from '../users/user.Module.js';
import { notificationModule } from '../../realtime/notifications/noitification.module.js';

@Module({
  controllers: [ProjectMembersController],
  providers: [ProjectMemberService, ProjectMembersRepository],
  imports: [UsersModule, notificationModule],
  exports: [ProjectMemberService, ProjectMembersRepository],
})
export class ProjectMembersModule {}
