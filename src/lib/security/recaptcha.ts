export interface RecaptchaVerifyResult {
  ok: boolean;
  configured: boolean;
  skipped?: boolean;
  score?: number;
  error?: string;
  errorCodes?: string[];
}

export function getRecaptchaStatus() {
  const siteKeyConfigured = Boolean(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim());
  const secretKeyConfigured = Boolean(process.env.RECAPTCHA_SECRET_KEY?.trim());
  return {
    configured: siteKeyConfigured && secretKeyConfigured,
    siteKeyConfigured,
    secretKeyConfigured,
  };
}

/**
 * Verifies a Google reCAPTCHA response token server-side when RECAPTCHA_SECRET_KEY
 * is configured. Fails closed on missing/invalid tokens or verification errors.
 */
export async function verifyRecaptchaToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<RecaptchaVerifyResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, configured: false, skipped: true };
  }

  const trimmedToken = token?.trim() || "";
  if (!trimmedToken) {
    return {
      ok: false,
      configured: true,
      error: "Please complete the reCAPTCHA verification.",
    };
  }

  try {
    const params = new URLSearchParams({
      secret,
      response: trimmedToken,
    });
    if (remoteIp && remoteIp !== "unknown") {
      params.set("remoteip", remoteIp);
    }

    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        ok: false,
        configured: true,
        error: "Unable to verify reCAPTCHA right now. Please try again.",
      };
    }

    const data = (await res.json()) as {
      success?: boolean;
      score?: number;
      "error-codes"?: string[];
    };

    if (!data.success) {
      return {
        ok: false,
        configured: true,
        error: "reCAPTCHA verification failed. Please complete the challenge and try again.",
        errorCodes: data["error-codes"],
      };
    }

    if (typeof data.score === "number" && data.score < 0.5) {
      return {
        ok: false,
        configured: true,
        score: data.score,
        error: "reCAPTCHA security check failed. Please try again.",
      };
    }

    return {
      ok: true,
      configured: true,
      score: data.score,
    };
  } catch {
    return {
      ok: false,
      configured: true,
      error: "Unable to verify reCAPTCHA at this time. Please try again.",
    };
  }
}
