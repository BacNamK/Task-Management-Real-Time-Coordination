import { Injectable } from '@nestjs/common';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';
import { prisma } from '../../infrastructure/database/prisma.client.js';
import { UsersRepository } from '../users/users.Repository.js';

@Injectable()
export class ProjectMembersRepository {
  constructor(private readonly usersRepository: UsersRepository) {}

  async createOwnerMembership(projectId: bigint, userId: string) {
    const permission = await prisma.permission.findUniqueOrThrow({
      where: { permissionKey: 'EDIT' },
      select: { id: true },
    });
    const defaultPermission = await prisma.projectPermission.findUniqueOrThrow({
      where: { permissionId: permission.id },
      select: { id: true },
    });

    return prisma.projectMember.create({
      data: {
        projectId,
        userId: BigInt(userId),
        role: 'OWNER',
        projectPermissionId: defaultPermission.id,
      },
    });
  }

  async findManyByMember(userId: string) {
    return prisma.projectMember.findMany({
      where: { userId: BigInt(userId) },
      select: {
        role: true,
        project: {
          select: {
            uuid: true,
            name: true,
            createdAt: true,
            description: true,
            members: {
              where: { role: 'OWNER' },
              take: 1,
              select: { user: { select: { name: true, avatar: true } } },
            },
            _count: { select: { members: true, boards: true } },
          },
        },
      },
    });
  }

  async findMemberProjectUuids(userId: string): Promise<string[]> {
    const memberships = await prisma.projectMember.findMany({
      where: { userId: BigInt(userId) },
      select: { project: { select: { uuid: true } } },
    });
    return memberships.map(({ project }) => project.uuid);
  }

  async findMembers(projectUuid: string) {
    const project = await prisma.project.findUnique({
      where: { uuid: projectUuid },
      select: {
        members: {
          select: {
            role: true,
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
      },
    });
    if (!project) throw ExceptionHandler.notFound('PROJECT_NOT_FOUND');
    return project.members.map(({ role, user }) => ({
      id: user.id.toString(),
      name: user.name,
      avatar: user.avatar,
      role,
    }));
  }

  async findCandidate(projectUuid: string, userName: string) {
    if (!projectUuid || !userName) return;
    const user = await this.usersRepository.findByName(userName);
    if (!user) return { message: 'USER_NOT_FOUND' };

    const project = await prisma.project.findUnique({
      where: { uuid: projectUuid },
      select: { id: true },
    });
    if (!project) throw ExceptionHandler.notFound('PROJECT_NOT_FOUND');

    const existing = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: { projectId: project.id, userId: BigInt(user.id) },
      },
    });
    if (existing) return { message: 'User already in project' };
    return { user, projectId: project.id };
  }

  async createInvitation(projectUuid: string, userId: string, actorId: string) {
    const project = await prisma.project.findUnique({
      where: { uuid: projectUuid },
      select: { id: true, uuid: true },
    });
    if (!project) throw ExceptionHandler.notFound('PROJECT_NOT_FOUND');

    return prisma.$transaction(async (tx) => {
      const noti = await tx.notification.create({
        data: {
          type: 'MEMBER_JOINED',
          title: 'invites you to join the project.',
          entityType: 'PROJECT',
          entityId: project.id.toString(),
          actorId: BigInt(actorId),
        },
      });
      const receipt = await tx.notificationReceipt.create({
        data: { notificationId: noti.id, recipientId: BigInt(userId) },
      });
      const actionRequest = await tx.actionRequest.create({
        data: {
          title: '',
          senderId: BigInt(actorId),
          receiptId: receipt.id,
          type: 'PROJECT_INVITATION',
          entityType: 'PROJECT',
          entityId: project.id.toString(),
          metadata: `/projects/${project.uuid}/preview`,
          expiresAt: new Date(Date.now() + 3 * 60 * 60 * 24 * 1000),
        },
      });
      return { noti, receipt, actionRequest };
    });
  }
}
