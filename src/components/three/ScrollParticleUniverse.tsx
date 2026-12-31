"use client";

import dynamic from "next/dynamic";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTheme } from "@/components/layout/ThemeProvider";

const R3FCanvas = dynamic(
  () => import("@react-three/fiber").then((m) => m.Canvas),
  { ssr: false }
);

class ParticleErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function createSoftParticleTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.28, "rgba(255, 255, 255, 0.92)");
  grad.addColorStop(0.6, "rgba(255, 255, 255, 0.28)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper so SSR/CSR math stays identical
function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates 5 distinct 3D point-cloud sculptures matching the video scroll choreography:
 * 0: Hero Launch Vessel & Nebula Wake (offset right behind hero video/frame)
 * 1: Sweeping Double-Helix / Twin Torus Knot (Solutions & Features flow)
 * 2: Grand Orbiting Saturn Ring & Holographic Sphere (Virtual Venues showcase)
 * 3: Radial Supernova Starburst / Geometric Lotus (Industry Solutions dome)
 * 4: Holographic Beacon Silhouette & Crown Halo (Testimonials, CTA & Footer)
 */
function buildSculptureBuffers(count: number, isLight = false) {
  const shapes: Float32Array[] = [
    new Float32Array(count * 3),
    new Float32Array(count * 3),
    new Float32Array(count * 3),
    new Float32Array(count * 3),
    new Float32Array(count * 3),
  ];
  const colors = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);

  const gold = new THREE.Color(isLight ? "#A77D36" : "#D8B978");
  const warmGold = new THREE.Color(isLight ? "#8C6526" : "#F0DCA9");
  const lavender = new THREE.Color(isLight ? "#6B46C1" : "#BBA6EF");
  const royalViolet = new THREE.Color(isLight ? "#54238A" : "#8060C9");
  const imperialViolet = new THREE.Color(isLight ? "#32105E" : "#6D3FB8");
  const pearl = new THREE.Color(isLight ? "#211137" : "#F7F4FC");

  for (let i = 0; i < count; i++) {
    const r1 = seeded(i, 1);
    const r2 = seeded(i, 2);
    const r3 = seeded(i, 3);
    const i3 = i * 3;

    // Coordinated Champagne Gold + Lavender + Royal Violet + Pearl White particle palette
    let c = warmGold;
    if (r1 < 0.26) c = gold;
    else if (r1 < 0.42) c = warmGold;
    else if (r1 < 0.68) c = lavender;
    else if (r1 < 0.85) c = royalViolet;
    else if (r1 < 0.94) c = imperialViolet;
    else c = pearl;
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;

    // Curl-like scatter impulse during mid-scroll morph transitions
    const sTheta = r1 * Math.PI * 2;
    const sPhi = Math.acos(2 * r2 - 1);
    const sRad = 2.8 + r3 * 4.2;
    scatter[i3] = sRad * Math.sin(sPhi) * Math.cos(sTheta);
    scatter[i3 + 1] = sRad * Math.sin(sPhi) * Math.sin(sTheta);
    scatter[i3 + 2] = sRad * Math.cos(sPhi);

    // --- SHAPE 0: Tilted 3D Launch Vessel + Plume & Crown Halo (Hero) ---
    {
      let lx = 0;
      let ly = 0;
      let lz = 0;
      if (i % 10 < 6) {
        const t = r2;
        const angle = r1 * Math.PI * 2;
        const rad = Math.sin(t * Math.PI) * (0.84 + r3 * 0.14) * (1 - t * 0.3);
        lx = (t - 0.45) * 3.2;
        ly = Math.cos(angle) * rad;
        lz = Math.sin(angle) * rad;
      } else if (i % 10 < 8) {
        const finIdx = i % 3;
        const finAng = (finIdx / 3) * Math.PI * 2;
        const wing = 0.78 + r2 * 0.88;
        lx = -1.18 - r3 * 0.65;
        ly = Math.cos(finAng) * wing + (r1 - 0.5) * 0.18;
        lz = Math.sin(finAng) * wing + (r1 - 0.5) * 0.18;
      } else {
        lx = -1.65 - r2 * 1.65;
        ly = (r1 - 0.5) * (0.35 + r2 * 0.88);
        lz = (r3 - 0.5) * (0.35 + r2 * 0.88);
      }
      const tilt = 0.5;
      const rx = lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const ry = lx * Math.sin(tilt) + ly * Math.cos(tilt);
      shapes[0][i3] = rx + 1.55;
      shapes[0][i3 + 1] = ry + 0.08;
      shapes[0][i3 + 2] = lz;
    }

    // --- SHAPE 1: Interlocking Twin Geometric Helix / Knot ---
    {
      const branch = i % 4;
      const branchAng = (branch / 4) * Math.PI * 2 + 0.35;
      const u = (r2 - 0.5) * 3.9;
      const thickness = 0.46 * (1 - Math.abs(u) * 0.15);
      const tubeAng = r1 * Math.PI * 2;
      const bx = u;
      const by = Math.cos(tubeAng) * thickness * (0.72 + r3 * 0.38);
      const bz = Math.sin(tubeAng) * thickness * (0.72 + r3 * 0.38);
      const rx = bx * Math.cos(branchAng) - by * Math.sin(branchAng);
      const ry = bx * Math.sin(branchAng) + by * Math.cos(branchAng);
      shapes[1][i3] = rx - 0.75;
      shapes[1][i3 + 1] = ry;
      shapes[1][i3 + 2] = bz;
    }

    // --- SHAPE 2: Orbiting Saturn Ring & Dome Core ---
    {
      if (i % 5 === 0) {
        const theta = r1 * Math.PI * 2;
        const phi = Math.acos(2 * r2 - 1);
        const rad = 0.62 + r3 * 0.72;
        shapes[2][i3] = rad * Math.sin(phi) * Math.cos(theta) + 1.1;
        shapes[2][i3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        shapes[2][i3 + 2] = rad * Math.cos(phi);
      } else {
        const ringAng = r1 * Math.PI * 2;
        const ringRad = 1.7 + (r2 - 0.5) * 1.05;
        const x = Math.cos(ringAng) * ringRad;
        const y = Math.sin(ringAng) * ringRad * 0.54;
        const z = (r3 - 0.5) * 0.42 + Math.sin(ringAng * 2) * 0.35;
        const tilt = -0.4;
        shapes[2][i3] = x * Math.cos(tilt) - y * Math.sin(tilt) + 0.85;
        shapes[2][i3 + 1] = x * Math.sin(tilt) + y * Math.cos(tilt);
        shapes[2][i3 + 2] = z;
      }
    }

    // --- SHAPE 3: Radial Supernova Starburst Lotus ---
    {
      const theta = r1 * Math.PI * 2;
      const phi = Math.acos(2 * r2 - 1);
      const spike = 0.78 + Math.pow(Math.abs(Math.sin(theta * 3) * Math.cos(phi * 2)), 0.68) * 2.15;
      const rad = spike * (0.45 + r3 * 0.62);
      shapes[3][i3] = rad * Math.sin(phi) * Math.cos(theta);
      shapes[3][i3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      shapes[3][i3 + 2] = rad * Math.cos(phi);
    }

    // --- SHAPE 4: Floating Holographic Beacon & Crown Halo ---
    {
      if (i % 6 === 0) {
        const a = r1 * Math.PI * 2;
        shapes[4][i3] = Math.cos(a) * 1.68;
        shapes[4][i3 + 1] = Math.sin(a) * 1.68 * 0.36 + 1.15;
        shapes[4][i3 + 2] = Math.sin(a) * 0.8;
      } else {
        const part = r2;
        const a = r1 * Math.PI * 2;
        const rad =
          part > 0.68
            ? 0.55 * Math.sin(((part - 0.68) / 0.32) * Math.PI)
            : 0.72 + Math.sin(part * Math.PI) * 0.34;
        shapes[4][i3] = Math.cos(a) * rad * (0.85 + r3 * 0.3);
        shapes[4][i3 + 1] = (part - 0.48) * 2.6;
        shapes[4][i3 + 2] = Math.sin(a) * rad * (0.85 + r3 * 0.3);
      }
    }
  }

  return { shapes, colors, scatter };
}

function ParticleUniverseScene({ isMobile, isLight }: { isMobile: boolean; isLight: boolean }) {
  const count = isMobile ? 1800 : 4200;
  const starCount = isMobile ? 550 : 1200;

  const mainPointsRef = useRef<THREE.Points>(null);
  const starsRef = useRef<THREE.Points>(null);
  const smoothedScroll = useRef(0);
  const finePointer = useRef(false);

  const sprite = useMemo(() => createSoftParticleTexture(), []);
  useEffect(() => {
    finePointer.current =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;
    return () => {
      sprite?.dispose();
    };
  }, [sprite]);
  const { shapes, colors, scatter } = useMemo(
    () => buildSculptureBuffers(count, isLight),
    [count, isLight]
  );
  const initialPositions = useMemo(() => new Float32Array(shapes[0]), [shapes]);

  const starBuffers = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);
    const palette = isLight
      ? [
          new THREE.Color("#54238A"),
          new THREE.Color("#8060C9"),
          new THREE.Color("#655B75"),
          new THREE.Color("#A77D36"),
        ]
      : [
          new THREE.Color("#F7F4FC"),
          new THREE.Color("#BBA6EF"),
          new THREE.Color("#8060C9"),
          new THREE.Color("#D8B978"),
        ];
    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      pos[i3] = (seeded(i, 11) - 0.5) * 18;
      pos[i3 + 1] = (seeded(i, 12) - 0.5) * 12;
      pos[i3 + 2] = -1.5 - seeded(i, 13) * 10;
      const c = palette[i % palette.length];
      const brightness = isLight ? 0.65 + seeded(i, 14) * 0.35 : 0.55 + seeded(i, 14) * 0.45;
      col[i3] = c.r * brightness;
      col[i3 + 1] = c.g * brightness;
      col[i3 + 2] = c.b * brightness;
    }
    return { pos, col };
  }, [starCount, isLight]);

  useEffect(() => {
    if (mainPointsRef.current) {
      const attr = mainPointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      (attr.array as Float32Array).set(shapes[0]);
      attr.needsUpdate = true;
    }
  }, [shapes]);

  useFrame((state, delta) => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      return;
    }
    const t = state.clock.elapsedTime;

    // Read normalized page scroll without triggering React state updates
    let rawProgress = 0;
    if (typeof window !== "undefined" && typeof document !== "undefined") {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      rawProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    }

    smoothedScroll.current = THREE.MathUtils.lerp(
      smoothedScroll.current,
      rawProgress,
      Math.min(1, delta * 5)
    );

    const p = smoothedScroll.current;
    const totalTransitions = shapes.length - 1;
    const scaled = p * totalTransitions;
    const idxA = Math.min(totalTransitions - 1, Math.floor(scaled));
    const idxB = Math.min(totalTransitions, idxA + 1);
    const localT = scaled - idxA;
    const easedT = localT * localT * (3 - 2 * localT);
    // Burst turbulence peaks mid-scroll between two sculptures
    const burst = Math.sin(localT * Math.PI) * 0.55;

    const bufA = shapes[idxA];
    const bufB = shapes[idxB];

    const pts = mainPointsRef.current;
    if (pts) {
      const attr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const microOrbitX = Math.sin(t * 0.8 + i * 0.013) * 0.035;
        const microOrbitY = Math.cos(t * 0.7 + i * 0.017) * 0.035;

        const tx =
          THREE.MathUtils.lerp(bufA[i3], bufB[i3], easedT) +
          scatter[i3] * burst +
          microOrbitX;
        const ty =
          THREE.MathUtils.lerp(bufA[i3 + 1], bufB[i3 + 1], easedT) +
          scatter[i3 + 1] * burst +
          microOrbitY;
        const tz =
          THREE.MathUtils.lerp(bufA[i3 + 2], bufB[i3 + 2], easedT) +
          scatter[i3 + 2] * burst;

        arr[i3] = THREE.MathUtils.lerp(arr[i3], tx, Math.min(1, delta * 6.5));
        arr[i3 + 1] = THREE.MathUtils.lerp(arr[i3 + 1], ty, Math.min(1, delta * 6.5));
        arr[i3 + 2] = THREE.MathUtils.lerp(arr[i3 + 2], tz, Math.min(1, delta * 6.5));
      }
      attr.needsUpdate = true;

      // Subtle continuous breathing rotation + smooth pointer tilt on fine pointers only
      const px = finePointer.current ? state.pointer.x : 0;
      const py = finePointer.current ? state.pointer.y : 0;
      pts.rotation.y = Math.sin(t * 0.25) * 0.16 + px * 0.22 + p * 0.65;
      pts.rotation.x = Math.cos(t * 0.2) * 0.08 - py * 0.16;
    }

    if (starsRef.current) {
      const px = finePointer.current ? state.pointer.x : 0;
      starsRef.current.rotation.y = t * 0.016 + px * 0.05;
      starsRef.current.position.y = p * 1.4 - 0.7;
    }
  });

  return (
    <>
      {/* Deep Cosmic Starfield Void */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starBuffers.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[starBuffers.col, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.042 : 0.048}
          map={sprite ?? undefined}
          vertexColors
          transparent
          opacity={isLight ? 0.38 : 0.62}
          sizeAttenuation
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Scroll-Choreographed Morphing 3D Particle Cloud Sculpture */}
      <points ref={mainPointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[initialPositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.058 : 0.064}
          map={sprite ?? undefined}
          vertexColors
          transparent
          opacity={isLight ? 0.72 : 0.8}
          sizeAttenuation
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

function hasWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function ScrollParticleUniverse() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [ready, setReady] = useState(false);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    if (!hasWebGL()) {
      Promise.resolve().then(() => setWebglUnsupported(true));
      return;
    }
    const mobile = window.innerWidth < 768;
    Promise.resolve().then(() => {
      setIsMobile(mobile);
      setReady(true);
    });
  }, []);

  if (webglUnsupported) {
    return (
      <div
        aria-hidden="true"
        className="tillu-particle-universe pointer-events-none fixed inset-0 z-0 opacity-75"
        style={{
          background: isLight
            ? "radial-gradient(circle at 72% 30%, rgba(84, 35, 138, 0.14), transparent 52%), radial-gradient(circle at 28% 72%, rgba(167, 125, 54, 0.08), transparent 48%)"
            : "radial-gradient(circle at 72% 30%, rgba(187, 166, 239, 0.14), transparent 50%), radial-gradient(circle at 30% 72%, rgba(216, 185, 120, 0.08), transparent 48%)",
        }}
      />
    );
  }

  if (!ready) return null;

  return (
    <div
      aria-hidden="true"
      className="tillu-particle-universe pointer-events-none fixed inset-0 z-0 opacity-90 transition-opacity duration-300"
    >
      <ParticleErrorBoundary>
        <Suspense fallback={null}>
          <R3FCanvas
            dpr={isMobile ? [1, 1.4] : [1, 1.8]}
            camera={{ position: [0, 0, isMobile ? 6.8 : 5.6], fov: 46 }}
            gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
          >
            <ParticleUniverseScene isMobile={isMobile} isLight={isLight} />
          </R3FCanvas>
        </Suspense>
      </ParticleErrorBoundary>
    </div>
  );
}
