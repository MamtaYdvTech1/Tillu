"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/layout/ThemeProvider";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        container: HTMLElement,
        params: {
          sitekey: string;
          theme?: "light" | "dark";
          size?: "normal" | "compact";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => number;
      reset: (widgetId?: number) => void;
    };
    __tilluRecaptchaPromise?: Promise<void>;
  }
}

function loadRecaptchaScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.grecaptcha?.render) return Promise.resolve();
  if (window.__tilluRecaptchaPromise) return window.__tilluRecaptchaPromise;

  window.__tilluRecaptchaPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="google.com/recaptcha/api.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("reCAPTCHA load failed")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("reCAPTCHA script blocked"));
    document.head.appendChild(script);
  });

  return window.__tilluRecaptchaPromise;
}

export function RecaptchaWidget({
  onTokenChange,
  resetSignal = 0,
  compact = false,
  className = "",
}: {
  onTokenChange: (token: string | null) => void;
  resetSignal?: number;
  compact?: boolean;
  className?: string;
}) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";
  const { theme } = useTheme();
  const widgetTheme: "light" | "dark" = theme === "dark" ? "dark" : "light";
  const hostRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const onTokenRef = useRef(onTokenChange);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    onTokenRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!siteKey) return;
    let active = true;
    const host = hostRef.current;
    if (!host) return;

    loadRecaptchaScript()
      .then(() => {
        if (!active || !hostRef.current || !window.grecaptcha?.ready) return;
        window.grecaptcha.ready(() => {
          if (!active || !hostRef.current || !window.grecaptcha?.render) return;
          hostRef.current.innerHTML = "";
          widgetIdRef.current = null;
          try {
            widgetIdRef.current = window.grecaptcha.render(hostRef.current, {
              sitekey: siteKey,
              theme: widgetTheme,
              size: compact ? "compact" : "normal",
              callback: (token: string) => onTokenRef.current(token),
              "expired-callback": () => onTokenRef.current(null),
              "error-callback": () => onTokenRef.current(null),
            });
          } catch {
            // Re-render guard if already mounted in StrictMode
          }
        });
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
      onTokenRef.current(null);
      if (host) host.innerHTML = "";
      widgetIdRef.current = null;
    };
  }, [siteKey, widgetTheme, compact]);

  useEffect(() => {
    if (!siteKey || resetSignal === 0) return;
    onTokenRef.current(null);
    if (widgetIdRef.current !== null && window.grecaptcha?.reset) {
      try {
        window.grecaptcha.reset(widgetIdRef.current);
      } catch {
        // ignore reset error if unmounted
      }
    }
  }, [resetSignal, siteKey]);

  if (!siteKey) return null;

  return (
    <div data-testid="recaptcha-widget" className={`inline-block max-w-full ${className}`}>
      <div ref={hostRef} className="min-h-[78px]" />
      {loadError && (
        <p className="mt-1 text-xs text-amber-300">
          reCAPTCHA failed to load. Disable any script blocker and reload.
        </p>
      )}
    </div>
  );
}
