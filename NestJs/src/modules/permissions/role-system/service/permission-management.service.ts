import { ExceptionHandler } from '../../../../common/exceptions/exception-handler.js';
import {
  Injectable,
} from '@nestjs/common';
import { prisma } from '../../../../infrastructure/database/prisma.client.js';

@Injectable()
export class PermissionManagementService {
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

  async list(userUuid: string) {
    await this.authorize(userUuid);
    return prisma.systemPermission.findMany({
      orderBy: { permissionKey: 'asc' },
    });
  }

  async create(
    userUuid: string,
    body: { permissionKey: string; description: string },
  ) {
    await this.authorize(userUuid);
    try {
      return await prisma.systemPermission.create({ data: body });
    } catch {
      throw ExceptionHandler.conflict('PERMISSION_KEY_ALREADY_EXISTS');
    }
  }

  async update(
    userUuid: string,
    permissionId: number,
    body: { permissionKey?: string; description?: string },
  ) {
    await this.authorize(userUuid);
    const permission = await prisma.systemPermission.findUnique({
      where: { id: permissionId },
    });
    if (!permission) throw ExceptionHandler.notFound('PERMISSION_NOT_FOUND');
    try {
      return await prisma.systemPermission.update({
        where: { id: permissionId },
        data: body,
      });
    } catch {
      throw ExceptionHandler.conflict('PERMISSION_KEY_ALREADY_EXISTS');
    }
  }

  async delete(userUuid: string, permissionId: number) {
    await this.authorize(userUuid);
    const permission = await prisma.systemPermission.findUnique({
      where: { id: permissionId },
      include: { _count: { select: { rolePermissions: true } } },
    });
    if (!permission) throw ExceptionHandler.notFound('PERMISSION_NOT_FOUND');
    if (permission._count.rolePermissions > 0) {
      throw ExceptionHandler.conflict('PERMISSION_ASSIGNED_TO_ONE_OR_MORE_ROLES');
    }
    await prisma.systemPermission.delete({ where: { id: permissionId } });
    return { success: true };
  }
}
