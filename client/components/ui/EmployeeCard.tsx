import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EmployeeCardData } from "@/types/employee";
import { fileUrl } from "@/lib/api";

interface EmployeeCardProps {
  employee: EmployeeCardData;
}

const STATUS_STYLES: Record<EmployeeCardData["todayStatus"], { label: string; color: string; text: string }> = {
  PRESENT: { label: "Present", color: "bg-green-500", text: "text-green-600" },
  HALF_DAY: { label: "Half Day", color: "bg-blue-500", text: "text-blue-600" },
  ON_LEAVE: { label: "On Leave", color: "bg-purple-500", text: "text-purple-600" },
  ABSENT: { label: "Absent", color: "bg-yellow-500", text: "text-yellow-600" },
};

export default function EmployeeCard({ employee }: EmployeeCardProps) {
  const status = STATUS_STYLES[employee.todayStatus];
  const fullName = `${employee.firstName} ${employee.lastName}`;
  const avatar = fileUrl(employee.profilePictureUrl);

  return (
    <Link
      href={`/employees/${employee.id}`}
      className="group block rounded-2xl border bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-lg font-semibold text-gray-500">
          {avatar ? (
            <img src={avatar} alt={fullName} className="h-full w-full object-cover" />
          ) : (
            employee.firstName.charAt(0)
          )}
        </div>

        <ArrowUpRight size={20} className="text-gray-400 group-hover:text-black" />
      </div>

      <div className="mt-5">
        <h3 className="font-semibold">{fullName}</h3>
        <p className="mt-1 text-sm text-gray-500">{employee.department ?? "—"}</p>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${status.color}`} />
        <span className={`text-sm font-medium ${status.text}`}>{status.label}</span>
      </div>
    </Link>
  );
}
