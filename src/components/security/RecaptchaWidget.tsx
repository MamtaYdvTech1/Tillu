"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
    __tilluRecaptchaV3Promise?: Promise<void>;
  }
}

export function loadRecaptchaV3Script(siteKey: string): Promise<void> {
  if (typeof window === "undefined" || !siteKey) return Promise.resolve();
  if (window.grecaptcha?.execute) return Promise.resolve();
  if (window.__tilluRecaptchaV3Promise) return window.__tilluRecaptchaV3Promise;

  window.__tilluRecaptchaV3Promise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="google.com/recaptcha/api.js"]'
    );
    if (existing) {
      if (window.grecaptcha?.execute) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("reCAPTCHA load failed")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("reCAPTCHA script blocked"));
    document.head.appendChild(script);
  });

  return window.__tilluRecaptchaV3Promise;
}

/**
 * Generates a fresh Google reCAPTCHA v3 token for a form action when
 * NEXT_PUBLIC_RECAPTCHA_SITE_KEY is configured. Returns "" when unconfigured.
 */
export async function executeRecaptcha(action: string): Promise<string> {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";
  if (!siteKey) return "";

  await loadRecaptchaV3Script(siteKey);
  if (!window.grecaptcha?.ready) {
    throw new Error("reCAPTCHA failed to initialize. Please disable blockers and try again.");
  }

  return await new Promise<string>((resolve, reject) => {
    window.grecaptcha!.ready(() => {
      window
        .grecaptcha!.execute(siteKey, { action })
        .then(resolve)
        .catch(() =>
          reject(new Error("reCAPTCHA verification failed for this domain. Please try again."))
        );
    });
  });
}

/**
 * Preloads Google reCAPTCHA v3 and renders a discreet, theme-adaptive
 * protection badge matching Google reCAPTCHA v3 branding guidelines.
 */
export function RecaptchaWidget({
  className = "",
  compact = false,
}: {
  onTokenChange?: (token: string | null) => void;
  resetSignal?: number;
  compact?: boolean;
  className?: string;
}) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!siteKey) return;
    let active = true;
    loadRecaptchaV3Script(siteKey).catch(() => {
      if (active) setLoadError(true);
    });
    return () => {
      active = false;
    };
  }, [siteKey]);

  if (!siteKey) return null;

  return (
    <div
      data-testid="recaptcha-widget"
      className={`inline-flex items-center gap-1.5 text-[11px] opacity-85 ${
        compact ? "justify-center" : ""
      } ${className}`}
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D8B978]" aria-hidden="true" />
      <span>
        Protected by reCAPTCHA ·{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-[#D8B978]"
        >
          Privacy
        </a>{" "}
        &amp;{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-[#D8B978]"
        >
          Terms
        </a>
      </span>
      {loadError && (
        <span className="text-amber-400"> (script blocked)</span>
      )}
    </div>
  );
}
