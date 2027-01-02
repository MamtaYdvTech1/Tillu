import { NextRequest, NextResponse } from "next/server";
import { PollStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { pollCreateSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { emitRealtimeEvent } from "@/lib/realtime/emitter";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  const session = await auth();

  const polls = await prisma.poll.findMany({
    where: eventId ? { eventId } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      event: { select: { id: true, title: true } },
      options: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { votes: true } } },
      },
      _count: { select: { votes: true } },
      ...(session?.user
        ? {
            votes: {
              where: { userId: session.user.id },
              select: { optionId: true },
            },
          }
        : {}),
    },
  });

  return NextResponse.json({ polls });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Only organizers and admins can create live polls.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = pollCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid poll data", 400);
  }

  const created = await prisma.poll.create({
    data: {
      eventId: parsed.data.eventId,
      sessionId: parsed.data.sessionId || null,
      question: sanitizePlainText(parsed.data.question),
      status: PollStatus.OPEN,
      options: {
        create: parsed.data.options.map((text, idx) => ({
          text: sanitizePlainText(text),
          sortOrder: idx + 1,
        })),
      },
    },
    include: {
      options: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { votes: true } } },
      },
      _count: { select: { votes: true } },
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "POLL_CREATED",
    entityType: "Poll",
    entityId: created.id,
    details: { eventId: created.eventId, question: created.question },
  });

  emitRealtimeEvent(`event:${created.eventId}`, "poll:created", created);

  return NextResponse.json({ poll: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  let body: { id?: string; status?: PollStatus };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.id || !body.status || !(body.status in PollStatus)) {
    return jsonError("Valid poll id and status are required", 400);
  }

  const existing = await prisma.poll.findUnique({
    where: { id: body.id },
    include: { event: { select: { organizerId: true } } },
  });
  if (!existing) {
    return jsonError("Poll not found", 404);
  }
  if (!isAdminRole(session.user.role) && existing.event.organizerId !== session.user.id) {
    return jsonError("You can only manage polls for events you organize.", 403);
  }

  const updated = await prisma.poll.update({
    where: { id: body.id },
    data: {
      status: body.status,
      closedAt: body.status === PollStatus.CLOSED ? new Date() : null,
    },
    include: {
      options: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { votes: true } } },
      },
      _count: { select: { votes: true } },
    },
  });

  emitRealtimeEvent(`event:${updated.eventId}`, "poll:updated", updated);

  return NextResponse.json({ poll: updated });
}
