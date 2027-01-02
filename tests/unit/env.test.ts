import { describe, expect, it } from "vitest";
import { validateServerEnv } from "@/lib/env";

describe("Environment validation (src/lib/env.ts)", () => {
  it("reports missing AUTH_SECRET as error in production without leaking values", () => {
    const report = validateServerEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://user:pass@localhost:5432/tillu",
    } as NodeJS.ProcessEnv);

    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.includes("AUTH_SECRET"))).toBe(true);
    expect(JSON.stringify(report)).not.toContain("pass");
  });

  it("passes with required production variables and detects configured integrations", () => {
    const report = validateServerEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://user:pass@db.example.com:5432/tillu",
      AUTH_SECRET: "a".repeat(40),
      NEXT_PUBLIC_APP_URL: "https://tillu.example.com",
      RESEND_API_KEY: "re_test_key",
      STRIPE_SECRET_KEY: "sk_live_placeholder",
      STRIPE_WEBHOOK_SECRET: "whsec_placeholder",
      LIVEKIT_API_KEY: "lk_key",
      LIVEKIT_API_SECRET: "lk_secret",
      NEXT_PUBLIC_LIVEKIT_URL: "wss://live.example.com",
      S3_BUCKET: "tillu-assets",
      S3_REGION: "eu-west-2",
      S3_ACCESS_KEY_ID: "AKIAPLACEHOLDER",
      S3_SECRET_ACCESS_KEY: "secret_placeholder",
      NEXT_PUBLIC_RECAPTCHA_SITE_KEY: "site_key",
      RECAPTCHA_SECRET_KEY: "secret_key",
    } as NodeJS.ProcessEnv);

    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.integrations).toEqual({
      database: true,
      authSecret: true,
      email: true,
      stripe: true,
      stripeWebhook: true,
      livekit: true,
      s3: true,
      recaptcha: true,
    });
    expect(JSON.stringify(report)).not.toContain("secret_placeholder");
  });

  it("flags missing DATABASE_URL", () => {
    const report = validateServerEnv({
      NODE_ENV: "development",
    } as NodeJS.ProcessEnv);

    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.includes("DATABASE_URL"))).toBe(true);
  });
});
