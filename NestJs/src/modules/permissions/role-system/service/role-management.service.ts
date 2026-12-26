import { ExceptionHandler } from '../../../../common/exceptions/exception-handler.js';
import {
  Injectable,
} from '@nestjs/common';
import { prisma } from '../../../../infrastructure/database/prisma.client.js';

@Injectable()
export class RoleManagementService {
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
    return prisma.role.findMany({
      include: {
        rolePermissions: { include: { permission: true } },
        _count: { select: { roleUsers: true } },
      },
      orderBy: { roleName: 'asc' },
    });
  }

  async get(userUuid: string, roleId: number) {
    await this.authorize(userUuid);
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: { rolePermissions: { include: { permission: true } } },
    });
    if (!role) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    return role;
  }

  async create(
    userUuid: string,
    body: { roleName: string; description?: string; isActive?: boolean },
  ) {
    await this.authorize(userUuid);
    try {
      return await prisma.role.create({
        data: {
          roleName: body.roleName,
          description: body.description ?? '',
          isActive: body.isActive ?? true,
        },
      });
    } catch {
      throw ExceptionHandler.conflict('ROLE_NAME_ALREADY_EXISTS');
    }
  }

  async update(
    userUuid: string,
    roleId: number,
    body: { roleName?: string; description?: string; isActive?: boolean },
  ) {
    await this.authorize(userUuid);
    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    try {
      return await prisma.role.update({ where: { id: roleId }, data: body });
    } catch {
      throw ExceptionHandler.conflict('ROLE_NAME_ALREADY_EXISTS');
    }
  }

  async delete(userUuid: string, roleId: number) {
    await this.authorize(userUuid);
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: { _count: { select: { roleUsers: true } } },
    });
    if (!role) throw ExceptionHandler.notFound('ROLE_NOT_FOUND');
    if (role.isSystem || role._count.roleUsers > 0) {
      throw ExceptionHandler.conflict('SYSTEM_OR_ASSIGNED_ROLES_CANNOT_BE_DELETED');
    }
    await prisma.role.delete({ where: { id: roleId } });
    return { success: true };
  }
}
