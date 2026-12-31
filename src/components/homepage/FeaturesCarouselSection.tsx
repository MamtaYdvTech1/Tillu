"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FEATURE_CAROUSEL_ITEMS } from "@/config/site";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  MagneticButton,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { SectionEyebrow } from "@/components/motion/Reveal";

const AUTOPLAY_INTERVAL_MS = 2500;
const TRANSITION_DURATION_MS = 700;
const EXTENDED_ITEMS = [
  ...FEATURE_CAROUSEL_ITEMS,
  ...FEATURE_CAROUSEL_ITEMS,
  ...FEATURE_CAROUSEL_ITEMS,
];

function getCardsPerView(): number {
  if (typeof window === "undefined") return 3;
  if (window.innerWidth < 640) return 1;
  if (window.innerWidth < 1024) return 2;
  return 3;
}

export function FeaturesCarouselSection() {
  const total = FEATURE_CAROUSEL_ITEMS.length;
  const [trackIndex, setTrackIndex] = useState<number>(total);
  const [isAnimating, setIsAnimating] = useState(true);
  const [interactionTick, setInteractionTick] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(3);
  const [statusMessage, setStatusMessage] = useState("");
  const prefersReduced = useReducedMotion();
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  const activeDot = ((trackIndex % total) + total) % total;
  const stepPercent = 100 / cardsPerView;

  useEffect(() => {
    const updateCardsPerView = () => setCardsPerView(getCardsPerView());
    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView);
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  const normalizeBoundary = useCallback(() => {
    setTrackIndex((current) => {
      if (current < total * 2 && current >= total) return current;
      const normalized = total + (((current % total) + total) % total);
      setIsAnimating(false);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
      return normalized;
    });
  }, [total]);

  const stepSlide = useCallback(
    (delta: number, announce = true) => {
      setIsAnimating(true);
      if (announce) {
        setInteractionTick((t) => t + 1);
      }
      setTrackIndex((prev) => {
        const rawNext = prev + delta;
        const maxBound = total * 2 + (total - 1);
        const boundedNext =
          rawNext > maxBound
            ? total + (rawNext % total)
            : rawNext < 1
              ? total + (((rawNext % total) + total) % total)
              : rawNext;
        if (announce) {
          const itemIdx = ((boundedNext % total) + total) % total;
          setStatusMessage(
            `Slide ${itemIdx + 1} of ${total}: ${FEATURE_CAROUSEL_ITEMS[itemIdx].title}`
          );
        }
        return boundedNext;
      });
    },
    [total]
  );

  const goToDot = useCallback(
    (dotIndex: number) => {
      const bounded = ((dotIndex % total) + total) % total;
      setIsAnimating(true);
      setInteractionTick((t) => t + 1);
      setTrackIndex(total + bounded);
      setStatusMessage(
        `Slide ${bounded + 1} of ${total}: ${FEATURE_CAROUSEL_ITEMS[bounded].title}`
      );
    },
    [total]
  );

  // Continuously auto-slide without pausing on hover (respects reduced motion)
  useEffect(() => {
    if (total <= 1 || prefersReduced) return;
    const timer = window.setInterval(() => {
      stepSlide(1, false);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [stepSlide, total, interactionTick, prefersReduced]);

  // Fallback boundary normalization in case transitionend doesn't fire (e.g. background tab)
  useEffect(() => {
    if (trackIndex < total * 2 && trackIndex >= total) return;
    const fallbackTimer = window.setTimeout(normalizeBoundary, TRANSITION_DURATION_MS + 50);
    return () => window.clearTimeout(fallbackTimer);
  }, [trackIndex, total, normalizeBoundary]);

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (trackIndex >= total * 2 || trackIndex < total) {
      normalizeBoundary();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepSlide(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepSlide(-1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragStartX.current = e.clientX;
    didDrag.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = dragStartX.current - e.clientX;
    dragStartX.current = null;
    if (Math.abs(delta) > 40) {
      didDrag.current = true;
      stepSlide(delta > 0 ? 1 : -1);
    }
  };

  return (
    <section
      className="tillu-bg-features relative isolate overflow-x-clip py-14 md:py-20"
      aria-roledescription="carousel"
      aria-label="Tillu platform features"
      onKeyDown={handleKeyDown}
    >
      <div aria-hidden="true" className="tillu-section-divider pointer-events-none absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_92%_85%_at_50%_44%,black_46%,transparent_100%)]"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3">
            <SectionEyebrow index="02" label="PLATFORM SUITE" />
          </div>
          <AnimatedHeading
            as="h2"
            className="font-heading text-2xl sm:text-3xl font-bold leading-snug text-[#F7F4FC]"
          >
            Deliver the Best Hybrid, In-Person & Virtual Event Experiences
          </AnimatedHeading>
          <ScrollReveal direction="up" delay={0.12}>
            <p className="mt-2.5 text-sm sm:text-base text-[#BBA6EF]">
              No matter what type of event you are organizing, we have you covered!
            </p>
          </ScrollReveal>
        </div>

        {/* Top-right Navigation Controls */}
        <ScrollReveal direction="up" delay={0.08} className="mt-6 flex items-center justify-end gap-3">
          <MagneticButton strength={5} hoverScale={1.08}>
            <button
              type="button"
              onClick={() => stepSlide(-1)}
              aria-label="Previous feature slide"
              className="tillu-carousel-arrow inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#10102D] text-[#D8B978] shadow-sm transition-all hover:bg-gradient-to-br hover:from-[#AA874B] hover:via-[#D8B978] hover:to-[#F0DCA9] hover:text-[#08091F] hover:shadow-[0_6px_22px_rgba(216,185,120,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          </MagneticButton>
          <MagneticButton strength={5} hoverScale={1.08}>
            <button
              type="button"
              onClick={() => stepSlide(1)}
              aria-label="Next feature slide"
              className="tillu-carousel-arrow inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#10102D] text-[#D8B978] shadow-sm transition-all hover:bg-gradient-to-br hover:from-[#AA874B] hover:via-[#D8B978] hover:to-[#F0DCA9] hover:text-[#08091F] hover:shadow-[0_6px_22px_rgba(216,185,120,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </MagneticButton>
        </ScrollReveal>
      </div>

      {/* Full-bleed Edge-Peeking Multi-Card Slider */}
      <div
        className="relative z-10 mt-5 w-full overflow-hidden touch-pan-y select-none [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartX.current = null;
        }}
      >
        <div className="mx-auto w-[84%] sm:w-[90%] lg:w-[86%] max-w-7xl">
          <div
            data-testid="feature-slider-track"
            onTransitionEnd={handleTransitionEnd}
            className={`flex will-change-transform ${isAnimating
              ? "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "transition-none"
              }`}
            style={{ transform: `translateX(-${trackIndex * stepPercent}%)` }}
          >
            {EXTENDED_ITEMS.map((item, idx) => {
              const isVisibleInWindow =
                idx >= trackIndex && idx < trackIndex + cardsPerView;
              return (
                <article
                  key={`${item.id}-${idx}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${((idx % total) + total) % total + 1} of ${total}: ${item.title}`}
                  aria-hidden={!isVisibleInWindow}
                  className="w-full sm:w-1/2 lg:w-1/3 shrink-0 px-2.5 sm:px-3 lg:px-3.5"
                >
                  <TiltCard
                    liftY={-11}
                    tiltStrength={8}
                    glowColor="rgba(216, 185, 120, 0.18)"
                    className="tillu-card-cosmic card-sheen spotlight-surface rounded-2xl p-3.5"
                  >
                    <Link
                      href={item.href}
                      tabIndex={isVisibleInWindow ? 0 : -1}
                      draggable={false}
                      onClick={(e) => {
                        if (didDrag.current) {
                          e.preventDefault();
                          didDrag.current = false;
                        }
                      }}
                      className="group block focus-visible:outline-none"
                    >
                      <div className="overflow-hidden rounded-2xl bg-[#10102D] ring-1 ring-[#D8B978]/20 transition-all duration-300 group-hover:shadow-[0_12px_30px_rgba(112,65,190,0.22)] group-hover:ring-[#D8B978]/60">
                        <Image
                          src={item.image}
                          alt={item.title}
                          width={640}
                          height={400}
                          draggable={false}
                          className="img-cinematic aspect-[16/10] w-full object-cover block transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                      </div>
                      <h3 className="mt-4 font-heading text-lg sm:text-xl font-bold text-[#F7F4FC] transition-colors group-hover:text-[#F0DCA9]">
                        <span className="tillu-link-underline">{item.title}</span>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#B8B6C8] transition-colors group-hover:text-[#F7F4FC]">
                        {item.description}
                      </p>
                    </Link>
                  </TiltCard>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Accessible Marker Dots */}
      <nav
        aria-label="Choose a feature slide"
        className="relative z-10 mt-7 flex items-center justify-center gap-2"
      >
        {FEATURE_CAROUSEL_ITEMS.map((item, idx) => {
          const isActive = idx === activeDot;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Go to slide ${idx + 1}: ${item.title}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => goToDot(idx)}
              className="flex h-6 items-center justify-center px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#54238A] rounded-full"
            >
              <span
                className={`block h-2.5 rounded-full transition-all duration-300 ${isActive
                  ? "w-7 bg-[#D8B978] ring-2 ring-[#D8B978]/35"
                  : "w-2.5 bg-[#BBA6EF]/35 hover:bg-[#BBA6EF]/65"
                  }`}
              />
            </button>
          );
        })}
      </nav>

      <p className="visually-hidden" role="status" aria-live="polite">
        {statusMessage}
      </p>
    </section>
  );
}
