import { useId } from "react";
import { cn } from "@/lib/utils";

interface TilluLogoProps {
  light?: boolean;
  tone?: "dark" | "light";
  compact?: boolean;
  className?: string;
}

export function TilluLogo({ light, tone, compact = false, className }: TilluLogoProps) {
  const uid = useId();
  const isLightMode = tone ? tone === "light" : Boolean(light);
  const frameGradId = `tillu-frame-grad-${uid}`;
  const accentGradId = `tillu-accent-grad-${uid}`;
  const sheenClipId = `tillu-sheen-clip-${uid}`;
  const textColor = isLightMode ? "#FFFFFF" : "#1E093B";

  return (
    <span className={cn("group relative inline-flex items-center gap-2.5 select-none", className)}>
      {/* Soft Multicolor Volumetric Aura Behind Logo Frame */}
      <span
        aria-hidden="true"
        className={cn(
          "logo-aura-pulse pointer-events-none absolute -left-1.5 top-1/2 h-11 w-12 -translate-y-1/2 rounded-xl blur-md",
          isLightMode
            ? "bg-gradient-to-tr from-[#7C3AED]/55 via-[#EC4899]/40 to-[#FFC400]/35"
            : "bg-gradient-to-tr from-[#7C3AED]/28 via-[#EC4899]/22 to-[#06B6D4]/22"
        )}
      />

      <svg
        width="46"
        height="34"
        viewBox="0 0 46 34"
        fill="none"
        aria-hidden="true"
        className={cn(
          "relative z-10 shrink-0 transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-108",
          isLightMode
            ? "drop-shadow-[0_4px_14px_rgba(124,58,237,0.38)]"
            : "drop-shadow-[0_5px_12px_rgba(88,28,135,0.22)]"
        )}
      >
        <defs>
          <linearGradient id={frameGradId} x1="2" y1="4" x2="42" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="35%" stopColor="#7C3AED" />
            <stop offset="72%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id={accentGradId} x1="8" y1="10" x2="36" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <clipPath id={sheenClipId}>
            <path d="M4 9.2L40 4.2V29.8L4 24.8V9.2Z" />
          </clipPath>
        </defs>

        {/* Crisp Pure White Perspective 3D Frame with Multicolor Spectrum Border */}
        <path
          d="M4 9.2L40 4.2V29.8L4 24.8V9.2Z"
          fill="#FFFFFF"
          stroke={`url(#${frameGradId})`}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Subtle Inner Translucent Spectrum Tint */}
        <path
          d="M6.5 11.1L37.5 6.8V27.2L6.5 22.9V11.1Z"
          fill={`url(#${accentGradId})`}
          fillOpacity="0.08"
        />

        {/* Diagonal Gloss Sheen Sweep Inside White Frame */}
        <g clipPath={`url(#${sheenClipId})`}>
          <rect
            x="0"
            y="-4"
            width="16"
            height="42"
            fill="rgba(124,58,237,0.18)"
            className="logo-sheen-sweep"
          />
        </g>

        {/* Top-Left Electric Cyan -> Violet Focus Bracket */}
        <path
          d="M10.5 15.8V11.6L16 10.8"
          stroke="#0891B2"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Center Geometric Sparkle Dot (No U Glyph) */}
        <circle cx="22.5" cy="17" r="2.2" fill={`url(#${frameGradId})`} />

        {/* Bottom-Right Vibrant Magenta -> Gold Corner L-Bracket */}
        <path
          d="M28.5 23.6L34.2 24.4V19.6"
          stroke="#DB2777"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!compact && (
        <span
          className="relative z-10 font-heading text-[27px] sm:text-[28px] font-extrabold tracking-[-0.03em] leading-none transition-opacity duration-200 group-hover:opacity-90"
          style={{ color: textColor }}
        >
          Till
          <span
            className={cn(
              "bg-clip-text text-transparent",
              isLightMode
                ? "bg-gradient-to-tr from-[#38BDF8] via-[#F472B6] to-[#FFC400]"
                : "bg-gradient-to-tr from-[#7C3AED] via-[#DB2777] to-[#F59E0B]"
            )}
          >
            U
          </span>
        </span>
      )}
    </span>
  );
}
