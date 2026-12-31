import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { UsersService } from '../users/users.Service.js';

import { EnsureUserDto } from './ensure-user.dto.js';
import type { AuthUserResponse } from './auth-users.types.js';
import { ExceptionHandler } from '../../common/exceptions/exception-handler.js';

@Controller('auth/users')
export class AuthUsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async get(@Query('email') email: string): Promise<AuthUserResponse | any> {
    const user = (await this.usersService.getByField(email)) as
      AuthUserResponse | any;

    if (!user) throw ExceptionHandler.notFound('USER_NOT_FOUND');

    return {
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      image: user.avatar,
      role: user.roleUsers[0]?.role.roleName,
    };
  }

  // This endpoint ensures that a user exists in the database. If the user does not exist, it creates a new user with the provided details.
  @Post('/ensure')
  async ensure(@Body() body: EnsureUserDto): Promise<AuthUserResponse | any> {
    try {
      return await this.usersService.ensureAuthUser(
        body.name,
        body.email,
        body.picture ?? null,
        body.provider ?? 'google',
        body.providerAccountId ?? body.email,
      );
    } catch (error: any) {
      if (error.code === 'P2002') {
        return await this.usersService.getByField(body.email);
      }
      throw ExceptionHandler.internal('FAILED_TO_ENSURE_USER');
    }
  }
}
