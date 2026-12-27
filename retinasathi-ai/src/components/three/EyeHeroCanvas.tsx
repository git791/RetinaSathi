'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EyeSceneProps {
  scrollProgress: number;
}

function ProceduralEye({ scrollProgress }: EyeSceneProps) {
  const eyeGroup = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const heatmapRef = useRef<THREE.Mesh>(null);

  // Branching vessel curves along the curved posterior fundus
  const vesselLines = useMemo(() => {
    const curves: THREE.CatmullRomCurve3[] = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.35, -0.05, -1.35),
        new THREE.Vector3(-0.1, 0.25, -1.42),
        new THREE.Vector3(0.35, 0.55, -1.32),
        new THREE.Vector3(0.75, 0.7, -1.1),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.35, -0.05, -1.35),
        new THREE.Vector3(-0.05, -0.35, -1.41),
        new THREE.Vector3(0.4, -0.58, -1.28),
        new THREE.Vector3(0.8, -0.65, -1.05),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.35, -0.05, -1.35),
        new THREE.Vector3(-0.65, 0.3, -1.25),
        new THREE.Vector3(-0.95, 0.55, -0.95),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.35, -0.05, -1.35),
        new THREE.Vector3(-0.68, -0.35, -1.22),
        new THREE.Vector3(-0.95, -0.58, -0.92),
      ]),
    ];
    return curves.map((c) => new THREE.TubeGeometry(c, 28, 0.014, 8, false));
  }, []);

  useFrame((state) => {
    const p = Math.min(Math.max(scrollProgress, 0), 1);

    // Camera travels from outside (z=4.2) through pupil into fundus (z=0.35)
    const targetZ = THREE.MathUtils.lerp(4.2, 0.35, Math.min(p / 0.65, 1));
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.08);
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      p < 0.25 ? state.pointer.x * 0.35 : 0,
      0.06
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      p < 0.25 ? state.pointer.y * 0.25 : 0,
      0.06
    );
    state.camera.lookAt(0, 0, -1.4);

    // Iris follows pointer gently at 0% scroll
    if (eyeGroup.current) {
      const pointerStrength = Math.max(0, 1 - p * 3);
      eyeGroup.current.rotation.y = THREE.MathUtils.lerp(
        eyeGroup.current.rotation.y,
        state.pointer.x * 0.32 * pointerStrength,
        0.08
      );
      eyeGroup.current.rotation.x = THREE.MathUtils.lerp(
        eyeGroup.current.rotation.x,
        -state.pointer.y * 0.24 * pointerStrength,
        0.08
      );
    }

    // Teal scan ring sweeps at 60%-90%
    if (scanRingRef.current) {
      const scanActive = p >= 0.55 && p <= 0.95;
      scanRingRef.current.visible = scanActive;
      const sweep = Math.sin(state.clock.elapsedTime * 2.2) * 0.55;
      scanRingRef.current.position.y = sweep;
    }

    // Amber Grad-CAM attention glow fades in 75%-100%
    if (heatmapRef.current) {
      const mat = heatmapRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = p > 0.72 ? Math.min((p - 0.72) / 0.25, 0.62) : 0;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.08);
    }
  });

  return (
    <group ref={eyeGroup}>
      {/* Outer glass-like cornea / sclera shell */}
      <mesh>
        <sphereGeometry args={[1.65, 48, 48]} />
        <meshPhysicalMaterial
          color="#b9e6f2"
          transmission={0.86}
          opacity={1}
          transparent
          roughness={0.08}
          ior={1.4}
          thickness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Iris ring */}
      <mesh position={[0, 0, 1.48]}>
        <ringGeometry args={[0.26, 0.64, 48]} />
        <meshStandardMaterial color="#1f6f78" roughness={0.45} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>

      {/* Inner curved fundus backdrop */}
      <mesh position={[0, 0, -0.05]}>
        <sphereGeometry args={[1.52, 48, 48, 0, Math.PI * 2, 0, Math.PI]} />
        <meshStandardMaterial color="#8c3211" roughness={0.75} side={THREE.BackSide} />
      </mesh>

      {/* Optic disc (bright amber-cream) */}
      <mesh position={[-0.35, -0.05, -1.43]} rotation={[0, 0.22, 0]}>
        <circleGeometry args={[0.19, 32]} />
        <meshBasicMaterial color="#ffd89e" />
      </mesh>

      {/* Fovea (darker macula center) */}
      <mesh position={[0.28, 0.02, -1.45]} rotation={[0, -0.18, 0]}>
        <circleGeometry args={[0.14, 32]} />
        <meshBasicMaterial color="#571907" />
      </mesh>

      {/* Branching retinal vessels */}
      {vesselLines.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#c92a2a" roughness={0.5} />
        </mesh>
      ))}

      {/* Teal scan ring */}
      <mesh ref={scanRingRef} position={[0, 0, -1.18]}>
        <torusGeometry args={[0.85, 0.018, 12, 64]} />
        <meshBasicMaterial color="#4FD1C5" transparent opacity={0.85} />
      </mesh>

      {/* Amber Grad-CAM attention overlay (illustrative) */}
      <mesh ref={heatmapRef} position={[0.22, 0.14, -1.36]} rotation={[0, -0.12, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshBasicMaterial color="#FFA552" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function EyeHeroCanvas({ scrollProgress }: EyeSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.2], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      aria-label="Interactive 3D illustration of retinal screening inside the eye"
    >
      <ambientLight intensity={0.8} />
      <pointLight position={[2, 3, 4]} intensity={2.4} color="#fff3e0" />
      <pointLight position={[-2, -2, -1]} intensity={1.2} color="#4FD1C5" />
      <ProceduralEye scrollProgress={scrollProgress} />
    </Canvas>
  );
}
