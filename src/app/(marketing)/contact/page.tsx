import type { Metadata } from "next";
import Image from "next/image";
import { Mail, MapPin, Smartphone } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { TestimonialSection } from "@/components/homepage/TestimonialSection";
import { FinalCtaSection } from "@/components/homepage/FinalCtaSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  AmbientBackgroundGlow,
  GentleFloat,
  GentlePulse,
  ImageReveal,
  TiltCard,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Event Technology To Elevate Any Experience. Reach out to Tillu in the UK or India for virtual, hybrid, and in-person event platforms.",
};

const CONTACT_HIGHLIGHT_CARDS = [
  {
    line1: "Virtual",
    line2: "Events",
    description:
      "Immerse your global audience into a highly interactive Tillu virtual events. Featuring best-in-class networking, engagement and 5-star customer service!",
  },
  {
    line1: "Hybrid",
    line2: "Events",
    description:
      "Create seamless cross-channel experiences for onsite and online attendees through the Tillu's mobile event app and hybrid event platform.",
  },
] as const;

export default function ContactPage() {
  return (
    <div className="overflow-x-clip">
      {/* Top Heading & Split Showcase */}
      <section className="relative isolate overflow-hidden pt-10 pb-10 md:pt-14 md:pb-12">
        <div
          aria-hidden="true"
          className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_45%,black_48%,transparent_100%)]"
        />
        <div className="relative z-10 mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <AnimatedHeading
              as="h1"
              className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#FFC400]"
            >
              Event Technology To Elevate Any Experience
            </AnimatedHeading>
            <ScrollReveal direction="up" delay={0.14}>
              <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-[15px] font-bold leading-relaxed text-[#EFE7FF]">
                Whether you&apos;re hosting events online, onsite or both, Tillu offers a
                customizable event platform and solutions to make your events awesome.
              </p>
            </ScrollReveal>
          </div>

          <div className="mt-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <ImageReveal delay={0.08}>
                <GentleFloat amplitude={5} duration={5.4}>
                  <TiltCard liftY={-7} tiltStrength={6}>
                    <Image
                      src="/images/contact-hero.png"
                      alt="Tillu virtual and hybrid event platform presenter with live video lobby and chat preview"
                      width={730}
                      height={470}
                      priority
                      className="mx-auto h-auto w-full max-w-[520px]"
                    />
                  </TiltCard>
                </GentleFloat>
              </ImageReveal>
            </div>

            <div className="flex flex-col gap-9 pt-4 lg:col-span-6">
              {CONTACT_HIGHLIGHT_CARDS.map((card, idx) => (
                <ScrollReveal key={card.line1} direction="left" delay={0.12 + idx * 0.14}>
                  <TiltCard liftY={-8} tiltStrength={6.5} glowColor="rgba(255, 196, 0, 0.22)" className="rounded-2xl">
                    <div className="tillu-card-cosmic relative rounded-2xl px-7 pt-9 pb-6 text-center">
                      <div className="tillu-preserve-dark mx-auto -mt-16 mb-3 inline-block rounded-xl border border-[#FFC400]/55 bg-[#2A0557] px-6 py-1.5 shadow-[0_8px_22px_rgba(10,1,24,0.45)]">
                        <h2 className="font-heading text-lg sm:text-xl font-bold leading-tight text-[#FFC400]">
                          {card.line1}
                          <br />
                          {card.line2}
                        </h2>
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[#E4D7FF]">
                        {card.description}
                      </p>
                    </div>
                  </TiltCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Us Form & Soft Lavender Office Details */}
      <section className="relative isolate overflow-hidden py-10 md:py-14">
        <div className="relative z-10 mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-8">
          <AnimatedHeading
            as="h2"
            className="text-center font-heading text-3xl sm:text-[36px] font-bold tracking-tight text-white"
          >
            Contact Us
          </AnimatedHeading>

          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <ScrollReveal direction="right" delay={0.08} className="lg:col-span-6">
              <ContactForm />
            </ScrollReveal>

            <ScrollReveal direction="left" delay={0.14} className="lg:col-span-6">
              <TiltCard liftY={-4} tiltStrength={4} glowColor="rgba(255, 196, 0, 0.2)" className="rounded-t-[44px] rounded-br-[44px]">
                <div className="tillu-card-cosmic relative overflow-hidden rounded-t-[44px] rounded-br-[44px] px-7 py-9 sm:px-10 sm:py-11">
                  <AmbientBackgroundGlow variant="dark-purple" />

                  <ul className="relative z-10 space-y-6">
                    <li className="group flex items-start gap-4">
                      <GentlePulse delay={0} duration={2.8} scale={1.08}>
                        <Smartphone
                          className="mt-1 h-5 w-5 shrink-0 text-[#FFC400] transition-transform duration-200 group-hover:scale-110"
                          aria-hidden="true"
                        />
                      </GentlePulse>
                      <div>
                        <p className="text-xs text-[#C9A7FF]">Give us a call</p>
                        <a
                          href={`tel:${SITE_CONFIG.phone.replace(/[^+\d]/g, "")}`}
                          className="tillu-link-underline mt-0.5 inline-block text-sm font-bold text-white hover:text-[#FFC400]"
                        >
                          {SITE_CONFIG.phone}
                        </a>
                      </div>
                    </li>

                    <li className="group flex items-start gap-4">
                      <GentlePulse delay={0.5} duration={2.8} scale={1.08}>
                        <Mail
                          className="mt-1 h-5 w-5 shrink-0 text-[#FFC400] transition-transform duration-200 group-hover:scale-110"
                          aria-hidden="true"
                        />
                      </GentlePulse>
                      <div>
                        <p className="text-xs text-[#C9A7FF]">Send us an email</p>
                        <a
                          href={`mailto:${SITE_CONFIG.email}`}
                          className="tillu-link-underline mt-0.5 inline-block text-sm font-bold text-white hover:text-[#FFC400]"
                        >
                          {SITE_CONFIG.email}
                        </a>
                      </div>
                    </li>

                    <li className="group flex items-start gap-4">
                      <GentlePulse delay={1} duration={2.8} scale={1.08}>
                        <MapPin
                          className="mt-1 h-5 w-5 shrink-0 text-[#FFC400] transition-transform duration-200 group-hover:scale-110"
                          aria-hidden="true"
                        />
                      </GentlePulse>
                      <div>
                        <p className="text-xs text-[#C9A7FF]">UK</p>
                        <p className="mt-0.5 text-xs sm:text-[13px] font-bold leading-relaxed text-[#EFE7FF]">
                          Slington House, Basingstoke, RG24 8PH
                          <br />
                          Cumberland House, Southampton, SO15 2BG.
                        </p>
                      </div>
                    </li>

                    <li className="group flex items-start gap-4">
                      <GentlePulse delay={1.5} duration={2.8} scale={1.08}>
                        <MapPin
                          className="mt-1 h-5 w-5 shrink-0 text-[#FFC400] transition-transform duration-200 group-hover:scale-110"
                          aria-hidden="true"
                        />
                      </GentlePulse>
                      <div>
                        <p className="text-xs text-[#C9A7FF]">India</p>
                        <p className="mt-0.5 text-xs sm:text-[13px] font-bold leading-relaxed text-[#EFE7FF]">
                          Row House 20, Old Golden Nest, Phase-III,
                          <br />
                          Mira Bhayandar Road, Bhayandar-East,
                          <br />
                          Thane 401105. Maharashtra India.
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>
              </TiltCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Interactive Hampshire / UK Office Region Map */}
      <section className="tillu-cosmic-section py-6 md:py-10" aria-label="Office location map">
        <div className="mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="zoom">
            <TiltCard liftY={-4} tiltStrength={2.5} glowColor="rgba(255, 196, 0, 0.18)" className="rounded-2xl">
              <div className="tillu-card-cosmic overflow-hidden rounded-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A7FF]/20 px-5 py-3 text-xs text-[#EFE7FF]">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#FFC400]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    UK &amp; India Regional Hubs — Hampshire &amp; Maharashtra
                  </span>
                  <a
                    href="https://maps.google.com/?q=Winchester+Hampshire+UK"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#C9A7FF] hover:text-[#FFC400] underline underline-offset-4"
                  >
                    Open in Google Maps
                  </a>
                </div>
                <div className="relative bg-[#16022F]">
                  <iframe
                    title="Tillu UK Offices Location Map"
                    src="https://maps.google.com/maps?q=Winchester%20Hampshire%20UK&t=&z=10&ie=UTF8&iwloc=&output=embed"
                    width="1060"
                    height="260"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-[240px] sm:h-[270px] w-full border-0 brightness-[0.86] contrast-[1.08] hue-rotate-[215deg] invert-[0.92]"
                  />
                </div>
              </div>
            </TiltCard>
          </ScrollReveal>
        </div>
      </section>

      {/* Bottom 3-Card Testimonial, CTA & Newsletter */}
      <TestimonialSection showAll />
      <FinalCtaSection />
      <NewsletterSection />
    </div>
  );
}
