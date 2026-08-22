"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, User } from "lucide-react";

import { useAuth } from "@/lib/auth-context";
import { fileUrl } from "@/lib/api";

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  if (!user) return null;

  const fullName = `${user.firstName} ${user.lastName}`;
  const avatar = fileUrl(user.profilePictureUrl);

  return (
    <div className="relative">
      {/* Avatar Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border bg-white p-1 pr-3 transition hover:bg-gray-50"
      >
        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gray-900 text-xs font-semibold text-white">
          {avatar ? (
            <img src={avatar} alt={fullName} className="h-full w-full object-cover" />
          ) : (
            user.firstName.charAt(0)
          )}
        </div>

        <span className="hidden text-sm font-medium md:block">
          {fullName}
        </span>

        <ChevronDown
          size={16}
          className={`transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border bg-white shadow-lg">
          {/* My Profile */}
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm transition hover:bg-gray-50"
          >
            <User size={17} />
            <span>My Profile</span>
          </Link>

          {/* Divider */}
          <div className="border-t" />

          {/* Logout */}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={17} />
            <span>Log Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
