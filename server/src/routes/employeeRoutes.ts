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
            include: { profile: true, manager: true, company: true, skills: true, certifications: true },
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
            about: user.profile?.about ?? null,
            whatILoveAboutJob: user.profile?.whatILoveAboutJob ?? null,
            interestsAndHobbies: user.profile?.interestsAndHobbies ?? null,
            skills: user.skills.map((s) => ({ id: s.id, name: s.name })),
            certifications: user.certifications.map((c) => ({ id: c.id, name: c.name })),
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
const SELF_EDITABLE_FIELDS = ["phone", "residingAddress", "about", "whatILoveAboutJob", "interestsAndHobbies"];
const ADMIN_EDITABLE_PROFILE_FIELDS = [
    "phone", "department", "designation", "officeLocation", "dateOfJoining",
    "dateOfBirth", "residingAddress", "nationality", "personalEmail", "gender", "maritalStatus",
    "bankAccountNumber", "bankName", "ifscCode", "panNumber", "uanNumber",
    "about", "whatILoveAboutJob", "interestsAndHobbies",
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

// =========================================================================
// 5. SKILLS & CERTIFICATIONS (self or admin)
// =========================================================================
function canEditResume(req: AuthenticatedRequest, targetId: string): boolean {
    return req.user!.id === targetId || req.user!.permissions.includes("profile:edit_all");
}

router.post("/:id/skills", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "name is required." });
    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.id), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });
        if (!canEditResume(req, target.id)) return res.status(403).json({ error: "Forbidden: you may only edit your own skills." });

        const skill = await prisma.skill.create({ data: { userId: target.id, name } });
        return res.status(201).json({ data: skill });
    } catch (error: any) {
        if (error.code === "P2002") return res.status(409).json({ error: "This skill is already listed." });
        return res.status(400).json({ error: error.message });
    }
});

router.delete("/:id/skills/:skillId", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.id), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });
        if (!canEditResume(req, target.id)) return res.status(403).json({ error: "Forbidden: you may only edit your own skills." });

        const skill = await prisma.skill.findFirst({ where: { id: String(req.params.skillId), userId: target.id } });
        if (!skill) return res.status(404).json({ error: "Skill not found." });

        await prisma.skill.delete({ where: { id: skill.id } });
        return res.json({ message: "Skill removed." });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

router.post("/:id/certifications", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "name is required." });
    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.id), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });
        if (!canEditResume(req, target.id)) return res.status(403).json({ error: "Forbidden: you may only edit your own certifications." });

        const certification = await prisma.certification.create({ data: { userId: target.id, name } });
        return res.status(201).json({ data: certification });
    } catch (error: any) {
        if (error.code === "P2002") return res.status(409).json({ error: "This certification is already listed." });
        return res.status(400).json({ error: error.message });
    }
});

router.delete("/:id/certifications/:certId", authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
        const target = await prisma.user.findFirst({ where: { id: String(req.params.id), companyId: req.user!.companyId } });
        if (!target) return res.status(404).json({ error: "Employee not found." });
        if (!canEditResume(req, target.id)) return res.status(403).json({ error: "Forbidden: you may only edit your own certifications." });

        const certification = await prisma.certification.findFirst({ where: { id: String(req.params.certId), userId: target.id } });
        if (!certification) return res.status(404).json({ error: "Certification not found." });

        await prisma.certification.delete({ where: { id: certification.id } });
        return res.json({ message: "Certification removed." });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

export default router;
