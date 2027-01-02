import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { emitRealtimeEvent } from "@/lib/realtime/emitter";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sessions = await prisma.eventSession.findMany({
    where: { eventId: id },
    orderBy: { startTime: "asc" },
    include: {
      speakers: { include: { speaker: true } },
      _count: { select: { attendances: true, questions: true, feedbacks: true } },
    },
  });
  return NextResponse.json({ sessions });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { id } = await params;
  const event = await prisma.event.findFirst({ where: { id, deletedAt: null } });
  if (!event) {
    return jsonError("Event not found", 404);
  }
  if (!isAdminRole(session.user.role) && event.organizerId !== session.user.id) {
    return jsonError("You can only add sessions to events you organize.", 403);
  }

  let body: {
    title?: string;
    description?: string;
    track?: string;
    roomName?: string;
    startTime?: string;
    endTime?: string;
    streamRoomId?: string;
    isLive?: boolean;
    speakerIds?: string[];
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.title || !body.startTime || !body.endTime) {
    return jsonError("Title, startTime, and endTime are required.", 400);
  }

  const created = await prisma.eventSession.create({
    data: {
      eventId: id,
      title: sanitizePlainText(body.title),
      description: body.description ? sanitizePlainText(body.description) : null,
      track: sanitizePlainText(body.track || "Main Stage"),
      roomName: sanitizePlainText(body.roomName || "Auditorium"),
      startTime: new Date(body.startTime),
      endTime: new Date(body.endTime),
      streamRoomId: body.streamRoomId || `tillu-${id.slice(-6)}-${Date.now().toString().slice(-4)}`,
      isLive: Boolean(body.isLive),
      ...(body.speakerIds?.length
        ? {
            speakers: {
              create: body.speakerIds.map((speakerId) => ({ speakerId })),
            },
          }
        : {}),
    },
    include: { speakers: { include: { speaker: true } } },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "SESSION_CREATED",
    entityType: "EventSession",
    entityId: created.id,
    details: { eventId: id, title: created.title },
  });

  emitRealtimeEvent(`event:${id}`, "session:updated", created);

  return NextResponse.json({ session: created }, { status: 201 });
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
  const event = await prisma.event.findFirst({ where: { id, deletedAt: null } });
  if (!event) {
    return jsonError("Event not found", 404);
  }
  if (!isAdminRole(session.user.role) && event.organizerId !== session.user.id) {
    return jsonError("You can only modify sessions for events you organize.", 403);
  }

  let body: { sessionId?: string; isLive?: boolean };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.sessionId) {
    return jsonError("sessionId is required", 400);
  }

  const targetSession = await prisma.eventSession.findFirst({
    where: { id: body.sessionId, eventId: id },
  });
  if (!targetSession) {
    return jsonError("Session not found for this event", 404);
  }

  const updated = await prisma.eventSession.update({
    where: { id: body.sessionId },
    data: { isLive: Boolean(body.isLive) },
  });

  emitRealtimeEvent(`event:${id}`, "session:updated", updated);
  return NextResponse.json({ session: updated });
}
