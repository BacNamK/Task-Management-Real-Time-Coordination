import { ExceptionHandler } from '../../../../common/exceptions/exception-handler.js';
import {
  Injectable,
} from '@nestjs/common';
import { prisma } from '../../../../infrastructure/database/prisma.client.js';

@Injectable()
export class RolePermissionService {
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

  async list(userUuid: string, roleId: number) {
    await this.authorize(userUuid);
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: { rolePermissions: { include: { permission: true } } },
    });
    if (!role) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    return role.rolePermissions.map(({ permission }) => permission);
  }

  async set(userUuid: string, roleId: number, permissionIds: number[]) {
    await this.authorize(userUuid);
    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    const permissions = await prisma.systemPermission.findMany({
      where: { id: { in: permissionIds } },
      select: { id: true },
    });
    if (permissions.length !== new Set(permissionIds).size) {
      throw ExceptionHandler.notFound('ONE_OR_MORE_PERMISSIONS_NOT_FOUND');
    }
    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId } }),
      ...permissionIds.map((permissionId) =>
        prisma.rolePermission.create({ data: { roleId, permissionId } }),
      ),
    ]);
    return this.list(userUuid, roleId);
  }

  async add(userUuid: string, roleId: number, permissionId: number) {
    await this.authorize(userUuid);
    const [role, permission] = await Promise.all([
      prisma.role.findUnique({ where: { id: roleId }, select: { id: true } }),
      prisma.systemPermission.findUnique({
        where: { id: permissionId },
        select: { id: true },
      }),
    ]);
    if (!role) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    if (!permission) throw ExceptionHandler.notFound('PERMISSION_NOT_FOUND');
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId, permissionId } },
      update: {},
      create: { roleId, permissionId },
    });
    return this.list(userUuid, roleId);
  }

  async remove(userUuid: string, roleId: number, permissionId: number) {
    await this.authorize(userUuid);
    const assignment = await prisma.rolePermission.findUnique({
      where: { roleId_permissionId: { roleId, permissionId } },
    });
    if (!assignment) throw ExceptionHandler.notFound('ROLE_PERMISSION_NOT_FOUND');
    await prisma.rolePermission.delete({
      where: { roleId_permissionId: { roleId, permissionId } },
    });
    return this.list(userUuid, roleId);
  }
}
