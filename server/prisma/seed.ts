/// <reference types="node" />
import * as path from "path";
import * as dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

import * as bcrypt from "bcryptjs";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";

// Resolve to an ABSOLUTE path so seed, server and migrations all hit the same file.
// DATABASE_URL is relative to the package root (server/), which is the cwd for every
// npm script here - NOT relative to this file's directory.
const raw = process.env.DATABASE_URL?.replace(/^file:/, "") ?? "prisma/dev.db";
const dbFile = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw);

console.log("📁 Seeding against:", dbFile);

const adapter = new PrismaLibSql({ url: `file:${dbFile}` });
const prisma = new PrismaClient({ adapter });
async function main() {
    console.log("🌱 Starting complete HRMS database seeding sequence...");

    // =========================================================================
    // NATIVE CONNECTION VERIFICATION PING
    // =========================================================================
    try {
        // Fire a raw SQL ping to verify the underlying driver configuration is alive
        await prisma.$queryRaw`SELECT 1`;
        console.log("📡 [DATABASE CONNECTION SUCCESS]: LibSQL SQLite engine connected smoothly.");
    } catch (connError: any) {
        console.error("❌ [DATABASE CONNECTION FAILURE]: Driver validation failed.");
        throw new Error(`Could not access storage layer: ${connError.message}`);
    }

    // 1. Wipe old cascading logs to guarantee pristine testing iterations
    console.log("🧹 Flushing existing relational database data...");
    await prisma.rolePermission.deleteMany({});
    await prisma.userRole.deleteMany({});
    await prisma.permission.deleteMany({});
    await prisma.role.deleteMany({});
    await prisma.attendance.deleteMany({});
    await prisma.leaveRequest.deleteMany({});
    await prisma.hRProfile.deleteMany({});
    await prisma.employeeProfile.deleteMany({});
    await prisma.user.deleteMany({});

    // 2. Seed system authorization access management categories
    const adminRole = await prisma.role.create({ data: { name: "ADMIN" } });
    const employeeRole = await prisma.role.create({ data: { name: "EMPLOYEE" } });
    console.log("✅ Application framework core Roles created: [ADMIN, EMPLOYEE].");

    const permissionsList = [
        "profile:edit_all",
        "attendance:view_all",
        "leave:approve",
        "employee:profile_view"
    ];

    const permissionRecords: Record<string, any> = {};
    for (const pName of permissionsList) {
        permissionRecords[pName] = await prisma.permission.create({ data: { name: pName } });
    }
    console.log(`✅ System Permissions mapped successfully: [${permissionsList.join(", ")}].`);

    // 3. Map system access configuration layers
    for (const pName of permissionsList) {
        await prisma.rolePermission.create({
            data: { roleId: adminRole.id, permissionId: permissionRecords[pName].id }
        });
    }
    await prisma.rolePermission.create({
        data: { roleId: employeeRole.id, permissionId: permissionRecords["employee:profile_view"].id }
    });
    console.log("✅ Dynamic security matrix structures linked to systemic RBAC definitions.");

    // 4. Seed default Master Admin parameters matching the schema structures
    const adminPasswordHash = await bcrypt.hash("AdminSecurePassword123!", 10);
    const adminUser = await prisma.user.create({
        data: {
            employeeId: "OIADMIN20260001",
            email: "hr.admin@dayflow.com",
            passwordHash: adminPasswordHash
        }
    });

    await prisma.userRole.create({ data: { userId: adminUser.id, roleId: adminRole.id } });

    // Explicitly binds required non-nullable schema parameters for HR table types
    await prisma.hRProfile.create({
        data: {
            userId: adminUser.id,
            department: "Global Human Resource Operations",
            officeLocation: "HQ Building Alpha - Floor 4"
        }
    });
    console.log("✅ Master Administrator authentication profile accounts built.");

    // 5. Seed a mock standard employee to provide immediate lookup metrics for Postman
    const employeePasswordHash = await bcrypt.hash("EmployeePass2026!", 10);
    const testEmployee = await prisma.user.create({
        data: {
            employeeId: "OIJODO20260001",
            email: "john.doe@dayflow.com",
            passwordHash: employeePasswordHash
        }
    });

    await prisma.userRole.create({ data: { userId: testEmployee.id, roleId: employeeRole.id } });

    // Explicitly binds required non-nullable schema fields for standard Employee profile types
    await prisma.employeeProfile.create({
        data: {
            userId: testEmployee.id,
            address: "Suite 101 Innovation Park, Tech Hub",
            phone: "+91-9876543210",
            salaryStructure: "Base: 45000, Allowances: 7500, Deductions: 2000"
        }
    });
    console.log("✅ Mock Employee account profile built.");

    // 6. Preload mock tracking events matching the business engine definitions
    await prisma.attendance.create({
        data: {
            userId: testEmployee.id,
            date: new Date(),
            checkIn: new Date(new Date().setHours(9, 0, 0)),
            checkOut: new Date(new Date().setHours(17, 30, 0)),
            status: "PRESENT"
        }
    });

    await prisma.leaveRequest.create({
        data: {
            userId: testEmployee.id,
            leaveType: "SICK",
            startDate: new Date(new Date().setDate(new Date().getDate() + 5)),
            endDate: new Date(new Date().setDate(new Date().getDate() + 7)),
            status: "PENDING",
            remarks: "Requires routine dental extraction checkup sequence.",
            hrComments: null
        }
    });
    console.log("✅ Active functional domain historical telemetry records populated.");

    console.log("\n🚀 ======================================================");
    console.log("🏆 DATABASE SEEDING PROCESS COMPLETED SUCCESSFULLY!");
    console.log("👉 Admin Log In:");
    console.log("   📧 ID / Email: hr.admin@dayflow.com");
    console.log("   🔑 Password:   AdminSecurePassword123!");
    console.log("👉 Employee Log In:");
    console.log("   📧 ID / Email: john.doe@dayflow.com  OR  OIJODO20260001");
    console.log("   🔑 Password:   EmployeePass2026!");
    console.log("======================================================\n");
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error("❌ Critical Seeding Pipeline error:", e);
        // Disconnect BEFORE exiting - process.exit() skips any pending .finally()
        await prisma.$disconnect();
        process.exit(1);
    });
