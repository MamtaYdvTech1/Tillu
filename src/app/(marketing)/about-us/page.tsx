import type { Metadata } from "next";
import Image from "next/image";
import { REQUEST_DEMO_URL } from "@/config/site";
import { AboutVisualShowcase } from "@/components/about/AboutVisualShowcase";
import { ProfessionalsLayeredStack } from "@/components/about/ProfessionalsLayeredStack";
import { TestimonialSection } from "@/components/homepage/TestimonialSection";
import { FinalCtaSection } from "@/components/homepage/FinalCtaSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  AnimatedGlow,
  GentleFloat,
  ImageReveal,
  MagneticButton,
  ParallaxWrapper,
  TiltCard,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Tillu is a virtual & hybrid events platform that helps organizations reach global audiences with 3D environments, live keynotes, and dedicated event support.",
};

export default function AboutUsPage() {
  return (
    <div className="tillu-cosmic-section overflow-x-clip">
      {/* Section 1: We Build The Modern Virtual Events */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-20">
        <div
          aria-hidden="true"
          className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_90%_86%_at_60%_45%,black_48%,transparent_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <AnimatedHeading
                as="h1"
                className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.18] tracking-tight text-[#FFC400]"
              >
                We Build The Modern Virtual Events
              </AnimatedHeading>
              <ScrollReveal direction="up" delay={0.14}>
                <p className="mt-5 text-sm sm:text-[15px] leading-relaxed text-[#EFE7FF]">
                  Tillu is a one-stop-shop for running an online event that delivers big on results.
                </p>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={0.22}>
                <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#DFD2FF]">
                  Tillu is a virtual &amp; hybrid events platform that helps organizations reach
                  global audiences. Using Tillu, you can start hosting online conferences, trade
                  shows, Virtual Museum, job fairs &amp; more.
                </p>
              </ScrollReveal>
            </div>

            <div className="relative lg:col-span-7">
              <div
                className="tillu-orb-drift pointer-events-none absolute -top-3 left-2 h-36 w-36 rounded-2xl border border-[#FFC400]/30 bg-[#351064]/55 backdrop-blur-xs"
                aria-hidden="true"
              />
              <div
                className="tillu-orb-drift pointer-events-none absolute right-2 -bottom-3 h-40 w-40 rounded-2xl border border-[#C9A7FF]/30 bg-[#2A0557]/60 backdrop-blur-xs"
                aria-hidden="true"
              />
              <ParallaxWrapper offset={12}>
                <GentleFloat amplitude={5} duration={5.5}>
                  <TiltCard liftY={-7} tiltStrength={6.5}>
                    <Image
                      src="/images/about-hero.png"
                      alt="Tillu virtual event platform 3D lobby preview"
                      width={900}
                      height={600}
                      priority
                      className="relative h-auto w-full"
                    />
                  </TiltCard>
                </GentleFloat>
              </ParallaxWrapper>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Visually Stunning, Memorably Epic */}
      <AboutVisualShowcase />

      {/* Section 3: You're In Professional's Hands */}
      <section className="relative isolate overflow-hidden py-12 md:py-16">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <ProfessionalsLayeredStack />
            </div>

            <div className="lg:col-span-6">
              <AnimatedHeading
                as="h2"
                className="font-heading text-2xl sm:text-3xl lg:text-[36px] font-bold leading-tight tracking-tight text-white"
              >
                You&apos;re In
                <br />
                Professional&apos;s Hands
              </AnimatedHeading>
              <ScrollReveal direction="up" delay={0.14}>
                <p className="mt-4 max-w-md text-sm sm:text-[15px] leading-relaxed text-[#E6DAFF]">
                  We&apos;ve hosted thousands of online events across several industries.
                </p>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={0.22} className="mt-6">
                <AnimatedGlow color="gold">
                  <MagneticButton strength={6} hoverScale={1.05}>
                    <a
                      href={REQUEST_DEMO_URL}
                      className="tillu-shimmer-btn inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#FFC400] px-7 py-2.5 text-xs sm:text-sm font-bold text-[#1E053D] shadow-xs transition-colors hover:bg-[#eab308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A0336]"
                    >
                      Request Demo
                    </a>
                  </MagneticButton>
                </AnimatedGlow>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Worlds Best Customer Support */}
      <section className="relative isolate overflow-hidden py-12 md:py-16">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <AnimatedHeading
                as="h2"
                className="font-heading text-2xl sm:text-3xl lg:text-[36px] font-bold leading-tight tracking-tight text-white"
              >
                Worlds Best
                <br />
                Customer Support
              </AnimatedHeading>
              <ScrollReveal direction="up" delay={0.14}>
                <p className="mt-4 max-w-md text-sm sm:text-[15px] leading-relaxed text-[#E6DAFF]">
                  We don&apos;t just hand you a rock solid technology. Our team of passionate event
                  experts guide you through the process from concept to curtain call. We win only if
                  you win.
                </p>
              </ScrollReveal>
            </div>

            <div className="lg:col-span-6">
              <ImageReveal delay={0.1}>
                <GentleFloat amplitude={5} duration={5.2}>
                  <TiltCard liftY={-7} tiltStrength={6.5}>
                    <Image
                      src="/images/about-support.png"
                      alt="Dedicated Tillu event specialists providing live customer support"
                      width={520}
                      height={420}
                      className="mx-auto h-auto w-full max-w-[440px]"
                    />
                  </TiltCard>
                </GentleFloat>
              </ImageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: 3-Column Testimonial Cards */}
      <TestimonialSection showAll />

      {/* Section 6 & 7: Bottom CTA + Newsletter */}
      <FinalCtaSection />
      <NewsletterSection />
    </div>
  );
}
