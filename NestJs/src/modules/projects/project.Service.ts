import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';
import { Injectable } from '@nestjs/common';
import { ProjectRepository } from './project.Repository.js';
import { ChatRepository } from '../chat/chat.repository.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';
import { ProjectMemberService } from '../project_members/project-member.service.js';

@Injectable()
export class ProjectService {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly chatRepository: ChatRepository,
    private readonly projectMemberService: ProjectMemberService,
  ) {}

  async create(projectName: string, userId: bigint) {
    const project = await this.projectRepository.create(projectName, userId);

    if (!project) {
      throw ExceptionHandler.badRequest('CREATE_PROJECT_FAILED');
    }

    await this.projectMemberService.createOwnerMembership(project.id, userId);
    await this.chatRepository.createRoom(BigInt(project.id));

    return serializeBigInt({
      uuid: project.uuid,
      name: project.name,
      description: project.description,
      createdAt: project.createdAt,
    });
  }

  async createSpecialProject(projectName: string, userId: bigint) {
    const project = await this.projectRepository.createSpecialProject(
      projectName,
      userId,
    );

    if (!project) {
      throw ExceptionHandler.badRequest('CREATE_PROJECT_FAILED');
    }

    await this.projectMemberService.createOwnerMembership(project.id, userId);
  }

  async findByUuid(uuid: string) {
    if (!uuid) {
      throw ExceptionHandler.badRequest('UUID_REQUIRED');
    }

    const project = await this.projectRepository.findByUuid(uuid);
    if (!project) {
      throw ExceptionHandler.notFound('PROJECT_NOT_FOUND');
    }

    const members = await this.projectMemberService.findMembers(project.uuid);

    return serializeBigInt({
      uuid: project.uuid,
      name: project.name,
      createdAt: project.createdAt,
      description: project.description,
      members,
      boards: project.boards.map((board) => ({
        title: board.title,
        createdAt: board.createdAt,
        description: board.description,
        _count: {
          cycle: board._count.cycles,
          tasks: board._count.tasks,
        },
      })),
      chatRooms: project.chatRooms.map((room) => ({
        uuid: room.uuid,
        name: room.name,
        isdirect: room.isDirect,
      })),
    });
  }

  async findYourWorkspace(userId: bigint) {
    const project = await this.projectRepository.findYourWorkspace(userId);

    if (!project) return null;

    return serializeBigInt(project);
  }

  async verify(userId: string, projectUuid: string) {
    return this.projectRepository.findInvitationPreview(userId, projectUuid);
  }
}
