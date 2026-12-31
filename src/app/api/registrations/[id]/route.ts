import { NextRequest, NextResponse } from "next/server";
import { RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, writeAuditLog } from "@/lib/auth/permissions";
import { jsonError } from "@/lib/security/rate-limit";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  const { id } = await params;
  const registration = await prisma.eventRegistration.findUnique({
    where: { id },
    include: { ticket: true },
  });

  if (!registration) {
    return jsonError("Registration not found", 404);
  }

  let body: { action?: "CANCEL" | "CHECK_IN" };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (body.action === "CANCEL") {
    if (
      registration.userId !== session.user.id &&
      !canManageEvents(session.user.role)
    ) {
      return jsonError("Forbidden", 403);
    }

    const updated = await prisma.eventRegistration.update({
      where: { id },
      data: {
        status: RegistrationStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    await writeAuditLog({
      userId: session.user.id,
      action: "REGISTRATION_CANCELLED",
      entityType: "EventRegistration",
      entityId: id,
    });

    return NextResponse.json({ registration: updated });
  }

  if (body.action === "CHECK_IN") {
    if (!canManageEvents(session.user.role)) {
      return jsonError("Only organizers and admins can check in attendees.", 403);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const reg = await tx.eventRegistration.update({
        where: { id },
        data: {
          status: RegistrationStatus.CHECKED_IN,
          checkedInAt: new Date(),
        },
      });
      if (registration.ticket) {
        await tx.ticket.update({
          where: { id: registration.ticket.id },
          data: { isUsed: true, usedAt: new Date() },
        });
      }
      return reg;
    });

    await writeAuditLog({
      userId: session.user.id,
      action: "ATTENDEE_CHECKED_IN",
      entityType: "EventRegistration",
      entityId: id,
    });

    return NextResponse.json({ registration: updated });
  }

  return jsonError("Unsupported action", 400);
}
