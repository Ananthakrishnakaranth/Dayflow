import nodemailer from "nodemailer";

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return null;
    if (!transporter) {
        transporter = nodemailer.createTransport({
            service: "gmail",
            auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
        });
    }
    return transporter;
}

interface NewEmployeeEmailParams {
    to: string;
    firstName: string;
    employeeId: string;
    temporaryPassword: string;
    companyName: string;
}

export async function sendNewEmployeeCredentialsEmail(params: NewEmployeeEmailParams): Promise<{ sent: boolean; reason?: string }> {
    const { to, firstName, employeeId, temporaryPassword, companyName } = params;
    const signinUrl = `${CLIENT_URL}/signin`;

    const transport = getTransporter();
    if (!transport) {
        console.log(`\n📧 [MAIL DISABLED - set GMAIL_USER/GMAIL_APP_PASSWORD in server/.env to send real email]`);
        console.log(`   Would have emailed ${to}: employeeId=${employeeId}, temporaryPassword=${temporaryPassword}, signinUrl=${signinUrl}\n`);
        return { sent: false, reason: "GMAIL_USER/GMAIL_APP_PASSWORD not configured" };
    }

    const html = `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>Welcome to ${companyName}, ${firstName}!</h2>
            <p>Your Dayflow HRMS account has been created. Here are your login credentials:</p>
            <table style="margin: 16px 0;">
                <tr><td style="padding: 4px 12px 4px 0; color: #666;">Login ID</td><td><strong>${employeeId}</strong></td></tr>
                <tr><td style="padding: 4px 12px 4px 0; color: #666;">Email</td><td><strong>${to}</strong></td></tr>
                <tr><td style="padding: 4px 12px 4px 0; color: #666;">Temporary Password</td><td><strong>${temporaryPassword}</strong></td></tr>
            </table>
            <p><a href="${signinUrl}" style="display:inline-block;background:#111;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;">Sign in to Dayflow</a></p>
            <p style="color:#999;font-size:13px;">Please change this password immediately after your first login.</p>
        </div>
    `;

    try {
        await transport.sendMail({
            from: `"Dayflow HRMS" <${GMAIL_USER}>`,
            to,
            subject: `Your Dayflow account is ready`,
            html,
        });
        return { sent: true };
    } catch (error: any) {
        console.error("❌ Failed to send onboarding email:", error.message);
        return { sent: false, reason: error.message };
    }
}
