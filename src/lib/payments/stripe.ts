import Stripe from "stripe";

export function isStripeConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY?.trim() &&
      process.env.STRIPE_SECRET_KEY.startsWith("sk_")
  );
}

export function isStripeWebhookConfigured(): boolean {
  return Boolean(
    isStripeConfigured() && process.env.STRIPE_WEBHOOK_SECRET?.trim()
  );
}

export function getStripeClient(): Stripe | null {
  if (!isStripeConfigured()) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    typescript: true,
  });
}

export function getStripeConfigReport() {
  return {
    configured: isStripeConfigured(),
    webhookConfigured: isStripeWebhookConfigured(),
    publishableKeyPresent: Boolean(process.env.STRIPE_PUBLISHABLE_KEY?.trim()),
    requiredEnvVars: [
      "STRIPE_SECRET_KEY",
      "STRIPE_PUBLISHABLE_KEY",
      "STRIPE_WEBHOOK_SECRET",
    ],
  };
}
