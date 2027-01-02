import { NextRequest, NextResponse } from "next/server";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/permissions";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  const allowed =
    isAdminRole(session.user.role) || session.user.role === RoleName.EXHIBITOR;
  if (!allowed) {
    return jsonError("Exhibitor access required", 403);
  }

  const exhibitors = await prisma.exhibitor.findMany({
    where: {
      deletedAt: null,
      ...(isAdminRole(session.user.role) ? {} : { userId: session.user.id }),
    },
    orderBy: { createdAt: "desc" },
    include: {
      event: { select: { id: true, title: true, slug: true, startDate: true, status: true } },
      booth: true,
      products: true,
      brochures: true,
      visits: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { user: { select: { name: true, email: true, company: true } } },
      },
      _count: { select: { visits: true, products: true, brochures: true } },
    },
  });

  const totals = exhibitors.reduce(
    (acc, ex) => {
      acc.totalVisits += ex._count.visits;
      acc.totalProducts += ex._count.products;
      acc.totalBrochures += ex._count.brochures;
      acc.totalDownloads += ex.brochures.reduce((s, b) => s + b.downloadCount, 0);
      return acc;
    },
    { totalVisits: 0, totalProducts: 0, totalBrochures: 0, totalDownloads: 0 }
  );

  return NextResponse.json({ exhibitors, totals });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required", 401);
  }

  let body: {
    exhibitorId?: string;
    tagline?: string;
    description?: string;
    websiteUrl?: string;
    welcomeNote?: string;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.exhibitorId) return jsonError("exhibitorId required", 400);

  const existing = await prisma.exhibitor.findFirst({
    where: { id: body.exhibitorId, deletedAt: null },
    include: { booth: true },
  });
  if (!existing) return jsonError("Exhibitor not found", 404);

  if (existing.userId !== session.user.id && !isAdminRole(session.user.role)) {
    return jsonError("You can only update your own exhibitor booth.", 403);
  }

  const updated = await prisma.exhibitor.update({
    where: { id: existing.id },
    data: {
      ...(typeof body.tagline === "string" ? { tagline: sanitizePlainText(body.tagline) } : {}),
      ...(typeof body.description === "string" && body.description.trim().length >= 10
        ? { description: sanitizePlainText(body.description) }
        : {}),
      ...(typeof body.websiteUrl === "string" ? { websiteUrl: body.websiteUrl.trim() || null } : {}),
    },
    include: { booth: true },
  });

  if (typeof body.welcomeNote === "string" && existing.booth) {
    await prisma.exhibitorBooth.update({
      where: { id: existing.booth.id },
      data: { welcomeNote: sanitizePlainText(body.welcomeNote) },
    });
  }

  return NextResponse.json({ exhibitor: updated });
}
