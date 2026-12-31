import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import QRCode from "qrcode";
import { EventStatus, RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, writeAuditLog } from "@/lib/auth/permissions";
import { eventRegistrationSchema } from "@/lib/validations/schemas";
import { jsonError } from "@/lib/security/rate-limit";
import { sendRegistrationConfirmationEmail } from "@/lib/email";
import { emitUserNotification } from "@/lib/realtime/emitter";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");
  const eventId = searchParams.get("eventId");

  if (scope === "admin" && canManageEvents(session.user.role)) {
    const registrations = await prisma.eventRegistration.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true, company: true } },
        event: { select: { id: true, title: true, slug: true, startDate: true } },
        ticket: true,
      },
    });
    return NextResponse.json({ registrations });
  }

  const registrations = await prisma.eventRegistration.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      event: {
        include: {
          sessions: { orderBy: { startTime: "asc" } },
        },
      },
      ticket: true,
    },
  });

  return NextResponse.json({ registrations });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Please sign in to register for an event.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = eventRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid registration details", 400);
  }

  const { eventId, ticketType, attendanceMode, customResponses } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event || event.deletedAt) {
        throw new Error("EVENT_NOT_FOUND");
      }

      const openStatuses: EventStatus[] = [
        EventStatus.PUBLISHED,
        EventStatus.REGISTRATION_OPEN,
        EventStatus.LIVE,
      ];
      if (!openStatuses.includes(event.status)) {
        throw new Error("REGISTRATION_CLOSED");
      }

      if (event.registrationDeadline && event.registrationDeadline < new Date()) {
        throw new Error("DEADLINE_PASSED");
      }

      const existing = await tx.eventRegistration.findUnique({
        where: { eventId_userId: { eventId, userId: session.user.id } },
        include: { ticket: true },
      });

      if (existing && existing.status !== RegistrationStatus.CANCELLED && !event.allowDuplicateReg) {
        throw new Error("ALREADY_REGISTERED");
      }

      const activeCount = await tx.eventRegistration.count({
        where: {
          eventId,
          status: { in: [RegistrationStatus.CONFIRMED, RegistrationStatus.CHECKED_IN] },
        },
      });

      const status =
        activeCount >= event.capacity
          ? RegistrationStatus.WAITLISTED
          : RegistrationStatus.CONFIRMED;

      const registrationCode = `TIL-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const registration = existing
        ? await tx.eventRegistration.update({
            where: { id: existing.id },
            data: {
              status,
              ticketType,
              attendanceMode,
              customResponses: customResponses as object,
              cancelledAt: null,
            },
          })
        : await tx.eventRegistration.create({
            data: {
              registrationCode,
              eventId,
              userId: session.user.id,
              status,
              ticketType,
              attendanceMode,
              customResponses: customResponses as object,
            },
          });

      const ticketNumber = `TKT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
      const qrPayload = JSON.stringify({
        registrationCode: registration.registrationCode,
        eventId: event.id,
        userId: session.user.id,
      });
      const qrDataUrl = await QRCode.toDataURL(qrPayload);

      const ticket = existing?.ticket
        ? existing.ticket
        : await tx.ticket.create({
            data: {
              ticketNumber,
              qrPayload,
              qrDataUrl,
              registrationId: registration.id,
              eventId: event.id,
            },
          });

      const notification = await tx.notification.create({
        data: {
          userId: session.user.id,
          type: "EVENT",
          title:
            status === RegistrationStatus.WAITLISTED
              ? `Waitlisted: ${event.title}`
              : `Ticket Ready: ${event.title}`,
          body: `Registration ID ${registration.registrationCode} (${status}).`,
          linkUrl: "/my-events",
        },
      });

      return { event, registration, ticket, notification };
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const emailResult = await sendRegistrationConfirmationEmail({
      email: session.user.email!,
      name: session.user.name || "Attendee",
      eventTitle: result.event.title,
      registrationCode: result.registration.registrationCode,
      ticketUrl: `${baseUrl}/my-events`,
    });

    await writeAuditLog({
      userId: session.user.id,
      action: "EVENT_REGISTERED",
      entityType: "EventRegistration",
      entityId: result.registration.id,
      details: {
        eventId,
        status: result.registration.status,
      },
    });

    emitUserNotification(session.user.id, result.notification);

    return NextResponse.json(
      {
        registration: result.registration,
        ticket: result.ticket,
        emailNotification: emailResult,
      },
      { status: 201 }
    );
  } catch (err) {
    const code = err instanceof Error ? err.message : "UNKNOWN";
    if (code === "EVENT_NOT_FOUND") return jsonError("Event not found.", 404);
    if (code === "REGISTRATION_CLOSED") return jsonError("Registration is not open for this event.", 400);
    if (code === "DEADLINE_PASSED") return jsonError("Registration deadline has passed.", 400);
    if (code === "ALREADY_REGISTERED") return jsonError("You are already registered for this event.", 409);
    console.error("Registration error:", err);
    return jsonError("Unable to complete registration.", 500);
  }
}
