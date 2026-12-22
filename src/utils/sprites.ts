import { SoilTier } from '../types/game';

const CROP_SPRITE_MODULES = import.meta.glob('../assets/crops/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const MAP_SOIL_MODULES = import.meta.glob('../assets/map/soil-*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

export const SOIL_TIER_SPRITE_FILES: Record<SoilTier, string> = {
  normal: 'soil-1-normal.png',
  red: 'soil-2-red.png',
  black: 'soil-3-black.png',
  jade: 'soil-4-jade.png',
  celestial: 'soil-5-celestial.png',
};

/**
 * Returns the Vite-resolved URL for a crop PNG in `src/assets/crops/<cropId>.png`.
 * Excludes `soil-*.png` textures. Returns `undefined` when missing so callers fall back safely.
 */
export function getCropSprite(cropId: string): string | undefined {
  if (!cropId || cropId.startsWith('soil-')) return undefined;
  return CROP_SPRITE_MODULES[`../assets/crops/${cropId}.png`];
}

/**
 * Returns the Vite-resolved URL for one of the 5 soil tier PNG textures.
 * Checks `src/assets/map/` first, then falls back to `src/assets/crops/` where the uploaded files live.
 */
export function getSoilSprite(tier: SoilTier): string | undefined {
  const file = SOIL_TIER_SPRITE_FILES[tier] ?? SOIL_TIER_SPRITE_FILES.normal;
  return (
    MAP_SOIL_MODULES[`../assets/map/${file}`] ??
    CROP_SPRITE_MODULES[`../assets/crops/${file}`]
  );
}
