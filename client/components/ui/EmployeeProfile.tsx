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

export default function EmployeeProfile() {
  // For now, use the first employee as the logged-in employee.
  // Later this can come from authentication/backend.
  const employee = employees[0];

  return (
    <div className="space-y-6">

      {/* =========================
          PROFILE HEADER
      ========================== */}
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

              {/* Attendance Status */}
              <div className="mt-2 flex items-center gap-2 text-sm">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500" />

                <span className="text-green-600">
                  Present
                </span>
              </div>
            </div>
          </div>

          {/* Edit Profile Button */}
          <a
            href="/profile/edit"
            className="inline-flex w-fit items-center justify-center rounded-xl border px-5 py-3 text-sm font-medium transition hover:bg-gray-50"
          >
            Edit Profile
          </a>
        </div>
      </section>


      {/* =========================
          PERSONAL INFORMATION
      ========================== */}
      <section className="rounded-2xl border bg-white p-6">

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


          {/* Department */}
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <BriefcaseBusiness size={18} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Department
              </p>

              <p className="mt-1 font-medium">
                {employee.department}
              </p>
            </div>
          </div>


          {/* Employee ID */}
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <BriefcaseBusiness size={18} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Employee ID
              </p>

              <p className="mt-1 font-medium">
                {employee.employeeId}
              </p>
            </div>
          </div>

        </div>
      </section>


      {/* =========================
          ABOUT
      ========================== */}
      <section className="rounded-2xl border bg-white p-6">

        <h2 className="text-xl font-semibold">
          About
        </h2>

        <p className="mt-4 leading-7 text-gray-600">
          {employee.about}
        </p>

      </section>


      {/* =========================
          SKILLS
      ========================== */}
      <section className="rounded-2xl border bg-white p-6">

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


      {/* =========================
          MY ATTENDANCE
      ========================== */}
      <section className="rounded-2xl border bg-white p-6">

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

    </div>
  );
}