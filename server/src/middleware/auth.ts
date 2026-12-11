import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { verifyToken } from "../lib/jwt";

// Extend Express Request typing context to carry decoded session metadata
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        employeeId: string;
        email: string;
        companyId: string;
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
        const decoded = verifyToken(token);

        // Re-fetch the user's live companyId/roles from the DB rather than trusting the JWT payload,
        // since companyId can change (e.g. reseeding replaces the Company row) after the token was issued.
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            include: {
                userRoles: {
                    include: {
                        role: {
                            include: {
                                rolePermissions: {
                                    include: { permission: true }
                                }
                            }
                        }
                    }
                }
            },
        });

        if (!user) {
            return res.status(403).json({ error: "Invalid or expired token. Authentication failed." });
        }

        // Flatten all active role privileges into a simple, high-speed lookup text array
        const permissions = new Set<string>();
        user.userRoles.forEach((ur) => {
            ur.role.rolePermissions.forEach((rp) => {
                permissions.add(rp.permission.name);
            });
        });

        // Populate Request scope parameters to make session information available to subsequent router drivers
        req.user = {
            id: user.id,
            employeeId: user.employeeId,
            email: user.email,
            companyId: user.companyId,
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
