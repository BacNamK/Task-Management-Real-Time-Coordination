import { Injectable } from '@nestjs/common';
import { prisma } from '../../infrastructure/database/prisma.client.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';
@Injectable()
export class UsersRepository {
  constructor() {}

  async inforUser(userUuid: string) {
    return await prisma.user.findUnique({
      where: { uuid: userUuid },
      select: {
        id: true,
        name: true,
        uuid: true,
        roleUsers: { select: { role: { select: { roleName: true } } } },
      },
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
      select: { name: true, avatar: true, id: true, uuid: true },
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
        throw ExceptionHandler.internal(
          'SYSTEM_ROLE_USER_MISSING_RUN_PRISMA_SEED',
        );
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
