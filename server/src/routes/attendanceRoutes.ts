import { Router, Response } from "express";
import { startOfDay, startOfMonth, endOfMonth, parseISO } from "date-fns";
import { prisma } from "../lib/prisma";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { computeWorkHours, computeExtraHours } from "../lib/attendance";

const router = Router();

// =========================================================================
// 1. CHECK IN
// =========================================================================
router.post("/check-in", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const today = startOfDay(new Date());
        const existing = await prisma.attendance.findUnique({
            where: { userId_date: { userId: req.user!.id, date: today } },
        });
        if (existing?.checkIn) return res.status(409).json({ error: "Already checked in today." });

        const record = await prisma.attendance.upsert({
            where: { userId_date: { userId: req.user!.id, date: today } },
            create: { userId: req.user!.id, date: today, checkIn: new Date(), status: "PRESENT" },
            update: { checkIn: new Date(), status: "PRESENT" },
        });

        return res.status(201).json({ data: record });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 2. CHECK OUT
// =========================================================================
router.post("/check-out", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const today = startOfDay(new Date());
        const existing = await prisma.attendance.findUnique({
            where: { userId_date: { userId: req.user!.id, date: today } },
        });
        if (!existing?.checkIn) return res.status(400).json({ error: "Cannot check out before checking in." });
        if (existing.checkOut) return res.status(409).json({ error: "Already checked out today." });

        const checkOut = new Date();
        const workHours = computeWorkHours(existing.checkIn, checkOut);
        const status = (workHours ?? 0) < 4 ? "HALF_DAY" : "PRESENT";

        const record = await prisma.attendance.update({
            where: { userId_date: { userId: req.user!.id, date: today } },
            data: { checkOut, status },
        });

        return res.json({ data: { ...record, workHours, extraHours: computeExtraHours(workHours) } });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 3. TODAY'S ATTENDANCE (self)
// =========================================================================
router.get("/today", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const today = startOfDay(new Date());
        const record = await prisma.attendance.findUnique({
            where: { userId_date: { userId: req.user!.id, date: today } },
        });
        return res.json({ data: record ?? null });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 4. LIST ATTENDANCE (self, or all company employees with attendance:view_all)
// =========================================================================
router.get("/", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const canViewAll = req.user!.permissions.includes("attendance:view_all");
        const requestedUserId = req.query.userId as string | undefined;

        const from = req.query.from ? startOfDay(parseISO(req.query.from as string)) : startOfMonth(new Date());
        const to = req.query.to ? startOfDay(parseISO(req.query.to as string)) : new Date();

        const where: any = { date: { gte: from, lte: to } };
        if (canViewAll) {
            where.user = { companyId: req.user!.companyId };
            if (requestedUserId) where.userId = requestedUserId;
        } else {
            where.userId = req.user!.id;
        }

        const records = await prisma.attendance.findMany({
            where,
            include: { user: { select: { firstName: true, lastName: true } } },
            orderBy: { date: "desc" },
        });

        const data = records.map((r) => {
            const workHours = computeWorkHours(r.checkIn, r.checkOut);
            return {
                id: r.id,
                userId: r.userId,
                employeeName: `${r.user.firstName} ${r.user.lastName}`,
                date: r.date,
                checkIn: r.checkIn,
                checkOut: r.checkOut,
                status: r.status,
                workHours,
                extraHours: computeExtraHours(workHours),
            };
        });

        return res.json({ data });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 5. MONTH SUMMARY
// =========================================================================
router.get("/summary", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const canViewAll = req.user!.permissions.includes("attendance:view_all");
        const requestedUserId = req.query.userId as string | undefined;
        const userId = canViewAll && requestedUserId ? requestedUserId : req.user!.id;

        const monthParam = (req.query.month as string) || new Date().toISOString().slice(0, 7);
        const monthDate = parseISO(`${monthParam}-01`);
        const from = startOfMonth(monthDate);
        const to = endOfMonth(monthDate);

        const records = await prisma.attendance.findMany({ where: { userId, date: { gte: from, lte: to } } });

        const presentDays = records.filter((r) => r.status === "PRESENT").length;
        const halfDays = records.filter((r) => r.status === "HALF_DAY").length;
        const absentDays = records.filter((r) => r.status === "ABSENT").length;

        const leaveRequests = await prisma.leaveRequest.findMany({
            where: { userId, status: "APPROVED", startDate: { lte: to }, endDate: { gte: from } },
        });
        const leaveDays = leaveRequests.reduce((sum, l) => sum + l.days, 0);

        const totalWorkingHours = records.reduce((sum, r) => sum + (computeWorkHours(r.checkIn, r.checkOut) ?? 0), 0);

        return res.json({
            data: {
                month: monthParam,
                presentDays,
                halfDays,
                absentDays,
                leaveDays,
                totalWorkingHours: Math.round(totalWorkingHours * 100) / 100,
            },
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

export default router;
