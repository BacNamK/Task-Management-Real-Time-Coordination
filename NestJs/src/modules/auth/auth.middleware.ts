import { Injectable, NestMiddleware } from '@nestjs/common';
import { Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';

import { publicKey } from './auth.keys.js';
import { UsersRepository } from '../users/users.Repository.js';
import type { RequestCustom } from './auth-users.types.js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly usersRepository: UsersRepository) {}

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
        res.status(401).json({ message: 'USER_UUID_MISMATCH' });
        return;
      }
      const user = await this.usersRepository.inforUser(userUuid);
      if (!user) {
        throw ExceptionHandler.unauthorized('USER_NOT_FOUND');
      }
      req.user = user;
    }

    next();
  }
}
