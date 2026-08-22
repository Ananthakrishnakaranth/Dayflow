"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import EmployeeCard from "@/components/ui/EmployeeCard";
import { api, apiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { EmployeeCardData } from "@/types/employee";

export default function EmployeesPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<EmployeeCardData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/employees", { params: search ? { search } : {} });
        setEmployees(res.data.data);
      } catch (err) {
        setError(apiErrorMessage(err, "Could not load employees."));
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timeout);
  }, [search]);

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Employees</h1>
          <p className="mt-2 text-gray-500">Manage and view all employees.</p>
        </div>

        {user?.isAdmin && (
          <Link
            href="/employees/new"
            className="inline-flex w-fit items-center justify-center rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            NEW
          </Link>
        )}
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or employee ID"
          className="w-full max-w-md rounded-xl border px-4 py-2.5 text-sm outline-none focus:border-black"
        />
      </div>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      {loading ? (
        <p className="py-10 text-center text-sm text-gray-400">Loading employees…</p>
      ) : employees.length === 0 ? (
        <section className="rounded-2xl border bg-white p-10 text-center">
          <h2 className="text-lg font-semibold">No employees found</h2>
          <p className="mt-2 text-sm text-gray-500">
            {search ? "Try a different search." : "Add your first employee to get started."}
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {employees.map((employee) => (
            <EmployeeCard key={employee.id} employee={employee} />
          ))}
        </section>
      )}
    </main>
  );
}
