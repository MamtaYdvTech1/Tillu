"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SHARD_OFFSETS: Array<[number, number, number]> = [
  [1.75, 0, 0],
  [-1.75, 0, 0],
  [0, 1.75, 0],
  [0, -1.75, 0],
  [0, 0, 1.75],
  [0, 0, -1.75],
];

const SHARD_ROTATIONS: Array<[number, number, number]> = [
  [0, Math.PI / 2, 0],
  [0, -Math.PI / 2, 0],
  [Math.PI / 2, 0, 0],
  [-Math.PI / 2, 0, 0],
  [0, 0, 0],
  [0, Math.PI, 0],
];

export function HeroCube() {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<Array<THREE.Mesh | null>>([]);

  const outerEdges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.15, 2.15, 2.15)),
    []
  );
  const midEdges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.42, 1.42, 1.42)),
    []
  );
  const connectorLines = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const pts: number[] = [];
    for (const [x, y, z] of SHARD_OFFSETS) {
      pts.push(0, 0, 0, x, y, z);
    }
    geom.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geom;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const g = rootRef.current;
    if (g) {
      const targetY = t * 0.28 + state.pointer.x * 0.48;
      const targetX = Math.sin(t * 0.4) * 0.16 - state.pointer.y * 0.36;
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY, Math.min(1, delta * 3.5));
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, Math.min(1, delta * 3.5));
      g.position.y = Math.sin(t * 1.1) * 0.14;
    }

    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.08;
      coreRef.current.scale.setScalar(pulse);
    }

    shardsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const [bx, by, bz] = SHARD_OFFSETS[idx];
      const breath = 1 + Math.sin(t * 1.7 + idx * 0.9) * 0.09;
      mesh.position.set(bx * breath, by * breath, bz * breath);
    });
  });

  return (
    <group ref={rootRef}>
      {/* Glowing Inner Energy Core */}
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial
          color="#48d8ff"
          emissive="#287bff"
          emissiveIntensity={2.2}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>

      {/* Mid Transmissive Cube + Cyan Neon Edge Wireframe */}
      <mesh>
        <boxGeometry args={[1.42, 1.42, 1.42]} />
        <meshPhysicalMaterial
          color="#7772ff"
          transparent
          opacity={0.24}
          roughness={0.12}
          metalness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <lineSegments geometry={midEdges}>
        <lineBasicMaterial color="#48d8ff" transparent opacity={0.85} />
      </lineSegments>

      {/* Outer Clearcoat Crystal Cube + Edge Wireframe */}
      <mesh>
        <boxGeometry args={[2.15, 2.15, 2.15]} />
        <meshPhysicalMaterial
          color="#287bff"
          transparent
          opacity={0.14}
          roughness={0.08}
          metalness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>
      <lineSegments geometry={outerEdges}>
        <lineBasicMaterial color="#7772ff" transparent opacity={0.65} />
      </lineSegments>

      {/* Radial Connector Rays */}
      <lineSegments geometry={connectorLines}>
        <lineBasicMaterial color="#48d8ff" transparent opacity={0.35} />
      </lineSegments>

      {/* 6 Breathing Glass Shard Panes + Micro-Nodes */}
      {SHARD_OFFSETS.map((pos, idx) => (
        <group key={idx}>
          <mesh
            ref={(el) => {
              shardsRef.current[idx] = el;
            }}
            position={pos}
            rotation={SHARD_ROTATIONS[idx]}
          >
            <planeGeometry args={[0.92, 0.92]} />
            <meshPhysicalMaterial
              color={idx % 2 === 0 ? "#48d8ff" : "#ffc400"}
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              roughness={0.15}
              metalness={0.3}
            />
          </mesh>
          <mesh position={pos}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshBasicMaterial color={idx % 2 === 0 ? "#48d8ff" : "#ffc400"} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
