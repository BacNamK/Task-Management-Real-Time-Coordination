import { Injectable } from '@nestjs/common';
import { ProjectMembersRepository } from './project_members.repository.js';

@Injectable()
export class ProjectMembersService {
  constructor(
    private readonly projectMembersRepository: ProjectMembersRepository,
  ) {}
}
