'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EyeSceneProps {
  scrollProgress: number;
}

function ProceduralEye({ scrollProgress }: EyeSceneProps) {
  const eyeGroup = useRef<THREE.Group>(null);
  const irisRef = useRef<THREE.Mesh>(null);
  const corneaRef = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const heatmapRef = useRef<THREE.Mesh>(null);

  // Anatomically inspired superior/inferior temporal and nasal arcades branching from optic disc (-0.35, -0.05, -1.43)
  const vesselTubes = useMemo(() => {
    const disc = new THREE.Vector3(-0.35, -0.05, -1.42);
    const specs: Array<{ pts: THREE.Vector3[]; radius: number }> = [
      // Superior temporal arcade (arches up and around macula/fovea)
      {
        pts: [
          disc,
          new THREE.Vector3(-0.22, 0.24, -1.42),
          new THREE.Vector3(0.12, 0.48, -1.36),
          new THREE.Vector3(0.55, 0.42, -1.25),
          new THREE.Vector3(0.86, 0.18, -1.1),
        ],
        radius: 0.015,
      },
      // Superior temporal secondary branch
      {
        pts: [
          new THREE.Vector3(0.12, 0.48, -1.36),
          new THREE.Vector3(0.32, 0.68, -1.23),
          new THREE.Vector3(0.62, 0.78, -1.04),
        ],
        radius: 0.009,
      },
      // Inferior temporal arcade (arches down and around macula/fovea)
      {
        pts: [
          disc,
          new THREE.Vector3(-0.2, -0.32, -1.41),
          new THREE.Vector3(0.16, -0.52, -1.34),
          new THREE.Vector3(0.58, -0.44, -1.22),
          new THREE.Vector3(0.86, -0.18, -1.08),
        ],
        radius: 0.015,
      },
      // Inferior temporal secondary branch
      {
        pts: [
          new THREE.Vector3(0.16, -0.52, -1.34),
          new THREE.Vector3(0.35, -0.72, -1.2),
          new THREE.Vector3(0.64, -0.8, -1.0),
        ],
        radius: 0.009,
      },
      // Superior nasal branch
      {
        pts: [
          disc,
          new THREE.Vector3(-0.56, 0.22, -1.31),
          new THREE.Vector3(-0.82, 0.48, -1.11),
          new THREE.Vector3(-1.02, 0.62, -0.9),
        ],
        radius: 0.012,
      },
      // Inferior nasal branch
      {
        pts: [
          disc,
          new THREE.Vector3(-0.55, -0.28, -1.3),
          new THREE.Vector3(-0.82, -0.52, -1.09),
          new THREE.Vector3(-1.02, -0.66, -0.88),
        ],
        radius: 0.012,
      },
    ];
    return specs.map(
      (s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s.pts), 32, s.radius, 8, false)
    );
  }, []);

  useFrame((state) => {
    const p = Math.min(Math.max(scrollProgress, 0), 1);

    // Camera travels smoothly from outside (z=5.3) through pupil into fundus (z=0.45)
    const zoomProgress = Math.min(Math.max((p - 0.08) / 0.45, 0), 1);
    const targetZ = THREE.MathUtils.lerp(5.3, 0.45, zoomProgress);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.1);
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      p < 0.2 ? state.pointer.x * 0.3 : 0,
      0.08
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      p < 0.2 ? state.pointer.y * 0.22 : 0,
      0.08
    );
    state.camera.lookAt(0, 0, -1.4);

    // Iris follows pointer gently at 0% scroll and fades out once inside the pupil
    if (eyeGroup.current) {
      const pointerStrength = Math.max(0, 1 - p * 4);
      eyeGroup.current.rotation.y = THREE.MathUtils.lerp(
        eyeGroup.current.rotation.y,
        state.pointer.x * 0.3 * pointerStrength,
        0.08
      );
      eyeGroup.current.rotation.x = THREE.MathUtils.lerp(
        eyeGroup.current.rotation.x,
        -state.pointer.y * 0.22 * pointerStrength,
        0.08
      );
    }

    if (irisRef.current) {
      const irisMat = irisRef.current.material as THREE.MeshStandardMaterial;
      const irisOpacity = p < 0.22 ? 1 : Math.max(0, 1 - (p - 0.22) / 0.18);
      irisMat.opacity = irisOpacity;
      irisRef.current.visible = irisOpacity > 0.02;
    }

    if (corneaRef.current) {
      corneaRef.current.visible = p < 0.38;
    }

    // Teal scan ring sweeps at 58%-95%
    if (scanRingRef.current) {
      const scanActive = p >= 0.58 && p <= 0.96;
      scanRingRef.current.visible = scanActive;
      const sweep = Math.sin(state.clock.elapsedTime * 2.4) * 0.55;
      scanRingRef.current.position.y = sweep;
    }

    // Amber Grad-CAM attention glow fades in 75%-100%
    if (heatmapRef.current) {
      const mat = heatmapRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = p > 0.72 ? Math.min((p - 0.72) / 0.24, 0.65) : 0;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.1);
    }
  });

  return (
    <group ref={eyeGroup}>
      {/* Outer glass-like cornea / sclera shell */}
      <mesh ref={corneaRef}>
        <sphereGeometry args={[1.62, 64, 64]} />
        <meshPhysicalMaterial
          color="#b9e6f2"
          transmission={0.86}
          opacity={1}
          transparent
          roughness={0.08}
          ior={1.4}
          thickness={0.4}
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Iris ring (well inside cornea, clear of posterior fundus) */}
      <mesh ref={irisRef} position={[0, 0, 1.16]}>
        <ringGeometry args={[0.26, 0.64, 64]} />
        <meshStandardMaterial color="#1f6f78" roughness={0.45} metalness={0.1} transparent opacity={1} side={THREE.DoubleSide} />
      </mesh>

      {/* Inner curved posterior fundus hemisphere (only back half, no overlap with iris) */}
      <mesh position={[0, 0, -0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[1.52, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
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
      {vesselTubes.map((geo, idx) => (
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
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [0, 0, 5.3], fov: 42 }}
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
