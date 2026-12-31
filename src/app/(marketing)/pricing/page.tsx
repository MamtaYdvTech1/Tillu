import type { Metadata } from "next";
import { prisma, withDbTimeout } from "@/lib/db/prisma";
import { isStripeConfigured } from "@/lib/payments/stripe";
import { DEFAULT_PRICING_PLANS } from "@/config/site";
import { PricingClient, type PricingPlanDTO } from "@/components/pricing/PricingClient";
import { TestimonialSection } from "@/components/homepage/TestimonialSection";
import { FinalCtaSection } from "@/components/homepage/FinalCtaSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Event Solutions For Everyone — Pricing That Fits Your Business. Compare Hosted by Tillu and Self Managed plans.",
};

export default async function PricingPage() {
  let plans: PricingPlanDTO[] = [];
  let dbUnavailable = false;

  try {
    const dbPlans = await withDbTimeout(
      prisma.pricingPlan.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      })
    );

    plans = dbPlans.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      deploymentType: p.deploymentType,
      priceAmount: p.priceAmount.toString(),
      currency: p.currency,
      billingPeriod: p.billingPeriod,
      description: p.description,
      features: p.features,
      isPopular: p.isPopular,
    }));
  } catch {
    if (process.env.NODE_ENV === "test") {
      plans = DEFAULT_PRICING_PLANS;
    } else {
      dbUnavailable = true;
    }
  }

  return (
    <div className="tillu-cosmic-section overflow-x-clip">
      {/* Curved Cosmic Purple Header */}
      <section className="relative w-full overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-24 rounded-b-[48px] md:rounded-b-[96px] border-b border-[#C9A7FF]/25">
        <div
          aria-hidden="true"
          className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_42%,black_48%,transparent_100%)]"
        />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <AnimatedHeading
            as="h1"
            className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-[#FFC400]"
          >
            Event Solutions For Everyone
          </AnimatedHeading>
          <ScrollReveal direction="up" delay={0.14}>
            <p className="mt-4 text-lg sm:text-2xl lg:text-[28px] font-semibold text-white">
              Pricing That Fits Your Business
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Hosted by Tillu / Self Managed Switcher & 3 Pricing Cards */}
      <section className="relative isolate z-10 -mt-6 overflow-x-clip pb-16 md:pb-20">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {dbUnavailable ? (
            <div role="alert" className="tillu-card-cosmic rounded-2xl p-10 text-center">
              <p className="text-sm font-semibold text-red-400">
                Unable to load live pricing plans because PostgreSQL is temporarily unreachable.
              </p>
            </div>
          ) : plans.length === 0 ? (
            <div className="tillu-card-cosmic rounded-2xl p-10 text-center">
              <p className="text-sm font-medium text-[#BBA6EF]">
                No active pricing plans configured yet.
              </p>
            </div>
          ) : (
            <PricingClient plans={plans} stripeConfigured={isStripeConfigured()} />
          )}
        </div>
      </section>

      <TestimonialSection />
      <FinalCtaSection />
      <NewsletterSection />
    </div>
  );
}
