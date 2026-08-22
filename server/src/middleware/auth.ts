import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
// Loads your local custom database adapter instance from your index file
import { prisma } from "../index";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key_change_me";

// Extend Express Request typing context to carry decoded session metadata
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        employeeId: string;
        email: string;
        permissions: string[];
    };
}

// =========================================================================
// 1. JWT TOKEN VALIDATION MIDDLEWARE
// =========================================================================
export const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<any> => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Parses 'Bearer <TOKEN_STRING>'

    if (!token) {
        return res.status(401).json({ error: "Access token missing. Access Denied." });
    }

    try {
        // Decode the token payload configuration parameters
        const decoded = jwt.verify(token, JWT_SECRET) as any;

        // Look up all user roles, then resolve their linked relational authorization permissions maps
        const userRoles = await prisma.userRole.findMany({
            where: { userId: decoded.id },
            include: {
                role: {
                    include: {
                        rolePermissions: {
                            include: { permission: true }
                        }
                    }
                }
            },
        });

        // Flatten all active role privileges into a simple, high-speed lookup text array
        const permissions = new Set<string>();
        userRoles.forEach((ur) => {
            ur.role.rolePermissions.forEach((rp) => {
                permissions.add(rp.permission.name);
            });
        });

        // Populate Request scope parameters to make session information available to subsequent router drivers
        req.user = {
            id: decoded.id,
            employeeId: decoded.employeeId,
            email: decoded.email,
            permissions: Array.from(permissions),
        };

        next();
    } catch (err) {
        return res.status(403).json({ error: "Invalid or expired token. Authentication failed." });
    }
};

// =========================================================================
// 2. GRANULAR PERMISSION ENFORCEMENT MIDDLEWARE
// =========================================================================
export const requirePermission = (permission: string) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): any => {
        // Guard: Block execution threads instantly if the session lacks required system permission keys
        if (!req.user || !req.user.permissions.includes(permission)) {
            return res.status(403).json({ error: `Forbidden: Insufficient privileges. Missing validation key [${permission}].` });
        }
        next();
    };
};
