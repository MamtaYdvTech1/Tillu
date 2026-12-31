import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { demoRequestSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp, jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { verifyRecaptchaToken } from "@/lib/security/recaptcha";
import { auth } from "@/lib/auth";
import { isAdminRole, notifyAdmins, writeAuditLog } from "@/lib/auth/permissions";
import { sendDemoRequestNotification } from "@/lib/email";

export async function GET() {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const demoRequests = await prisma.demoRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ demoRequests });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`demo:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many demo requests. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = demoRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation error", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const recap = await verifyRecaptchaToken(parsed.data.recaptchaToken, ip);
  if (!recap.ok) {
    return jsonError(recap.error || "Please complete the reCAPTCHA verification.", 400);
  }

  const data = parsed.data;
  const created = await prisma.demoRequest.create({
    data: {
      name: sanitizePlainText(data.name),
      email: data.email,
      company: sanitizePlainText(data.company || ""),
      phone: sanitizePlainText(data.phone || ""),
      eventType: data.eventType,
      expectedSize: sanitizePlainText(data.expectedSize || ""),
      preferredDate: sanitizePlainText(data.preferredDate || ""),
      message: sanitizePlainText(data.message || ""),
      status: "NEW",
    },
  });

  const emailStatus = await sendDemoRequestNotification({
    requesterName: created.name,
    requesterEmail: created.email,
    company: created.company || undefined,
    eventType: created.eventType,
  });

  await writeAuditLog({
    action: "DEMO_REQUEST_CREATED",
    entityType: "DemoRequest",
    entityId: created.id,
    details: { eventType: created.eventType, emailNotified: emailStatus.sent },
    ipAddress: ip,
  });

  await notifyAdmins({
    type: "SYSTEM",
    title: "New Demo Request",
    body: `${created.name} requested a ${created.eventType} walkthrough.`,
    linkUrl: "/dashboard/demo-requests",
  });

  return NextResponse.json(
    {
      demoRequest: created,
      emailNotification: emailStatus,
    },
    { status: 201 }
  );
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  let body: { id?: string; status?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.id || !body.status || !["NEW", "CONTACTED", "SCHEDULED", "CLOSED"].includes(body.status)) {
    return jsonError("Valid id and status are required", 400);
  }

  const updated = await prisma.demoRequest.update({
    where: { id: body.id },
    data: { status: body.status },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "DEMO_REQUEST_UPDATED",
    entityType: "DemoRequest",
    entityId: updated.id,
    details: { status: updated.status },
  });

  return NextResponse.json({ demoRequest: updated });
}
