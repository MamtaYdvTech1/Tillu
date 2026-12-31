"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ScrollParticleUniverse } from "@/components/three/ScrollParticleUniverse";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING_SNAPPY = { stiffness: 280, damping: 22, mass: 0.6 };

function canUseFinePointer() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: fine)").matches
  );
}

function canObserveViewport() {
  return typeof window === "undefined" || typeof IntersectionObserver !== "undefined";
}

const PARTICLE_SPECS = [
  { left: "4%", top: "14%", size: 4, duration: 7.2, delay: 0.1, tone: "purple" },
  { left: "10%", top: "44%", size: 3, duration: 6.1, delay: 0.5, tone: "gold" },
  { left: "14%", top: "72%", size: 5, duration: 8.4, delay: 0.8, tone: "lavender" },
  { left: "21%", top: "24%", size: 3, duration: 6.4, delay: 1.2, tone: "gold" },
  { left: "28%", top: "62%", size: 4, duration: 7.1, delay: 0.3, tone: "lavender" },
  { left: "34%", top: "82%", size: 5, duration: 7.8, delay: 0.4, tone: "purple" },
  { left: "42%", top: "14%", size: 4, duration: 6.9, delay: 1.6, tone: "gold" },
  { left: "49%", top: "38%", size: 3, duration: 5.8, delay: 0.7, tone: "lavender" },
  { left: "56%", top: "76%", size: 4, duration: 7.5, delay: 0.9, tone: "gold" },
  { left: "63%", top: "20%", size: 5, duration: 8.1, delay: 0.5, tone: "purple" },
  { left: "70%", top: "54%", size: 3, duration: 6.6, delay: 1.4, tone: "gold" },
  { left: "77%", top: "66%", size: 3, duration: 6.2, delay: 1.9, tone: "lavender" },
  { left: "83%", top: "18%", size: 4, duration: 7.0, delay: 1.1, tone: "gold" },
  { left: "89%", top: "48%", size: 5, duration: 7.9, delay: 0.6, tone: "purple" },
  { left: "93%", top: "78%", size: 5, duration: 8.6, delay: 0.3, tone: "gold" },
  { left: "96%", top: "28%", size: 3, duration: 6.5, delay: 1.5, tone: "lavender" },
] as const;

export function FloatingParticles({
  theme = "light",
  className,
}: {
  theme?: "light" | "dark";
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
    >
      {PARTICLE_SPECS.map((p, idx) => {
        const background =
          theme === "dark"
            ? p.tone === "gold"
              ? "radial-gradient(circle, rgba(243,213,138,0.96) 0%, rgba(214,179,106,0.35) 45%, rgba(214,179,106,0) 78%)"
              : p.tone === "lavender"
                ? "radial-gradient(circle, rgba(234,213,255,0.92) 0%, rgba(201,167,255,0.35) 45%, rgba(201,167,255,0) 78%)"
                : "radial-gradient(circle, rgba(168,85,247,0.88) 0%, rgba(168,85,247,0) 76%)"
            : p.tone === "gold"
              ? "radial-gradient(circle, rgba(214,179,106,0.85) 0%, rgba(214,179,106,0) 76%)"
              : p.tone === "purple"
                ? "radial-gradient(circle, rgba(107,63,160,0.75) 0%, rgba(107,63,160,0) 76%)"
                : "radial-gradient(circle, rgba(139,92,246,0.72) 0%, rgba(139,92,246,0) 76%)";

        const responsiveClass = idx >= 7 ? "hidden sm:block" : "";

        return (
          <motion.span
            key={idx}
            style={{
              left: p.left,
              top: p.top,
              width: p.size * 2,
              height: p.size * 2,
              background,
            }}
            animate={
              prefersReduced
                ? undefined
                : {
                  y: [0, -20, 4, 0],
                  x: [0, idx % 2 === 0 ? 12 : -12, 0],
                  opacity: theme === "dark" ? [0.25, 0.9, 0.35, 0.25] : [0.2, 0.72, 0.25, 0.2],
                  scale: [0.85, 1.25, 0.95, 0.85],
                }
            }
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute rounded-full will-change-transform ${responsiveClass}`}
          />
        );
      })}
    </div>
  );
}

export function AmbientOrbitRings({
  theme = "light",
  className,
}: {
  theme?: "light" | "dark";
  className?: string;
}) {
  const outerStroke = theme === "dark" ? "rgba(201, 167, 255, 0.22)" : "rgba(159, 117, 214, 0.14)";
  const innerStroke = theme === "dark" ? "rgba(214, 179, 106, 0.2)" : "rgba(107, 63, 160, 0.12)";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 320"
      fill="none"
      className={`tillu-orbit-spin pointer-events-none hidden md:block ${className ?? ""}`}
    >
      <circle
        cx="160"
        cy="160"
        r="142"
        stroke={outerStroke}
        strokeWidth="1.25"
        strokeDasharray="8 12"
      />
      <circle
        cx="160"
        cy="160"
        r="102"
        stroke={innerStroke}
        strokeWidth="1"
        strokeDasharray="4 10"
      />
    </svg>
  );
}

export function CosmicMotionBackdrop() {
  return null;
}

export function AnimatedGradient({
  tone = "lavender",
  className,
}: {
  tone?: "lavender" | "soft-grey";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`tillu-ambient-sweep pointer-events-none absolute inset-0 ${className ?? ""}`}
      style={{
        background:
          tone === "soft-grey"
            ? "radial-gradient(ellipse 40% 55% at 8% 50%, rgba(234, 213, 255, 0.24), transparent 70%), radial-gradient(ellipse 40% 55% at 92% 50%, rgba(216, 180, 254, 0.22), transparent 70%)"
            : "radial-gradient(ellipse 38% 50% at 4% 28%, rgba(234, 213, 255, 0.3), transparent 70%), radial-gradient(ellipse 38% 50% at 96% 72%, rgba(221, 214, 254, 0.26), transparent 70%)",
      }}
    />
  );
}

export function GradientOrb({
  color = "rgba(234, 213, 255, 0.65)",
  size = 380,
  className,
  xRange = 28,
  yRange = 20,
  duration = 12,
  delay = 0,
}: {
  color?: string;
  size?: number;
  className?: string;
  xRange?: number;
  yRange?: number;
  duration?: number;
  delay?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
      }}
      animate={{
        x: [0, xRange, -xRange * 0.4, 0],
        y: [0, -yRange, yRange * 0.5, 0],
        scale: [1, 1.08, 0.96, 1],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={`pointer-events-none absolute rounded-full will-change-transform ${className ?? ""}`}
    />
  );
}

export function CursorSpotlight({
  children,
  className,
  color = "rgba(159, 117, 214, 0.14)",
  radius = 380,
}: {
  children: ReactNode;
  className?: string;
  color?: string;
  radius?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);
  const [active, setActive] = useState(false);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 28 });
  const background = useMotionTemplate`radial-gradient(${radius}px circle at ${smoothX}px ${smoothY}px, ${color}, transparent 75%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canUseFinePointer() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    if (!active) setActive(true);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setActive(false)}
      className={`relative isolate ${className ?? ""}`}
    >
      {active && (
        <motion.div
          aria-hidden="true"
          style={{ background }}
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        />
      )}
      {children}
    </div>
  );
}

export function TiltCard({
  children,
  className,
  liftY = -10,
  tiltStrength = 8,
  hoverScale = 1.025,
  glowColor = "rgba(139, 92, 246, 0.28)",
  borderGlow = true,
}: {
  children: ReactNode;
  className?: string;
  liftY?: number;
  tiltStrength?: number;
  hoverScale?: number;
  glowColor?: string;
  borderGlow?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const [hovered, setHovered] = useState(false);

  const smoothRotateX = useSpring(rotateX, SPRING_SNAPPY);
  const smoothRotateY = useSpring(rotateY, SPRING_SNAPPY);
  const spotlight = useMotionTemplate`radial-gradient(300px circle at ${glowX}% ${glowY}%, ${glowColor}, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canUseFinePointer() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * tiltStrength * 2);
    rotateY.set((px - 0.5) * tiltStrength * 2);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseEnter={() => {
        if (canUseFinePointer()) setHovered(true);
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformPerspective: 950,
        rotateX: smoothRotateX,
        rotateY: smoothRotateY,
      }}
      whileHover={{ y: liftY, scale: hoverScale, transition: { duration: 0.24, ease: EASE_SMOOTH } }}
      whileTap={{ scale: 0.985, transition: { duration: 0.12 } }}
      className={`relative isolate ${borderGlow ? "tillu-border-glow" : ""} ${className ?? ""}`}
    >
      {hovered && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-200"
        />
      )}
      {children}
    </motion.div>
  );
}

export function InteractiveLift({
  children,
  className,
  liftY = -6,
  scale = 1.015,
}: {
  children: ReactNode;
  className?: string;
  liftY?: number;
  scale?: number;
}) {
  return (
    <motion.div
      whileHover={{ y: liftY, scale, transition: { duration: 0.24, ease: EASE_SMOOTH } }}
      whileTap={{ scale: 0.985, transition: { duration: 0.12 } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MagneticButton({
  children,
  className,
  strength = 6,
  hoverScale = 1.04,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  hoverScale?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, SPRING_SNAPPY);
  const smoothY = useSpring(y, SPRING_SNAPPY);

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (!canUseFinePointer() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(relX * strength * 2);
    y.set(relY * strength * 2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: smoothX, y: smoothY }}
      whileHover={{ scale: hoverScale, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
      whileTap={{ scale: 0.96, transition: { duration: 0.1 } }}
      className={`inline-block ${className ?? ""}`}
    >
      {children}
    </motion.span>
  );
}

export function InteractivePress({
  children,
  className,
  hoverScale = 1.04,
}: {
  children: ReactNode;
  className?: string;
  hoverScale?: number;
}) {
  return (
    <MagneticButton className={className} hoverScale={hoverScale}>
      {children}
    </MagneticButton>
  );
}

export function GentleFloat({
  children,
  className,
  amplitude = 6,
  duration = 5,
  delay = 0,
  rotateDeg = 0,
}: {
  children: ReactNode;
  className?: string;
  amplitude?: number;
  duration?: number;
  delay?: number;
  rotateDeg?: number;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      animate={
        prefersReduced
          ? undefined
          : rotateDeg !== 0
            ? { y: [0, -amplitude, 0], rotate: [0, rotateDeg, 0] }
            : { y: [0, -amplitude, 0] }
      }
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function GentlePulse({
  children,
  className,
  scale = 1.08,
  duration = 3,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  scale?: number;
  duration?: number;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.span
      animate={prefersReduced ? undefined : { scale: [1, scale, 1] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
      className={`inline-flex ${className ?? ""}`}
    >
      {children}
    </motion.span>
  );
}

export function AnimatedGlow({
  children,
  className,
  color = "gold",
}: {
  children: ReactNode;
  className?: string;
  color?: "gold" | "purple";
}) {
  const prefersReduced = useReducedMotion();
  const shadows =
    color === "purple"
      ? [
        "0 4px 14px rgba(50, 16, 94, 0.2)",
        "0 8px 26px rgba(128, 96, 201, 0.36)",
        "0 4px 14px rgba(50, 16, 94, 0.2)",
      ]
      : [
        "0 4px 14px rgba(216, 185, 120, 0.2)",
        "0 8px 26px rgba(216, 185, 120, 0.42)",
        "0 4px 14px rgba(216, 185, 120, 0.2)",
      ];

  return (
    <motion.span
      animate={prefersReduced ? undefined : { boxShadow: shadows }}
      transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      className={`inline-block rounded-full ${className ?? ""}`}
    >
      {children}
    </motion.span>
  );
}

export function AnimatedGlowPulse({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <AnimatedGlow className={className}>{children}</AnimatedGlow>;
}

function ParallaxInner({
  children,
  className,
  offset,
}: {
  children: ReactNode;
  className?: string;
  offset: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

export function ParallaxWrapper({
  children,
  className,
  offset = 18,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  if (!canObserveViewport()) {
    return <div className={className}>{children}</div>;
  }

  return (
    <ParallaxInner offset={offset} className={className}>
      {children}
    </ParallaxInner>
  );
}

export function ImageReveal({
  children,
  className,
  delay = 0,
  duration = 0.65,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  if (!canObserveViewport()) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 1, scale: 0.96, y: 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: Math.min(duration, 0.44), delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export type AmbientVariant =
  | "white-hero"
  | "white-clean"
  | "lavender-dome"
  | "lavender"
  | "soft-grey"
  | "dark-cta"
  | "dark-footer"
  | "dark-purple";

export function AnimatedAmbientBackground({
  variant = "white-clean",
  particles = true,
  className,
}: {
  variant?: AmbientVariant;
  particles?: boolean;
  className?: string;
}) {
  const isDark = variant === "dark-cta" || variant === "dark-footer" || variant === "dark-purple";

  if (variant === "dark-cta" || variant === "dark-purple") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ""}`}
      >
        <GradientOrb
          color="rgba(112, 65, 190, 0.22)"
          size={420}
          xRange={30}
          yRange={18}
          duration={12}
          className="-top-28 left-[8%]"
        />
        <GradientOrb
          color="rgba(216, 185, 120, 0.09)"
          size={340}
          xRange={-24}
          yRange={-16}
          duration={11}
          delay={0.6}
          className="-bottom-28 right-[14%]"
        />
      </div>
    );
  }

  if (variant === "dark-footer") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ""}`}
      >
        <GradientOrb
          color="rgba(50, 16, 94, 0.28)"
          size={420}
          xRange={26}
          yRange={16}
          duration={13}
          className="-top-24 left-[6%]"
        />
        <GradientOrb
          color="rgba(216, 185, 120, 0.08)"
          size={340}
          xRange={-22}
          yRange={14}
          duration={14}
          delay={1.2}
          className="-bottom-20 right-[8%]"
        />
      </div>
    );
  }

  if (variant === "lavender-dome" || variant === "lavender") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ""}`}
      >
        <div
          className="tillu-ambient-sweep absolute -inset-x-12 top-0 h-56 opacity-65"
          style={{
            background:
              "radial-gradient(ellipse 55% 80% at 50% 0%, rgba(216, 180, 254, 0.34), transparent 72%)",
          }}
        />
        <GradientOrb
          color="rgba(216, 180, 254, 0.32)"
          size={380}
          xRange={26}
          yRange={16}
          duration={12}
          className="-top-24 left-[4%]"
        />
      </div>
    );
  }

  if (variant === "white-hero") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ""}`}
      >
        <GradientOrb
          color="rgba(216, 180, 254, 0.45)"
          size={420}
          xRange={28}
          yRange={18}
          duration={12}
          className="-top-28 left-[2%]"
        />
        <GradientOrb
          color="rgba(196, 181, 253, 0.42)"
          size={440}
          xRange={-26}
          yRange={20}
          duration={13.5}
          delay={1}
          className="top-[14%] -right-24"
        />
      </div>
    );
  }

  // white-clean / soft-grey: ultra-clean subtle ambient glow
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ""}`}
    >
      <GradientOrb
        color={particles && !isDark ? "rgba(216, 180, 254, 0.38)" : "rgba(196, 181, 253, 0.32)"}
        size={380}
        xRange={24}
        yRange={16}
        duration={12}
        className="-top-20 -right-12"
      />
    </div>
  );
}

const TWINKLE_STARS = [
  { left: "11%", top: "22%", delay: "0.2s", duration: "4.8s" },
  { left: "29%", top: "68%", delay: "1.1s", duration: "5.4s" },
  { left: "54%", top: "18%", delay: "0.6s", duration: "5.0s" },
  { left: "74%", top: "76%", delay: "1.7s", duration: "4.6s" },
  { left: "88%", top: "30%", delay: "0.9s", duration: "5.8s" },
] as const;

export function CosmicArtBackdrop({
  src,
  glassOverlay = false,
  particlesOverlay = true,
  featherVertical = true,
  className,
  imageOpacity = "opacity-85",
}: {
  src: string;
  glassOverlay?: boolean;
  particlesOverlay?: boolean;
  featherVertical?: boolean;
  className?: string;
  imageOpacity?: string;
}) {
  const prefersReduced = useReducedMotion();
  const uid = useId();
  const isLightSurface = src.includes("testimonial") || src.includes("newsletter");
  const isCta = src.includes("cta");
  const isDome = src.includes("dome");

  const waveGradId = `silk-${uid}`;
  const goldGradId = `gold-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${featherVertical ? "tillu-mask-feather-y" : ""} ${imageOpacity} ${className ?? ""}`}
    >
      {/* Pure CSS Multi-Stop Atmospheric Wash (Zero Static Bitmap Wallpaper) */}
      <div
        className="tillu-ambient-sweep absolute -inset-x-16 inset-y-0"
        style={{
          background: isLightSurface
            ? "radial-gradient(ellipse 60% 70% at 15% 25%, rgba(201,167,255,0.45), transparent 72%), radial-gradient(ellipse 55% 65% at 85% 75%, rgba(214,179,106,0.18), transparent 72%)"
            : isCta
              ? "radial-gradient(ellipse 46% 75% at 16% 32%, rgba(214,179,106,0.22), transparent 68%), radial-gradient(ellipse 50% 75% at 84% 68%, rgba(201,167,255,0.24), transparent 70%)"
              : isDome
                ? "radial-gradient(ellipse 65% 60% at 50% 18%, rgba(234,213,255,0.24), transparent 70%), radial-gradient(ellipse 55% 55% at 50% 80%, rgba(139,92,246,0.22), transparent 72%)"
                : "radial-gradient(ellipse 52% 66% at 14% 24%, rgba(201,167,255,0.22), transparent 72%), radial-gradient(ellipse 48% 64% at 86% 72%, rgba(214,179,106,0.15), transparent 72%)",
        }}
      />

      {/* Razor-Sharp Vector SVG Flowing Silk Ribbons & Geometric Contours */}
      <svg
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        className={`tillu-ribbon-flow absolute inset-0 h-full w-full ${prefersReduced ? "opacity-50" : "opacity-80"}`}
      >
        <defs>
          <linearGradient id={waveGradId} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor={isLightSurface ? "#8B5CF6" : "#C9A7FF"} stopOpacity="0" />
            <stop offset="35%" stopColor={isLightSurface ? "#7C3AED" : "#EAD5FF"} stopOpacity={isLightSurface ? "0.22" : "0.38"} />
            <stop offset="70%" stopColor="#D6B36A" stopOpacity={isLightSurface ? "0.26" : "0.42"} />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={goldGradId} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#D6B36A" stopOpacity="0" />
            <stop offset="45%" stopColor="#F3D58A" stopOpacity={isLightSurface ? "0.28" : "0.48"} />
            <stop offset="80%" stopColor="#C9A7FF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#C9A7FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-60,460 C260,310 560,510 920,330 C1160,210 1320,250 1500,150"
          fill="none"
          stroke={`url(#${goldGradId})`}
          strokeWidth="2.2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-40,180 C310,60 660,290 1040,140 C1250,55 1380,95 1500,40"
          fill="none"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M120,580 C440,420 790,460 1120,260 C1290,155 1390,170 1480,100"
          fill="none"
          stroke={`url(#${waveGradId})`}
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />

        {isCta && (
          <g opacity="0.45">
            <polygon
              points="150,70 218,110 218,190 150,230 82,190 82,110"
              fill="none"
              stroke={`url(#${goldGradId})`}
              strokeWidth="2.4"
            />
            <polygon
              points="1290,340 1358,380 1358,460 1290,500 1222,460 1222,380"
              fill="none"
              stroke={`url(#${goldGradId})`}
              strokeWidth="2.4"
            />
          </g>
        )}
      </svg>

      {/* Pure CSS Translucent Frosted Glass Geometric Panels */}
      {glassOverlay && !isLightSurface && (
        <div className="hidden sm:block absolute inset-0">
          <div className="tillu-overlay-float absolute right-[8%] top-[16%] h-24 w-24 rotate-12 rounded-2xl border border-[#C9A7FF]/28 bg-gradient-to-br from-[#F8F4FF]/14 to-[#2A0557]/25 backdrop-blur-xs shadow-[0_14px_32px_rgba(10,1,22,0.3)]" />
          <div className="tillu-overlay-float absolute left-[6%] bottom-[16%] h-16 w-16 -rotate-12 rounded-2xl border border-[#D6B36A]/30 bg-gradient-to-br from-[#F3D58A]/12 to-[#20043E]/25 backdrop-blur-xs shadow-[0_12px_28px_rgba(10,1,22,0.28)]" />
          <div className="tillu-overlay-drift absolute right-[24%] bottom-[14%] h-12 w-12 rounded-full border-2 border-[#D6B36A]/35 shadow-[0_0_24px_rgba(214,179,106,0.22)]" />
        </div>
      )}

      {/* Pure CSS Diamond Star Glints */}
      {particlesOverlay && (
        <div className="absolute inset-0">
          {TWINKLE_STARS.map((star, idx) => (
            <span
              key={idx}
              style={
                {
                  left: star.left,
                  top: star.top,
                  "--t-duration": star.duration,
                  "--t-delay": star.delay,
                  ...(prefersReduced ? { animation: "none", opacity: 0.4 } : {}),
                } as React.CSSProperties
              }
              className={`tillu-twinkle absolute h-2 w-2 rounded-[2px] ${
                isLightSurface
                  ? "bg-[#7C3AED]/45 shadow-[0_0_10px_rgba(124,58,237,0.3)]"
                  : idx % 2 === 0
                    ? "bg-[#F3D58A] shadow-[0_0_12px_rgba(243,213,138,0.8)]"
                    : "bg-[#EAD5FF] shadow-[0_0_12px_rgba(201,167,255,0.75)]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function SectionAmbientGlow({
  tone = "lavender",
  className,
}: {
  tone?: "lavender" | "soft-grey" | "dark";
  particles?: boolean;
  cosmic?: boolean;
  className?: string;
}) {
  const isDark = tone === "dark";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ""}`}
    >
      <GradientOrb
        color={isDark ? "rgba(112, 65, 190, 0.2)" : "rgba(187, 166, 239, 0.35)"}
        size={360}
        xRange={24}
        yRange={16}
        duration={12}
        className="-top-24 -left-16"
      />
      <GradientOrb
        color={isDark ? "rgba(216, 185, 120, 0.08)" : "rgba(216, 185, 120, 0.16)"}
        size={380}
        xRange={-24}
        yRange={-16}
        duration={14}
        delay={1}
        className="-bottom-24 -right-16"
      />
    </div>
  );
}

export function AmbientBackgroundGlow({
  variant = "lavender",
  particles = true,
  className,
}: {
  variant?: AmbientVariant;
  particles?: boolean;
  className?: string;
}) {
  return (
    <AnimatedAmbientBackground
      variant={variant}
      particles={particles}
      className={className}
    />
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="motion-reduce:hidden pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#54238A] via-[#BBA6EF] to-[#D8B978] shadow-[0_0_12px_rgba(216,185,120,0.45)]"
    />
  );
}

export function GlobalCosmicCanvas() {
  return (
    <div
      aria-hidden="true"
      className="tillu-cosmic-bg pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050612] transition-colors duration-300"
    >
      {/* Background A: Global Deep Midnight Indigo + Royal Purple Atmospheric Depth */}
      <div
        className="tillu-dark-veil absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(ellipse 68% 48% at 72% 24%, rgba(50, 16, 94, 0.34) 0%, transparent 62%), radial-gradient(ellipse 56% 42% at 18% 72%, rgba(84, 35, 138, 0.16) 0%, transparent 60%), radial-gradient(ellipse 40% 30% at 84% 84%, rgba(216, 185, 120, 0.06) 0%, transparent 56%), linear-gradient(175deg, #050612 0%, #08091F 46%, #210B42 100%)",
        }}
      />

      {/* Light Theme Pearl White & Lavender Atmospheric Backdrop (active when data-theme="light") */}
      <div
        className="tillu-light-veil pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(ellipse 65% 42% at 18% 12%, rgba(187, 166, 239, 0.32) 0%, transparent 64%), radial-gradient(ellipse 50% 36% at 85% 24%, rgba(216, 185, 120, 0.12) 0%, transparent 58%), radial-gradient(ellipse 60% 42% at 76% 74%, rgba(238, 232, 248, 0.55) 0%, transparent 62%), linear-gradient(180deg, #F7F4FC 0%, #F4EFFB 48%, #EEE8F8 100%)",
        }}
      />

      {/* Scroll-Choreographed 3D WebGL Morphing Particle Cloud + Depth Starfield */}
      <ScrollParticleUniverse />
    </div>
  );
}

export const AnimatedBackground = AnimatedAmbientBackground;
export const ParticleBackground = FloatingParticles;
export const ParallaxElement = ParallaxWrapper;
export const InteractiveTilt = TiltCard;
