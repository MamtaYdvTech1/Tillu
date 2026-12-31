import { NextRequest, NextResponse } from "next/server";
import { SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { getStripeClient, getStripeConfigReport } from "@/lib/payments/stripe";
import { jsonError } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Authentication required to subscribe.", 401);
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      {
        error:
          "Stripe payment gateway is not configured. Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in environment variables.",
        config: getStripeConfigReport(),
      },
      { status: 503 }
    );
  }

  let body: { planId?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (!body.planId) {
    return jsonError("planId is required", 400);
  }

  const plan = await prisma.pricingPlan.findUnique({ where: { id: body.planId } });
  if (!plan || !plan.isActive) {
    return jsonError("Pricing plan not found", 404);
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const unitAmountPence = Math.round(Number(plan.priceAmount) * 100);

  const subscription = await prisma.subscription.create({
    data: {
      userId: session.user.id,
      planId: plan.id,
      status: SubscriptionStatus.INCOMPLETE,
    },
  });

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: session.user.email || undefined,
    line_items: [
      plan.stripePriceId
        ? { price: plan.stripePriceId, quantity: 1 }
        : {
            price_data: {
              currency: plan.currency.toLowerCase(),
              unit_amount: unitAmountPence,
              product_data: {
                name: `Tillu ${plan.deploymentType === "HOSTED" ? "Hosted" : "Self-Managed"} - ${plan.name}`,
                description: plan.description,
              },
            },
            quantity: 1,
          },
    ],
    metadata: {
      subscriptionId: subscription.id,
      userId: session.user.id,
      planId: plan.id,
    },
    success_url: `${baseUrl}/pricing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/pricing?checkout=cancelled`,
  });

  return NextResponse.json({
    checkoutUrl: checkoutSession.url,
    sessionId: checkoutSession.id,
  });
}
