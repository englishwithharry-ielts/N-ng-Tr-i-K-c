import { useMemo } from 'react';

export interface MapProximityCandidate {
  id: string;
  x: number;
  y: number;
  promptY: number;
  radius: number;
  label: string;
  icon: string;
  onTrigger: () => void;
}

/**
 * Finds the nearest interactive map landmark whose radius contains the player position.
 * Returns both the full candidate (for floating [E] action button) and its id (to avoid duplicate hover labels).
 */
export function useMapProximity(
  playerPos: { x: number; y: number },
  candidates: MapProximityCandidate[]
): { activeCandidate: MapProximityCandidate | null; proximityId: string | null } {
  return useMemo(() => {
    let best: MapProximityCandidate | null = null;
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = Math.hypot(playerPos.x - c.x, playerPos.y - c.y);
      if (d <= c.radius && d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return {
      activeCandidate: best,
      proximityId: best?.id ?? null,
    };
  }, [playerPos.x, playerPos.y, candidates]);
}
