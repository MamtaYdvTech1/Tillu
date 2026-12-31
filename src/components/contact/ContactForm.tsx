"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { contactMessageSchema } from "@/lib/validations/schemas";
import { z } from "zod";
import { MagneticButton } from "@/components/motion/MotionPrimitives";
import { RecaptchaWidget } from "@/components/security/RecaptchaWidget";

type ContactFormInput = z.input<typeof contactMessageSchema>;

export function ContactForm() {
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
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: { source: "contact_page" },
  });

  async function onSubmit(data: ContactFormInput) {
    setStatus(null);
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !recaptchaToken) {
      setStatus({
        type: "error",
        message: "Please complete the reCAPTCHA verification.",
      });
      return;
    }

    const trimmedPhone = data.phone?.trim();
    const formattedMessage = trimmedPhone
      ? `Phone: ${trimmedPhone}\n\n${data.message}`
      : data.message;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          subject: data.subject,
          message: formattedMessage,
          source: "contact_page",
          recaptchaToken: recaptchaToken || "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: json.error || "Failed to send message.",
        });
        setRecaptchaReset((n) => n + 1);
        return;
      }
      setStatus({
        type: "success",
        message: "Your inquiry has been saved. A Tillu specialist will respond shortly.",
      });
      reset({ name: "", email: "", phone: "", subject: "", message: "", source: "contact_page" });
      setRecaptchaReset((n) => n + 1);
    } catch {
      setStatus({
        type: "error",
        message: "Network error submitting form. Please try again.",
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      aria-label="Contact Us form"
      className="space-y-3.5"
      noValidate
    >
      <div>
        <label htmlFor="contact-name" className="sr-only">
          Name
        </label>
        <input
          id="contact-name"
          type="text"
          autoComplete="name"
          placeholder="Name"
          required
          aria-invalid={errors.name ? "true" : "false"}
          className="tillu-input tillu-input-cosmic w-full min-h-[42px] rounded-xl px-4 py-2.5 text-xs sm:text-sm"
          {...register("name")}
        />
        {errors.name && <p className="mt-1 text-xs text-red-300">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="contact-email" className="sr-only">
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          placeholder="Email"
          required
          aria-invalid={errors.email ? "true" : "false"}
          className="tillu-input tillu-input-cosmic w-full min-h-[42px] rounded-xl px-4 py-2.5 text-xs sm:text-sm"
          {...register("email")}
        />
        {errors.email && <p className="mt-1 text-xs text-red-300">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="contact-phone" className="sr-only">
          Phone
        </label>
        <input
          id="contact-phone"
          type="tel"
          autoComplete="tel"
          placeholder="Phone"
          className="tillu-input tillu-input-cosmic w-full min-h-[42px] rounded-xl px-4 py-2.5 text-xs sm:text-sm"
          {...register("phone")}
        />
      </div>

      <div>
        <label htmlFor="contact-subject" className="sr-only">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          placeholder="Subject"
          className="tillu-input tillu-input-cosmic w-full min-h-[42px] rounded-xl px-4 py-2.5 text-xs sm:text-sm"
          {...register("subject")}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="sr-only">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          placeholder="Message"
          required
          aria-invalid={errors.message ? "true" : "false"}
          className="tillu-input tillu-input-cosmic w-full rounded-xl px-4 py-2.5 text-xs sm:text-sm"
          {...register("message")}
        />
        {errors.message && <p className="mt-1 text-xs text-red-300">{errors.message.message}</p>}
      </div>

      <RecaptchaWidget onTokenChange={setRecaptchaToken} resetSignal={recaptchaReset} />

      <div className="pt-1">
        <MagneticButton strength={6} hoverScale={1.04}>
          <button
            type="submit"
            disabled={isSubmitting}
            className="tillu-shimmer-btn btn-champagne-gold min-h-[42px] min-w-[160px] rounded-full px-9 py-2.5 text-xs sm:text-sm font-bold text-[#08091F] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091F]"
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </MagneticButton>
      </div>

      <div role="status" aria-live="polite" className="min-h-[20px]">
        {status && (
          <p
            className={`flex items-center gap-2 text-xs sm:text-sm font-medium ${status.type === "success" ? "text-emerald-300" : "text-red-300"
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
  );
}
