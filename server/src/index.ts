import express from "express";
import { PrismaClient } from "@prisma/client";
import { createClient } from "@libsql/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import authRoutes from "./routes/authRoutes";
import { any } from "zod";

const app = express();
// 2. Next, pass the driver client instance to the Prisma Adapter
const adapter = new PrismaLibSql({
    url: process.env.DATABASE_URL!
}as any);

// 3. Finally, instantiate Prisma Client with the configured adapter
const prisma = new PrismaClient({ adapter });

app.use(express.json());
app.use("/api/auth", authRoutes);

// Inline Seeding Engine
async function ensureRolesExist() {
    try {
        console.log("🔄 Validating base roles and permissions system config...");
        const adminRole = await prisma.role.upsert({ where: { name: "ADMIN" }, update: {}, create: { name: "ADMIN" } });
        const employeeRole = await prisma.role.upsert({ where: { name: "EMPLOYEE" }, update: {}, create: { name: "EMPLOYEE" } });

        const permView = await prisma.permission.upsert({ where: { name: "employee:profile_view" }, update: {}, create: { name: "employee:profile_view" } });
        const permApprove = await prisma.permission.upsert({ where: { name: "leave:approve" }, update: {}, create: { name: "leave:approve" } });

        await prisma.rolePermission.upsert({
            where: { roleId_permissionId: { roleId: adminRole.id, permissionId: permApprove.id } },
            update: {}, create: { roleId: adminRole.id, permissionId: permApprove.id }
        });

        await prisma.rolePermission.upsert({
            where: { roleId_permissionId: { roleId: employeeRole.id, permissionId: permView.id } },
            update: {}, create: { roleId: employeeRole.id, permissionId: permView.id }
        });

        console.log("✅ Identity and Authorization systems online.");
    } catch (err) {
        console.error("⚠️ Background inline-seeding system warning:", err);
    }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    await ensureRolesExist();
    console.log(`🚀 Dayflow HRMS Server operating smoothly on port ${PORT}`);
});

// Export the driver-configured instance for routing reuse
export { prisma };
