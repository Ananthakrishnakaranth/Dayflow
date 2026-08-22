function round2(n: number): number {
    return Math.round(n * 100) / 100;
}

export interface ComponentConfig {
    key: string;
    label: string;
    computationType: string; // PERCENT_OF_WAGE, PERCENT_OF_BASIC, REMAINDER
    percentage: number | null;
    order: number;
}

export interface ComponentBreakdown {
    key: string;
    label: string;
    computationType: string;
    percentage: number | null;
    amount: number;
}

// Basic and the %-of-Basic components are computed first (by `order`), Fixed
// Allowance (REMAINDER) mops up whatever is left so the total always equals
// the wage exactly - this is more robust than reproducing the wireframe's
// example numbers verbatim, which don't quite sum to the stated wage.
export function computeSalaryBreakdown(monthWage: number, components: ComponentConfig[]): ComponentBreakdown[] {
    const sorted = [...components].sort((a, b) => a.order - b.order);
    const result: ComponentBreakdown[] = [];
    let basicAmount = 0;
    let allocated = 0;

    for (const c of sorted) {
        let amount: number;
        if (c.computationType === "PERCENT_OF_WAGE") {
            amount = round2((monthWage * (c.percentage ?? 0)) / 100);
        } else if (c.computationType === "PERCENT_OF_BASIC") {
            amount = round2((basicAmount * (c.percentage ?? 0)) / 100);
        } else {
            amount = round2(monthWage - allocated);
        }

        if (c.key === "BASIC") basicAmount = amount;
        allocated += amount;
        result.push({ key: c.key, label: c.label, computationType: c.computationType, percentage: c.percentage, amount });
    }

    return result;
}

export function computePayrollSummary(
    monthWage: number,
    components: ComponentConfig[],
    pfEmployeeRate: number,
    pfEmployerRate: number,
    professionalTax: number
) {
    const breakdown = computeSalaryBreakdown(monthWage, components);
    const basicAmount = breakdown.find((c) => c.key === "BASIC")?.amount ?? 0;
    const pfEmployeeAmount = round2((basicAmount * pfEmployeeRate) / 100);
    const pfEmployerAmount = round2((basicAmount * pfEmployerRate) / 100);
    const netPay = round2(monthWage - pfEmployeeAmount - professionalTax);

    return {
        monthWage,
        yearlyWage: round2(monthWage * 12),
        components: breakdown,
        providentFund: { employeeRate: pfEmployeeRate, employeeAmount: pfEmployeeAmount, employerRate: pfEmployerRate, employerAmount: pfEmployerAmount },
        professionalTax,
        netPay,
    };
}
