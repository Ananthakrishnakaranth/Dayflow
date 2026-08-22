"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ProfileMenu from "./ProfileMenu";
import { useAuth } from "@/lib/auth-context";
import { useTodayAttendance } from "@/lib/useTodayAttendance";

export default function AppHeader() {
  const pathname = usePathname();
  const { isCheckedIn, checkIn, checkOut, loading } = useTodayAttendance();

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      className={`text-sm transition hover:text-black ${
        pathname.startsWith(href) ? "font-semibold text-black" : "text-gray-600"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/employees" className="text-xl font-bold">
          Dayflow
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLink("/employees", "Employees")}
          {navLink("/attendance", "Attendance")}
          {navLink("/timeoff", "Time off")}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => (isCheckedIn ? checkOut() : checkIn())}
            className="rounded-md border px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-black disabled:opacity-50"
          >
            {isCheckedIn ? "Check out" : "Check in"}
          </button>

          {/* Profile */}
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
