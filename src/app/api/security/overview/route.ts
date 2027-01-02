import { NextResponse } from "next/server";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/auth/permissions";
import { jsonError } from "@/lib/security/rate-limit";

export async function GET() {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can access the Security Center.", 403);
  }

  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    failedLogins7d,
    rateLimited7d,
    activeSessions,
    suspendedUsers,
    superAdminCount,
    adminCount,
    recentSecurityEvents,
  ] = await Promise.all([
    prisma.auditLog.count({
      where: { action: "USER_LOGIN_FAILED", createdAt: { gte: since7d } },
    }),
    prisma.auditLog.count({
      where: { action: "USER_LOGIN_RATE_LIMITED", createdAt: { gte: since7d } },
    }),
    prisma.session.count({ where: { expires: { gt: new Date() } } }),
    prisma.user.count({ where: { deletedAt: null, isActive: false } }),
    prisma.user.count({
      where: { deletedAt: null, isActive: true, role: { name: RoleName.SUPER_ADMIN } },
    }),
    prisma.user.count({
      where: { deletedAt: null, isActive: true, role: { name: RoleName.ADMIN } },
    }),
    prisma.auditLog.findMany({
      where: {
        action: {
          in: [
            "USER_LOGIN_FAILED",
            "USER_LOGIN_RATE_LIMITED",
            "USER_SESSIONS_REVOKED",
            "USER_PERMISSIONS_UPDATED",
            "USER_ACCOUNT_DELETED",
            "USER_PASSWORD_RESET_ISSUED",
            "ROLE_PERMISSIONS_UPDATED",
            "PASSWORD_RESET",
            "USER_BULK_DEACTIVATE",
            "USER_BULK_DELETE",
          ],
        },
      },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  return NextResponse.json({
    metrics: {
      failedLogins7d,
      rateLimited7d,
      activeSessions,
      suspendedUsers,
      superAdminCount,
      adminCount,
    },
    recentSecurityEvents,
  });
}
