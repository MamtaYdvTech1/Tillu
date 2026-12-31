import Image from "next/image";
import { SAMPLE_TESTIMONIALS } from "@/config/site";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  GentleFloat,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { SectionEyebrow } from "@/components/motion/Reveal";

export function TestimonialSection({ showAll = false }: { showAll?: boolean }) {
  const testimonials = showAll ? SAMPLE_TESTIMONIALS : [SAMPLE_TESTIMONIALS[0]];

  return (
    <section
      className="tillu-bg-testimonial tillu-cosmic-section py-10 md:py-14"
      aria-label="Customer testimonial"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="tillu-glass-panel relative isolate overflow-hidden rounded-tl-[56px] sm:rounded-tl-[96px] rounded-tr-3xl px-5 pt-14 pb-12 sm:px-10 md:px-14">
          <div
            aria-hidden="true"
            className="line-shimmer pointer-events-none absolute top-0 left-0 z-10 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#D8B978] to-[#BBA6EF]"
          />
          <div
            aria-hidden="true"
            className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_50%,black_48%,transparent_100%)]"
          />
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            {!showAll && (
              <div className="mb-3">
                <SectionEyebrow index="05" label="SOCIAL PROOF" />
              </div>
            )}
            <AnimatedHeading
              as="h2"
              delay={0.04}
              className="font-heading text-2xl sm:text-[34px] font-bold tracking-tight text-[#F7F4FC]"
            >
              Testimonial
            </AnimatedHeading>
            <p className="mt-2.5 text-sm sm:text-base font-medium text-[#B8B6C8]">
              Where the world comes to us, and the experience knows no bounds!
            </p>
          </div>

          <div
            className={
              showAll
                ? "relative z-10 mt-10 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-7"
                : "relative z-10 mx-auto mt-10 max-w-3xl"
            }
          >
            {testimonials.map((testimonial, idx) => (
              <ScrollReveal
                key={testimonial.id}
                direction="zoom"
                delay={0.08 + idx * 0.1}
                className="flex flex-col"
              >
                <TiltCard
                  liftY={-9}
                  tiltStrength={7.5}
                  glowColor="rgba(216, 185, 120, 0.18)"
                  className="flex flex-1 flex-col rounded-xl"
                >
                  <figure
                    className={`tillu-card-cosmic relative flex-1 rounded-tl-xl rounded-tr-xl rounded-br-xl rounded-bl-[36px] text-center ${
                      showAll
                        ? "px-6 pt-8 pb-14"
                        : "px-7 pt-10 pb-16 sm:px-14 sm:pt-12 sm:pb-20"
                    }`}
                  >
                    <blockquote
                      className={`mx-auto leading-relaxed text-[#F7F4FC] font-medium ${
                        showAll ? "text-xs sm:text-[13px]" : "max-w-2xl text-sm sm:text-[15px]"
                      }`}
                    >
                      &ldquo;{testimonial.quote}&rdquo;
                    </blockquote>

                    <div className="absolute left-1/2 -bottom-10 -translate-x-1/2">
                      <GentleFloat amplitude={4} duration={4.5} delay={idx * 0.6}>
                        <div className="h-20 w-20 overflow-hidden rounded-full border-[3px] border-[#D8B978]/75 bg-[#210B42] shadow-[0_8px_24px_rgba(216,185,120,0.22)] transition-transform duration-300 hover:scale-108">
                          <Image
                            src={testimonial.avatar}
                            alt={testimonial.name}
                            width={80}
                            height={80}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </GentleFloat>
                    </div>
                  </figure>
                </TiltCard>

                <div className="mt-12 text-center">
                  <p className="font-heading text-sm sm:text-base font-bold text-[#D8B978]">
                    {testimonial.name}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#B8B6C8]">{testimonial.designation}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
