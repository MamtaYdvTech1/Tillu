"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Bell, Box, CalendarDays, LayoutGrid, Video } from "lucide-react";

interface OrbitItem {
  id: string;
  label: string;
  positionClass: string;
  sphereClass: string;
  Icon: typeof Bell;
}

const OUTER_ORBIT_ITEMS: OrbitItem[] = [
  {
    id: "video",
    label: "Live HD Broadcasts",
    positionClass: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2",
    sphereClass:
      "border-[#BBA6EF]/55 bg-gradient-to-br from-[#8060C9] via-[#54238A] to-[#210B42] text-[#F7F4FC] shadow-[0_0_26px_rgba(128,96,201,0.58)]",
    Icon: Video,
  },
  {
    id: "booths",
    label: "3D Exhibition Booths",
    positionClass: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
    sphereClass:
      "border-[#D8B978]/60 bg-gradient-to-br from-[#6B3FA0] via-[#3B126E] to-[#160326] text-[#F0DCA9] shadow-[0_0_26px_rgba(216,185,120,0.4)]",
    Icon: LayoutGrid,
  },
];

const INNER_ORBIT_ITEMS: OrbitItem[] = [
  {
    id: "alerts",
    label: "Real-Time Engagement",
    positionClass: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2",
    sphereClass:
      "border-[#F0DCA9]/75 bg-gradient-to-br from-[#F0DCA9] via-[#D8B978] to-[#AA874B] text-[#08091F] shadow-[0_0_26px_rgba(216,185,120,0.55)]",
    Icon: Bell,
  },
  {
    id: "agenda",
    label: "Dynamic Event Agenda",
    positionClass: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2",
    sphereClass:
      "border-[#BBA6EF]/55 bg-gradient-to-br from-[#9575DE] via-[#54238A] to-[#2A0557] text-[#F7F4FC] shadow-[0_0_24px_rgba(187,166,239,0.48)]",
    Icon: CalendarDays,
  },
];

const OUTER_DURATION = 22;
const INNER_DURATION = 16;

/**
 * Continuous counter-rotating 3D orbital constellation positioned beside the
 * "Want To Know More?!" CTA banner. Icons orbit smoothly 360° around the
 * radiant 3D core while counter-rotating internally to stay level.
 */
export function OrbitalShowcaseWidget() {
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeLabel, setActiveLabel] = useState<string>("Interactive 3D Event Suite");

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const tiltX = useSpring(useTransform(rawY, [-1, 1], [8, -8]), { stiffness: 180, damping: 24 });
  const tiltY = useSpring(useTransform(rawX, [-1, 1], [-8, 8]), { stiffness: 180, damping: 24 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === "touch") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    rawX.set(Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)));
    rawY.set(Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setActiveLabel("Interactive 3D Event Suite");
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={prefersReduced ? undefined : { perspective: 950 }}
      className="relative mx-auto flex w-full max-w-[320px] flex-col items-center select-none"
    >
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX: tiltX,
                rotateY: tiltY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative h-[264px] w-[264px] sm:h-[296px] sm:w-[296px]"
      >
        {/* Ambient cosmic radial halo behind the constellation */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(216,185,120,0.22)_0%,rgba(128,96,201,0.18)_48%,transparent_72%)] blur-xl"
        />

        {/* Inclined 3D Saturn Rings + Orbiting Spark Particles */}
        <svg
          viewBox="0 0 360 360"
          aria-hidden="true"
          className="orbital-spin pointer-events-none absolute inset-0 h-full w-full opacity-90"
        >
          <defs>
            <linearGradient id="orb-gold-trail" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F0DCA9" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#D8B978" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#BBA6EF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <ellipse
            cx="180"
            cy="180"
            rx="154"
            ry="64"
            transform="rotate(-26 180 180)"
            fill="none"
            stroke="url(#orb-gold-trail)"
            strokeWidth="1.5"
          />
          <circle cx="326" cy="180" r="4" fill="#F0DCA9" />
          <circle cx="66" cy="272" r="2.8" fill="#F7F4FC" />
        </svg>

        <svg
          viewBox="0 0 360 360"
          aria-hidden="true"
          className="orbital-spin-reverse pointer-events-none absolute inset-0 h-full w-full opacity-80"
        >
          <ellipse
            cx="180"
            cy="180"
            rx="142"
            ry="58"
            transform="rotate(32 180 180)"
            fill="none"
            stroke="#BBA6EF"
            strokeOpacity="0.42"
            strokeWidth="1.2"
            strokeDasharray="5 6"
          />
          <circle cx="298" cy="112" r="3.5" fill="#BBA6EF" />
          <circle cx="82" cy="252" r="3.5" fill="#D8B978" />
        </svg>

        {/* Outer Orbit Ring (Clockwise 360° continuous rotation) */}
        <motion.div
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={
            prefersReduced
              ? undefined
              : { duration: OUTER_DURATION, repeat: Infinity, ease: "linear" }
          }
          className="absolute inset-4 rounded-full border border-[#BBA6EF]/25 shadow-[inset_0_0_24px_rgba(187,166,239,0.08)]"
        >
          {/* Sweeping luminous arc accent on outer ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[1px] rounded-full border border-transparent border-t-[#D8B978]/70 border-r-[#BBA6EF]/40"
          />

          {OUTER_ORBIT_ITEMS.map(({ id, label, positionClass, sphereClass, Icon }) => (
            <div key={id} className={`absolute ${positionClass} z-20`}>
              <motion.div
                animate={prefersReduced ? undefined : { rotate: -360 }}
                transition={
                  prefersReduced
                    ? undefined
                    : { duration: OUTER_DURATION, repeat: Infinity, ease: "linear" }
                }
              >
                <button
                  type="button"
                  aria-label={label}
                  onMouseEnter={() => setActiveLabel(label)}
                  onFocus={() => setActiveLabel(label)}
                  onClick={() => setActiveLabel(label)}
                  className={`inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border backdrop-blur-xs transition-transform duration-300 hover:scale-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0DCA9] ${sphereClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </button>
              </motion.div>
            </div>
          ))}
        </motion.div>

        {/* Inner Orbit Ring (Counter-clockwise -360° continuous rotation) */}
        <motion.div
          animate={prefersReduced ? undefined : { rotate: -360 }}
          transition={
            prefersReduced
              ? undefined
              : { duration: INNER_DURATION, repeat: Infinity, ease: "linear" }
          }
          className="absolute inset-[54px] rounded-full border border-[#D8B978]/30 shadow-[inset_0_0_20px_rgba(216,185,120,0.08)]"
        >
          {INNER_ORBIT_ITEMS.map(({ id, label, positionClass, sphereClass, Icon }) => (
            <div key={id} className={`absolute ${positionClass} z-20`}>
              <motion.div
                animate={prefersReduced ? undefined : { rotate: 360 }}
                transition={
                  prefersReduced
                    ? undefined
                    : { duration: INNER_DURATION, repeat: Infinity, ease: "linear" }
                }
              >
                <button
                  type="button"
                  aria-label={label}
                  onMouseEnter={() => setActiveLabel(label)}
                  onFocus={() => setActiveLabel(label)}
                  onClick={() => setActiveLabel(label)}
                  className={`inline-flex h-10 w-10 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur-xs transition-transform duration-300 hover:scale-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0DCA9] ${sphereClass}`}
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              </motion.div>
            </div>
          ))}
        </motion.div>

        {/* Central Radiant 3D Sphere Core */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={prefersReduced ? undefined : { scale: [1, 1.05, 1] }}
            transition={
              prefersReduced
                ? undefined
                : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
            }
            className="relative flex h-20 w-20 sm:h-22 sm:w-22 items-center justify-center rounded-full bg-gradient-to-br from-[#F7E7B8] via-[#D8B978] to-[#9E7835] text-[#08091F] shadow-[0_0_44px_rgba(216,185,120,0.52)] ring-4 ring-[#F7F4FC]/20 font-heading text-lg sm:text-xl font-extrabold"
          >
            {/* Rotating specular rim around center core */}
            <motion.span
              aria-hidden="true"
              animate={prefersReduced ? undefined : { rotate: 360 }}
              transition={
                prefersReduced
                  ? undefined
                  : { duration: 9, repeat: Infinity, ease: "linear" }
              }
              className="absolute -inset-2 rounded-full border border-transparent border-t-[#F0DCA9]/70 border-b-[#BBA6EF]/40"
            />
            <Box className="mr-1 h-4.5 w-4.5 sm:h-5 sm:w-5 stroke-[2.4]" aria-hidden="true" />
            <span>3D</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Interactive Status Pill Reflecting Hovered Orbiting Feature */}
      <div
        aria-live="polite"
        className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#D8B978]/35 bg-[#120324]/85 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-[#F0DCA9] backdrop-blur-md shadow-xs"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#FFC400]" aria-hidden="true" />
        <span>{activeLabel}</span>
      </div>
    </div>
  );
}
