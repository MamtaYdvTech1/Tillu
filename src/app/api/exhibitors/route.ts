import { NextRequest, NextResponse } from "next/server";
import { ApprovalStatus, RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { exhibitorSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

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

  const exhibitors = await prisma.exhibitor.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      event: { select: { id: true, title: true, slug: true } },
      booth: true,
      products: true,
      brochures: true,
      _count: { select: { visits: true } },
    },
  });

  return NextResponse.json({ exhibitors });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Sign in required to apply as an exhibitor.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = exhibitorSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid exhibitor details", 400);
  }

  const d = parsed.data;
  const isAdmin = isAdminRole(session.user.role);

  const created = await prisma.exhibitor.create({
    data: {
      eventId: d.eventId,
      userId: session.user.id,
      companyName: sanitizePlainText(d.companyName),
      tagline: d.tagline ? sanitizePlainText(d.tagline) : null,
      description: sanitizePlainText(d.description),
      logoUrl: d.logoUrl || "/logos/tillu-logo.svg",
      bannerUrl: d.bannerUrl || "/images/venue-stand.jpg",
      websiteUrl: d.websiteUrl || null,
      contactEmail: d.contactEmail,
      industry: d.industry ? sanitizePlainText(d.industry) : null,
      status: isAdmin ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING,
      booth: {
        create: {
          boothNumber: sanitizePlainText(d.boothNumber || "Hall A - Stand 10"),
          backdropUrl: d.bannerUrl || "/images/venue-stand.jpg",
          welcomeNote: d.welcomeNote
            ? sanitizePlainText(d.welcomeNote)
            : `Welcome to ${sanitizePlainText(d.companyName)}!`,
        },
      },
    },
    include: { booth: true },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "EXHIBITOR_SUBMITTED",
    entityType: "Exhibitor",
    entityId: created.id,
    details: { companyName: created.companyName, status: created.status },
  });

  return NextResponse.json({ exhibitor: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  let body: {
    id?: string;
    status?: ApprovalStatus;
    productName?: string;
    productDescription?: string;
    brochureTitle?: string;
    brochureUrl?: string;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.id) {
    return jsonError("Exhibitor id is required", 400);
  }

  const exhibitor = await prisma.exhibitor.findUnique({ where: { id: body.id } });
  if (!exhibitor || exhibitor.deletedAt) {
    return jsonError("Exhibitor not found", 404);
  }

  if (body.status) {
    if (!isAdminRole(session.user.role) && session.user.role !== RoleName.EVENT_ORGANIZER) {
      return jsonError("Only admins or organizers can approve or reject exhibitors.", 403);
    }
    const updated = await prisma.exhibitor.update({
      where: { id: body.id },
      data: { status: body.status },
    });
    await writeAuditLog({
      userId: session.user.id,
      action: `EXHIBITOR_${body.status}`,
      entityType: "Exhibitor",
      entityId: updated.id,
    });
    return NextResponse.json({ exhibitor: updated });
  }

  // Exhibitor owner adding product or brochure
  if (exhibitor.userId !== session.user.id && !isAdminRole(session.user.role)) {
    return jsonError("Forbidden", 403);
  }

  if (body.productName && body.productDescription) {
    const product = await prisma.exhibitorProduct.create({
      data: {
        exhibitorId: exhibitor.id,
        name: sanitizePlainText(body.productName),
        description: sanitizePlainText(body.productDescription),
      },
    });
    return NextResponse.json({ product }, { status: 201 });
  }

  if (body.brochureTitle && body.brochureUrl) {
    const brochure = await prisma.exhibitorBrochure.create({
      data: {
        exhibitorId: exhibitor.id,
        title: sanitizePlainText(body.brochureTitle),
        fileUrl: body.brochureUrl,
      },
    });
    return NextResponse.json({ brochure }, { status: 201 });
  }

  return jsonError("No valid update payload provided", 400);
}
