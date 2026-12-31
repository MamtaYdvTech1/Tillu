"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function BlueEnergySphere({
  position = [0, 0, -2] as [number, number, number],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  const sphereRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (sphereRef.current) {
      const pulse = 1 + Math.sin(t * 2) * 0.06;
      sphereRef.current.scale.setScalar(pulse * scale);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.35;
      ringRef.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.6) * 0.12;
    }
  });

  return (
    <group position={position}>
      <mesh ref={sphereRef}>
        <sphereGeometry args={[0.9, 28, 28]} />
        <meshBasicMaterial
          color="#287bff"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[1.45 * scale, 0.025, 16, 72]} />
        <meshBasicMaterial color="#48d8ff" transparent opacity={0.65} />
      </mesh>
    </group>
  );
}
