"use client";

import {
  User,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
  HeartPulse,
} from "lucide-react";

import { employees } from "@/data/employees";

export default function PrivateInformation() {
  const employee = employees[0];

  return (
    <section className="rounded-2xl border bg-white p-6">
      <div className="flex items-center gap-3">
        <User size={20} />

        <div>
          <h2 className="text-xl font-semibold">
            Private Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your personal and private employee information.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Full Name */}
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <User size={18} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Full Name
            </p>

            <p className="mt-1 font-medium">
              {employee.name}
            </p>
          </div>
        </div>

        {/* Email */}
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <Mail size={18} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Email
            </p>

            <p className="mt-1 font-medium">
              {employee.email}
            </p>
          </div>
        </div>

        {/* Phone */}
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <Phone size={18} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Phone
            </p>

            <p className="mt-1 font-medium">
              {employee.phone}
            </p>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <MapPin size={18} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Location
            </p>

            <p className="mt-1 font-medium">
              {employee.location}
            </p>
          </div>
        </div>

        {/* Joining Date */}
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <CalendarDays size={18} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Date of Joining
            </p>

            <p className="mt-1 font-medium">
              {employee.joiningDate}
            </p>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <HeartPulse size={18} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Emergency Contact
            </p>

            <p className="mt-1 font-medium">
              Not provided
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}