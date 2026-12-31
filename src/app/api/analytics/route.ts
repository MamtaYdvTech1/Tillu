import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents } from "@/lib/auth/permissions";
import { checkRateLimit, getClientIp, jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

function normalizeReferrer(raw?: string | null): string {
  if (!raw) return "Direct";
  try {
    const u = new URL(raw);
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1" || u.hostname.includes("tillu")) {
      return "Direct";
    }
    return u.hostname.replace(/^www\./, "").slice(0, 80) || "Direct";
  } catch {
    return "Direct";
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`pageview:${ip}`, 90, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ recorded: false }, { status: 429 });
  }

  let body: { path?: string; referrer?: string; visitorId?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const rawPath = typeof body.path === "string" ? body.path : "/";
  const path = sanitizePlainText(rawPath.split("?")[0] || "/").slice(0, 180) || "/";
  if (!path.startsWith("/") || path.startsWith("/dashboard") || path.startsWith("/api")) {
    return NextResponse.json({ recorded: false });
  }

  const ua = request.headers.get("user-agent") || "unknown";
  const seed = body.visitorId || `${ip}:${ua}`;
  const sessionHash = crypto.createHash("sha256").update(seed).digest("hex").slice(0, 24);
  const referrer = normalizeReferrer(body.referrer);

  try {
    await prisma.pageView.create({
      data: { path, referrer, sessionHash },
    });
    return NextResponse.json({ recorded: true }, { status: 201 });
  } catch {
    return NextResponse.json({ recorded: false });
  }
}

function resolveDateRange(range: string, fromParam?: string | null, toParam?: string | null) {
  const now = new Date();
  let start = new Date(now);
  let end = new Date(now);

  if (range === "custom" && fromParam) {
    const parsedFrom = new Date(fromParam);
    const parsedTo = toParam ? new Date(`${toParam}T23:59:59.999Z`) : now;
    if (!Number.isNaN(parsedFrom.getTime())) {
      start = parsedFrom;
      end = Number.isNaN(parsedTo.getTime()) ? now : parsedTo;
    }
  } else if (range === "today") {
    start.setHours(0, 0, 0, 0);
  } else if (range === "7d") {
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (range === "90d") {
    start.setDate(now.getDate() - 89);
    start.setHours(0, 0, 0, 0);
  } else {
    // 30d default
    start.setDate(now.getDate() - 29);
    start.setHours(0, 0, 0, 0);
  }

  const spanMs = Math.max(86_400_000, end.getTime() - start.getTime());
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - spanMs);

  return { start, end, prevStart, prevEnd };
}

function pctDelta(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 100);
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "30d";
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const { start, end, prevStart, prevEnd } = resolveDateRange(range, fromParam, toParam);

  const [
    viewsInRange,
    prevViewsCount,
    prevVisitorRows,
    enquiriesCurrent,
    enquiriesPrev,
    subscribersCurrent,
    subscribersPrev,
    totalContactEnquiries,
    pendingContactEnquiries,
    pendingDemoRequests,
    totalSubscribersActive,
    totalBlogPosts,
    publishedEventsCount,
    activeServicesCount,
    contactsInRange,
    subscribersInRange,
  ] = await Promise.all([
    prisma.pageView.findMany({
      where: { createdAt: { gte: start, lte: end } },
      select: { path: true, referrer: true, sessionHash: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.pageView.count({ where: { createdAt: { gte: prevStart, lte: prevEnd } } }),
    prisma.pageView.findMany({
      where: { createdAt: { gte: prevStart, lte: prevEnd } },
      distinct: ["sessionHash"],
      select: { sessionHash: true },
    }),
    prisma.contactMessage.count({ where: { createdAt: { gte: start, lte: end } } }),
    prisma.contactMessage.count({ where: { createdAt: { gte: prevStart, lte: prevEnd } } }),
    prisma.newsletterSubscriber.count({
      where: { subscribedAt: { gte: start, lte: end } },
    }),
    prisma.newsletterSubscriber.count({
      where: { subscribedAt: { gte: prevStart, lte: prevEnd } },
    }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.demoRequest.count({ where: { status: "NEW" } }),
    prisma.newsletterSubscriber.count({ where: { status: "ACTIVE" } }),
    prisma.blogPost.count({ where: { deletedAt: null } }),
    prisma.event.count({
      where: {
        deletedAt: null,
        status: { in: ["PUBLISHED", "REGISTRATION_OPEN", "LIVE"] },
      },
    }),
    prisma.pricingPlan.count({ where: { isActive: true } }),
    prisma.contactMessage.findMany({
      where: { createdAt: { gte: start, lte: end } },
      select: { createdAt: true },
    }),
    prisma.newsletterSubscriber.findMany({
      where: { subscribedAt: { gte: start, lte: end } },
      select: { subscribedAt: true },
    }),
  ]);

  const visitorHashes = new Set<string>();
  const dayBuckets = new Map<
    string,
    { date: string; pageViews: number; visitors: Set<string>; enquiries: number; subscribers: number }
  >();
  const pageCounts = new Map<string, number>();
  const sourceCounts = new Map<string, number>();
  const monthBuckets = new Map<string, { month: string; pageViews: number; visitors: Set<string> }>();

  const ensureDay = (key: string) => {
    let entry = dayBuckets.get(key);
    if (!entry) {
      entry = { date: key, pageViews: 0, visitors: new Set<string>(), enquiries: 0, subscribers: 0 };
      dayBuckets.set(key, entry);
    }
    return entry;
  };

  for (const v of viewsInRange) {
    visitorHashes.add(v.sessionHash);
    const dayKey = v.createdAt.toISOString().slice(0, 10);
    const monthKey = v.createdAt.toISOString().slice(0, 7);

    const day = ensureDay(dayKey);
    day.pageViews += 1;
    day.visitors.add(v.sessionHash);

    const m = monthBuckets.get(monthKey) ?? {
      month: monthKey,
      pageViews: 0,
      visitors: new Set<string>(),
    };
    m.pageViews += 1;
    m.visitors.add(v.sessionHash);
    monthBuckets.set(monthKey, m);

    pageCounts.set(v.path, (pageCounts.get(v.path) ?? 0) + 1);
    sourceCounts.set(v.referrer, (sourceCounts.get(v.referrer) ?? 0) + 1);
  }

  for (const c of contactsInRange) {
    ensureDay(c.createdAt.toISOString().slice(0, 10)).enquiries += 1;
  }
  for (const s of subscribersInRange) {
    ensureDay(s.subscribedAt.toISOString().slice(0, 10)).subscribers += 1;
  }

  const dailySeries = Array.from(dayBuckets.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      date: d.date,
      pageViews: d.pageViews,
      visitors: d.visitors.size,
      enquiries: d.enquiries,
      subscribers: d.subscribers,
    }));

  const monthlySeries = Array.from(monthBuckets.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => ({
      month: m.month,
      pageViews: m.pageViews,
      visitors: m.visitors.size,
    }));

  const popularPages = Array.from(pageCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, views]) => ({ path, views }));

  const trafficSources = Array.from(sourceCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([source, count]) => ({ source, count }));

  return NextResponse.json({
    range,
    start: start.toISOString(),
    end: end.toISOString(),
    kpis: {
      totalVisitors: {
        value: visitorHashes.size,
        delta: pctDelta(visitorHashes.size, prevVisitorRows.length),
      },
      totalPageViews: {
        value: viewsInRange.length,
        delta: pctDelta(viewsInRange.length, prevViewsCount),
      },
      totalContactEnquiries: {
        value: totalContactEnquiries,
        delta: pctDelta(enquiriesCurrent, enquiriesPrev),
      },
      totalNewsletterSubscribers: {
        value: totalSubscribersActive,
        delta: pctDelta(subscribersCurrent, subscribersPrev),
      },
      totalBlogPosts: { value: totalBlogPosts, delta: null },
      publishedEvents: { value: publishedEventsCount, delta: null },
      activeServices: { value: activeServicesCount, delta: null },
      pendingEnquiries: {
        value: pendingContactEnquiries + pendingDemoRequests,
        delta: null,
      },
    },
    charts: {
      dailySeries,
      monthlySeries,
      popularPages,
      trafficSources,
    },
  });
}
