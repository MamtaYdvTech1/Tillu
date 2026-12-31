"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/events";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please check your credentials.");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tillu-card-cosmic w-full max-w-md rounded-3xl p-8">
      <h1 className="font-heading text-2xl font-bold text-[#FFC400]">
        Sign In to Tillu
      </h1>
      <p className="mt-1.5 text-sm text-[#E0D2FF]">
        Access your events, virtual venue, exhibitor booth, or organizer dashboard.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-sm font-medium text-[#EFE7FF] mb-0">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#FFC400] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 pr-11 py-2.5 text-sm"
            />
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#DFD2FF] hover:bg-[#351064] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-400/35 bg-red-950/60 px-3.5 py-2.5 text-xs font-medium text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="tillu-shimmer-btn w-full min-h-[46px] rounded-full bg-[#FFC400] px-6 py-3 text-sm font-bold text-[#1A0338] hover:bg-[#ffe066] disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#DFD2FF]">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#FFC400] hover:underline">
          Create Account
        </Link>
      </p>

      {process.env.NODE_ENV !== "production" && (
        <div className="mt-6 rounded-2xl border border-[#C9A7FF]/25 bg-[#16022F]/85 p-4 text-xs text-[#E4D7FF]">
          <p className="font-bold text-[#FFC400]">Development Seed Accounts</p>
          <p className="mt-1">Password for seeded accounts: <code className="rounded bg-[#351064] px-1.5 py-0.5 font-semibold text-white">TilluDemo!2026</code></p>
          <ul className="mt-2 space-y-1">
            <li>Super Admin: <code>superadmin@tillu.co.uk</code></li>
            <li>Organizer: <code>organizer@tillu.co.uk</code></li>
            <li>Exhibitor: <code>exhibitor@tillu.co.uk</code></li>
            <li>Attendee: <code>attendee@tillu.co.uk</code></li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#E4D7FF]">Loading sign in...</div>}>
      <LoginForm />
    </Suspense>
  );
}
