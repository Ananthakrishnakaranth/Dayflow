"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  BriefcaseBusiness,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";

import { api, apiErrorMessage, fileUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { EmployeeDetail } from "@/types/employee";

interface EmployeeProfileProps {
  id: string;
}

export default function EmployeeProfile({ id }: EmployeeProfileProps) {
  const { user } = useAuth();
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/employees/${id}`)
      .then((res) => {
        if (active) setEmployee(res.data.data);
      })
      .catch((err) => {
        if (active) setError(apiErrorMessage(err, "Could not load this employee."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <p className="py-10 text-center text-sm text-gray-400">Loading profile…</p>;
  }

  if (error || !employee) {
    return <p className="py-10 text-center text-sm text-red-500">{error || "Employee not found."}</p>;
  }

  const fullName = `${employee.firstName} ${employee.lastName}`;
  const avatar = fileUrl(employee.profilePictureUrl);
  const isSelf = user?.id === employee.id;

  return (
    <div className="space-y-6">
      {!isSelf && (
        <div className="rounded-xl border border-dashed bg-gray-50 px-4 py-2 text-xs text-gray-500">
          View-only profile
        </div>
      )}

      {/* PROFILE HEADER */}
      <section className="rounded-2xl border bg-white p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border bg-gray-100 text-2xl font-semibold text-gray-500">
              {avatar ? (
                <img src={avatar} alt={fullName} className="h-full w-full object-cover" />
              ) : (
                employee.firstName.charAt(0)
              )}
            </div>

            <div>
              <h1 className="text-2xl font-bold">{fullName}</h1>
              <p className="mt-1 text-gray-500">{employee.designation ?? "—"}</p>
              <p className="mt-2 text-sm text-gray-400">{employee.employeeId}</p>
            </div>
          </div>

          {isSelf && (
            <a
              href="/profile/edit"
              className="inline-flex w-fit items-center justify-center rounded-xl border px-5 py-3 text-sm font-medium transition hover:bg-gray-50"
            >
              Edit Profile
            </a>
          )}
        </div>
      </section>

      {/* PERSONAL / JOB INFORMATION */}
      <section className="rounded-2xl border bg-white p-6">
        <div className="flex items-center gap-3">
          <User size={20} />
          <h2 className="text-xl font-semibold">Personal Information</h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <InfoRow icon={<Mail size={18} />} label="Email" value={employee.email} />
          {employee.phone !== undefined && (
            <InfoRow icon={<Phone size={18} />} label="Phone" value={employee.phone ?? "Not provided"} />
          )}
          <InfoRow icon={<MapPin size={18} />} label="Location" value={employee.officeLocation ?? "—"} />
          <InfoRow
            icon={<CalendarDays size={18} />}
            label="Joining Date"
            value={employee.dateOfJoining ? new Date(employee.dateOfJoining).toLocaleDateString() : "—"}
          />
          <InfoRow icon={<BriefcaseBusiness size={18} />} label="Department" value={employee.department ?? "—"} />
          <InfoRow icon={<BriefcaseBusiness size={18} />} label="Employee ID" value={employee.employeeId} />
        </div>
      </section>

      {/* ABOUT */}
      {employee.about && (
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">About</h2>
          <p className="mt-4 leading-7 text-gray-600">{employee.about}</p>
        </section>
      )}

      {/* SKILLS */}
      {employee.skills.length > 0 && (
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Skills</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {employee.skills.map((skill) => (
              <span key={skill.id} className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
                {skill.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* CERTIFICATIONS */}
      {employee.certifications.length > 0 && (
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Certifications</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {employee.certifications.map((cert) => (
              <span key={cert.id} className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
                {cert.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* MY ATTENDANCE */}
      {isSelf && (
        <section className="rounded-2xl border bg-white p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold">My Attendance</h2>
              <p className="mt-1 text-sm text-gray-500">View your attendance records and working hours.</p>
            </div>
            <a
              href="/attendance/employee"
              className="inline-flex w-fit rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              View Attendance
            </a>
          </div>
        </section>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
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
