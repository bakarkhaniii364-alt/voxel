import { useEffect, useRef, useState, useMemo } from 'react';
import { useTexture, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { socket } from '../utils/socket';

interface Mob {
  id: string;
  type: 'pig' | 'creeper' | 'zombie';
  position: [number, number, number];
  rotation: [number, number, number];
}

// Helper to create pixel-perfect face materials from a Minecraft skin layout
function getBoxMaterials(
  texture: THREE.Texture,
  px: [number, number, number, number], // right
  nx: [number, number, number, number], // left
  py: [number, number, number, number], // top
  ny: [number, number, number, number], // bottom
  pz: [number, number, number, number], // front
  nz: [number, number, number, number], // back
  texW = 64,
  texH = 32
) {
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

function PigModel({ texture }: { texture: THREE.Texture }) {
  const legFL = useRef<THREE.Mesh>(null);
  const legFR = useRef<THREE.Mesh>(null);
  const legBL = useRef<THREE.Mesh>(null);
  const legBR = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const swing = Math.sin(state.clock.getElapsedTime() * 10) * 0.5;
    if (legFL.current) legFL.current.rotation.x = swing;
    if (legFR.current) legFR.current.rotation.x = -swing;
    if (legBL.current) legBL.current.rotation.x = -swing;
    if (legBR.current) legBR.current.rotation.x = swing;
  });

  const materials = useMemo(() => {
    return {
      head: getBoxMaterials(texture, [0,8,8,8], [16,8,8,8], [8,0,8,8], [16,0,8,8], [8,8,8,8], [24,8,8,8]),
      body: getBoxMaterials(texture, [28,16,8,16], [46,16,8,16], [36,8,10,16], [46,8,10,16], [36,16,10,16], [54,16,10,16]),
      leg: getBoxMaterials(texture, [0,20,4,12], [8,20,4,12], [4,16,4,4], [8,16,4,4], [4,20,4,12], [12,20,4,12])
    };
  }, [texture]);

  return (
    <group position={[0, -0.4, 0]}>
      {/* Torso */}
      <mesh position={[0, 0.45, 0]} material={materials.body} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.6, 1.2]} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.8, 0.55]} material={materials.head} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
      </mesh>
      {/* Legs */}
      <mesh ref={legFL} position={[-0.3, 0.2, 0.4]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.4, 0.2]} />
      </mesh>
      <mesh ref={legFR} position={[0.3, 0.2, 0.4]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.4, 0.2]} />
      </mesh>
      <mesh ref={legBL} position={[-0.3, 0.2, -0.4]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.4, 0.2]} />
      </mesh>
      <mesh ref={legBR} position={[0.3, 0.2, -0.4]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.4, 0.2]} />
      </mesh>
    </group>
  );
}

function CreeperModel({ texture }: { texture: THREE.Texture }) {
  const legFL = useRef<THREE.Mesh>(null);
  const legFR = useRef<THREE.Mesh>(null);
  const legBL = useRef<THREE.Mesh>(null);
  const legBR = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const swing = Math.sin(state.clock.getElapsedTime() * 10) * 0.5;
    if (legFL.current) legFL.current.rotation.x = swing;
    if (legFR.current) legFR.current.rotation.x = -swing;
    if (legBL.current) legBL.current.rotation.x = -swing;
    if (legBR.current) legBR.current.rotation.x = swing;
  });

  const materials = useMemo(() => {
    return {
      head: getBoxMaterials(texture, [0,8,8,8], [16,8,8,8], [8,0,8,8], [16,0,8,8], [8,8,8,8], [24,8,8,8]),
      body: getBoxMaterials(texture, [16,20,4,12], [28,20,4,12], [20,16,8,4], [28,16,8,4], [20,20,8,12], [32,20,8,12]),
      leg: getBoxMaterials(texture, [0,20,4,6], [8,20,4,6], [4,16,4,4], [8,16,4,4], [4,20,4,6], [12,20,4,6])
    };
  }, [texture]);

  return (
    <group position={[0, -0.9, 0]}>
      {/* Torso */}
      <mesh position={[0, 0.8, 0]} material={materials.body} castShadow receiveShadow>
        <boxGeometry args={[0.6, 1.0, 0.3]} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.55, 0]} material={materials.head} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
      </mesh>
      {/* Legs */}
      <mesh ref={legFL} position={[-0.2, 0.15, 0.15]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.3, 0.3]} />
      </mesh>
      <mesh ref={legFR} position={[0.2, 0.15, 0.15]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.3, 0.3]} />
      </mesh>
      <mesh ref={legBL} position={[-0.2, 0.15, -0.15]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.3, 0.3]} />
      </mesh>
      <mesh ref={legBR} position={[0.2, 0.15, -0.15]} material={materials.leg} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.3, 0.3]} />
      </mesh>
    </group>
  );
}

function GlbZombieModel() {
  const { scene } = useGLTF('/models/zombie.glb');
  
  // Clone the scene so multiple instances render without sharing matrices
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    
    // Enable shadows for the loaded GLB mesh
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return (
    <primitive 
      object={clonedScene} 
      scale={0.45} 
      position={[0, -0.9, 0]} 
    />
  );
}

export function Mobs() {
  const [mobs, setMobs] = useState<Mob[]>([]);

  // Load blocky textures
  const textures = {
    pig: useTexture('/textures/entity/pig/pig.png'),
    creeper: useTexture('/textures/entity/creeper/creeper.png')
  };

  // Set nearest filtering
  useEffect(() => {
    Object.values(textures).forEach(t => {
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
    });
  }, [textures]);

  useEffect(() => {
    // Sync initial state
    const handleInit = (data: any) => {
      if (data.mobs) {
        setMobs(data.mobs);
      }
    };

    // Live sync movements
    const handleUpdate = (updatedMobs: Mob[]) => {
      setMobs(updatedMobs);
    };

    socket.on('init', handleInit);
    socket.on('mobsUpdate', handleUpdate);

    return () => {
      socket.off('init', handleInit);
      socket.off('mobsUpdate', handleUpdate);
    };
  }, []);

  return (
    <>
      {mobs.map(mob => (
        <group key={mob.id} position={mob.position} rotation={[0, mob.rotation[1], 0]}>
          {mob.type === 'pig' && <PigModel texture={textures.pig} />}
          {mob.type === 'creeper' && <CreeperModel texture={textures.creeper} />}
          {mob.type === 'zombie' && <GlbZombieModel />}
        </group>
      ))}
    </>
  );
}

// Preload the GLB zombie model
useGLTF.preload('/models/zombie.glb');
