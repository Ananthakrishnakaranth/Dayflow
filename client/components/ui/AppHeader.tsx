"use client";

import Link from "next/link";
import ProfileMenu from "./ProfileMenu";

export default function AppHeader() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold"
        >
          Dayflow
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-6 md:flex">

          <Link
            href="/"
            className="text-sm text-gray-600 transition hover:text-black"
          >
            Dashboard
          </Link>

          <Link
            href="/employees"
            className="text-sm text-gray-600 transition hover:text-black"
          >
            Employees
          </Link>

          <Link
            href="/attendance"
            className="text-sm text-gray-600 transition hover:text-black"
          >
            Attendance
          </Link>

        </nav>

        {/* Profile */}
        <ProfileMenu />

      </div>
    </header>
  );
}