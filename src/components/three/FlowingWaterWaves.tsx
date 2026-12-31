import { useId } from "react";

export function FlowingWaterWaves({
  invertedTopRipple = false,
  className,
}: {
  invertedTopRipple?: boolean;
  className?: string;
}) {
  const uid = useId();
  const crestId = `water-crest-${uid}`;
  const layer1Id = `water-layer1-${uid}`;
  const layer2Id = `water-layer2-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
    >
      {/* Optional inverted top ambient ripple */}
      {invertedTopRipple && (
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="water-wave-flow-reverse absolute left-0 top-0 h-20 w-[200%] opacity-35"
        >
          <path
            d="M0,26 C150,70 300,0 450,28 C600,56 750,8 900,32 C1050,56 1200,12 1200,26 L1200,0 L0,0 Z"
            fill="rgba(187, 166, 239, 0.14)"
          />
        </svg>
      )}

      {/* 3-Layer C1-Continuous Seamless Liquid SVG Waves (Royal Purple + Lavender + Champagne Crest) */}
      <div className="water-wave-swell absolute inset-x-0 bottom-0 h-32">
        <svg
          viewBox="0 0 2400 140"
          preserveAspectRatio="none"
          className="water-wave-flow absolute bottom-0 left-0 h-full w-[200%]"
        >
          <defs>
            <linearGradient id={layer1Id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#54238a" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#210b42" stopOpacity="0.78" />
            </linearGradient>
            <linearGradient id={layer2Id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bba6ef" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#32105e" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient id={crestId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#bba6ef" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#d8b978" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#f0dca9" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          <path
            d="M0,72 C200,22 400,122 600,72 C800,22 1000,122 1200,72 C1400,22 1600,122 1800,72 C2000,22 2200,122 2400,72 L2400,140 L0,140 Z"
            fill={`url(#${layer1Id})`}
          />
          <path
            d="M0,92 C200,52 400,128 600,88 C800,48 1000,128 1200,92 C1400,52 1600,128 1800,88 C2000,48 2200,128 2400,92 L2400,140 L0,140 Z"
            fill={`url(#${layer2Id})`}
          />
          <path
            d="M0,72 C200,22 400,122 600,72 C800,22 1000,122 1200,72 C1400,22 1600,122 1800,72 C2000,22 2200,122 2400,72"
            fill="none"
            stroke={`url(#${crestId})`}
            strokeWidth="2.2"
          />
        </svg>
      </div>
    </div>
  );
}
