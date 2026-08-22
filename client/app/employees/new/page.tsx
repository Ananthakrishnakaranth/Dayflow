"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, apiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function NewEmployeePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    roleName: "EMPLOYEE",
    department: "",
    designation: "",
    officeLocation: "",
    about: "",
    skills: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ employeeId: string; temporaryPassword: string; emailSent: boolean } | null>(null);

  useEffect(() => {
    if (!authLoading && user && !user.isAdmin) {
      router.replace("/employees");
    }
  }, [authLoading, user, router]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const nameParts = formData.name.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ") || nameParts[0];

      const registerRes = await api.post("/auth/register-employee", {
        firstName,
        lastName,
        email: formData.email.trim(),
        roleName: formData.roleName,
        phone: formData.phone.trim() || undefined,
      });

      const newEmployeeId: string = registerRes.data.data.employeeId;

      // Look up the new user's internal id to attach the rest of the profile fields.
      const list = await api.get("/employees", { params: { search: newEmployeeId } });
      const created = list.data.data.find((e: { employeeId: string }) => e.employeeId === newEmployeeId);

      if (created) {
        await api.patch(`/employees/${created.id}`, {
          department: formData.department || undefined,
          designation: formData.designation || undefined,
          officeLocation: formData.officeLocation || undefined,
          about: formData.about || undefined,
        });

        const skills = formData.skills.split(",").map((s) => s.trim()).filter(Boolean);
        for (const skillName of skills) {
          await api.post(`/employees/${created.id}/skills`, { name: skillName });
        }
      }

      setResult({
        employeeId: newEmployeeId,
        temporaryPassword: registerRes.data.data.temporaryPassword,
        emailSent: registerRes.data.emailSent,
      });
    } catch (err) {
      setError(apiErrorMessage(err, "Could not create this employee."));
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <main className="mx-auto w-full max-w-2xl px-6 py-16">
        <section className="rounded-2xl border bg-white p-8 text-center">
          <h1 className="text-2xl font-bold">Employee created</h1>
          <p className="mt-3 text-gray-600">
            {result.emailSent
              ? "Login credentials were emailed to the employee."
              : "Could not send the email automatically - share these credentials manually."}
          </p>

          <div className="mt-6 space-y-2 rounded-xl bg-gray-50 p-5 text-left text-sm">
            <p>
              <span className="text-gray-500">Login ID: </span>
              <strong>{result.employeeId}</strong>
            </p>
            <p>
              <span className="text-gray-500">Temporary Password: </span>
              <strong>{result.temporaryPassword}</strong>
            </p>
          </div>

          <div className="mt-8 flex justify-center gap-3">
            <a href="/employees" className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800">
              Back to Employees
            </a>
            <button
              onClick={() => setResult(null)}
              className="rounded-xl border px-6 py-3 text-sm font-medium hover:bg-gray-50"
            >
              Add another
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Add New Employee</h1>
        <p className="mt-2 text-gray-500">Add a new employee to the organization.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Basic Information</h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="text-sm font-medium">Full Name</label>
              <input
                id="name" name="name" type="text" value={formData.name} onChange={handleChange}
                placeholder="John Doe" required
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <input
                id="email" name="email" type="email" value={formData.email} onChange={handleChange}
                placeholder="john@example.com" required
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="phone" className="text-sm font-medium">Phone</label>
              <input
                id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange}
                placeholder="+91 9876543210"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="roleName" className="text-sm font-medium">Access Role</label>
              <select
                id="roleName" name="roleName" value={formData.roleName} onChange={handleChange}
                className="mt-2 w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-black"
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="ADMIN">Admin / HR</option>
              </select>
            </div>
          </div>
        </section>

        {/* Employment Information */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Employment Information</h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="department" className="text-sm font-medium">Department</label>
              <select
                id="department" name="department" value={formData.department} onChange={handleChange}
                className="mt-2 w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-black"
              >
                <option value="">Select department</option>
                <option value="Engineering">Engineering</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
              </select>
            </div>

            <div>
              <label htmlFor="designation" className="text-sm font-medium">Position / Role</label>
              <input
                id="designation" name="designation" type="text" value={formData.designation} onChange={handleChange}
                placeholder="Software Engineer"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="officeLocation" className="text-sm font-medium">Location</label>
              <input
                id="officeLocation" name="officeLocation" type="text" value={formData.officeLocation} onChange={handleChange}
                placeholder="Bangalore"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>
          </div>
        </section>

        {/* Additional Information */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Additional Information</h2>

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="about" className="text-sm font-medium">About</label>
              <textarea
                id="about" name="about" value={formData.about} onChange={handleChange} rows={5}
                placeholder="Write a short description..."
                className="mt-2 w-full resize-none rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="skills" className="text-sm font-medium">Skills</label>
              <input
                id="skills" name="skills" type="text" value={formData.skills} onChange={handleChange}
                placeholder="React, Next.js, PostgreSQL"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
              />
              <p className="mt-2 text-xs text-gray-500">Separate skills with commas.</p>
            </div>
          </div>
        </section>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex justify-end gap-3">
          <a href="/employees" className="rounded-xl border px-6 py-3 text-sm font-medium hover:bg-gray-50">
            Cancel
          </a>
          <button
            type="submit" disabled={submitting}
            className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {submitting ? "Creating…" : "Create Employee"}
          </button>
        </div>
      </form>
    </main>
  );
}
