import { ExceptionHandler } from '../../../common/exceptions/exception-handler.js';
import { Injectable } from '@nestjs/common';
import { ProjectRepository } from '../project.Repository.js';
import { ChatRepository } from '../../chat/chat.repository.js';
import { serializeBigInt } from '../../../common/utils/bigint.util.js';
import { ProjectMembersService } from '../../project_members/project_members.service.js';

@Injectable()
export class ProjectService {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly chatRepository: ChatRepository,
    private readonly membersService: ProjectMembersService,
  ) {}

  async create(projectName: string, userId: string) {
    const project = await this.projectRepository.create(projectName, userId);

    if (!project) {
      throw ExceptionHandler.badRequest('CREATE_PROJECT_FAILED');
    }

    await this.membersService.createOwnerMembership(project.id, userId);
    await this.chatRepository.createRoom(BigInt(project.id));

    return serializeBigInt(project);
  }

  async findByUuid(uuid: string) {
    if (!uuid) {
      throw ExceptionHandler.badRequest('UUID_REQUIRED');
    }

    const project = await this.projectRepository.findByUuid(uuid);
    if (!project) {
      throw ExceptionHandler.notFound('PROJECT_NOT_FOUND');
    }

    return serializeBigInt({
      id: project.id,
      uuid: project.uuid,
      name: project.name,
      createdAt: project.createdAt,
      description: project.description,
      boards: project.boards.map((board) => ({
        id: board.id.toString(),
        title: board.title,
        createdAt: board.createdAt,
        description: board.description,
        _count: {
          cycle: board._count.cycles,
          tasks: board._count.tasks,
        },
      })),
      chatRooms: project.chatRooms.map((room) => ({
        id: room.id.toString(),
        uuid: room.uuid,
        name: room.name,
        isdirect: room.isDirect,
      })),
    });
  }

  async verify(userId: string, projectUuid: string) {
    return this.projectRepository.findInvitationPreview(userId, projectUuid);
  }
}
