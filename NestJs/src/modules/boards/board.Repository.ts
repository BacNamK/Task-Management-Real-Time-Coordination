import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';
import { Injectable } from '@nestjs/common';
import { prisma } from '../../infrastructure/database/prisma.client.js';
import { CycleRepository } from '../cycles/cycle.Repository.js';
import { ProjectRepository } from '../projects/project.Repository.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Injectable()
export class BoardRepository {
  constructor(
    private readonly cycleRepository: CycleRepository,
    private readonly projectRepository: ProjectRepository,
  ) {}

  async create(boarName: string, projectUuid: string) {
    const project = await this.projectRepository.findIdByUuid(projectUuid);

    if (!project) {
      throw ExceptionHandler.notFound('PROJECT_NOT_FOUND');
    }

    const boardCr = await prisma.board.create({
      data: {
        title: boarName,

        projectId: project.id,
      },
    });

    return serializeBigInt(boardCr);
  }

  async get(projectUuid: any) {
    const board = await prisma.project.findFirst({
      where: {
        uuid: projectUuid,
      },
      select: {
        id: true,
        name: true,
        boards: {
          select: {
            cycles: {
              select: {
                id: true,
                uuid: true,
                title: true,
                position: true,
                columns: true,
                createdAt: true,
              },
              orderBy: {
                position: 'asc',
              },
            },

            tasks: {
              select: {
                id: true,
                uuid: true,
                title: true,
                position: true,
                description: true,
                createdAt: true,
                dueDate: true,
                cycleId: true,
                boardId: true,

                assigneeds: {
                  select: {
                    id: true,
                    user: {
                      select: {
                        id: true,
                        uuid: true,
                        name: true,
                        avatar: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
    return serializeBigInt(board);
  }

  async findByUuid(boardUuid: string) {
    return prisma.board.findUnique({
      where: { uuid: boardUuid },
      select: { id: true },
    });
  }

  async find(boardUuid: string) {
    const board = await prisma.board.findUnique({
      where: {
        uuid: boardUuid,
      },
      select: {
        id: true,
        uuid: true,
        title: true,
        cycles: {
          select: {
            id: true,
            uuid: true,
            title: true,
            position: true,
            columns: true,
            createdAt: true,
          },
          orderBy: {
            position: 'asc',
          },
        },
        tasks: {
          select: {
            id: true,
            uuid: true,
            title: true,
            position: true,
            description: true,
            priority: true,
            createdAt: true,
            dueDate: true,
            user: {
              select: {
                name: true,
                avatar: true,
              },
            },
            assigneeds: {
              select: {
                id: true,
                user: {
                  select: {
                    id: true,
                    uuid: true,
                    name: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!board) return null;

    const { cycles, ...boardDetails } = board;
    const tasks = boardDetails.tasks.map(({ user, ...task }) => ({
      ...task,
      censor: user,
    }));

    return serializeBigInt({ ...boardDetails, tasks, cycle: cycles });
  }
}
// export const updateboardRepository = async (boardId: bigint, rawdData: any) => {
//      return await prisma.board.update({
//          where: { id: boardId },
//          data: { c }
// })};
