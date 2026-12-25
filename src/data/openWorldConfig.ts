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
  petShop: { x: 1190, y: 1020 },
  orderBoard: { x: 1020, y: 375 },
  contestBoard: { x: 1380, y: 375 },
  englishSchool: { x: 1735, y: 240 },
  // Beach (South - spans full width 0..2400)
  beachPier: { x: 1200, y: 1390 },
  beachSign: { x: 1120, y: 1215 },
} as const;
export const MAP_LAYOUT_CONFIG = {
  "coordSpace": "world",
  "fishPond": { "x": 510, "y": 945, "scale": 1.38, "scaleX": 1.38, "scaleY": 1.38, "zIndex": 25 },
  "petHouse": { "x": 1485, "y": 855, "scale": 1.28, "scaleX": 1.28, "scaleY": 1.28, "zIndex": 24 },
  "farmGrid": { "x": 1110, "y": 695, "scale": 1, "scaleX": 1, "scaleY": 1, "zIndex": 25 },
  "livestockPen": { "x": 1975, "y": 860, "scale": 1.28, "scaleX": 1.28, "scaleY": 1.28, "zIndex": 24 },
  "processingMill": { "x": 1355, "y": 1110, "scale": 1.38, "scaleX": 1.38, "scaleY": 1.38, "zIndex": 27 },
  "restaurant": { "x": 1545, "y": 505, "scale": 1.22, "scaleX": 1.22, "scaleY": 1.22, "zIndex": 18 },
  "showFence": true,
  "overrides": {
    "barn": { "x": 850, "y": 675, "scaleX": 1.18, "scaleY": 1.18, "zIndex": 21 },
    "contestBoard": { "x": 665, "y": 505, "scaleX": 1.25, "scaleY": 1.25, "zIndex": 18 },
    "orderBoard": { "x": 1255, "y": 455, "scaleX": 1.25, "scaleY": 1.25, "zIndex": 17 },
    "seedShop": { "x": 995, "y": 1045, "scaleX": 1.28, "scaleY": 1.28, "zIndex": 26 },
    "fashionShop": { "x": 690, "y": 250, "scaleX": 1.25, "scaleY": 1.25, "zIndex": 13 },
    "englishSchool": { "x": 1730, "y": 248, "scaleX": 1.25, "scaleY": 1.25, "zIndex": 13 },
    "tree_se_0": { "x": 2225, "y": 740, "scaleX": 1.38, "scaleY": 1.38, "zIndex": 22 },
    "tree_se_1": { "x": 770, "y": 1242, "scaleX": 1.24, "scaleY": 1.24, "zIndex": 28 },
    "tree_nw_1": { "x": 485, "y": 588, "scaleX": 1.28, "scaleY": 1.28, "zIndex": 19 },
    "tree_nw_0": { "x": 1680, "y": 615, "scaleX": 1.22, "scaleY": 1.22, "zIndex": 20 },
    "fountain": { "x": 1200, "y": 212, "scaleX": 1.28, "scaleY": 1.28, "zIndex": 10 },
    "forage_barn_south_herb": { "x": 615, "y": 1138, "zIndex": 27 },
    "well_0": { "x": 780, "y": 830, "scaleX": 1.35, "scaleY": 1.35, "zIndex": 23 },
    "xmasTree_0": { "x": 560, "y": 725, "scaleX": 1.28, "scaleY": 1.28, "zIndex": 21 },
    "scarecrow_0": { "x": 1035, "y": 635, "scaleX": 1.12, "scaleY": 1.12, "zIndex": 20 },
    "plazaLabel": { "x": 1200, "y": 68, "zIndex": 28 },
    "logBench_0": { "x": 218, "y": 889, "zIndex": 24 },
    "forage_forest_berry_1": { "x": 445, "y": 145, "zIndex": 11 },
    "pine_2": { "x": 428, "y": 295, "scaleX": 1.38, "scaleY": 1.38, "zIndex": 14 },
    "pine_4": { "x": 332, "y": 342, "scaleX": 1.32, "scaleY": 1.32, "zIndex": 15 },
    "pine_3": { "x": 226, "y": 368, "scaleX": 1.36, "scaleY": 1.36, "zIndex": 16 },
    "pine_1": { "x": 357, "y": 120, "zIndex": 9 },
    "pine_0": { "x": 246, "y": 141, "zIndex": 10 },
    "lamp_5": { "x": 1900, "y": 218, "scaleX": 1, "scaleY": 1, "zIndex": 12 },
    "wheelbarrow_0": { "x": 1735, "y": 785, "scaleX": 1.28, "scaleY": 1.28, "zIndex": 23 },
    "signpost_1": { "x": 1635, "y": 819, "scaleX": 1.15, "scaleY": 1.15, "zIndex": 23 },
    "forage_path_mushroom_mid": { "x": 2285, "y": 795, "zIndex": 23 },
    "forage_barn_se_mushroom": { "x": 1615, "y": 765, "zIndex": 22 },
    "palm_2": { "x": 905, "y": 1392, "zIndex": 33 },
    "umbrella_0": { "x": 710, "y": 1378, "zIndex": 32 },
    "umbrella_1": { "x": 1065, "y": 1342, "zIndex": 31 },
    "palm_1": { "x": 515, "y": 1345, "zIndex": 31 },
    "forage_forest_herb_1": { "x": 215, "y": 1035, "zIndex": 26 },
    "tree_pond_1": { "x": 298, "y": 1092, "scaleX": 1, "scaleY": 1, "zIndex": 27 },
    "signpost_0": { "x": 855, "y": 945, "scaleX": 1.15, "scaleY": 1.15, "zIndex": 24 },
    "grass_0": { "x": 858, "y": 922, "zIndex": 24 },
    "forage_center_berry_1": { "x": 915, "y": 1265, "zIndex": 28 },
    "petShop": { "x": 1015, "y": 368, "scaleX": 1.32, "scaleY": 1.32, "zIndex": 16 },
    "lamp_1": { "x": 890, "y": 295, "scaleX": 1, "scaleY": 1, "zIndex": 14 },
    "lamp_2": { "x": 1440, "y": 218, "scaleX": 1, "scaleY": 1, "zIndex": 13 },
    "lamp_3": { "x": 1440, "y": 315, "scaleX": 1, "scaleY": 1, "zIndex": 15 },
    "lamp_4": { "x": 1440, "y": 178, "scaleX": 1, "scaleY": 1, "zIndex": 12 },
    "lamp_0": { "x": 960, "y": 178, "scaleX": 1, "scaleY": 1, "zIndex": 12 }
  },
  "customItems": [
    {
      "id": "c_pineTree_mxyjs5vs",
      "spriteKey": "pineTree",
      "x": 733,
      "y": 1115,
      "scaleX": 2.16,
      "scaleY": 2.16,
      "zIndex": 30,
      "label": "Cây thông",
      "width": 96
    }
  ],
  "hiddenIds": ["lamp_2", "signpost_1", "signpost_0"]
} as const;
