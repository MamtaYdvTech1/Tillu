import { REQUEST_DEMO_URL } from "@/config/site";
import { AnimatedHeading, AnimatedText, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  AnimatedGlow,
  CursorSpotlight,
  MagneticButton,
} from "@/components/motion/MotionPrimitives";
import { FlowingWaterWaves } from "@/components/three/FlowingWaterWaves";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";

export function FinalCtaSection() {
  return (
    <section className="tillu-cosmic-section pt-10 pb-8 md:pt-14 md:pb-12">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
        <CursorSpotlight
          color="rgba(216, 185, 120, 0.12)"
          radius={440}
          className="rounded-tl-[56px] rounded-tr-none rounded-bl-none rounded-br-[56px] sm:rounded-tl-[104px] sm:rounded-br-[104px]"
        >
          <div className="tillu-glass-panel tillu-preserve-dark relative isolate overflow-hidden rounded-tl-[56px] rounded-tr-none rounded-bl-none rounded-br-[56px] sm:rounded-tl-[104px] sm:rounded-br-[104px] bg-gradient-to-b from-[#160A32]/94 via-[#32105E]/88 to-[#08091F]/95 px-6 py-16 sm:px-14 sm:py-20 md:py-24 text-center text-[#F7F4FC]">
            {/* Multi-layer Seamless SVG Liquid Water Waves (Royal Purple + Champagne Crest) */}
            <FlowingWaterWaves invertedTopRipple />
            <AnimatedBackground variant="interactive" />
            <div
              aria-hidden="true"
              className="tillu-fine-grid pointer-events-none absolute inset-0 z-[1] opacity-75 [mask-image:radial-gradient(ellipse_88%_84%_at_50%_50%,black_40%,transparent_100%)]"
            />
            <div
              aria-hidden="true"
              className="line-shimmer pointer-events-none absolute top-0 left-0 z-10 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#D8B978] to-[#BBA6EF]"
            />

            <div className="relative z-10 mx-auto max-w-2xl">
              <AnimatedHeading
                as="h2"
                delay={0.05}
                className="font-heading text-2xl sm:text-3xl md:text-[38px] font-bold leading-tight tracking-tight text-[#F7F4FC]"
              >
                Host Game-Changing Events
              </AnimatedHeading>
              <AnimatedText delay={0.12} className="mt-2.5 text-xs sm:text-sm md:text-base font-medium text-[#BBA6EF]">
                Explore Tillu and plan your next event with us.
              </AnimatedText>
              <ScrollReveal direction="zoom" delay={0.14} className="mt-6">
                <AnimatedGlow color="gold">
                  <MagneticButton strength={7} hoverScale={1.06}>
                    <a
                      href={REQUEST_DEMO_URL}
                      className="tillu-shimmer-btn btn-champagne-gold inline-flex min-h-[42px] items-center justify-center rounded-full px-7 py-2.5 text-xs sm:text-sm font-semibold text-[#08091F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0DCA9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#210B42]"
                    >
                      Request Demo
                    </a>
                  </MagneticButton>
                </AnimatedGlow>
              </ScrollReveal>
            </div>
          </div>
        </CursorSpotlight>
      </div>
    </section>
  );
}
