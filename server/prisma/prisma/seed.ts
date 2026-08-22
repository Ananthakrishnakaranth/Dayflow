import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Starting database seeding sequence...");

    // 1. Create Core Application Roles
    const adminRole = await prisma.role.upsert({
        where: { name: "ADMIN" },
        update: {},
        create: { name: "ADMIN" },
    });

    const employeeRole = await prisma.role.upsert({
        where: { name: "EMPLOYEE" },
        update: {},
        create: { name: "EMPLOYEE" },
    });

    console.log("✅ Roles initialized: ADMIN, EMPLOYEE");

    // 2. Create Granular System Permissions
    const permissionsList = [
        "profile:edit_all",
        "attendance:view_all",
        "leave:approve",
        "payroll:manage",
        "employee:profile_view"
    ];

    const permissionRecords: Record<string, any> = {};
    for (const pName of permissionsList) {
        permissionRecords[pName] = await prisma.permission.upsert({
            where: { name: pName },
            update: {},
            create: { name: pName },
        });
    }
    console.log(`✅ ${permissionsList.length} permissions mapped to system memory.`);

    // 3. Map Permissions to Admin Role (Admins get all access)
    for (const pName of permissionsList) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: adminRole.id,
                    permissionId: permissionRecords[pName].id,
                },
            },
            update: {},
            create: {
                roleId: adminRole.id,
                permissionId: permissionRecords[pName].id,
            },
        });
    }

    // 4. Map View Permission to Employee Role (Employees get restricted access)
    await prisma.rolePermission.upsert({
        where: {
            roleId_permissionId: {
                roleId: employeeRole.id,
                permissionId: permissionRecords["employee:profile_view"].id,
            },
        },
        update: {},
        create: {
            roleId: employeeRole.id,
            permissionId: permissionRecords["employee:profile_view"].id,
        },
    });
    console.log("✅ RBAC maps established successfully.");

    // 5. Build Seed Admin Core Account
    const adminPassword = await bcrypt.hash("AdminSecurePassword123!", 10);
    const adminUser = await prisma.user.upsert({
        where: { email: "hr.admin@dayflow.com" },
        update: {},
        create: {
            employeeId: "EMP-00001",
            email: "hr.admin@dayflow.com",
            passwordHash: adminPassword,
        },
    });

    // Assign Admin Role to User
    await prisma.userRole.upsert({
        where: {
            userId_roleId: {
                userId: adminUser.id,
                roleId: adminRole.id,
            },
        },
        update: {},
        create: {
            userId: adminUser.id,
            roleId: adminRole.id,
        },
    });

    // Create HR Extra Details Profile
    await prisma.hRProfile.upsert({
        where: { userId: adminUser.id },
        update: {},
        create: {
            userId: adminUser.id,
            department: "Corporate HR Team",
            officeLocation: "HQ Building A - 4th Floor",
        },
    });

    console.log("🚀 Database successfully seeded! Default Admin Account:");
    console.log("   📧 Email: hr.admin@dayflow.com");
    console.log("   🔑 Password: AdminSecurePassword123!");
}

main()
    .catch((e) => {
        console.error("❌ Seeding execution failed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
