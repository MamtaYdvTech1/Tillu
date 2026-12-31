"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, AlertCircle } from "lucide-react";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleUnsubscribe(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { token } : { email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: json.error || "Unable to unsubscribe." });
      } else {
        setStatus({
          type: "success",
          message: `${json.email} has been unsubscribed from The Tillu Newsletter.`,
        });
      }
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tillu-card-cosmic mx-auto max-w-lg rounded-3xl p-8 text-center">
      <h1 className="font-heading text-2xl font-bold text-[#FFC400]">
        Newsletter Preferences
      </h1>
      <p className="mt-2 text-sm text-[#E4D7FF]">
        {token
          ? "Confirm below to unsubscribe from The Tillu Newsletter."
          : "Enter your subscribed email address to opt out of future newsletters."}
      </p>

      <form onSubmit={handleUnsubscribe} className="mt-6 space-y-4">
        {!token && (
          <div>
            <label htmlFor="unsub-email" className="visually-hidden">
              Email Address
            </label>
            <input
              id="unsub-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="tillu-shimmer-btn w-full min-h-[44px] rounded-full bg-[#FFC400] px-6 py-2.5 text-sm font-bold text-[#1A0338] hover:bg-[#ffe066] cursor-pointer"
        >
          {loading ? "Processing..." : "Confirm Unsubscribe"}
        </button>
      </form>

      {status && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-4 inline-flex items-center gap-1.5 text-sm font-medium ${
            status.type === "success" ? "text-emerald-300" : "text-red-300"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          )}
          {status.message}
        </p>
      )}

      <div className="mt-6">
        <Link href="/" className="text-xs font-semibold text-[#FFC400] hover:underline">
          Return to Tillu Home
        </Link>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <div className="relative isolate min-h-[60vh] overflow-hidden py-16 px-4">
      <div className="relative z-10">
        <Suspense fallback={<div className="text-center text-sm text-[#EAD5FF]">Loading...</div>}>
          <UnsubscribeContent />
        </Suspense>
      </div>
    </div>
  );
}
