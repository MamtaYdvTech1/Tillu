import { NextRequest, NextResponse } from "next/server";
import { PaymentStatus, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getStripeClient } from "@/lib/payments/stripe";
import { writeAuditLog } from "@/lib/auth/permissions";

export async function POST(request: NextRequest) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const rawBody = await request.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid webhook signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const cs = event.data.object;
    const subscriptionId = cs.metadata?.subscriptionId;
    const userId = cs.metadata?.userId;
    const amountTotal = (cs.amount_total || 0) / 100;

    if (subscriptionId && userId) {
      await prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: subscriptionId },
          data: {
            status: SubscriptionStatus.ACTIVE,
            stripeCustomerId: typeof cs.customer === "string" ? cs.customer : null,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        });

        const payment = await tx.payment.upsert({
          where: { providerTransactionId: cs.id },
          update: { status: PaymentStatus.SUCCEEDED },
          create: {
            userId,
            subscriptionId,
            amount: amountTotal.toFixed(2),
            currency: (cs.currency || "gbp").toUpperCase(),
            status: PaymentStatus.SUCCEEDED,
            provider: "stripe",
            providerTransactionId: cs.id,
          },
        });

        await tx.invoice.create({
          data: {
            invoiceNumber: `INV-${Date.now()}`,
            subscriptionId,
            paymentId: payment.id,
            amount: amountTotal.toFixed(2),
            currency: (cs.currency || "gbp").toUpperCase(),
            status: "PAID",
            paidAt: new Date(),
          },
        });
      });

      await writeAuditLog({
        userId,
        action: "SUBSCRIPTION_PAYMENT_VERIFIED",
        entityType: "Subscription",
        entityId: subscriptionId,
        details: { stripeSessionId: cs.id, amountTotal },
      });
    }
  }

  return NextResponse.json({ received: true });
}
