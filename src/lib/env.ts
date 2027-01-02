import { z } from "zod";

/**
 * Server-side environment validation schema aligned with Tillu's actual
 * Auth.js v5, PostgreSQL/Prisma, Stripe, LiveKit, Resend/SMTP, S3, and reCAPTCHA integrations.
 * Never import this module in client components.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  TEST_DATABASE_URL: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  AUTH_URL: z.string().url().optional(),
  AUTH_TRUST_HOST: z.string().optional(),
  AUTH_SECRET: z.string().optional(),
  NEXT_PUBLIC_SOCKET_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_PUBLISHABLE_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  LIVEKIT_API_KEY: z.string().optional(),
  LIVEKIT_API_SECRET: z.string().optional(),
  NEXT_PUBLIC_LIVEKIT_URL: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PUBLIC_BASE_URL: z.string().optional(),
  NEXT_PUBLIC_RECAPTCHA_SITE_KEY: z.string().optional(),
  RECAPTCHA_SECRET_KEY: z.string().optional(),
});

export interface EnvValidationReport {
  valid: boolean;
  environment: string;
  errors: string[];
  warnings: string[];
  integrations: {
    database: boolean;
    authSecret: boolean;
    email: boolean;
    stripe: boolean;
    stripeWebhook: boolean;
    livekit: boolean;
    s3: boolean;
    recaptcha: boolean;
  };
}

/**
 * Validates server environment variables without ever returning or logging secret values.
 */
export function validateServerEnv(env: NodeJS.ProcessEnv = process.env): EnvValidationReport {
  const parsed = serverEnvSchema.safeParse(env);
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`${issue.path.join(".") || "env"}: ${issue.message}`);
    }
  }

  const isProd = env.NODE_ENV === "production";
  const authSecretPresent = Boolean(env.AUTH_SECRET?.trim());
  const databasePresent = Boolean(env.DATABASE_URL?.trim());
  const emailConfigured = Boolean(
    env.RESEND_API_KEY?.trim() ||
      (env.SMTP_HOST?.trim() && env.SMTP_USER?.trim() && env.SMTP_PASS?.trim())
  );
  const stripeConfigured = Boolean(env.STRIPE_SECRET_KEY?.trim()?.startsWith("sk_"));
  const stripeWebhookConfigured = Boolean(stripeConfigured && env.STRIPE_WEBHOOK_SECRET?.trim());
  const livekitConfigured = Boolean(
    env.LIVEKIT_API_KEY?.trim() &&
      env.LIVEKIT_API_SECRET?.trim() &&
      env.NEXT_PUBLIC_LIVEKIT_URL?.trim()
  );
  const s3Configured = Boolean(
    env.S3_BUCKET?.trim() &&
      env.S3_REGION?.trim() &&
      env.S3_ACCESS_KEY_ID?.trim() &&
      env.S3_SECRET_ACCESS_KEY?.trim()
  );
  const recaptchaConfigured = Boolean(
    env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() && env.RECAPTCHA_SECRET_KEY?.trim()
  );

  if (isProd && !authSecretPresent) {
    errors.push("AUTH_SECRET: Required in production (generate with `openssl rand -base64 32`).");
  } else if (authSecretPresent && (env.AUTH_SECRET?.trim().length ?? 0) < 32) {
    warnings.push("AUTH_SECRET: Recommended minimum length is 32 characters.");
  }

  if (isProd && env.NEXT_PUBLIC_APP_URL?.includes("localhost")) {
    warnings.push("NEXT_PUBLIC_APP_URL: Points to localhost in production mode.");
  }

  if (!emailConfigured) {
    warnings.push("Email delivery unconfigured (set RESEND_API_KEY or SMTP_* variables).");
  }
  if (!stripeConfigured) {
    warnings.push("Stripe billing unconfigured (set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET).");
  }
  if (!livekitConfigured) {
    warnings.push("LiveKit streaming unconfigured (set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, NEXT_PUBLIC_LIVEKIT_URL).");
  }
  if (!s3Configured) {
    warnings.push("S3 object storage unconfigured (set S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY).");
  }

  return {
    valid: errors.length === 0,
    environment: env.NODE_ENV || "development",
    errors,
    warnings,
    integrations: {
      database: databasePresent,
      authSecret: authSecretPresent,
      email: emailConfigured,
      stripe: stripeConfigured,
      stripeWebhook: stripeWebhookConfigured,
      livekit: livekitConfigured,
      s3: s3Configured,
      recaptcha: recaptchaConfigured,
    },
  };
}

/**
 * Throws at runtime if critical production environment variables are missing.
 */
export function assertProductionEnv(): void {
  if (process.env.NODE_ENV !== "production") return;
  const report = validateServerEnv();
  if (!report.valid) {
    throw new Error(`Invalid production environment configuration:\n- ${report.errors.join("\n- ")}`);
  }
}
