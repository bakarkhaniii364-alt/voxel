import { useEffect, useState } from 'react';
import { gameStore } from '../store';
import { Box } from '@react-three/drei';

export function OtherPlayers() {
    const [players, setPlayers] = useState<any[]>([]);

    useEffect(() => {
        const update = () => {
            setPlayers(Array.from(gameStore.players.entries()).map(([id, state]) => ({ id, ...state })));
        };
        const unsub = gameStore.subscribe(update);
        update();
        return unsub;
    }, []);

    return (
        <>
            {players.map((p) => (
                <Box 
                   key={p.id} 
                   position={p.position} 
                   rotation={p.rotation}
                   args={[1, 1.8, 1]}
                >
                    <meshStandardMaterial color="hotpink" />
                </Box>
            ))}
        </>
    );
}
