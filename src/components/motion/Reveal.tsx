"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type RevealDirection = "up" | "down" | "left" | "right" | "none";

export function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.52,
  className,
}: {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-24px" });
  const [safetyVisible, setSafetyVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSafetyVisible(true), 700 + delay * 1000);
    return () => window.clearTimeout(timer);
  }, [delay]);

  const active = inView || safetyVisible;
  const xOffset = direction === "left" ? 24 : direction === "right" ? -24 : 0;
  const yOffset = direction === "up" ? 20 : direction === "down" ? -20 : 0;

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={
        active
          ? { opacity: 1, x: 0, y: 0 }
          : { opacity: 0.92, x: xOffset * 0.3, y: yOffset * 0.3 }
      }
      transition={{ duration, delay, ease: EASE_CINEMATIC }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ImageReveal({
  children,
  direction = "up",
  delay = 0,
  className,
}: {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-24px" });
  const [safetyVisible, setSafetyVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSafetyVisible(true), 700 + delay * 1000);
    return () => window.clearTimeout(timer);
  }, [delay]);

  const active = inView || safetyVisible;
  const xOffset = direction === "left" ? 18 : direction === "right" ? -18 : 0;
  const yOffset = direction === "up" ? 14 : direction === "down" ? -14 : 0;

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={
        active
          ? { opacity: 1, x: 0, y: 0, scale: 1 }
          : { opacity: 0.94, x: xOffset, y: yOffset, scale: 1.07 }
      }
      transition={{ duration: 0.65, delay, ease: EASE_CINEMATIC }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function WordReveal({
  children,
  as: Tag = "h2",
  delay = 0,
  className,
}: {
  children: string;
  as?: ElementType;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const words = children.split(/\s+/);
  return (
    <Tag className={className}>
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
            <motion.span
              initial={prefersReduced ? { y: "0%", opacity: 1 } : { y: "-108%", opacity: 0.12 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: prefersReduced ? 0 : 0.48,
                delay: prefersReduced ? 0 : delay + idx * 0.042,
                ease: EASE_CINEMATIC,
              }}
              className="inline-block"
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </Tag>
  );
}

export function HeroWordDrop({
  words,
  accentWords = [],
  className,
}: {
  words: string[];
  accentWords?: string[];
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <h1 className={className}>
      {words.map((word, idx) => {
        const isAccent = accentWords.includes(word);
        return (
          <Fragment key={`${word}-${idx}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
              <motion.span
                initial={prefersReduced ? { y: "0%", opacity: 1 } : { y: "-108%", opacity: 0.12 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.52,
                  delay: prefersReduced ? 0 : idx * 0.044,
                  ease: EASE_CINEMATIC,
                }}
                className={
                  isAccent
                    ? "inline-block font-serif-accent italic text-[1.12em] text-gradient-electric pr-1"
                    : "inline-block"
                }
              >
                {word}
              </motion.span>
            </span>
            {idx < words.length - 1 ? " " : ""}
          </Fragment>
        );
      })}
    </h1>
  );
}

export function CharReveal({
  text,
  delay = 0,
  className,
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={className}>
      {Array.from(text).map((ch, idx) => (
        <motion.span
          key={`${ch}-${idx}`}
          initial={{ y: "-35%", opacity: 0.8 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 0.28, delay: delay + idx * 0.018, ease: EASE_CINEMATIC }}
          className="inline-block"
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </span>
  );
}

export function LineReveal({
  lines,
  delay = 0,
  className,
}: {
  lines: string[];
  delay?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {lines.map((line, idx) => (
        <div key={idx} className="overflow-hidden">
          <motion.p
            initial={{ y: "55%", opacity: 0.85 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, margin: "-12px" }}
            transition={{ duration: 0.45, delay: delay + idx * 0.08, ease: EASE_CINEMATIC }}
          >
            {line}
          </motion.p>
        </div>
      ))}
    </div>
  );
}

export function SectionEyebrow({
  index,
  label,
  className,
}: {
  index: string;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={`tillu-eyebrow-badge inline-flex items-center gap-2 rounded-full border border-[#D8B978]/30 bg-[#08091F]/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D8B978] backdrop-blur-md shadow-[0_0_20px_rgba(112,65,190,0.18)] ${className ?? ""}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-[#D8B978] shadow-[0_0_8px_rgba(216,185,120,0.75)]"
      />
      <span className="font-mono-label text-[#F0DCA9]">{index}</span>
      <span className="tillu-eyebrow-label text-[#F7F4FC]">{label}</span>
    </span>
  );
}
