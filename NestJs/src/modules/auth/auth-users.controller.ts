import { Body, Controller, Get, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UsersRepository } from '../users/users.Repository.js';
import { EnsureUserDto } from './ensure-user.dto.js';
import type { AuthUserRecord, AuthUserResponse } from './auth-users.types.js';

@Controller('auth/users')
export class AuthUsersController {
  constructor(private readonly usersRepository: UsersRepository) {}

  @Get()
  async get(
    @Query('email') email: string,
    @Res() res: Response,
  ): Promise<AuthUserResponse | any> {
    const serializedUser = await this.usersRepository.findUserByEmail(email);
    const user = JSON.parse(serializedUser) as AuthUserRecord | null;

    if (!user) return res.status(404).json({ message: 'USER_NOT_FOUND' });

    return {
      uuid: user.uuid,
      name: user.name,
      image: user.avatar,
      role: user.roleUsers[0]?.role.roleName,
    };
  }

  // This endpoint ensures that a user exists in the database. If the user does not exist, it creates a new user with the provided details.
  @Post('/ensure')
  async ensure(
    @Body() body: EnsureUserDto,
    @Res() res: Response,
  ): Promise<AuthUserResponse | any> {
    try {
      const serializedUser = await this.usersRepository.ensureUser(
        body.name,
        body.email,
        body.picture ?? null,
      );

      return formatResponse(serializedUser);
    } catch (error: any) {
      if (error.code === 'P2002') {
        await this.usersRepository
          .findUserByEmail(body.email)
          .then((serializedUser) => {
            return formatResponse(serializedUser);
          });

        return res.status(500).json({ message: 'FAILED_TO_ENSURE_USER' });
      }
    }
  }
}

const formatResponse = (serializedUser: string): AuthUserResponse => {
  const user = JSON.parse(serializedUser) as AuthUserRecord;
  return {
    uuid: user.uuid,
    name: user.name,
    image: user.avatar,
    role: user.roleUsers[0]?.role.roleName,
  };
};
