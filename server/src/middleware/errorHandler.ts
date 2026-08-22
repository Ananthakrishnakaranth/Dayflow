import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";

// Safety-net error handler - routes handle their own errors via try/catch,
// this only catches what slips past (multer errors, thrown Prisma errors, etc).
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            return res.status(409).json({ error: "A record with this value already exists." });
        }
        if (err.code === "P2025") {
            return res.status(404).json({ error: "Record not found." });
        }
    }

    if (err?.name === "MulterError" || /only .*allowed/i.test(err?.message ?? "")) {
        return res.status(400).json({ error: err.message });
    }

    console.error("Unhandled error:", err);
    return res.status(500).json({ error: "Internal server error." });
}

export function notFoundHandler(_req: Request, res: Response) {
    return res.status(404).json({ error: "Not found." });
}
