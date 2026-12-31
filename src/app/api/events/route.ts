import { NextRequest, NextResponse } from "next/server";
import { EventStatus, EventType, EventVisibility } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { eventCreateSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { slugify } from "@/lib/utils";
import { emitRealtimeEvent } from "@/lib/realtime/emitter";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "";
  const typeParam = searchParams.get("type")?.toUpperCase();
  const statusParam = searchParams.get("status")?.toUpperCase();
  const includeAll = searchParams.get("scope") === "admin";

  const session = await auth();
  const canSeePrivate = includeAll && canManageEvents(session?.user?.role);

  const where: Record<string, unknown> = {
    deletedAt: null,
  };

  if (!canSeePrivate) {
    where.visibility = EventVisibility.PUBLIC;
    where.status = {
      in: [
        EventStatus.PUBLISHED,
        EventStatus.REGISTRATION_OPEN,
        EventStatus.LIVE,
        EventStatus.COMPLETED,
      ],
    };
  } else if (statusParam && statusParam in EventStatus) {
    where.status = statusParam as EventStatus;
  }

  if (typeParam && typeParam in EventType) {
    where.eventType = typeParam as EventType;
  }

  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { summary: { contains: query, mode: "insensitive" } },
      { venueName: { contains: query, mode: "insensitive" } },
    ];
  }

  const events = await prisma.event.findMany({
    where,
    orderBy: { startDate: "asc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      organizer: { select: { id: true, name: true, company: true } },
      _count: {
        select: {
          registrations: true,
          sessions: true,
          exhibitors: true,
          polls: true,
        },
      },
    },
  });

  return NextResponse.json({ events });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Only organizers and administrators can create events.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = eventCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation error", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const startDate = new Date(d.startDate);
  const endDate = new Date(d.endDate);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate) {
    return jsonError("End date must be after start date.", 400);
  }

  const baseSlug = slugify(d.slug || d.title) || `event-${Date.now()}`;
  const existingSlug = await prisma.event.findUnique({ where: { slug: baseSlug } });
  const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created = await prisma.event.create({
    data: {
      title: sanitizePlainText(d.title),
      slug: finalSlug,
      summary: sanitizePlainText(d.summary),
      description: d.description.trim(),
      eventType: d.eventType,
      status: d.status ?? EventStatus.DRAFT,
      visibility: d.visibility,
      bannerImage: d.bannerImage || "/images/solution-hybrid.jpg",
      venueName: d.venueName ? sanitizePlainText(d.venueName) : null,
      venueAddress: d.venueAddress ? sanitizePlainText(d.venueAddress) : null,
      virtualLobbyTitle: d.virtualLobbyTitle ? sanitizePlainText(d.virtualLobbyTitle) : null,
      capacity: d.capacity,
      allowDuplicateReg: d.allowDuplicateReg,
      registrationDeadline: d.registrationDeadline ? new Date(d.registrationDeadline) : null,
      startDate,
      endDate,
      timezone: d.timezone,
      ticketPrice: d.ticketPrice.toFixed(2),
      currency: d.currency.toUpperCase(),
      categoryId: d.categoryId || null,
      customFields: d.customFields as object,
      organizerId: isAdminRole(session.user.role) ? session.user.id : session.user.id,
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "EVENT_CREATED",
    entityType: "Event",
    entityId: created.id,
    details: { title: created.title, eventType: created.eventType, status: created.status },
  });

  emitRealtimeEvent(`event:${created.id}`, "event:updated", {
    eventId: created.id,
    status: created.status,
  });

  return NextResponse.json({ event: created }, { status: 201 });
}
