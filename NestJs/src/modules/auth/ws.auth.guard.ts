// ws-auth.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';

import jwt from 'jsonwebtoken';
import { Socket } from 'socket.io';
import type { JwtPayload } from 'jsonwebtoken';

import { publicKey } from './auth.keys.js';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';
import { UsersRepository } from '../users/users.Repository.js';
import type { AuthUserRecord } from './auth-users.types.js';

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(private readonly usersRepository: UsersRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'ws') {
      return true;
    }

    const client: Socket = context.switchToWs().getClient<Socket>();
    if (typeof client.data.user?.userId !== 'string') {
      throw ExceptionHandler.websocket('UNAUTHENTICATED_SOCKET');
    }

    return true;
  }

  async use(client: Socket, next: (error?: Error) => void): Promise<void> {
    try {
      await this.authenticate(client);
      next();
    } catch (error) {
      next(
        new Error(
          error instanceof WsException ? error.message : 'INVALID_TOKEN',
        ),
      );
    }
  }

  private async authenticate(client: Socket): Promise<void> {
    const token = client.handshake.auth?.token || client.handshake.query?.token;

    if (typeof token !== 'string') {
      throw ExceptionHandler.websocket('TOKEN_NOT_FOUND');
    }

    let payload: JwtPayload;
    try {
      const verified = jwt.verify(token, publicKey, {
        algorithms: ['RS256'],
        issuer: 'nextjs-bff',
        audience: 'nestjs-websocket',
      });
      if (typeof verified === 'string') {
        throw ExceptionHandler.websocket('INVALID_TOKEN');
      }
      payload = verified;
    } catch {
      throw ExceptionHandler.websocket('INVALID_TOKEN');
    }

    if (
      payload.tokenUse !== 'websocket' ||
      typeof payload.userUuid !== 'string' ||
      payload.sub !== payload.userUuid
    ) {
      throw ExceptionHandler.websocket('INVALID_TOKEN');
    }

    const user = (await this.usersRepository.findUserByPublicUuid(
      payload.userUuid,
    )) as AuthUserRecord;
    if (!user) {
      throw ExceptionHandler.websocket('INVALID_TOKEN');
    }
    client.data.user = { ...payload, userId: user.id.toString() };
  }
}
