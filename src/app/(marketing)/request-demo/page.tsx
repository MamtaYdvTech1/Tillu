"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { demoRequestSchema } from "@/lib/validations/schemas";
import { z } from "zod";
import { AnimatedHeading } from "@/components/ui/ScrollReveal";
import { RecaptchaWidget } from "@/components/security/RecaptchaWidget";

type DemoRequestInput = z.input<typeof demoRequestSchema>;

export default function RequestDemoPage() {
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [recaptchaReset, setRecaptchaReset] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DemoRequestInput>({
    resolver: zodResolver(demoRequestSchema),
    defaultValues: { eventType: "Hybrid" },
  });

  async function onSubmit(data: DemoRequestInput) {
    setStatus(null);
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !recaptchaToken) {
      setStatus({
        type: "error",
        message: "Please complete the reCAPTCHA verification.",
      });
      return;
    }

    try {
      const res = await fetch("/api/demo-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, recaptchaToken: recaptchaToken || "" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: json.error || "Unable to submit demo request.",
        });
        setRecaptchaReset((n) => n + 1);
        return;
      }
      setStatus({
        type: "success",
        message: json.emailNotification?.sent
          ? "Demo request booked! Confirmation sent and saved in our team queue."
          : "Demo request saved in PostgreSQL! Our solutions team will follow up shortly.",
      });
      reset({ eventType: "Hybrid" });
      setRecaptchaReset((n) => n + 1);
    } catch {
      setStatus({
        type: "error",
        message: "Network error submitting demo request.",
      });
    }
  }

  return (
    <div className="overflow-x-clip">
      <section className="relative isolate overflow-hidden py-12 md:py-16 border-b border-[#C9A7FF]/20">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs tone="dark" items={[{ label: "Request Demo" }]} />
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B36A]/45 bg-[#2A0557]/85 px-3.5 py-1 text-xs font-semibold text-[#F3D58A]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFC400]" aria-hidden="true" />
              Personalized Platform Walkthrough
            </span>
            <AnimatedHeading
              as="h1"
              className="mt-3 font-heading text-3xl sm:text-4xl font-bold text-[#FFC400]"
            >
              Request a Live Tillu Demo
            </AnimatedHeading>
            <p className="mt-3 text-base text-[#EAD5FF]">
              See how Tillu powers hybrid conferences, 3D virtual trade shows, QR ticketing, and live engagement tailored to your event goals.
            </p>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden py-14 md:py-16">
        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="tillu-card-cosmic rounded-3xl p-6 sm:p-10">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="demo-name" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
                    Full Name <span aria-hidden="true" className="text-[#FFC400]">*</span>
                  </label>
                  <input
                    id="demo-name"
                    type="text"
                    autoComplete="name"
                    required
                    aria-invalid={errors.name ? "true" : "false"}
                    className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-300">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="demo-email" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
                    Work Email <span aria-hidden="true" className="text-[#FFC400]">*</span>
                  </label>
                  <input
                    id="demo-email"
                    type="email"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    required
                    aria-invalid={errors.email ? "true" : "false"}
                    className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-300">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="demo-company" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
                    Company / Organization
                  </label>
                  <input
                    id="demo-company"
                    type="text"
                    autoComplete="organization"
                    className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
                    {...register("company")}
                  />
                </div>
                <div>
                  <label htmlFor="demo-phone" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="demo-phone"
                    type="tel"
                    autoComplete="tel"
                    className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
                    {...register("phone")}
                  />
                </div>
              </div>

              <fieldset>
                <legend className="block text-sm font-medium text-[#EFE7FF] mb-2">
                  Primary Event Format
                </legend>
                <div className="grid grid-cols-3 gap-3">
                  {(["Hybrid", "Virtual", "In-Person"] as const).map((type) => (
                    <label
                      key={type}
                      className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C9A7FF]/35 bg-[#1B0338]/85 px-3 py-2 text-sm font-medium text-[#EFE7FF] transition-colors hover:border-[#FFC400]/65 has-[:checked]:border-[#FFC400] has-[:checked]:bg-[#351064] has-[:checked]:text-[#FFC400] has-[:checked]:font-bold"
                    >
                      <input
                        type="radio"
                        value={type}
                        className="accent-[#FFC400]"
                        {...register("eventType")}
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="demo-size" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
                    Expected Attendees
                  </label>
                  <select
                    id="demo-size"
                    className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
                    {...register("expectedSize")}
                  >
                    <option value="">Select attendee range</option>
                    <option value="Under 250">Under 250</option>
                    <option value="250 - 1,000">250 - 1,000</option>
                    <option value="1,000 - 5,000">1,000 - 5,000</option>
                    <option value="5,000+">5,000+</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="demo-date" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
                    Target Event Date / Timeframe
                  </label>
                  <input
                    id="demo-date"
                    type="text"
                    placeholder="e.g., Q3 2026"
                    className="tillu-input tillu-input-cosmic w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm"
                    {...register("preferredDate")}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="demo-message" className="block text-sm font-medium text-[#EFE7FF] mb-1.5">
                  Tell us about your event goals
                </label>
                <textarea
                  id="demo-message"
                  rows={4}
                  placeholder="Exhibitor booths, live sessions, ticketing, matchmaking..."
                  className="tillu-input tillu-input-cosmic w-full rounded-xl px-4 py-2.5 text-sm"
                  {...register("message")}
                />
              </div>

              <RecaptchaWidget onTokenChange={setRecaptchaToken} resetSignal={recaptchaReset} />

              <button
                type="submit"
                disabled={isSubmitting}
                className="tillu-shimmer-btn w-full min-h-[48px] rounded-full bg-[#FFC400] px-8 py-3 text-sm font-bold text-[#1A0338] shadow-[0_10px_28px_rgba(255,196,0,0.32)] transition-all hover:bg-[#ffe066] hover:shadow-[0_14px_34px_rgba(255,196,0,0.48)] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? "Submitting Request..." : "Request My Demo"}
              </button>

              <div role="status" aria-live="polite" className="min-h-[24px]">
                {status && (
                  <p
                    className={`flex items-center gap-2 text-sm font-medium ${
                      status.type === "success" ? "text-emerald-300" : "text-red-300"
                    }`}
                  >
                    {status.type === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    {status.message}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
