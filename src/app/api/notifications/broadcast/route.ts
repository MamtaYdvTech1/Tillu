import { NextRequest, NextResponse } from "next/server";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, isSuperAdmin, writeAuditLog } from "@/lib/auth/permissions";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Only admins can broadcast announcements.", 403);
  }

  let body: {
    title?: string;
    body?: string;
    targetRole?: "ALL" | RoleName;
    linkUrl?: string;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const title = sanitizePlainText(body.title || "");
  const message = sanitizePlainText(body.body || "");
  if (title.length < 3 || message.length < 5) {
    return jsonError("Provide a clear announcement title and message.", 400);
  }

  const target = body.targetRole || "ALL";
  const superAdmin = isSuperAdmin(session.user.role);

  if (!superAdmin && (target === "ALL" || target === RoleName.SUPER_ADMIN || target === RoleName.ADMIN)) {
    return jsonError(
      "Admins can only broadcast to Event Organizers, Exhibitors, or Attendees.",
      403
    );
  }

  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      isActive: true,
      ...(target === "ALL" ? {} : { role: { name: target } }),
    },
    select: { id: true },
    take: 500,
  });

  if (users.length === 0) {
    return NextResponse.json({ sent: 0, message: "No active recipients matched the target role." });
  }

  const safeLink =
    body.linkUrl && body.linkUrl.startsWith("/") ? body.linkUrl.slice(0, 180) : "/my-events";

  await prisma.notification.createMany({
    data: users.map((u) => ({
      userId: u.id,
      type: "SYSTEM",
      title,
      body: message,
      linkUrl: safeLink,
    })),
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "ANNOUNCEMENT_BROADCAST",
    entityType: "Notification",
    details: { targetRole: target, recipientCount: users.length, title },
  });

  return NextResponse.json({ sent: users.length }, { status: 201 });
}
