"use client";

import { useState } from "react";

export default function NewEmployeePage() {
  const [formData, setFormData] = useState({
    name: "",
    employeeId: "",
    email: "",
    phone: "",
    department: "",
    role: "",
    location: "",
    joiningDate: "",
    about: "",
    skills: "",
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    console.log("New employee:", formData);

    alert("Employee form submitted!");
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Add New Employee
        </h1>

        <p className="mt-2 text-gray-500">
          Add a new employee to the organization.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Basic Information */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">
            Basic Information
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">

            <div>
              <label
                htmlFor="name"
                className="text-sm font-medium"
              >
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="employeeId"
                className="text-sm font-medium"
              >
                Employee ID
              </label>

              <input
                id="employeeId"
                name="employeeId"
                type="text"
                value={formData.employeeId}
                onChange={handleChange}
                placeholder="EMP002"
                required
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="text-sm font-medium"
              >
                Phone
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 9876543210"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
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

            <div>
              <label
                htmlFor="department"
                className="text-sm font-medium"
              >
                Department
              </label>

              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-black"
              >
                <option value="">
                  Select department
                </option>
                <option value="Engineering">
                  Engineering
                </option>
                <option value="Human Resources">
                  Human Resources
                </option>
                <option value="Finance">
                  Finance
                </option>
                <option value="Marketing">
                  Marketing
                </option>
                <option value="Sales">
                  Sales
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="role"
                className="text-sm font-medium"
              >
                Position / Role
              </label>

              <input
                id="role"
                name="role"
                type="text"
                value={formData.role}
                onChange={handleChange}
                placeholder="Software Engineer"
                required
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="location"
                className="text-sm font-medium"
              >
                Location
              </label>

              <input
                id="location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                placeholder="Bangalore"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="joiningDate"
                className="text-sm font-medium"
              >
                Joining Date
              </label>

              <input
                id="joiningDate"
                name="joiningDate"
                type="date"
                value={formData.joiningDate}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

          </div>
        </section>

        {/* Additional Information */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">
            Additional Information
          </h2>

          <div className="mt-6 space-y-5">

            <div>
              <label
                htmlFor="about"
                className="text-sm font-medium"
              >
                About
              </label>

              <textarea
                id="about"
                name="about"
                value={formData.about}
                onChange={handleChange}
                rows={5}
                placeholder="Write a short description..."
                className="mt-2 w-full resize-none rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="skills"
                className="text-sm font-medium"
              >
                Skills
              </label>

              <input
                id="skills"
                name="skills"
                type="text"
                value={formData.skills}
                onChange={handleChange}
                placeholder="React, Next.js, PostgreSQL"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />

              <p className="mt-2 text-xs text-gray-500">
                Separate skills with commas.
              </p>
            </div>

          </div>
        </section>

        {/* Buttons */}
        <div className="flex justify-end gap-3">

          <a
            href="/employees"
            className="rounded-xl border px-6 py-3 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </a>

          <button
            type="submit"
            className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
          >
            Create Employee
          </button>

        </div>

      </form>
    </main>
  );
}