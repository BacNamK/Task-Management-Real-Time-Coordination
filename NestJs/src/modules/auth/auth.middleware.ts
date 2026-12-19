import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { readFileSync } from 'node:fs';
import { join } from 'path';
import { UsersRepository } from '../users/users.Repository.js';
const publicKey = readFileSync(
  join(process.cwd(), 'keys', 'public.pem'),
  'utf8',
);

export type RequestCustom = Request & {
  userId: string;
};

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
      throw new UnauthorizedException('NO_TOKEN_PROVIDED');
    }

    let payload: string | jwt.JwtPayload;
    try {
      payload = jwt.verify(token, publicKey, {
        algorithms: ['RS256'],
        issuer: 'nextjs-bff',
        audience: 'nestjs-api',
      });
    } catch {
      res.status(401).json({ message: 'INVALID_TOKEN_PROVIDED' });
      return;
    }

    const isAuthRoute = /(?:^|\/)auth(?:\/|$)/.test(requestPath);

    if (!isAuthRoute) {
      const userId = req.get('User-Uuid');
      if (!userId) {
        throw new UnauthorizedException('NO_USER_UUID_PROVIDED');
      }
      if (
        typeof payload === 'string' ||
        typeof payload.uuid !== 'string' ||
        payload.uuid !== userId
      ) {
        res.status(401).json({ message: 'USER_UUID_MISMATCH' });
        return;
      }
      const user = await this.usersRepository.returnId(userId);
      if (!user) {
        res.status(401).json({ message: 'USER_NOT_FOUND' });
        return;
      }
      req.userId = user.id.toString();
    }

    next();
  }
}
