import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';
import { socket } from '../utils/socket';
import { gameStore } from '../store';
import { createNoise2D, createNoise3D } from 'simplex-noise';

const GRAVITY = 22;
const JUMP_FORCE = 8;

// Simple seeded random to create the noise functions for collision check
function alea(seed: number) {
  let s = seed;
  return function() {
    s = Math.sin(s) * 10000;
    return s - Math.floor(s);
  };
}

export function Player({ setPlayerChunkPos }: { setPlayerChunkPos: (pos: [number, number, number]) => void }) {
  const { camera, scene } = useThree();
  const controlsRef = useRef<any>(null);
  
  // Player physical states
  const playerPosition = useRef(new THREE.Vector3(32, 15, 32));
  const velocity = useRef(new THREE.Vector3());
  const canJump = useRef(false);
  const isFlying = useRef(false);
  const [perspective, setPerspective] = useState<'first' | 'third'>('first');
  
  // Movement keys
  const moveForward = useRef(false);
  const moveBackward = useRef(false);
  const moveLeft = useRef(false);
  const moveRight = useRef(false);
  const moveUp = useRef(false);
  const moveDown = useRef(false);
  
  const noise2DRef = useRef<Function>();
  const noise3DRef = useRef<Function>();
  const lastChunkCoords = useRef({ x: 0, z: 0 });

  useEffect(() => {
    // Re-initialize noise when seed arrives
    const updateNoise = () => {
        if (!noise2DRef.current && gameStore.seed) {
            const prng = alea(gameStore.seed);
            noise2DRef.current = createNoise2D(prng);
            noise3DRef.current = createNoise3D(prng);
        }
    };
    updateNoise();
    const unsub = gameStore.subscribe(updateNoise);
    return unsub;
  }, []);

  useEffect(() => {
    // Set initial position
    camera.position.copy(playerPosition.current);

    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': moveForward.current = true; break;
        case 'KeyA': moveLeft.current = true; break;
        case 'KeyS': moveBackward.current = true; break;
        case 'KeyD': moveRight.current = true; break;
        case 'Space': 
          if (isFlying.current) {
            moveUp.current = true;
          } else if (canJump.current) {
            velocity.current.y = JUMP_FORCE; 
            canJump.current = false;
          }
          break;
        case 'ShiftLeft':
          if (isFlying.current) moveDown.current = true;
          break;
        case 'KeyF':
          isFlying.current = !isFlying.current;
          velocity.current.set(0, 0, 0);
          break;
        case 'KeyC':
          setPerspective(prev => prev === 'first' ? 'third' : 'first');
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': moveForward.current = false; break;
        case 'KeyA': moveLeft.current = false; break;
        case 'KeyS': moveBackward.current = false; break;
        case 'KeyD': moveRight.current = false; break;
        case 'Space': moveUp.current = false; break;
        case 'ShiftLeft': moveDown.current = false; break;
      }
    };
    
    // Raycaster for building/destroying
    const onClick = (e: MouseEvent) => {
        if (!controlsRef.current?.isLocked) return;
        
        const raycaster = new THREE.Raycaster();
        // Always raycast from center of screen (crosshair)
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        
        const intersects = raycaster.intersectObjects(scene.children, true);
        const hit = intersects.find(i => i.object instanceof THREE.InstancedMesh);
        if (hit) {
            const point = hit.point;
            const normal = hit.face?.normal || new THREE.Vector3(0,1,0);
            
            if (e.button === 0) { // Left click (Destroy)
                const p = point.clone().add(normal.clone().multiplyScalar(-0.1));
                const bx = Math.round(p.x);
                const by = Math.round(p.y);
                const bz = Math.round(p.z);
                
                gameStore.setModifiedBlock(bx, by, bz, 0);
                socket.emit('setBlock', { x: bx, y: by, z: bz, type: 0 });
            } else if (e.button === 2) { // Right click (Place)
                const p = point.clone().add(normal.clone().multiplyScalar(0.1));
                const bx = Math.round(p.x);
                const by = Math.round(p.y);
                const bz = Math.round(p.z);
                
                const type = gameStore.selectedBlockType;
                gameStore.setModifiedBlock(bx, by, bz, type);
                socket.emit('setBlock', { x: bx, y: by, z: bz, type });
            }
        }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('mousedown', onClick);
    };
  }, [camera, scene]);

  // Helper to check if a block is solid
  const isSolidBlock = (x: number, y: number, z: number) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);

    if (ry < 0 || ry > 64) return false;

    const key = `${rx},${ry},${rz}`;
    if (gameStore.modifiedBlocks.has(key)) {
      const type = gameStore.modifiedBlocks.get(key);
      return type !== 0 && type !== 11; // Solid if not AIR and not WATER
    }

    if (noise2DRef.current && noise3DRef.current) {
      const elNoise = noise2DRef.current(rx * 0.015, rz * 0.015);
      const detailNoise = noise2DRef.current(rx * 0.05, rz * 0.05) * 0.2;
      const height = Math.floor((elNoise + detailNoise + 1.0) * 8) + 5;

      if (ry <= height) {
        if (ry < height - 1) {
          const caveNoise = noise3DRef.current(rx * 0.1, ry * 0.1, rz * 0.1);
          if (caveNoise > 0.4) return false;
        }
        return true;
      }
    }
    return false;
  };

  // Helper to check AABB collision for the player volume
  const checkCollision = (px: number, py: number, pz: number) => {
    const r = 0.3; // Player width radius
    const h = 1.6; // Player height
    const minX = Math.floor(px - r);
    const maxX = Math.floor(px + r);
    const minY = Math.floor(py - h + 0.1); // Small offset at feet
    const maxY = Math.floor(py);
    const minZ = Math.floor(pz - r);
    const maxZ = Math.floor(pz + r);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          if (isSolidBlock(x, y, z)) {
            return true;
          }
        }
      }
    }
    return false;
  };

  useFrame((state, delta) => {
    if (!controlsRef.current?.isLocked) return;

    // 1. Get Forward / Right movement vectors from Camera Yaw
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const forward = new THREE.Vector3(camDir.x, 0, camDir.z).normalize();
    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    // 2. Compute Target Velocities
    const moveDir = new THREE.Vector3();
    if (moveForward.current) moveDir.add(forward);
    if (moveBackward.current) moveDir.sub(forward);
    if (moveRight.current) moveDir.add(right);
    if (moveLeft.current) moveDir.sub(right);
    moveDir.normalize();

    const speed = isFlying.current ? 16 : 8;

    velocity.current.x = moveDir.x * speed;
    velocity.current.z = moveDir.z * speed;

    if (isFlying.current) {
      velocity.current.y = 0;
      if (moveUp.current) velocity.current.y = speed;
      if (moveDown.current) velocity.current.y = -speed;
    } else {
      velocity.current.y -= GRAVITY * delta;
    }

    // 3. Apply position updates with AABB collision resolution
    if (isFlying.current) {
      playerPosition.current.x += velocity.current.x * delta;
      playerPosition.current.z += velocity.current.z * delta;
      playerPosition.current.y += velocity.current.y * delta;
      canJump.current = false;
    } else {
      // Resolve X collision
      const nextX = playerPosition.current.x + velocity.current.x * delta;
      if (checkCollision(nextX, playerPosition.current.y, playerPosition.current.z)) {
        velocity.current.x = 0;
      } else {
        playerPosition.current.x = nextX;
      }

      // Resolve Z collision
      const nextZ = playerPosition.current.z + velocity.current.z * delta;
      if (checkCollision(playerPosition.current.x, playerPosition.current.y, nextZ)) {
        velocity.current.z = 0;
      } else {
        playerPosition.current.z = nextZ;
      }

      // Resolve Y (gravity/jumping) collision
      const nextY = playerPosition.current.y + velocity.current.y * delta;
      if (checkCollision(playerPosition.current.x, nextY, playerPosition.current.z)) {
        if (velocity.current.y < 0) {
          canJump.current = true;
          // Snap player y to sit on top of the block
          const blockY = Math.floor(playerPosition.current.y - 2.1);
          playerPosition.current.y = blockY + 2.1;
        }
        velocity.current.y = 0;
      } else {
        playerPosition.current.y = nextY;
        // If falling rapidly, disable jumping
        if (velocity.current.y < -0.1) {
          canJump.current = false;
        }
      }
    }

    // 4. Update Camera position according to perspective
    if (perspective === 'first') {
      camera.position.copy(playerPosition.current);
    } else {
      // 3rd Person View: behind and slightly above player
      const offset = new THREE.Vector3(0, 1.5, 4);
      offset.applyQuaternion(camera.quaternion);
      
      // Dampen camera y rotation slightly or just set directly
      camera.position.copy(playerPosition.current).add(offset);
    }

    // 5. Emit socket move event
    if (state.clock.elapsedTime % 0.15 < delta) {
        socket.emit('move', {
            position: [playerPosition.current.x, playerPosition.current.y, playerPosition.current.z],
            rotation: [camera.rotation.x, camera.rotation.y, camera.rotation.z]
        });
    }

    // 6. Manage chunk loading pos
    const cx = Math.floor(playerPosition.current.x / 16);
    const cz = Math.floor(playerPosition.current.z / 16);
    if (cx !== lastChunkCoords.current.x || cz !== lastChunkCoords.current.z) {
        lastChunkCoords.current = { x: cx, z: cz };
        setPlayerChunkPos([playerPosition.current.x, playerPosition.current.y, playerPosition.current.z]);
    }
  });

  return <PointerLockControls ref={controlsRef} />;
}

