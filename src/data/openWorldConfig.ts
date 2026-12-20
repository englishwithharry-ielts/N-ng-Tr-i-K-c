export const WORLD_W = 2400;
export const WORLD_H = 1600;

// Offset placing the existing 1160x480 farm core cleanly in the center of the open world
export const FARM_OX = 620;
export const FARM_OY = 560;

export type OpenWorldZoneId = 'farm' | 'plaza' | 'beach' | 'forest';

export interface WorldZoneConfig {
  id: OpenWorldZoneId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  dotColor: string;
  /** World coordinates where fast travel places the player */
  spawnX: number;
  spawnY: number;
  /** Approximate zone center for minimap marker */
  mapX: number;
  mapY: number;
  /** Approximate bounding box for detecting current player zone */
  bounds: { x1: number; y1: number; x2: number; y2: number };
}

export const WORLD_ZONES: WorldZoneConfig[] = [
  {
    id: 'forest',
    name: 'Rừng Thông & Góc Học Tập',
    shortName: 'Rừng Thông',
    icon: '🌲',
    color: '#0f766e',
    dotColor: '#14b8a6',
    spawnX: 1200,
    spawnY: 360,
    mapX: 1200,
    mapY: 265,
    bounds: { x1: 520, y1: 0, x2: 1840, y2: 515 },
  },
  {
    id: 'farm',
    name: 'Khu Nông Trại',
    shortName: 'Nông trại',
    icon: '🌾',
    color: '#15803d',
    dotColor: '#4ade80',
    spawnX: 1094,
    spawnY: 964,
    mapX: 1200,
    mapY: 820,
    bounds: { x1: 520, y1: 515, x2: 1795, y2: 1120 },
  },
  {
    id: 'plaza',
    name: 'Quảng Trường Làng',
    shortName: 'Quảng trường',
    icon: '🏘️',
    color: '#b45309',
    dotColor: '#fbbf24',
    spawnX: 2040,
    spawnY: 860,
    mapX: 2075,
    mapY: 810,
    bounds: { x1: 1795, y1: 350, x2: 2400, y2: 1240 },
  },
  {
    id: 'beach',
    name: 'Bến Biển',
    shortName: 'Bến biển',
    icon: '🏖️',
    color: '#0284c7',
    dotColor: '#38bdf8',
    spawnX: 1200,
    spawnY: 1320,
    mapX: 1200,
    mapY: 1365,
    bounds: { x1: 520, y1: 1120, x2: 1840, y2: 1600 },
  },
];

export function detectCurrentZone(x: number, y: number): WorldZoneConfig {
  for (const z of WORLD_ZONES) {
    if (x >= z.bounds.x1 && x <= z.bounds.x2 && y >= z.bounds.y1 && y <= z.bounds.y2) {
      return z;
    }
  }
  return WORLD_ZONES[1]; // default farm
}

export type ForageKind = 'mushroom' | 'berry' | 'herb';

export interface ForageSpotConfig {
  id: string;
  kind: ForageKind;
  name: string;
  icon: string;
  promptLabel: string;
  x: number;
  y: number;
  rewardCoins: number;
  rewardXp: number;
  rewardCropId?: string;
  rewardCropName?: string;
  rewardCropIcon?: string;
  rewardCropQty?: number;
}

export const FORAGE_SPOTS: ForageSpotConfig[] = [
  {
    id: 'forest_mushroom_1',
    kind: 'mushroom',
    name: 'Nấm đỏ rừng thông',
    icon: '🍄',
    promptLabel: 'Hái nấm',
    x: 910,
    y: 265,
    rewardCoins: 45,
    rewardXp: 18,
  },
  {
    id: 'forest_berry_1',
    kind: 'berry',
    name: 'Quả mọng dại',
    icon: '🫐',
    promptLabel: 'Hái dâu',
    x: 1035,
    y: 195,
    rewardCoins: 40,
    rewardXp: 20,
    rewardCropId: 'strawberry',
    rewardCropName: 'Dâu tây',
    rewardCropIcon: '🍓',
    rewardCropQty: 1,
  },
  {
    id: 'forest_herb_1',
    kind: 'herb',
    name: 'Cỏ thơm buổi sáng',
    icon: '🌿',
    promptLabel: 'Nhặt thảo mộc',
    x: 1125,
    y: 318,
    rewardCoins: 35,
    rewardXp: 22,
  },
  {
    id: 'forest_mushroom_2',
    kind: 'mushroom',
    name: 'Nấm mỡ vàng',
    icon: '🍄',
    promptLabel: 'Hái nấm',
    x: 1515,
    y: 345,
    rewardCoins: 55,
    rewardXp: 22,
  },
  {
    id: 'forest_berry_2',
    kind: 'berry',
    name: 'Bụi mâm xôi rừng',
    icon: '🍓',
    promptLabel: 'Hái dâu',
    x: 1595,
    y: 225,
    rewardCoins: 50,
    rewardXp: 25,
    rewardCropId: 'strawberry',
    rewardCropName: 'Dâu tây',
    rewardCropIcon: '🍓',
    rewardCropQty: 1,
  },
];

// Landmark positions in world coordinates (2400 x 1600)
export const WORLD_LANDMARKS = {
  // Farm (Center)
  playerHouse: { x: FARM_OX + 188, y: FARM_OY + 164 },
  dogHouse: { x: FARM_OX + 566, y: FARM_OY + 398 },
  fishPond: { x: FARM_OX + 152, y: FARM_OY + 392 },
  livestockPen: { x: FARM_OX + 936, y: FARM_OY + 318 },
  // Village Plaza (East)
  seedShop: { x: 1935, y: 695 },
  fashionShop: { x: 1935, y: 945 },
  processingMill: { x: 2205, y: 680 },
  orderBoard: { x: 2105, y: 940 },
  contestBoard: { x: 2235, y: 945 },
  fountain: { x: 2070, y: 810 },
  // Beach (South)
  beachPier: { x: 1200, y: 1385 },
  beachSign: { x: 1120, y: 1210 },
  // Pine Forest (North)
  englishSchool: { x: 1390, y: 210 },
} as const;
