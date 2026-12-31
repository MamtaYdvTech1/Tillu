import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { FeaturesShowcaseClient } from "@/components/features/FeaturesShowcaseClient";
import { OrbitalShowcaseWidget } from "@/components/features/OrbitalShowcaseWidget";
import { FinalCtaSection } from "@/components/homepage/FinalCtaSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  AnimatedGlow,
  CursorSpotlight,
  GentleFloat,
  MagneticButton,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Tillu's complete suite of hybrid, in-person, and virtual event features: 3D environments, live chat, polls & Q&A, dynamic agendas, networking zones, and video calls.",
};

export default function FeaturesPage() {
  return (
    <div className="tillu-cosmic-section overflow-x-clip">
      {/* Hero Header Banner: Get. Set. Go! with Architectural Hexagons + Overlapping Take A Tour Pill */}
      <section className="tillu-bg-hero tillu-cosmic-section relative pb-6">
        <CursorSpotlight
          color="rgba(216, 185, 120, 0.12)"
          radius={440}
          className="rounded-bl-[32px] rounded-br-[56px] md:rounded-bl-[48px] md:rounded-br-[72px]"
        >
          <div className="tillu-glass-panel tillu-preserve-dark relative isolate overflow-hidden border-b border-[#D8B978]/35 rounded-bl-[32px] rounded-br-[56px] md:rounded-bl-[48px] md:rounded-br-[72px] bg-gradient-to-br from-[#32105E] via-[#210B42] to-[#08091F] px-4 py-20 sm:py-28 text-center text-[#F7F4FC]">
            <div
              aria-hidden="true"
              className="tillu-fine-grid pointer-events-none absolute inset-0 z-0 opacity-90 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_45%,black_46%,transparent_100%)]"
            />
            {/* Signature Architectural Hexagon Backdrop Matching Original Features Banner */}
            <GentleFloat
              amplitude={6}
              duration={8}
              rotateDeg={1}
              className="pointer-events-none absolute inset-0 z-0"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 300"
                className="h-full w-full opacity-35"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <linearGradient id="feat-hex-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#8060C9" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#D8B978" stopOpacity="0.45" />
                  </linearGradient>
                </defs>
                <polygon
                  points="110,-20 190,26 190,118 110,164 30,118 30,26"
                  fill="none"
                  stroke="url(#feat-hex-grad)"
                  strokeWidth="22"
                />
                <polygon
                  points="210,165 300,217 300,321 210,373 120,321 120,217"
                  fill="none"
                  stroke="#54238A"
                  strokeWidth="26"
                />
                <polygon
                  points="1080,-30 1160,16 1160,108 1080,154 1000,108 1000,16"
                  fill="none"
                  stroke="url(#feat-hex-grad)"
                  strokeWidth="22"
                />
                <polygon
                  points="1110,170 1180,210 1180,290 1110,330 1040,290 1040,210"
                  fill="none"
                  stroke="#54238A"
                  strokeWidth="18"
                />
              </svg>
            </GentleFloat>

            <div className="relative z-10 mx-auto max-w-4xl">
              <AnimatedHeading
                as="h1"
                className="font-heading text-4xl sm:text-5xl md:text-[54px] font-extrabold tracking-tight text-[#D8B978]"
              >
                Get. Set. Go!
              </AnimatedHeading>
            </div>
          </div>
        </CursorSpotlight>

        <div className="relative z-10 -mt-7 flex justify-center px-4">
          <MagneticButton strength={6} hoverScale={1.04} className="w-full max-w-[360px] sm:max-w-[440px]">
            <a
              href="#virtual-tour-video"
              className="tillu-shimmer-btn btn-champagne-gold inline-flex min-h-[52px] w-full items-center justify-center rounded-full border border-[#F0DCA9]/60 px-12 py-3 text-base sm:text-lg font-bold text-[#08091F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]"
            >
              Take A Tour
            </a>
          </MagneticButton>
        </div>
      </section>

      {/* Interactive 7-Tab Showcase + Video Tour */}
      <FeaturesShowcaseClient />

      {/* Want To Know More?! Banner */}
      <section className="tillu-bg-solutions w-full overflow-hidden py-6 md:py-10">
        <CursorSpotlight
          color="rgba(216, 185, 120, 0.12)"
          radius={460}
          className="rounded-bl-[64px] sm:rounded-bl-[96px]"
        >
          <div className="tillu-glass-panel tillu-preserve-dark relative isolate overflow-hidden border-y border-[#D8B978]/25 bg-gradient-to-br from-[#210B42] via-[#32105E] to-[#08091F] rounded-bl-[64px] sm:rounded-bl-[96px] px-6 py-14 sm:px-12 sm:py-16 md:py-20">
            {/* Subtle Architectural Grid & Center-Right Radial Aura */}
            <div
              aria-hidden="true"
              className="bg-energy-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_85%_at_50%_50%,black,transparent)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[12%] top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#8060C9]/22 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="line-shimmer pointer-events-none absolute top-0 left-0 z-10 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#D8B978] to-[#BBA6EF]"
            />

            <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 md:grid-cols-12">
              <div className="md:col-span-6 lg:col-span-7 text-[#F7F4FC]">
                <AnimatedHeading
                  as="h2"
                  className="font-heading text-3xl sm:text-4xl md:text-[40px] font-bold tracking-tight text-[#F7F4FC]"
                >
                  Want To Know More?!
                </AnimatedHeading>
                <ScrollReveal direction="up" delay={0.12}>
                  <p className="mt-3 text-sm sm:text-base md:text-lg font-medium text-[#BBA6EF]">
                    Reach Out To Us On{" "}
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="tillu-link-underline font-bold text-[#F0DCA9] underline underline-offset-4 hover:text-[#D8B978]"
                    >
                      {SITE_CONFIG.email}
                    </a>
                  </p>
                </ScrollReveal>
                <ScrollReveal direction="up" delay={0.2} className="mt-7">
                  <AnimatedGlow color="gold">
                    <MagneticButton strength={6} hoverScale={1.05}>
                      <Link
                        href="/events/global-hybrid-tech-summit-2026/venue"
                        className="tillu-shimmer-btn btn-champagne-gold inline-flex min-h-[46px] items-center justify-center rounded-full px-8 py-3 text-xs sm:text-sm font-bold text-[#08091F]"
                      >
                        Experience Tillu
                      </Link>
                    </MagneticButton>
                  </AnimatedGlow>
                </ScrollReveal>
              </div>

              {/* Animated 3D Orbital Constellation & Continuous Rotating Feature Orbs */}
              <div className="md:col-span-6 lg:col-span-5 flex items-center justify-center">
                <OrbitalShowcaseWidget />
              </div>
            </div>
          </div>
        </CursorSpotlight>
      </section>

      <FinalCtaSection />
      <NewsletterSection />
    </div>
  );
}
