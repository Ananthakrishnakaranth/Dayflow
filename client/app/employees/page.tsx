import { employees } from "@/data/employees";
import EmployeeCard from "@/components/ui/EmployeeCard";
import { Search, Plus } from "lucide-react";

export default function EmployeesPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">

      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Employees
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage and view all employees
          </p>
        </div>  

        <button className="flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white">
          <Plus size={18} />
          New Employee
        </button>
      </div>

      <div className="relative mt-8 max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          placeholder="Search employees..."
          className="w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm outline-none"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {employees.map((employee) => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
          />
        ))}
      </div>

    </main>
  );
}