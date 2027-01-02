import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isSuperAdmin, writeAuditLog } from "@/lib/auth/permissions";
import { pricingUpdateSchema } from "@/lib/validations/schemas";
import { jsonError } from "@/lib/security/rate-limit";

export async function GET() {
  const plans = await prisma.pricingPlan.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ plans });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    return jsonError("Only Super Admins can modify pricing plans.", 403);
  }

  let body: { id?: string } & Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.id) return jsonError("Plan id required", 400);

  const parsed = pricingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid pricing values", 400);
  }

  const updated = await prisma.pricingPlan.update({
    where: { id: body.id },
    data: {
      priceAmount: parsed.data.priceAmount.toFixed(2),
      ...(parsed.data.description ? { description: parsed.data.description } : {}),
      ...(parsed.data.features ? { features: parsed.data.features } : {}),
      ...(parsed.data.stripePriceId !== undefined ? { stripePriceId: parsed.data.stripePriceId } : {}),
      ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "PRICING_PLAN_UPDATED",
    entityType: "PricingPlan",
    entityId: updated.id,
    details: { slug: updated.slug, priceAmount: updated.priceAmount.toString() },
  });

  return NextResponse.json({ plan: updated });
}
