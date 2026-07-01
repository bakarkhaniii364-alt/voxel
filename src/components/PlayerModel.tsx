import { useMemo, useRef } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerModelProps {
  skinUrl: string;
  isMoving?: boolean;
}

function getBoxMaterials(
  texture: THREE.Texture,
  px: [number, number, number, number], // right
  nx: [number, number, number, number], // left
  py: [number, number, number, number], // top
  ny: [number, number, number, number], // bottom
  pz: [number, number, number, number], // front
  nz: [number, number, number, number]  // back
) {
  const texW = 64;
  const texH = 64;
  const createMaterial = (coords: [number, number, number, number]) => {
    const tex = texture.clone();
    tex.repeat.set(coords[2] / texW, coords[3] / texH);
    tex.offset.set(coords[0] / texW, 1.0 - (coords[1] + coords[3]) / texH);
    tex.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, transparent: true, alphaTest: 0.5 });
  };
  return [
    createMaterial(px),
    createMaterial(nx),
    createMaterial(py),
    createMaterial(ny),
    createMaterial(pz),
    createMaterial(nz)
  ];
}

export function SteveModel({ skinUrl, isMoving = true }: PlayerModelProps) {
  const texture = useTexture(skinUrl);
  
  useMemo(() => {
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
  }, [texture]);

  const armL = useRef<THREE.Mesh>(null);
  const armR = useRef<THREE.Mesh>(null);
  const legL = useRef<THREE.Mesh>(null);
  const legR = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    const speedMultiplier = isMoving ? 10 : 0;
    const swing = Math.sin(elapsed * speedMultiplier) * 0.5;
    
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (armL.current) armL.current.rotation.x = -swing;
    if (armR.current) armR.current.rotation.x = swing;
  });

  const materials = useMemo(() => {
    return {
      head: getBoxMaterials(texture, [0,8,8,8], [16,8,8,8], [8,0,8,8], [16,0,8,8], [8,8,8,8], [24,8,8,8]),
      body: getBoxMaterials(texture, [16,20,4,12], [28,20,4,12], [20,16,8,4], [28,16,8,4], [20,20,8,12], [32,20,8,12]),
      arm: getBoxMaterials(texture, [40,20,4,12], [48,20,4,12], [44,16,4,4], [48,16,4,4], [44,20,4,12], [52,20,4,12]),
      leg: getBoxMaterials(texture, [0,20,4,12], [8,20,4,12], [4,16,4,4], [8,16,4,4], [4,20,4,12], [12,20,4,12])
    };
  }, [texture]);

  return (
    <group position={[0, -0.9, 0]}>
      {/* Torso */}
      <mesh position={[0, 0.9, 0]} material={materials.body} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.75, 0.25]} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.5, 0]} material={materials.head} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
      </mesh>
      {/* Left Arm */}
      <mesh ref={armL} position={[-0.375, 0.9, 0]} material={materials.arm} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.75, 0.25]} />
      </mesh>
      {/* Right Arm */}
      <mesh ref={armR} position={[0.375, 0.9, 0]} material={materials.arm} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.75, 0.25]} />
      </mesh>
      {/* Left Leg */}
      <mesh ref={legL} position={[-0.125, 0.375, 0]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.75, 0.25]} />
      </mesh>
      {/* Right Leg */}
      <mesh ref={legR} position={[0.125, 0.375, 0]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.75, 0.25]} />
      </mesh>
    </group>
  );
}
