"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Flag, Heart, Landmark, MapPin, User } from "lucide-react";
import { api, apiErrorMessage } from "@/lib/api";
import { EmployeeDetail } from "@/types/employee";

interface PrivateInformationProps {
  id: string;
}

export default function PrivateInformation({ id }: PrivateInformationProps) {
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get(`/employees/${id}`)
      .then((res) => active && setEmployee(res.data.data))
      .catch((err) => active && setError(apiErrorMessage(err, "Could not load private information.")));
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <p className="text-sm text-red-500">{error}</p>;
  if (!employee) return null;

  return (
    <section className="rounded-2xl border bg-white p-6">
      <div className="flex items-center gap-3">
        <User size={20} />
        <div>
          <h2 className="text-xl font-semibold">Private Information</h2>
          <p className="mt-1 text-sm text-gray-500">Your personal and private employee information.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Row icon={<CalendarDays size={18} />} label="Date of Birth" value={fmtDate(employee.dateOfBirth)} />
        <Row icon={<MapPin size={18} />} label="Residing Address" value={employee.residingAddress || "Not provided"} />
        <Row icon={<Flag size={18} />} label="Nationality" value={employee.nationality || "Not provided"} />
        <Row icon={<User size={18} />} label="Gender" value={employee.gender || "Not provided"} />
        <Row icon={<Heart size={18} />} label="Marital Status" value={employee.maritalStatus || "Not provided"} />
        <Row icon={<Landmark size={18} />} label="Bank Account" value={employee.bankAccountNumber || "Not provided"} />
      </div>
    </section>
  );
}

function fmtDate(v?: string | null) {
  return v ? new Date(v).toLocaleDateString() : "Not provided";
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-gray-100 p-3">{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="mt-1 font-medium">{value}</p>
      </div>
    </div>
  );
}
