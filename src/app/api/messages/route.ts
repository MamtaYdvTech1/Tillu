import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { messageSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { emitRealtimeEvent, emitUserNotification } from "@/lib/realtime/emitter";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  const { searchParams } = new URL(request.url);
  const peerId = searchParams.get("peerId");

  const messages = await prisma.message.findMany({
    where: peerId
      ? {
          OR: [
            { senderId: session.user.id, recipientId: peerId },
            { senderId: peerId, recipientId: session.user.id },
          ],
        }
      : {
          OR: [
            { senderId: session.user.id },
            { recipientId: session.user.id },
          ],
        },
    orderBy: { createdAt: "asc" },
    include: {
      sender: { select: { id: true, name: true, company: true } },
      recipient: { select: { id: true, name: true, company: true } },
    },
    take: 150,
  });

  return NextResponse.json({ messages });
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

  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid message", 400);
  }

  if (parsed.data.recipientId === session.user.id) {
    return jsonError("Cannot message yourself.", 400);
  }

  const created = await prisma.message.create({
    data: {
      senderId: session.user.id,
      recipientId: parsed.data.recipientId,
      eventId: parsed.data.eventId || null,
      body: sanitizePlainText(parsed.data.body),
    },
    include: {
      sender: { select: { id: true, name: true, company: true } },
      recipient: { select: { id: true, name: true, company: true } },
    },
  });

  const notification = await prisma.notification.create({
    data: {
      userId: parsed.data.recipientId,
      type: "MESSAGE",
      title: `Message from ${session.user.name || "Attendee"}`,
      body: created.body.slice(0, 100),
      linkUrl: "/networking",
    },
  });

  emitRealtimeEvent(`user:${parsed.data.recipientId}`, "message:new", created);
  emitRealtimeEvent(`user:${session.user.id}`, "message:new", created);
  emitUserNotification(parsed.data.recipientId, notification);

  return NextResponse.json({ message: created }, { status: 201 });
}
