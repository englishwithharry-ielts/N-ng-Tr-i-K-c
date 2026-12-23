/**
 * Restaurant City MVP — Headless Logic & Rule Engine
 * ---------------------------------------------------------------------------
 * Pure TypeScript functions for grid math, Edit Mode validation, menu leveling,
 * staff energy/sleeping, and offline earnings. Keep UI components thin!
 */

import {
  RestaurantFurnitureItem,
  RestaurantOfflineReport,
  RestaurantState,
} from '../../types/game';
import {
  DEFAULT_GRID_SIZE,
  MAX_ACTIVE_DISHES,
  MAX_DISH_LEVEL,
  MAX_POPULARITY,
  MIN_ACTIVE_DISHES,
  OFFLINE_MAX_AWAY_SECONDS,
  OFFLINE_MIN_AWAY_SECONDS,
  RESTAURANT_DISHES,
  RESTAURANT_FURNITURE_CATALOG,
  RESTAURANT_GRID_TIERS,
  RESTAURANT_ROLES,
  applyDishSaleXp,
  buildDishLevelMaps,
  clampPopularity,
  getDishEffectivePrice,
  getDishEffectiveXp,
  getDishXpForNextLevel,
  getDoorTileForSize,
  getGridGeometry,
  getNextGridTier,
  gridToIsoScreen,
  isoScreenToGrid,
  isDoorTile,
  isValidGridTile,
  normalizeFurnitureInventory,
  normalizeFurnitureLayout,
  normalizeGridSize,
  normalizeRestaurantState,
} from '../../data/restaurantConfig';
import {
  DishIngredientRequirement,
  RestaurantFurnitureNode,
  RestaurantFurnitureRotation,
  RestaurantFurnitureType,
  RestaurantGridSize,
  RestaurantInventoryEntry,
  RestaurantMVPState,
  RestaurantMenuDish,
  RestaurantStaffRole,
  UpgradeDishResult,
} from './restaurantTypes';

export {
  DEFAULT_GRID_SIZE,
  MAX_ACTIVE_DISHES,
  MAX_DISH_LEVEL,
  MAX_POPULARITY,
  MIN_ACTIVE_DISHES,
  OFFLINE_MAX_AWAY_SECONDS,
  OFFLINE_MIN_AWAY_SECONDS,
  RESTAURANT_GRID_TIERS,
  RESTAURANT_ROLES,
  clampPopularity,
  getDishEffectivePrice,
  getDishEffectiveXp,
  getDishXpForNextLevel,
  getDoorTileForSize,
  getGridGeometry,
  getNextGridTier,
  gridToIsoScreen,
  isoScreenToGrid,
  isDoorTile,
  isValidGridTile,
};

/** Default starter popularity requested for MVP (0.0 -> 50.0). */
export const DEFAULT_POPULARITY = 10.0;

/** Map legacy category IDs <-> canonical MVP furniture types. */
export function categoryToFurnitureType(category: string): RestaurantFurnitureType {
  switch (category) {
    case 'stove':
      return 'stove';
    case 'counter':
      return 'counter';
    case 'table':
      return 'table';
    case 'wc':
      return 'wc';
    case 'music':
    case 'jukebox':
      return 'jukebox';
    default:
      return 'decor';
  }
}

export function itemIdToFurnitureType(itemId: string): RestaurantFurnitureType {
  const cat = RESTAURANT_FURNITURE_CATALOG.find((c) => c.itemId === itemId)?.category ?? 'plant';
  return categoryToFurnitureType(cat);
}

export const FURNITURE_TYPE_META: Record<
  RestaurantFurnitureType,
  { label: string; emoji: string; blockTop: string; blockLeft: string; blockRight: string }
> = {
  stove: {
    label: 'Bếp',
    emoji: '🍳',
    blockTop: '#e5e7eb',
    blockLeft: '#cbd5e1',
    blockRight: '#94a3b8',
  },
  counter: {
    label: 'Quầy giao',
    emoji: '🛎️',
    blockTop: '#fff3dc',
    blockLeft: '#d9a074',
    blockRight: '#c08556',
  },
  table: {
    label: 'Bàn ghế',
    emoji: '🪑',
    blockTop: '#fffaf0',
    blockLeft: '#f28482',
    blockRight: '#e06f6d',
  },
  wc: {
    label: 'WC',
    emoji: '🚻',
    blockTop: '#e0f2fe',
    blockLeft: '#bae6fd',
    blockRight: '#7dd3fc',
  },
  jukebox: {
    label: 'Góc Nhạc',
    emoji: '🎵',
    blockTop: '#fce7f3',
    blockLeft: '#f9a8d4',
    blockRight: '#ec4899',
  },
  decor: {
    label: 'Trang trí',
    emoji: '🌿',
    blockTop: '#d8f3dc',
    blockLeft: '#95d5b2',
    blockRight: '#52b788',
  },
};

export const MVP_FURNITURE_CATEGORIES: Array<{ id: 'all' | RestaurantFurnitureType; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'stove', label: 'Bếp' },
  { id: 'counter', label: 'Quầy giao' },
  { id: 'table', label: 'Bàn ghế' },
  { id: 'wc', label: 'WC' },
  { id: 'jukebox', label: 'Góc Nhạc' },
  { id: 'decor', label: 'Trang trí' },
];

export const MVP_FURNITURE_CATALOG: RestaurantInventoryEntry[] = RESTAURANT_FURNITURE_CATALOG.map(
  (c) => ({
    itemId: c.itemId,
    type: categoryToFurnitureType(c.category),
    name: c.shortName,
    emoji: c.emoji,
    qty: 0,
    buyPrice: c.buyPrice,
    sellPrice: c.sellPrice,
  })
);

export function getCatalogEntry(itemId: string): RestaurantInventoryEntry {
  return MVP_FURNITURE_CATALOG.find((c) => c.itemId === itemId) ?? MVP_FURNITURE_CATALOG[2];
}

/** Sample farm ingredient hooks for each dish (ready to wire with `gameState.inventory`). */
const DISH_INGREDIENT_MAP: Record<string, DishIngredientRequirement[]> = {
  carrot_soup: [
    { itemId: 'carrot', label: 'Cà rốt', qty: 2 },
    { itemId: 'milk', label: 'Sữa tươi', qty: 1 },
  ],
  berry_salad: [
    { itemId: 'strawberry', label: 'Dâu tây', qty: 2 },
    { itemId: 'cabbage', label: 'Cải xanh', qty: 1 },
  ],
  cheese_toast: [
    { itemId: 'milk', label: 'Sữa tươi', qty: 1 },
    { itemId: 'wheat', label: 'Lúa mì', qty: 2 },
  ],
  grilled_fish: [
    { itemId: 'fish_carp', label: 'Cá tươi', qty: 1 },
    { itemId: 'lemon', label: 'Chanh', qty: 1 },
  ],
  herb_steak: [
    { itemId: 'beef', label: 'Thịt bò', qty: 1 },
    { itemId: 'herb', label: 'Thảo mộc', qty: 1 },
  ],
  farm_hotpot: [
    { itemId: 'fish_carp', label: 'Cá tươi', qty: 1 },
    { itemId: 'tomato', label: 'Cà chua', qty: 1 },
  ],
};

// ---------------------------------------------------------------------------
// Adapters: Legacy `RestaurantState` (Google Sheets) <-> Clean `RestaurantMVPState`
// ---------------------------------------------------------------------------

export function toMVPState(raw: RestaurantState): RestaurantMVPState {
  const norm = normalizeRestaurantState(raw);
  const gridSize = normalizeGridSize(norm.gridSize, norm.furnitureLayout);
  const layout = normalizeFurnitureLayout(norm.furnitureLayout, gridSize);
  const invRecord = normalizeFurnitureInventory(norm.furnitureInventory);

  const furnitureLayout: RestaurantFurnitureNode[] = layout.map((f) => ({
    id: f.id,
    itemId: f.itemId,
    type: itemIdToFurnitureType(f.itemId),
    x: f.x,
    y: f.y,
    rotation: f.rotation,
  }));

  const furnitureInventory: RestaurantInventoryEntry[] = MVP_FURNITURE_CATALOG.map((cat) => ({
    ...cat,
    qty: invRecord[cat.itemId] ?? 0,
  }));

  const activeSet = new Set(norm.activeDishIds);
  const menu: RestaurantMenuDish[] = RESTAURANT_DISHES.map((d) => {
    const prog = norm.dishProgress[d.id] ?? { level: 1, xp: 0, soldCount: 0 };
    return {
      id: d.id,
      name: d.name,
      emoji: d.emoji,
      isActive: activeSet.has(d.id),
      level: prog.level,
      xp: prog.xp,
      soldCount: prog.soldCount,
      ingredientsRequired: DISH_INGREDIENT_MAP[d.id] ?? [],
      baseGold: d.basePrice,
      baseXp: d.baseXp,
      cookSec: d.cookSec,
    };
  });

  const staff = norm.staff.map((s) => ({
    id: s.id,
    name: s.name,
    role: s.role,
    energy: s.energy,
    isSleeping: s.energy <= 0,
  }));

  return {
    gridSize,
    furnitureLayout,
    furnitureInventory,
    staff,
    popularity: clampPopularity(norm.popularity),
    menu,
    pendingCoins: norm.pendingCoins,
    pendingXp: norm.pendingXp,
    servedCount: norm.servedCount,
    tipsEarnedTotal: norm.tipsEarnedTotal,
    lastRestaurantTickAt: norm.lastRestaurantTickAt,
  };
}

export function applyMVPStateToLegacy(
  mvp: RestaurantMVPState,
  base: RestaurantState
): RestaurantState {
  const dishProgress = { ...base.dishProgress };
  const activeDishIds: string[] = [];

  for (const dish of mvp.menu) {
    if (dish.isActive) activeDishIds.push(dish.id);
    dishProgress[dish.id] = {
      level: dish.level,
      xp: dish.xp,
      soldCount: dish.soldCount,
      dishLevel: dish.level,
      dishXp: dish.xp,
    };
  }
  const { dishLevels, dishXp } = buildDishLevelMaps(dishProgress);

  const furnitureLayout: RestaurantFurnitureItem[] = mvp.furnitureLayout.map((f) => ({
    id: f.id,
    itemId: f.itemId,
    x: f.x,
    y: f.y,
    rotation: f.rotation,
  }));

  const furnitureInventory: Record<string, number> = {};
  for (const entry of mvp.furnitureInventory) {
    if (entry.qty > 0) furnitureInventory[entry.itemId] = entry.qty;
  }

  return {
    ...base,
    gridSize: mvp.gridSize,
    furnitureLayout,
    furnitureInventory,
    staff: base.staff.map((legacy) => {
      const updated = mvp.staff.find((s) => s.id === legacy.id);
      if (!updated) return legacy;
      return {
        ...legacy,
        role: updated.role,
        energy: updated.energy,
        isSleeping: updated.isSleeping,
        hatColor: RESTAURANT_ROLES[updated.role].hatColor,
      };
    }),
    activeDishIds: activeDishIds.length >= MIN_ACTIVE_DISHES ? activeDishIds.slice(0, MAX_ACTIVE_DISHES) : base.activeDishIds,
    dishProgress,
    dishLevels,
    dishXp,
    popularity: clampPopularity(mvp.popularity),
    pendingCoins: mvp.pendingCoins,
    pendingXp: mvp.pendingXp,
    servedCount: mvp.servedCount,
    tipsEarnedTotal: mvp.tipsEarnedTotal,
    lastRestaurantTickAt: mvp.lastRestaurantTickAt,
  };
}

// ---------------------------------------------------------------------------
// 1. Edit Mode Validation & Actions
// ---------------------------------------------------------------------------

export function isTileBlocked(
  layout: RestaurantFurnitureNode[],
  x: number,
  y: number,
  gridSize: RestaurantGridSize,
  ignoreId?: string | null
): boolean {
  if (!isValidGridTile(x, y, gridSize) || isDoorTile(x, y, gridSize)) return true;
  return layout.some((f) => f.id !== ignoreId && f.x === x && f.y === y);
}

export function canRemoveFurnitureNode(
  layout: RestaurantFurnitureNode[],
  node: RestaurantFurnitureNode
): { ok: boolean; reason?: string } {
  if (node.type === 'stove') {
    const stoves = layout.filter((f) => f.type === 'stove').length;
    if (stoves <= 1) return { ok: false, reason: 'Cần giữ lại ít nhất 1 Bếp nấu trên sàn!' };
  }
  if (node.type === 'counter') {
    const counters = layout.filter((f) => f.type === 'counter').length;
    if (counters <= 1) return { ok: false, reason: 'Cần giữ lại ít nhất 1 Quầy giao trên sàn!' };
  }
  return { ok: true };
}

export function rotateFurnitureNode(
  layout: RestaurantFurnitureNode[],
  id: string
): RestaurantFurnitureNode[] {
  return layout.map((f) =>
    f.id === id
      ? { ...f, rotation: ((f.rotation + 1) % 4) as RestaurantFurnitureRotation }
      : f
  );
}

// ---------------------------------------------------------------------------
// 2. Menu Leveling & Farm-Ingredient Upgrade Hook
// ---------------------------------------------------------------------------

export function grantDishServeXp(
  menu: RestaurantMenuDish[],
  dishId: string,
  xpGain = 1
): { nextMenu: RestaurantMenuDish[]; leveledUp: boolean; dish?: RestaurantMenuDish } {
  let leveledUp = false;
  let updatedDish: RestaurantMenuDish | undefined;
  const nextMenu = menu.map((d) => {
    if (d.id !== dishId) return d;
    const res = applyDishSaleXp(
      { level: d.level, xp: d.xp, soldCount: d.soldCount },
      xpGain
    );
    leveledUp = res.leveledUp;
    updatedDish = {
      ...d,
      level: res.next.level,
      xp: res.next.xp,
      soldCount: res.next.soldCount,
    };
    return updatedDish;
  });
  return { nextMenu, leveledUp, dish: updatedDish };
}

/**
 * HOOK FOR FUTURE GITHUB DEVELOPMENT:
 * ---------------------------------------------------------------------------
 * Wire this function to your farm's `gameState.inventory` to let players spend
 * harvested crops / milk / fish to level up restaurant dishes directly!
 *
 * Example integration later:
 *   const have = farmInventory.find(i => i.itemId === req.itemId)?.qty ?? 0;
 *   if (have < req.qty) return { ok: false, reason: `Thiếu ${req.label}`, ... };
 *   deductFromFarmInventory(req.itemId, req.qty);
 */
export function upgradeDishWithIngredients(
  state: RestaurantMVPState,
  dishId: string,
  _farmInventory?: Array<{ itemId: string; quantity: number }>
): UpgradeDishResult {
  const dish = state.menu.find((d) => d.id === dishId);
  if (!dish) {
    return { ok: false, reason: 'Không tìm thấy món ăn.', leveledUp: false, nextState: state };
  }
  if (dish.level >= MAX_DISH_LEVEL) {
    return {
      ok: false,
      reason: `${dish.name} đã đạt cấp tối đa (Lv.${MAX_DISH_LEVEL})!`,
      leveledUp: false,
      nextState: state,
    };
  }

  // TODO (GitHub integration): validate & deduct `dish.ingredientsRequired` from `_farmInventory`.
  const reqSummary = dish.ingredientsRequired.map((r) => `${r.qty} ${r.label}`).join(' · ');
  return {
    ok: false,
    reason: `Sẵn sàng nâng cấp bằng nguyên liệu nông trại (${reqSummary || 'chưa cấu hình'}). Hãy nối kho nông trại trong upgradeDishWithIngredients()!`,
    leveledUp: false,
    nextState: state,
  };
}

// ---------------------------------------------------------------------------
// 3. Staff Role & Energy Helpers
// ---------------------------------------------------------------------------

export function getStaffMoodEmoji(energy: number): string {
  if (energy <= 0) return '😴';
  if (energy < 25) return '😓';
  if (energy < 60) return '🙂';
  return '😄';
}

export function getStaffAnchorPositions(
  staff: RestaurantMVPState['staff'],
  layout: RestaurantFurnitureNode[],
  gridSize: RestaurantGridSize
): Record<string, { x: number; y: number }> {
  const stoves = layout.filter((f) => f.type === 'stove');
  const counters = layout.filter((f) => f.type === 'counter');
  const tables = layout.filter((f) => f.type === 'table');

  const chefAnchors = stoves.length
    ? stoves.map((f) => {
        const p = gridToIsoScreen(f.x, Math.min(gridSize - 1, f.y + 0.85), gridSize);
        return { x: p.sx, y: p.sy - 6 };
      })
    : [RESTAURANT_ROLES.chef.station];

  const waiterAnchors = counters.length
    ? counters.map((f) => {
        const p = gridToIsoScreen(Math.min(gridSize - 1, f.x + 0.9), f.y + 0.45, gridSize);
        return { x: p.sx, y: p.sy - 5 };
      })
    : [RESTAURANT_ROLES.waiter.station];

  const cleanerAnchors = tables.length
    ? [tables[tables.length - 1], tables[0]].map((f) => {
        const p = gridToIsoScreen(f.x, Math.max(0, f.y - 0.5), gridSize);
        return { x: p.sx + 14, y: p.sy + 4 };
      })
    : [RESTAURANT_ROLES.cleaner.station];

  const counts: Record<RestaurantStaffRole, number> = { chef: 0, waiter: 0, cleaner: 0 };
  const out: Record<string, { x: number; y: number }> = {};

  for (const s of staff) {
    const idx = counts[s.role]++;
    const list =
      s.role === 'chef' ? chefAnchors : s.role === 'waiter' ? waiterAnchors : cleanerAnchors;
    const base = list[idx % list.length];
    const spread = idx >= list.length ? (idx - list.length + 1) * 22 : 0;
    out[s.id] = { x: base.x + spread, y: base.y - spread * 0.25 };
  }
  return out;
}

/** Re-export legacy offline report type for convenience in barrel imports. */
export type { RestaurantOfflineReport };
