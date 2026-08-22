import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticateToken, requirePermission, AuthenticatedRequest } from "../middleware/auth";
import { avatarUpload } from "../lib/upload";
import { computeTodayStatus } from "../lib/attendance";

const router = Router();

function toDirectoryCard(user: any, todayStatus: string) {
    return {
        id: user.id,
        employeeId: user.employeeId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePictureUrl: user.profile?.profilePictureUrl ?? null,
        department: user.profile?.department ?? null,
        todayStatus,
    };
}

// =========================================================================
// 1. LIST EMPLOYEE DIRECTORY (company-scoped)
// =========================================================================
router.get("/", authenticateToken, requirePermission("employee:profile_view"), async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const search = (req.query.search as string) || "";

    try {
        const users = await prisma.user.findMany({
            where: {
                companyId: req.user!.companyId,
                ...(search && {
                    OR: [
                        { firstName: { contains: search } },
                        { lastName: { contains: search } },
                        { email: { contains: search } },
                        { employeeId: { contains: search } },
                    ],
                }),
            },
            include: { profile: true },
            orderBy: { firstName: "asc" },
        });

        const withStatus = await Promise.all(
            users.map(async (u) => toDirectoryCard(u, await computeTodayStatus(prisma, u.id)))
        );

        return res.json({ data: withStatus });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 2. GET ONE EMPLOYEE (Private Info restricted to self or profile:edit_all)
// =========================================================================
router.get("/:id", authenticateToken, requirePermission("employee:profile_view"), async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const user = await prisma.user.findFirst({
            where: { id: String(req.params.id), companyId: req.user!.companyId },
            include: { profile: true, manager: true, company: true },
        });
        if (!user) return res.status(404).json({ error: "Employee not found." });

        const canViewPrivate = req.user!.id === user.id || req.user!.permissions.includes("profile:edit_all");

        const base = {
            id: user.id,
            employeeId: user.employeeId,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            profilePictureUrl: user.profile?.profilePictureUrl ?? null,
            department: user.profile?.department ?? null,
            designation: user.profile?.designation ?? null,
            officeLocation: user.profile?.officeLocation ?? null,
            managerName: user.manager ? `${user.manager.firstName} ${user.manager.lastName}` : null,
            companyName: user.company.name,
            dateOfJoining: user.profile?.dateOfJoining ?? null,
        };

        if (!canViewPrivate) return res.json({ data: base });

        return res.json({
            data: {
                ...base,
                phone: user.profile?.phone ?? null,
                dateOfBirth: user.profile?.dateOfBirth ?? null,
                residingAddress: user.profile?.residingAddress ?? null,
                nationality: user.profile?.nationality ?? null,
                personalEmail: user.profile?.personalEmail ?? null,
                gender: user.profile?.gender ?? null,
                maritalStatus: user.profile?.maritalStatus ?? null,
                bankAccountNumber: user.profile?.bankAccountNumber ?? null,
                bankName: user.profile?.bankName ?? null,
                ifscCode: user.profile?.ifscCode ?? null,
                panNumber: user.profile?.panNumber ?? null,
                uanNumber: user.profile?.uanNumber ?? null,
            },
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// =========================================================================
// 3. EDIT EMPLOYEE (self: limited fields / admin: full fields)
// =========================================================================
const SELF_EDITABLE_FIELDS = ["phone", "residingAddress"];
const ADMIN_EDITABLE_PROFILE_FIELDS = [
    "phone", "department", "designation", "officeLocation", "dateOfJoining",
    "dateOfBirth", "residingAddress", "nationality", "personalEmail", "gender", "maritalStatus",
    "bankAccountNumber", "bankName", "ifscCode", "panNumber", "uanNumber",
];

router.patch("/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.id), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });

        const isSelf = req.user!.id === target.id;
        const isAdmin = req.user!.permissions.includes("profile:edit_all");
        if (!isSelf && !isAdmin) {
            return res.status(403).json({ error: "Forbidden: you may only edit your own profile." });
        }

        const allowedFields = isAdmin ? ADMIN_EDITABLE_PROFILE_FIELDS : SELF_EDITABLE_FIELDS;
        const profileData: Record<string, any> = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) profileData[field] = req.body[field];
        }
        if (["dateOfBirth", "dateOfJoining"].some((f) => profileData[f])) {
            for (const f of ["dateOfBirth", "dateOfJoining"]) {
                if (profileData[f]) profileData[f] = new Date(profileData[f]);
            }
        }

        const userData: Record<string, any> = {};
        if (isAdmin) {
            if (req.body.firstName !== undefined) userData.firstName = req.body.firstName;
            if (req.body.lastName !== undefined) userData.lastName = req.body.lastName;
            if (req.body.managerId !== undefined) userData.managerId = req.body.managerId;
        }

        const updated = await prisma.user.update({
            where: { id: target.id },
            data: {
                ...userData,
                profile: { upsert: { create: profileData, update: profileData } },
            },
            include: { profile: true },
        });

        return res.json({
            data: {
                id: updated.id,
                firstName: updated.firstName,
                lastName: updated.lastName,
                profile: updated.profile,
            },
        });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

// =========================================================================
// 4. UPLOAD AVATAR (self or admin)
// =========================================================================
router.post("/:id/avatar", authenticateToken, avatarUpload.single("avatar"), async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.id), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });

        const isSelf = req.user!.id === target.id;
        const isAdmin = req.user!.permissions.includes("profile:edit_all");
        if (!isSelf && !isAdmin) return res.status(403).json({ error: "Forbidden: you may only edit your own avatar." });

        if (!req.file) return res.status(400).json({ error: "No file uploaded." });

        const profilePictureUrl = `/uploads/avatars/${req.file.filename}`;
        await prisma.profile.upsert({
            where: { userId: target.id },
            create: { userId: target.id, profilePictureUrl },
            update: { profilePictureUrl },
        });

        return res.json({ profilePictureUrl });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

export default router;
