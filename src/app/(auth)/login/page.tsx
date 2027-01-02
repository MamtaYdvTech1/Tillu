"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { Eye, EyeOff, AlertCircle, Lock, Mail, ShieldCheck, ArrowRight } from "lucide-react";

function getSafeCallbackUrl(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.startsWith("/login") || raw.startsWith("/admin/login")) return null;
  return raw;
}

function getDefaultRouteForRole(role?: string | null): string {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
    case "EVENT_ORGANIZER":
      return "/dashboard";
    case "EXHIBITOR":
      return "/exhibitor";
    case "ATTENDEE":
      return "/my-events";
    default:
      return "/events";
  }
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitCallback = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please check your credentials.");
        return;
      }

      // Resolve destination from the server-verified session role (never trust client input)
      const session = await getSession();
      const target = explicitCallback || getDefaultRouteForRole(session?.user?.role);

      router.push(target);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="relative w-full max-w-[440px] rounded-[26px] p-[1.5px] shadow-[0_32px_90px_-24px_rgba(5,6,18,0.92),0_0_40px_-12px_rgba(124,58,237,0.35)]"
      style={{
        background:
          "linear-gradient(145deg, rgba(216,185,120,0.78) 0%, rgba(187,166,239,0.48) 38%, rgba(84,35,138,0.65) 70%, rgba(240,220,169,0.58) 100%)",
      }}
    >
      <div
        className="relative overflow-hidden rounded-[24.5px] px-7 py-8 sm:px-9 sm:py-10 backdrop-blur-xl"
        style={{
          background:
            "radial-gradient(120% 85% at 50% 0%, rgba(84,35,138,0.34) 0%, rgba(16,16,45,0.96) 44%, rgba(8,9,31,0.99) 100%)",
          boxShadow: "inset 0 1px 0 rgba(247,244,252,0.14), inset 0 -1px 0 rgba(5,6,18,0.55)",
        }}
      >
        {/* Top subtle champagne gold hairline accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(240,220,169,0.9) 50%, transparent 100%)",
          }}
        />

        {/* Enterprise Badge */}
        <div className="mb-5 flex items-center justify-between">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]"
            style={{
              borderColor: "rgba(216,185,120,0.42)",
              backgroundColor: "rgba(216,185,120,0.12)",
              color: "#F0DCA9",
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Enterprise Portal
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#BBA6EF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D8B978]" aria-hidden="true" />
            Encrypted
          </span>
        </div>

        <h1 className="font-heading text-[26px] font-bold tracking-[-0.02em] text-[#FFC400]">
          Sign In to Tillu
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#E0D2FF]">
          Access your events, virtual venue, exhibitor booth, or control center.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-[#EFE7FF]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#BBA6EF]"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                placeholder="name@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-[#BBA6EF]/30 bg-[#0B0924]/90 pl-10 pr-4 py-2.5 text-sm text-[#F7F4FC] placeholder:text-[#9E93BD] transition-all duration-150 hover:border-[#BBA6EF]/55 focus:border-[#D8B978] focus:outline-none focus:ring-2 focus:ring-[#D8B978]/25"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#EFE7FF]"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#FFC400] transition-colors hover:text-[#F0DCA9] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#BBA6EF]"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-[#BBA6EF]/30 bg-[#0B0924]/90 pl-10 pr-11 py-2.5 text-sm text-[#F7F4FC] placeholder:text-[#9E93BD] transition-all duration-150 hover:border-[#BBA6EF]/55 focus:border-[#D8B978] focus:outline-none focus:ring-2 focus:ring-[#D8B978]/25"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#DFD2FF] transition-colors hover:bg-[#32105E] hover:text-[#F0DCA9] cursor-pointer"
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
            className="group relative flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#F0DCA9]/55 px-6 py-3 text-sm font-bold text-[#1A0338] shadow-[0_12px_30px_-10px_rgba(255,196,0,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            style={{
              background:
                "linear-gradient(120deg, #AA874B 0%, #D8B978 45%, #FFC400 100%)",
            }}
          >
            <span>{loading ? "Signing In..." : "Sign In"}</span>
            {!loading && (
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            )}
          </button>
        </form>

        <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#BBA6EF]/20 pt-5 text-[11px] font-medium text-[#B8B6C8]">
          <Lock className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
          <span>Protected by server-side RBAC &amp; encrypted sessions</span>
        </div>
      </div>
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
