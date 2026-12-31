"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { REQUEST_DEMO_URL } from "@/config/site";
import {
  AnimatedGlow,
  CursorSpotlight,
  GentleFloat,
  MagneticButton,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { HeroWordDrop, SectionEyebrow } from "@/components/motion/Reveal";
import { ParallaxFrame } from "@/components/motion/ParallaxFrame";

const HERO_BULLETS = [
  "Immersive and life-like virtual venues",
  "Webinars, matchmaking and chat tools",
  "Powerful mobile event app",
  "Top-rated customer support",
];

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];
const HERO_WORDS = [
  "The",
  "Hybrid,",
  "In-Person",
  "&",
  "Virtual",
  "Event",
  "Platform",
  "All",
  "Event",
  "Organizers",
  "Love",
];

export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => { });
    }
  }, []);

  return (
    <CursorSpotlight color="rgba(216, 185, 120, 0.08)" radius={460}>
      <section className="tillu-bg-hero relative isolate overflow-hidden pt-8 pb-16 md:pt-12 md:pb-24 text-[#F7F4FC]">
        <div
          aria-hidden="true"
          className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_92%_88%_at_55%_44%,black_48%,transparent_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left Column */}
            <div className="lg:col-span-5">
              <div className="mb-4">
                <SectionEyebrow index="00" label="HYBRID · IN-PERSON · VIRTUAL" />
              </div>

              <HeroWordDrop
                words={HERO_WORDS}
                accentWords={["Virtual", "Organizers", "Love"]}
                className="font-heading text-[32px] sm:text-[38px] lg:text-[42px] font-bold leading-[1.2] tracking-tight text-[#F7F4FC]"
              />

              <motion.p
                initial={{ opacity: 1, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0.1, ease: EASE_SMOOTH }}
                className="mt-5 max-w-lg text-[15px] sm:text-base font-medium leading-relaxed text-[#B8B6C8]"
              >
                Tilu is an all-in-one hybrid, in-person and virtual events
                <br className="hidden sm:inline" /> platform that helps you host amazing events that
                delight
                <br className="hidden sm:inline" /> audiences.
              </motion.p>

              <ul className="mt-6 space-y-2.5">
                {HERO_BULLETS.map((bullet, idx) => (
                  <motion.li
                    key={bullet}
                    initial={{ opacity: 1, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.12 + idx * 0.035, ease: EASE_SMOOTH }}
                    whileHover={{ x: 4, transition: { duration: 0.18 } }}
                    className="flex items-center gap-3 text-sm sm:text-[15px] font-medium text-[#F7F4FC]"
                  >
                    <motion.span
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 18,
                        delay: 0.22 + idx * 0.05,
                      }}
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#AA874B] via-[#D8B978] to-[#F0DCA9] text-[#08091F]"
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </motion.span>
                    <span>{bullet}</span>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 1, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0.2, ease: EASE_SMOOTH }}
                className="mt-7"
              >
                <AnimatedGlow color="gold">
                  <MagneticButton strength={7} hoverScale={1.05}>
                    <a
                      href={REQUEST_DEMO_URL}
                      className="tillu-shimmer-btn btn-champagne-gold inline-flex min-h-[46px] items-center justify-center rounded-full px-8 py-3 text-sm font-bold text-[#08091F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091F]"
                    >
                      Request Demo
                    </a>
                  </MagneticButton>
                </AnimatedGlow>
              </motion.div>
            </div>

            {/* Right Column: Video Showcase with Clean Luxury Glass Frame */}
            <motion.div
              initial={{ opacity: 1, scale: 0.96, x: 14 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.42, delay: 0.08, ease: EASE_SMOOTH }}
              className="relative lg:col-span-7"
            >
              <ParallaxFrame offset={24}>
                <GentleFloat amplitude={6} duration={5.5}>
                  <TiltCard
                    liftY={-8}
                    tiltStrength={7}
                    glowColor="rgba(216, 185, 120, 0.18)"
                    className="card-sheen spotlight-surface rounded-[26px] transition-shadow duration-300 hover:shadow-[0_28px_68px_rgba(112,65,190,0.28)]"
                  >
                    <div className="relative overflow-hidden rounded-[26px] border border-[#D8B978]/25 bg-[#10102D] shadow-[0_20px_52px_rgba(5,6,18,0.7)] transition-colors duration-300 hover:border-[#D8B978]/65">
                      {/* Top Laser Shimmer Bar */}
                      <div
                        aria-hidden="true"
                        className="line-shimmer pointer-events-none absolute top-0 left-0 z-20 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#D8B978] to-[#BBA6EF]"
                      />
                      <video
                        ref={videoRef}
                        src="/videos/hero-intro.mp4"
                        poster="/images/hero-venue.jpg"
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        aria-label="Tillu platform intro video"
                        className="aspect-[4/3] w-full object-cover block"
                      />
                    </div>
                  </TiltCard>
                </GentleFloat>
              </ParallaxFrame>
            </motion.div>
          </div>

          {/* Animated Scroll Cue */}
          <div className="mt-10 hidden sm:flex justify-center" aria-hidden="true">
            <motion.div
              animate={prefersReduced ? undefined : { y: [0, 7, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="tillu-scroll-cue inline-flex items-center gap-1.5 rounded-full border border-[#D8B978]/25 bg-[#08091F]/80 px-3.5 py-1 text-[11px] font-mono-label text-[#D8B978]"
            >
              <span>SCROLL TO EXPLORE</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </motion.div>
          </div>
        </div>
      </section>
    </CursorSpotlight>
  );
}
