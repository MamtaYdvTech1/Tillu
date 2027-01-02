import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getEmailProviderStatus } from "@/lib/email";
import { getStripeConfigReport } from "@/lib/payments/stripe";
import { getLiveKitStatus } from "@/lib/streaming/livekit";
import { getS3Status } from "@/lib/storage/s3";
import { getRecaptchaStatus } from "@/lib/security/recaptcha";

export async function GET() {
  let dbConnected = false;
  let dbLatencyMs: number | null = null;
  const started = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
    dbLatencyMs = Date.now() - started;
  } catch {
    dbConnected = false;
  }

  return NextResponse.json(
    {
      status: dbConnected ? "ok" : "degraded",
      database: dbConnected,
      dbLatencyMs,
      integrations: {
        email: {
          configured: getEmailProviderStatus().configured,
        },
        stripe: {
          configured: getStripeConfigReport().configured,
          webhookConfigured: getStripeConfigReport().webhookConfigured,
        },
        livekit: {
          configured: getLiveKitStatus().configured,
        },
        s3: {
          configured: getS3Status().configured,
        },
        recaptcha: {
          configured: getRecaptchaStatus().configured,
        },
      },
      timestamp: new Date().toISOString(),
    },
    { status: dbConnected ? 200 : 503 }
  );
}
