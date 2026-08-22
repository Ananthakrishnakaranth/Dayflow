"use client";

import EmployeeProfile from "@/components/ui/EmployeeProfile";
import PrivateInformation from "@/components/ui/PrivateInformation";
import SalaryInformation from "@/components/ui/SalaryInformation";
import { useAuth } from "@/lib/auth-context";

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-6 py-8">
      <EmployeeProfile id={user.id} />
      <PrivateInformation id={user.id} />
      <SalaryInformation id={user.id} />
    </main>
  );
}
