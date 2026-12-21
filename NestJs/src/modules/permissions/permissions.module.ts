import { Module } from '@nestjs/common';
import { RoleUserRepository } from './role-user.repository.js';

@Module({
  providers: [RoleUserRepository],
  exports: [RoleUserRepository],
})
export class PermissionsModule {}
