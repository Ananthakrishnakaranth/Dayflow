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

    const additionalEmployees = [
        {
            employeeId: "OIPRSH20260001",
            firstName: "Priya",
            lastName: "Sharma",
            email: "priya.sharma@dayflow.com",
            department: "Design",
            designation: "Product Designer",
            officeLocation: "HQ Building Alpha - Floor 2",
            phone: "+91-9876500001",
            residingAddress: "204 Palm Residency, Koramangala, Bangalore",
            dateOfBirth: new Date("1994-03-15"),
            nationality: "Indian",
            personalEmail: "priya.sharma94@gmail.com",
            gender: "Female",
            maritalStatus: "Single",
            bankAccountNumber: "50100123456701",
            bankName: "HDFC Bank",
            ifscCode: "HDFC0001234",
            panNumber: "ABCPE1234F",
            uanNumber: "101234567891",
            about: "Product designer with 6+ years of experience crafting intuitive, user-centered digital experiences for SaaS platforms.",
            whatILoveAboutJob: "Turning complex workflows into simple, delightful interfaces that people actually enjoy using.",
            interestsAndHobbies: "Sketching, pottery, and exploring minimalist design trends.",
            monthWage: 65000,
            skills: ["Figma", "UI/UX Design", "Sketch"],
            certification: "Google UX Design Certificate",
            leave: { leaveType: "PAID", offsetStart: 10, offsetEnd: 12, days: 3, status: "APPROVED", remarks: "Family function out of town.", hrComments: "Approved, please plan handover." },
        },
        {
            employeeId: "OIRAVE20260001",
            firstName: "Rahul",
            lastName: "Verma",
            email: "rahul.verma@dayflow.com",
            department: "Engineering",
            designation: "Backend Engineer",
            officeLocation: "HQ Building Alpha - Floor 4",
            phone: "+91-9876500002",
            residingAddress: "12B Cyber City Towers, Gurugram",
            dateOfBirth: new Date("1992-07-22"),
            nationality: "Indian",
            personalEmail: "rahul.verma92@gmail.com",
            gender: "Male",
            maritalStatus: "Married",
            bankAccountNumber: "60200234567802",
            bankName: "ICICI Bank",
            ifscCode: "ICIC0002345",
            panNumber: "BCDPF2345G",
            uanNumber: "102345678902",
            about: "Backend engineer specializing in distributed systems and scalable API design, with a strong focus on performance and reliability.",
            whatILoveAboutJob: "Solving hard scaling problems and watching a system handle 10x load without breaking a sweat.",
            interestsAndHobbies: "Competitive chess, home-lab tinkering, and long-distance cycling.",
            monthWage: 80000,
            skills: ["Java", "Spring Boot", "PostgreSQL"],
            certification: "Oracle Certified Professional: Java SE 11 Developer",
            leave: { leaveType: "SICK", offsetStart: 3, offsetEnd: 4, days: 1, status: "PENDING", remarks: "Feeling unwell, need rest.", hrComments: null },
        },
        {
            employeeId: "OIANIY20260001",
            firstName: "Ananya",
            lastName: "Iyer",
            email: "ananya.iyer@dayflow.com",
            department: "Human Resources",
            designation: "HR Executive",
            officeLocation: "HQ Building Alpha - Floor 1",
            phone: "+91-9876500003",
            residingAddress: "45 Green Valley Apartments, Chennai",
            dateOfBirth: new Date("1996-11-05"),
            nationality: "Indian",
            personalEmail: "ananya.iyer96@gmail.com",
            gender: "Female",
            maritalStatus: "Single",
            bankAccountNumber: "91010345678903",
            bankName: "Axis Bank",
            ifscCode: "UTIB0003456",
            panNumber: "CDEPG3456H",
            uanNumber: "103456789013",
            about: "HR professional passionate about building people-first workplaces, employee engagement programs, and smooth onboarding experiences.",
            whatILoveAboutJob: "Helping new hires feel at home from day one and seeing teams grow together.",
            interestsAndHobbies: "Classical dance, volunteering, and journaling.",
            monthWage: 45000,
            skills: ["Recruitment", "Employee Engagement", "Onboarding"],
            certification: "SHRM Certified Professional (SHRM-CP)",
            leave: { leaveType: "PAID", offsetStart: 20, offsetEnd: 25, days: 5, status: "REJECTED", remarks: "Planned vacation to Goa.", hrComments: "Coincides with quarter-end payroll processing, please reschedule." },
        },
        {
            employeeId: "OIVISI20260001",
            firstName: "Vikram",
            lastName: "Singh",
            email: "vikram.singh@dayflow.com",
            department: "Sales",
            designation: "Sales Manager",
            officeLocation: "HQ Building Alpha - Floor 3",
            phone: "+91-9876500004",
            residingAddress: "7 Lakeview Residency, Pune",
            dateOfBirth: new Date("1988-01-30"),
            nationality: "Indian",
            personalEmail: "vikram.singh88@gmail.com",
            gender: "Male",
            maritalStatus: "Married",
            bankAccountNumber: "30303456789004",
            bankName: "State Bank of India",
            ifscCode: "SBIN0004567",
            panNumber: "DEFPH4567I",
            uanNumber: "104567890124",
            about: "Results-driven sales manager with a decade of experience leading regional teams and exceeding quarterly revenue targets.",
            whatILoveAboutJob: "Closing deals that create real value for both the client and the company.",
            interestsAndHobbies: "Golf, cricket, and mentoring young sales talent.",
            monthWage: 90000,
            skills: ["Negotiation", "CRM Management", "Salesforce"],
            certification: "Certified Sales Professional (CSP)",
            leave: { leaveType: "PAID", offsetStart: 15, offsetEnd: 16, days: 2, status: "APPROVED", remarks: "Attending a family wedding.", hrComments: "Approved." },
        },
        {
            employeeId: "OISNRE20260001",
            firstName: "Sneha",
            lastName: "Reddy",
            email: "sneha.reddy@dayflow.com",
            department: "Marketing",
            designation: "Marketing Specialist",
            officeLocation: "HQ Building Alpha - Floor 2",
            phone: "+91-9876500005",
            residingAddress: "88 Jubilee Hills Enclave, Hyderabad",
            dateOfBirth: new Date("1995-09-18"),
            nationality: "Indian",
            personalEmail: "sneha.reddy95@gmail.com",
            gender: "Female",
            maritalStatus: "Single",
            bankAccountNumber: "40404567890105",
            bankName: "Kotak Mahindra Bank",
            ifscCode: "KKBK0005678",
            panNumber: "EFGPI5678J",
            uanNumber: "105678901235",
            about: "Digital marketing specialist focused on data-driven content strategy, SEO, and brand storytelling.",
            whatILoveAboutJob: "Watching a campaign idea turn into measurable growth in engagement and reach.",
            interestsAndHobbies: "Photography, travel blogging, and yoga.",
            monthWage: 55000,
            skills: ["SEO", "Content Strategy", "Google Analytics"],
            certification: "HubSpot Content Marketing Certification",
            leave: { leaveType: "SICK", offsetStart: 1, offsetEnd: 2, days: 1, status: "APPROVED", remarks: "Migraine, need a day off.", hrComments: "Get well soon." },
        },
    ];

    for (const emp of additionalEmployees) {
        const user = await prisma.user.create({
            data: {
                companyId: company.id,
                employeeId: emp.employeeId,
                firstName: emp.firstName,
                lastName: emp.lastName,
                email: emp.email,
                passwordHash: employeePasswordHash,
                mustChangePassword: false,
                managerId: adminUser.id,
                userRoles: { create: { roleId: employeeRole.id } },
                profile: {
                    create: {
                        phone: emp.phone,
                        department: emp.department,
                        designation: emp.designation,
                        officeLocation: emp.officeLocation,
                        residingAddress: emp.residingAddress,
                        dateOfBirth: emp.dateOfBirth,
                        nationality: emp.nationality,
                        personalEmail: emp.personalEmail,
                        gender: emp.gender,
                        maritalStatus: emp.maritalStatus,
                        bankAccountNumber: emp.bankAccountNumber,
                        bankName: emp.bankName,
                        ifscCode: emp.ifscCode,
                        panNumber: emp.panNumber,
                        uanNumber: emp.uanNumber,
                        about: emp.about,
                        whatILoveAboutJob: emp.whatILoveAboutJob,
                        interestsAndHobbies: emp.interestsAndHobbies,
                    },
                },
            },
        });

        await prisma.timeOffAllocation.createMany({
            data: [
                { userId: user.id, leaveType: "PAID", allocatedDays: 24, year: new Date().getFullYear() },
                { userId: user.id, leaveType: "SICK", allocatedDays: 7, year: new Date().getFullYear() },
            ],
        });

        await prisma.employeeSalary.create({
            data: { userId: user.id, monthWage: emp.monthWage, workingDaysPerWeek: 5, breakTimeHours: 1 },
        });

        await prisma.skill.createMany({
            data: emp.skills.map((name) => ({ userId: user.id, name })),
        });

        await prisma.certification.create({
            data: { userId: user.id, name: emp.certification },
        });

        await prisma.attendance.create({
            data: {
                userId: user.id,
                date: new Date(new Date().setHours(0, 0, 0, 0)),
                checkIn: new Date(new Date().setHours(9, 15, 0)),
                checkOut: new Date(new Date().setHours(18, 0, 0)),
                status: "PRESENT",
            },
        });

        await prisma.leaveRequest.create({
            data: {
                userId: user.id,
                leaveType: emp.leave.leaveType,
                startDate: new Date(new Date().setDate(new Date().getDate() + emp.leave.offsetStart)),
                endDate: new Date(new Date().setDate(new Date().getDate() + emp.leave.offsetEnd)),
                days: emp.leave.days,
                status: emp.leave.status,
                remarks: emp.leave.remarks,
                hrComments: emp.leave.hrComments,
            },
        });
    }
    console.log("✅ 5 additional employee profiles (bio, bank, resume, salary, attendance, leave) seeded.");

    console.log("\n🚀 ======================================================");
    console.log("🏆 DATABASE SEEDING PROCESS COMPLETED SUCCESSFULLY!");
    console.log("👉 Admin Log In:");
    console.log("   📧 ID / Email: hr.admin@dayflow.com");
    console.log("   🔑 Password:   AdminSecurePassword123!");
    console.log("👉 Employee Log In (all use password: EmployeePass2026!):");
    console.log("   📧 john.doe@dayflow.com      OR  OIJODO20260001");
    console.log("   📧 priya.sharma@dayflow.com  OR  OIPRSH20260001");
    console.log("   📧 rahul.verma@dayflow.com   OR  OIRAVE20260001");
    console.log("   📧 ananya.iyer@dayflow.com   OR  OIANIY20260001");
    console.log("   📧 vikram.singh@dayflow.com  OR  OIVISI20260001");
    console.log("   📧 sneha.reddy@dayflow.com   OR  OISNRE20260001");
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
