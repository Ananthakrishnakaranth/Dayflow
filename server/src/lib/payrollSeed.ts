import { PrismaClient } from "@prisma/client";

// Defaults reproduce the wireframe's Salary Info tab: Basic = 50% of wage, HRA = 50%
// of Basic, three allowances as %-of-Basic, Fixed Allowance mops up the remainder
// so components always sum exactly to the wage. PF/professional tax match the
// wireframe's example (12% / 12% / ₹200).
const DEFAULT_COMPONENTS = [
    { key: "BASIC", label: "Basic Salary", computationType: "PERCENT_OF_WAGE", percentage: 50, order: 1 },
    { key: "HRA", label: "House Rent Allowance", computationType: "PERCENT_OF_BASIC", percentage: 50, order: 2 },
    { key: "STANDARD_ALLOWANCE", label: "Standard Allowance", computationType: "PERCENT_OF_BASIC", percentage: 16.67, order: 3 },
    { key: "PERFORMANCE_BONUS", label: "Performance Bonus", computationType: "PERCENT_OF_BASIC", percentage: 8.33, order: 4 },
    { key: "LEAVE_TRAVEL_ALLOWANCE", label: "Leave Travel Allowance", computationType: "PERCENT_OF_BASIC", percentage: 8.33, order: 5 },
    { key: "FIXED_ALLOWANCE", label: "Fixed Allowance", computationType: "REMAINDER", percentage: null, order: 6 },
];

export async function seedDefaultPayrollConfig(prisma: PrismaClient, companyId: string) {
    await prisma.payrollSettings.upsert({
        where: { companyId },
        update: {},
        create: { companyId, pfEmployeeRate: 12, pfEmployerRate: 12, professionalTax: 200 },
    });

    for (const c of DEFAULT_COMPONENTS) {
        await prisma.salaryComponentConfig.upsert({
            where: { companyId_key: { companyId, key: c.key } },
            update: {},
            create: { companyId, ...c },
        });
    }
}
