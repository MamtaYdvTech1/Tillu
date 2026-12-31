"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/layout/ThemeProvider";

/**
 * Full-viewport ambient atmospheric silk aurora and mouse-following luminous aura.
 * Replaces speckled point-cloud dots with butter-smooth volumetric gradients
 * that track pointer position in real time without triggering React re-renders.
 */
export function ScrollParticleUniverse() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el || typeof window === "undefined") return;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (prefersReduced || !finePointer) return;

    let rafId = 0;
    let targetX = 50;
    let targetY = 38;
    let scrollBias = 0;

    const commit = () => {
      rafId = 0;
      el.style.setProperty("--cursor-x", `${targetX.toFixed(1)}%`);
      el.style.setProperty("--cursor-y", `${targetY.toFixed(1)}%`);
      el.style.setProperty("--scroll-shift", `${scrollBias.toFixed(1)}px`);
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(commit);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      targetX = (e.clientX / window.innerWidth) * 100;
      targetY = (e.clientY / window.innerHeight) * 100;
      schedule();
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollBias = (window.scrollY / maxScroll) * 70;
      schedule();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="tillu-particle-universe pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-300"
    >
      {/* Dynamic Smooth Cursor-Following Luminous Silk Aura */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: isLight
            ? "radial-gradient(620px circle at var(--cursor-x, 54%) var(--cursor-y, 34%), rgba(128, 96, 201, 0.13) 0%, rgba(216, 185, 120, 0.08) 42%, transparent 74%)"
            : "radial-gradient(640px circle at var(--cursor-x, 54%) var(--cursor-y, 34%), rgba(216, 185, 120, 0.14) 0%, rgba(128, 96, 201, 0.16) 44%, transparent 74%)",
        }}
      />

      {/* Scroll-Shifted Soft Lavender & Imperial Violet Atmospheric Clouds */}
      <div
        className="aurora-drift absolute -top-24 -right-24 h-[460px] w-[520px] rounded-full blur-3xl"
        style={{
          transform: "translate3d(0, var(--scroll-shift, 0px), 0)",
          background: isLight
            ? "radial-gradient(circle, rgba(187, 166, 239, 0.34) 0%, rgba(216, 185, 120, 0.12) 48%, transparent 74%)"
            : "radial-gradient(circle, rgba(128, 96, 201, 0.24) 0%, rgba(216, 185, 120, 0.09) 48%, transparent 74%)",
        }}
      />
      <div
        className="aurora-drift-alt absolute -bottom-28 -left-24 h-[440px] w-[480px] rounded-full blur-3xl"
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(216, 185, 120, 0.16) 0%, rgba(187, 166, 239, 0.24) 52%, transparent 76%)"
            : "radial-gradient(circle, rgba(84, 35, 138, 0.28) 0%, rgba(187, 166, 239, 0.1) 52%, transparent 76%)",
        }}
      />
    </div>
  );
}
