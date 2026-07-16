import { io } from 'socket.io-client';
import { gameStore } from '../store';
import { initTerrainGenerator } from './terrain';

// Connect to the same origin where the server is running
export const socket = io();

socket.on('init', (data) => {
    gameStore.setSeed(data.seed);
    initTerrainGenerator(data.seed);
    
    // Set other players
    for (const p of data.players) {
        if (p.id !== socket.id) {
            gameStore.setPlayer(p.id, { position: p.position, rotation: p.rotation });
        }
    }
    
    // Set modified blocks
    for (const [key, type] of data.modifiedBlocks) {
        gameStore.modifiedBlocks.set(key, type);
    }
    // Force rerender initially (must use emitBlockChange so Terrain regenerates)
    gameStore.emitBlockChange();
});

socket.on('playerJoin', (player) => {
    gameStore.setPlayer(player.id, { position: player.position, rotation: player.rotation });
});

socket.on('playerMove', (player) => {
    gameStore.setPlayer(player.id, { position: player.position, rotation: player.rotation });
});

socket.on('playerLeave', (id) => {
    gameStore.removePlayer(id);
});

socket.on('blockChanged', (data) => {
    gameStore.setModifiedBlock(data.x, data.y, data.z, data.type);
});
