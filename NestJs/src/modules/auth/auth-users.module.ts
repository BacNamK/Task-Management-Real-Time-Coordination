import { Module } from '@nestjs/common';
import { UsersRepository } from '../users/users.Repository.js';
import { AuthUsersController } from './auth-users.controller.js';

@Module({
  controllers: [AuthUsersController],
  providers: [UsersRepository],
})
export class AuthUsersModule {}
