import { prisma } from '../src/infrastructure/database/prisma.client.js';

const projectPermissions = [
  { permissionKey: 'RESTRICTED', description: 'Quyền hạn chế' },
  { permissionKey: 'READ', description: 'Quyền chỉ đọc' },
  { permissionKey: 'EDIT', description: 'Quyền chỉnh sửa' },
  { permissionKey: 'FULL_ACCESS', description: 'Toàn quyền' },
];

const systemPermissions = [
  { permissionKey: 'user.read', description: 'Xem thông tin người dùng' },
  { permissionKey: 'user.manage', description: 'Quản lý người dùng' },
  { permissionKey: 'project.create', description: 'Tạo project' },
  { permissionKey: 'project.update', description: 'Cập nhật project' },
];

const roles = [
  { roleName: 'ADMIN', description: 'Quản trị viên' },
  { roleName: 'MODER', description: 'Điều hành viên' },
  { roleName: 'USER', description: 'Người dùng' },
];

async function main() {
  console.log('Đang khởi tạo dữ liệu mẫu...');

  for (const item of projectPermissions) {
    const permission = await prisma.permission.upsert({
      where: { permissionKey: item.permissionKey },
      update: { description: item.description, scope: 'projects' },
      create: { ...item, scope: 'projects' },
    });

    await prisma.projectPermission.upsert({
      where: { permissionId: permission.id },
      update: {},
      create: { permissionId: permission.id },
    });
  }

  for (const item of systemPermissions) {
    await prisma.permission.upsert({
      where: { permissionKey: item.permissionKey },
      update: { description: item.description, scope: 'systems' },
      create: { ...item, scope: 'systems' },
    });
  }

  for (const item of roles) {
    await prisma.role.upsert({
      where: { roleName: item.roleName },
      update: { description: item.description, isSystem: true },
      create: { ...item, isSystem: true },
    });
  }

  const grants: Record<string, string[]> = {
    ADMIN: systemPermissions.map(({ permissionKey }) => permissionKey),
    MODER: ['user.read', 'project.create', 'project.update'],
    USER: ['project.update'],
  };

  for (const [roleName, permissionKeys] of Object.entries(grants)) {
    const role = await prisma.role.findUniqueOrThrow({ where: { roleName } });
    const permissions = await prisma.permission.findMany({
      where: {
        permissionKey: { in: permissionKeys },
        scope: 'systems',
      },
      select: { id: true },
    });

    await prisma.$transaction([
      ...permissions.map(({ id: permissionId }) =>
        prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: { roleId: role.id, permissionId },
          },
          update: {},
          create: { roleId: role.id, permissionId },
        }),
      ),
    ]);
  }

  console.log('Đã seed permission, project_permission, role và role_permission.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
