import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents } from "@/lib/auth/permissions";
import { createLiveKitRoomToken, getLiveKitStatus } from "@/lib/streaming/livekit";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { emitRealtimeEvent } from "@/lib/realtime/emitter";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required to join live sessions.", 401);
  }

  const { sessionId } = await params;
  const eventSession = await prisma.eventSession.findUnique({
    where: { id: sessionId },
    include: {
      event: { select: { id: true, title: true, visibility: true, organizerId: true } },
      speakers: { include: { speaker: true } },
      questions: {
        orderBy: [{ upvotes: "desc" }, { createdAt: "desc" }],
        include: { user: { select: { id: true, name: true } } },
      },
      feedbacks: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
      _count: { select: { attendances: true } },
    },
  });

  if (!eventSession) {
    return jsonError("Session not found", 404);
  }

  const isStaff =
    canManageEvents(session.user.role) ||
    eventSession.event.organizerId === session.user.id;

  const registration = await prisma.eventRegistration.findUnique({
    where: {
      eventId_userId: {
        eventId: eventSession.eventId,
        userId: session.user.id,
      },
    },
  });

  if (!isStaff && (!registration || registration.status === "CANCELLED")) {
    return jsonError("Please register for this event to access the live session.", 403);
  }

  const streamInfo = await createLiveKitRoomToken({
    roomName: eventSession.streamRoomId || `session-${eventSession.id}`,
    participantIdentity: session.user.id,
    participantName: session.user.name || "Attendee",
    canPublish: isStaff,
  });

  return NextResponse.json({
    session: eventSession,
    livekit: {
      ...getLiveKitStatus(),
      tokenAvailable: streamInfo.configured,
      token: streamInfo.token,
      reason: streamInfo.configured ? null : streamInfo.reason,
    },
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Sign in required", 401);
  }

  const { sessionId } = await params;
  let body: {
    action?: "JOIN" | "QUESTION" | "UPVOTE" | "FEEDBACK";
    question?: string;
    questionId?: string;
    rating?: number;
    comment?: string;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (body.action === "JOIN") {
    const attendance = await prisma.sessionAttendance.upsert({
      where: { sessionId_userId: { sessionId, userId: session.user.id } },
      update: { joinedAt: new Date() },
      create: { sessionId, userId: session.user.id },
    });
    return NextResponse.json({ attendance });
  }

  if (body.action === "QUESTION") {
    if (!body.question || body.question.trim().length < 3) {
      return jsonError("Enter a valid question", 400);
    }
    const created = await prisma.sessionQuestion.create({
      data: {
        sessionId,
        userId: session.user.id,
        question: sanitizePlainText(body.question),
      },
      include: { user: { select: { id: true, name: true } } },
    });
    emitRealtimeEvent(`session:${sessionId}`, "qa:new", created);
    return NextResponse.json({ question: created }, { status: 201 });
  }

  if (body.action === "UPVOTE" && body.questionId) {
    const updated = await prisma.sessionQuestion.update({
      where: { id: body.questionId },
      data: { upvotes: { increment: 1 } },
      include: { user: { select: { id: true, name: true } } },
    });
    emitRealtimeEvent(`session:${sessionId}`, "qa:updated", updated);
    return NextResponse.json({ question: updated });
  }

  if (body.action === "FEEDBACK") {
    const rating = Number(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return jsonError("Rating must be between 1 and 5", 400);
    }
    const feedback = await prisma.sessionFeedback.upsert({
      where: { sessionId_userId: { sessionId, userId: session.user.id } },
      update: { rating, comment: body.comment ? sanitizePlainText(body.comment) : null },
      create: {
        sessionId,
        userId: session.user.id,
        rating,
        comment: body.comment ? sanitizePlainText(body.comment) : null,
      },
    });
    return NextResponse.json({ feedback }, { status: 201 });
  }

  return jsonError("Unsupported session action", 400);
}
