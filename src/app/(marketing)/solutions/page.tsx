import type { Metadata } from "next";
import Link from "next/link";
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
  QrCode,
  ScanLine,
  HeartPulse,
  Cpu,
  ShoppingBag,
  Landmark,
  Sparkles,
  Radio,
} from "lucide-react";
import { ALL_SOLUTIONS_SECTIONS } from "@/config/site";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  GentlePulse,
  TiltCard,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Explore All Solutions",
  description:
    "Explore Tillu's complete directory of virtual, hybrid, and onsite event solutions across tradeshows, education, recruitment, internal events, and industries.",
};

const SOLUTION_ICONS = {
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
  QrCode,
  ScanLine,
  HeartPulse,
  Cpu,
  ShoppingBag,
  Landmark,
  Sparkles,
  Radio,
} as const;

export default function AllSolutionsPage() {
  return (
    <div className="relative isolate overflow-x-clip py-12 md:py-16">
      <div
        aria-hidden="true"
        className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_92%_86%_at_50%_35%,black_46%,transparent_100%)]"
      />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-14 md:space-y-16">
        {ALL_SOLUTIONS_SECTIONS.map((section) => (
          <section key={section.id} id={section.id} aria-labelledby={`section-${section.id}`}>
            <AnimatedHeading
              as="h2"
              id={`section-${section.id}`}
              className="font-heading text-xl sm:text-2xl font-bold text-[#FFC400]"
            >
              {section.title}
            </AnimatedHeading>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {section.cards.map((card, idx) => {
                const Icon = SOLUTION_ICONS[card.icon as keyof typeof SOLUTION_ICONS];
                return (
                  <ScrollReveal key={`${section.id}-${card.id}`} direction="up" delay={(idx % 3) * 0.08}>
                    <TiltCard liftY={-7} tiltStrength={6} glowColor="rgba(255, 196, 0, 0.22)" className="h-full rounded-2xl">
                      <Link
                        href={card.href}
                        className="tillu-card-cosmic group flex h-full min-h-[245px] flex-col rounded-2xl p-7 sm:p-8"
                      >
                        <GentlePulse delay={(idx % 3) * 0.35} duration={2.8} scale={1.08}>
                          <span
                            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#FFC400]/45 bg-[#351064] text-[#FFC400] transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-[#FFC400] group-hover:text-[#1A0338] group-hover:shadow-[0_0_20px_rgba(255,196,0,0.45)]"
                            aria-hidden="true"
                          >
                            {Icon && <Icon className="h-6 w-6" />}
                          </span>
                        </GentlePulse>
                        <h3 className="mt-5 font-heading text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#FFC400]">
                          {card.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#E0D2FF] transition-colors group-hover:text-white">
                          {card.description}
                        </p>
                      </Link>
                    </TiltCard>
                  </ScrollReveal>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
