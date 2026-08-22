import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
// Reuse the common adapter-configured instance
import { prisma } from "../index";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key_change_me";

export interface AuthenticatedRequest extends Request {
    user?: { id: string; employeeId: string; email: string; permissions: string[] };
}

export const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<any> => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Access token missing" });

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        const userRoles = await prisma.userRole.findMany({
            where: { userId: decoded.id },
            include: { role: { include: { rolePermissions: { include: { permission: true } } } } },
        });

        const permissions = new Set<string>();
        userRoles.forEach((ur) => ur.role.rolePermissions.forEach((rp) => permissions.add(rp.permission.name)));

        req.user = { id: decoded.id, employeeId: decoded.employeeId, email: decoded.email, permissions: Array.from(permissions) };
        next();
    } catch (err) {
        return res.status(403).json({ error: "Invalid or expired token" });
    }
};
