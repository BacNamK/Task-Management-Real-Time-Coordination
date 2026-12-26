import { ExceptionHandler } from '../../../../common/exceptions/exception-handler.js';
import {
  Injectable,
} from '@nestjs/common';
import { prisma } from '../../../../infrastructure/database/prisma.client.js';

@Injectable()
export class UserRoleService {
  private async authorize(userUuid: string) {
    const user = await prisma.user.findUnique({
      where: { uuid: userUuid },
      select: {
        roleUsers: {
          select: {
            role: {
              select: {
                isActive: true,
                rolePermissions: {
                  select: { permission: { select: { permissionKey: true } } },
                },
              },
            },
          },
        },
      },
    });
    const allowed = user?.roleUsers.some(
      ({ role }) =>
        role.isActive &&
        role.rolePermissions.some(
          ({ permission }) => permission.permissionKey === 'user.manage',
        ),
    );
    if (!allowed) throw ExceptionHandler.forbidden('MISSING_USER_MANAGE_PERMISSION');
  }

  async list(userUuid: string, targetUserUuid: string) {
    await this.authorize(userUuid);
    const user = await prisma.user.findUnique({
      where: { uuid: targetUserUuid },
      select: {
        uuid: true,
        roleUsers: {
          select: { role: { select: { id: true, roleName: true, isActive: true } } },
        },
      },
    });
    if (!user) throw ExceptionHandler.notFound('USER_NOT_FOUND');
    return user;
  }

  async assign(userUuid: string, targetUserUuid: string, roleId: number) {
    await this.authorize(userUuid);
    const [user, role] = await Promise.all([
      prisma.user.findUnique({ where: { uuid: targetUserUuid }, select: { id: true } }),
      prisma.role.findUnique({ where: { id: roleId } }),
    ]);
    if (!user) throw ExceptionHandler.notFound('USER_NOT_FOUND');
    if (!role) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    await prisma.roleUserSys.upsert({
      where: { userId_roleId: { userId: user.id, roleId } },
      update: {},
      create: { userId: user.id, roleId },
    });
    return this.list(userUuid, targetUserUuid);
  }

  async change(
    userUuid: string,
    targetUserUuid: string,
    currentRoleId: number,
    nextRoleId: number,
  ) {
    await this.authorize(userUuid);
    const user = await prisma.user.findUnique({
      where: { uuid: targetUserUuid },
      select: { id: true },
    });
    if (!user) throw ExceptionHandler.notFound('USER_NOT_FOUND');
    const nextRole = await prisma.role.findUnique({ where: { id: nextRoleId } });
    if (!nextRole) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    const current = await prisma.roleUserSys.findUnique({
      where: { userId_roleId: { userId: user.id, roleId: currentRoleId } },
    });
    if (!current) throw ExceptionHandler.notFound('CURRENT_ROLE_ASSIGNMENT_NOT_FOUND');
    await prisma.$transaction([
      prisma.roleUserSys.delete({
        where: { userId_roleId: { userId: user.id, roleId: currentRoleId } },
      }),
      prisma.roleUserSys.upsert({
        where: { userId_roleId: { userId: user.id, roleId: nextRoleId } },
        update: {},
        create: { userId: user.id, roleId: nextRoleId },
      }),
    ]);
    return this.list(userUuid, targetUserUuid);
  }

  async revoke(userUuid: string, targetUserUuid: string, roleId: number) {
    await this.authorize(userUuid);
    const user = await prisma.user.findUnique({
      where: { uuid: targetUserUuid },
      select: { id: true },
    });
    if (!user) throw ExceptionHandler.notFound('USER_NOT_FOUND');
    const assignment = await prisma.roleUserSys.findUnique({
      where: { userId_roleId: { userId: user.id, roleId } },
      include: { role: { select: { roleName: true } } },
    });
    if (!assignment) throw ExceptionHandler.notFound('ROLE_ASSIGNMENT_NOT_FOUND');
    if (assignment.role.roleName === 'ADMIN') {
      throw ExceptionHandler.conflict('ADMIN_ROLE_CANNOT_BE_REVOKED');
    }
    await prisma.roleUserSys.delete({
      where: { userId_roleId: { userId: user.id, roleId } },
    });
    return this.list(userUuid, targetUserUuid);
  }
}
