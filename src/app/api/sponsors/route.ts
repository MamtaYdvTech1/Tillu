import { NextRequest, NextResponse } from "next/server";
import { ApprovalStatus, RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { sponsorSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp, jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  const scope = searchParams.get("scope");
  const session = await auth();

  const where: Record<string, unknown> = { deletedAt: null };
  if (eventId) where.eventId = eventId;
  if (scope !== "admin" || !isAdminRole(session?.user?.role)) {
    where.status = ApprovalStatus.APPROVED;
  }

  const sponsors = await prisma.sponsor.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      event: { select: { id: true, title: true, slug: true } },
      package: true,
    },
  });

  return NextResponse.json({ sponsors });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Sign in required to apply as a sponsor.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = sponsorSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid sponsor data", 400);
  }

  const d = parsed.data;
  const isAdmin = isAdminRole(session.user.role);

  const created = await prisma.sponsor.create({
    data: {
      eventId: d.eventId,
      packageId: d.packageId || null,
      userId: session.user.id,
      companyName: sanitizePlainText(d.companyName),
      logoUrl: d.logoUrl || "/logos/tillu-logo.svg",
      bannerUrl: d.bannerUrl || "/images/feature-sponsorships.jpg",
      websiteUrl: d.websiteUrl || null,
      placement: sanitizePlainText(d.placement),
      status: isAdmin ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING,
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "SPONSOR_SUBMITTED",
    entityType: "Sponsor",
    entityId: created.id,
    details: { companyName: created.companyName, status: created.status },
  });

  return NextResponse.json({ sponsor: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  let body: { id?: string; status?: ApprovalStatus; trackClick?: boolean };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.id) return jsonError("Sponsor id required", 400);

  const existingSponsor = await prisma.sponsor.findFirst({
    where: { id: body.id, deletedAt: null },
    include: { event: { select: { organizerId: true } } },
  });
  if (!existingSponsor) {
    return jsonError("Sponsor not found", 404);
  }

  if (body.trackClick) {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`sponsor:click:${ip}:${body.id}`, 30, 60_000);
    if (!rl.allowed) {
      return jsonError("Too many requests", 429);
    }
    const updated = await prisma.sponsor.update({
      where: { id: body.id },
      data: { clicks: { increment: 1 } },
    });
    return NextResponse.json({ sponsor: updated });
  }

  if (!session?.user || (!isAdminRole(session.user.role) && session.user.role !== RoleName.EVENT_ORGANIZER)) {
    return jsonError("Unauthorized", 403);
  }

  if (
    !isAdminRole(session.user.role) &&
    existingSponsor.event.organizerId !== session.user.id
  ) {
    return jsonError("You can only manage sponsors for events you organize.", 403);
  }

  if (!body.status || !(body.status in ApprovalStatus)) return jsonError("Valid status required", 400);

  const updated = await prisma.sponsor.update({
    where: { id: body.id },
    data: { status: body.status },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: `SPONSOR_${body.status}`,
    entityType: "Sponsor",
    entityId: updated.id,
  });

  return NextResponse.json({ sponsor: updated });
}
