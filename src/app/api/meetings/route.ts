import { NextRequest, NextResponse } from "next/server";
import { MeetingStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { meetingSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { createLiveKitRoomToken, getLiveKitStatus } from "@/lib/streaming/livekit";
import { emitUserNotification } from "@/lib/realtime/emitter";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  const meetings = await prisma.meeting.findMany({
    where: {
      OR: [
        { requesterId: session.user.id },
        { recipientId: session.user.id },
      ],
    },
    orderBy: { scheduledAt: "asc" },
    include: {
      requester: { select: { id: true, name: true, company: true } },
      recipient: { select: { id: true, name: true, company: true } },
      event: { select: { id: true, title: true } },
    },
  });

  return NextResponse.json({ meetings, livekit: getLiveKitStatus() });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = meetingSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid meeting data", 400);
  }

  if (parsed.data.recipientId === session.user.id) {
    return jsonError("Cannot schedule a meeting with yourself.", 400);
  }

  const videoRoomId = `tillu-meet-${Date.now().toString(36)}`;
  const created = await prisma.meeting.create({
    data: {
      requesterId: session.user.id,
      recipientId: parsed.data.recipientId,
      eventId: parsed.data.eventId || null,
      title: sanitizePlainText(parsed.data.title),
      scheduledAt: new Date(parsed.data.scheduledAt),
      durationMin: parsed.data.durationMin,
      notes: parsed.data.notes ? sanitizePlainText(parsed.data.notes) : null,
      videoRoomId,
      status: MeetingStatus.REQUESTED,
    },
    include: {
      requester: { select: { id: true, name: true, company: true } },
      recipient: { select: { id: true, name: true, company: true } },
    },
  });

  const notification = await prisma.notification.create({
    data: {
      userId: parsed.data.recipientId,
      type: "MEETING",
      title: "1-to-1 Meeting Request",
      body: `${session.user.name || "Attendee"} requested "${created.title}"`,
      linkUrl: "/networking",
    },
  });

  emitUserNotification(parsed.data.recipientId, notification);

  return NextResponse.json({ meeting: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  let body: { meetingId?: string; status?: MeetingStatus; getVideoToken?: boolean };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.meetingId) return jsonError("meetingId required", 400);

  const meeting = await prisma.meeting.findUnique({ where: { id: body.meetingId } });
  if (!meeting) return jsonError("Meeting not found", 404);

  if (
    meeting.requesterId !== session.user.id &&
    meeting.recipientId !== session.user.id
  ) {
    return jsonError("Forbidden", 403);
  }

  if (body.getVideoToken) {
    const tokenInfo = await createLiveKitRoomToken({
      roomName: meeting.videoRoomId || `meeting-${meeting.id}`,
      participantIdentity: session.user.id,
      participantName: session.user.name || "Participant",
      canPublish: true,
    });
    return NextResponse.json({ livekit: tokenInfo });
  }

  if (!body.status || !(body.status in MeetingStatus)) {
    return jsonError("Valid meeting status required", 400);
  }

  const updated = await prisma.meeting.update({
    where: { id: meeting.id },
    data: { status: body.status },
  });

  return NextResponse.json({ meeting: updated });
}
