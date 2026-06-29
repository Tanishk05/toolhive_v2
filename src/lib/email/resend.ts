import { Resend } from 'resend';

// Use a dummy string if not in environment to prevent build errors
const resendApiKey = process.env.RESEND_API_KEY || 're_dummy_key';

export const resend = new Resend(resendApiKey);

// Reusable email sender wrapper
export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
}) {
  try {
    const payload: any = {
      from: 'ToolHive <noreply@toolhive.com>', // Update with verified domain
      to,
      subject,
    };
    if (html) payload.html = html;
    if (text) payload.text = text;

    const data = await resend.emails.send(payload);
    return { success: true, data };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error };
  }
}
