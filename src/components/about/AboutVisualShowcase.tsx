"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import { TiltCard } from "@/components/motion/MotionPrimitives";

const VISUAL_SPACES = [
  {
    id: "lobbies",
    title: "Attractive 3D Virtual Lobbies",
    description: "Welcome your attendees with a stunning animated Virtual Lobby.",
    image: "/images/about-lobby.jpg",
    alt: "Attractive 3D virtual event lobby with exhibition hall, networking lounge, and welcome desk",
  },
  {
    id: "auditoriums",
    title: "Virtual Auditoriums",
    description: "Host a series of webinars via an immersive virtual presentation hall.",
    image: "/images/about-auditorium.png",
    alt: "Virtual auditorium for live keynotes, webinars, and audience engagement",
  },
  {
    id: "booths",
    title: "Interactive Exhibitor Booths",
    description:
      "Setup content-rich virtual booths that display videos, images, presentations, podcasts, job listings & more.",
    image: "/images/about-booths.png",
    alt: "Interactive 3D exhibitor booths inside the virtual exhibition hall",
  },
] as const;

export function AboutVisualShowcase() {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<(typeof VISUAL_SPACES)[number]["id"]>("lobbies");
  const [paused, setPaused] = useState(false);
  const activeSpace = VISUAL_SPACES.find((s) => s.id === activeId) ?? VISUAL_SPACES[0];

  useEffect(() => {
    if (paused || prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveId((current) => {
        const idx = VISUAL_SPACES.findIndex((s) => s.id === current);
        return VISUAL_SPACES[(idx + 1) % VISUAL_SPACES.length].id;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, prefersReduced]);

  return (
    <section
      className="relative isolate overflow-hidden py-14 md:py-20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        aria-hidden="true"
        className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_45%,black_46%,transparent_100%)]"
      />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <AnimatedHeading
            as="h2"
            className="font-heading text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-tight text-white"
          >
            Visually Stunning, Memorably Epic
          </AnimatedHeading>
          <ScrollReveal direction="up" delay={0.14}>
            <p className="mt-3 text-sm sm:text-[15px] font-medium leading-relaxed text-[#E6DAFF]">
              Stop Boring Audiences With Events That Look The Same. We Offer 3D Visual Designs &amp;
              Animations That Make You Stand Out &amp; Make Your Sponsors Dazzle.
            </p>
          </ScrollReveal>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Vertical Showcase Tabs */}
          <div
            role="tablist"
            aria-label="3D virtual event environments"
            className="flex flex-col gap-4 lg:col-span-4"
          >
            {VISUAL_SPACES.map((space) => {
              const isActive = space.id === activeId;
              return (
                <motion.button
                  key={space.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(space.id)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.18 }}
                  className={`relative rounded-xl px-6 py-5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] ${
                    isActive
                      ? "text-[#08091F]"
                      : "bg-[#210B42]/60 border border-[#D8B978]/15 text-[#B8B6C8] hover:bg-[#32105E]/80 hover:text-[#F7F4FC]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="about-visual-active-tab"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#AA874B] via-[#D8B978] to-[#F0DCA9] shadow-[0_12px_30px_rgba(216,185,120,0.22)]"
                    />
                  )}
                  <span
                    className={`relative z-10 block font-heading text-sm sm:text-[15px] font-bold ${
                      isActive ? "text-[#08091F]" : "text-[#F7F4FC]"
                    }`}
                  >
                    {space.title}
                  </span>
                  <span
                    className={`relative z-10 mt-1.5 block text-xs sm:text-[13px] leading-relaxed ${
                      isActive ? "text-[#210B42]" : "text-[#B8B6C8]"
                    }`}
                  >
                    {space.description}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Framed 3D Preview Panel */}
          <div className="lg:col-span-8">
            <motion.div
              key={activeSpace.id}
              initial={{ opacity: 0.25, y: 12, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard liftY={-4} tiltStrength={4} className="rounded-2xl">
                <Image
                  src={activeSpace.image}
                  alt={activeSpace.alt}
                  width={960}
                  height={580}
                  className="h-auto w-full"
                />
              </TiltCard>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
