import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyRecaptchaToken, getRecaptchaStatus } from "@/lib/security/recaptcha";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Google reCAPTCHA Server Verification", () => {
  it("reports unconfigured when env keys are missing and skips verification", async () => {
    vi.stubEnv("NEXT_PUBLIC_RECAPTCHA_SITE_KEY", "");
    vi.stubEnv("RECAPTCHA_SECRET_KEY", "");

    expect(getRecaptchaStatus().configured).toBe(false);
    const res = await verifyRecaptchaToken("", "127.0.0.1");
    expect(res.ok).toBe(true);
    expect(res.skipped).toBe(true);
  });

  it("rejects empty tokens when RECAPTCHA_SECRET_KEY is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_RECAPTCHA_SITE_KEY", "test-site-key");
    vi.stubEnv("RECAPTCHA_SECRET_KEY", "test-secret-key");

    expect(getRecaptchaStatus().configured).toBe(true);
    const res = await verifyRecaptchaToken("   ", "127.0.0.1");
    expect(res.ok).toBe(false);
    expect(res.error).toContain("complete the reCAPTCHA verification");
  });

  it("accepts verified Google siteverify responses and rejects failed/low-score responses", async () => {
    vi.stubEnv("RECAPTCHA_SECRET_KEY", "test-secret-key");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, score: 0.9 }),
      })
    );
    const valid = await verifyRecaptchaToken("valid-token", "127.0.0.1");
    expect(valid.ok).toBe(true);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, score: 0.2 }),
      })
    );
    const lowScore = await verifyRecaptchaToken("low-score-token");
    expect(lowScore.ok).toBe(false);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: false, "error-codes": ["invalid-input-response"] }),
      })
    );
    const invalid = await verifyRecaptchaToken("bad-token");
    expect(invalid.ok).toBe(false);
    expect(invalid.errorCodes).toContain("invalid-input-response");
  });
});
