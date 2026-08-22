import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Employee } from "@/types/employee";

interface EmployeeCardProps {
  employee: Employee;
}

export default function EmployeeCard({
  employee,
}: EmployeeCardProps) {
  const status = {
    PRESENT: {
      label: "Present",
      color: "bg-green-500",
      text: "text-green-600",
    },
    LEAVE: {
      label: "On Leave",
      color: "bg-purple-500",
      text: "text-purple-600",
    },
    ABSENT: {
      label: "Absent",
      color: "bg-yellow-500",
      text: "text-yellow-600",
    },
  }[employee.status];

  return (
    <Link
      href={`/employees/${employee.id}`}
      className="group block rounded-2xl border bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-start justify-between">
        <img
          src={employee.avatar}
          alt={employee.name}
          className="h-16 w-16 rounded-full object-cover"
        />

        <ArrowUpRight
          size={20}
          className="text-gray-400 group-hover:text-black"
        />
      </div>

      <div className="mt-5">
        <h3 className="font-semibold">
          {employee.name}
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          {employee.position}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span
          className={`h-2.5 w-2.5 rounded-full ${status.color}`}
        />

        <span
          className={`text-sm font-medium ${status.text}`}
        >
          {status.label}
        </span>
      </div>
    </Link>
  );
}