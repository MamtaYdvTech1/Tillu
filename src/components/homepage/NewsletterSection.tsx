"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { newsletterSchema } from "@/lib/validations/schemas";
import { z } from "zod";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import { MagneticButton } from "@/components/motion/MotionPrimitives";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { SectionEyebrow } from "@/components/motion/Reveal";
import { RecaptchaWidget } from "@/components/security/RecaptchaWidget";

type NewsletterInput = z.input<typeof newsletterSchema>;

export function NewsletterSection() {
  const [feedback, setFeedback] = useState<{
    type: "success" | "info" | "error";
    message: string;
  } | null>(null);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [recaptchaReset, setRecaptchaReset] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
  });

  async function onSubmit(data: NewsletterInput) {
    setFeedback(null);
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !recaptchaToken) {
      setFeedback({
        type: "error",
        message: "Please complete the reCAPTCHA verification.",
      });
      return;
    }

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, recaptchaToken: recaptchaToken || "" }),
      });
      const json = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.error || "Unable to subscribe. Please check your email.",
        });
        setRecaptchaReset((n) => n + 1);
        return;
      }

      if (json.alreadySubscribed) {
        setFeedback({
          type: "info",
          message: "You are already subscribed to The Tillu Newsletter.",
        });
        setRecaptchaReset((n) => n + 1);
        return;
      }

      setFeedback({
        type: "success",
        message: json.emailSent
          ? "Subscribed! Check your inbox for our confirmation email."
          : "Subscribed! Your email is saved in our mailing list.",
      });
      reset();
      setRecaptchaReset((n) => n + 1);
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while subscribing. Please try again.",
      });
    }
  }

  return (
    <section className="tillu-bg-newsletter relative isolate w-full overflow-hidden py-12 sm:py-16">
      <div aria-hidden="true" className="tillu-section-divider pointer-events-none absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_92%_88%_at_50%_50%,black_48%,transparent_100%)]"
      />
      <AnimatedBackground variant="interactive" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-3">
          <SectionEyebrow index="06" label="NEWSLETTER" />
        </div>
        <AnimatedHeading
          as="h2"
          className="font-heading text-2xl sm:text-3xl md:text-[38px] font-bold tracking-tight text-[#F7F4FC]"
        >
          Subscribe To The Tillu Newsletter
        </AnimatedHeading>
        <p className="mt-3 text-sm sm:text-base font-medium text-[#B8B6C8]">
          Get event tips, case studies and more straight to your inbox!
        </p>

        <ScrollReveal direction="zoom" delay={0.1}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            aria-label="Subscribe to The Tillu Newsletter"
            className="mx-auto mt-8 flex max-w-md flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center sm:gap-2"
            noValidate
          >
            <label htmlFor="newsletter-email" className="visually-hidden">
              Email Address
            </label>
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              placeholder="Enter your email id"
              required
              aria-invalid={errors.email ? "true" : "false"}
              className="tillu-input tillu-input-cosmic min-h-[42px] flex-1 rounded-full px-5 py-2 text-xs sm:text-sm font-medium"
              {...register("email")}
            />
            <MagneticButton strength={6} hoverScale={1.06}>
              <button
                type="submit"
                disabled={isSubmitting}
                className="tillu-shimmer-btn btn-champagne-gold w-full sm:w-auto min-h-[42px] rounded-full px-7 py-2 text-xs sm:text-sm font-bold text-[#08091F] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </MagneticButton>
          </form>
          <div className="mt-4 flex justify-center">
            <RecaptchaWidget onTokenChange={setRecaptchaToken} resetSignal={recaptchaReset} />
          </div>
        </ScrollReveal>

        {errors.email && (
          <p className="mt-2 text-xs font-medium text-red-300">{errors.email.message}</p>
        )}

        <div role="status" aria-live="polite" className="mt-3 min-h-[20px]">
          {feedback && (
            <p
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${feedback.type === "error"
                ? "text-red-300"
                : feedback.type === "info"
                  ? "text-[#EAD5FF]"
                  : "text-emerald-300"
                }`}

            >
              {feedback.type === "error" ? (
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              {feedback.message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
