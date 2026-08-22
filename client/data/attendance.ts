import { AttendanceRecord } from "@/types/attendance";

export const attendanceRecords: AttendanceRecord[] = [
  {
  id: "att-001",
  employeeId: "1",
  date: "2026-08-22",
  checkIn: null,
  checkOut: null,
  status: "ABSENT",
  workingHours: "0h",
  },
  {
    id: "att-002",
    employeeId: "1",
    date: "2026-08-21",
    checkIn: "09:05",
    checkOut: "18:10",
    status: "PRESENT",
    workingHours: "9h 05m",
  },
  {
    id: "att-003",
    employeeId: "1",
    date: "2026-08-20",
    checkIn: null,
    checkOut: null,
    status: "LEAVE",
    workingHours: "0h",
  },
  {
    id: "att-004",
    employeeId: "2",
    date: "2026-08-22",
    checkIn: null,
    checkOut: null,
    status: "LEAVE",
    workingHours: "0h",
  },
  {
    id: "att-005",
    employeeId: "3",
    date: "2026-08-22",
    checkIn: null,
    checkOut: null,
    status: "ABSENT",
    workingHours: "0h",
  },
];