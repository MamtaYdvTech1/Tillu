import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const ADMIN_ROLES: RoleName[] = [RoleName.SUPER_ADMIN, RoleName.ADMIN];
export const ORGANIZER_ROLES: RoleName[] = [
  RoleName.SUPER_ADMIN,
  RoleName.ADMIN,
  RoleName.EVENT_ORGANIZER,
];

export function isAdminRole(role?: string | null): boolean {
  return Boolean(role && ADMIN_ROLES.includes(role as RoleName));
}

export function canManageEvents(role?: string | null): boolean {
  return Boolean(role && ORGANIZER_ROLES.includes(role as RoleName));
}

export function isSuperAdmin(role?: string | null): boolean {
  return role === RoleName.SUPER_ADMIN;
}

export async function writeAuditLog(params: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: (params.details ?? {}) as object,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to persist audit log:", err);
  }
}

export async function notifyAdmins(params: {
  type: string;
  title: string;
  body: string;
  linkUrl?: string;
}) {
  try {
    const admins = await prisma.user.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        role: { name: { in: ADMIN_ROLES } },
      },
      select: { id: true },
      take: 15,
    });
    if (admins.length === 0) return;

    await prisma.notification.createMany({
      data: admins.map((a) => ({
        userId: a.id,
        type: params.type,
        title: params.title,
        body: params.body,
        linkUrl: params.linkUrl ?? "/dashboard",
      })),
    });
  } catch (err) {
    console.error("Failed to send admin notifications:", err);
  }
}

export function csvCell(value: unknown): string {
  const raw = String(value ?? "").replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}
