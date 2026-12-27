'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

interface ExplodedEyeCanvasProps {
  separation: number; // 0 to 1
  activeLayer: number; // 0..4
}

export default function ExplodedEyeCanvas({ separation, activeLayer }: ExplodedEyeCanvasProps) {
  const spread = separation * 1.15;

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [2.8, 0.8, 3.6], fov: 38 }}
      aria-label="Exploded 3D anatomical layers of the human eye highlighting the retina"
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 4, 3]} intensity={1.4} />

      <group>
        {/* Layer 0: Cornea */}
        <mesh position={[0, 0, spread * 1.4]}>
          <sphereGeometry args={[0.9, 32, 32, 0, Math.PI * 2, 0, 0.9]} />
          <meshPhysicalMaterial
            color={activeLayer === 0 ? '#4FD1C5' : '#bae6fd'}
            transparent
            opacity={0.75}
            roughness={0.1}
          />
        </mesh>

        {/* Layer 1: Iris & Lens */}
        <mesh position={[0, 0, spread * 0.7]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.12, 16, 40]} />
          <meshStandardMaterial color={activeLayer === 1 ? '#FFA552' : '#0B6E6E'} />
        </mesh>

        {/* Layer 2: Vitreous Chamber */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.82, 32, 32]} />
          <meshStandardMaterial
            color="#38bdf8"
            transparent
            opacity={activeLayer === 2 ? 0.45 : 0.18}
          />
        </mesh>

        {/* Layer 3: Retina / Fundus (highlighted) */}
        <mesh position={[0, 0, -spread * 0.75]} rotation={[Math.PI, 0, 0]}>
          <sphereGeometry args={[0.96, 36, 36, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
          <meshStandardMaterial
            color={activeLayer === 3 ? '#FFA552' : '#b45309'}
            emissive={activeLayer === 3 ? '#FFA552' : '#000000'}
            emissiveIntensity={activeLayer === 3 ? 0.35 : 0}
            side={2}
          />
        </mesh>

        {/* Layer 4: Optic Nerve */}
        <mesh position={[0, 0, -spread * 1.45 - 0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.2, 0.85, 24]} />
          <meshStandardMaterial color={activeLayer === 4 ? '#4FD1C5' : '#fde68a'} />
        </mesh>
      </group>

      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
