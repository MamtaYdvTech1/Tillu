"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Layers } from "lucide-react";

const LAYERED_CARDS = [
  {
    id: "exhibit",
    label: "3D Exhibition Hall",
    src: "/images/venue-exhibit-preview.png",
    alt: "Tillu 3D virtual exhibition hall with interactive sponsor booths",
    positionClass: "top-0 left-0 w-[74%] sm:w-[72%]",
    badgePositionClass: "bottom-2.5 left-3",
    enterInitial: { opacity: 0, x: -26, y: -48, scale: 1.08, rotate: -2.2 },
    enterDelay: 0.24,
  },
  {
    id: "auditorium",
    label: "Virtual Auditorium",
    src: "/images/venue-auditorium-preview.png",
    alt: "Tillu virtual auditorium keynote hall with live audience",
    positionClass: "right-0 bottom-0 w-[74%] sm:w-[72%]",
    badgePositionClass: "bottom-2.5 right-3",
    enterInitial: { opacity: 0, x: 34, y: 34, scale: 0.92, rotate: 2.2 },
    enterDelay: 0.06,
  },
] as const;

type LayerId = (typeof LAYERED_CARDS)[number]["id"];

/**
 * Interactive layered 3D image stack for the "You're In Professional's Hands"
 * showcase. Staggers the foreground exhibition hall down onto the auditorium
 * card ("ek ke upar ek") with cursor-driven depth separation and click/hover swap.
 */
export function ProfessionalsLayeredStack() {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeFront, setActiveFront] = useState<LayerId>("exhibit");
  const [hoveredCard, setHoveredCard] = useState<LayerId | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const springConfig = { stiffness: 190, damping: 24, mass: 0.7 };
  const mx = useSpring(rawX, springConfig);
  const my = useSpring(rawY, springConfig);

  const frontParallaxX = useTransform(mx, [-1, 1], [-12, 12]);
  const frontParallaxY = useTransform(my, [-1, 1], [-9, 9]);
  const backParallaxX = useTransform(mx, [-1, 1], [8, -8]);
  const backParallaxY = useTransform(my, [-1, 1], [6, -6]);
  const stageRotateY = useTransform(mx, [-1, 1], [-4.5, 4.5]);
  const stageRotateX = useTransform(my, [-1, 1], [4.5, -4.5]);
  const ambientSpot = useMotionTemplate`radial-gradient(280px circle at ${spotX}% ${spotY}%, rgba(216, 185, 120, 0.18), rgba(187, 166, 239, 0.12) 45%, transparent 72%)`;

  const effectiveFront = hoveredCard ?? activeFront;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === "touch") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(Math.max(-1, Math.min(1, nx)));
    rawY.set(Math.max(-1, Math.min(1, ny)));
    spotX.set(((e.clientX - rect.left) / rect.width) * 100);
    spotY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setHoveredCard(null);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={prefersReduced ? undefined : { perspective: 1150 }}
      className="relative mx-auto w-full max-w-[560px] select-none"
    >
      {/* Decorative architectural glass plates tucked cleanly behind the stack */}
      <div
        aria-hidden="true"
        className="tillu-orb-drift pointer-events-none absolute top-[18%] -left-2 h-24 w-24 rounded-2xl border border-[#C9A7FF]/30 bg-[#351064]/35 backdrop-blur-xs sm:h-32 sm:w-32"
      />
      <div
        aria-hidden="true"
        className="tillu-orb-drift pointer-events-none absolute right-2 bottom-[14%] h-24 w-28 rounded-2xl border border-[#D8B978]/30 bg-[#2A0557]/35 backdrop-blur-xs sm:h-32 sm:w-36"
      />

      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX: stageRotateX,
                rotateY: stageRotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative aspect-[16/10.8] w-full"
      >
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ background: ambientSpot }}
            className="pointer-events-none absolute inset-0 z-0 rounded-3xl"
          />
        )}

        {LAYERED_CARDS.map((card) => {
          const isFront = effectiveFront === card.id;
          const cardX = prefersReduced ? 0 : isFront ? frontParallaxX : backParallaxX;
          const cardY = prefersReduced ? 0 : isFront ? frontParallaxY : backParallaxY;
          const canObserveViewport =
            typeof window === "undefined" || typeof IntersectionObserver !== "undefined";

          return (
            <motion.div
              key={card.id}
              initial={
                prefersReduced || !canObserveViewport
                  ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
                  : card.enterInitial
              }
              whileInView={
                canObserveViewport
                  ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
                  : undefined
              }
              viewport={canObserveViewport ? { once: true, amount: 0.2 } : undefined}
              transition={{
                duration: 0.72,
                delay: prefersReduced ? 0 : card.enterDelay,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                zIndex: isFront ? 20 : 10,
                x: cardX,
                y: cardY,
              }}
              className={`absolute ${card.positionClass}`}
            >
              <motion.button
                type="button"
                aria-label={`Bring ${card.label} preview to front`}
                aria-pressed={activeFront === card.id}
                onMouseEnter={() => setHoveredCard(card.id)}
                onFocus={() => setHoveredCard(card.id)}
                onBlur={() => setHoveredCard(null)}
                onClick={() => setActiveFront(card.id)}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        scale: isFront ? 1.02 : 0.96,
                        y: isFront ? -4 : 4,
                        opacity: isFront ? 1 : 0.92,
                      }
                }
                whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                transition={{
                  type: "spring",
                  stiffness: 250,
                  damping: 22,
                }}
                className={`card-sheen group relative block w-full cursor-pointer overflow-hidden rounded-2xl border bg-[#160326] text-left transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] ${
                  isFront
                    ? "border-[#D8B978]/65 shadow-[0_26px_54px_-12px_rgba(8,9,31,0.72),0_0_24px_rgba(216,185,120,0.22)]"
                    : "border-[#BBA6EF]/35 shadow-[0_18px_36px_-10px_rgba(8,9,31,0.5)] hover:border-[#D8B978]/50"
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={card.src}
                    alt={card.alt}
                    width={640}
                    height={400}
                    sizes="(max-width: 768px) 80vw, 440px"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120324]/75 via-transparent to-white/5 opacity-80 transition-opacity duration-300 group-hover:opacity-65"
                  />
                  <span
                    style={{ color: isFront ? "#F6E2AC" : "#F3EAFF" }}
                    className={`pointer-events-none absolute ${card.badgePositionClass} inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide backdrop-blur-md transition-colors sm:text-[11px] ${
                      isFront
                        ? "border-[#D8B978]/60 bg-[#14042A]/85"
                        : "border-white/30 bg-[#14042A]/85"
                    }`}
                  >
                    <Layers className="h-3 w-3 text-[#FFC400]" aria-hidden="true" />
                    {card.label}
                  </span>
                </div>
              </motion.button>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
