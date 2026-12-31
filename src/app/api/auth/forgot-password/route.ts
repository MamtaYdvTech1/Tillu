import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { TokenType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { forgotPasswordSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp, jsonError } from "@/lib/security/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`forgot-pw:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many reset requests. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid email", 400);
  }

  const { email } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  let emailConfigured = true;
  let emailSent = false;

  if (user && !user.deletedAt && user.isActive) {
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        type: TokenType.PASSWORD_RESET,
        expires: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;
    const result = await sendPasswordResetEmail(email, resetUrl);
    emailConfigured = result.configured;
    emailSent = result.sent;
  }

  return NextResponse.json({
    ok: true,
    emailConfigured,
    emailSent,
    message: !emailConfigured
      ? "Password reset token generated, but email delivery is not configured (set RESEND_API_KEY or SMTP)."
      : "If an account exists for that email, a password reset link has been sent.",
  });
}
