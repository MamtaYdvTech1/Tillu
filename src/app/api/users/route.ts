import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { RoleName, TokenType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { csvCell, isAdminRole, isSuperAdmin, writeAuditLog } from "@/lib/auth/permissions";
import { adminCreateUserSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email";

async function countActiveSuperAdmins(): Promise<number> {
  return prisma.user.count({
    where: {
      deletedAt: null,
      isActive: true,
      role: { name: RoleName.SUPER_ADMIN },
    },
  });
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const roleFilter = searchParams.get("role")?.trim().toUpperCase() || "";
  const roleGroup = searchParams.get("roleGroup")?.trim().toLowerCase() || "";
  const statusFilter = searchParams.get("status")?.trim().toLowerCase() || "";
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const sortDir = searchParams.get("sortDir") === "asc" ? "asc" : "desc";
  const format = searchParams.get("format") || "json";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "25", 10) || 25));

  // Enforce Super Admin isolation on administrators directory
  if (roleGroup === "admins" && !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can access administrator management.", 403);
  }

  const roleClause =
    roleGroup === "admins"
      ? { role: { name: { in: [RoleName.SUPER_ADMIN, RoleName.ADMIN] } } }
      : roleGroup === "organizers"
        ? { role: { name: RoleName.EVENT_ORGANIZER } }
        : roleFilter && roleFilter in RoleName
          ? { role: { name: roleFilter as RoleName } }
          : {};

  const statusClause =
    statusFilter === "active"
      ? { isActive: true }
      : statusFilter === "suspended" || statusFilter === "inactive"
        ? { isActive: false }
        : {};

  const where = {
    deletedAt: null,
    ...roleClause,
    ...statusClause,
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { company: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const orderBy =
    sortBy === "name"
      ? { name: sortDir as "asc" | "desc" }
      : sortBy === "email"
        ? { email: sortDir as "asc" | "desc" }
        : sortBy === "isActive"
          ? { isActive: sortDir as "asc" | "desc" }
          : { createdAt: sortDir as "asc" | "desc" };

  if (format === "csv") {
    const allUsers = await prisma.user.findMany({
      where,
      orderBy,
      take: 2000,
      select: {
        id: true,
        name: true,
        email: true,
        company: true,
        jobTitle: true,
        isActive: true,
        createdAt: true,
        role: { select: { name: true, label: true } },
      },
    });
    const rows = [
      ["ID", "Name", "Email", "Role", "Status", "Company", "Job Title", "Created At"],
      ...allUsers.map((u) => [
        u.id,
        u.name,
        u.email,
        u.role.label,
        u.isActive ? "Active" : "Suspended",
        u.company || "",
        u.jobTitle || "",
        u.createdAt.toISOString(),
      ]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tillu-users.csv"',
      },
    });
  }

  const [users, total, roles] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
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
        _count: {
          select: {
            organizedEvents: true,
            registrations: true,
            sessions: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
    prisma.role.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({
    users,
    roles,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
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

  if (
    (parsed.data.roleName === RoleName.SUPER_ADMIN || parsed.data.roleName === RoleName.ADMIN) &&
    !isSuperAdmin(session.user.role)
  ) {
    return jsonError("Only a Super Admin can create Admin or Super Admin accounts.", 403);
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
    userIds?: string[];
    bulkAction?: "ACTIVATE" | "DEACTIVATE" | "DELETE";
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

  // Bulk operation handling with strict RBAC and last-Super-Admin protection
  if (Array.isArray(body.userIds) && body.userIds.length > 0 && body.bulkAction) {
    const uniqueIds = Array.from(new Set(body.userIds.filter((id) => typeof id === "string" && id.trim())));
    if (uniqueIds.length === 0 || uniqueIds.length > 100) {
      return jsonError("Select between 1 and 100 users for a bulk action.", 400);
    }

    if (body.bulkAction === "DELETE" && !isSuperAdmin(session.user.role)) {
      return jsonError("Only a Super Admin can bulk-delete user accounts.", 403);
    }

    const targets = await prisma.user.findMany({
      where: { id: { in: uniqueIds }, deletedAt: null },
      include: { role: { select: { name: true } } },
    });

    if (targets.length === 0) {
      return jsonError("No matching active users found.", 404);
    }

    const touchesPrivileged = targets.some(
      (t) => t.role.name === RoleName.SUPER_ADMIN || t.role.name === RoleName.ADMIN
    );
    if (touchesPrivileged && !isSuperAdmin(session.user.role)) {
      return jsonError("Only a Super Admin can perform bulk actions on Admin or Super Admin accounts.", 403);
    }

    if (
      (body.bulkAction === "DEACTIVATE" || body.bulkAction === "DELETE") &&
      targets.some((t) => t.id === session.user.id)
    ) {
      return jsonError("You cannot deactivate or delete your own active account.", 400);
    }

    if (body.bulkAction === "DEACTIVATE" || body.bulkAction === "DELETE") {
      const superAdminsTargeted = targets.filter(
        (t) => t.role.name === RoleName.SUPER_ADMIN && t.isActive
      ).length;
      if (superAdminsTargeted > 0) {
        const activeCount = await countActiveSuperAdmins();
        if (activeCount - superAdminsTargeted < 1) {
          return jsonError("Cannot deactivate or delete the last active Super Admin account.", 400);
        }
      }
    }

    if (body.bulkAction === "ACTIVATE") {
      await prisma.user.updateMany({
        where: { id: { in: targets.map((t) => t.id) } },
        data: { isActive: true },
      });
    } else if (body.bulkAction === "DEACTIVATE") {
      await prisma.$transaction([
        prisma.session.deleteMany({ where: { userId: { in: targets.map((t) => t.id) } } }),
        prisma.user.updateMany({
          where: { id: { in: targets.map((t) => t.id) } },
          data: { isActive: false },
        }),
      ]);
    } else if (body.bulkAction === "DELETE") {
      await prisma.$transaction([
        prisma.session.deleteMany({ where: { userId: { in: targets.map((t) => t.id) } } }),
        prisma.user.updateMany({
          where: { id: { in: targets.map((t) => t.id) } },
          data: { isActive: false, deletedAt: new Date() },
        }),
      ]);
    }

    await writeAuditLog({
      userId: session.user.id,
      action: `USER_BULK_${body.bulkAction}`,
      entityType: "User",
      details: { count: targets.length, ids: targets.map((t) => t.id) },
    });

    return NextResponse.json({ affected: targets.length, action: body.bulkAction });
  }

  if (!body.userId) return jsonError("userId required", 400);

  const target = await prisma.user.findUnique({
    where: { id: body.userId },
    include: { role: true },
  });
  if (!target || target.deletedAt) {
    return jsonError("User not found", 404);
  }

  const isTargetPrivileged =
    target.role.name === RoleName.SUPER_ADMIN || target.role.name === RoleName.ADMIN;
  const isRequestedPrivileged =
    body.roleName === RoleName.SUPER_ADMIN || body.roleName === RoleName.ADMIN;

  if ((isTargetPrivileged || isRequestedPrivileged) && !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can modify Admin or Super Admin accounts and permissions.", 403);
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
    return NextResponse.json({
      revokedSessions: deleted.count,
      user: {
        id: target.id,
        name: target.name,
        email: target.email,
        isActive: target.isActive,
        role: { name: target.role.name, label: target.role.label },
      },
    });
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

  if (body.roleName && target.id === session.user.id && body.roleName !== target.role.name) {
    return jsonError("You cannot modify your own role assignment.", 400);
  }

  // Protect the last active Super Admin from deactivation or role demotion
  const demotingSuperAdmin =
    target.role.name === RoleName.SUPER_ADMIN &&
    body.roleName &&
    body.roleName !== RoleName.SUPER_ADMIN;
  const deactivatingSuperAdmin =
    target.role.name === RoleName.SUPER_ADMIN && target.isActive && body.isActive === false;

  if (demotingSuperAdmin || deactivatingSuperAdmin) {
    const activeCount = await countActiveSuperAdmins();
    if (activeCount <= 1) {
      return jsonError(
        "Cannot deactivate or demote the last active Super Admin account.",
        400
      );
    }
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

  if (body.isActive === false) {
    await prisma.session.deleteMany({ where: { userId: target.id } });
  }

  await writeAuditLog({
    userId: session.user.id,
    action: "USER_PERMISSIONS_UPDATED",
    entityType: "User",
    entityId: updated.id,
    details: data,
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can remove user accounts.", 403);
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("id")?.trim();
  if (!userId) return jsonError("User id required", 400);

  if (userId === session.user.id) {
    return jsonError("You cannot delete your own active Super Admin account.", 400);
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, isActive: true, deletedAt: true, role: { select: { name: true } } },
  });
  if (!target || target.deletedAt) {
    return jsonError("User not found", 404);
  }

  if (target.role.name === RoleName.SUPER_ADMIN && target.isActive) {
    const activeCount = await countActiveSuperAdmins();
    if (activeCount <= 1) {
      return jsonError("Cannot delete the last active Super Admin account.", 400);
    }
  }

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId: target.id } }),
    prisma.user.update({
      where: { id: target.id },
      data: { deletedAt: new Date(), isActive: false },
    }),
  ]);

  await writeAuditLog({
    userId: session.user.id,
    action: "USER_ACCOUNT_DELETED",
    entityType: "User",
    entityId: target.id,
    details: { email: target.email, role: target.role.name },
  });

  return NextResponse.json({ deleted: true, id: target.id });
}
