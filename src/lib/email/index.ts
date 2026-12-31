import nodemailer from "nodemailer";
import { Resend } from "resend";

export interface EmailSendResult {
  configured: boolean;
  sent: boolean;
  provider: "resend" | "smtp" | "unconfigured";
  messageId?: string;
  reason?: string;
}

export function getEmailProviderStatus() {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );

  return {
    configured: hasResend || hasSmtp,
    provider: hasResend ? ("resend" as const) : hasSmtp ? ("smtp" as const) : ("unconfigured" as const),
    from: process.env.EMAIL_FROM || "Tillu Events <hello@tillu.co.uk>",
  };
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<EmailSendResult> {
  const status = getEmailProviderStatus();

  if (!status.configured) {
    return {
      configured: false,
      sent: false,
      provider: "unconfigured",
      reason:
        "Email delivery is not configured. Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in environment variables.",
    };
  }

  if (status.provider === "resend" && process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const result = await resend.emails.send({
        from: status.from,
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
      });
      if (result.error) {
        return {
          configured: true,
          sent: false,
          provider: "resend",
          reason: result.error.message,
        };
      }
      return {
        configured: true,
        sent: true,
        provider: "resend",
        messageId: result.data?.id,
      };
    } catch (error) {
      return {
        configured: true,
        sent: false,
        provider: "resend",
        reason: error instanceof Error ? error.message : "Resend delivery failed",
      };
    }
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    const info = await transporter.sendMail({
      from: status.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
    return {
      configured: true,
      sent: true,
      provider: "smtp",
      messageId: info.messageId,
    };
  } catch (error) {
    return {
      configured: true,
      sent: false,
      provider: "smtp",
      reason: error instanceof Error ? error.message : "SMTP delivery failed",
    };
  }
}

export async function sendOtpVerificationEmail(email: string, name: string, otpCode: string, verifyUrl: string) {
  return sendEmail({
    to: email,
    subject: "Verify your Tillu account",
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#171717;">
        <h2 style="color:#351064;">Welcome to Tillu, ${name}</h2>
        <p>Use the 6-digit verification code below to verify your email address:</p>
        <div style="font-size:28px;font-weight:700;letter-spacing:6px;background:#F8F7FA;border:1px solid #EAD5FF;padding:16px 20px;border-radius:10px;color:#351064;display:inline-block;">${otpCode}</div>
        <p style="margin-top:16px;">Or verify directly via link: <a href="${verifyUrl}" style="color:#351064;">Verify Email</a></p>
        <p style="font-size:12px;color:#666;">This code expires in 30 minutes.</p>
      </div>
    `,
    text: `Welcome to Tillu, ${name}. Your 6-digit verification code is ${otpCode}. Or open: ${verifyUrl}`,
  });
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  return sendEmail({
    to: email,
    subject: "Reset your Tillu password",
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#171717;">
        <h2 style="color:#351064;">Password Reset Request</h2>
        <p>Click the link below to set a new password for your Tillu account:</p>
        <p><a href="${resetUrl}" style="display:inline-block;background:#351064;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600;">Reset Password</a></p>
        <p style="font-size:12px;color:#666;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
    text: `Reset your Tillu password: ${resetUrl}`,
  });
}

export async function sendRegistrationConfirmationEmail(params: {
  email: string;
  name: string;
  eventTitle: string;
  registrationCode: string;
  ticketUrl: string;
}) {
  return sendEmail({
    to: params.email,
    subject: `Registration Confirmed: ${params.eventTitle}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#171717;">
        <h2 style="color:#351064;">You're registered for ${params.eventTitle}</h2>
        <p>Hi ${params.name}, your registration is confirmed.</p>
        <p><strong>Registration ID:</strong> ${params.registrationCode}</p>
        <p><a href="${params.ticketUrl}" style="display:inline-block;background:#FFC400;color:#20043E;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700;">View Your QR Ticket</a></p>
      </div>
    `,
    text: `You're registered for ${params.eventTitle}. Registration ID: ${params.registrationCode}. Ticket: ${params.ticketUrl}`,
  });
}

export async function sendNewsletterConfirmationEmail(email: string, unsubscribeUrl: string) {
  return sendEmail({
    to: email,
    subject: "Subscribed to The Tillu Newsletter",
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#171717;">
        <h2 style="color:#351064;">Thanks for subscribing to Tillu</h2>
        <p>You'll receive our latest hybrid, in-person, and virtual event insights.</p>
        <p style="font-size:12px;color:#666;">You can <a href="${unsubscribeUrl}">unsubscribe anytime</a>.</p>
      </div>
    `,
    text: `Thanks for subscribing to The Tillu Newsletter. Unsubscribe: ${unsubscribeUrl}`,
  });
}

export async function sendDemoRequestNotification(params: {
  requesterName: string;
  requesterEmail: string;
  company?: string;
  eventType: string;
}) {
  const adminInbox = process.env.EMAIL_FROM || "hello@tillu.co.uk";
  return sendEmail({
    to: adminInbox,
    subject: `New Tillu Demo Request from ${params.requesterName}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;">
        <h2 style="color:#351064;">New Demo Request</h2>
        <p><strong>Name:</strong> ${params.requesterName}</p>
        <p><strong>Email:</strong> ${params.requesterEmail}</p>
        <p><strong>Company:</strong> ${params.company || "N/A"}</p>
        <p><strong>Event Type:</strong> ${params.eventType}</p>
      </div>
    `,
    text: `New demo request from ${params.requesterName} (${params.requesterEmail}) for ${params.eventType}`,
  });
}
