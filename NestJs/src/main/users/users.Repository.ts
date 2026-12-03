import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../../lib/prisma.Client.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Injectable()
export class UsersRepository {
  constructor() {}

  async recordLogin(email: string, provider: string, providerAccountId: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) throw new NotFoundException('USER_NOT_FOUND');

    const now = new Date();
    const expiredAt = new Date(now);
    expiredAt.setMonth(expiredAt.getMonth() + 1);

    await prisma.$transaction([
      prisma.session.upsert({
        where: { userId: user.id },
        create: { userId: user.id, createdAt: now, expiredAt },
        update: { createdAt: now, expiredAt, isBanned: false },
      }),
      prisma.oAuthAccount.upsert({
        where: {
          provider_providerAccountId: { provider, providerAccountId },
        },
        create: { userId: user.id, provider, providerAccountId },
        update: { userId: user.id },
      }),
    ]);
  }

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
      select: { name: true, avatar: true, uuid: true, id: true },
    });
  }
  async findUserByEmail(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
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
    return serializeBigInt(user);
  }

  async ensureUser(name: string, email: string, avatar: string | null) {
    const user = await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: { name, email, avatar },
      });

      return tx.user.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          roleUsers: { select: { role: { select: { roleName: true } } } },
        },
      });
    });
    return serializeBigInt(user);
  }
  async createUser(name: string, email: string, image: string) {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        avatar: image,
      },
    });

    await prisma.roleUserSys.create({
      data: {
        userId: user.id,
        // Vai trò member id : 1
        roleId: 1,
      },
    });
  }
}
