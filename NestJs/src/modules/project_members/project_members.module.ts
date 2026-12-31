import { Module } from '@nestjs/common';
import { ProjectMembersController } from './project_members.controller.js';
import { ProjectMembersRepository } from './project_members.repository.js';
import { ProjectMembersService } from './project_members.service.js';
import { UsersModule } from '../users/user.Module.js';
import { notificationModule } from '../../realtime/notifications/noitification.module.js';

@Module({
  controllers: [ProjectMembersController],
  providers: [ProjectMembersService, ProjectMembersRepository],
  imports: [UsersModule, notificationModule],
  exports: [ProjectMembersService, ProjectMembersRepository],
})
export class ProjectMembersModule {}
