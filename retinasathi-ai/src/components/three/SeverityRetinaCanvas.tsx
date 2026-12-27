'use client';

import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface SeverityRetinaCanvasProps {
  level: 0 | 1 | 2 | 3 | 4;
}

const LESION_MARKERS: Record<number, Array<{ pos: [number, number, number]; color: string; r: number }>> = {
  0: [],
  1: [
    { pos: [0.35, 0.25, 0.12], color: '#ef4444', r: 0.035 },
    { pos: [-0.25, 0.42, 0.1], color: '#ef4444', r: 0.03 },
  ],
  2: [
    { pos: [0.35, 0.25, 0.12], color: '#ef4444', r: 0.04 },
    { pos: [-0.25, 0.42, 0.1], color: '#ef4444', r: 0.035 },
    { pos: [0.18, -0.32, 0.12], color: '#facc15', r: 0.055 },
    { pos: [0.48, -0.15, 0.08], color: '#facc15', r: 0.05 },
  ],
  3: [
    { pos: [0.35, 0.25, 0.12], color: '#dc2626', r: 0.065 },
    { pos: [-0.25, 0.42, 0.1], color: '#dc2626', r: 0.06 },
    { pos: [0.18, -0.32, 0.12], color: '#facc15', r: 0.07 },
    { pos: [-0.45, -0.25, 0.08], color: '#dc2626', r: 0.075 },
    { pos: [0.05, 0.55, 0.06], color: '#facc15', r: 0.06 },
  ],
  4: [
    { pos: [0.35, 0.25, 0.12], color: '#dc2626', r: 0.08 },
    { pos: [-0.25, 0.42, 0.1], color: '#dc2626', r: 0.075 },
    { pos: [0.18, -0.32, 0.12], color: '#facc15', r: 0.08 },
    { pos: [-0.45, -0.25, 0.08], color: '#be123c', r: 0.095 },
    { pos: [-0.32, 0.05, 0.13], color: '#fb7185', r: 0.085 },
    { pos: [0.42, 0.48, 0.05], color: '#be123c', r: 0.08 },
  ],
};

function RetinaModel({ level }: SeverityRetinaCanvasProps) {
  const markers = LESION_MARKERS[level] ?? [];

  const vesselTubes = useMemo(() => {
    const disc = new THREE.Vector3(-0.32, 0.0, 0.87);
    const arcs = [
      [disc, new THREE.Vector3(-0.15, 0.3, 0.86), new THREE.Vector3(0.25, 0.46, 0.74), new THREE.Vector3(0.6, 0.3, 0.62)],
      [disc, new THREE.Vector3(-0.15, -0.3, 0.86), new THREE.Vector3(0.25, -0.46, 0.74), new THREE.Vector3(0.6, -0.3, 0.62)],
      [disc, new THREE.Vector3(-0.55, 0.25, 0.7), new THREE.Vector3(-0.76, 0.42, 0.45)],
      [disc, new THREE.Vector3(-0.55, -0.25, 0.7), new THREE.Vector3(-0.76, -0.42, 0.45)],
    ];
    return arcs.map(
      (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.014, 8, false)
    );
  }, []);

  return (
    <group>
      {/* Curved retina disc */}
      <mesh>
        <sphereGeometry args={[0.92, 40, 40]} />
        <meshStandardMaterial color="#9a3412" roughness={0.7} />
      </mesh>
      {/* Optic disc */}
      <mesh position={[-0.32, 0.0, 0.87]}>
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>
      {/* Branching vessels */}
      {vesselTubes.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
      ))}
      {/* Illustrative markers */}
      {markers.map((m, i) => (
        <mesh key={i} position={[m.pos[0], m.pos[1], 0.88 + m.pos[2] * 0.25]}>
          <sphereGeometry args={[m.r, 16, 16]} />
          <meshBasicMaterial color={m.color} />
        </mesh>
      ))}
    </group>
  );
}

export default function SeverityRetinaCanvas({ level }: SeverityRetinaCanvasProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [0, 0, 3.25], fov: 40 }}
      aria-label={`Illustrative 3D retina showing Diabetic Retinopathy Level ${level}`}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 2, 3]} intensity={1.2} />
      <RetinaModel level={level} />
      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
