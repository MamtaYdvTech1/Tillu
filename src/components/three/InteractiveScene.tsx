"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
import { HeroCube } from "./HeroCube";
import { FloatingGeometry } from "./FloatingGeometry";
import { ParticleBackground } from "./ParticleBackground";
import { BlueEnergySphere } from "./BlueEnergySphere";
import { GlassObject } from "./GlassObject";

const R3FCanvas = dynamic(
  () => import("@react-three/fiber").then((m) => m.Canvas),
  { ssr: false }
);

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function hasWebGLContext(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function InteractiveScene({
  variant = "hero",
  className,
}: {
  variant?: "hero" | "cluster" | "sphere";
  className?: string;
}) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const supported = hasWebGLContext();
    const mobile = typeof window !== "undefined" && window.innerWidth < 768;
    Promise.resolve().then(() => {
      setWebglReady(supported);
      setIsMobile(mobile);
    });
  }, []);

  const fallbackEl = (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#48D8FF]/25 bg-[#071426]/65">
      <Image
        src="/images/hero-venue.jpg"
        alt="Tillu 3D virtual platform preview"
        width={640}
        height={480}
        className="h-full w-full object-cover opacity-55 mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#030916]/85 via-transparent to-[#48D8FF]/20"
      />
    </div>
  );

  if (webglReady === false) {
    return <div className={className}>{fallbackEl}</div>;
  }

  return (
    <div className={`relative ${className ?? ""}`} aria-hidden="true">
      {webglReady && (
        <SceneErrorBoundary fallback={fallbackEl}>
          <Suspense fallback={fallbackEl}>
            <R3FCanvas
              dpr={isMobile ? [1, 1.5] : [1, 2]}
              camera={{ position: [0, 0, isMobile ? 6.4 : 5.4], fov: 44 }}
              gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
              style={{ pointerEvents: "auto" }}
            >
              <ambientLight intensity={0.75} />
              <pointLight position={[5, 5, 5]} intensity={1.8} color="#48d8ff" />
              <pointLight position={[-5, -3, 4]} intensity={1.4} color="#7772ff" />
              <pointLight position={[0, 4, -3]} intensity={0.9} color="#ffc400" />
              <ParticleBackground count={isMobile ? 180 : 380} />
              <FloatingGeometry />
              {variant === "hero" && <HeroCube />}
              {variant === "cluster" && <GlassObject variant="cluster" />}
              {variant === "sphere" && <BlueEnergySphere scale={1.15} />}
            </R3FCanvas>
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
}
