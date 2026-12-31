"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Store,
  Presentation,
  LayoutGrid,
  Rocket,
  Utensils,
  Car,
  Briefcase,
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Building2,
  UserCheck,
  UserPlus,
  HeartHandshake,
  ChevronRight,
} from "lucide-react";
import { INDUSTRY_CATEGORIES, INDUSTRY_SOLUTION_CARDS } from "@/config/site";
import { AnimatedHeading, AnimatedText, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  AnimatedGlow,
  CursorSpotlight,
  GentlePulse,
  MagneticButton,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { SectionEyebrow } from "@/components/motion/Reveal";

const ICONS = {
  Store,
  Presentation,
  LayoutGrid,
  Rocket,
  Utensils,
  Car,
  Briefcase,
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Building2,
  UserCheck,
  UserPlus,
  HeartHandshake,
} as const;

export function IndustrySolutionsSection() {
  const prefersReduced = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>(
    INDUSTRY_CATEGORIES[0].id
  );

  const visibleCards = INDUSTRY_SOLUTION_CARDS.filter(
    (card) => card.category === activeCategory
  );

  return (
    <section className="tillu-bg-industry py-10 md:py-14">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {/* Luxury Royal Purple & Midnight Indigo Symmetrical Dome */}
        <CursorSpotlight color="rgba(216, 185, 120, 0.14)" radius={480}>
          <div className="relative isolate overflow-hidden rounded-t-[44px] sm:rounded-t-[96px] md:rounded-t-[132px] rounded-b-3xl border border-[#C9A7FF]/20 px-5 pt-16 pb-14 sm:px-10 sm:pt-24 sm:pb-20 md:px-14">
            <div
              aria-hidden="true"
              className="tillu-fine-grid pointer-events-none absolute inset-0 z-[1] opacity-95 [mask-image:radial-gradient(ellipse_92%_88%_at_50%_46%,black_48%,transparent_100%)]"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 1160 780"
              preserveAspectRatio="xMidYMin slice"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="tillu-outer-dome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" style={{ stopColor: "var(--tillu-dome-stop1, #32105E)" }} stopOpacity="0.72" />
                  <stop offset="45%" style={{ stopColor: "var(--tillu-dome-stop2, #210B42)" }} stopOpacity="0.64" />
                  <stop offset="85%" style={{ stopColor: "var(--tillu-dome-stop3, #10102D)" }} stopOpacity="0.52" />
                  <stop offset="100%" style={{ stopColor: "var(--tillu-dome-stop4, #08091F)" }} stopOpacity="0.28" />
                </linearGradient>
                <linearGradient id="tillu-inner-arc" x1="0.15" y1="0" x2="0.85" y2="1">
                  <stop offset="0%" style={{ stopColor: "var(--tillu-arc-stop1, #54238A)" }} stopOpacity="0.26" />
                  <stop offset="55%" style={{ stopColor: "var(--tillu-arc-stop2, #8060C9)" }} stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#08091F" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="tillu-dome-rim" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#D8B978" stopOpacity="0.16" />
                  <stop offset="50%" stopColor="#BBA6EF" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#D8B978" stopOpacity="0.16" />
                </linearGradient>
                <radialGradient id="tillu-dome-apex" cx="50%" cy="18%" r="55%">
                  <stop offset="0%" stopColor="#BBA6EF" stopOpacity="0.22" />
                  <stop offset="52%" stopColor="#D8B978" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#08091F" stopOpacity="0" />
                </radialGradient>
                <clipPath id="tillu-dome-clip">
                  <path d="M0,128 Q580,-52 1160,128 L1160,780 L0,780 Z" />
                </clipPath>
              </defs>

              {/* Outer symmetrical architectural dome */}
              <path
                d="M0,128 Q580,-52 1160,128 L1160,780 L0,780 Z"
                fill="url(#tillu-outer-dome)"
              />

              {/* Soft apex radial illumination */}
              <rect x="0" y="0" width="1160" height="780" fill="url(#tillu-dome-apex)" clipPath="url(#tillu-dome-clip)" />

              {/* Concentric architectural dome hairline contours */}
              <path
                d="M0,128 Q580,-52 1160,128"
                fill="none"
                stroke="url(#tillu-dome-rim)"
                strokeWidth="2"
              />
              <path
                d="M40,210 Q580,26 1120,210"
                fill="none"
                stroke="url(#tillu-dome-rim)"
                strokeOpacity="0.48"
                strokeWidth="1.25"
              />
              <path
                d="M110,320 Q580,152 1050,320"
                fill="none"
                stroke="url(#tillu-dome-rim)"
                strokeOpacity="0.28"
                strokeWidth="1"
              />

              {/* Smooth flowing solid architectural horizon ribbons */}
              <motion.path
                d="M-40,560 Q320,380 620,470 T1200,410"
                fill="none"
                stroke="#D8B978"
                strokeOpacity="0.18"
                strokeWidth="1.35"
                animate={prefersReduced ? undefined : { opacity: [0.16, 0.34, 0.16] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.path
                d="M-40,630 Q400,470 740,545 T1200,490"
                fill="none"
                stroke="#BBA6EF"
                strokeOpacity="0.2"
                strokeWidth="1.2"
                animate={prefersReduced ? undefined : { opacity: [0.14, 0.32, 0.14] }}
                transition={{ duration: 6.4, delay: 0.8, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Inner layered sweeping volumetric arc */}
              <motion.path
                d="M115,780 Q320,210 925,138 L925,780 Z"
                fill="url(#tillu-inner-arc)"
                clipPath="url(#tillu-dome-clip)"
                animate={prefersReduced ? undefined : { opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
            </svg>

            {/* Heading & Subtitle */}
            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <div className="mb-3">
                <SectionEyebrow index="04" label="SOLUTIONS" />
              </div>
              <AnimatedHeading
                as="h2"
                delay={0.04}
                className="font-heading text-2xl sm:text-[36px] font-bold tracking-tight text-white"
              >
                Industry-Specific Event Solutions
              </AnimatedHeading>
              <AnimatedText delay={0.12} className="mt-2.5 text-sm sm:text-[15px] font-semibold text-[#C9C1E8]">
                Tailor your events to meet your organization&apos;s objectives.
              </AnimatedText>
            </div>

            <div className="relative z-10 mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
              {/* Left Column: 4 Vertical Tabs + Explore All Solution CTA */}
              <div
                role="tablist"
                aria-label="Industry event categories"
                aria-orientation="vertical"
                className="lg:col-span-4 space-y-6 pt-2"
              >
                {INDUSTRY_CATEGORIES.map((cat) => {
                  const isSelected = activeCategory === cat.id;
                  return (
                    <motion.button
                      key={cat.id}
                      id={`industry-tab-${cat.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`industry-panel-${cat.id}`}
                      onClick={() => setActiveCategory(cat.id)}
                      whileHover={{ x: 6 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.18 }}
                      className={`relative block w-full pl-4 py-0.5 text-left transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] ${
                        isSelected ? "opacity-100" : "opacity-80 hover:opacity-100"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="industry-active-indicator"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          aria-hidden="true"
                          className="absolute left-0 top-0 bottom-0 w-[3px] rounded-full bg-gradient-to-b from-[#F0DCA9] via-[#D8B978] to-[#AA874B] shadow-[0_0_12px_rgba(216,185,120,0.5)]"
                        />
                      )}
                      <h3
                        className={`font-heading text-[15px] sm:text-base font-bold ${
                          isSelected ? "text-[#D8B978]" : "text-[#BBA6EF]"
                        }`}
                      >
                        {cat.title}
                      </h3>
                      <p
                        className={`mt-1.5 text-xs sm:text-[13px] leading-relaxed ${
                          isSelected ? "text-[#F7F4FC]" : "text-[#B8B6C8]"
                        }`}
                      >
                        {cat.description}
                      </p>
                    </motion.button>
                  );
                })}

                <ScrollReveal direction="up" delay={0.18} className="pt-3 pl-4">
                  <AnimatedGlow color="gold">
                    <MagneticButton strength={6} hoverScale={1.05}>
                      <Link
                        href="/solutions"
                        className="tillu-shimmer-btn btn-champagne-gold group inline-flex min-h-[46px] items-center gap-2 rounded-[22px] px-6 py-3 text-xs sm:text-sm font-bold text-[#08091F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091F]"
                      >
                        Explore All Solution
                        <motion.span
                          aria-hidden="true"
                          animate={prefersReduced ? undefined : { x: [0, 3, 0] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                          className="inline-flex"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </motion.span>
                      </Link>
                    </MagneticButton>
                  </AnimatedGlow>
                </ScrollReveal>
              </div>

              {/* Right Column: Dynamic Solution Cards for Active Tab */}
              <div
                id={`industry-panel-${activeCategory}`}
                role="tabpanel"
                aria-labelledby={`industry-tab-${activeCategory}`}
                className="lg:col-span-8"
              >
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0.2, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {visibleCards.map((card, idx) => {
                    const Icon = ICONS[card.icon];
                    return (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 1, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.3,
                          delay: idx * 0.03,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <TiltCard
                          liftY={-10}
                          tiltStrength={8}
                          glowColor="rgba(216, 185, 120, 0.18)"
                          className="h-full rounded-xl"
                        >
                          <Link
                            href={card.href}
                            className="tillu-card-cosmic group flex h-full min-h-[228px] flex-col rounded-xl p-5 sm:p-6"
                          >
                            <GentlePulse delay={idx * 0.35} duration={2.8} scale={1.08}>
                              <span
                                className="tillu-icon-badge inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#210B42] text-[#D8B978] transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-gradient-to-br group-hover:from-[#AA874B] group-hover:via-[#D8B978] group-hover:to-[#F0DCA9] group-hover:text-[#08091F] group-hover:shadow-[0_0_20px_rgba(216,185,120,0.35)]"
                                aria-hidden="true"
                              >
                                <Icon className="h-5 w-5" />
                              </span>
                            </GentlePulse>
                            <h3 className="tillu-solution-title mt-4 font-heading text-[15px] sm:text-base font-bold leading-snug break-words transition-colors">
                              {card.title}
                            </h3>
                            <p className="tillu-solution-desc mt-2.5 text-xs sm:text-[13px] leading-relaxed transition-colors">
                              {card.description}
                            </p>
                          </Link>
                        </TiltCard>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </div>
            </div>
          </div>
        </CursorSpotlight>
      </div>
    </section>
  );
}
