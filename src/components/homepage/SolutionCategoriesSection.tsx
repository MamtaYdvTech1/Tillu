import Image from "next/image";
import Link from "next/link";
import { EVENT_TYPE_CARDS } from "@/config/site";
import { AnimatedHeading, AnimatedText, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  GentleFloat,
  ImageReveal,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { SectionEyebrow } from "@/components/motion/Reveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";

const CARD_DIRECTIONS = ["right", "up", "left"] as const;

export function SolutionCategoriesSection() {
  return (
    <section className="tillu-bg-solutions relative isolate overflow-x-clip py-12 md:py-16">
      <div aria-hidden="true" className="tillu-section-divider pointer-events-none absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_92%_88%_at_50%_46%,black_48%,transparent_100%)]"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
              <div className="mb-3">
                <SectionEyebrow index="01" label="EVENT FORMATS" />
              </div>
          <AnimatedHeading
            as="h2"
            className="font-heading text-2xl sm:text-3xl font-bold leading-snug text-[#F7F4FC]"
          >
            The Only Event Management Solution You Need for All Your Events
          </AnimatedHeading>
          <AnimatedText delay={0.12} className="mt-3 text-sm sm:text-base text-[#BBA6EF]">
            Reach your audience where they want to be on a customizable event platform.
          </AnimatedText>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 items-start">
          {EVENT_TYPE_CARDS.map((card, idx) => (
            <div key={card.title} className={idx === 1 ? "md:-translate-y-3" : ""}>
              <SpotlightCard className="tillu-card-cosmic rounded-2xl p-3.5">
                <TiltCard
                  liftY={-10}
                  tiltStrength={7}
                  glowColor="rgba(216, 185, 120, 0.16)"
                  borderGlow={false}
                  className="rounded-2xl"
                >
                  <article className="group flex flex-col">
                    <Link
                      href={card.slug}
                      className="flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] rounded-2xl"
                    >
                      <ScrollReveal
                        direction={CARD_DIRECTIONS[idx % CARD_DIRECTIONS.length]}
                        delay={0.06 + idx * 0.1}
                      >
                        <GentleFloat amplitude={4} duration={5.2} delay={idx * 0.7}>
                          <ImageReveal
                            delay={0.04 + idx * 0.08}
                            className="overflow-hidden rounded-2xl bg-[#10102D] ring-1 ring-[#D8B978]/20 transition-all duration-300 group-hover:shadow-[0_14px_34px_rgba(112,65,190,0.24)] group-hover:ring-[#D8B978]/60"
                          >
                            <Image
                              src={card.image}
                              alt={card.title}
                              width={640}
                              height={400}
                              className="img-cinematic aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                            />
                          </ImageReveal>
                        </GentleFloat>
                      </ScrollReveal>
                      <h3 className="mt-5 font-heading text-xl font-bold text-[#F7F4FC] transition-colors group-hover:text-[#F0DCA9]">
                        <span className="tillu-link-underline">{card.title}</span>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#B8B6C8] transition-colors group-hover:text-[#F7F4FC]">
                        {card.description}
                      </p>
                    </Link>
                  </article>
                </TiltCard>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
