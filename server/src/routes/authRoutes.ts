import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
// Import the shared instance instead of spinning up an unconfigured new one
import { prisma } from "../index";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key_change_me";

// SIGNUP Endpoint
router.post("/signup", async (req: any, res: Response): Promise<any> => {
    const { employeeId, email, password, roleName, address, phone, department, officeLocation } = req.body;
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const targetRole = await prisma.role.findUnique({ where: { name: roleName } });
        if (!targetRole) return res.status(400).json({ error: "Target application role invalid" });

        const newUser = await prisma.user.create({ data: { employeeId, email, passwordHash } });
        await prisma.userRole.create({ data: { userId: newUser.id, roleId: targetRole.id } });

        if (roleName === "EMPLOYEE") {
            await prisma.employeeProfile.create({
                data: { userId: newUser.id, address: address || "Not Provided", phone: phone || "Not Provided", salaryStructure: "Base: 3000" },
            });
        } else if (roleName === "ADMIN") {
            await prisma.hRProfile.create({
                data: { userId: newUser.id, department: department || "HR Core", officeLocation: officeLocation || "Main HQ" },
            });
        }
        return res.status(201).json({ message: "Account profile created successfully" });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

// SIGNIN Endpoint
router.post("/signin", async (req: any, res: Response): Promise<any> => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const token = jwt.sign({ id: user.id, employeeId: user.employeeId, email: user.email }, JWT_SECRET, { expiresIn: "8h" });
        return res.json({ token, message: "Authentication validation successful" });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

export default router;
