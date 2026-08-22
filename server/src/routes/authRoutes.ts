import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../index";
import { authenticateToken, requirePermission, AuthenticatedRequest } from "../middleware/auth";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key_change_me";

// =========================================================================
// 1. ADMINISTRATIVE REGISTER ENDPOINT (Restricted to HR / ADMIN)
// =========================================================================
router.post("/register-employee", authenticateToken, requirePermission("profile:edit_all"), async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { firstName, lastName, email, roleName, address, phone } = req.body;

    if (!firstName || !lastName || !email || !roleName) {
        return res.status(400).json({ error: "Missing required onboarding parameters (firstName, lastName, email, roleName)." });
    }

    try {
        // 1. Validate destination role
        const targetRole = await prisma.role.findUnique({ where: { name: roleName } });
        if (!targetRole) return res.status(400).json({ error: "Target dynamic application role is invalid." });

        // 2. Generate custom Employee ID based on formula rules
        const currentYear = new Date().getFullYear();
        const companyPrefix = "OI"; // Odoo India Base Prefix

        // Extract first two letters of first and last name, normalized to uppercase
        const firstPart = firstName.substring(0, 2).toUpperCase().padEnd(2, "X");
        const lastPart = lastName.substring(0, 2).toUpperCase().padEnd(2, "X");
        const nameString = `${firstPart}${lastPart}`; // e.g. "JODO"

        // Count records created in the current calendar year to calculate the serial number
        const startOfYear = new Date(currentYear, 0, 1);
        const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);

        const yearCount = await prisma.user.count({
            where: {
                createdAt: {
                    gte: startOfYear,
                    lte: endOfYear
                }
            }
        });

        const serialNumber = String(yearCount + 1).padStart(4, "0"); // Creates "0001", "0002", etc.
        const generatedEmployeeId = `${companyPrefix}${nameString}${currentYear}${serialNumber}`;

        // 3. Auto-generate a secure random temporary password
        const temporaryPassword = Math.random().toString(36).slice(-8) + "!" + Math.floor(Math.random() * 10);
        const passwordHash = await bcrypt.hash(temporaryPassword, 10);

        // 4. Persist identity to the database
        const newUser = await prisma.user.create({
            data: {
                employeeId: generatedEmployeeId,
                email,
                passwordHash
            },
        });

        // Map role connection entry
        await prisma.userRole.create({
            data: { userId: newUser.id, roleId: targetRole.id },
        });

        // Seed empty employee profile properties
        await prisma.employeeProfile.create({
            data: {
                userId: newUser.id,
                address: address || "Not Provided",
                phone: phone || "Not Provided",
                salaryStructure: "Base: Unassigned"
            },
        });

        // 5. Mock emailing credentials to the employee
        console.log(`\n======================================================`);
        console.log(`✉️  DISPATCHING AUTOMATED ONBOARDING EMAIL TO: ${email}`);
        console.log(`👉 Welcome to the team, ${firstName}!`);
        console.log(`👉 Login ID / Email: ${email}`);
        console.log(`👉 System Generated ID: ${generatedEmployeeId}`);
        console.log(`👉 Temporary Password: ${temporaryPassword}`);
        console.log(`⚠️  Please change this password immediately upon first login.`);
        console.log(`======================================================\n`);

        return res.status(201).json({
            message: "Employee profile registered successfully and credential dispatch log simulated.",
            data: {
                employeeId: generatedEmployeeId,
                email,
                temporaryPassword // Returned directly so you can see it easily in Postman testing
            }
        });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

// =========================================================================
// 2. SIGN IN ENDPOINT (Accepts Email or Systemic Generated Employee ID)
// =========================================================================
router.post("/signin", async (req: any, res: Response): Promise<any> => {
    const { loginId, password } = req.body; // loginId can be either email OR employeeId

    try {
        // Look up user by email OR generated employeeId string matching your UI design wireframe
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: loginId },
                    { employeeId: loginId }
                ]
            }
        });

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ error: "Invalid login credentials." });
        }

        const token = jwt.sign(
            { id: user.id, employeeId: user.employeeId, email: user.email },
            JWT_SECRET,
            { expiresIn: "8h" }
        );

        return res.json({
            token,
            message: "Authentication validation successful.",
            employeeId: user.employeeId
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

export default router;
