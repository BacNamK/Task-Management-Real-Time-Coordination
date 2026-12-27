import { ExceptionHandler } from '../../../common/exceptions/exception-handler.js';
import { Injectable } from '@nestjs/common';
import { projectRepository } from '../project.Repository.js';
import { ChatRepository } from '../../chat/chat.repository.js';
import { serializeBigInt } from '../../../common/utils/bigint.util.js';
import { projectMembersService } from './project-members.service.js';

@Injectable()
export class projectService {
  constructor(
    private readonly Repository: projectRepository,
    private readonly ChatRepository: ChatRepository,
    private readonly membersService: projectMembersService,
  ) {}

  async create(projectName: string, userId: string) {
    const project = await this.Repository.create(projectName, userId);

    if (!project) {
      throw ExceptionHandler.badRequest('CREATE_PROJECT_FAILED');
    }

    await this.ChatRepository.createRoom(BigInt(project.id));

    return serializeBigInt(project);
  }

  async gets(userId: string) {
    if (!userId || !/^\d+$/.test(userId)) {
      throw ExceptionHandler.unauthorized('INVALID_USER_ID');
    }
    return this.Repository.gets(userId);
  }

  async target(uuid: string) {
    if (!uuid) {
      throw ExceptionHandler.badRequest('UUID_REQUIRED');
    }

    const project = await this.Repository.target(uuid);
    if (!project) {
      throw ExceptionHandler.notFound('PROJECT_NOT_FOUND');
    }

    return project;
  }

  async checkMember(projectUuid: string, userName: string) {
    return this.membersService.checkMember(projectUuid, userName);
  }

  async addMember(projectUuid: string, userId: string, actorId: string) {
    return this.membersService.addMember(projectUuid, userId, actorId);
  }

  async verify(userId: string, projectUuid: string) {
    return await this.Repository.findActionRequest(userId, projectUuid);
  }
}
