import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { computePayrollSummary } from "../lib/payroll";

const router = Router();

function requireAdmin(req: AuthenticatedRequest, res: Response): boolean {
    if (!req.user!.permissions.includes("profile:edit_all")) {
        res.status(403).json({ error: "Forbidden: Insufficient privileges. Missing validation key [profile:edit_all]." });
        return false;
    }
    return true;
}

// =========================================================================
// 1. COMPANY PAYROLL POLICY (admin only - PF rates, professional tax, components)
// =========================================================================
router.get("/settings", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    if (!requireAdmin(req, res)) return;
    try {
        const settings = await prisma.payrollSettings.findUnique({ where: { companyId: req.user!.companyId } });
        const components = await prisma.salaryComponentConfig.findMany({
            where: { companyId: req.user!.companyId },
            orderBy: { order: "asc" },
        });
        return res.json({ data: { settings, components } });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

router.put("/settings", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    if (!requireAdmin(req, res)) return;
    const { pfEmployeeRate, pfEmployerRate, professionalTax } = req.body;
    try {
        const settings = await prisma.payrollSettings.upsert({
            where: { companyId: req.user!.companyId },
            create: {
                companyId: req.user!.companyId,
                pfEmployeeRate: pfEmployeeRate ?? 12,
                pfEmployerRate: pfEmployerRate ?? 12,
                professionalTax: professionalTax ?? 200,
            },
            update: {
                ...(pfEmployeeRate !== undefined && { pfEmployeeRate }),
                ...(pfEmployerRate !== undefined && { pfEmployerRate }),
                ...(professionalTax !== undefined && { professionalTax }),
            },
        });
        return res.json({ data: settings });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

router.put("/components/:key", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    if (!requireAdmin(req, res)) return;
    const { percentage } = req.body;
    if (percentage === undefined) return res.status(400).json({ error: "percentage is required." });

    try {
        const existing = await prisma.salaryComponentConfig.findUnique({
            where: { companyId_key: { companyId: req.user!.companyId, key: String(req.params.key) } },
        });
        if (!existing) return res.status(404).json({ error: "Salary component not found." });
        if (existing.computationType === "REMAINDER") {
            return res.status(400).json({ error: "Fixed Allowance is computed as the remainder and cannot be set directly." });
        }

        const updated = await prisma.salaryComponentConfig.update({
            where: { id: existing.id },
            data: { percentage },
        });
        return res.json({ data: updated });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

// =========================================================================
// 2. EMPLOYEE SALARY BREAKDOWN (self read-only, or admin for anyone)
// =========================================================================
router.get("/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.userId), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });

        const isSelf = req.user!.id === target.id;
        const isAdmin = req.user!.permissions.includes("profile:edit_all");
        if (!isSelf && !isAdmin) return res.status(403).json({ error: "Forbidden: you may only view your own salary." });

        const salary = await prisma.employeeSalary.findUnique({ where: { userId: target.id } });
        if (!salary) return res.json({ data: null, message: "Salary structure has not been configured for this employee yet." });

        const [components, settings] = await Promise.all([
            prisma.salaryComponentConfig.findMany({ where: { companyId: req.user!.companyId }, orderBy: { order: "asc" } }),
            prisma.payrollSettings.findUnique({ where: { companyId: req.user!.companyId } }),
        ]);

        const summary = computePayrollSummary(
            salary.monthWage,
            components,
            settings?.pfEmployeeRate ?? 12,
            settings?.pfEmployerRate ?? 12,
            settings?.professionalTax ?? 200
        );

        return res.json({
            data: {
                ...summary,
                workingDaysPerWeek: salary.workingDaysPerWeek,
                breakTimeHours: salary.breakTimeHours,
            },
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 3. SET EMPLOYEE WAGE (admin only)
// =========================================================================
router.put("/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    if (!requireAdmin(req, res)) return;
    const { monthWage, workingDaysPerWeek, breakTimeHours } = req.body;
    if (monthWage === undefined || monthWage <= 0) return res.status(400).json({ error: "monthWage must be a positive number." });

    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.userId), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });

        const salary = await prisma.employeeSalary.upsert({
            where: { userId: target.id },
            create: { userId: target.id, monthWage, workingDaysPerWeek: workingDaysPerWeek ?? 5, breakTimeHours: breakTimeHours ?? 1 },
            update: {
                monthWage,
                ...(workingDaysPerWeek !== undefined && { workingDaysPerWeek }),
                ...(breakTimeHours !== undefined && { breakTimeHours }),
            },
        });
        return res.json({ data: salary });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

export default router;
