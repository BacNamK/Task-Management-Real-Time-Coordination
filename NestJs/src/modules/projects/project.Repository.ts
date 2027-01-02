import { Injectable } from '@nestjs/common';
import { prisma } from '../../infrastructure/database/prisma.client.js';

@Injectable()
export class ProjectRepository {
  constructor() {}

  async create(projectName: string, userId: bigint) {
    return await prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          name: projectName.trim(),
        },
      });
      return project;
    });
  }

  async createSpecialProject(projectName: string, userId: bigint) {
    return await prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          name: projectName.trim(),
          ownerId: userId,
          isSpecial: true,
        },
      });
      return project;
    });
  }

  async findByUuid(uuid: string) {
    return prisma.project.findUnique({
      where: {
        uuid: uuid,
      },
      select: {
        uuid: true,
        name: true,
        createdAt: true,
        description: true,
        boards: {
          select: {
            title: true,
            createdAt: true,
            description: true,
            _count: {
              select: {
                cycles: true,
                tasks: true,
              },
            },
          },
        },
        chatRooms: {
          select: {
            uuid: true,
            name: true,
            isDirect: true,
          },
        },
      },
    });
  }

  async findYourWorkspace(userId: bigint) {
    return prisma.project.findFirst({
      where: {
        ownerId: userId,
        isSpecial: true,
        isDelete: false,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        uuid: true,
        name: true,
        createdAt: true,
        description: true,
        owner: { select: { name: true, avatar: true } },
        _count: { select: { members: true, boards: true } },
      },
    });
  }

  async findIdByUuid(projectUuid: string) {
    return prisma.project.findUnique({
      where: { uuid: projectUuid },
      select: { id: true },
    });
  }

  async findInvitationPreview(userId: string, projectUuid: string) {
    const project = await this.findIdByUuid(projectUuid);
    const receiptId = await prisma.notificationReceipt.findFirst({
      where: {
        recipientId: BigInt(userId),
      },
      select: {
        notificationId: true,
      },
    });
    const action = await prisma.actionRequest.findFirst({
      where: {
        notificationId: receiptId?.notificationId,
        entityType: 'project',
        entityId: String(project?.id),
      },
    });

    return await prisma.project.findUnique({
      where: { uuid: projectUuid },
      select: {
        uuid: true,
        name: true,
        description: true,
        members: {
          where: { role: 'OWNER' },
          select: {
            role: true,
            user: {
              select: { name: true, avatar: true },
            },
          },
        },
      },
    });
  }
}
