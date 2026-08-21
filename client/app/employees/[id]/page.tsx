import { notFound } from "next/navigation";

import { employees } from "@/data/employees";
import EmployeeProfile from "@/components/ui/EmployeeCard";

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

  return <EmployeeProfile employee={employee} />;
}