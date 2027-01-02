import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, isAdminRole } from "@/lib/auth/permissions";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const speakers = await prisma.speaker.findMany({
    where: { eventId: id },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ speakers });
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
    return jsonError("You can only add speakers to events you organize.", 403);
  }

  let body: {
    name?: string;
    email?: string;
    title?: string;
    company?: string;
    bio?: string;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.name || !body.title) {
    return jsonError("Speaker name and title are required.", 400);
  }

  const speaker = await prisma.speaker.create({
    data: {
      eventId: id,
      name: sanitizePlainText(body.name),
      email: body.email?.trim().toLowerCase() || null,
      title: sanitizePlainText(body.title),
      company: body.company ? sanitizePlainText(body.company) : null,
      bio: body.bio ? sanitizePlainText(body.bio) : null,
      avatarUrl: "/images/avatar-1.svg",
    },
  });

  return NextResponse.json({ speaker }, { status: 201 });
}
