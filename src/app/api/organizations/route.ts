import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/permissions";
import { jsonError } from "@/lib/security/rate-limit";

interface OrgSummary {
  name: string;
  members: number;
  exhibitors: number;
  sponsors: number;
  events: number;
  contactEmails: string[];
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase() || "";

  const [users, exhibitors, sponsors] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null, company: { not: null } },
      select: {
        company: true,
        email: true,
        _count: { select: { organizedEvents: true } },
      },
    }),
    prisma.exhibitor.findMany({
      where: { deletedAt: null },
      select: { companyName: true, contactEmail: true },
    }),
    prisma.sponsor.findMany({
      where: { deletedAt: null },
      select: { companyName: true },
    }),
  ]);

  const map = new Map<string, OrgSummary>();
  const ensure = (raw: string | null | undefined) => {
    const clean = raw?.trim();
    if (!clean) return null;
    const key = clean.toLowerCase();
    let entry = map.get(key);
    if (!entry) {
      entry = {
        name: clean,
        members: 0,
        exhibitors: 0,
        sponsors: 0,
        events: 0,
        contactEmails: [],
      };
      map.set(key, entry);
    }
    return entry;
  };

  for (const u of users) {
    const org = ensure(u.company);
    if (!org) continue;
    org.members += 1;
    org.events += u._count.organizedEvents;
    if (org.contactEmails.length < 3 && !org.contactEmails.includes(u.email)) {
      org.contactEmails.push(u.email);
    }
  }

  for (const ex of exhibitors) {
    const org = ensure(ex.companyName);
    if (!org) continue;
    org.exhibitors += 1;
    if (org.contactEmails.length < 3 && !org.contactEmails.includes(ex.contactEmail)) {
      org.contactEmails.push(ex.contactEmail);
    }
  }

  for (const sp of sponsors) {
    const org = ensure(sp.companyName);
    if (!org) continue;
    org.sponsors += 1;
  }

  let organizations = Array.from(map.values()).sort(
    (a, b) =>
      b.members + b.exhibitors + b.sponsors + b.events -
      (a.members + a.exhibitors + a.sponsors + a.events)
  );

  if (q) {
    organizations = organizations.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.contactEmails.some((e) => e.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({
    organizations,
    total: organizations.length,
  });
}
