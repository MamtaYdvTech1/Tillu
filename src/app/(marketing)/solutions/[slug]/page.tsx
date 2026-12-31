import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { REQUEST_DEMO_URL, SOLUTION_PAGES } from "@/config/site";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { FinalCtaSection } from "@/components/homepage/FinalCtaSection";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  ImageReveal,
  MagneticButton,
  TiltCard,
} from "@/components/motion/MotionPrimitives";

export function generateStaticParams() {
  return Object.keys(SOLUTION_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = SOLUTION_PAGES[slug];
  if (!solution) return { title: "Solution Not Found" };
  return {
    title: solution.eyebrow,
    description: solution.subtitle,
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = SOLUTION_PAGES[slug];
  if (!solution) {
    notFound();
  }

  return (
    <div className="tillu-cosmic-section overflow-x-clip">
      <section className="relative isolate overflow-hidden py-12 md:py-16">
        <div
          aria-hidden="true"
          className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_90%_86%_at_55%_44%,black_48%,transparent_100%)]"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: "Solutions", href: "/solutions" },
              { label: solution.eyebrow },
            ]}
          />
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full border border-[#D6B36A]/45 bg-[#2A0557]/80 px-3.5 py-1 text-xs font-semibold text-[#F3D58A]">
                {solution.eyebrow}
              </span>
              <AnimatedHeading
                as="h1"
                className="mt-3 font-heading text-3xl sm:text-4xl font-bold leading-tight text-white"
              >
                {solution.title}
              </AnimatedHeading>
              <p className="mt-4 text-base leading-relaxed text-[#EAD5FF]">
                {solution.subtitle}
              </p>

              <ul className="mt-6 space-y-2.5">
                {solution.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#F8F4FF]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC400]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <MagneticButton strength={6} hoverScale={1.04}>
                  <a
                    href={REQUEST_DEMO_URL}
                    className="tillu-shimmer-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#FFC400] px-7 py-3 text-sm font-bold text-[#1E053D] shadow-sm hover:bg-[#eab308]"
                  >
                    Request Demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </MagneticButton>
                <MagneticButton strength={4} hoverScale={1.03}>
                  <Link
                    href="/events"
                    className="inline-flex min-h-[46px] items-center rounded-full border border-[#C9A7FF]/45 bg-[#2A0557]/70 px-6 py-3 text-sm font-semibold text-[#F8F4FF] hover:bg-[#351064] hover:border-[#F3D58A]/60"
                  >
                    View Live Demo Events
                  </Link>
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ImageReveal delay={0.1}>
                <TiltCard liftY={-4} tiltStrength={4} glowColor="rgba(255, 196, 0, 0.2)" className="rounded-2xl">
                  <div className="overflow-hidden rounded-2xl border border-[#C9A7FF]/30 bg-[#1B0338] shadow-md hover:border-[#FFC400]/70 transition-colors">
                    <Image
                      src={solution.heroImage}
                      alt={solution.title}
                      width={800}
                      height={500}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                </TiltCard>
              </ImageReveal>
            </div>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden py-14 md:py-16">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedHeading
            as="h2"
            className="font-heading text-2xl sm:text-3xl font-bold text-[#F3D58A] text-center"
          >
            {`Why Organizers Choose Tillu for ${solution.eyebrow}`}
          </AnimatedHeading>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {solution.benefits.map((b, idx) => (
              <ScrollReveal key={b.title} direction="up" delay={idx * 0.1}>
                <TiltCard liftY={-7} tiltStrength={6} glowColor="rgba(255, 196, 0, 0.22)" className="h-full rounded-2xl">
                  <div className="tillu-card-cosmic h-full rounded-2xl p-6">
                    <h3 className="font-heading text-lg font-bold text-[#FFC400]">
                      {b.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#E4D7FF]">
                      {b.description}
                    </p>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>

          {/* Cross-links to all 10 solutions */}
          <div className="tillu-glass-panel mt-14 rounded-2xl p-6">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#F3D58A]">
              Explore Other Tillu Solutions
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.values(SOLUTION_PAGES).map((s) => (
                <Link
                  key={s.slug}
                  href={`/solutions/${s.slug}`}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${s.slug === slug
                    ? "bg-[#FFC400] text-[#1E053D]"
                    : "bg-[#2A0557]/80 border border-[#C9A7FF]/30 text-[#F8F4FF] hover:bg-[#351064] hover:border-[#F3D58A]/60"
                    }`}
                >
                  {s.eyebrow}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </div>
  );
}
