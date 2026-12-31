"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { VENUE_TABS } from "@/config/site";
import { AnimatedHeading, AnimatedText } from "@/components/ui/ScrollReveal";
import {
  MagneticButton,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { SectionEyebrow } from "@/components/motion/Reveal";

export interface VenuePreviewTab {
  id: string;
  label: string;
  title: string;
  image: string;
}

export function VenuePreviewSection({
  tabs = VENUE_TABS,
  variant = "homepage",
}: {
  tabs?: readonly VenuePreviewTab[];
  variant?: "homepage" | "gallery";
}) {
  const isGallery = variant === "gallery";
  const [selectedId, setSelectedId] = useState<string>(tabs[0].id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const layoutGroupId = useId();

  const selectedTab = tabs.find((t) => t.id === selectedId) ?? tabs[0];

  const selectTab = (index: number) => {
    const target = tabs[index];
    if (!target) return;
    setSelectedId(target.id);
    const btn = tabRefs.current[index];
    if (btn) {
      btn.focus();
      btn.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectTab((index + 1) % tabs.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectTab((index - 1 + tabs.length) % tabs.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectTab(0);
    } else if (e.key === "End") {
      e.preventDefault();
      selectTab(tabs.length - 1);
    }
  };

  return (
    <section
      className={
        isGallery
          ? "tillu-bg-venue tillu-cosmic-section pt-10 pb-12 md:pt-14 md:pb-16"
          : "tillu-bg-venue tillu-cosmic-section py-16 md:py-24"
      }
    >
      <div
        className={
          isGallery
            ? "mx-auto w-full px-0 sm:px-2 lg:px-4"
            : "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
        }
      >
        <div
          className={
            isGallery
              ? "tillu-glass-panel relative isolate overflow-hidden rounded-tl-[68px] sm:rounded-tl-[115px] px-4 pt-16 pb-14 sm:px-10 sm:pt-20 sm:pb-16"
              : "tillu-glass-panel relative isolate overflow-hidden rounded-tl-[56px] sm:rounded-tl-[84px] rounded-tr-3xl rounded-b-3xl px-5 py-14 sm:px-12 sm:py-20 md:px-20 md:py-24"
          }
        >
          <div
            aria-hidden="true"
            className="line-shimmer pointer-events-none absolute top-0 left-0 z-10 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#D8B978] to-[#BBA6EF]"
          />
          <div
            aria-hidden="true"
            className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_46%,black_46%,transparent_100%)]"
          />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            {!isGallery && (
              <div className="mb-3">
                <SectionEyebrow index="03" label="VIRTUAL VENUES" />
              </div>
            )}
            <AnimatedHeading
              as="h2"
              delay={0.04}
              className={`font-heading font-bold tracking-tight ${
                isGallery
                  ? "text-3xl sm:text-4xl lg:text-[42px] text-[#D8B978]"
                  : "text-2xl sm:text-3xl md:text-[34px] text-[#F7F4FC]"
              }`}
            >
              Elevate Audience Engagement
            </AnimatedHeading>
            <AnimatedText
              delay={0.12}
              className={`mt-4 ${
                isGallery
                  ? "text-base sm:text-[17px] font-bold text-[#F7F4FC]"
                  : "text-sm sm:text-base font-medium text-[#BBA6EF]"
              }`}
            >
              Host a feature-packed event that delights and engages your audience.
            </AnimatedText>
          </div>

          <div
            className={
              isGallery
                ? "tillu-card-cosmic relative z-10 mx-auto mt-12 max-w-[1040px] rounded-2xl px-6 py-10 sm:px-14 sm:py-12"
                : "tillu-card-cosmic relative z-10 mx-auto mt-12 max-w-4xl rounded-3xl px-6 py-9 sm:px-12 sm:py-12 md:px-16 md:py-14"
            }
          >
            {/* Horizontal Pill Tablist with Shared-Layout Gold Active Indicator */}
            <div
              role="tablist"
              aria-label="Virtual venue environments"
              className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-3 sm:gap-4 overflow-x-auto pb-2 sm:pb-0 scrollbar-none"
            >
              {tabs.map((tab, idx) => {
                const isSelected = tab.id === selectedId;
                return (
                  <MagneticButton key={tab.id} strength={3} hoverScale={1.04} className="shrink-0">
                    <button
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      id={`venue-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => selectTab(idx)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                      className={`relative min-h-[42px] rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] ${
                        isGallery
                          ? "px-7 py-2.5 text-sm font-bold"
                          : "px-5 py-2 text-xs sm:text-sm font-semibold"
                      } ${
                        isSelected
                          ? "text-[#08091F]"
                          : "border border-[#D8B978]/20 bg-[#10102D]/85 text-[#F7F4FC] hover:border-[#D8B978]/55 hover:bg-[#32105E] hover:text-[#F0DCA9]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId={`venue-pill-${layoutGroupId}`}
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#AA874B] via-[#D8B978] to-[#F0DCA9] shadow-[0_6px_22px_rgba(216,185,120,0.3)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  </MagneticButton>
                );
              })}
            </div>

            {/* Interactive Environment Preview Panel */}
            <div
              role="tabpanel"
              aria-labelledby={`venue-tab-${selectedTab.id}`}
              tabIndex={0}
              className="mt-8 sm:mt-11 sm:px-6 md:px-10 focus-visible:outline-none"
            >
              <motion.div
                key={selectedTab.id}
                initial={{
                  opacity: 0.2,
                  y: 14,
                  scale: 0.97,
                  clipPath: "inset(3% 0% 3% 0%)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  clipPath: "inset(0% 0% 0% 0%)",
                }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <TiltCard
                  liftY={-5}
                  tiltStrength={4}
                  glowColor="rgba(216, 185, 120, 0.16)"
                  className="rounded-2xl"
                >
                  <div className="tillu-venue-frame group rounded-2xl border border-[#D8B978]/20 bg-[#10102D]/90 p-3 sm:p-5 md:p-6 shadow-[0_16px_42px_rgba(5,6,18,0.55)] transition-all duration-300 hover:border-[#D8B978]/55">
                    <div className="tillu-venue-frame-inner overflow-hidden rounded-xl bg-[#08091F] ring-1 ring-[#BBA6EF]/18 transition-all duration-300 group-hover:ring-[#D8B978]/55">
                      <Image
                        src={selectedTab.image}
                        alt={`${selectedTab.title} preview inside Tillu virtual venue`}
                        width={1200}
                        height={675}
                        className="aspect-[16/9] w-full object-cover block transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
