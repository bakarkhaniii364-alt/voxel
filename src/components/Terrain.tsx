import { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { generateChunk } from '../utils/terrain';
import { gameStore } from '../store';
import { BLOCK_TYPES } from '../types';

const CHUNK_RENDER_DISTANCE = 4; // Renders 9x9 chunks around player

export function Terrain({ playerPosition }: { playerPosition: [number, number, number] }) {
  // Load Minecraft textures
  const textures = useTexture({
    grassTop: '/textures/grass_block_top.png',
    grassSide: '/textures/grass_block_side.png',
    dirt: '/textures/dirt.png',
    stone: '/textures/stone.png',
    woodSide: '/textures/oak_log.png',
    woodTop: '/textures/oak_log_top.png',
    leaves: '/textures/oak_leaves.png',
    glass: '/textures/glass.png',
    gold: '/textures/gold_block.png',
    sand: '/textures/sand.png',
    snow: '/textures/snow.png',
    cactusSide: '/textures/cactus_side.png',
    cactusTop: '/textures/cactus_top.png',
    water: '/textures/water_still.png',
  });

  // Set nearest filtering for crisp pixel art look
  useMemo(() => {
    Object.values(textures).forEach((t) => {
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
    });
  }, [textures]);

  const [chunks, setChunks] = useState<{ position: [number, number, number], type: number }[]>([]);

  // When player moves to a new chunk, or when blocks are modified, regenerate chunks
  useEffect(() => {
    const generate = () => {
      let playerChunkX = Math.floor(playerPosition[0] / 16);
      let playerChunkZ = Math.floor(playerPosition[2] / 16);
      
      const newBlocks: { position: [number, number, number], type: number }[] = [];
      
      for (let x = -CHUNK_RENDER_DISTANCE; x <= CHUNK_RENDER_DISTANCE; x++) {
        for (let z = -CHUNK_RENDER_DISTANCE; z <= CHUNK_RENDER_DISTANCE; z++) {
           newBlocks.push(...generateChunk(playerChunkX + x, playerChunkZ + z));
        }
      }
      setChunks(newBlocks);
    };

    generate();

    const unsubscribe = gameStore.subscribe(() => {
        generate();
    });
    
    return unsubscribe;
  }, [Math.floor(playerPosition[0]/16), Math.floor(playerPosition[2]/16)]);

  // Group blocks by type
  const blocksByType = useMemo(() => {
    const groups: Record<number, [number, number, number][]> = {};
    // Initialize all types
    Object.values(BLOCK_TYPES).forEach(type => {
      if (type !== BLOCK_TYPES.AIR) {
        groups[type] = [];
      }
    });
    
    for (const block of chunks) {
      if (groups[block.type]) {
        groups[block.type].push(block.position);
      }
    }
    return groups;
  }, [chunks]);

  // Create refs for each instanced mesh
  const meshRefs = useRef<Record<number, THREE.InstancedMesh | null>>({});

  // Update instance matrices when chunk data changes
  useEffect(() => {
    const dummy = new THREE.Object3D();
    
    Object.entries(blocksByType).forEach(([typeStr, positions]) => {
      const type = parseInt(typeStr, 10);
      const mesh = meshRefs.current[type];
      if (mesh) {
        let i = 0;
        for (const pos of positions as [number, number, number][]) {
          dummy.position.set(pos[0], pos[1], pos[2]);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          i++;
        }
        mesh.count = i;
        mesh.instanceMatrix.needsUpdate = true;
      }
    });
  }, [blocksByType]);

  // Define materials for each block type
  const blockMaterials = useMemo(() => {
    return {
      [BLOCK_TYPES.GRASS]: [
        new THREE.MeshStandardMaterial({ map: textures.grassSide, roughness: 0.8 }), // px
        new THREE.MeshStandardMaterial({ map: textures.grassSide, roughness: 0.8 }), // nx
        new THREE.MeshStandardMaterial({ map: textures.grassTop, roughness: 0.8 }),  // py
        new THREE.MeshStandardMaterial({ map: textures.dirt, roughness: 0.8 }),      // ny
        new THREE.MeshStandardMaterial({ map: textures.grassSide, roughness: 0.8 }), // pz
        new THREE.MeshStandardMaterial({ map: textures.grassSide, roughness: 0.8 }), // nz
      ],
      [BLOCK_TYPES.DIRT]: new THREE.MeshStandardMaterial({ map: textures.dirt, roughness: 0.8 }),
      [BLOCK_TYPES.STONE]: new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.8 }),
      [BLOCK_TYPES.WOOD]: [
        new THREE.MeshStandardMaterial({ map: textures.woodSide, roughness: 0.8 }), // px
        new THREE.MeshStandardMaterial({ map: textures.woodSide, roughness: 0.8 }), // nx
        new THREE.MeshStandardMaterial({ map: textures.woodTop, roughness: 0.8 }),  // py
        new THREE.MeshStandardMaterial({ map: textures.woodTop, roughness: 0.8 }),  // ny
        new THREE.MeshStandardMaterial({ map: textures.woodSide, roughness: 0.8 }), // pz
        new THREE.MeshStandardMaterial({ map: textures.woodSide, roughness: 0.8 }), // nz
      ],
      [BLOCK_TYPES.LEAVES]: new THREE.MeshStandardMaterial({ map: textures.leaves, transparent: true, opacity: 0.8, roughness: 0.8 }),
      [BLOCK_TYPES.GLASS]: new THREE.MeshStandardMaterial({ map: textures.glass, transparent: true, opacity: 0.3, roughness: 0.2 }),
      [BLOCK_TYPES.GOLD]: new THREE.MeshStandardMaterial({ map: textures.gold, metalness: 0.8, roughness: 0.2 }),
      [BLOCK_TYPES.SAND]: new THREE.MeshStandardMaterial({ map: textures.sand, roughness: 0.9 }),
      [BLOCK_TYPES.SNOW]: new THREE.MeshStandardMaterial({ map: textures.snow, roughness: 0.9 }),
      [BLOCK_TYPES.CACTUS]: [
        new THREE.MeshStandardMaterial({ map: textures.cactusSide, roughness: 0.8 }), // px
        new THREE.MeshStandardMaterial({ map: textures.cactusSide, roughness: 0.8 }), // nx
        new THREE.MeshStandardMaterial({ map: textures.cactusTop, roughness: 0.8 }),  // py
        new THREE.MeshStandardMaterial({ map: textures.cactusTop, roughness: 0.8 }),  // ny
        new THREE.MeshStandardMaterial({ map: textures.cactusSide, roughness: 0.8 }), // pz
        new THREE.MeshStandardMaterial({ map: textures.cactusSide, roughness: 0.8 }), // nz
      ],
      [BLOCK_TYPES.WATER]: new THREE.MeshStandardMaterial({ map: textures.water, transparent: true, opacity: 0.6, depthWrite: false, roughness: 0.2 })
    };
  }, [textures]);

  return (
    <>
      {Object.entries(blocksByType).map(([typeStr, positions]) => {
        const type = parseInt(typeStr, 10);
        const mat = blockMaterials[type as keyof typeof blockMaterials];
        const positionsArray = positions as [number, number, number][];
        const count = positionsArray.length > 0 ? positionsArray.length : 1; // Minimally 1 to avoid empty mesh errors
        return (
          <instancedMesh
            key={`${type}-${count}`}
            ref={(el) => { meshRefs.current[type] = el; }}
            args={[undefined, undefined, count]}
            material={mat}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[1, 1, 1]} />
          </instancedMesh>
        );
      })}
    </>
  );
}

