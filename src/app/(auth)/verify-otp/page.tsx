"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

function VerifyOtpForm() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const emailConfigured = searchParams.get("configured") !== "0";

  const [email, setEmail] = useState(initialEmail);
  const [otpCode, setOtpCode] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otpCode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: json.error || "Verification failed." });
      } else {
        setStatus({ type: "success", message: json.message });
      }
    } catch {
      setStatus({ type: "error", message: "Network error during verification." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#EDE7F6] bg-white p-8 shadow-sm">
      <h1 className="font-heading text-2xl font-bold text-[#20043E]">
        Verify Your Email
      </h1>
      <p className="mt-1.5 text-sm text-[#5B5866]">
        Enter the 6-digit verification code sent to your email address.
      </p>

      {!emailConfigured && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          <span>
            Email delivery is not configured in environment variables (`RESEND_API_KEY` or `SMTP_*`).
            Your account was saved in PostgreSQL; you can sign in directly or configure an email provider for live OTP delivery.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="otp-email" className="block text-sm font-medium text-[#20043E] mb-1.5">
            Email Address
          </label>
          <input
            id="otp-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="otp-code" className="block text-sm font-medium text-[#20043E] mb-1.5">
            6-Digit OTP Code
          </label>
          <input
            id="otp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] px-4 py-2.5 text-center text-lg font-bold tracking-[0.4em]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[46px] rounded-full bg-[#351064] px-6 py-3 text-sm font-semibold text-white hover:bg-[#20043E] cursor-pointer"
        >
          {loading ? "Verifying..." : "Verify Code"}
        </button>
      </form>

      {status && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
            status.type === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      <div className="mt-6 text-center">
        <Link href="/login" className="text-sm font-semibold text-[#351064] hover:underline">
          Continue to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#5B5866]">Loading...</div>}>
      <VerifyOtpForm />
    </Suspense>
  );
}
