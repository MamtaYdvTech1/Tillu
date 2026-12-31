import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { RoleName, TokenType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, isSuperAdmin, writeAuditLog } from "@/lib/auth/permissions";
import { adminCreateUserSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const roleFilter = searchParams.get("role")?.trim().toUpperCase() || "";

  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      ...(roleFilter && roleFilter in RoleName ? { role: { name: roleFilter as RoleName } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { company: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      company: true,
      jobTitle: true,
      isActive: true,
      emailVerified: true,
      createdAt: true,
      role: { select: { id: true, name: true, label: true } },
    },
  });

  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ users, roles });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = adminCreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid user payload", 400);
  }

  if (parsed.data.roleName === RoleName.SUPER_ADMIN && !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can create another Super Admin account.", 403);
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return jsonError("An account with this email already exists.", 409);
  }

  const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
  if (!role) return jsonError("Selected role not found.", 404);

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const created = await prisma.user.create({
    data: {
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email,
      passwordHash,
      company: parsed.data.company ? sanitizePlainText(parsed.data.company) : null,
      jobTitle: parsed.data.jobTitle ? sanitizePlainText(parsed.data.jobTitle) : null,
      emailVerified: new Date(),
      roleId: role.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      company: true,
      jobTitle: true,
      isActive: true,
      createdAt: true,
      role: { select: { id: true, name: true, label: true } },
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "USER_ACCOUNT_CREATED",
    entityType: "User",
    entityId: created.id,
    details: { email: created.email, role: created.role.name },
  });

  return NextResponse.json({ user: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  let body: {
    userId?: string;
    name?: string;
    company?: string;
    jobTitle?: string;
    roleName?: RoleName;
    isActive?: boolean;
    revokeSessions?: boolean;
    triggerPasswordReset?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.userId) return jsonError("userId required", 400);

  const target = await prisma.user.findUnique({
    where: { id: body.userId },
    include: { role: true },
  });
  if (!target || target.deletedAt) {
    return jsonError("User not found", 404);
  }

  if (
    (body.roleName === RoleName.SUPER_ADMIN || target.role.name === RoleName.SUPER_ADMIN) &&
    !isSuperAdmin(session.user.role)
  ) {
    return jsonError("Only a Super Admin can modify Super Admin permissions.", 403);
  }

  if (body.revokeSessions) {
    const deleted = await prisma.session.deleteMany({ where: { userId: target.id } });
    await writeAuditLog({
      userId: session.user.id,
      action: "USER_SESSIONS_REVOKED",
      entityType: "User",
      entityId: target.id,
      details: { revokedCount: deleted.count },
    });
    return NextResponse.json({ revokedSessions: deleted.count, user: target });
  }

  if (body.triggerPasswordReset) {
    if (!isSuperAdmin(session.user.role)) {
      return jsonError("Only a Super Admin can issue admin password resets.", 403);
    }
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.verificationToken.create({
      data: {
        identifier: target.email,
        token,
        type: TokenType.PASSWORD_RESET,
        expires: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const emailResult = await sendPasswordResetEmail(
      target.email,
      `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`
    );
    await writeAuditLog({
      userId: session.user.id,
      action: "USER_PASSWORD_RESET_ISSUED",
      entityType: "User",
      entityId: target.id,
      details: { email: target.email, emailSent: emailResult.sent },
    });
    return NextResponse.json({
      passwordResetIssued: true,
      emailConfigured: emailResult.configured,
      emailSent: emailResult.sent,
    });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.name === "string" && body.name.trim().length >= 2) {
    data.name = sanitizePlainText(body.name);
  }
  if (typeof body.company === "string") {
    data.company = sanitizePlainText(body.company) || null;
  }
  if (typeof body.jobTitle === "string") {
    data.jobTitle = sanitizePlainText(body.jobTitle) || null;
  }
  if (typeof body.isActive === "boolean") {
    if (target.id === session.user.id && body.isActive === false) {
      return jsonError("You cannot deactivate your own active session account.", 400);
    }
    data.isActive = body.isActive;
  }
  if (body.roleName && body.roleName in RoleName) {
    const role = await prisma.role.findUnique({ where: { name: body.roleName } });
    if (!role) return jsonError("Role not found", 404);
    data.roleId = role.id;
  }

  const updated = await prisma.user.update({
    where: { id: body.userId },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      company: true,
      jobTitle: true,
      isActive: true,
      role: { select: { name: true, label: true } },
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "USER_PERMISSIONS_UPDATED",
    entityType: "User",
    entityId: updated.id,
    details: data,
  });

  return NextResponse.json({ user: updated });
}
