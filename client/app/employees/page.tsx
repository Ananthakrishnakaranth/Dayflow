import Link from "next/link";

import EmployeeCard from "@/components/ui/EmployeeCard";
import { employees } from "@/data/employees";

export default function EmployeesPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Employees
          </h1>

          <p className="mt-2 text-gray-500">
            Manage and view all employees.
          </p>
        </div>

        {/* NEW */}
        <Link
          href="/employees/new"
          className="inline-flex w-fit items-center justify-center rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          NEW
        </Link>
      </div>

      {/* Employee List */}
      {employees.length === 0 ? (
        <section className="rounded-2xl border bg-white p-10 text-center">
          <h2 className="text-lg font-semibold">
            No employees found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Add your first employee to get started.
          </p>

          <Link
            href="/employees/new"
            className="mt-5 inline-flex rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Add Employee
          </Link>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {employees.map((employee) => (
            <EmployeeCard
              key={employee.id}
              employee={employee}
            />
          ))}
        </section>
      )}
    </main>
  );
}