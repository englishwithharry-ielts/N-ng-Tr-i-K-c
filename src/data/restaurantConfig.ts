import {
  RestaurantDishProgress,
  RestaurantFurnitureCategory,
  RestaurantFurnitureItem,
  RestaurantFurnitureRotation,
  RestaurantGridSize,
  RestaurantOfflineReport,
  RestaurantStaffRole,
  RestaurantStaffState,
  RestaurantState,
} from '../types/game';

export interface RestaurantDishConfig {
  id: string;
  name: string;
  category: 'Nông sản' | 'Sữa & Thịt' | 'Cá';
  ingredients: string;
  basePrice: number;
  baseXp: number;
  cookSec: number;
  emoji: string;
  badgeColor: string;
}

export interface RestaurantRoleConfig {
  id: RestaurantStaffRole;
  label: string;
  shortLabel: string;
  icon: string;
  drainPerSec: number;
  station: { x: number; y: number };
  hatColor: string;
  uniformColor: string;
}

export const MAX_ACTIVE_DISHES = 3;
export const MIN_ACTIVE_DISHES = 1;
export const MAX_DISH_LEVEL = 10;
export const MAX_POPULARITY = 50.0;
export const MIN_POPULARITY = 0.0;
export const OFFLINE_MIN_AWAY_SECONDS = 60; // minimum 1 minute away
export const OFFLINE_MAX_AWAY_SECONDS = 8 * 3600; // cap offline sim at 8 hours (480 min)

// --- Dynamic Isometric Restaurant Grid Config (6x6 -> 8x8 -> 10x10 -> 12x12) ---
export const DEFAULT_GRID_SIZE: RestaurantGridSize = 6;
export const GRID_SIZE = DEFAULT_GRID_SIZE;

export interface RestaurantGridTier {
  size: RestaurantGridSize;
  requiredLevel: number;
  costCoins: number;
  label: string;
  desc: string;
}

export const RESTAURANT_GRID_TIERS: RestaurantGridTier[] = [
  {
    size: 6,
    requiredLevel: 1,
    costCoins: 0,
    label: '6 × 6 ô',
    desc: 'Quán nhỏ ấm cúng khởi đầu (Lv.1–4).',
  },
  {
    size: 8,
    requiredLevel: 5,
    costCoins: 500,
    label: '8 × 8 ô',
    desc: 'Thêm không gian đặt thêm bàn & góc trang trí (Lv.5+).',
  },
  {
    size: 10,
    requiredLevel: 12,
    costCoins: 1500,
    label: '10 × 10 ô',
    desc: 'Sàn nhà hàng rộng rãi đón nhiều lượt khách (Lv.12+).',
  },
  {
    size: 12,
    requiredLevel: 20,
    costCoins: 3500,
    label: '12 × 12 ô',
    desc: 'Diện tích tối đa chuẩn Restaurant City (Lv.20+).',
  },
];

export interface GridGeometry {
  gridSize: RestaurantGridSize;
  originX: number;
  originY: number;
  tileHalfW: number;
  tileHalfH: number;
  furnScale: number;
  floorMidY: number;
  topVertex: { x: number; y: number };
  rightVertex: { x: number; y: number };
  bottomVertex: { x: number; y: number };
  leftVertex: { x: number; y: number };
  wallTopY: number;
}

export function getGridGeometry(gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE): GridGeometry {
  const floorMidY = 254;
  const originX = 360;
  let tileHalfW = 41;
  let tileHalfH = 19.5;
  let furnScale = 1.04;
  let wallHeight = 98;

  if (gridSize === 8) {
    tileHalfW = 35;
    tileHalfH = 16.5;
    furnScale = 0.9;
    wallHeight = 94;
  } else if (gridSize === 10) {
    tileHalfW = 30;
    tileHalfH = 14;
    furnScale = 0.77;
    wallHeight = 88;
  } else if (gridSize === 12) {
    tileHalfW = 26;
    tileHalfH = 12;
    furnScale = 0.66;
    wallHeight = 82;
  }

  const originY = floorMidY - gridSize * tileHalfH;
  const diamondHalfW = gridSize * tileHalfW;
  const diamondHalfH = gridSize * tileHalfH;

  return {
    gridSize,
    originX,
    originY,
    tileHalfW,
    tileHalfH,
    furnScale,
    floorMidY,
    topVertex: { x: originX, y: originY },
    rightVertex: { x: originX + diamondHalfW, y: floorMidY },
    bottomVertex: { x: originX, y: floorMidY + diamondHalfH },
    leftVertex: { x: originX - diamondHalfW, y: floorMidY },
    wallTopY: Math.max(12, originY - wallHeight),
  };
}

export function getDoorTileForSize(gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE): { x: number; y: number } {
  return { x: Math.floor(gridSize / 2), y: gridSize - 1 };
}

export const RESTAURANT_DOOR_TILE = getDoorTileForSize(DEFAULT_GRID_SIZE);

export function normalizeGridSize(
  rawSize: unknown,
  rawLayout?: unknown
): RestaurantGridSize {
  let maxCoord = 0;
  if (Array.isArray(rawLayout)) {
    for (const entry of rawLayout) {
      if (!entry || typeof entry !== 'object') continue;
      const obj = entry as Partial<RestaurantFurnitureItem>;
      const gx = Number(obj.x);
      const gy = Number(obj.y);
      if (Number.isFinite(gx)) maxCoord = Math.max(maxCoord, Math.floor(gx));
      if (Number.isFinite(gy)) maxCoord = Math.max(maxCoord, Math.floor(gy));
    }
  }

  let parsed: RestaurantGridSize = DEFAULT_GRID_SIZE;
  const n = Math.floor(Number(rawSize));
  if (n === 6 || n === 8 || n === 10 || n === 12) {
    parsed = n;
  }

  // Never clip furniture placed on a larger previously-saved layout
  if (maxCoord >= 10 && parsed < 12) return 12;
  if (maxCoord >= 8 && parsed < 10) return 10;
  if (maxCoord >= 6 && parsed < 8) return 8;
  return parsed;
}

export function getNextGridTier(currentSize: RestaurantGridSize): RestaurantGridTier | null {
  const idx = RESTAURANT_GRID_TIERS.findIndex((t) => t.size === currentSize);
  if (idx < 0 || idx >= RESTAURANT_GRID_TIERS.length - 1) return null;
  return RESTAURANT_GRID_TIERS[idx + 1];
}

export interface RestaurantFurnitureCatalogItem {
  itemId: string;
  name: string;
  shortName: string;
  category: RestaurantFurnitureCategory;
  emoji: string;
  buyPrice: number;
  sellPrice: number; // 50% refund
  description: string;
}

export const FURNITURE_CATEGORIES: Array<{ id: 'all' | RestaurantFurnitureCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'stove', label: 'Bếp' },
  { id: 'counter', label: 'Quầy giao' },
  { id: 'table', label: 'Bàn ghế' },
  { id: 'wc', label: 'WC' },
  { id: 'music', label: 'Góc Nhạc' },
  { id: 'plant', label: 'Cây cảnh' },
];

export const RESTAURANT_FURNITURE_CATALOG: RestaurantFurnitureCatalogItem[] = [
  {
    itemId: 'stove_classic',
    name: 'Bếp Nấu Kem',
    shortName: 'Bếp nấu',
    category: 'stove',
    emoji: '🍳',
    buyPrice: 320,
    sellPrice: 160,
    description: 'Nấu món chính cho khách (giữ ít nhất 1).',
  },
  {
    itemId: 'counter_pass',
    name: 'Quầy Giao Đồ',
    shortName: 'Quầy giao',
    category: 'counter',
    emoji: '🛎️',
    buyPrice: 280,
    sellPrice: 140,
    description: 'Nơi đầu bếp chuyển món cho phục vụ (giữ ít nhất 1).',
  },
  {
    itemId: 'table_cozy',
    name: 'Bàn Ăn Ấm Áp',
    shortName: 'Bàn ăn',
    category: 'table',
    emoji: '🪑',
    buyPrice: 180,
    sellPrice: 90,
    description: 'Thêm chỗ ngồi để phục vụ nhiều khách hơn.',
  },
  {
    itemId: 'wc_sink',
    name: 'Khu WC / Rửa Tay',
    shortName: 'WC',
    category: 'wc',
    emoji: '🚻',
    buyPrice: 260,
    sellPrice: 130,
    description: 'Đáp ứng nhu cầu rửa tay nhận thêm tip.',
  },
  {
    itemId: 'music_jukebox',
    name: 'Góc Nhạc Retro',
    shortName: 'Góc Nhạc',
    category: 'music',
    emoji: '🎵',
    buyPrice: 300,
    sellPrice: 150,
    description: 'Giúp khách giải trí và tăng độ nổi tiếng.',
  },
  {
    itemId: 'plant_pot',
    name: 'Chậu Cây Xanh',
    shortName: 'Cây cảnh',
    category: 'plant',
    emoji: '🌿',
    buyPrice: 90,
    sellPrice: 45,
    description: 'Trang trí quán thêm xanh mát dễ thương.',
  },
];

export const DEFAULT_FURNITURE_LAYOUT: RestaurantFurnitureItem[] = [
  { id: 'f_stove_1', itemId: 'stove_classic', x: 1, y: 0, rotation: 0 },
  { id: 'f_stove_2', itemId: 'stove_classic', x: 2, y: 0, rotation: 0 },
  { id: 'f_counter_1', itemId: 'counter_pass', x: 1, y: 2, rotation: 0 },
  { id: 'f_wc_1', itemId: 'wc_sink', x: 4, y: 0, rotation: 0 },
  { id: 'f_music_1', itemId: 'music_jukebox', x: 0, y: 4, rotation: 1 },
  { id: 'f_plant_1', itemId: 'plant_pot', x: 0, y: 1, rotation: 0 },
  { id: 'f_plant_2', itemId: 'plant_pot', x: 5, y: 1, rotation: 0 },
  { id: 'f_table_1', itemId: 'table_cozy', x: 3, y: 1, rotation: 0 },
  { id: 'f_table_2', itemId: 'table_cozy', x: 4, y: 2, rotation: 0 },
  { id: 'f_table_3', itemId: 'table_cozy', x: 2, y: 3, rotation: 0 },
  { id: 'f_table_4', itemId: 'table_cozy', x: 4, y: 4, rotation: 0 },
  { id: 'f_table_5', itemId: 'table_cozy', x: 1, y: 4, rotation: 0 },
];

export function getFurnitureCatalogItem(itemId: string): RestaurantFurnitureCatalogItem {
  return (
    RESTAURANT_FURNITURE_CATALOG.find((c) => c.itemId === itemId) ?? RESTAURANT_FURNITURE_CATALOG[2]
  );
}

export function gridToIsoScreen(
  x: number,
  y: number,
  gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE
): { sx: number; sy: number } {
  const g = getGridGeometry(gridSize);
  return {
    sx: g.originX + (x - y) * g.tileHalfW,
    sy: g.originY + (x + y + 1) * g.tileHalfH,
  };
}

export function isoScreenToGrid(
  sx: number,
  sy: number,
  gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE
): { x: number; y: number } {
  const g = getGridGeometry(gridSize);
  const u = (sx - g.originX) / g.tileHalfW;
  const v = (sy - g.originY) / g.tileHalfH;
  return {
    x: Math.floor((u + v) / 2),
    y: Math.floor((v - u) / 2),
  };
}

export function isValidGridTile(
  x: number,
  y: number,
  gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE
): boolean {
  return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < gridSize && y >= 0 && y < gridSize;
}

export function isDoorTile(
  x: number,
  y: number,
  gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE
): boolean {
  const door = getDoorTileForSize(gridSize);
  return x === door.x && y === door.y;
}

export function getTileDiamondPoints(
  x: number,
  y: number,
  gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE
): string {
  const g = getGridGeometry(gridSize);
  const { sx, sy } = gridToIsoScreen(x, y, gridSize);
  return `${sx},${sy - g.tileHalfH} ${sx + g.tileHalfW},${sy} ${sx},${sy + g.tileHalfH} ${sx - g.tileHalfW},${sy}`;
}

export function normalizeFurnitureLayout(
  raw: unknown,
  gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE
): RestaurantFurnitureItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_FURNITURE_LAYOUT.map((f) => ({ ...f }));
  }
  const validIds = new Set(RESTAURANT_FURNITURE_CATALOG.map((c) => c.itemId));
  const usedCoords = new Set<string>();
  const cleaned: RestaurantFurnitureItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Partial<RestaurantFurnitureItem>;
    if (typeof obj.itemId !== 'string' || !validIds.has(obj.itemId)) continue;
    const gx = Math.floor(Number(obj.x));
    const gy = Math.floor(Number(obj.y));
    if (!isValidGridTile(gx, gy, gridSize) || isDoorTile(gx, gy, gridSize)) continue;
    const key = `${gx},${gy}`;
    if (usedCoords.has(key)) continue;
    usedCoords.add(key);
    const rawRot = Math.floor(Number(obj.rotation) || 0) % 4;
    const rotation = (rawRot < 0 ? rawRot + 4 : rawRot) as RestaurantFurnitureRotation;
    cleaned.push({
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `f_${obj.itemId}_${gx}_${gy}`,
      itemId: obj.itemId,
      x: gx,
      y: gy,
      rotation,
    });
  }

  // Safety guarantee: must always keep at least 1 stove and 1 service counter
  const hasStove = cleaned.some((f) => getFurnitureCatalogItem(f.itemId).category === 'stove');
  const hasCounter = cleaned.some((f) => getFurnitureCatalogItem(f.itemId).category === 'counter');
  if (!hasStove || !hasCounter) {
    return DEFAULT_FURNITURE_LAYOUT.map((f) => ({ ...f }));
  }
  return cleaned;
}

export function normalizeFurnitureInventory(
  raw: unknown
): Record<string, number> {
  const result: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') {
    result.plant_pot = 1;
    return result;
  }
  const validIds = new Set(RESTAURANT_FURNITURE_CATALOG.map((c) => c.itemId));
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!validIds.has(k)) continue;
    const qty = Math.max(0, Math.floor(Number(v) || 0));
    if (qty > 0) result[k] = qty;
  }
  return result;
}

export const RESTAURANT_ROLES: Record<RestaurantStaffRole, RestaurantRoleConfig> = {
  chef: {
    id: 'chef',
    label: 'Đầu bếp',
    shortLabel: 'Bếp',
    icon: '👨‍🍳',
    drainPerSec: 0.5,
    station: { x: 196, y: 184 },
    hatColor: '#fffaf0',
    uniformColor: '#fffaf0',
  },
  waiter: {
    id: 'waiter',
    label: 'Phục vụ',
    shortLabel: 'Phục vụ',
    icon: '🍽️',
    drainPerSec: 0.42,
    station: { x: 344, y: 242 },
    hatColor: '#fde68a',
    uniformColor: '#f28482',
  },
  cleaner: {
    id: 'cleaner',
    label: 'Dọn dẹp',
    shortLabel: 'Dọn',
    icon: '🧹',
    drainPerSec: 0.35,
    station: { x: 500, y: 316 },
    hatColor: '#a7f3d0',
    uniformColor: '#74c69d',
  },
};

export const RESTAURANT_ROLE_LIST: RestaurantRoleConfig[] = [
  RESTAURANT_ROLES.chef,
  RESTAURANT_ROLES.waiter,
  RESTAURANT_ROLES.cleaner,
];

export const RESTAURANT_DISHES: RestaurantDishConfig[] = [
  {
    id: 'carrot_soup',
    name: 'Súp Cà Rốt Kem',
    category: 'Nông sản',
    ingredients: '2 Cà rốt · 1 Sữa',
    basePrice: 45,
    baseXp: 14,
    cookSec: 4,
    emoji: '🥕',
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-300',
  },
  {
    id: 'berry_salad',
    name: 'Salad Dâu Tây Mật',
    category: 'Nông sản',
    ingredients: '2 Dâu tây · 1 Rau xanh',
    basePrice: 55,
    baseXp: 16,
    cookSec: 5,
    emoji: '🍓',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  {
    id: 'cheese_toast',
    name: 'Bánh Phô Mai Sữa',
    category: 'Sữa & Thịt',
    ingredients: '1 Sữa tươi · 2 Lúa mì',
    basePrice: 68,
    baseXp: 20,
    cookSec: 5,
    emoji: '🧀',
    badgeColor: 'bg-yellow-100 text-yellow-900 border-yellow-300',
  },
  {
    id: 'grilled_fish',
    name: 'Cá Hồi Áp Chảo',
    category: 'Cá',
    ingredients: '1 Cá tươi · 1 Chanh',
    basePrice: 88,
    baseXp: 26,
    cookSec: 6,
    emoji: '🐟',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  {
    id: 'herb_steak',
    name: 'Bít Tết Thảo Mộc',
    category: 'Sữa & Thịt',
    ingredients: '1 Thịt bò · 1 Thảo mộc',
    basePrice: 105,
    baseXp: 30,
    cookSec: 7,
    emoji: '🥩',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  {
    id: 'farm_hotpot',
    name: 'Lẩu Cá Đồng Quê',
    category: 'Cá',
    ingredients: '1 Cá · 1 Cà chua · 1 Nấm',
    basePrice: 128,
    baseXp: 36,
    cookSec: 8,
    emoji: '🍲',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
];

export const DEFAULT_RESTAURANT_STAFF: RestaurantStaffState[] = [
  {
    id: 'staff_chef',
    name: 'Bác Ba Bếp',
    role: 'chef',
    energy: 92,
    color: '#ffffff',
    hatColor: '#fffaf0',
    accentColor: '#d96b52',
  },
  {
    id: 'staff_waiter',
    name: 'Bé Na',
    role: 'waiter',
    energy: 86,
    color: '#f28482',
    hatColor: '#fde68a',
    accentColor: '#e07a5f',
  },
  {
    id: 'staff_cleaner',
    name: 'Anh Tí',
    role: 'cleaner',
    energy: 95,
    color: '#84a59d',
    hatColor: '#a7f3d0',
    accentColor: '#2d6a4f',
  },
];

export function buildDishLevelMaps(
  dishProgress: Record<string, RestaurantDishProgress>
): { dishLevels: Record<string, number>; dishXp: Record<string, number> } {
  const dishLevels: Record<string, number> = {};
  const dishXp: Record<string, number> = {};
  for (const dish of RESTAURANT_DISHES) {
    const entry = dishProgress[dish.id];
    const lv = Math.max(1, Math.min(MAX_DISH_LEVEL, Math.floor(entry?.level ?? entry?.dishLevel ?? 1)));
    const xp = lv >= MAX_DISH_LEVEL ? 0 : Math.max(0, Math.round(entry?.xp ?? entry?.dishXp ?? 0));
    dishLevels[dish.id] = lv;
    dishXp[dish.id] = xp;
  }
  return { dishLevels, dishXp };
}

export function createDefaultDishProgressMap(): Record<string, RestaurantDishProgress> {
  const map: Record<string, RestaurantDishProgress> = {};
  for (const dish of RESTAURANT_DISHES) {
    map[dish.id] = { level: 1, xp: 0, soldCount: 0, dishLevel: 1, dishXp: 0 };
  }
  return map;
}

export function createDefaultRestaurantState(now = Date.now()): RestaurantState {
  const dishProgress = createDefaultDishProgressMap();
  const { dishLevels, dishXp } = buildDishLevelMaps(dishProgress);
  return {
    staff: DEFAULT_RESTAURANT_STAFF.map((s) => ({ ...s })),
    activeDishIds: ['carrot_soup', 'berry_salad'],
    dishProgress,
    dishLevels,
    dishXp,
    popularity: 10.0,
    pendingCoins: 0,
    pendingXp: 0,
    servedCount: 0,
    tipsEarnedTotal: 0,
    lastRestaurantTickAt: now,
    lastOfflineReport: null,
    gridSize: DEFAULT_GRID_SIZE,
    furnitureLayout: DEFAULT_FURNITURE_LAYOUT.map((f) => ({ ...f })),
    furnitureInventory: { plant_pot: 1 },
  };
}

export function getDishConfig(dishId: string): RestaurantDishConfig {
  return RESTAURANT_DISHES.find((d) => d.id === dishId) ?? RESTAURANT_DISHES[0];
}

export function getDishXpForNextLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_DISH_LEVEL, Math.floor(level)));
  if (lv >= MAX_DISH_LEVEL) return 0;
  // Exact Restaurant City curve: Lv.1 needs 5 servings, Lv.2 needs 10, ..., Lv.9 needs 45
  return lv * 5;
}

export function getDishEffectivePrice(basePrice: number, level: number): number {
  const lv = Math.max(1, Math.min(MAX_DISH_LEVEL, Math.floor(level)));
  // +10% Gold per level above Lv.1
  return Math.round(basePrice * (1 + (lv - 1) * 0.1));
}

export function getDishEffectiveXp(baseXp: number, level: number): number {
  const lv = Math.max(1, Math.min(MAX_DISH_LEVEL, Math.floor(level)));
  // +10% restaurant XP per level above Lv.1
  return Math.round(baseXp * (1 + (lv - 1) * 0.1));
}

export function applyDishSaleXp(
  current: RestaurantDishProgress | undefined,
  xpGain = 1
): { next: RestaurantDishProgress; leveledUp: boolean } {
  const startLv = Math.max(1, Math.min(MAX_DISH_LEVEL, Math.floor(current?.level ?? current?.dishLevel ?? 1)));
  const startXp = Math.max(0, Math.round(current?.xp ?? current?.dishXp ?? 0));
  const base: RestaurantDishProgress = {
    level: startLv,
    xp: startXp,
    soldCount: Math.max(0, Math.floor(current?.soldCount ?? 0)) + 1,
    dishLevel: startLv,
    dishXp: startXp,
  };
  if (base.level >= MAX_DISH_LEVEL) {
    base.level = MAX_DISH_LEVEL;
    base.xp = 0;
    base.dishLevel = MAX_DISH_LEVEL;
    base.dishXp = 0;
    return { next: base, leveledUp: false };
  }
  base.xp += Math.max(1, Math.round(xpGain));
  let leveledUp = false;
  let need = getDishXpForNextLevel(base.level);
  while (base.level < MAX_DISH_LEVEL && need > 0 && base.xp >= need) {
    base.xp -= need;
    base.level += 1;
    leveledUp = true;
    need = getDishXpForNextLevel(base.level);
  }
  if (base.level >= MAX_DISH_LEVEL) {
    base.xp = 0;
  }
  base.dishLevel = base.level;
  base.dishXp = base.xp;
  return { next: base, leveledUp };
}

export function clampPopularity(value: number): number {
  return Math.round(Math.max(MIN_POPULARITY, Math.min(MAX_POPULARITY, value)) * 10) / 10;
}

/**
 * Customer arrival speed scales proportionally with Popularity (0.0 -> 50.0).
 * 0.0 => ~7.8s per arrival, 25.0 => ~4.6s, 50.0 => ~1.8s.
 */
export function getGuestSpawnIntervalMs(popularity: number): number {
  const ratio = Math.max(0, Math.min(1, popularity / MAX_POPULARITY));
  return Math.round(7800 - ratio * 6000);
}

/**
 * Computes staff visual stations on the 720x430 isometric floor plan,
 * dynamically anchored to the actual placed furnitureLayout coordinates!
 */
export function getStaffFloorPositions(
  staff: RestaurantStaffState[],
  furnitureLayout?: RestaurantFurnitureItem[],
  gridSize: RestaurantGridSize = DEFAULT_GRID_SIZE
): Record<string, { x: number; y: number }> {
  const layout = furnitureLayout && furnitureLayout.length > 0 ? furnitureLayout : DEFAULT_FURNITURE_LAYOUT;

  const stoves = layout.filter((f) => getFurnitureCatalogItem(f.itemId).category === 'stove');
  const counters = layout.filter((f) => getFurnitureCatalogItem(f.itemId).category === 'counter');
  const tables = layout.filter((f) => getFurnitureCatalogItem(f.itemId).category === 'table');

  const chefAnchors = stoves.length > 0
    ? stoves.map((f) => {
        const p = gridToIsoScreen(f.x, Math.min(gridSize - 1, f.y + 0.85), gridSize);
        return { x: p.sx, y: p.sy - 6 };
      })
    : [RESTAURANT_ROLES.chef.station];

  const waiterAnchors = counters.length > 0
    ? counters.map((f) => {
        const p = gridToIsoScreen(Math.min(gridSize - 1, f.x + 0.9), f.y + 0.45, gridSize);
        return { x: p.sx, y: p.sy - 5 };
      })
    : [RESTAURANT_ROLES.waiter.station];

  const cleanerAnchors = tables.length > 0
    ? [tables[tables.length - 1], tables[0]].map((f) => {
        const p = gridToIsoScreen(f.x, Math.max(0, f.y - 0.55), gridSize);
        return { x: p.sx + 16, y: p.sy + 4 };
      })
    : [RESTAURANT_ROLES.cleaner.station];

  const counts: Record<RestaurantStaffRole, number> = { chef: 0, waiter: 0, cleaner: 0 };
  const map: Record<string, { x: number; y: number }> = {};

  for (const s of staff) {
    const idx = counts[s.role];
    counts[s.role] += 1;
    const anchors =
      s.role === 'chef' ? chefAnchors : s.role === 'waiter' ? waiterAnchors : cleanerAnchors;
    const base = anchors[idx % anchors.length];
    const spread = idx >= anchors.length ? (idx - anchors.length + 1) * 24 : 0;
    map[s.id] = { x: base.x + spread, y: base.y - spread * 0.25 };
  }
  return map;
}

export function normalizeRestaurantState(
  raw: Partial<RestaurantState> | null | undefined,
  now = Date.now()
): RestaurantState {
  const fallback = createDefaultRestaurantState(now);
  if (!raw || typeof raw !== 'object') return fallback;

  const validRoles: RestaurantStaffRole[] = ['chef', 'waiter', 'cleaner'];
  const rawStaff = Array.isArray(raw.staff) ? raw.staff : [];
  const staff: RestaurantStaffState[] = DEFAULT_RESTAURANT_STAFF.map((def) => {
    const found = rawStaff.find((s) => s && s.id === def.id);
    if (!found) return { ...def };
    const role: RestaurantStaffRole = validRoles.includes(found.role as RestaurantStaffRole)
      ? (found.role as RestaurantStaffRole)
      : def.role;
    const energyNum = typeof found.energy === 'number' && Number.isFinite(found.energy) ? found.energy : def.energy;
    const clampedEnergy = Math.max(0, Math.min(100, Math.round(energyNum * 10) / 10));
    return {
      ...def,
      role,
      hatColor: RESTAURANT_ROLES[role].hatColor,
      energy: clampedEnergy,
      isSleeping: clampedEnergy <= 0,
    };
  });

  const validDishIds = new Set(RESTAURANT_DISHES.map((d) => d.id));
  const cleanedActive = Array.isArray(raw.activeDishIds)
    ? Array.from(new Set(raw.activeDishIds.filter((id): id is string => typeof id === 'string' && validDishIds.has(id)))).slice(
        0,
        MAX_ACTIVE_DISHES
      )
    : [];
  const activeDishIds = cleanedActive.length >= MIN_ACTIVE_DISHES ? cleanedActive : [...fallback.activeDishIds];

  const dishProgress = createDefaultDishProgressMap();
  for (const dish of RESTAURANT_DISHES) {
    const entry = raw.dishProgress && typeof raw.dishProgress === 'object' ? raw.dishProgress[dish.id] : undefined;
    const rawLevel =
      (raw.dishLevels && typeof raw.dishLevels === 'object' ? raw.dishLevels[dish.id] : undefined) ??
      entry?.dishLevel ??
      entry?.level ??
      1;
    const rawXp =
      (raw.dishXp && typeof raw.dishXp === 'object' ? raw.dishXp[dish.id] : undefined) ??
      entry?.dishXp ??
      entry?.xp ??
      0;
    const lv = Math.max(1, Math.min(MAX_DISH_LEVEL, Math.floor(Number(rawLevel) || 1)));
    const xp = lv >= MAX_DISH_LEVEL ? 0 : Math.max(0, Math.round(Number(rawXp) || 0));
    const soldCount = Math.max(0, Math.floor(Number(entry?.soldCount) || 0));
    dishProgress[dish.id] = { level: lv, xp, soldCount, dishLevel: lv, dishXp: xp };
  }
  const { dishLevels, dishXp } = buildDishLevelMaps(dishProgress);

  const popularity =
    typeof raw.popularity === 'number' && Number.isFinite(raw.popularity)
      ? clampPopularity(raw.popularity)
      : fallback.popularity;

  const pendingCoins = Math.max(0, Math.round(Number(raw.pendingCoins) || 0));
  const pendingXp = Math.max(0, Math.round(Number(raw.pendingXp) || 0));
  const servedCount = Math.max(0, Math.floor(Number(raw.servedCount) || 0));
  const tipsEarnedTotal = Math.max(0, Math.round(Number(raw.tipsEarnedTotal) || 0));
  const lastRestaurantTickAt =
    typeof raw.lastRestaurantTickAt === 'number' && Number.isFinite(raw.lastRestaurantTickAt) && raw.lastRestaurantTickAt > 0
      ? raw.lastRestaurantTickAt
      : now;

  const resolvedGridSize = normalizeGridSize(raw.gridSize, raw.furnitureLayout);
  return {
    staff,
    activeDishIds,
    dishProgress,
    dishLevels,
    dishXp,
    popularity,
    pendingCoins,
    pendingXp,
    servedCount,
    tipsEarnedTotal,
    lastRestaurantTickAt,
    lastOfflineReport: raw.lastOfflineReport ?? null,
    gridSize: resolvedGridSize,
    furnitureLayout: normalizeFurnitureLayout(raw.furnitureLayout, resolvedGridSize),
    furnitureInventory: normalizeFurnitureInventory(raw.furnitureInventory),
  };
}

/**
 * Simulates earnings while the player was away from the restaurant.
 * Strictly capped by remaining energy of active Chefs & Waiters (and Cleaner bonus).
 */
export function computeRestaurantOfflineProgress(
  inputState: RestaurantState,
  now = Date.now()
): { updatedState: RestaurantState; report: RestaurantOfflineReport | null } {
  const state = normalizeRestaurantState(inputState, now);
  const elapsedRawSec = Math.floor((now - state.lastRestaurantTickAt) / 1000);

  if (elapsedRawSec < OFFLINE_MIN_AWAY_SECONDS) {
    return {
      updatedState: { ...state, lastRestaurantTickAt: now },
      report: null,
    };
  }

  const awaySeconds = Math.min(OFFLINE_MAX_AWAY_SECONDS, elapsedRawSec);

  const chefs = state.staff.filter((s) => s.role === 'chef');
  const waiters = state.staff.filter((s) => s.role === 'waiter');
  const cleaners = state.staff.filter((s) => s.role === 'cleaner');

  const hasChefRole = chefs.length > 0;
  const hasWaiterRole = waiters.length > 0;
  const workingChef = chefs.some((s) => s.energy > 0);
  const workingWaiter = waiters.some((s) => s.energy > 0);

  if (!hasChefRole || !hasWaiterRole || !workingChef || !workingWaiter) {
    const report: RestaurantOfflineReport = {
      awaySeconds,
      dishesServed: 0,
      coinsEarned: 0,
      xpEarned: 0,
      popularityDelta: 0,
      stoppedByEnergy: hasChefRole && hasWaiterRole,
      energyRemainingByStaff: state.staff.map((s) => ({
        name: s.name,
        role: s.role,
        energy: Math.round(s.energy),
      })),
      generatedAt: now,
    };
    return {
      updatedState: { ...state, lastRestaurantTickAt: now, lastOfflineReport: report },
      report,
    };
  }

  // Offline drain is gentler than live active play (about 1/4 rate so 100% lasts ~16 minutes offline)
  const OFFLINE_DRAIN_FACTOR = 0.25;

  // How many seconds until all chefs OR all waiters run out of energy?
  const maxChefSec = Math.max(
    ...chefs.map((s) => s.energy / (RESTAURANT_ROLES.chef.drainPerSec * OFFLINE_DRAIN_FACTOR))
  );
  const maxWaiterSec = Math.max(
    ...waiters.map((s) => s.energy / (RESTAURANT_ROLES.waiter.drainPerSec * OFFLINE_DRAIN_FACTOR))
  );

  const activeWorkCapSec = Math.max(0, Math.min(maxChefSec, maxWaiterSec));
  const productiveSec = Math.min(awaySeconds, activeWorkCapSec);
  const stoppedByEnergy = awaySeconds > activeWorkCapSec + 1;

  // Determine service pace based on Popularity and active role count
  const popFactor = 0.55 + (state.popularity / MAX_POPULARITY) * 1.15; // 0.55x .. 1.70x
  const cleanerBonus = cleaners.some((s) => s.energy > 0) ? 1.12 : 0.82;
  const chefMult = Math.min(1.45, 0.85 + chefs.filter((s) => s.energy > 0).length * 0.2);
  const avgSecPerDish = 16 / (popFactor * cleanerBonus * chefMult); // realistic Restaurant City idle pace

  const dishesServed = Math.max(0, Math.floor(productiveSec / avgSecPerDish));

  // Distribute dishes across currently open menu items and level them up!
  const activeDishes = state.activeDishIds.map((id) => getDishConfig(id));
  const nextDishProgress: Record<string, RestaurantDishProgress> = { ...state.dishProgress };

  let coinsEarned = 0;
  let xpEarned = 0;
  for (let i = 0; i < dishesServed; i++) {
    const dish = activeDishes[i % activeDishes.length];
    const prog = nextDishProgress[dish.id] ?? { level: 1, xp: 0, soldCount: 0, dishLevel: 1, dishXp: 0 };
    const price = getDishEffectivePrice(dish.basePrice, prog.level);
    const dishXpGain = getDishEffectiveXp(dish.baseXp, prog.level);
    coinsEarned += price;
    xpEarned += dishXpGain;
    // +1 dishXp per portion served
    const res = applyDishSaleXp(prog, 1);
    nextDishProgress[dish.id] = res.next;
  }
  const { dishLevels: nextDishLevels, dishXp: nextDishXp } = buildDishLevelMaps(nextDishProgress);

  // Drain staff energy proportionally to productiveSec (and stop cleanly at 0%)
  const nextStaff = state.staff.map((s) => {
    const rate = RESTAURANT_ROLES[s.role].drainPerSec * OFFLINE_DRAIN_FACTOR;
    const nextEnergy = Math.max(0, Math.round((s.energy - rate * productiveSec) * 10) / 10);
    return { ...s, energy: nextEnergy };
  });

  // Small popularity gain if cleaner was working, or mild dip if no cleaner was active
  const popDeltaRaw =
    cleaners.some((s) => s.energy > 0)
      ? Math.min(2.5, dishesServed * 0.08)
      : -Math.min(1.5, Math.max(0.2, dishesServed * 0.06));
  const popularityDelta = Math.round(popDeltaRaw * 10) / 10;
  const nextPopularity = clampPopularity(state.popularity + popularityDelta);

  const report: RestaurantOfflineReport = {
    awaySeconds,
    dishesServed,
    coinsEarned,
    xpEarned,
    popularityDelta,
    stoppedByEnergy,
    energyRemainingByStaff: nextStaff.map((s) => ({
      name: s.name,
      role: s.role,
      energy: Math.round(s.energy),
    })),
    generatedAt: now,
  };

  if (dishesServed === 0 && !stoppedByEnergy) {
    return {
      updatedState: { ...state, staff: nextStaff, lastRestaurantTickAt: now },
      report: null,
    };
  }

  return {
    updatedState: {
      ...state,
      staff: nextStaff,
      dishProgress: nextDishProgress,
      dishLevels: nextDishLevels,
      dishXp: nextDishXp,
      popularity: nextPopularity,
      servedCount: state.servedCount + dishesServed,
      lastRestaurantTickAt: now,
      lastOfflineReport: report,
    },
    report,
  };
}

export function formatAwayDurationVi(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  if (sec < 60) return `${sec} giây`;
  const hours = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const remSec = sec % 60;
  if (hours > 0) {
    return mins > 0 ? `${hours} giờ ${mins} phút` : `${hours} giờ`;
  }
  return remSec > 0 && mins < 10 ? `${mins} phút ${remSec} giây` : `${mins} phút`;
}
