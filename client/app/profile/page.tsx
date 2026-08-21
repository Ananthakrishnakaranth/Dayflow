import EmployeeProfile from "@/components/ui/EmployeeProfile";
import PrivateInformation from "@/components/ui/PrivateInformation";
import SalaryInformation from "@/components/ui/SalaryInformation";

export default function ProfilePage() {
  const userRole = "ADMIN";

  const isAdmin = userRole === "ADMIN";

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-6 py-8">
      <EmployeeProfile />

      <PrivateInformation />

      {isAdmin && <SalaryInformation />}
    </main>
  );
}                                           