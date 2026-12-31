import { NextRequest, NextResponse } from "next/server";
import { TokenType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { verifyOtpSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp, jsonError } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`verify-otp:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many verification attempts. Please wait a minute.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid OTP payload", 400);
  }

  const { email, otpCode } = parsed.data;

  const record = await prisma.verificationToken.findFirst({
    where: {
      identifier: email,
      otpCode,
      type: TokenType.OTP_VERIFICATION,
      usedAt: null,
      expires: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    return jsonError("Invalid or expired verification code.", 400);
  }

  await prisma.$transaction([
    prisma.verificationToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { email },
      data: { emailVerified: new Date() },
    }),
  ]);

  return NextResponse.json({
    verified: true,
    message: "Email verified successfully. You can now sign in.",
  });
}
