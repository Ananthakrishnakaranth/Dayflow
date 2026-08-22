import { PrismaClient } from "@prisma/client";

const PERMISSIONS = [
    "profile:edit_all",
    "attendance:view_all",
    "leave:approve",
    "employee:profile_view",
    "leave:view_all",
    "leave:manage_allocation",
];

const ADMIN_PERMISSIONS = PERMISSIONS;
const EMPLOYEE_PERMISSIONS = ["employee:profile_view"];

export async function seedRolesAndPermissions(prisma: PrismaClient) {
    const adminRole = await prisma.role.upsert({ where: { name: "ADMIN" }, update: {}, create: { name: "ADMIN" } });
    const employeeRole = await prisma.role.upsert({ where: { name: "EMPLOYEE" }, update: {}, create: { name: "EMPLOYEE" } });

    const permissionRecords: Record<string, { id: string }> = {};
    for (const name of PERMISSIONS) {
        permissionRecords[name] = await prisma.permission.upsert({ where: { name }, update: {}, create: { name } });
    }

    for (const name of ADMIN_PERMISSIONS) {
        await prisma.rolePermission.upsert({
            where: { roleId_permissionId: { roleId: adminRole.id, permissionId: permissionRecords[name].id } },
            update: {},
            create: { roleId: adminRole.id, permissionId: permissionRecords[name].id },
        });
    }

    for (const name of EMPLOYEE_PERMISSIONS) {
        await prisma.rolePermission.upsert({
            where: { roleId_permissionId: { roleId: employeeRole.id, permissionId: permissionRecords[name].id } },
            update: {},
            create: { roleId: employeeRole.id, permissionId: permissionRecords[name].id },
        });
    }

    return { adminRole, employeeRole };
}
