"use client";

import {
  CalendarDays,
  BriefcaseBusiness,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";

import { employees } from "@/data/employees";

export default function MyProfile() {
  // For now, use the first employee as the logged-in user.
  // Later, the backend/auth system can provide the actual logged-in employee.
  const employee = employees[0];

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      {/* Profile Header */}
      <section className="rounded-2xl border bg-white p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            {/* Profile Picture */}
            <div className="h-24 w-24 overflow-hidden rounded-full border bg-gray-100">
              <img
                src={employee.avatar}
                alt={employee.name}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Basic Information */}
            <div>
              <h1 className="text-2xl font-bold">
                {employee.name}
              </h1>

              <p className="mt-1 text-gray-500">
                {employee.position}
              </p>

              <p className="mt-2 text-sm text-gray-400">
                {employee.employeeId}
              </p>
            </div>
          </div>

          {/* Edit Profile */}
          <a
            href="/profile/edit"
            className="w-fit rounded-xl border px-5 py-3 text-sm font-medium transition hover:bg-gray-50"
          >
            Edit Profile
          </a>
        </div>
      </section>

      {/* Personal Information */}
      <section className="mt-6 rounded-2xl border bg-white p-6">
        <div className="flex items-center gap-3">
          <User size={20} />

          <h2 className="text-xl font-semibold">
            Personal Information
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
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
                Joining Date
              </p>

              <p className="mt-1 font-medium">
                {employee.joiningDate}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Employment Information */}
      <section className="mt-6 rounded-2xl border bg-white p-6">
        <div className="flex items-center gap-3">
          <BriefcaseBusiness size={20} />

          <h2 className="text-xl font-semibold">
            Employment Information
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Department */}
          <div>
            <p className="text-sm text-gray-500">
              Department
            </p>

            <p className="mt-1 font-medium">
              {employee.department}
            </p>
          </div>

          {/* Position */}
          <div>
            <p className="text-sm text-gray-500">
              Position
            </p>

            <p className="mt-1 font-medium">
              {employee.position}
            </p>
          </div>

          {/* Employee ID */}
          <div>
            <p className="text-sm text-gray-500">
              Employee ID
            </p>

            <p className="mt-1 font-medium">
              {employee.employeeId}
            </p>
          </div>

          {/* Joining Date */}
          <div>
            <p className="text-sm text-gray-500">
              Joining Date
            </p>

            <p className="mt-1 font-medium">
              {employee.joiningDate}
            </p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="mt-6 rounded-2xl border bg-white p-6">
        <h2 className="text-xl font-semibold">
          About Me
        </h2>

        <p className="mt-4 leading-7 text-gray-600">
          {employee.about}
        </p>
      </section>

      {/* Skills */}
      <section className="mt-6 rounded-2xl border bg-white p-6">
        <h2 className="text-xl font-semibold">
          Skills
        </h2>

        <div className="mt-4 flex flex-wrap gap-2">
          {employee.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* Attendance */}
      <section className="mt-6 rounded-2xl border bg-white p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              My Attendance
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View your attendance records and working hours.
            </p>
          </div>

          <a
            href="/attendance"
            className="inline-flex w-fit rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            View Attendance
          </a>
        </div>
      </section>
    </main>
  );
}