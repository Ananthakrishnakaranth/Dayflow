"use client";

import { useState } from "react";
import { employees } from "@/data/employees";

export default function EditProfilePage() {
  const employee = employees[0];

  const [name, setName] = useState(employee.name);
  const [email, setEmail] = useState(employee.email);
  const [phone, setPhone] = useState(employee.phone);
  const [location, setLocation] = useState(employee.location);
  const [department, setDepartment] = useState(employee.department);
  const [role, setRole] = useState(employee.position);
  const [about, setAbout] = useState(employee.about);

  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Frontend only for now.
    // Backend/API can be connected later.
    setMessage("Profile changes saved successfully.");
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Edit Profile</h1>

        <p className="mt-2 text-gray-500">
          Update your personal and employment information.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Picture */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Profile Picture</h2>

          <div className="mt-5 flex items-center gap-5">
            <div className="h-24 w-24 overflow-hidden rounded-full border bg-gray-100">
              <img
                src={employee.avatar}
                alt={employee.name}
                className="h-full w-full object-cover"
              />
            </div>

            <button
              type="button"
              className="rounded-xl border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              Change Picture
            </button>
          </div>
        </section>

        {/* Personal Information */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Personal Information</h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Name */}
            <div>
              <label className="text-sm font-medium">Full Name</label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-medium">Email</label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-sm font-medium">Phone</label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Location */}
            <div>
              <label className="text-sm font-medium">Location</label>

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>
          </div>
        </section>

        {/* Employment Information */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">
            Employment Information
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Department */}
            <div>
              <label className="text-sm font-medium">Department</label>

              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Position */}
            <div>
              <label className="text-sm font-medium">Position</label>

              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Employee ID */}
            <div>
              <label className="text-sm font-medium">Employee ID</label>

              <input
                type="text"
                value={employee.employeeId}
                disabled
                className="mt-2 w-full cursor-not-allowed rounded-xl border bg-gray-100 px-4 py-3 text-gray-500"
              />
            </div>

            {/* Joining Date */}
            <div>
              <label className="text-sm font-medium">Joining Date</label>

              <input
                type="text"
                value={employee.joiningDate}
                disabled
                className="mt-2 w-full cursor-not-allowed rounded-xl border bg-gray-100 px-4 py-3 text-gray-500"
              />
            </div>
          </div>
        </section>

        {/* About */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">About Me</h2>

          <textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={5}
            className="mt-5 w-full resize-none rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
            placeholder="Tell us about yourself..."
          />
        </section>

        {/* Skills */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Skills</h2>

          <div className="mt-5 flex flex-wrap gap-2">
            {employee.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700"
              >
                {skill}
              </span>
            ))}
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Skill editing can be connected to the backend later.
          </p>
        </section>

        {/* Buttons */}
        <section className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <a
            href="/profile"
            className="rounded-xl border px-6 py-3 text-center text-sm font-medium transition hover:bg-gray-50"
          >
            Cancel
          </a>

          <button
            type="submit"
            className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Save Changes
          </button>
        </section>

        {/* Success message */}
        {message && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}
      </form>
    </main>
  );
}