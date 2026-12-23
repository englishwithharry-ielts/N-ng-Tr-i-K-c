/**
 * Restaurant City MVP — Canonical Data Structures
 * ---------------------------------------------------------------------------
 * Exported cleanly so you can evolve the Restaurant module independently on GitHub.
 * All fields map 1-to-1 with `gameState.restaurantState` and Google Sheets sync.
 */

export type RestaurantGridSize = 6 | 8 | 10 | 12;

export type RestaurantFurnitureType =
  | 'stove'
  | 'counter'
  | 'table'
  | 'wc'
  | 'jukebox'
  | 'decor';

export type RestaurantFurnitureRotation = 0 | 1 | 2 | 3; // 0°, 90°, 180°, 270°

export type RestaurantStaffRole = 'chef' | 'waiter' | 'cleaner';

/** Canonical placed furniture object on the isometric floor grid. */
export interface RestaurantFurnitureNode {
  id: string;
  itemId: string;
  type: RestaurantFurnitureType;
  x: number; // 0 .. gridSize - 1
  y: number; // 0 .. gridSize - 1
  rotation: RestaurantFurnitureRotation;
}

/** Stored or shop-available furniture item entry. */
export interface RestaurantInventoryEntry {
  itemId: string;
  type: RestaurantFurnitureType;
  name: string;
  emoji: string;
  qty: number;
  buyPrice: number;
  sellPrice: number; // 50% refund of buyPrice
}

/** Restaurant staff member state (Chef / Waiter / Cleaner). */
export interface RestaurantStaffMember {
  id: string;
  name: string;
  role: RestaurantStaffRole;
  energy: number; // 0..100
  isSleeping: boolean; // true when energy <= 0
}

/** Ingredient requirement entry (ready to connect with farm inventory). */
export interface DishIngredientRequirement {
  itemId: string;
  label: string;
  qty: number;
}

/** Menu dish with Lv.1 -> Lv.10 progression and farm-ingredient hook. */
export interface RestaurantMenuDish {
  id: string;
  name: string;
  emoji: string;
  isActive: boolean; // 1..3 active dishes served simultaneously
  level: number; // 1..10
  xp: number; // current XP within level (xpNeeded = level * 5)
  soldCount: number;
  ingredientsRequired: DishIngredientRequirement[];
  baseGold: number;
  baseXp: number;
  cookSec: number;
}

/** Offline earnings summary computed when away >= 60s (capped at 8 hours). */
export interface RestaurantOfflineSummary {
  awaySeconds: number;
  dishesServed: number;
  coinsEarned: number;
  xpEarned: number;
  popularityDelta: number;
  stoppedByEnergy: boolean;
  energyRemainingByStaff: Array<{ name: string; role: RestaurantStaffRole; energy: number }>;
  generatedAt: number;
}

/** Unified Restaurant MVP state shape (serializable to JSON / Google Sheets). */
export interface RestaurantMVPState {
  gridSize: RestaurantGridSize;
  furnitureLayout: RestaurantFurnitureNode[];
  furnitureInventory: RestaurantInventoryEntry[];
  staff: RestaurantStaffMember[];
  popularity: number; // 0.0 .. 50.0 (default 10.0)
  menu: RestaurantMenuDish[];
  pendingCoins: number;
  pendingXp: number;
  servedCount: number;
  tipsEarnedTotal: number;
  lastRestaurantTickAt: number;
}

/** Transient live dining table simulation state (client-side only). */
export type DiningTableStatus = 'empty' | 'waiting' | 'eating' | 'need' | 'angry' | 'dirty';
export type DiningNeedType = 'wc' | 'music';

export interface LiveDiningTable {
  id: string; // matches RestaurantFurnitureNode.id
  displayNumber: number;
  gridX: number;
  gridY: number;
  status: DiningTableStatus;
  guestColor: string;
  dishId: string;
  patience: number; // 0..100
  waitElapsed: number; // seconds waited
  maxWaitTime: number; // seconds before leaving angry
  cookProgress: number; // 0..100
  eatProgress: number; // 0..100
  needType: DiningNeedType | null;
  dirtyAgeSec: number;
  stinkPenaltyCount: number;
  angryCooldown: number;
}

/** Result returned by `upgradeDishWithIngredients`. */
export interface UpgradeDishResult {
  ok: boolean;
  reason: string;
  leveledUp: boolean;
  nextState: RestaurantMVPState;
}
