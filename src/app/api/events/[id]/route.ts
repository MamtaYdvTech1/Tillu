import { NextRequest, NextResponse } from "next/server";
import { EventStatus, EventType, EventVisibility } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { jsonError } from "@/lib/security/rate-limit";
import { emitRealtimeEvent } from "@/lib/realtime/emitter";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const event = await prisma.event.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
      deletedAt: null,
    },
    include: {
      category: true,
      organizer: { select: { id: true, name: true, company: true } },
      sessions: {
        orderBy: { startTime: "asc" },
        include: {
          speakers: { include: { speaker: true } },
          _count: { select: { attendances: true, questions: true } },
        },
      },
      speakers: true,
      exhibitors: {
        where: { deletedAt: null },
        include: { booth: true, products: true, brochures: true },
      },
      sponsors: {
        where: { deletedAt: null },
        include: { package: true },
      },
      polls: {
        orderBy: { createdAt: "desc" },
        include: {
          options: {
            orderBy: { sortOrder: "asc" },
            include: { _count: { select: { votes: true } } },
          },
          _count: { select: { votes: true } },
        },
      },
      _count: { select: { registrations: true } },
    },
  });

  if (!event) {
    return jsonError("Event not found", 404);
  }

  const publicStatuses: EventStatus[] = [
    EventStatus.PUBLISHED,
    EventStatus.REGISTRATION_OPEN,
    EventStatus.LIVE,
    EventStatus.COMPLETED,
  ];
  const isPubliclyVisible =
    event.visibility === EventVisibility.PUBLIC && publicStatuses.includes(event.status);

  if (!isPubliclyVisible) {
    const session = await auth();
    const isAuthorized =
      session?.user &&
      (isAdminRole(session.user.role) || event.organizerId === session.user.id);
    if (!isAuthorized) {
      return jsonError("Event not found", 404);
    }
  }

  return NextResponse.json({ event });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { id } = await params;
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return jsonError("Event not found", 404);
  }

  if (!isAdminRole(session.user.role) && existing.organizerId !== session.user.id) {
    return jsonError("You can only modify events you organize.", 403);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const updateData: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim().length >= 3) {
    updateData.title = body.title.trim();
  }
  if (typeof body.summary === "string") {
    updateData.summary = body.summary.trim();
  }
  if (typeof body.description === "string") {
    updateData.description = body.description.trim();
  }
  if (typeof body.status === "string" && body.status in EventStatus) {
    updateData.status = body.status as EventStatus;
  }
  if (typeof body.eventType === "string" && body.eventType in EventType) {
    updateData.eventType = body.eventType as EventType;
  }
  if (typeof body.visibility === "string" && body.visibility in EventVisibility) {
    updateData.visibility = body.visibility as EventVisibility;
  }
  if (typeof body.bannerImage === "string") {
    updateData.bannerImage = body.bannerImage.trim() || null;
  }
  if (typeof body.startDate === "string" && !Number.isNaN(Date.parse(body.startDate))) {
    updateData.startDate = new Date(body.startDate);
  }
  if (typeof body.endDate === "string" && !Number.isNaN(Date.parse(body.endDate))) {
    updateData.endDate = new Date(body.endDate);
  }
  if (typeof body.capacity === "number" && body.capacity > 0) {
    updateData.capacity = body.capacity;
  }
  if (typeof body.venueName === "string") {
    updateData.venueName = body.venueName.trim();
  }
  if (typeof body.venueAddress === "string") {
    updateData.venueAddress = body.venueAddress.trim();
  }

  const updated = await prisma.event.update({
    where: { id },
    data: updateData,
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "EVENT_UPDATED",
    entityType: "Event",
    entityId: updated.id,
    details: updateData,
  });

  emitRealtimeEvent(`event:${updated.id}`, "event:updated", {
    eventId: updated.id,
    status: updated.status,
    title: updated.title,
  });

  return NextResponse.json({ event: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { id } = await params;
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return jsonError("Event not found", 404);
  }

  if (!isAdminRole(session.user.role) && existing.organizerId !== session.user.id) {
    return jsonError("Forbidden", 403);
  }

  await prisma.event.update({
    where: { id },
    data: { deletedAt: new Date(), status: EventStatus.CANCELLED },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "EVENT_DELETED",
    entityType: "Event",
    entityId: id,
  });

  return NextResponse.json({ deleted: true });
}
