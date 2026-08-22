import path from "path";
import express from "express";
import cors from "cors";
import { prisma } from "./lib/prisma";
import { seedRolesAndPermissions } from "./lib/rbacSeed";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import authRoutes from "./routes/authRoutes";
import employeeRoutes from "./routes/employeeRoutes";
import attendanceRoutes from "./routes/attendanceRoutes";
import leaveRoutes from "./routes/leaveRoutes";
import payrollRoutes from "./routes/payrollRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/payroll", payrollRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    console.log("🔄 Validating base roles and permissions system config...");
    await seedRolesAndPermissions(prisma);
    console.log("✅ Identity and Authorization systems online.");
    console.log(`🚀 Dayflow HRMS Server operating smoothly on port ${PORT}`);
});
