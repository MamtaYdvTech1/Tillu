import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { contactMessageSchema, contactUpdateSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp, jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { verifyRecaptchaToken } from "@/lib/security/recaptcha";
import { auth } from "@/lib/auth";
import { csvCell, isAdminRole, notifyAdmins, writeAuditLog } from "@/lib/auth/permissions";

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
    ...(status && ["NEW", "CONTACTED", "RESOLVED"].includes(status) ? { status } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { subject: { contains: q, mode: "insensitive" as const } },
            { message: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  if (format === "csv") {
    const all = await prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    const rows = [
      ["ID", "Name", "Email", "Subject", "Message", "Source", "Status", "Internal Notes", "Created At"],
      ...all.map((m) => [
        m.id,
        m.name,
        m.email,
        m.subject || "",
        m.message,
        m.source,
        m.status,
        m.internalNotes || "",
        m.createdAt.toISOString(),
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tillu-enquiries.csv"',
      },
    });
  }

  const [messages, total, counts] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  return NextResponse.json({
    messages,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    statusCounts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many messages sent. Please wait a minute.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const recap = await verifyRecaptchaToken(parsed.data.recaptchaToken, ip);
  if (!recap.ok) {
    return jsonError(recap.error || "Please complete the reCAPTCHA verification.", 400);
  }

  const created = await prisma.contactMessage.create({
    data: {
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email,
      subject: sanitizePlainText(parsed.data.subject || ""),
      message: sanitizePlainText(parsed.data.message),
      source: parsed.data.source,
    },
  });

  await notifyAdmins({
    type: "SYSTEM",
    title: "New Contact Enquiry",
    body: `${created.name} (${created.email}) submitted an enquiry via ${created.source}.`,
    linkUrl: "/dashboard/messages",
  });

  return NextResponse.json({ contactMessage: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = contactUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid update payload", 400);
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.status) data.status = parsed.data.status;
  if (typeof parsed.data.internalNotes === "string") {
    data.internalNotes = sanitizePlainText(parsed.data.internalNotes);
  }

  const updated = await prisma.contactMessage.update({
    where: { id: parsed.data.id },
    data,
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "CONTACT_ENQUIRY_UPDATED",
    entityType: "ContactMessage",
    entityId: updated.id,
    details: { status: updated.status },
  });

  return NextResponse.json({ contactMessage: updated });
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return jsonError("Enquiry id required", 400);

  await prisma.contactMessage.delete({ where: { id } });

  await writeAuditLog({
    userId: session.user.id,
    action: "CONTACT_ENQUIRY_DELETED",
    entityType: "ContactMessage",
    entityId: id,
  });

  return NextResponse.json({ deleted: true });
}
