"use client";

import { InteractiveAmbientLayer } from "./InteractiveAmbientLayer";

export type BackgroundVariant =
  | "grid"
  | "beam"
  | "wave"
  | "halo"
  | "aurora"
  | "particles"
  | "spotlight"
  | "interactive";

export function AnimatedBackground({
  variant = "aurora",
  className,
}: {
  variant?: BackgroundVariant;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
    >
      {variant === "grid" && (
        <div className="bg-energy-grid-animated absolute inset-0 opacity-65" />
      )}

      {variant === "beam" && (
        <>
          <div className="vertical-energy-beam absolute left-[18%] -top-10 h-[120%] w-24 -rotate-12 opacity-60" />
          <div className="vertical-energy-beam absolute right-[16%] -top-10 h-[120%] w-20 rotate-12 opacity-45" />
        </>
      )}

      {variant === "wave" && (
        <div
          className="aurora-drift absolute -inset-x-10 -bottom-16 h-64 rounded-[50%] opacity-55"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(187, 166, 239, 0.2) 0%, rgba(84, 35, 138, 0.14) 45%, transparent 72%)",
          }}
        />
      )}

      {variant === "halo" && (
        <div
          className="halo-breath absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D8B978]/25"
          style={{
            boxShadow:
              "0 0 60px rgba(128, 96, 201, 0.18), inset 0 0 40px rgba(84, 35, 138, 0.2)",
          }}
        />
      )}

      {variant === "aurora" && (
        <>
          <div
            className="aurora-drift absolute -left-24 top-0 h-80 w-80 rounded-full opacity-55"
            style={{
              background:
                "radial-gradient(circle, rgba(84, 35, 138, 0.24) 0%, transparent 70%)",
            }}
          />
          <div
            className="aurora-drift-alt absolute -right-24 bottom-0 h-96 w-96 rounded-full opacity-55"
            style={{
              background:
                "radial-gradient(circle, rgba(187, 166, 239, 0.2) 0%, transparent 70%)",
            }}
          />
        </>
      )}

      {variant === "particles" && (
        <div className="bg-energy-grid absolute inset-0 opacity-45" />
      )}

      {variant === "spotlight" && (
        <div
          className="absolute inset-0 opacity-75"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(187, 166, 239, 0.16), transparent 62%)",
          }}
        />
      )}

      {variant === "interactive" && <InteractiveAmbientLayer />}
    </div>
  );
}
