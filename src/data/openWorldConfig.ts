export const WORLD_W = 2400;
export const WORLD_H = 1600;

// Trung tâm khu nông trại (chỉ giữ Nhà chính, 20 ô đất 5 cấp, Nhà thú cưng, Giếng nước)
export const FARM_OX = 680;
export const FARM_OY = 510;

export type OpenWorldZoneId = 'farm' | 'plaza' | 'beach' | 'forest' | 'pond' | 'barn';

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
    id: 'plaza',
    name: 'Quảng Trường & Lớp Học',
    shortName: 'Quảng trường',
    icon: '🏘️',
    color: '#b45309',
    dotColor: '#fbbf24',
    spawnX: 1200,
    spawnY: 360,
    mapX: 1200,
    mapY: 250,
    bounds: { x1: 420, y1: 0, x2: 1980, y2: 470 },
  },
  {
    id: 'pond',
    name: 'Khu Ao Cá',
    shortName: 'Ao cá',
    icon: '🐟',
    color: '#0369a1',
    dotColor: '#38bdf8',
    spawnX: 460,
    spawnY: 820,
    mapX: 380,
    mapY: 820,
    bounds: { x1: 0, y1: 470, x2: 650, y2: 1180 },
  },
  {
    id: 'farm',
    name: 'Khu Nông Trại',
    shortName: 'Nông trại',
    icon: '🌾',
    color: '#15803d',
    dotColor: '#4ade80',
    spawnX: 1180,
    spawnY: 940,
    mapX: 1200,
    mapY: 820,
    bounds: { x1: 650, y1: 470, x2: 1750, y2: 1180 },
  },
  {
    id: 'barn',
    name: 'Khu Chuồng Trại',
    shortName: 'Chuồng thú',
    icon: '🐄',
    color: '#a16207',
    dotColor: '#facc15',
    spawnX: 1900,
    spawnY: 820,
    mapX: 2020,
    mapY: 820,
    bounds: { x1: 1750, y1: 470, x2: 2400, y2: 1180 },
  },
  {
    id: 'beach',
    name: 'Bến Biển & Cầu Tàu',
    shortName: 'Bến biển',
    icon: '🏖️',
    color: '#0284c7',
    dotColor: '#38bdf8',
    spawnX: 1200,
    spawnY: 1310,
    mapX: 1200,
    mapY: 1380,
    bounds: { x1: 0, y1: 1180, x2: 2400, y2: 1600 },
  },
  {
    id: 'forest',
    name: 'Rừng Thông Nhỏ',
    shortName: 'Rừng thông',
    icon: '🌲',
    color: '#0f766e',
    dotColor: '#14b8a6',
    spawnX: 300,
    spawnY: 280,
    mapX: 260,
    mapY: 250,
    bounds: { x1: 0, y1: 0, x2: 420, y2: 470 },
  },
];

export function detectCurrentZone(x: number, y: number): WorldZoneConfig {
  for (const z of WORLD_ZONES) {
    if (x >= z.bounds.x1 && x <= z.bounds.x2 && y >= z.bounds.y1 && y <= z.bounds.y2) {
      return z;
    }
  }
  return WORLD_ZONES[2]; // default farm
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
    name: 'Nấm đỏ ven rừng',
    icon: '🍄',
    promptLabel: 'Hái nấm',
    x: 220,
    y: 260,
    rewardCoins: 45,
    rewardXp: 18,
  },
  {
    id: 'forest_berry_1',
    kind: 'berry',
    name: 'Quả mọng dại',
    icon: '🫐',
    promptLabel: 'Hái dâu',
    x: 340,
    y: 355,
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
    name: 'Cỏ thơm bờ ao',
    icon: '🌿',
    promptLabel: 'Nhặt thảo mộc',
    x: 560,
    y: 620,
    rewardCoins: 35,
    rewardXp: 22,
  },
  {
    id: 'forest_mushroom_2',
    kind: 'mushroom',
    name: 'Nấm mỡ vàng',
    icon: '🍄',
    promptLabel: 'Hái nấm',
    x: 2140,
    y: 290,
    rewardCoins: 55,
    rewardXp: 22,
  },
  {
    id: 'forest_berry_2',
    kind: 'berry',
    name: 'Bụi mâm xôi dại',
    icon: '🍓',
    promptLabel: 'Hái dâu',
    x: 2040,
    y: 380,
    rewardCoins: 50,
    rewardXp: 25,
    rewardCropId: 'strawberry',
    rewardCropName: 'Dâu tây',
    rewardCropIcon: '🍓',
    rewardCropQty: 1,
  },
  // --- Thêm 5 điểm hái ngay vùng trung tâm để lấp mảng cỏ trống ---
  {
    id: 'pond_south_herb',
    kind: 'herb',
    name: 'Bụi bạc hà bờ ao',
    icon: '🌿',
    promptLabel: 'Nhặt thảo mộc',
    x: 740,
    y: 1090,
    rewardCoins: 40,
    rewardXp: 18,
  },
  {
    id: 'center_berry_1',
    kind: 'berry',
    name: 'Bụi dâu ven đường',
    icon: '🍓',
    promptLabel: 'Hái dâu',
    x: 1290,
    y: 1015,
    rewardCoins: 45,
    rewardXp: 20,
    rewardCropId: 'strawberry',
    rewardCropName: 'Dâu tây',
    rewardCropIcon: '🍓',
    rewardCropQty: 1,
  },
  {
    id: 'path_mushroom_mid',
    kind: 'mushroom',
    name: 'Nấm nâu cạnh đá',
    icon: '🍄',
    promptLabel: 'Hái nấm',
    x: 1525,
    y: 775,
    rewardCoins: 50,
    rewardXp: 20,
  },
  {
    id: 'barn_south_herb',
    kind: 'herb',
    name: 'Cỏ thơm chân chuồng',
    icon: '🌿',
    promptLabel: 'Nhặt thảo mộc',
    x: 1790,
    y: 1085,
    rewardCoins: 45,
    rewardXp: 22,
  },
  {
    id: 'barn_se_mushroom',
    kind: 'mushroom',
    name: 'Nấm hoàng kim góc bãi',
    icon: '🍄',
    promptLabel: 'Hái nấm',
    x: 2145,
    y: 1065,
    rewardCoins: 60,
    rewardXp: 25,
  },
];

// Landmark positions in world coordinates (2400 x 1600)
export const WORLD_LANDMARKS = {
  // Farm (Center)
  playerHouse: { x: FARM_OX + 188, y: FARM_OY + 164 },
  dogHouse: { x: FARM_OX + 566, y: FARM_OY + 398 },
  // Pond (West)
  fishPond: { x: 380, y: 830 },
  // Livestock Barn (East)
  livestockPen: { x: 2010, y: 810 },
  processingMill: { x: 2140, y: 585 },
  // Village Plaza (North)
  fountain: { x: 1200, y: 245 },
  seedShop: { x: 860, y: 250 },
  fashionShop: { x: 1540, y: 250 },
  orderBoard: { x: 1020, y: 375 },
  contestBoard: { x: 1380, y: 375 },
  englishSchool: { x: 1735, y: 240 },
  // Beach (South - spans full width 0..2400)
  beachPier: { x: 1200, y: 1390 },
  beachSign: { x: 1120, y: 1215 },
} as const;
export const MAP_LAYOUT_CONFIG = {
  coordSpace: 'world',
  fishPond: { x: 542, y: 937, scale: 1.45, scaleX: 1.45, scaleY: 1.45, zIndex: 20 },
  petHouse: { x: 928, y: 909, scale: 1.45, scaleX: 1.45, scaleY: 1.45, zIndex: 22 },
  farmGrid: { x: 1110, y: 695, scale: 1, scaleX: 1, scaleY: 1, zIndex: 25 },
  livestockPen: { x: 1952, y: 845, scale: 1.45, scaleX: 1.45, scaleY: 1.45, zIndex: 20 },
  processingMill: { x: 2140, y: 585, scale: 1, scaleX: 1, scaleY: 1, zIndex: 18 },
  restaurant: { x: 1200, y: 120, scale: 1.25, scaleX: 1.25, scaleY: 1.25, zIndex: 19 },
  showFence: false,
  overrides: {
    barn: { x: 942, y: 635 },
    contestBoard: { x: 746, y: 485 },
    orderBoard: { x: 1458, y: 586 },
    seedShop: { x: 533, y: 89 },
    fashionShop: { x: 741, y: 300 },
    englishSchool: { x: 1923, y: 107 },
    tree_se_0: { x: 1619, y: 979 },
    tree_se_1: { x: 1377, y: 1046 },
    tree_nw_1: { x: 872, y: 430 },
    tree_nw_0: { x: 1314, y: 550 },
  },
  // Lưu ý: nếu `customItems` yêu cầu trường type/kind/src khác, giữ nguyên format của OpenWorldScenery.tsx
  customItems: [
    { id: 'deco_pond_top', spriteKey: 'tree_nw_1', x: 350, y: 745, scale: 0.9, zIndex: 15 },
    { id: 'deco_center_mid', spriteKey: 'tree_se_0', x: 1490, y: 870, scale: 0.85, zIndex: 16 },
    { id: 'deco_barn_south_1', spriteKey: 'tree_se_1', x: 1850, y: 1120, scale: 1.05, zIndex: 18 },
    { id: 'deco_barn_south_2', spriteKey: 'tree_nw_0', x: 2180, y: 1040, scale: 1.1, zIndex: 18 },
  ],
  hiddenIds: [],
} as const;
