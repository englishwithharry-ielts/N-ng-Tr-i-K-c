import {
  SoilPlot,
  FarmAnimal,
  PondFish,
  PondDecorState,
  FishingStats,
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
  MailItem,
  MailItemStatus,
  FarmLogEntry,
  PetProgressEntry,
} from '../types/game';
import { PetItemsState } from '../data/petsConfig';
import { PlayerLookupResult } from '../data/socialConfig';

export const API_URL =
  'https://script.google.com/macros/s/AKfycbwJnuUiVCpyeI288UppUTrfqSqieR9i2JHi_eLEPxoz-3ZiH8BRgHPiTvbOlZcpXe4Y/exec';

export interface SerializedGameState {
  profile: UserProfile;
  plots: SoilPlot[];
  animals: FarmAnimal[];
  fishPond: PondFish[];
  pondAlgae?: number;
  pondCapacity?: number;
  pondDecor?: PondDecorState;
  fishingStats?: FishingStats;
  pondFeedDate?: string | null;
  pondFeedCount?: number;
  guardDog: GuardDogState;
  ownedPets?: string[];
  petProgress?: Record<string, PetProgressEntry>;
  petTapDate?: string | null;
  petTapCount?: number;
  activePetId?: string;
  petItems?: PetItemsState;
  petHappiness?: number;
  processingJob: ActiveProcessingJob | null;
  factoryLevel?: number;
  factoryQueue?: ActiveProcessingJob[];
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
  forestForageDate?: string | null;
  claimedForageIds?: string[];
  mailbox?: MailItem[];
  farmLogs?: FarmLogEntry[];
  sentFriendRequestIds?: string[];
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

/**
 * Looks up another student account by userId from Google Sheets Web App (`GET ?userId=...`).
 */
export async function lookupPlayerById(friendId: string): Promise<PlayerLookupResult> {
  const cleanId = friendId.trim();
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${API_URL}?userId=${encodeURIComponent(cleanId)}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) {
      return { found: false, online: false, userId: cleanId };
    }
    const data = await res.json();
    if (!data || !data.found) {
      return { found: false, online: true, userId: cleanId };
    }
    let parsedGs: Partial<SerializedGameState> | null = null;
    if (data.gameState) {
      if (typeof data.gameState === 'string') {
        try {
          parsedGs = JSON.parse(data.gameState) as Partial<SerializedGameState>;
        } catch {
          parsedGs = null;
        }
      } else if (typeof data.gameState === 'object') {
        parsedGs = data.gameState as Partial<SerializedGameState>;
      }
    }
    return {
      found: true,
      online: true,
      userId: typeof data.userId === 'string' ? data.userId : cleanId,
      name: typeof data.name === 'string' ? data.name : parsedGs?.profile?.name || cleanId,
      level: Number.isFinite(Number(data.level)) ? Number(data.level) : parsedGs?.profile?.level ?? 1,
      avatar: parsedGs?.profile?.avatar || '🧑‍🌾',
      avatarConfig: parsedGs?.avatarConfig,
    };
  } catch {
    return { found: false, online: false, userId: cleanId };
  }
}

/**
 * Fetches mailbox items for a student from Google Sheets (`Mailbox` tab via Apps Script).
 */
export async function fetchMailboxFromCloud(userId: string): Promise<MailItem[] | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `${API_URL}?action=getMailbox&userId=${encodeURIComponent(userId)}`,
      {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      }
    );
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const raw = await res.json();
    const list: unknown[] | null = Array.isArray(raw)
      ? raw
      : raw && typeof raw === 'object' && Array.isArray(raw.mailbox)
      ? raw.mailbox
      : raw && typeof raw === 'object' && Array.isArray(raw.mails)
      ? raw.mails
      : null;
    if (!list) return null;
    return list.filter(
      (item): item is MailItem =>
        Boolean(item) && typeof item === 'object' && typeof (item as MailItem).id === 'string'
    );
  } catch {
    return null;
  }
}

/**
 * Sends a MailItem to Google Sheets `Mailbox` tab via POST (`text/plain` avoids CORS preflight).
 */
export async function sendMailToCloud(mail: MailItem): Promise<boolean> {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'sendMail',
        mail,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Updates mail status (`read` | `accepted` | `declined`) on Google Sheets `Mailbox` tab.
 */
export async function updateMailStatusInCloud(
  mailId: string,
  toId: string,
  status: MailItemStatus
): Promise<boolean> {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'updateMailStatus',
        mailId,
        toId,
        status,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
