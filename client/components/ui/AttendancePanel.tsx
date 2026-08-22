"use client";

import { useState } from "react";
import {
  CalendarDays,
  Clock,
  LogIn,
  LogOut,
} from "lucide-react";

import { attendanceRecords } from "@/data/attendance";
import { employees } from "@/data/employees";

export default function AttendancePanel() {
  const currentEmployee = employees[0];

  const initialRecord = attendanceRecords.find(
    (record) =>
      record.employeeId === currentEmployee.id &&
      record.date === "2026-08-22"
  );

  const [checkIn, setCheckIn] = useState<string | null>(
    initialRecord?.checkIn ?? null
  );

  const [checkOut, setCheckOut] = useState<string | null>(
    initialRecord?.checkOut ?? null
  );

  const [status, setStatus] = useState(
    initialRecord?.status ?? "ABSENT"
  );

  const [workingHours, setWorkingHours] = useState(
    initialRecord?.workingHours ?? "0h"
  );

  const [history, setHistory] = useState(
    attendanceRecords
  );

  function getCurrentTime() {
    const now = new Date();

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    return `${hours}:${minutes}`;
  }

  function calculateWorkingHours(
    start: string,
    end: string
  ) {
    const [startHour, startMinute] = start
      .split(":")
      .map(Number);

    const [endHour, endMinute] = end
      .split(":")
      .map(Number);

    const startTotal =
      startHour * 60 + startMinute;

    const endTotal =
      endHour * 60 + endMinute;

    const difference = endTotal - startTotal;

    if (difference < 0) {
      return "0h 0m";
    }

    const hours = Math.floor(difference / 60);
    const minutes = difference % 60;

    return `${hours}h ${minutes}m`;
  }

  function handleCheckIn() {
    const time = getCurrentTime();

    setCheckIn(time);
    setCheckOut(null);
    setStatus("PRESENT");
    setWorkingHours("0h 0m");

    setHistory((records) =>
      records.map((record) =>
        record.employeeId === currentEmployee.id &&
        record.date === "2026-08-22"
          ? {
              ...record,
              checkIn: time,
              checkOut: null,
              status: "PRESENT",
              workingHours: "0h 0m",
            }
          : record
      )
    );
  }

  function handleCheckOut() {
    if (!checkIn) return;

    const time = getCurrentTime();

    const hours = calculateWorkingHours(
      checkIn,
      time
    );

    setCheckOut(time);
    setWorkingHours(hours);

    setHistory((records) =>
      records.map((record) =>
        record.employeeId === currentEmployee.id &&
        record.date === "2026-08-22"
          ? {
              ...record,
              checkIn,
              checkOut: time,
              status: "PRESENT",
              workingHours: hours,
            }
          : record
      )
    );
  }

  const employeeRecords = history.filter(
    (record) =>
      record.employeeId === currentEmployee.id
  );

  return (
    <div className="space-y-8">

      {/* Today's Attendance */}
      <section className="rounded-2xl border bg-white p-6">

        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

          <div>
            <p className="text-sm text-gray-500">
              Today's Attendance
            </p>

            <h2 className="mt-1 text-xl font-semibold">
              {currentEmployee.name}
            </h2>

            <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
              <CalendarDays size={17} />
              August 22, 2026
            </div>
          </div>

          <div className="flex items-center gap-2">

            <span
              className={`h-3 w-3 rounded-full ${
                status === "PRESENT"
                  ? "bg-green-500"
                  : "bg-gray-400"
              }`}
            />

            <span
              className={`text-sm font-medium ${
                status === "PRESENT"
                  ? "text-green-600"
                  : "text-gray-500"
              }`}
            >
              {status === "PRESENT"
                ? "Present"
                : "Not Marked"}
            </span>

          </div>

        </div>

        {/* Time Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">

          <div className="rounded-xl bg-gray-50 p-5">

            <div className="flex items-center gap-2 text-gray-500">
              <LogIn size={18} />
              <span className="text-sm">
                Check In
              </span>
            </div>

            <p className="mt-3 text-2xl font-semibold">
              {checkIn ?? "--:--"}
            </p>

          </div>

          <div className="rounded-xl bg-gray-50 p-5">

            <div className="flex items-center gap-2 text-gray-500">
              <LogOut size={18} />
              <span className="text-sm">
                Check Out
              </span>
            </div>

            <p className="mt-3 text-2xl font-semibold">
              {checkOut ?? "--:--"}
            </p>

          </div>

          <div className="rounded-xl bg-gray-50 p-5">

            <div className="flex items-center gap-2 text-gray-500">
              <Clock size={18} />
              <span className="text-sm">
                Working Hours
              </span>
            </div>

            <p className="mt-3 text-2xl font-semibold">
              {workingHours}
            </p>

          </div>

        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-3">

          {!checkIn && (
            <button
              type="button"
              onClick={handleCheckIn}
              className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              Check In
            </button>
          )}

          {checkIn && !checkOut && (
            <button
              type="button"
              onClick={handleCheckOut}
              className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              Check Out
            </button>
          )}

          {checkIn && checkOut && (
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-xl bg-gray-200 px-6 py-3 text-sm font-medium text-gray-500"
            >
              Checked Out
            </button>
          )}

        </div>

      </section>

      {/* History */}
      <section className="rounded-2xl border bg-white p-6">

        <div>
          <h2 className="text-xl font-semibold">
            Attendance History
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Recent attendance records
          </p>
        </div>

        <div className="mt-6 overflow-x-auto">

          <table className="w-full min-w-[700px]">

            <thead>
              <tr className="border-b text-left text-sm text-gray-500">

                <th className="px-4 py-3 font-medium">
                  Date
                </th>

                <th className="px-4 py-3 font-medium">
                  Check In
                </th>

                <th className="px-4 py-3 font-medium">
                  Check Out
                </th>

                <th className="px-4 py-3 font-medium">
                  Working Hours
                </th>

                <th className="px-4 py-3 font-medium">
                  Status
                </th>

              </tr>
            </thead>

            <tbody>

              {employeeRecords.map((record) => {

                const statusStyles =
                  record.status === "PRESENT"
                    ? "bg-green-100 text-green-700"
                    : record.status === "LEAVE"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-yellow-100 text-yellow-700";

                return (
                  <tr
                    key={record.id}
                    className="border-b last:border-0"
                  >

                    <td className="px-4 py-4 text-sm font-medium">
                      {record.date}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      {record.checkIn ?? "--"}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      {record.checkOut ?? "--"}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      {record.workingHours}
                    </td>

                    <td className="px-4 py-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles}`}
                      >
                        {record.status}
                      </span>

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}