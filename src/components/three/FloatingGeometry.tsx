"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function FloatingGeometry() {
  const octaRef = useRef<THREE.Mesh>(null);
  const torusRef = useRef<THREE.Mesh>(null);
  const boxRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (octaRef.current) {
      octaRef.current.rotation.x = t * 0.22;
      octaRef.current.rotation.y = t * 0.35;
      octaRef.current.position.y = Math.sin(t * 0.9) * 0.25 + 1.1;
    }
    if (torusRef.current) {
      torusRef.current.rotation.z = t * 0.18;
      torusRef.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.15;
    }
    if (boxRef.current) {
      boxRef.current.rotation.y = -t * 0.28;
      boxRef.current.position.y = Math.cos(t * 0.8) * 0.22 - 1.25;
    }
  });

  return (
    <group>
      <mesh ref={octaRef} position={[-2.6, 1.1, -1.2]}>
        <octahedronGeometry args={[0.45, 0]} />
        <meshBasicMaterial color="#48d8ff" wireframe transparent opacity={0.45} />
      </mesh>
      <mesh ref={torusRef} position={[0, 0, -0.6]}>
        <torusGeometry args={[2.35, 0.018, 12, 80]} />
        <meshBasicMaterial color="#7772ff" transparent opacity={0.35} />
      </mesh>
      <mesh ref={boxRef} position={[2.45, -1.25, -0.9]}>
        <boxGeometry args={[0.55, 0.55, 0.55]} />
        <meshBasicMaterial color="#ffc400" wireframe transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
