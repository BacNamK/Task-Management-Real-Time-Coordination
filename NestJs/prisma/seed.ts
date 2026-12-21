// prisma/seed.ts
import { prisma } from '../src/lib/prisma.Client.js';

async function main() {
  console.log('Đang khởi tạo dữ liệu mẫu...');

  const permissions = [
    { name: 'RESTRICTED', description: 'Quyền hạn chế' },
    { name: 'READ', description: 'Quyền chỉ đọc' },
    { name: 'EDIT', description: 'Quyền chỉnh sửa' },
    { name: 'FULL_ACCESS', description: 'Toàn quyền' },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: { description: permission.description },
      create: permission,
    });
  }

  const roles = [
    { roleName: 'ADMIN', description: 'Quản trị viên' },
    { roleName: 'MODER', description: 'Điều hành viên' },
    { roleName: 'USER', description: 'Người dùng' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { roleName: role.roleName },
      update: { description: role.description, isSystem: true },
      create: { ...role, isSystem: true },
    });
  }

  const systemPermissions = [
    { permissionKey: 'user.read', description: 'Xem thông tin người dùng' },
    { permissionKey: 'user.manage', description: 'Quản lý người dùng' },
    { permissionKey: 'project.create', description: 'Tạo project' },
    { permissionKey: 'project.update', description: 'Cập nhật project' },
  ];

  for (const permission of systemPermissions) {
    await prisma.systemPermission.upsert({
      where: { permissionKey: permission.permissionKey },
      update: { description: permission.description },
      create: permission,
    });
  }

  const rolePermissions: Record<string, string[]> = {
    ADMIN: systemPermissions.map(({ permissionKey }) => permissionKey),
    MODER: ['user.read', 'project.create', 'project.update'],
    USER: ['project.update'],
  };

  for (const [roleName, permissionKeys] of Object.entries(rolePermissions)) {
    const role = await prisma.role.findUniqueOrThrow({ where: { roleName } });
    for (const permissionKey of permissionKeys) {
      const permission = await prisma.systemPermission.findUniqueOrThrow({
        where: { permissionKey },
      });
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: role.id, permissionId: permission.id },
        },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  console.log('Quyền mẫu đã được tạo:', permissions.map(({ name }) => name));
  console.log('Vai trò mẫu đã được tạo:', roles.map(({ roleName }) => roleName));
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
