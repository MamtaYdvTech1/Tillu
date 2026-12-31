import { NextRequest, NextResponse } from "next/server";
import { ConnectionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { emitUserNotification } from "@/lib/realtime/emitter";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Sign in required to access attendee networking.", 401);
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "";
  const interest = searchParams.get("interest")?.trim() || "";

  const profiles = await prisma.attendeeProfile.findMany({
    where: {
      openToNetworking: true,
      userId: { not: session.user.id },
      user: {
        deletedAt: null,
        isActive: true,
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { company: { contains: query, mode: "insensitive" } },
                { jobTitle: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      ...(interest ? { interests: { has: interest } } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          company: true,
          jobTitle: true,
          image: true,
          role: { select: { name: true, label: true } },
        },
      },
    },
    take: 50,
  });

  const connections = await prisma.connection.findMany({
    where: {
      OR: [
        { requesterId: session.user.id },
        { addresseeId: session.user.id },
      ],
    },
    include: {
      requester: { select: { id: true, name: true, company: true, jobTitle: true } },
      addressee: { select: { id: true, name: true, company: true, jobTitle: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const myProfile = await prisma.attendeeProfile.findUnique({
    where: { userId: session.user.id },
  });

  return NextResponse.json({ profiles, connections, myProfile });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Sign in required", 401);
  }

  let body: { addresseeId?: string; message?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.addresseeId || body.addresseeId === session.user.id) {
    return jsonError("Valid target attendee is required", 400);
  }

  const existing = await prisma.connection.findFirst({
    where: {
      OR: [
        { requesterId: session.user.id, addresseeId: body.addresseeId },
        { requesterId: body.addresseeId, addresseeId: session.user.id },
      ],
    },
  });

  if (existing) {
    return jsonError("A connection already exists or is pending with this attendee.", 409);
  }

  const connection = await prisma.connection.create({
    data: {
      requesterId: session.user.id,
      addresseeId: body.addresseeId,
      message: body.message ? sanitizePlainText(body.message) : null,
      status: ConnectionStatus.PENDING,
    },
  });

  const notification = await prisma.notification.create({
    data: {
      userId: body.addresseeId,
      type: "CONNECTION",
      title: "New Connection Request",
      body: `${session.user.name || "An attendee"} wants to connect with you.`,
      linkUrl: "/networking",
    },
  });

  emitUserNotification(body.addresseeId, notification);

  return NextResponse.json({ connection }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Sign in required", 401);
  }

  let body: {
    connectionId?: string;
    status?: "ACCEPTED" | "REJECTED";
    headline?: string;
    interests?: string[];
    openToNetworking?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (body.connectionId && body.status) {
    const conn = await prisma.connection.findUnique({
      where: { id: body.connectionId },
    });
    if (!conn || conn.addresseeId !== session.user.id) {
      return jsonError("Forbidden", 403);
    }

    const updated = await prisma.connection.update({
      where: { id: body.connectionId },
      data: { status: body.status },
    });

    if (body.status === "ACCEPTED") {
      const notification = await prisma.notification.create({
        data: {
          userId: conn.requesterId,
          type: "CONNECTION",
          title: "Connection Accepted",
          body: `${session.user.name || "Attendee"} accepted your connection request.`,
          linkUrl: "/networking",
        },
      });
      emitUserNotification(conn.requesterId, notification);
    }

    return NextResponse.json({ connection: updated });
  }

  // Update own networking profile preferences
  const profile = await prisma.attendeeProfile.upsert({
    where: { userId: session.user.id },
    update: {
      ...(typeof body.headline === "string" ? { headline: sanitizePlainText(body.headline) } : {}),
      ...(Array.isArray(body.interests) ? { interests: body.interests.map(sanitizePlainText) } : {}),
      ...(typeof body.openToNetworking === "boolean" ? { openToNetworking: body.openToNetworking } : {}),
    },
    create: {
      userId: session.user.id,
      headline: body.headline ? sanitizePlainText(body.headline) : null,
      interests: Array.isArray(body.interests) ? body.interests.map(sanitizePlainText) : [],
      openToNetworking: body.openToNetworking ?? true,
    },
  });

  return NextResponse.json({ profile });
}
