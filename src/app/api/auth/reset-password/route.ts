import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { TokenType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { resetPasswordSchema } from "@/lib/validations/schemas";
import { jsonError } from "@/lib/security/rate-limit";
import { writeAuditLog } from "@/lib/auth/permissions";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Validation failed", 400);
  }

  const { token, password } = parsed.data;
  const record = await prisma.verificationToken.findFirst({
    where: {
      token,
      type: TokenType.PASSWORD_RESET,
      usedAt: null,
      expires: { gt: new Date() },
    },
  });

  if (!record) {
    return jsonError("Invalid or expired password reset token.", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email: record.identifier },
  });
  if (!user || user.deletedAt) {
    return jsonError("Account not found.", 404);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    }),
    prisma.verificationToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);

  await writeAuditLog({
    userId: user.id,
    action: "PASSWORD_RESET",
    entityType: "User",
    entityId: user.id,
  });

  return NextResponse.json({
    ok: true,
    message: "Your password has been updated. You can now sign in.",
  });
}
