import { prisma } from '../../../infrastructure/database/prisma.client.js';

export class RoleUserRp {
  constructor() {}
  async findRoleUser(userId: number) {
    return await prisma.roleUserSys.findUnique({
      where: { userId },
      select: { roleId: true },
    });
  }
}
