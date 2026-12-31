import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { newsletterSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp, jsonError } from "@/lib/security/rate-limit";
import { verifyRecaptchaToken } from "@/lib/security/recaptcha";
import { auth } from "@/lib/auth";
import { csvCell, isAdminRole, notifyAdmins, writeAuditLog } from "@/lib/auth/permissions";
import { sendNewsletterConfirmationEmail } from "@/lib/email";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const status = searchParams.get("status")?.trim().toUpperCase() || "";
  const format = searchParams.get("format") || "json";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "15", 10) || 15));

  const where = {
    ...(status && ["ACTIVE", "UNSUBSCRIBED"].includes(status) ? { status } : {}),
    ...(q ? { email: { contains: q, mode: "insensitive" as const } } : {}),
  };

  if (format === "csv") {
    const all = await prisma.newsletterSubscriber.findMany({
      where,
      orderBy: { subscribedAt: "desc" },
      take: 2000,
    });
    const rows = [
      ["Email", "Status", "Subscribed At", "Unsubscribed At"],
      ...all.map((s) => [
        s.email,
        s.status,
        s.subscribedAt.toISOString(),
        s.unsubscribedAt ? s.unsubscribedAt.toISOString() : "",
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tillu-newsletter-subscribers.csv"',
      },
    });
  }

  const [subscribers, total, activeCount, unsubscribedCount] = await Promise.all([
    prisma.newsletterSubscriber.findMany({
      where,
      orderBy: { subscribedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.newsletterSubscriber.count({ where }),
    prisma.newsletterSubscriber.count({ where: { status: "ACTIVE" } }),
    prisma.newsletterSubscriber.count({ where: { status: "UNSUBSCRIBED" } }),
  ]);

  return NextResponse.json({
    subscribers,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    stats: { activeCount, unsubscribedCount },
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`newsletter:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many requests. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid email" },
      { status: 400 }
    );
  }

  const recap = await verifyRecaptchaToken(parsed.data.recaptchaToken, ip);
  if (!recap.ok) {
    return jsonError(recap.error || "Please complete the reCAPTCHA verification.", 400);
  }

  const { email } = parsed.data;
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });

  if (existing && existing.status === "ACTIVE") {
    return NextResponse.json({
      alreadySubscribed: true,
      subscriber: { id: existing.id, email: existing.email, status: existing.status },
    });
  }

  const token = existing?.unsubscribeToken || crypto.randomUUID();

  const subscriber = existing
    ? await prisma.newsletterSubscriber.update({
        where: { email },
        data: {
          status: "ACTIVE",
          unsubscribedAt: null,
          subscribedAt: new Date(),
        },
      })
    : await prisma.newsletterSubscriber.create({
        data: {
          email,
          status: "ACTIVE",
          unsubscribeToken: token,
        },
      });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const unsubscribeUrl = `${baseUrl}/newsletter/unsubscribe?token=${encodeURIComponent(
    subscriber.unsubscribeToken
  )}`;
  const emailRes = await sendNewsletterConfirmationEmail(email, unsubscribeUrl);

  await notifyAdmins({
    type: "SYSTEM",
    title: "New Newsletter Subscriber",
    body: `${subscriber.email} subscribed to The Tillu Newsletter.`,
    linkUrl: "/dashboard/newsletter",
  });

  return NextResponse.json(
    {
      alreadySubscribed: false,
      subscriber: {
        id: subscriber.id,
        email: subscriber.email,
        status: subscriber.status,
      },
      emailConfigured: emailRes.configured,
      emailSent: emailRes.sent,
    },
    { status: 201 }
  );
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  let body: { id?: string; status?: "ACTIVE" | "UNSUBSCRIBED" };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.id || (body.status !== "ACTIVE" && body.status !== "UNSUBSCRIBED")) {
    return jsonError("Valid subscriber id and status required", 400);
  }

  const updated = await prisma.newsletterSubscriber.update({
    where: { id: body.id },
    data: {
      status: body.status,
      unsubscribedAt: body.status === "UNSUBSCRIBED" ? new Date() : null,
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "NEWSLETTER_SUBSCRIBER_UPDATED",
    entityType: "NewsletterSubscriber",
    entityId: updated.id,
    details: { email: updated.email, status: updated.status },
  });

  return NextResponse.json({ subscriber: updated });
}
