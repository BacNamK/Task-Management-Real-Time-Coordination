import { Module } from '@nestjs/common';
import { RoleUserRepository } from './role-user.repository.js';
import { RoleSystemController } from './role-system/role-system.controller.js';
import { PermissionManagementService } from './role-system/service/permission-management.service.js';
import { RoleManagementService } from './role-system/service/role-management.service.js';
import { RolePermissionService } from './role-system/service/role-permission.service.js';
import { UserRoleService } from './role-system/service/user-role.service.js';

@Module({
  controllers: [RoleSystemController],
  providers: [
    RoleUserRepository,
    RoleManagementService,
    PermissionManagementService,
    UserRoleService,
    RolePermissionService,
  ],
  exports: [
    RoleUserRepository,
    RoleManagementService,
    PermissionManagementService,
    UserRoleService,
    RolePermissionService,
  ],
})
export class PermissionsModule {}
