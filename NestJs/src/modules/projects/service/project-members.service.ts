import { Injectable } from '@nestjs/common';
import { projectRepository } from '../project.Repository.js';

@Injectable()
export class projectMembersService {
  constructor(private readonly Repository: projectRepository) {}

  async checkMember(projectUuid: string, userName: string) {
    const member = await this.Repository.checkMember(projectUuid, userName);

    return member;
  }

  async addMember(projectUuid: string, userId: string, actorId: string) {
    return await this.Repository.addMember(projectUuid, userId, actorId);
  }
}
