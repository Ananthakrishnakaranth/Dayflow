/// <reference types="node" />
import * as path from "path";
import * as dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

import * as bcrypt from "bcryptjs";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";
import { seedRolesAndPermissions } from "../src/lib/rbacSeed";
import { seedDefaultPayrollConfig } from "../src/lib/payrollSeed";

const raw = process.env.DATABASE_URL?.replace(/^file:/, "") ?? "prisma/dev.db";
const dbFile = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw);

console.log("📁 Seeding against:", dbFile);

const adapter = new PrismaLibSql({ url: `file:${dbFile}` });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🌱 Starting complete HRMS database seeding sequence...");

    await prisma.$queryRaw`SELECT 1`;
    console.log("📡 [DATABASE CONNECTION SUCCESS]: LibSQL SQLite engine connected smoothly.");

    console.log("🧹 Flushing existing relational database data...");
    await prisma.timeOffAllocation.deleteMany({});
    await prisma.leaveRequest.deleteMany({});
    await prisma.attendance.deleteMany({});
    await prisma.skill.deleteMany({});
    await prisma.certification.deleteMany({});
    await prisma.employeeSalary.deleteMany({});
    await prisma.profile.deleteMany({});
    await prisma.userRole.deleteMany({});
    await prisma.rolePermission.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.permission.deleteMany({});
    await prisma.role.deleteMany({});
    await prisma.salaryComponentConfig.deleteMany({});
    await prisma.payrollSettings.deleteMany({});
    await prisma.company.deleteMany({});

    const { adminRole, employeeRole } = await seedRolesAndPermissions(prisma);
    console.log("✅ Roles and permissions seeded.");

    const company = await prisma.company.create({
        data: { name: "Odoo India", code: "OI", logoUrl: null },
    });
    console.log("✅ Default Company created: Odoo India (OI).");

    await seedDefaultPayrollConfig(prisma, company.id);
    console.log("✅ Default payroll policy (salary components, PF, tax) seeded.");

    const adminPasswordHash = await bcrypt.hash("AdminSecurePassword123!", 10);
    const adminUser = await prisma.user.create({
        data: {
            companyId: company.id,
            employeeId: "OIADMIN20260001",
            firstName: "HR",
            lastName: "Admin",
            email: "hr.admin@dayflow.com",
            passwordHash: adminPasswordHash,
            mustChangePassword: false,
            userRoles: { create: { roleId: adminRole.id } },
            profile: {
                create: {
                    department: "Global Human Resource Operations",
                    officeLocation: "HQ Building Alpha - Floor 4",
                    designation: "HR Administrator",
                },
            },
        },
    });
    console.log("✅ Master Administrator authentication profile account built.");

    const employeePasswordHash = await bcrypt.hash("EmployeePass2026!", 10);
    const testEmployee = await prisma.user.create({
        data: {
            companyId: company.id,
            employeeId: "OIJODO20260001",
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@dayflow.com",
            passwordHash: employeePasswordHash,
            mustChangePassword: false,
            managerId: adminUser.id,
            userRoles: { create: { roleId: employeeRole.id } },
            profile: {
                create: {
                    phone: "+91-9876543210",
                    residingAddress: "Suite 101 Innovation Park, Tech Hub",
                    department: "Engineering",
                    designation: "Software Engineer",
                    officeLocation: "HQ Building Alpha - Floor 4",
                },
            },
        },
    });
    console.log("✅ Mock Employee account profile built.");

    await prisma.timeOffAllocation.createMany({
        data: [
            { userId: testEmployee.id, leaveType: "PAID", allocatedDays: 24, year: new Date().getFullYear() },
            { userId: testEmployee.id, leaveType: "SICK", allocatedDays: 7, year: new Date().getFullYear() },
        ],
    });

    await prisma.employeeSalary.create({
        data: { userId: testEmployee.id, monthWage: 50000, workingDaysPerWeek: 5, breakTimeHours: 1 },
    });

    await prisma.skill.createMany({
        data: [
            { userId: testEmployee.id, name: "TypeScript" },
            { userId: testEmployee.id, name: "Node.js" },
        ],
    });

    await prisma.certification.create({
        data: { userId: testEmployee.id, name: "AWS Certified Developer" },
    });
    console.log("✅ Sample salary structure, skills and certifications populated.");

    await prisma.attendance.create({
        data: {
            userId: testEmployee.id,
            date: new Date(new Date().setHours(0, 0, 0, 0)),
            checkIn: new Date(new Date().setHours(9, 0, 0)),
            checkOut: new Date(new Date().setHours(17, 30, 0)),
            status: "PRESENT",
        },
    });

    await prisma.leaveRequest.create({
        data: {
            userId: testEmployee.id,
            leaveType: "SICK",
            startDate: new Date(new Date().setDate(new Date().getDate() + 5)),
            endDate: new Date(new Date().setDate(new Date().getDate() + 7)),
            days: 3,
            status: "PENDING",
            remarks: "Requires routine dental extraction checkup sequence.",
            hrComments: null,
        },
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
        await prisma.$disconnect();
        process.exit(1);
    });
