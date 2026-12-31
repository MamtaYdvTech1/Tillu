"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { MagneticButton, TiltCard } from "@/components/motion/MotionPrimitives";

export interface PricingPlanDTO {
  id: string;
  slug: string;
  name: string;
  deploymentType: "HOSTED" | "SELF_MANAGED";
  priceAmount: string;
  currency: string;
  billingPeriod: string;
  description: string;
  features: string[];
  isPopular: boolean;
}

function formatPlanPrice(amount: string, currency: string): string {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return amount;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(numeric);
}

const MODE_OPTIONS = [
  { id: "HOSTED" as const, label: "Hosted by Tillu" },
  { id: "SELF_MANAGED" as const, label: "Self Managed" },
];

export function PricingClient({
  plans,
}: {
  plans: PricingPlanDTO[];
  stripeConfigured?: boolean;
}) {
  const [mode, setMode] = useState<"HOSTED" | "SELF_MANAGED">("HOSTED");
  const visiblePlans = plans.filter((p) => p.deploymentType === mode);

  return (
    <div>
      {/* Hosted vs Self Managed Pill Switcher with Shared Layout Background */}
      <div
        role="tablist"
        aria-label="Deployment pricing options"
        className="flex flex-wrap items-center justify-center gap-4 sm:gap-5"
      >
        {MODE_OPTIONS.map((opt) => {
          const isSelected = mode === opt.id;
          return (
            <MagneticButton key={opt.id} strength={4} hoverScale={1.03}>
              <button
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setMode(opt.id)}
                className={`relative min-h-[48px] min-w-[210px] sm:min-w-[270px] rounded-full px-8 py-3 text-sm sm:text-[15px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] ${isSelected
                  ? "text-[#08091F]"
                  : "border border-[#D8B978]/25 bg-[#10102D]/85 text-[#F7F4FC] hover:bg-[#32105E]"
                  }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="pricing-mode-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#AA874B] via-[#D8B978] to-[#F0DCA9] shadow-sm"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            </MagneticButton>
          );
        })}
      </div>

      {/* 3 Staggered Pricing Tier Cards */}
      <div
        key={mode}
        className="mx-auto mt-12 grid max-w-[1060px] grid-cols-1 items-start gap-10 lg:grid-cols-3 lg:gap-7 pb-6"
      >
        {visiblePlans.map((plan, idx) => (
          <ScrollReveal
            key={plan.id}
            direction="up"
            delay={idx * 0.1}
            className={plan.isPopular ? "lg:mt-0" : "lg:mt-8"}
          >
            <TiltCard
              liftY={-10}
              tiltStrength={5.5}
              glowColor="rgba(216, 185, 120, 0.18)"
              className="rounded-[26px]"
            >
              <article
                className={`tillu-card-cosmic relative flex flex-col rounded-[26px] pb-8 ${plan.isPopular ? "border-[#D8B978]/55" : ""
                  }`}
              >
                {/* Card Header Banner */}
                <div
                  className={`tillu-preserve-dark rounded-t-[26px] border-b border-[#D8B978]/18 px-6 pt-5 pb-9 text-center ${
                    plan.isPopular
                      ? "bg-gradient-to-r from-[#210B42] via-[#54238A] to-[#210B42]"
                      : "bg-gradient-to-r from-[#10102D] via-[#32105E] to-[#10102D]"
                  }`}
                >
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#F7F4FC]">
                    {plan.name}
                  </h2>
                </div>

                {/* Overlapping Price Pill */}
                <motion.div
                  whileHover={{ scale: 1.06 }}
                  transition={{ duration: 0.2 }}
                  className={`relative z-10 mx-auto -mt-6 min-w-[140px] rounded-full px-7 py-2 text-center shadow-[0_8px_24px_rgba(5,6,18,0.5)] ${plan.isPopular
                    ? "bg-gradient-to-r from-[#AA874B] via-[#D8B978] to-[#F0DCA9] text-[#08091F]"
                    : "border border-[#D8B978]/45 bg-[#10102D] text-[#D8B978]"
                    }`}
                >
                  <span className="font-heading text-lg sm:text-xl font-bold">
                    {formatPlanPrice(plan.priceAmount, plan.currency)}
                  </span>
                </motion.div>

                {/* Centered Divided Feature List */}
                <ul className="mt-3 flex-1 divide-y divide-[#BBA6EF]/15 px-5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="py-2.5 text-center text-xs sm:text-[13px] leading-snug text-[#F7F4FC] transition-colors hover:text-[#F0DCA9]"
                    >
                      {feat}
                    </li>
                  ))}
                </ul>

                {/* Bottom Overlapping Contact Us Pill */}
                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2">
                  <MagneticButton strength={5} hoverScale={1.06}>
                    <Link
                      href="/contact"
                      className={`tillu-shimmer-btn inline-flex min-h-[42px] min-w-[145px] items-center justify-center rounded-full px-7 py-2 text-xs sm:text-sm font-bold shadow-[0_8px_24px_rgba(5,6,18,0.45)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091F] ${plan.isPopular
                        ? "btn-champagne-gold text-[#08091F]"
                        : "border border-[#D8B978]/50 bg-[#10102D] text-[#D8B978] hover:bg-gradient-to-r hover:from-[#AA874B] hover:via-[#D8B978] hover:to-[#F0DCA9] hover:text-[#08091F]"
                        }`}
                    >
                      Contact Us
                    </Link>
                  </MagneticButton>
                </div>
              </article>
            </TiltCard>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
