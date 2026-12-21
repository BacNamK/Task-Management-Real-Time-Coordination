import { Injectable } from '@nestjs/common';
import { prisma } from '../../infrastructure/database/prisma.client.js';

@Injectable()
export class RoleUserRepository {
  async findRoleUser(userId: bigint) {
    return await prisma.roleUserSys.findMany({
      where: { userId },
      select: {
        roleId: true,
        role: { select: { roleName: true } },
      },
    });
  }
}
