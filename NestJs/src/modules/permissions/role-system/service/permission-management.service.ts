import { ExceptionHandler } from '../../../../common/exceptions/exception-handler.js';
import {
  Injectable,
} from '@nestjs/common';
import { prisma } from '../../../../infrastructure/database/prisma.client.js';

@Injectable()
export class PermissionManagementService {
  private async authorize(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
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

  async list(userId: string) {
    await this.authorize(userId);
    return prisma.permission.findMany({
      orderBy: { permissionKey: 'asc' },
    });
  }

  async create(
    userId: string,
    body: { permissionKey: string; description: string; scope?: `systems` | `projects` },
  ) {
    await this.authorize(userId);
    try {
      return await prisma.permission.create({
        data: { ...body, scope: body.scope ?? 'systems' },
      });
    } catch {
      throw ExceptionHandler.conflict('PERMISSION_KEY_ALREADY_EXISTS');
    }
  }

  async update(
    userId: string,
    permissionId: number,
    body: { permissionKey?: string; description?: string; scope?: `systems` | `projects` },
  ) {
    await this.authorize(userId);
    const permission = await prisma.permission.findUnique({
      where: { id: permissionId },
    });
    if (!permission) throw ExceptionHandler.notFound('PERMISSION_NOT_FOUND');
    try {
      return await prisma.permission.update({
        where: { id: permissionId },
        data: body,
      });
    } catch {
      throw ExceptionHandler.conflict('PERMISSION_KEY_ALREADY_EXISTS');
    }
  }

  async delete(userId: string, permissionId: number) {
    await this.authorize(userId);
    const permission = await prisma.permission.findUnique({
      where: { id: permissionId },
      include: { _count: { select: { rolePermissions: true } } },
    });
    if (!permission) throw ExceptionHandler.notFound('PERMISSION_NOT_FOUND');
    if (permission._count.rolePermissions > 0) {
      throw ExceptionHandler.conflict('PERMISSION_ASSIGNED_TO_ONE_OR_MORE_ROLES');
    }
    await prisma.permission.delete({ where: { id: permissionId } });
    return { success: true };
  }
}

