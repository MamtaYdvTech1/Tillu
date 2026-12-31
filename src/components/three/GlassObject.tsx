"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const CLUSTER_POSITIONS: Array<[number, number, number]> = [
  [0, 0, 0],
  [0.75, 0.55, -0.35],
  [-0.75, 0.45, 0.3],
  [0.65, -0.6, 0.25],
  [-0.65, -0.55, -0.3],
  [0, 0.95, 0.15],
  [0, -0.95, -0.15],
  [0.95, 0, 0.45],
  [-0.95, 0, -0.45],
];

export function GlassObject({
  variant = "cluster",
}: {
  variant?: "cluster" | "single";
}) {
  const groupRef = useRef<THREE.Group>(null);
  const positions = useMemo(
    () => (variant === "cluster" ? CLUSTER_POSITIONS : [[0, 0, 0] as [number, number, number]]),
    [variant]
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = t * 0.24;
    groupRef.current.rotation.x = Math.sin(t * 0.35) * 0.18;
  });

  return (
    <group ref={groupRef}>
      {positions.map((pos, idx) => (
        <mesh key={idx} position={pos} rotation={[idx * 0.3, idx * 0.5, 0]}>
          <boxGeometry args={idx === 0 ? [0.7, 0.7, 0.7] : [0.42, 0.42, 0.42]} />
          <meshPhysicalMaterial
            color={idx % 3 === 0 ? "#48d8ff" : idx % 3 === 1 ? "#7772ff" : "#ffc400"}
            transparent
            opacity={0.32}
            roughness={0.1}
            metalness={0.2}
            clearcoat={1}
          />
        </mesh>
      ))}
    </group>
  );
}
