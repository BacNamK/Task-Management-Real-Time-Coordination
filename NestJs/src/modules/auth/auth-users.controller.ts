import { Body, Controller, Get, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UsersRepository } from '../users/users.Repository.js';
import { EnsureUserDto } from './ensure-user.dto.js';
import type { AuthUserRecord, AuthUserResponse } from './auth-users.types.js';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';

@Controller('auth/users')
export class AuthUsersController {
  constructor(private readonly usersRepository: UsersRepository) {}

  @Get()
  async get(@Query('email') email: string): Promise<AuthUserResponse | any> {
    const user = await this.usersRepository.findPublicByEmail(email);

    if (!user) throw ExceptionHandler.notFound('USER_NOT_FOUND');

    return {
      uuid: user.uuid,
      name: user.name,
      image: user.avatar,
      role: user.roleUsers[0]?.role.roleName,
    };
  }

  // This endpoint ensures that a user exists in the database. If the user does not exist, it creates a new user with the provided details.
  @Post('/ensure')
  async ensure(@Body() body: EnsureUserDto): Promise<AuthUserResponse | any> {
    try {
      return await this.usersRepository.ensurePublic(
        body.name,
        body.email,
        body.picture ?? null,
        body.provider,
        body.providerAccountId,
      );
    } catch (error: any) {
      if (error.code === 'P2002') {
        return await this.usersRepository.findPublicByEmail(body.email);
      }
      throw ExceptionHandler.internal('FAILED_TO_ENSURE_USER');
    }
  }
}
