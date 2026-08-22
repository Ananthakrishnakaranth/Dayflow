import Link from "next/link";
import { notFound } from "next/navigation";

import { employees } from "@/data/employees";
import EmployeeProfile from "@/components/ui/EmployeeProfile";

interface EmployeePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EmployeePage({
  params,
}: EmployeePageProps) {
  const { id } = await params;

  const employee = employees.find(
    (employee) => employee.id === id
  );

  if (!employee) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="space-y-6">
        {/* Employee Profile */}
        <EmployeeProfile employee={employee} />

        {/* Profile Navigation */}
        <div className="flex justify-end">
          <Link
            href="/profile"
            className="inline-flex rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            View My Profile
          </Link>
        </div>
      </div>
    </main>
  );
}