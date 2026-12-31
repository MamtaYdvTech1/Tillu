"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle } from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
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
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: json.error || "Unable to reset password." });
      } else {
        setStatus({ type: "success", message: json.message });
      }
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#EDE7F6] bg-white p-8 shadow-sm">
      <h1 className="font-heading text-2xl font-bold text-[#20043E]">
        Choose New Password
      </h1>
      <p className="mt-1.5 text-sm text-[#5B5866]">
        Enter a strong password (8+ characters, uppercase, lowercase, and a number).
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="reset-pw" className="block text-sm font-medium text-[#20043E] mb-1.5">
            New Password
          </label>
          <input
            id="reset-pw"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] px-4 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[46px] rounded-full bg-[#351064] px-6 py-3 text-sm font-semibold text-white hover:bg-[#20043E] cursor-pointer"
        >
          {loading ? "Updating..." : "Update Password"}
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

      <p className="mt-6 text-center text-sm text-[#5B5866]">
        <Link href="/login" className="font-semibold text-[#351064] hover:underline">
          Return to Sign In
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#5B5866]">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
