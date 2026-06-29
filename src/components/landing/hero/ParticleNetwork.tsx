'use client';

import * as React from 'react';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

export function ParticleNetwork() {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  const particleCount = 150;
  const maxDistance = 2.5;

  const [[positions, colors], setInitData] = useState(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);
    const color = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15;

      color.setHSL(0.6 + Math.random() * 0.1, 0.8, 0.6);
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }
    return [pos, col];
  });

  const [initialVelocities] = useState(() => {
    const vel = [];
    for (let i = 0; i < particleCount; i++) {
      vel.push({
        x: (Math.random() - 0.5) * 0.02,
        y: (Math.random() - 0.5) * 0.02,
        z: (Math.random() - 0.5) * 0.02,
      });
    }
    return vel;
  });
  const velocitiesRef = useRef(initialVelocities);

  const lineGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const linePos = new Float32Array(particleCount * particleCount * 3);
    geometry.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    return geometry;
  }, [particleCount]);

  const pointer = useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame((state) => {
    if (!pointsRef.current || !linesRef.current) return;

    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const posArray = posAttr.array as Float32Array;

    const linePosAttr = linesRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const linePosArray = linePosAttr.array as Float32Array;

    let vertexpos = 0;
    let numConnected = 0;

    const targetRotationX = pointer.current.y * 0.2;
    const targetRotationY = pointer.current.x * 0.2;

    pointsRef.current.rotation.y += (targetRotationY - pointsRef.current.rotation.y) * 0.05 + 0.001;
    linesRef.current.rotation.y += (targetRotationY - linesRef.current.rotation.y) * 0.05 + 0.001;
    pointsRef.current.rotation.x +=
      (targetRotationX - pointsRef.current.rotation.x) * 0.05 + 0.0005;
    linesRef.current.rotation.x += (targetRotationX - linesRef.current.rotation.x) * 0.05 + 0.0005;

    for (let i = 0; i < particleCount; i++) {
      // Update positions based on velocity
      posArray[i * 3] += velocitiesRef.current[i].x;
      posArray[i * 3 + 1] += velocitiesRef.current[i].y;
      posArray[i * 3 + 2] += velocitiesRef.current[i].z;

      // Bounce off invisible boundaries
      if (Math.abs(posArray[i * 3]) > 7.5) velocitiesRef.current[i].x *= -1;
      if (Math.abs(posArray[i * 3 + 1]) > 7.5) velocitiesRef.current[i].y *= -1;
      if (Math.abs(posArray[i * 3 + 2]) > 7.5) velocitiesRef.current[i].z *= -1;

      // Mouse repulsion (simple)
      const dxMouse = posArray[i * 3] - pointer.current.x * 5;
      const dyMouse = posArray[i * 3 + 1] - pointer.current.y * 5;
      const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

      if (distMouse < 2) {
        posArray[i * 3] += dxMouse * 0.02;
        posArray[i * 3 + 1] += dyMouse * 0.02;
      }

      // Check connections
      for (let j = i + 1; j < particleCount; j++) {
        const dx = posArray[i * 3] - posArray[j * 3];
        const dy = posArray[i * 3 + 1] - posArray[j * 3 + 1];
        const dz = posArray[i * 3 + 2] - posArray[j * 3 + 2];
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < maxDistance * maxDistance) {
          linePosArray[vertexpos++] = posArray[i * 3];
          linePosArray[vertexpos++] = posArray[i * 3 + 1];
          linePosArray[vertexpos++] = posArray[i * 3 + 2];

          linePosArray[vertexpos++] = posArray[j * 3];
          linePosArray[vertexpos++] = posArray[j * 3 + 1];
          linePosArray[vertexpos++] = posArray[j * 3 + 2];

          numConnected++;
        }
      }
    }

    linesRef.current.geometry.setDrawRange(0, numConnected * 2);
    linesRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          vertexColors
          transparent
          opacity={0.8}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments ref={linesRef} geometry={lineGeometry}>
        <lineBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
    </>
  );
}
