import type { ReactNode } from "react";

import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Award,
} from "lucide-react";

import { Employee } from "@/types/employee";

interface EmployeeProfileProps {
  employee: Employee;
}

export default function EmployeeProfile({
  employee,
}: EmployeeProfileProps) {
  const statusLabel =
    employee.status === "PRESENT"
      ? "Present"
      : employee.status === "LEAVE"
        ? "On Leave"
        : "Absent";

  const statusColor =
    employee.status === "PRESENT"
      ? "bg-green-500"
      : employee.status === "LEAVE"
        ? "bg-purple-500"
        : "bg-yellow-500";

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">

      {/* Profile Header */}
      <section className="rounded-2xl border bg-white p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

          <img
            src={employee.avatar}
            alt={employee.name}
            className="h-28 w-28 rounded-full object-cover"
          />

          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">
              {employee.name}
            </h1>

            <p className="mt-1 text-gray-500">
              {employee.position}
            </p>

            <p className="mt-1 text-sm text-gray-400">
              {employee.employeeId}
            </p>

            <div className="mt-4 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${statusColor}`}
              />

              <span className="text-sm font-medium text-gray-700">
                {statusLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="rounded-xl border px-5 py-2.5 text-sm font-medium hover:bg-gray-50"
          >
            Edit Profile
          </button>

        </div>
      </section>

      {/* Personal Information */}
      <section className="mt-6 rounded-2xl border bg-white p-6">

        <h2 className="text-lg font-semibold text-gray-900">
          Personal Information
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">

          <InfoItem
            icon={<Mail size={18} />}
            label="Email"
            value={employee.email}
          />

          <InfoItem
            icon={<Phone size={18} />}
            label="Phone"
            value={employee.phone}
          />

          <InfoItem
            icon={<MapPin size={18} />}
            label="Location"
            value={employee.location}
          />

          <InfoItem
            icon={<Calendar size={18} />}
            label="Joining Date"
            value={employee.joiningDate}
          />

          <InfoItem
            icon={<Briefcase size={18} />}
            label="Department"
            value={employee.department}
          />

          <InfoItem
            icon={<Briefcase size={18} />}
            label="Employee ID"
            value={employee.employeeId}
          />

        </div>
      </section>

      {/* About */}
      <section className="mt-6 rounded-2xl border bg-white p-6">

        <h2 className="text-lg font-semibold text-gray-900">
          About
        </h2>

        <p className="mt-4 leading-7 text-gray-600">
          {employee.about}
        </p>

      </section>

      {/* Skills */}
      <section className="mt-6 rounded-2xl border bg-white p-6">

        <h2 className="text-lg font-semibold text-gray-900">
          Skills
        </h2>

        <div className="mt-4 flex flex-wrap gap-2">
          {employee.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-700"
            >
              {skill}
            </span>
          ))}
        </div>

      </section>

      {/* Certifications */}
      <section className="mt-6 rounded-2xl border bg-white p-6">

        <div className="flex items-center gap-2">
          <Award size={20} />

          <h2 className="text-lg font-semibold text-gray-900">
            Certifications
          </h2>
        </div>

        <div className="mt-4 space-y-3">
          {employee.certifications.map((certification) => (
            <div
              key={certification}
              className="rounded-xl border p-4 text-sm text-gray-700"
            >
              {certification}
            </div>
          ))}
        </div>

      </section>

    </main>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-4">

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
        {icon}
      </div>

      <div>
        <p className="text-xs text-gray-500">
          {label}
        </p>

        <p className="mt-1 text-sm font-medium text-gray-900">
          {value}
        </p>
      </div>

    </div>
  );
}