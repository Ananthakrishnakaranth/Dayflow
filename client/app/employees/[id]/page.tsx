import EmployeeProfile from "@/components/ui/EmployeeProfile";

interface EmployeePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EmployeePage({ params }: EmployeePageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <EmployeeProfile id={id} />
    </main>
  );
}
