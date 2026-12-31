import { publicKey } from './auth.keys.js';
import { Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import type { Redis } from 'ioredis';

import { Injectable, NestMiddleware } from '@nestjs/common';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';
import { REDIS_CLIENT } from '../../infrastructure/redis/redis.constants.js';
import { Inject } from '@nestjs/common';

import { UsersRepository } from '../users/users.Repository.js';
import type { AuthUserRecord, RequestCustom } from './auth-users.types.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly usersRepository: UsersRepository,
    @Inject(REDIS_CLIENT) private readonly redisClient: Redis,
  ) {}

  async use(req: RequestCustom, res: Response, next: NextFunction) {
    const requestPath = (req.originalUrl || req.path).split('?')[0];
    if (requestPath === '/socket.io' || requestPath.startsWith('/socket.io/')) {
      next();
      return;
    }

    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw ExceptionHandler.unauthorized('NO_TOKEN_PROVIDED');
    }

    let payload: string | JwtPayload;
    try {
      payload = jwt.verify(token, publicKey, {
        algorithms: ['RS256'],
        issuer: 'nextjs-bff',
        audience: 'nestjs-api',
      });
    } catch {
      throw ExceptionHandler.unauthorized('INVALID_TOKEN_PROVIDED');
    }

    const isAuthRoute = /(?:^|\/)auth(?:\/|$)/.test(requestPath);

    if (!isAuthRoute) {
      const userUuid = req.get('User-Uuid');

      if (!userUuid) {
        throw ExceptionHandler.unauthorized('NO_USER_UUID_PROVIDED');
      }

      if (
        typeof payload === 'string' ||
        typeof payload.uuid !== 'string' ||
        payload.uuid !== userUuid
      ) {
        throw ExceptionHandler.unauthorized('USER_UUID_MISMATCH');
      }

      const cachedUser = await this.redisClient.get(`AuthUser:${userUuid}`);
      let user = cachedUser
        ? (JSON.parse(cachedUser) as AuthUserRecord)
        : null;

      if (!user) {
        user = ((await this.usersRepository.findUserByPublicUuid(userUuid)) ||
          null) as AuthUserRecord | null;
        await this.redisClient.set(
          `AuthUser:${userUuid}`,
          JSON.stringify(serializeBigInt(user)),
          'EX',
          60 * 5,
        );
      }

      if (!user) {
        throw ExceptionHandler.unauthorized('USER_NOT_FOUND');
      }
      req.user = user;
    }

    next();
  }
}
