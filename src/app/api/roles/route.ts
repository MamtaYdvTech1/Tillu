import { NextRequest, NextResponse } from "next/server";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isSuperAdmin, writeAuditLog } from "@/lib/auth/permissions";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

export async function GET() {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can manage roles and permissions.", 403);
  }

  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          users: { where: { deletedAt: null } },
        },
      },
    },
  });

  return NextResponse.json({ roles });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can modify role permissions.", 403);
  }

  let body: {
    id?: string;
    label?: string;
    description?: string;
    permissions?: string[];
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.id) return jsonError("Role id required", 400);

  const existing = await prisma.role.findUnique({ where: { id: body.id } });
  if (!existing) return jsonError("Role not found", 404);

  const data: Record<string, unknown> = {};
  if (typeof body.label === "string" && body.label.trim().length >= 2) {
    data.label = sanitizePlainText(body.label).slice(0, 60);
  }
  if (typeof body.description === "string") {
    data.description = sanitizePlainText(body.description).slice(0, 300);
  }
  if (Array.isArray(body.permissions)) {
    const cleaned = Array.from(
      new Set(
        body.permissions
          .filter((p): p is string => typeof p === "string")
          .map((p) => sanitizePlainText(p).toLowerCase())
          .filter(Boolean)
      )
    );
    // System protection: SUPER_ADMIN must retain full wildcard permission
    if (existing.name === RoleName.SUPER_ADMIN && !cleaned.includes("*")) {
      return jsonError("System protection: SUPER_ADMIN must retain wildcard '*' permission.", 400);
    }
    data.permissions = cleaned;
  }

  const updated = await prisma.role.update({
    where: { id: existing.id },
    data,
    include: {
      _count: {
        select: { users: { where: { deletedAt: null } } },
      },
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "ROLE_PERMISSIONS_UPDATED",
    entityType: "Role",
    entityId: updated.id,
    details: { roleName: updated.name, permissions: updated.permissions },
  });

  return NextResponse.json({ role: updated });
}
