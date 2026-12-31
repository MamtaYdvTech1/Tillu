import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { RoleName, TokenType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { signUpSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp, jsonError } from "@/lib/security/rate-limit";
import { sendOtpVerificationEmail } from "@/lib/email";
import { writeAuditLog } from "@/lib/auth/permissions";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many sign-up attempts. Please try again shortly.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { name, email, password, company, jobTitle, role: requestedRole } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return jsonError("An account with this email already exists.", 409);
  }

  const roleName =
    requestedRole === "EXHIBITOR"
      ? RoleName.EXHIBITOR
      : requestedRole === "EVENT_ORGANIZER"
      ? RoleName.EVENT_ORGANIZER
      : RoleName.ATTENDEE;

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) {
    return jsonError("Role configuration is missing. Run database seed.", 500);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const otpCode = String(crypto.randomInt(100000, 999999));
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 30 * 60 * 1000);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        company: company || null,
        jobTitle: jobTitle || null,
        roleId: role.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: { select: { name: true, label: true } },
      },
    });

    await tx.attendeeProfile.create({
      data: {
        userId: created.id,
        company: company || null,
        jobTitle: jobTitle || null,
        openToNetworking: true,
      },
    });

    await tx.verificationToken.create({
      data: {
        identifier: email,
        token,
        otpCode,
        type: TokenType.OTP_VERIFICATION,
        expires,
      },
    });

    return created;
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${baseUrl}/verify-otp?email=${encodeURIComponent(email)}&token=${token}`;
  const emailResult = await sendOtpVerificationEmail(email, name, otpCode, verifyUrl);

  await writeAuditLog({
    userId: user.id,
    action: "USER_REGISTERED",
    entityType: "User",
    entityId: user.id,
    details: { role: roleName, emailConfigured: emailResult.configured },
    ipAddress: ip,
  });

  return NextResponse.json(
    {
      user,
      emailVerification: {
        sent: emailResult.sent,
        configured: emailResult.configured,
        message: emailResult.sent
          ? "Verification OTP sent to your email."
          : "Account created. Email delivery is not configured in environment variables—please configure RESEND_API_KEY or SMTP to deliver OTP emails.",
      },
    },
    { status: 201 }
  );
}
