"use client";

import { useEffect, useState } from "react";
import { Banknote, CalendarDays, Clock3, Percent, WalletCards } from "lucide-react";
import { api, apiErrorMessage } from "@/lib/api";

interface PayrollComponent {
  key: string;
  label: string;
  percentage: number | null;
  amount: number;
}

interface PayrollSummary {
  monthWage: number;
  yearlyWage: number;
  workingDaysPerWeek: number;
  breakTimeHours: number;
  components: PayrollComponent[];
  providentFund: { employeeRate: number; employeeAmount: number; employerRate: number; employerAmount: number };
  professionalTax: number;
  netPay: number;
}

interface SalaryInformationProps {
  id: string;
}

const currency = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function SalaryInformation({ id }: SalaryInformationProps) {
  const [summary, setSummary] = useState<PayrollSummary | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get(`/payroll/${id}`)
      .then((res) => {
        if (!active) return;
        if (!res.data.data) setNotConfigured(true);
        else setSummary(res.data.data);
      })
      .catch((err) => active && setError(apiErrorMessage(err, "Could not load salary information.")));
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <p className="text-sm text-red-500">{error}</p>;

  if (notConfigured) {
    return (
      <section className="rounded-2xl border bg-white p-6">
        <div className="flex items-center gap-3">
          <WalletCards size={22} />
          <h2 className="text-xl font-semibold">Salary Information</h2>
        </div>
        <p className="mt-4 text-sm text-gray-500">Salary structure has not been configured yet.</p>
      </section>
    );
  }

  if (!summary) return null;

  const basicComponent = summary.components.find((c) => c.key === "BASIC");

  return (
    <section className="rounded-2xl border bg-white p-6">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-gray-100 p-3">
          <WalletCards size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Salary Information</h2>
          <p className="mt-1 text-sm text-gray-500">Salary structure and compensation details.</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <StatCard icon={<Banknote size={18} />} label="Monthly Wage" value={currency(summary.monthWage)} suffix="/ month" />
        <StatCard icon={<Banknote size={18} />} label="Yearly Wage" value={currency(summary.yearlyWage)} suffix="/ yearly" />
        <StatCard icon={<CalendarDays size={18} />} label="Working Days" value={`${summary.workingDaysPerWeek} Days`} suffix="/ week" />
        <StatCard icon={<Clock3 size={18} />} label="Break Time" value={`${summary.breakTimeHours} Hour`} suffix="/ day" />
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center gap-3">
          <WalletCards size={20} />
          <h3 className="text-xl font-semibold">Salary Components</h3>
        </div>

        <div className="overflow-hidden rounded-xl border">
          {summary.components.map((c, idx) => (
            <SalaryRow
              key={c.key}
              title={c.label}
              amount={currency(c.amount)}
              percentage={
                c.percentage !== null
                  ? `${c.percentage}%`
                  : `${Math.round((c.amount / summary.monthWage) * 10000) / 100}%`
              }
              last={idx === summary.components.length - 1}
            />
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <Percent size={20} />
            <h3 className="text-xl font-semibold">Provident Fund (PF) Contribution</h3>
          </div>
          <div className="rounded-xl border">
            <ContributionRow title="Employee" amount={currency(summary.providentFund.employeeAmount)} percentage={`${summary.providentFund.employeeRate}%`} />
            <ContributionRow title="Employer" amount={currency(summary.providentFund.employerAmount)} percentage={`${summary.providentFund.employerRate}%`} last />
          </div>
          {basicComponent && <p className="mt-2 text-xs text-gray-400">Calculated as a % of Basic Salary ({currency(basicComponent.amount)}).</p>}
        </div>

        <div>
          <div className="mb-4 flex items-center gap-3">
            <Banknote size={20} />
            <h3 className="text-xl font-semibold">Tax Deductions</h3>
          </div>
          <div className="rounded-xl border">
            <ContributionRow title="Professional Tax" amount={currency(summary.professionalTax)} percentage="Monthly" last />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-gray-50 p-4">
        <p className="text-sm text-gray-500">
          Estimated net pay after PF and professional tax: <strong>{currency(summary.netPay)}</strong> / month.
        </p>
      </div>
    </section>
  );
}

function StatCard({ icon, label, value, suffix }: { icon: React.ReactNode; label: string; value: string; suffix: string }) {
  return (
    <div className="rounded-xl border p-5">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-gray-100 p-3">{icon}</div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-xl font-semibold">
            {value}
            <span className="ml-2 text-sm font-normal text-gray-500">{suffix}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function SalaryRow({ title, amount, percentage, last = false }: { title: string; amount: string; percentage: string; last?: boolean }) {
  return (
    <div className={`p-5 ${!last ? "border-b" : ""}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h4 className="font-medium">{title}</h4>
        <div className="flex shrink-0 items-center gap-6">
          <div className="text-right">
            <p className="font-semibold">{amount}</p>
            <p className="text-xs text-gray-500">/ month</p>
          </div>
          <div className="min-w-[70px] text-right">
            <p className="font-medium">{percentage}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContributionRow({ title, amount, percentage, last = false }: { title: string; amount: string; percentage: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between p-5 ${!last ? "border-b" : ""}`}>
      <p className="font-medium">{title}</p>
      <div className="flex items-center gap-5">
        <div className="text-right">
          <p className="font-semibold">{amount}</p>
          <p className="text-xs text-gray-500">/ month</p>
        </div>
        <div className="min-w-[65px] text-right">
          <p className="font-medium">{percentage}</p>
        </div>
      </div>
    </div>
  );
}
