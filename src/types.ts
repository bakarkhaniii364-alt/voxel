export const BLOCK_TYPES = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  WOOD: 4,
  LEAVES: 5,
  GLASS: 6,
  GOLD: 7,
  SAND: 8,
  SNOW: 9,
  CACTUS: 10,
  WATER: 11
};

export interface PlayerState {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
}

export interface BlockData {
  x: number;
  y: number;
  z: number;
  type: number; // 0 = empty, 1 = grass, 2 = dirt, etc.
}

export interface InitData {
  seed: number;
  players: PlayerState[];
  modifiedBlocks: [string, number][]; // [ "x,y,z", type ]
}

