import { useEffect, useState } from 'react';
import { gameStore } from '../store';

export function UI() {
  const [selectedBlock, setSelectedBlock] = useState(1);
  const [players, setPlayers] = useState<any[]>([]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
      if (keys.includes(e.key)) {
        const index = parseInt(e.key, 10) - 1;
        const blocksList = [1, 2, 3, 4, 5, 6, 7, 8, 11]; // Map 1-9 to Grass, Dirt, Stone, Wood, Leaves, Glass, Gold, Sand, Water
        const type = blocksList[index];
        setSelectedBlock(type);
        gameStore.selectedBlockType = type;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const update = () => {
        setPlayers(Array.from(gameStore.players.entries()).map(([id, state]) => ({ id, ...state })));
    };
    const unsub = gameStore.subscribe(update);
    update();
    return unsub;
  }, []);

  const blocks = [
    { type: 1, name: 'Grass', texture: '/textures/grass_block_top.png' },
    { type: 2, name: 'Dirt', texture: '/textures/dirt.png' },
    { type: 3, name: 'Stone', texture: '/textures/stone.png' },
    { type: 4, name: 'Wood', texture: '/textures/oak_log.png' },
    { type: 5, name: 'Leaves', texture: '/textures/oak_leaves.png' },
    { type: 6, name: 'Glass', texture: '/textures/glass.png' },
    { type: 7, name: 'Gold', texture: '/textures/gold_block.png' },
    { type: 8, name: 'Sand', texture: '/textures/sand.png' },
    { type: 11, name: 'Water', texture: '/textures/water_still.png' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col p-8 z-[100] font-sans text-white">
      <div className="flex justify-between items-start">
          <div className="flex flex-col gap-3">
              <div className="bg-black/40 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[1px] border border-white/10 flex items-center w-fit gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22C55E]"></div>
                  Global Alpha Server
              </div>
              <div className="text-[10px] uppercase opacity-40 leading-relaxed">
                  BIOME: Dynamic Procedural
              </div>
          </div>

          <div className="flex flex-col gap-2 items-end">
              <div className="bg-black/50 px-3 py-1 rounded-md text-[11px] border border-white/5">
                Local Player (You)
              </div>
              {players.map((p, idx) => (
                  <div key={p.id} className="bg-black/50 px-3 py-1 rounded-md text-[11px] border border-white/5 opacity-60">
                     Player {idx + 1}
                  </div>
              ))}
          </div>
      </div>

      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 w-6 h-6 -translate-x-1/2 -translate-y-1/2 border-2 border-white/80 rounded-[2px]">
        <div className="absolute bg-white w-[1px] h-8 left-1/2 top-[-4px] -translate-x-1/2" />
        <div className="absolute bg-white h-[1px] w-8 top-1/2 left-[-4px] -translate-y-1/2" />
      </div>

      <div className="absolute bottom-8 left-8 text-[11px] opacity-60">
        [CLICK] LOCK CURSOR &nbsp; [LMB] DESTROY &nbsp; [RMB] PLACE &nbsp; [1-9] SELECT &nbsp; [F] FLY &nbsp; [C] CAMERA
      </div>

      <div className="absolute bottom-8 right-8 bg-black/40 p-3 rounded-xl text-[10px] uppercase tracking-[0.5px] border border-white/10 min-w-40">
          <div className="flex justify-between gap-6 mb-1">
              <span>SSR REFLECTIONS</span>
              <span className="text-blue-400">ENABLED</span>
          </div>
          <div className="flex justify-between gap-6 mb-1">
              <span>SSAO OCCLUSION</span>
              <span className="text-blue-400">ULTRA</span>
          </div>
          <div className="flex justify-between gap-6">
              <span>VOXEL POOL</span>
              <span className="text-blue-400">DYNAMIC</span>
          </div>
      </div>

      {/* Toolbar */}
      <div className="mt-auto flex gap-3 bg-black/60 backdrop-blur-md p-2 rounded-xl border border-white/10 self-center pointer-events-auto">
        {blocks.map((b) => (
          <div
            key={b.type}
            className={`w-[54px] h-[54px] rounded-lg border flex flex-col items-center justify-center cursor-pointer transition-all relative group ${
              selectedBlock === b.type 
                ? 'border-blue-400 border-2 shadow-[0_0_15px_rgba(96,165,250,0.4)] bg-blue-400/15' 
                : 'border-white/10 bg-white/5 hover:bg-white/10'
            }`}
            onClick={() => {
                setSelectedBlock(b.type);
                gameStore.selectedBlockType = b.type;
            }}
          >
            {/* Texture Icon */}
            <div 
              style={{ 
                width: '32px', 
                height: '32px', 
                backgroundImage: `url(${b.texture})`,
                backgroundSize: 'cover',
                imageRendering: 'pixelated'
              }} 
            />
            {/* Tooltip */}
            <span className="absolute bottom-[60px] bg-black text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10">
              {b.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

