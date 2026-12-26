import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { UserId } from '../../../common/decorators/decorator-id.js';
import { PermissionManagementService } from './service/permission-management.service.js';
import { RoleManagementService } from './service/role-management.service.js';
import { RolePermissionService } from './service/role-permission.service.js';
import { UserRoleService } from './service/user-role.service.js';

@Controller('permissions/role-system')
export class RoleSystemController {
  constructor(
    private readonly roles: RoleManagementService,
    private readonly permissions: PermissionManagementService,
    private readonly userRoles: UserRoleService,
    private readonly rolePermissions: RolePermissionService,
  ) {}

  // Quản lý Role
  @Post('roles')
  createRole(
    @UserId() userId: string,
    @Body() body: { roleName: string; description?: string; isActive?: boolean },
  ) {
    return this.roles.create(userId, body);
  }

  @Get('roles')
  listRoles(@UserId() userId: string) {
    return this.roles.list(userId);
  }

  @Get('roles/:roleId')
  getRole(@UserId() userId: string, @Param('roleId', ParseIntPipe) roleId: number) {
    return this.roles.get(userId, roleId);
  }

  @Patch('roles/:roleId')
  updateRole(
    @UserId() userId: string,
    @Param('roleId', ParseIntPipe) roleId: number,
    @Body() body: { roleName?: string; description?: string; isActive?: boolean },
  ) {
    return this.roles.update(userId, roleId, body);
  }

  @Delete('roles/:roleId')
  deleteRole(@UserId() userId: string, @Param('roleId', ParseIntPipe) roleId: number) {
    return this.roles.delete(userId, roleId);
  }

  // Quản lý Permission
  @Post('permissions')
  createPermission(
    @UserId() userId: string,
    @Body() body: { permissionKey: string; description: string },
  ) {
    return this.permissions.create(userId, body);
  }

  @Get('permissions')
  listPermissions(@UserId() userId: string) {
    return this.permissions.list(userId);
  }

  @Patch('permissions/:permissionId')
  updatePermission(
    @UserId() userId: string,
    @Param('permissionId', ParseIntPipe) permissionId: number,
    @Body() body: { permissionKey?: string; description?: string },
  ) {
    return this.permissions.update(userId, permissionId, body);
  }

  @Delete('permissions/:permissionId')
  deletePermission(
    @UserId() userId: string,
    @Param('permissionId', ParseIntPipe) permissionId: number,
  ) {
    return this.permissions.delete(userId, permissionId);
  }

  // Phân quyền User
  @Get('users/:userUuid/roles')
  getUserRoles(@UserId() userId: string, @Param('userUuid') targetUserUuid: string) {
    return this.userRoles.list(userId, targetUserUuid);
  }

  @Post('users/:userUuid/roles')
  assignRole(
    @UserId() userId: string,
    @Param('userUuid') targetUserUuid: string,
    @Body() body: { roleId: number },
  ) {
    return this.userRoles.assign(userId, targetUserUuid, body.roleId);
  }

  @Patch('users/:userUuid/roles/:currentRoleId')
  changeUserRole(
    @UserId() userId: string,
    @Param('userUuid') targetUserUuid: string,
    @Param('currentRoleId', ParseIntPipe) currentRoleId: number,
    @Body() body: { roleId: number },
  ) {
    return this.userRoles.change(
      userId,
      targetUserUuid,
      currentRoleId,
      body.roleId,
    );
  }

  @Delete('users/:userUuid/roles/:roleId')
  revokeRole(
    @UserId() userId: string,
    @Param('userUuid') targetUserUuid: string,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    return this.userRoles.revoke(userId, targetUserUuid, roleId);
  }

  // Cấu hình Permission cho Role
  @Get('roles/:roleId/permissions')
  getRolePermissions(
    @UserId() userId: string,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    return this.rolePermissions.list(userId, roleId);
  }

  @Put('roles/:roleId/permissions')
  setRolePermissions(
    @UserId() userId: string,
    @Param('roleId', ParseIntPipe) roleId: number,
    @Body() body: { permissionIds: number[] },
  ) {
    return this.rolePermissions.set(userId, roleId, body.permissionIds);
  }

  @Post('roles/:roleId/permissions/:permissionId')
  addRolePermission(
    @UserId() userId: string,
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('permissionId', ParseIntPipe) permissionId: number,
  ) {
    return this.rolePermissions.add(userId, roleId, permissionId);
  }

  @Delete('roles/:roleId/permissions/:permissionId')
  removeRolePermission(
    @UserId() userId: string,
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('permissionId', ParseIntPipe) permissionId: number,
  ) {
    return this.rolePermissions.remove(userId, roleId, permissionId);
  }
}
