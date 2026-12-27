'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface DistrictNetworkCanvasProps {
  phcCount: number;
  bandwidthMbps: number;
}

function NetworkScene({ phcCount, bandwidthMbps }: DistrictNetworkCanvasProps) {
  const phcRef = useRef<THREE.InstancedMesh>(null);
  const packetRef = useRef<THREE.InstancedMesh>(null);

  const phcPositions = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < phcCount; i++) {
      const angle = (i / phcCount) * Math.PI * 2;
      const radius = 2.1 + (i % 2) * 0.45;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    return pts;
  }, [phcCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (phcRef.current) {
      phcPositions.forEach((pos, i) => {
        dummy.position.copy(pos);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        phcRef.current!.setMatrixAt(i, dummy.matrix);
      });
      phcRef.current.instanceMatrix.needsUpdate = true;
    }

    if (packetRef.current) {
      const speed = Math.max(0.2, Math.min(bandwidthMbps / 10, 2.0));
      const tBase = state.clock.elapsedTime * speed;
      phcPositions.forEach((pos, i) => {
        const progress = (tBase + i * 0.17) % 1;
        dummy.position.lerpVectors(pos, new THREE.Vector3(0, 0.1, 0), progress);
        dummy.scale.setScalar(0.8);
        dummy.updateMatrix();
        packetRef.current!.setMatrixAt(i, dummy.matrix);
      });
      packetRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Central District Hospital Hub */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.32, 0.38, 0.45, 24]} />
        <meshStandardMaterial color="#FFA552" emissive="#FFA552" emissiveIntensity={0.25} />
      </mesh>

      {/* Instanced Rural PHCs */}
      <instancedMesh ref={phcRef} args={[undefined, undefined, phcCount]}>
        <boxGeometry args={[0.16, 0.16, 0.16]} />
        <meshStandardMaterial color="#4FD1C5" />
      </instancedMesh>

      {/* Instanced In-Flight Screening Packets */}
      <instancedMesh ref={packetRef} args={[undefined, undefined, phcCount]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial color="#EAF2F4" />
      </instancedMesh>

      {/* Subtle ground ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <ringGeometry args={[2.0, 2.6, 64]} />
        <meshBasicMaterial color="#1A4060" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

export default function DistrictNetworkCanvas(props: DistrictNetworkCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 3.6, 4.4], fov: 42 }}
      aria-label="Simulated 3D district telemedicine network showing rural PHCs sending scans to a hub"
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 3]} intensity={1.2} />
      <NetworkScene {...props} />
      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2.2} />
    </Canvas>
  );
}
