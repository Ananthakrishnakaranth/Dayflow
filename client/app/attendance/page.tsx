import AttendancePanel from "@/components/ui/AttendancePanel";

export default function AttendancePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">

      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Attendance
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Track your daily attendance and working hours
        </p>
      </div>

      <div className="mt-8">
        <AttendancePanel />
      </div>

    </main>
  );
}