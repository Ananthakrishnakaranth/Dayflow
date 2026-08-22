import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { signToken } from "../lib/jwt";
import { validatePasswordConfirmation } from "../lib/password";
import { generateEmployeeId, generateUniqueCompanyCode } from "../lib/employeeId";
import { companyLogoUpload } from "../lib/upload";
import { seedDefaultPayrollConfig } from "../lib/payrollSeed";
import { sendNewEmployeeCredentialsEmail } from "../lib/mailer";
import { authenticateToken, requirePermission, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// =========================================================================
// 1. COMPANY SIGN UP (public - bootstraps a Company + its first ADMIN user)
// =========================================================================
router.post("/signup", companyLogoUpload.single("logo"), async (req: any, res: Response): Promise<any> => {
    const { companyName, name, email, phone, password, confirmPassword } = req.body;

    if (!companyName || !name || !email || !password || !confirmPassword) {
        return res.status(400).json({ error: "Missing required parameters (companyName, name, email, password, confirmPassword)." });
    }

    const passwordError = validatePasswordConfirmation(password, confirmPassword);
    if (passwordError) return res.status(400).json({ error: passwordError });

    try {
        const existingCompany = await prisma.company.findUnique({ where: { name: companyName } });
        if (existingCompany) return res.status(409).json({ error: "A company with this name is already registered." });

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return res.status(409).json({ error: "This email is already registered." });

        const adminRole = await prisma.role.findUnique({ where: { name: "ADMIN" } });
        if (!adminRole) return res.status(500).json({ error: "System roles are not initialized yet. Try again shortly." });

        const companyCode = await generateUniqueCompanyCode(prisma, companyName);
        const nameParts = String(name).trim().split(/\s+/);
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(" ") || nameParts[0];

        // companyId isn't known until the company row exists, so generate the id
        // against a temporary "next serial" count scoped by the not-yet-created company - safe
        // because a brand new company always starts its employee count at 0.
        const employeeId = `${companyCode}${firstName.substring(0, 2).toUpperCase().padEnd(2, "X")}${lastName.substring(0, 2).toUpperCase().padEnd(2, "X")}${new Date().getFullYear()}0001`;

        const passwordHash = await bcrypt.hash(password, 10);
        const logoUrl = req.file ? `/uploads/logos/${req.file.filename}` : null;

        const user = await prisma.user.create({
            data: {
                employeeId,
                firstName,
                lastName,
                email,
                passwordHash,
                mustChangePassword: false,
                company: { create: { name: companyName, code: companyCode, logoUrl } },
                userRoles: { create: { roleId: adminRole.id } },
                profile: { create: { phone: phone || null } },
            },
            include: { company: true },
        });

        await seedDefaultPayrollConfig(prisma, user.companyId);

        const token = signToken({ id: user.id, employeeId: user.employeeId, email: user.email, companyId: user.companyId });

        return res.status(201).json({
            token,
            message: "Company and administrator account created successfully.",
            employeeId: user.employeeId,
            mustChangePassword: user.mustChangePassword,
            company: { id: user.company.id, name: user.company.name, code: user.company.code },
        });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

// =========================================================================
// 2. ADMINISTRATIVE REGISTER ENDPOINT (Restricted to HR / ADMIN)
// =========================================================================
router.post("/register-employee", authenticateToken, requirePermission("profile:edit_all"), async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { firstName, lastName, email, roleName, phone } = req.body;

    if (!firstName || !lastName || !email || !roleName) {
        return res.status(400).json({ error: "Missing required onboarding parameters (firstName, lastName, email, roleName)." });
    }

    try {
        const company = await prisma.company.findUnique({ where: { id: req.user!.companyId } });
        if (!company) return res.status(400).json({ error: "Company context is invalid." });

        const targetRole = await prisma.role.findUnique({ where: { name: roleName } });
        if (!targetRole) return res.status(400).json({ error: "Target dynamic application role is invalid." });

        const generatedEmployeeId = await generateEmployeeId(prisma, company.id, company.code, firstName, lastName);

        const temporaryPassword = Math.random().toString(36).slice(-8) + "!" + Math.floor(Math.random() * 10);
        const passwordHash = await bcrypt.hash(temporaryPassword, 10);

        const newUser = await prisma.user.create({
            data: {
                companyId: company.id,
                employeeId: generatedEmployeeId,
                firstName,
                lastName,
                email,
                passwordHash,
                mustChangePassword: true,
                userRoles: { create: { roleId: targetRole.id } },
                profile: { create: { phone: phone || null } },
            },
        });

        const emailResult = await sendNewEmployeeCredentialsEmail({
            to: email,
            firstName,
            employeeId: generatedEmployeeId,
            temporaryPassword,
            companyName: company.name,
        });

        return res.status(201).json({
            message: emailResult.sent
                ? "Employee profile registered successfully. Login credentials were emailed to the employee."
                : "Employee profile registered successfully, but the credentials email could not be sent - share them manually.",
            emailSent: emailResult.sent,
            data: {
                employeeId: generatedEmployeeId,
                email,
                temporaryPassword
            }
        });
    } catch (error: any) {
        if (error.code === "P2002") return res.status(400).json({ error: "An account with this email already exists." });
        return res.status(400).json({ error: error.message });
    }
});

// =========================================================================
// 3. SIGN IN ENDPOINT (Accepts Email or Systemic Generated Employee ID)
// =========================================================================
router.post("/signin", async (req: any, res: Response): Promise<any> => {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
        return res.status(400).json({ error: "loginId and password are required." });
    }

    try {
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

        const token = signToken({ id: user.id, employeeId: user.employeeId, email: user.email, companyId: user.companyId });

        return res.json({
            token,
            message: "Authentication validation successful.",
            employeeId: user.employeeId,
            mustChangePassword: user.mustChangePassword,
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 4. CHANGE PASSWORD (self-service)
// =========================================================================
router.put("/change-password", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
        return res.status(400).json({ error: "currentPassword, newPassword and confirmNewPassword are required." });
    }

    try {
        const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
        if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
            return res.status(401).json({ error: "Current password is incorrect." });
        }

        const passwordError = validatePasswordConfirmation(newPassword, confirmNewPassword);
        if (passwordError) return res.status(400).json({ error: passwordError });

        const passwordHash = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: { passwordHash, mustChangePassword: false },
        });

        return res.json({ message: "Password updated successfully." });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 5. CURRENT SESSION (who am I - identity, role permissions, profile basics)
// =========================================================================
router.get("/me", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user!.id },
            include: { profile: true, company: true },
        });
        if (!user) return res.status(404).json({ error: "User not found." });

        return res.json({
            data: {
                id: user.id,
                employeeId: user.employeeId,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                companyId: user.companyId,
                companyName: user.company.name,
                mustChangePassword: user.mustChangePassword,
                profilePictureUrl: user.profile?.profilePictureUrl ?? null,
                permissions: req.user!.permissions,
                isAdmin: req.user!.permissions.includes("profile:edit_all"),
            },
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

export default router;
