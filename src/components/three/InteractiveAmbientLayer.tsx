"use client";

import { useEffect, useRef } from "react";

export function InteractiveAmbientLayer({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReduced || !finePointer) return;

    let rafId = 0;
    let nextX = 50;
    let nextY = 50;

    const applyVars = () => {
      rafId = 0;
      el.style.setProperty("--bg-x", `${nextX}%`);
      el.style.setProperty("--bg-y", `${nextY}%`);
    };

    const onPointerMove = (e: PointerEvent) => {
      nextX = Math.round((e.clientX / window.innerWidth) * 100);
      nextY = Math.round((e.clientY / window.innerHeight) * 100);
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyVars);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className ?? ""}`}
      style={{
        background:
          "radial-gradient(520px circle at var(--bg-x, 50%) var(--bg-y, 50%), rgba(187, 166, 239, 0.12), rgba(216, 185, 120, 0.08) 42%, transparent 74%)",
      }}
    />
  );
}
