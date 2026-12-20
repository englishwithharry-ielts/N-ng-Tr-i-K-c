import {
  SoilPlot,
  FarmAnimal,
  PondFish,
  GuardDogState,
  ActiveProcessingJob,
  InventoryItem,
  Friend,
  FriendFarmSnapshot,
  MarketListing,
  Mission,
  Achievement,
  UserProfile,
  DailyOrder,
  PetRoomDecorState,
  HouseDecorState,
  HouseLayoutState,
  AvatarConfig,
  EquippedOutfitState,
} from '../types/game';

export const API_URL =
  'https://script.google.com/macros/s/AKfycbwJnuUiVCpyeI288UppUTrfqSqieR9i2JHi_eLEPxoz-3ZiH8BRgHPiTvbOlZcpXe4Y/exec';

export interface SerializedGameState {
  profile: UserProfile;
  plots: SoilPlot[];
  animals: FarmAnimal[];
  fishPond: PondFish[];
  guardDog: GuardDogState;
  processingJob: ActiveProcessingJob | null;
  friendFarms: Record<string, FriendFarmSnapshot>;
  inventory: InventoryItem[];
  feedInventory?: Record<string, number>;
  friends: Friend[];
  marketListings: MarketListing[];
  missions: Mission[];
  achievements: Achievement[];
  lastCheckInDate?: string | null;
  checkInStreak?: number;
  dailyOrders?: DailyOrder[];
  orderBatchExpiresAt?: number | null;
  lastOrderRefreshDate?: string | null;
  lastSpinDate?: string | null;
  collectedItems?: Record<string, number>;
  claimedCollectionMilestones?: number[];
  petRoomDecor?: PetRoomDecorState;
  houseDecor?: HouseDecorState;
  houseLayout?: HouseLayoutState;
  petPlayDate?: string | null;
  petPlayCounts?: Record<string, number>;
  avatarConfig?: AvatarConfig;
  avatarCreated?: boolean;
  ownedOutfits?: string[];
  equippedOutfit?: EquippedOutfitState;
  lastSaved: number;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  level: number;
  xp: number;
  avatar?: string;
}

export interface CloudLoadResponse {
  found: boolean;
  userId?: string;
  name?: string;
  level?: number;
  xp?: number;
  gold?: number;
  gems?: number;
  gameState?: Partial<SerializedGameState> | string | null;
  error?: string;
}

export interface CloudSavePayload {
  userId: string;
  name: string;
  level: number;
  xp: number;
  gold: number;
  gems: number;
  gameState: SerializedGameState;
}

export interface UrlStudentParams {
  userId: string | null;
  name: string | null;
}

/**
 * Reads `userId` and `name` from `window.location.search`.
 */
export function getUrlStudentParams(): UrlStudentParams {
  if (typeof window === 'undefined') {
    return { userId: null, name: null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get('userId')?.trim() || '';
  const rawName = params.get('name')?.trim() || '';
  return {
    userId: rawId.length > 0 ? rawId : null,
    name: rawName.length > 0 ? rawName : null,
  };
}

/**
 * Loads student farm progress from Google Sheets Web App via GET.
 */
export async function loadFromGoogleSheets(userId: string): Promise<CloudLoadResponse> {
  const url = `${API_URL}?userId=${encodeURIComponent(userId)}`;
  const res = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const raw = await res.json();
  if (!raw || typeof raw !== 'object') {
    return { found: false };
  }

  let parsedGameState: Partial<SerializedGameState> | null = null;
  if (raw.gameState) {
    if (typeof raw.gameState === 'string') {
      try {
        const obj = JSON.parse(raw.gameState);
        if (obj && typeof obj === 'object') {
          parsedGameState = obj as Partial<SerializedGameState>;
        }
      } catch {
        parsedGameState = null;
      }
    } else if (typeof raw.gameState === 'object') {
      parsedGameState = raw.gameState as Partial<SerializedGameState>;
    }
  }

  const toFiniteNum = (val: unknown): number | undefined => {
    const n = Number(val);
    return Number.isFinite(n) ? n : undefined;
  };

  return {
    found: Boolean(raw.found),
    userId: typeof raw.userId === 'string' ? raw.userId : userId,
    name: typeof raw.name === 'string' ? raw.name : undefined,
    level: toFiniteNum(raw.level),
    xp: toFiniteNum(raw.xp),
    gold: toFiniteNum(raw.gold),
    gems: toFiniteNum(raw.gems),
    gameState: parsedGameState,
  };
}

/**
 * Attempts to fetch class leaderboard from Google Sheets Web App (`?action=leaderboard`).
 * Returns null cleanly if endpoint does not support leaderboard or is unreachable.
 */
export async function fetchLeaderboardFromGoogleSheets(): Promise<LeaderboardEntry[] | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`${API_URL}?action=leaderboard`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;

    const raw = await res.json();
    const list: unknown[] | null = Array.isArray(raw)
      ? raw
      : raw && typeof raw === 'object' && Array.isArray(raw.leaderboard)
      ? raw.leaderboard
      : raw && typeof raw === 'object' && Array.isArray(raw.data)
      ? raw.data
      : null;

    if (!list || list.length === 0) return null;

    const entries: LeaderboardEntry[] = [];
    for (const row of list) {
      if (!row || typeof row !== 'object') continue;
      const r = row as Record<string, unknown>;
      const userId = String(r.userId ?? r.uid ?? '').trim();
      const name = String(r.name ?? userId).trim();
      const level = Number(r.level);
      const xp = Number(r.xp ?? 0);
      if (!userId && !name) continue;
      if (!Number.isFinite(level) || level <= 0) continue;
      entries.push({
        userId: userId || name,
        name: name || userId,
        level: Math.floor(level),
        xp: Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0,
        avatar: typeof r.avatar === 'string' ? r.avatar : undefined,
      });
    }

    return entries.length > 0 ? entries : null;
  } catch {
    return null;
  }
}

/**
 * Saves student farm progress to Google Sheets Web App via POST.
 * Uses `text/plain;charset=utf-8` to avoid Google Apps Script CORS preflight errors.
 */
export async function saveToGoogleSheets(
  payload: CloudSavePayload,
  keepalive = false
): Promise<boolean> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
    keepalive,
  });

  return res.ok;
}
