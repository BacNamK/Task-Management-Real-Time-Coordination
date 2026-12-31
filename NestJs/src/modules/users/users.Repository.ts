import { Injectable } from '@nestjs/common';
import { prisma } from '../../infrastructure/database/prisma.client.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';
@Injectable()
export class UsersRepository {
  constructor() {}

  async findUserByPublicUuid(userUuid: string) {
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

  async findUserByInternalId(internalUserId: string) {
    return await prisma.user.findUnique({
      where: { id: BigInt(internalUserId) },
      select: {
        name: true,
        avatar: true,
      },
    });
  }

  async findByName(name: string) {
    return await prisma.user.findUnique({
      where: { name },
      select: { name: true, avatar: true, id: true, uuid: true },
    });
  }
  async findAuthUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
      select: {
        uuid: true,
        name: true,
        email: true,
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
  }

  async ensureAuthUser(
    name: string,
    email: string,
    avatar: string | null,
    provider: string,
    providerAccountId: string,
  ) {
    return prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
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
          userId: createdUser.id,
          roleId: defaultRole.id,
        },
      });

      await tx.session.create({
        data: {
          userId: createdUser.id,
          expiredAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        },
      });

      await tx.oAuthAccount.create({
        data: {
          userId: createdUser.id,
          provider,
          providerAccountId,
        },
      });

      await tx.project.create({
        data: {
          name: `Workspaces for ${name}`,
          ownerId: createdUser.id,
          isSpecial: true,
        },
      });

      return tx.user.findUnique({
        where: { id: createdUser.id },
        select: {
          id: true,
          uuid: true,
          name: true,
          email: true,
          avatar: true,
          roleUsers: { select: { role: { select: { roleName: true } } } },
        },
      });
    });
  }
}
