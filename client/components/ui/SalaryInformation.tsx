"use client";

import {
  Banknote,
  CalendarDays,
  Clock3,
  Percent,
  WalletCards,
} from "lucide-react";

export default function SalaryInformation() {
  return (
    <section className="rounded-2xl border bg-white p-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-gray-100 p-3">
          <WalletCards size={22} />
        </div>

        <div>
          <h2 className="text-2xl font-semibold">
            Salary Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Salary structure and compensation details.
          </p>
        </div>
      </div>

      {/* Top Salary Information */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Monthly Wage */}
        <div className="rounded-xl border p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <Banknote size={18} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Monthly Wage
              </p>

              <p className="mt-1 text-xl font-semibold">
                ₹50,000
                <span className="ml-2 text-sm font-normal text-gray-500">
                  / month
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Yearly Wage */}
        <div className="rounded-xl border p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <Banknote size={18} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Yearly Wage
              </p>

              <p className="mt-1 text-xl font-semibold">
                ₹6,00,000
                <span className="ml-2 text-sm font-normal text-gray-500">
                  / yearly
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Working Days */}
        <div className="rounded-xl border p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <CalendarDays size={18} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Working Days
              </p>

              <p className="mt-1 text-xl font-semibold">
                5 Days
                <span className="ml-2 text-sm font-normal text-gray-500">
                  / week
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Break Time */}
        <div className="rounded-xl border p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <Clock3 size={18} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Break Time
              </p>

              <p className="mt-1 text-xl font-semibold">
                1 Hour
                <span className="ml-2 text-sm font-normal text-gray-500">
                  / day
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Salary Components */}
      <div className="mt-8">
        <div className="mb-4 flex items-center gap-3">
          <WalletCards size={20} />

          <h3 className="text-xl font-semibold">
            Salary Components
          </h3>
        </div>

        <div className="overflow-hidden rounded-xl border">
          {/* Basic Salary */}
          <SalaryRow
            title="Basic Salary"
            description="Basic salary calculated as part of the monthly wages."
            amount="₹25,000"
            percentage="50%"
          />

          {/* HRA */}
          <SalaryRow
            title="House Rent Allowance"
            description="HRA provided to employees as part of their salary."
            amount="₹12,500"
            percentage="25%"
          />

          {/* Standard Allowance */}
          <SalaryRow
            title="Standard Allowance"
            description="A predetermined fixed amount provided to the employee."
            amount="₹4,167"
            percentage="8.33%"
          />

          {/* Performance Bonus */}
          <SalaryRow
            title="Performance Bonus"
            description="Variable amount paid during payroll based on performance."
            amount="₹2,083"
            percentage="4.17%"
          />

          {/* Leave Travel Allowance */}
          <SalaryRow
            title="Leave Travel Allowance"
            description="Allowance provided to cover eligible travel expenses."
            amount="₹2,083"
            percentage="4.17%"
          />

          {/* Fixed Allowance */}
          <SalaryRow
            title="Fixed Allowance"
            description="Fixed allowance determined after calculating salary components."
            amount="₹2,918"
            percentage="5.83%"
            last
          />
        </div>
      </div>

      {/* PF + Tax */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Provident Fund */}
        <div>
          <div className="mb-4 flex items-center gap-3">
            <Percent size={20} />

            <h3 className="text-xl font-semibold">
              Provident Fund (PF) Contribution
            </h3>
          </div>

          <div className="rounded-xl border">
            <ContributionRow
              title="Employee"
              amount="₹3,000"
              percentage="12%"
            />

            <ContributionRow
              title="Employer"
              amount="₹3,000"
              percentage="12%"
              last
            />
          </div>
        </div>

        {/* Tax Deductions */}
        <div>
          <div className="mb-4 flex items-center gap-3">
            <Banknote size={20} />

            <h3 className="text-xl font-semibold">
              Tax Deductions
            </h3>
          </div>

          <div className="rounded-xl border">
            <ContributionRow
              title="Professional Tax"
              amount="₹200"
              percentage="Monthly"
              last
            />
          </div>
        </div>
      </div>

      {/* Admin Notice */}
      <div className="mt-6 rounded-xl bg-gray-50 p-4">
        <p className="text-sm text-gray-500">
          Salary information is visible only to authorized
          administrators.
        </p>
      </div>
    </section>
  );
}

/* -------------------------------- */
/* Salary Component Row             */
/* -------------------------------- */

function SalaryRow({
  title,
  description,
  amount,
  percentage,
  last = false,
}: {
  title: string;
  description: string;
  amount: string;
  percentage: string;
  last?: boolean;
}) {
  return (
    <div
      className={`p-5 ${
        !last ? "border-b" : ""
      }`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Description */}
        <div className="min-w-0">
          <h4 className="font-medium">
            {title}
          </h4>

          <p className="mt-1 max-w-xl text-sm text-gray-500">
            {description}
          </p>
        </div>

        {/* Amount + Percentage */}
        <div className="flex shrink-0 items-center gap-6">
          <div className="text-right">
            <p className="font-semibold">
              {amount}
            </p>

            <p className="text-xs text-gray-500">
              / month
            </p>
          </div>

          <div className="min-w-[70px] text-right">
            <p className="font-medium">
              {percentage}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- */
/* Contribution Row                 */
/* -------------------------------- */

function ContributionRow({
  title,
  amount,
  percentage,
  last = false,
}: {
  title: string;
  amount: string;
  percentage: string;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between p-5 ${
        !last ? "border-b" : ""
      }`}
    >
      <div>
        <p className="font-medium">
          {title}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Contribution calculated according to salary.
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="text-right">
          <p className="font-semibold">
            {amount}
          </p>

          <p className="text-xs text-gray-500">
            / month
          </p>
        </div>

        <div className="min-w-[65px] text-right">
          <p className="font-medium">
            {percentage}
          </p>
        </div>
      </div>
    </div>
  );
}