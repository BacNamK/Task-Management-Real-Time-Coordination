import { Injectable } from '@nestjs/common';
import { prisma } from '../../infrastructure/database/prisma.client.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Injectable()
export class UsersRepository {
  constructor() {}

  async returnId(userUuid: string) {
    return await prisma.user.findUnique({
      where: { uuid: userUuid },
      select: { id: true },
    });
  }

  async findById(userId: string) {
    return await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        name: true,
        avatar: true,
      },
    });
  }

  async findUserByName(name: string) {
    return await prisma.user.findUnique({
      where: { name },
      select: { name: true, avatar: true, uuid: true },
    });
  }
  async findUserByEmail(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        uuid: true,
        name: true,
        avatar: true,
        roleUsers: {
          select: {
            role: {
              select: { roleName: true },
            },
          },
        },
      },
    });
    return serializeBigInt(user);
  }

  async ensureUser(name: string, email: string, avatar: string | null) {
    const user = await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: { name, email, avatar },
      });

      const defaultRole = await tx.role.findUnique({
        where: { roleName: 'USER' },
        select: { id: true },
      });
      if (!defaultRole) {
        throw new Error('System role USER is missing. Run the Prisma seed first.');
      }

      await tx.roleUserSys.create({
        data: {
          userId: (await tx.user.findUnique({ where: { email } }))!.id,
          roleId: defaultRole.id,
        },
      });

      return tx.user.findUnique({
        where: { email },
        select: {
          uuid: true,
          name: true,
          avatar: true,
          roleUsers: { select: { role: { select: { roleName: true } } } },
        },
      });
    });
    return serializeBigInt(user);
  }
}
