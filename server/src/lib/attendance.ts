import { PrismaClient } from "@prisma/client";
import { differenceInMinutes, startOfDay, endOfDay } from "date-fns";

export const STANDARD_WORKDAY_HOURS = 8;
export const HALF_DAY_THRESHOLD_HOURS = 4;

export function computeWorkHours(checkIn: Date | null, checkOut: Date | null): number | null {
    if (!checkIn || !checkOut) return null;
    return Math.round((differenceInMinutes(checkOut, checkIn) / 60) * 100) / 100;
}

export function computeExtraHours(workHours: number | null): number {
    return workHours ? Math.max(0, workHours - STANDARD_WORKDAY_HOURS) : 0;
}

export async function computeTodayStatus(
    prisma: PrismaClient,
    userId: string
): Promise<"PRESENT" | "HALF_DAY" | "ON_LEAVE" | "ABSENT"> {
    const today = startOfDay(new Date());
    const att = await prisma.attendance.findUnique({ where: { userId_date: { userId, date: today } } });
    if (att?.status === "PRESENT" || att?.status === "HALF_DAY") return att.status as "PRESENT" | "HALF_DAY";

    const leave = await prisma.leaveRequest.findFirst({
        where: {
            userId,
            status: "APPROVED",
            startDate: { lte: endOfDay(new Date()) },
            endDate: { gte: today },
        },
    });
    if (leave) return "ON_LEAVE";
    return "ABSENT";
}
