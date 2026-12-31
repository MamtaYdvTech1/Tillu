import { NextRequest, NextResponse } from "next/server";
import { SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { jsonError } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return jsonError("Authentication required", 401);

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  const where =
    scope === "admin" && isAdminRole(session.user.role)
      ? undefined
      : { userId: session.user.id };

  const subscriptions = await prisma.subscription.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      plan: true,
      user: { select: { id: true, name: true, email: true } },
      invoices: true,
      payments: true,
    },
  });

  return NextResponse.json({ subscriptions });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return jsonError("Authentication required", 401);

  let body: { subscriptionId?: string; action?: "CANCEL" };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.subscriptionId || body.action !== "CANCEL") {
    return jsonError("subscriptionId and CANCEL action required", 400);
  }

  const sub = await prisma.subscription.findUnique({ where: { id: body.subscriptionId } });
  if (!sub) return jsonError("Subscription not found", 404);

  if (sub.userId !== session.user.id && !isAdminRole(session.user.role)) {
    return jsonError("Forbidden", 403);
  }

  const updated = await prisma.subscription.update({
    where: { id: sub.id },
    data: {
      status: SubscriptionStatus.CANCELLED,
      cancelledAt: new Date(),
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "SUBSCRIPTION_CANCELLED",
    entityType: "Subscription",
    entityId: sub.id,
  });

  return NextResponse.json({ subscription: updated });
}
