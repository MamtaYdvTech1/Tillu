"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { signUpSchema } from "@/lib/validations/schemas";
import { z } from "zod";

type SignUpInput = z.input<typeof signUpSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { role: "ATTENDEE" },
  });

  async function onSubmit(data: SignUpInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || "Unable to create account.");
        return;
      }
      router.push(
        `/verify-otp?email=${encodeURIComponent(data.email)}&configured=${
          json.emailVerification?.configured ? "1" : "0"
        }`
      );
    } catch {
      setServerError("Network error creating account.");
    }
  }

  return (
    <div className="w-full max-w-lg rounded-3xl border border-[#EDE7F6] bg-white p-8 shadow-sm">
      <h1 className="font-heading text-2xl font-bold text-[#20043E]">
        Create Your Tillu Account
      </h1>
      <p className="mt-1.5 text-sm text-[#5B5866]">
        Join events, manage your exhibitor booth, or organize hybrid conferences.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-[#20043E] mb-1.5">
              Full Name <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              required
              aria-invalid={errors.name ? "true" : "false"}
              className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] px-4 py-2.5 text-sm"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-[#20043E] mb-1.5">
              Email <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              required
              aria-invalid={errors.email ? "true" : "false"}
              className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] px-4 py-2.5 text-sm"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-company" className="block text-sm font-medium text-[#20043E] mb-1.5">
              Company
            </label>
            <input
              id="reg-company"
              type="text"
              autoComplete="organization"
              className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] px-4 py-2.5 text-sm"
              {...register("company")}
            />
          </div>
          <div>
            <label htmlFor="reg-role" className="block text-sm font-medium text-[#20043E] mb-1.5">
              Account Type
            </label>
            <select
              id="reg-role"
              className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] bg-white px-4 py-2.5 text-sm"
              {...register("role")}
            >
              <option value="ATTENDEE">Attendee</option>
              <option value="EXHIBITOR">Exhibitor / Sponsor</option>
              <option value="EVENT_ORGANIZER">Event Organizer</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-sm font-medium text-[#20043E] mb-1.5">
            Password <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <p id="reg-pw-hint" className="mb-1.5 text-xs text-[#5B5866]">
            At least 8 characters including uppercase, lowercase, and a number.
          </p>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-describedby="reg-pw-hint"
              required
              aria-invalid={errors.password ? "true" : "false"}
              className="tillu-input w-full min-h-[44px] rounded-xl border border-[#D9D0E8] px-4 pr-11 py-2.5 text-sm"
              {...register("password")}
            />
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5B5866] hover:bg-[#F5ECFF] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        {serverError && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[46px] rounded-full bg-[#351064] px-6 py-3 text-sm font-semibold text-white hover:bg-[#20043E] disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#5B5866]">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[#351064] hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  );
}
