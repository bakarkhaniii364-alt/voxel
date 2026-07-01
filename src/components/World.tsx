import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, Environment } from '@react-three/drei';
import { EffectComposer, SSAO, Bloom } from '@react-three/postprocessing';
import { Terrain } from './Terrain';
import { Player } from './Player';
import { OtherPlayers } from './OtherPlayers';
import { Mobs } from './Mobs';

export function World() {
  const [playerChunkPos, setPlayerChunkPos] = useState<[number, number, number]>([0, 50, 0]);

  return (
    <Canvas shadows camera={{ fov: 75 }} gl={{ antialias: false }}>
      <Sky sunPosition={[100, 20, 100]} />
      <ambientLight intensity={0.5} />
      <directionalLight 
         castShadow 
         position={[100, 100, 100]} 
         intensity={1.5} 
         shadow-mapSize={[2048, 2048]} 
         shadow-camera-left={-50} 
         shadow-camera-right={50} 
         shadow-camera-top={50} 
         shadow-camera-bottom={-50} 
      />
      
      <Terrain playerPosition={playerChunkPos} />
      <Player setPlayerChunkPos={setPlayerChunkPos} />
      <OtherPlayers />
      <Mobs />

      
      {/* Postprocessing */}
      <EffectComposer>
        <SSAO
          samples={21}
          radius={0.1}
          intensity={20}
          luminanceInfluence={0.6}
        />
        <Bloom luminanceThreshold={1} intensity={0.5} />
      </EffectComposer>
    </Canvas>
  );
}
