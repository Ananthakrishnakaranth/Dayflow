import { PrismaClient } from "@prisma/client";

export function deriveCompanyCode(companyName: string): string {
    const words = companyName.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return (words[0] ?? "XX").substring(0, 2).toUpperCase().padEnd(2, "X");
}

export async function generateUniqueCompanyCode(prisma: PrismaClient, companyName: string): Promise<string> {
    const base = deriveCompanyCode(companyName);
    let candidate = base;
    let suffix = 1;
    while (await prisma.company.findUnique({ where: { code: candidate } })) {
        candidate = `${base}${suffix++}`;
    }
    return candidate;
}

function buildNamePart(firstName: string, lastName: string): string {
    const f = (firstName || "").substring(0, 2).toUpperCase().padEnd(2, "X");
    const l = (lastName || "").substring(0, 2).toUpperCase().padEnd(2, "X");
    return `${f}${l}`;
}

export async function generateEmployeeId(
    prisma: PrismaClient,
    companyId: string,
    companyCode: string,
    firstName: string,
    lastName: string
): Promise<string> {
    const year = new Date().getFullYear();
    const yearCount = await prisma.user.count({
        where: {
            companyId,
            createdAt: {
                gte: new Date(year, 0, 1),
                lte: new Date(year, 11, 31, 23, 59, 59, 999),
            },
        },
    });
    const serial = String(yearCount + 1).padStart(4, "0");
    return `${companyCode}${buildNamePart(firstName, lastName)}${year}${serial}`;
}
