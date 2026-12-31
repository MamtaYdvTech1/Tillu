"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Phone, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { contactMessageSchema } from "@/lib/validations/schemas";
import { z } from "zod";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TilluLogo } from "./TilluLogo";
import {
  AnimatedAmbientBackground,
  GentlePulse,
  MagneticButton,
} from "@/components/motion/MotionPrimitives";
import { RecaptchaWidget } from "@/components/security/RecaptchaWidget";

type FooterContactInput = z.input<typeof contactMessageSchema>;

export function SiteFooter() {
  const [submitStatus, setSubmitStatus] = useState<{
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
  } = useForm<FooterContactInput>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: { source: "footer" },
  });

  async function onSubmit(data: FooterContactInput) {
    setSubmitStatus(null);
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !recaptchaToken) {
      setSubmitStatus({
        type: "error",
        message: "Please complete the reCAPTCHA verification.",
      });
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: "footer", recaptchaToken: recaptchaToken || "" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitStatus({
          type: "error",
          message: json.error || "Unable to send your message right now.",
        });
        setRecaptchaReset((n) => n + 1);
        return;
      }
      setSubmitStatus({
        type: "success",
        message: "Thank you! Your request has been received by the Tillu team.",
      });
      reset({ name: "", email: "", message: "", source: "footer" });
      setRecaptchaReset((n) => n + 1);
    } catch {
      setSubmitStatus({
        type: "error",
        message: "Network error while sending message. Please try again.",
      });
    }
  }

  return (
    <footer className="tillu-footer-ambient tillu-preserve-dark relative isolate mt-auto overflow-hidden border-t border-[#D8B978]/25 bg-[#030510] text-[#F7F4FC]">
      <div
        aria-hidden="true"
        className="tillu-footer-grid pointer-events-none absolute inset-0 opacity-95"
      />
      <AnimatedAmbientBackground variant="dark-footer" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Column 1: Brand Logo & About Us */}
          <ScrollReveal direction="right" delay={0.05} className="lg:col-span-4">
            <Link
              href="/"
              aria-label="TillU Home"
              className="mb-4 inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] rounded-lg"
            >
              <TilluLogo light />
            </Link>
            <h2 className="font-heading text-lg font-bold text-[#F7F4FC]">About Us</h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B8B6C8]">
              Tillu is a virtual &amp; hybrid events platform that helps organizations reach
              global audiences. Using Tillu, you can start hosting online conferences, trade
              shows, Virtual Museum, job fairs &amp; more.
            </p>
            <p className="mt-3 text-sm text-[#B8B6C8]">
              <Link
                href="/privacy-policy"
                className="tillu-link-underline underline underline-offset-4 transition-colors hover:text-[#D8B978]"
              >
                Privacy Policy
              </Link>{" "}
              &amp;{" "}
              <Link
                href="/terms-of-use"
                className="tillu-link-underline underline underline-offset-4 transition-colors hover:text-[#D8B978]"
              >
                Terms of Use
              </Link>
            </p>
          </ScrollReveal>

          {/* Column 2: Contact Info */}
          <ScrollReveal direction="up" delay={0.14} className="lg:col-span-4">
            <h2 className="font-heading text-lg font-bold text-[#F7F4FC]">Contact Info</h2>
            <ul className="mt-4 space-y-5 text-sm font-medium text-[#F7F4FC]">
              <li className="group flex items-center gap-3.5">
                <GentlePulse delay={0} duration={2.6} scale={1.08}>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#210B42] text-[#D8B978] transition-transform duration-200 group-hover:scale-110">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                </GentlePulse>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="transition-colors hover:text-[#D8B978]"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>

              <li className="group flex items-center gap-3.5">
                <GentlePulse delay={0.6} duration={2.6} scale={1.08}>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#210B42] text-[#D8B978] transition-transform duration-200 group-hover:scale-110">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                </GentlePulse>
                <a
                  href={`tel:${SITE_CONFIG.phone.replace(/[^+\d]/g, "")}`}
                  className="transition-colors hover:text-[#D8B978]"
                >
                  {SITE_CONFIG.phone}
                </a>
              </li>

              <li className="group flex items-start gap-3.5">
                <GentlePulse delay={1.2} duration={2.6} scale={1.08}>
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#210B42] text-[#D8B978] transition-transform duration-200 group-hover:scale-110">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                </GentlePulse>
                <p className="leading-relaxed text-[#B8B6C8]">
                  {SITE_CONFIG.addresses[0].line}, United Kingdom
                </p>
              </li>
            </ul>
          </ScrollReveal>

          {/* Column 3: Contact Us Form */}
          <ScrollReveal direction="left" delay={0.22} className="md:col-span-2 lg:col-span-4">
            <h2 className="font-heading text-lg font-bold text-[#F7F4FC]" id="footer-contact-heading">
              Contact Us
            </h2>
            <form
              onSubmit={handleSubmit(onSubmit)}
              aria-labelledby="footer-contact-heading"
              className="mt-4 space-y-3"
              noValidate
            >
              <div>
                <label htmlFor="footer-name" className="visually-hidden">
                  Your Name
                </label>
                <input
                  id="footer-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Name"
                  required
                  aria-invalid={errors.name ? "true" : "false"}
                  className="tillu-input tillu-input-cosmic w-full rounded-md px-3.5 py-2.5 text-sm"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#F0DCA9]">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="footer-email" className="visually-hidden">
                  Email Address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  placeholder="Email"
                  required
                  aria-invalid={errors.email ? "true" : "false"}
                  className="tillu-input tillu-input-cosmic w-full rounded-md px-3.5 py-2.5 text-sm"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#F0DCA9]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="footer-message" className="visually-hidden">
                  Message
                </label>
                <textarea
                  id="footer-message"
                  rows={3}
                  placeholder="Message"
                  required
                  aria-invalid={errors.message ? "true" : "false"}
                  className="tillu-input tillu-input-cosmic w-full rounded-md px-3.5 py-2.5 text-sm"
                  {...register("message")}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#F0DCA9]">{errors.message.message}</p>
                )}
              </div>

              <div className="pt-1 overflow-x-auto">
                <RecaptchaWidget onTokenChange={setRecaptchaToken} resetSignal={recaptchaReset} />
              </div>

              <MagneticButton strength={5} hoverScale={1.02} className="w-full">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="tillu-shimmer-btn btn-champagne-gold min-h-[44px] w-full rounded-md px-4 py-2.5 text-sm font-semibold text-[#08091F] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Submitting..." : "Request Demo"}
                </button>
              </MagneticButton>

              <div role="status" aria-live="polite" className="min-h-[20px]">
                {submitStatus && (
                  <p
                    className={`flex items-center gap-1.5 text-xs ${submitStatus.type === "success"
                      ? "text-emerald-300"
                      : "text-amber-300"
                      }`}
                  >
                    {submitStatus.type === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    {submitStatus.message}
                  </p>
                )}
              </div>
            </form>
          </ScrollReveal>
        </div>

        {/* Responsive Bottom Legal & Navigation Strip */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#D8B978]/18 pt-6 text-xs text-[#B8B6C8] sm:flex-row">
          <p className="text-center sm:text-left">
            &copy; {new Date().getFullYear()} Tillu Events Ltd. All rights reserved.
          </p>
          <nav aria-label="Footer Quick Links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/features" className="transition-colors hover:text-[#D8B978]">Features</Link>
            <Link href="/pricing" className="transition-colors hover:text-[#D8B978]">Pricing</Link>
            <Link href="/about-us" className="transition-colors hover:text-[#D8B978]">About Us</Link>
            <Link href="/gallery" className="transition-colors hover:text-[#D8B978]">Gallery</Link>
            <Link href="/blog" className="transition-colors hover:text-[#D8B978]">Blog</Link>
            <Link href="/contact" className="transition-colors hover:text-[#D8B978]">Contact</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
