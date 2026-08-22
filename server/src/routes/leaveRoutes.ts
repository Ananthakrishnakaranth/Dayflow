import { Router, Response } from "express";
import { differenceInCalendarDays } from "date-fns";
import { prisma } from "../lib/prisma";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { sickLeaveAttachmentUpload } from "../lib/upload";

const router = Router();

const LEAVE_TYPES = ["PAID", "SICK", "UNPAID"];
const DEFAULT_ALLOCATIONS: Record<string, number> = { PAID: 24, SICK: 7 };

async function ensureDefaultAllocations(userId: string, year: number) {
    for (const [leaveType, allocatedDays] of Object.entries(DEFAULT_ALLOCATIONS)) {
        await prisma.timeOffAllocation.upsert({
            where: { userId_leaveType_year: { userId, leaveType, year } },
            create: { userId, leaveType, year, allocatedDays },
            update: {},
        });
    }
}

// =========================================================================
// 1. GET OWN BALANCES (auto-provisions defaults on first read)
// =========================================================================
router.get("/balances", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const year = new Date().getFullYear();
        await ensureDefaultAllocations(req.user!.id, year);

        const allocations = await prisma.timeOffAllocation.findMany({ where: { userId: req.user!.id, year } });
        const data = allocations.map((a) => ({
            leaveType: a.leaveType,
            allocatedDays: a.allocatedDays,
            usedDays: a.usedDays,
            remainingDays: a.allocatedDays - a.usedDays,
        }));

        return res.json({ data });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 2. CREATE LEAVE REQUEST (self)
// =========================================================================
router.post("/requests", authenticateToken, sickLeaveAttachmentUpload.single("attachment"), async (req: any, res: Response): Promise<any> => {
    const { leaveType, startDate, endDate, remarks } = req.body;

    if (!leaveType || !startDate || !endDate) {
        return res.status(400).json({ error: "leaveType, startDate and endDate are required." });
    }
    if (!LEAVE_TYPES.includes(leaveType)) {
        return res.status(400).json({ error: `leaveType must be one of ${LEAVE_TYPES.join(", ")}.` });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) return res.status(400).json({ error: "startDate must be on or before endDate." });

    const days = differenceInCalendarDays(end, start) + 1;

    try {
        if (leaveType !== "UNPAID") {
            const year = start.getFullYear();
            await ensureDefaultAllocations(req.user!.id, year);
            const allocation = await prisma.timeOffAllocation.findUnique({
                where: { userId_leaveType_year: { userId: req.user!.id, leaveType, year } },
            });
            const remaining = (allocation?.allocatedDays ?? 0) - (allocation?.usedDays ?? 0);
            if (remaining < days) {
                return res.status(400).json({ error: `Insufficient leave balance. ${remaining} day(s) remaining.` });
            }
        }

        const attachmentUrl = req.file ? `/uploads/leave-attachments/${req.file.filename}` : null;

        const request = await prisma.leaveRequest.create({
            data: {
                userId: req.user!.id,
                leaveType,
                startDate: start,
                endDate: end,
                days,
                remarks: remarks || null,
                attachmentUrl,
            },
        });

        return res.status(201).json({ data: request });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

// =========================================================================
// 3. LIST LEAVE REQUESTS (self, or all company requests with leave:view_all)
// =========================================================================
router.get("/requests", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const canViewAll = req.user!.permissions.includes("leave:view_all");
        const status = req.query.status as string | undefined;
        const requestedUserId = req.query.userId as string | undefined;
        const search = req.query.search as string | undefined;

        const where: any = { ...(status && { status }) };
        if (canViewAll) {
            where.user = { companyId: req.user!.companyId };
            if (requestedUserId) where.userId = requestedUserId;
            if (search) {
                where.user = {
                    companyId: req.user!.companyId,
                    OR: [{ firstName: { contains: search } }, { lastName: { contains: search } }],
                };
            }
        } else {
            where.userId = req.user!.id;
        }

        const requests = await prisma.leaveRequest.findMany({
            where,
            include: { user: { select: { firstName: true, lastName: true } } },
            orderBy: { createdAt: "desc" },
        });

        const data = requests.map((r) => ({
            id: r.id,
            userId: r.userId,
            employeeName: `${r.user.firstName} ${r.user.lastName}`,
            leaveType: r.leaveType,
            startDate: r.startDate,
            endDate: r.endDate,
            days: r.days,
            status: r.status,
            remarks: r.remarks,
            hrComments: r.hrComments,
            attachmentUrl: r.attachmentUrl,
        }));

        return res.json({ data });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 4. CANCEL OWN PENDING REQUEST
// =========================================================================
router.delete("/requests/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const request = await prisma.leaveRequest.findUnique({ where: { id: String(req.params.id) } });
        if (!request) return res.status(404).json({ error: "Leave request not found." });
        if (request.userId !== req.user!.id) return res.status(403).json({ error: "You may only cancel your own requests." });
        if (request.status !== "PENDING") return res.status(409).json({ error: "Only pending requests can be cancelled." });

        await prisma.leaveRequest.delete({ where: { id: request.id } });
        return res.json({ message: "Leave request cancelled." });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 5. APPROVE / REJECT (admin/HR)
// =========================================================================
async function reviewRequest(req: AuthenticatedRequest, res: Response, newStatus: "APPROVED" | "REJECTED") {
    if (!req.user!.permissions.includes("leave:approve")) {
        return res.status(403).json({ error: "Forbidden: Insufficient privileges. Missing validation key [leave:approve]." });
    }

    try {
        const request = await prisma.leaveRequest.findFirst({
            where: { id: String(req.params.id), user: { companyId: req.user!.companyId } },
        });
        if (!request) return res.status(404).json({ error: "Leave request not found." });
        if (request.status !== "PENDING") return res.status(409).json({ error: "This request has already been reviewed." });

        const updated = await prisma.leaveRequest.update({
            where: { id: request.id },
            data: { status: newStatus, hrComments: req.body?.hrComments || null },
        });

        if (newStatus === "APPROVED" && request.leaveType !== "UNPAID") {
            const year = request.startDate.getFullYear();
            await ensureDefaultAllocations(request.userId, year);
            await prisma.timeOffAllocation.update({
                where: { userId_leaveType_year: { userId: request.userId, leaveType: request.leaveType, year } },
                data: { usedDays: { increment: request.days } },
            });
        }

        return res.json({ data: updated });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
}

router.patch("/requests/:id/approve", authenticateToken, (req: AuthenticatedRequest, res: Response) => reviewRequest(req, res, "APPROVED"));
router.patch("/requests/:id/reject", authenticateToken, (req: AuthenticatedRequest, res: Response) => reviewRequest(req, res, "REJECTED"));

// =========================================================================
// 6. ALLOCATIONS (admin view / adjust)
// =========================================================================
router.get("/allocations", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    if (!req.user!.permissions.includes("leave:view_all")) {
        return res.status(403).json({ error: "Forbidden: Insufficient privileges. Missing validation key [leave:view_all]." });
    }
    try {
        const year = req.query.year ? Number(req.query.year) : new Date().getFullYear();
        const allocations = await prisma.timeOffAllocation.findMany({
            where: { year, user: { companyId: req.user!.companyId } },
            include: { user: { select: { id: true, firstName: true, lastName: true, employeeId: true } } },
        });
        return res.json({ data: allocations });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

router.put("/allocations/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    if (!req.user!.permissions.includes("leave:manage_allocation")) {
        return res.status(403).json({ error: "Forbidden: Insufficient privileges. Missing validation key [leave:manage_allocation]." });
    }
    const { leaveType, allocatedDays } = req.body;
    const year = req.body.year ? Number(req.body.year) : new Date().getFullYear();

    if (!leaveType || allocatedDays === undefined) {
        return res.status(400).json({ error: "leaveType and allocatedDays are required." });
    }

    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.userId), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });

        const allocation = await prisma.timeOffAllocation.upsert({
            where: { userId_leaveType_year: { userId: target.id, leaveType, year } },
            create: { userId: target.id, leaveType, year, allocatedDays },
            update: { allocatedDays },
        });

        return res.json({ data: allocation });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

export default router;
