import { MAP_LAYOUT_CONFIG } from '../data/openWorldConfig';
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
  MailItemType,
  MailItemStatus,
  MailItemPayload,
  FarmLogEntry,
  PetProgressEntry,
  FarmDecorationsState,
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
  mainPetId?: string | null;
  followingPetId?: string | null;
  guardingPetId?: string | null;
  petFollowsOwner?: boolean;
  petRoomAssignments?: Record<string, number>;
  petCustomNames?: Record<string, string>;
  roomCustomNames?: Record<number, string>;
  petItems?: PetItemsState;
  petHappiness?: number;
  processingJob: ActiveProcessingJob | null;
  factoryLevel?: number;
  factoryQueue?: ActiveProcessingJob[];
  feedMillQueue?: ActiveProcessingJob[];
  goldenFishBuffUntil?: number | null;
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
  decorations?: FarmDecorationsState;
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

const HEADER_PLACEHOLDER_IDS = new Set(['userid', 'user_id', 'uid', 'id', 'mahs', 'ma_hs', 'studentid']);

function toFiniteNumber(val: unknown): number | undefined {
  if (val === null || val === undefined || val === '') return undefined;
  const n = Number(val);
  return Number.isFinite(n) ? n : undefined;
}

function extractRawLeaderboardRows(raw: unknown): Array<{ keyHint?: string; row: Record<string, unknown> }> {
  if (Array.isArray(raw)) {
    return raw
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map(row => ({ row }));
  }
  if (!raw || typeof raw !== 'object') return [];

  const obj = raw as Record<string, unknown>;
  const arrayKeys = [
    'leaderboard',
    'data',
    'players',
    'users',
    'rows',
    'list',
    'items',
    'records',
    'results',
    'ranking',
    'rankings',
  ];

  for (const k of arrayKeys) {
    const candidate = obj[k];
    if (Array.isArray(candidate)) {
      return candidate
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map(row => ({ row }));
    }
    if (candidate && typeof candidate === 'object') {
      const nestedEntries = extractRawLeaderboardRows(candidate);
      if (nestedEntries.length > 0) return nestedEntries;
    }
  }

  // Handle plain object maps keyed by userId (e.g. { "hs001": { name, level, xp } })
  const mapped: Array<{ keyHint?: string; row: Record<string, unknown> }> = [];
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'ok' || k === 'success' || k === 'status' || k === 'error' || k === 'message') continue;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const rec = v as Record<string, unknown>;
      if (
        'level' in rec ||
        'playerLevel' in rec ||
        'lv' in rec ||
        'xp' in rec ||
        'exp' in rec ||
        'name' in rec ||
        'username' in rec ||
        'gameState' in rec ||
        'profile' in rec
      ) {
        mapped.push({ keyHint: k, row: rec });
      }
    }
  }
  return mapped;
}

function parseLeaderboardEntries(raw: unknown): LeaderboardEntry[] {
  const rows = extractRawLeaderboardRows(raw);
  if (rows.length === 0) return [];

  const byKey = new Map<string, LeaderboardEntry>();

  for (const { keyHint, row: r } of rows) {
    const parsedGs = parseMaybeJson<Partial<SerializedGameState>>(r.gameState ?? r.state ?? r.saveData);
    const profileObj =
      (parsedGs?.profile && typeof parsedGs.profile === 'object'
        ? (parsedGs.profile as unknown as Record<string, unknown>)
        : undefined) ??
      (r.profile && typeof r.profile === 'object' ? (r.profile as Record<string, unknown>) : undefined);

    const rawId =
      r.userId ??
      r.uid ??
      r.id ??
      r.user_id ??
      r.userID ??
      r.studentId ??
      r.student_id ??
      r.maHS ??
      r.ma_hs ??
      r.email ??
      profileObj?.uid ??
      profileObj?.userId ??
      keyHint ??
      '';
    const userId = String(rawId).trim();

    const rawName =
      r.name ??
      r.username ??
      r.displayName ??
      r.playerName ??
      r.fullName ??
      r.hoTen ??
      r.ten ??
      profileObj?.name ??
      userId;
    const name = String(rawName).trim();

    if (!userId && !name) continue;

    // Skip accidental spreadsheet header rows
    const lowerId = userId.toLowerCase();
    const rawLevelCandidate =
      r.level ??
      r.playerLevel ??
      r.lv ??
      r.Level ??
      r.LEVEL ??
      profileObj?.level;
    const parsedLevel = toFiniteNumber(rawLevelCandidate);
    if (HEADER_PLACEHOLDER_IDS.has(lowerId) && parsedLevel === undefined) continue;

    // Do NOT drop players with missing or 0 level — default to level 1
    const level = parsedLevel !== undefined && parsedLevel > 0 ? Math.floor(parsedLevel) : 1;

    const rawXpCandidate =
      r.xp ??
      r.exp ??
      r.XP ??
      r.totalXp ??
      r.experience ??
      profileObj?.xp;
    const parsedXp = toFiniteNumber(rawXpCandidate);
    const xp = parsedXp !== undefined ? Math.max(0, Math.floor(parsedXp)) : 0;

    const rawAvatar = r.avatar ?? r.icon ?? profileObj?.avatar;
    const avatar = typeof rawAvatar === 'string' && rawAvatar.trim() ? rawAvatar.trim() : undefined;

    const resolvedId = userId || name;
    const resolvedName = name || userId;
    const dedupeKey = resolvedId.toLowerCase();

    const existing = byKey.get(dedupeKey);
    if (
      !existing ||
      level > existing.level ||
      (level === existing.level && xp > existing.xp)
    ) {
      byKey.set(dedupeKey, {
        userId: resolvedId,
        name: resolvedName,
        level,
        xp,
        avatar: avatar ?? existing?.avatar,
      });
    }
  }

  return Array.from(byKey.values());
}

/**
 * Fetches class leaderboard from Google Sheets Web App.
 * Uses a generous timeout for Apps Script cold starts and falls back across
 * common action names when the primary endpoint returns empty or <= 1 entry.
 */
export async function fetchLeaderboardFromGoogleSheets(): Promise<LeaderboardEntry[] | null> {
  const actions = ['leaderboard', 'getLeaderboard', 'getAllUsers', 'getPlayers'];
  let bestEntries: LeaderboardEntry[] | null = null;

  for (const action of actions) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 10000);
      const res = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) continue;

      const text = await res.text();
      if (!text || !text.trim()) continue;
      let raw: unknown;
      try {
        raw = JSON.parse(text);
      } catch {
        continue;
      }

      const parsed = parseLeaderboardEntries(raw);
      if (parsed.length > 0 && (!bestEntries || parsed.length > bestEntries.length)) {
        bestEntries = parsed;
      }
      // If we got multiple real players, return immediately without extra round trips
      if (bestEntries && bestEntries.length >= 2) {
        return bestEntries;
      }
    } catch {
      // Try next fallback action
    }
  }

  return bestEntries;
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
 * Tries both original casing and lowercase when needed.
 */
export async function lookupPlayerById(friendId: string): Promise<PlayerLookupResult> {
  const cleanId = friendId.trim();
  if (!cleanId) return { found: false, online: false, userId: cleanId };

  const lowerId = cleanId.toLowerCase();
  const idsToTry = lowerId !== cleanId ? [cleanId, lowerId] : [cleanId];
  let reachedServer = false;

  for (const targetId of idsToTry) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 7000);
      const res = await fetch(`${API_URL}?userId=${encodeURIComponent(targetId)}`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) continue;

      reachedServer = true;
      const data = await res.json();
      if (!data || !data.found) continue;

      const parsedGs = parseMaybeJson<Partial<SerializedGameState>>(data.gameState);
      const parsedLevel = toFiniteNumber(
        data.level ?? data.playerLevel ?? data.lv ?? parsedGs?.profile?.level
      );
      const parsedXp = toFiniteNumber(
        data.xp ?? data.exp ?? data.totalXp ?? parsedGs?.profile?.xp
      );

      return {
        found: true,
        online: true,
        userId: typeof data.userId === 'string' && data.userId.trim() ? data.userId.trim() : targetId,
        name:
          typeof data.name === 'string' && data.name.trim()
            ? data.name.trim()
            : typeof data.username === 'string' && data.username.trim()
            ? data.username.trim()
            : parsedGs?.profile?.name || targetId,
        level: parsedLevel !== undefined && parsedLevel > 0 ? Math.floor(parsedLevel) : 1,
        xp: parsedXp !== undefined ? Math.max(0, Math.floor(parsedXp)) : 0,
        avatar:
          typeof data.avatar === 'string' && data.avatar.trim()
            ? data.avatar.trim()
            : parsedGs?.profile?.avatar || '🧑‍🌾',
        avatarConfig: parsedGs?.avatarConfig,
      };
    } catch {
      // Network or timeout error; try next variant or return offline
    }
  }

  return { found: false, online: reachedServer, userId: cleanId };
}

export function isFriendAcceptedMail(mail: {
  type?: unknown;
  title?: unknown;
  content?: unknown;
}): boolean {
  const typeVal = String(mail.type ?? '').trim().toLowerCase();
  if (typeVal === 'friend_accepted') return true;
  const titleVal = String(mail.title ?? '').trim().toLowerCase();
  const contentVal = String(mail.content ?? '').trim().toLowerCase();
  return (
    titleVal.includes('đã đồng ý kết bạn') ||
    titleVal.includes('đã chấp nhận kết bạn') ||
    contentVal.includes('đã đồng ý lời mời kết bạn')
  );
}

export function normalizeMailType(raw?: unknown): MailItemType {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'friend_request') return 'friend_request';
  if (val === 'friend_accepted') return 'friend_accepted';
  if (val === 'quest_invite') return 'quest_invite';
  if (val === 'system') return 'system';
  return 'message';
}

export function normalizeMailStatus(raw?: unknown): MailItemStatus {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'accepted') return 'accepted';
  if (val === 'declined' || val === 'rejected') return 'declined';
  if (val === 'read') return 'read';
  return 'unread';
}

function parseMaybeJson<T>(raw: unknown): T | undefined {
  if (!raw) return undefined;
  if (typeof raw === 'object') return raw as T;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function normalizeCloudMailItem(raw: unknown): MailItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = String(r.id ?? r.mailId ?? '').trim();
  if (!id) return null;

  const fromId = String(r.fromId ?? r.fromID ?? r.from_id ?? r.senderId ?? '').trim();
  const toId = String(r.toId ?? r.toID ?? r.to_id ?? r.recipientId ?? '').trim();
  const fromName = String(r.fromName ?? r.senderName ?? fromId).trim() || fromId || 'Người chơi';
  const rawLevel = Number(r.fromLevel ?? r.level ?? 1);
  const fromLevel = Number.isFinite(rawLevel) && rawLevel > 0 ? Math.floor(rawLevel) : 1;

  const rawCreated = r.createdAt ?? r.timestamp;
  let createdAt = Date.now();
  if (typeof rawCreated === 'number' && Number.isFinite(rawCreated)) {
    createdAt = rawCreated;
  } else if (typeof rawCreated === 'string' && rawCreated.trim()) {
    const asNum = Number(rawCreated);
    if (Number.isFinite(asNum) && asNum > 0) {
      createdAt = asNum;
    } else {
      const parsedDate = Date.parse(rawCreated);
      if (Number.isFinite(parsedDate)) createdAt = parsedDate;
    }
  }

  const titleStr = String(r.title ?? '').trim() || 'Thư mới';
  const contentStr = String(r.content ?? '').trim();
  const resolvedType: MailItemType = isFriendAcceptedMail({
    type: r.type,
    title: titleStr,
    content: contentStr,
  })
    ? 'friend_accepted'
    : normalizeMailType(r.type);

  return {
    id,
    fromId,
    fromName,
    fromLevel,
    fromAvatar: typeof r.fromAvatar === 'string' && r.fromAvatar.trim() ? r.fromAvatar : undefined,
    fromAvatarConfig: parseMaybeJson<AvatarConfig>(r.fromAvatarConfig),
    toId,
    type: resolvedType,
    title: titleStr,
    content: contentStr,
    payload: parseMaybeJson<MailItemPayload>(r.payload),
    status: normalizeMailStatus(r.status),
    createdAt,
  };
}

/**
 * Fetches mailbox items for a student from Google Sheets (`Mailbox` tab via Apps Script).
 * Checks both lowercase and original casing so mixed-case student IDs always match.
 */
export async function fetchMailboxFromCloud(userId: string): Promise<MailItem[] | null> {
  const cleanId = userId.trim();
  const lowerId = cleanId.toLowerCase();
  const idsToTry = lowerId !== cleanId ? [lowerId, cleanId] : [cleanId];

  const fetchOne = async (targetId: string): Promise<MailItem[] | null> => {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 5000);
      const res = await fetch(
        `${API_URL}?action=getMailbox&userId=${encodeURIComponent(targetId)}`,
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
        : raw && typeof raw === 'object' && Array.isArray(raw.items)
        ? raw.items
        : raw && typeof raw === 'object' && Array.isArray(raw.data)
        ? raw.data
        : null;
      if (!list) return null;
      const normalized: MailItem[] = [];
      for (const item of list) {
        const m = normalizeCloudMailItem(item);
        if (m) normalized.push(m);
      }
      return normalized;
    } catch {
      return null;
    }
  };

  let gotAny = false;
  const byId = new Map<string, MailItem>();
  for (const id of idsToTry) {
    const part = await fetchOne(id);
    if (part) {
      gotAny = true;
      for (const m of part) {
        if (!byId.has(m.id)) byId.set(m.id, m);
      }
    }
  }
  return gotAny ? Array.from(byId.values()) : null;
}

/**
 * Sends a MailItem to Google Sheets `Mailbox` tab via POST (`text/plain` avoids CORS preflight).
 * Always trims and lowercases `toId` and keeps the payload compact so Apps Script writes cleanly.
 */
export async function sendMailToCloud(mail: MailItem): Promise<boolean> {
  try {
    const compactMail = {
      id: mail.id,
      fromId: mail.fromId.trim(),
      fromName: mail.fromName,
      fromLevel: mail.fromLevel,
      fromAvatar: mail.fromAvatar || '🧑‍🌾',
      toId: mail.toId.trim().toLowerCase(),
      type: isFriendAcceptedMail(mail) ? 'friend_accepted' : mail.type,
      title: mail.title,
      content: mail.content,
      ...(mail.payload ? { payload: mail.payload } : {}),
      status: mail.status,
      createdAt: mail.createdAt,
    };
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'sendMail',
        mail: compactMail,
      }),
    });
    if (!res.ok) return false;
    try {
      const data = await res.json();
      if (data && typeof data === 'object' && 'ok' in data) {
        return Boolean(data.ok);
      }
    } catch {
      // Apps Script may respond with plain text or empty body on success
    }
    return true;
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
        mailId: mailId.trim(),
        toId: toId.trim().toLowerCase(),
        status,
      }),
    });
    if (!res.ok) return false;
    try {
      const data = await res.json();
      if (data && typeof data === 'object' && 'ok' in data) {
        return Boolean(data.ok);
      }
    } catch {
      // Apps Script may respond with plain text or empty body on success
    }
    return true;
  } catch {
    return false;
  }
}

export interface MapLayoutEntry {
  x: number;
  y: number;
  scale: number;
  scaleX?: number;
  scaleY?: number;
  zIndex?: number;
}

export interface MapItemOverride {
  x?: number;
  y?: number;
  scaleX?: number;
  scaleY?: number;
  zIndex?: number;
}

export interface CustomMapItem {
  id: string;
  spriteKey: string;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  zIndex: number;
  label?: string;
  width?: number;
}

export interface MapLayoutConfig {
  fishPond: MapLayoutEntry;
  petHouse: MapLayoutEntry;
  farmGrid: MapLayoutEntry;
  livestockPen: MapLayoutEntry;
  processingMill: MapLayoutEntry;
  restaurant: MapLayoutEntry;
  showFence: boolean;
  overrides: Record<string, MapItemOverride>;
  customItems: CustomMapItem[];
  hiddenIds: string[];
  /** Extra dynamic cluster entries automatically discovered from MAP_LAYOUT_CONFIG */
  extraClusters?: Record<string, MapLayoutEntry>;
}

const RESERVED_LAYOUT_CONFIG_KEYS = new Set([
  'coordSpace',
  'showFence',
  'overrides',
  'customItems',
  'hiddenIds',
  'extraClusters',
]);

const KNOWN_CORE_CLUSTER_KEYS = [
  'fishPond',
  'petHouse',
  'farmGrid',
  'livestockPen',
  'processingMill',
  'restaurant',
] as const;

type KnownCoreClusterKey = (typeof KNOWN_CORE_CLUSTER_KEYS)[number];

function isKnownCoreClusterKey(id: string): id is KnownCoreClusterKey {
  return (KNOWN_CORE_CLUSTER_KEYS as readonly string[]).includes(id);
}

function isMapLayoutEntryLike(val: unknown): val is Partial<MapLayoutEntry> & { x: number; y: number } {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const rec = val as Record<string, unknown>;
  return typeof rec.x === 'number' && typeof rec.y === 'number';
}

function readConfigClusterDefaults(): Record<string, MapLayoutEntry> {
  const out: Record<string, MapLayoutEntry> = {};
  const rawCfg = MAP_LAYOUT_CONFIG as Record<string, unknown>;
  for (const [key, val] of Object.entries(rawCfg)) {
    if (RESERVED_LAYOUT_CONFIG_KEYS.has(key)) continue;
    if (!isMapLayoutEntryLike(val)) continue;
    const scale = typeof val.scale === 'number' && Number.isFinite(val.scale) ? val.scale : 1;
    out[key] = {
      x: Math.round(val.x),
      y: Math.round(val.y),
      scale,
      scaleX: typeof val.scaleX === 'number' ? val.scaleX : scale,
      scaleY: typeof val.scaleY === 'number' ? val.scaleY : scale,
      zIndex: typeof val.zIndex === 'number' ? Math.round(val.zIndex) : 20,
    };
  }
  return out;
}

/**
 * Returns every cluster key declared in MAP_LAYOUT_CONFIG (plus known core keys).
 * Any new `{ x, y, scale }` prop added to `MAP_LAYOUT_CONFIG` becomes editable automatically.
 */
export function getDynamicClusterKeys(): string[] {
  const keys = new Set<string>(KNOWN_CORE_CLUSTER_KEYS);
  const configDefaults = readConfigClusterDefaults();
  for (const k of Object.keys(configDefaults)) {
    keys.add(k);
  }
  return Array.from(keys);
}

export function isMapLayoutClusterKey(id: string | null | undefined): id is string {
  if (!id) return false;
  if (isKnownCoreClusterKey(id)) return true;
  const rawCfg = MAP_LAYOUT_CONFIG as Record<string, unknown>;
  return !RESERVED_LAYOUT_CONFIG_KEYS.has(id) && isMapLayoutEntryLike(rawCfg[id]);
}

export const MAP_LAYOUT_DRAFT_KEY = 'ntku_map_layout_draft_v1';
export const ADMIN_CHECK_CACHE_KEY = 'ntku_sheet_admin_check_v1';

const CONFIG_CLUSTER_DEFAULTS = readConfigClusterDefaults();

function buildInitialExtraClusters(): Record<string, MapLayoutEntry> {
  const extra: Record<string, MapLayoutEntry> = {};
  for (const [key, entry] of Object.entries(CONFIG_CLUSTER_DEFAULTS)) {
    if (!isKnownCoreClusterKey(key)) {
      extra[key] = { ...entry };
    }
  }
  return extra;
}

function buildInitialOverrides(): Record<string, MapItemOverride> {
  const out: Record<string, MapItemOverride> = {};
  const raw = (MAP_LAYOUT_CONFIG as { overrides?: Record<string, MapItemOverride> }).overrides;
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (v && typeof v === 'object') {
        out[k] = { ...v };
      }
    }
  }
  return out;
}

function buildInitialCustomItems(): CustomMapItem[] {
  const raw = (MAP_LAYOUT_CONFIG as { customItems?: readonly CustomMapItem[] }).customItems;
  if (!Array.isArray(raw)) return [];
  return raw.map(item => ({ ...item }));
}

function buildInitialHiddenIds(): string[] {
  const raw = (MAP_LAYOUT_CONFIG as { hiddenIds?: readonly string[] }).hiddenIds;
  return Array.isArray(raw) ? [...raw] : [];
}

/** Default world coordinates (2400×1600) sourced directly from MAP_LAYOUT_CONFIG in openWorldConfig.ts */
export const DEFAULT_MAP_LAYOUT: MapLayoutConfig = {
  fishPond: CONFIG_CLUSTER_DEFAULTS.fishPond
    ? { ...CONFIG_CLUSTER_DEFAULTS.fishPond }
    : { x: 534, y: 938, scale: 1.8, scaleX: 1.8, scaleY: 1.8, zIndex: 20 },
  petHouse: CONFIG_CLUSTER_DEFAULTS.petHouse
    ? { ...CONFIG_CLUSTER_DEFAULTS.petHouse }
    : { x: 1016, y: 1055, scale: 1.32, scaleX: 1.32, scaleY: 1.32, zIndex: 22 },
  farmGrid: CONFIG_CLUSTER_DEFAULTS.farmGrid
    ? { ...CONFIG_CLUSTER_DEFAULTS.farmGrid }
    : { x: 1110, y: 695, scale: 1, scaleX: 1, scaleY: 1, zIndex: 25 },
  livestockPen: CONFIG_CLUSTER_DEFAULTS.livestockPen
    ? { ...CONFIG_CLUSTER_DEFAULTS.livestockPen }
    : { x: 1952, y: 845, scale: 1.45, scaleX: 1.45, scaleY: 1.45, zIndex: 20 },
  processingMill: CONFIG_CLUSTER_DEFAULTS.processingMill
    ? { ...CONFIG_CLUSTER_DEFAULTS.processingMill }
    : { x: 1360, y: 1160, scale: 1.98, scaleX: 1.98, scaleY: 1.98, zIndex: 18 },
  restaurant: CONFIG_CLUSTER_DEFAULTS.restaurant
    ? { ...CONFIG_CLUSTER_DEFAULTS.restaurant }
    : { x: 1502, y: 531, scale: 1.25, scaleX: 1.25, scaleY: 1.25, zIndex: 19 },
  showFence:
    typeof MAP_LAYOUT_CONFIG.showFence === 'boolean' ? MAP_LAYOUT_CONFIG.showFence : true,
  overrides: buildInitialOverrides(),
  customItems: buildInitialCustomItems(),
  hiddenIds: buildInitialHiddenIds(),
  extraClusters: buildInitialExtraClusters(),
};

export function getDefaultClusterEntry(id: string): MapLayoutEntry {
  if (isKnownCoreClusterKey(id)) return { ...DEFAULT_MAP_LAYOUT[id] };
  const fromExtra = DEFAULT_MAP_LAYOUT.extraClusters?.[id];
  if (fromExtra) return { ...fromExtra };
  const fromCfg = CONFIG_CLUSTER_DEFAULTS[id];
  if (fromCfg) return { ...fromCfg };
  return { x: 1200, y: 800, scale: 1, scaleX: 1, scaleY: 1, zIndex: 20 };
}

export function getClusterEntry(layout: MapLayoutConfig, id: string): MapLayoutEntry {
  if (isKnownCoreClusterKey(id)) return layout[id];
  if (layout.extraClusters?.[id]) return layout.extraClusters[id];
  return getDefaultClusterEntry(id);
}

export function setClusterEntry(
  layout: MapLayoutConfig,
  id: string,
  entry: MapLayoutEntry
): MapLayoutConfig {
  if (isKnownCoreClusterKey(id)) {
    return { ...layout, [id]: entry };
  }
  return {
    ...layout,
    extraClusters: {
      ...(layout.extraClusters ?? {}),
      [id]: entry,
    },
  };
}

export function cloneMapLayout(layout: MapLayoutConfig): MapLayoutConfig {
  const overridesCopy: Record<string, MapItemOverride> = {};
  for (const [k, v] of Object.entries(layout.overrides ?? {})) {
    overridesCopy[k] = { ...v };
  }
  const extraCopy: Record<string, MapLayoutEntry> = {};
  for (const [k, v] of Object.entries(layout.extraClusters ?? {})) {
    extraCopy[k] = { ...v };
  }
  return {
    fishPond: { ...layout.fishPond },
    petHouse: { ...layout.petHouse },
    farmGrid: { ...layout.farmGrid },
    livestockPen: { ...layout.livestockPen },
    processingMill: { ...layout.processingMill },
    restaurant: { ...(layout.restaurant ?? DEFAULT_MAP_LAYOUT.restaurant) },
    showFence: layout.showFence,
    overrides: overridesCopy,
    customItems: (layout.customItems ?? []).map(item => ({ ...item })),
    hiddenIds: [...(layout.hiddenIds ?? [])],
    extraClusters: extraCopy,
  };
}

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === 'number' ? val : typeof val === 'string' ? Number(val) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n * 100) / 100));
}

function sanitizeEntry(raw: unknown, fallback: MapLayoutEntry): MapLayoutEntry {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
  if (!obj) return { ...fallback };
  const scale = clampNum(obj.scale, fallback.scale, 0.25, 2.5);
  return {
    x: Math.round(clampNum(obj.x, fallback.x, 0, 2400)),
    y: Math.round(clampNum(obj.y, fallback.y, 0, 1600)),
    scale,
    scaleX: obj.scaleX !== undefined ? clampNum(obj.scaleX, scale, 0.2, 3.0) : undefined,
    scaleY: obj.scaleY !== undefined ? clampNum(obj.scaleY, scale, 0.2, 3.0) : undefined,
    zIndex: obj.zIndex !== undefined ? Math.round(clampNum(obj.zIndex, fallback.zIndex ?? 20, -20, 200)) : fallback.zIndex,
  };
}

function sanitizeOverride(raw: unknown): MapItemOverride | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const out: MapItemOverride = {};
  if (obj.x !== undefined) out.x = Math.round(clampNum(obj.x, 0, 0, 2400));
  if (obj.y !== undefined) out.y = Math.round(clampNum(obj.y, 0, 0, 1600));
  if (obj.scaleX !== undefined) out.scaleX = clampNum(obj.scaleX, 1, 0.2, 3.0);
  if (obj.scaleY !== undefined) out.scaleY = clampNum(obj.scaleY, 1, 0.2, 3.0);
  if (obj.zIndex !== undefined) out.zIndex = Math.round(clampNum(obj.zIndex, 10, -20, 200));
  return Object.keys(out).length > 0 ? out : null;
}

function sanitizeCustomItem(raw: unknown): CustomMapItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 64) : '';
  const spriteKey = typeof obj.spriteKey === 'string' ? obj.spriteKey.trim().slice(0, 48) : '';
  if (!id || !spriteKey) return null;
  const item: CustomMapItem = {
    id,
    spriteKey,
    x: Math.round(clampNum(obj.x, 1200, 0, 2400)),
    y: Math.round(clampNum(obj.y, 800, 0, 1600)),
    scaleX: clampNum(obj.scaleX, 1, 0.2, 3.0),
    scaleY: clampNum(obj.scaleY, 1, 0.2, 3.0),
    zIndex: Math.round(clampNum(obj.zIndex, 30, -20, 200)),
  };
  if (typeof obj.label === 'string' && obj.label.trim()) {
    item.label = obj.label.trim().slice(0, 48);
  }
  if (obj.width !== undefined) {
    item.width = Math.round(clampNum(obj.width, 96, 24, 360));
  }
  return item;
}

export function sanitizeMapLayout(raw: unknown): MapLayoutConfig {
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch {
      return cloneMapLayout(DEFAULT_MAP_LAYOUT);
    }
  }
  const rec = obj && typeof obj === 'object' ? (obj as Record<string, unknown>) : {};

  const overrides: Record<string, MapItemOverride> = {};
  if (rec.overrides && typeof rec.overrides === 'object' && !Array.isArray(rec.overrides)) {
    const entries = Object.entries(rec.overrides as Record<string, unknown>).slice(0, 250);
    for (const [k, v] of entries) {
      const cleanKey = k.trim().slice(0, 64);
      if (!cleanKey) continue;
      const cleaned = sanitizeOverride(v);
      if (cleaned) overrides[cleanKey] = cleaned;
    }
  } else if (rec.overrides === undefined) {
    for (const [k, v] of Object.entries(DEFAULT_MAP_LAYOUT.overrides)) {
      overrides[k] = { ...v };
    }
  }

  const customItems: CustomMapItem[] = [];
  if (Array.isArray(rec.customItems)) {
    const seen = new Set<string>();
    for (const rawItem of rec.customItems.slice(0, 200)) {
      const item = sanitizeCustomItem(rawItem);
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        customItems.push(item);
      }
    }
  } else if (rec.customItems === undefined) {
    DEFAULT_MAP_LAYOUT.customItems.forEach(item => customItems.push({ ...item }));
  }

  const hiddenIds: string[] = [];
  if (Array.isArray(rec.hiddenIds)) {
    const seen = new Set<string>();
    for (const rawId of rec.hiddenIds.slice(0, 300)) {
      if (typeof rawId === 'string') {
        const cleanId = rawId.trim().slice(0, 64);
        if (cleanId && !seen.has(cleanId)) {
          seen.add(cleanId);
          hiddenIds.push(cleanId);
        }
      }
    }
  } else if (rec.hiddenIds === undefined) {
    DEFAULT_MAP_LAYOUT.hiddenIds.forEach(id => hiddenIds.push(id));
  }

  const extraClusters: Record<string, MapLayoutEntry> = {};
  const dynamicKeys = getDynamicClusterKeys();
  const rawExtras =
    rec.extraClusters && typeof rec.extraClusters === 'object' && !Array.isArray(rec.extraClusters)
      ? (rec.extraClusters as Record<string, unknown>)
      : {};
  for (const key of dynamicKeys) {
    if (isKnownCoreClusterKey(key)) continue;
    const candidate = rec[key] !== undefined ? rec[key] : rawExtras[key];
    extraClusters[key] = sanitizeEntry(candidate, getDefaultClusterEntry(key));
  }
  for (const [k, v] of Object.entries(rawExtras).slice(0, 60)) {
    const cleanKey = k.trim().slice(0, 64);
    if (!cleanKey || isKnownCoreClusterKey(cleanKey) || RESERVED_LAYOUT_CONFIG_KEYS.has(cleanKey)) continue;
    if (extraClusters[cleanKey]) continue;
    if (isMapLayoutEntryLike(v)) {
      extraClusters[cleanKey] = sanitizeEntry(v, { x: 1200, y: 800, scale: 1, scaleX: 1, scaleY: 1, zIndex: 20 });
    }
  }
  for (const [k, v] of Object.entries(rec).slice(0, 80)) {
    const cleanKey = k.trim().slice(0, 64);
    if (!cleanKey || isKnownCoreClusterKey(cleanKey) || RESERVED_LAYOUT_CONFIG_KEYS.has(cleanKey)) continue;
    if (extraClusters[cleanKey]) continue;
    if (isMapLayoutEntryLike(v)) {
      extraClusters[cleanKey] = sanitizeEntry(v, { x: 1200, y: 800, scale: 1, scaleX: 1, scaleY: 1, zIndex: 20 });
    }
  }

  return {
    fishPond: sanitizeEntry(rec.fishPond, DEFAULT_MAP_LAYOUT.fishPond),
    petHouse: sanitizeEntry(rec.petHouse, DEFAULT_MAP_LAYOUT.petHouse),
    farmGrid: sanitizeEntry(rec.farmGrid, DEFAULT_MAP_LAYOUT.farmGrid),
    livestockPen: sanitizeEntry(rec.livestockPen, DEFAULT_MAP_LAYOUT.livestockPen),
    processingMill: sanitizeEntry(rec.processingMill, DEFAULT_MAP_LAYOUT.processingMill),
    restaurant: sanitizeEntry(rec.restaurant, DEFAULT_MAP_LAYOUT.restaurant),
    showFence: typeof rec.showFence === 'boolean' ? rec.showFence : DEFAULT_MAP_LAYOUT.showFence,
    overrides,
    customItems,
    hiddenIds,
    extraClusters,
  };
}

export function readCachedAdminCheck(userId: string): boolean | null {
  const cleanId = userId.trim().toLowerCase();
  if (!cleanId || cleanId === 'guest_local') return false;
  try {
    const raw = sessionStorage.getItem(ADMIN_CHECK_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { userId?: string; isAdmin?: unknown };
    if (typeof parsed?.userId === 'string' && parsed.userId.trim().toLowerCase() === cleanId) {
      return parsed.isAdmin === true;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeCachedAdminCheck(userId: string, isAdmin: boolean): void {
  const cleanId = userId.trim().toLowerCase();
  if (!cleanId || cleanId === 'guest_local') return;
  try {
    sessionStorage.setItem(
      ADMIN_CHECK_CACHE_KEY,
      JSON.stringify({ userId: cleanId, isAdmin: isAdmin === true, checkedAt: Date.now() })
    );
  } catch {
    // ignore storage errors
  }
}

export function clearAdminCheckCache(): void {
  try {
    sessionStorage.removeItem(ADMIN_CHECK_CACHE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Strictly checks admin permission from the Google Sheet `checkAdmin` endpoint.
 * Always fails closed (returns `false`) for guests, empty IDs, errors, or non-true flags.
 */
export async function checkAdminFromSheet(userId: string): Promise<boolean> {
  const cleanId = userId.trim().toLowerCase();
  if (!cleanId || cleanId === 'guest_local') return false;
  try {
    const url = `${API_URL}?action=checkAdmin&userId=${encodeURIComponent(cleanId)}`;
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) return false;
    const data = await res.json();
    const isAdmin = Boolean(data && typeof data === 'object' && data.isAdmin === true);
    writeCachedAdminCheck(cleanId, isAdmin);
    return isAdmin;
  } catch {
    return false;
  }
}

/**
 * Reads shared map calibration layout from Google Sheet `getMapLayout` endpoint.
 * Returns null if not saved yet or unreachable so callers fall back to defaults.
 */
export async function getMapLayoutFromSheet(): Promise<MapLayoutConfig | null> {
  try {
    const url = `${API_URL}?action=getMapLayout`;
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || typeof data !== 'object') return null;
    const rec = data as Record<string, unknown>;
    const candidate = rec.layout ?? rec.mapLayout ?? rec.data ?? (rec.fishPond ? rec : null);
    if (!candidate) return null;
    return sanitizeMapLayout(candidate);
  } catch {
    return null;
  }
}

/**
 * Persists calibrated map layout to Google Sheet `saveMapLayout` endpoint.
 */
export async function saveMapLayoutToSheet(
  userId: string,
  layout: MapLayoutConfig
): Promise<{ ok: boolean; error?: string }> {
  const cleanId = userId.trim().toLowerCase();
  if (!cleanId || cleanId === 'guest_local') {
    return { ok: false, error: 'Tài khoản không hợp lệ để lưu lên Sheet.' };
  }
  const safeLayout = sanitizeMapLayout(layout);
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'saveMapLayout',
        userId: cleanId,
        layout: safeLayout,
      }),
    });
    if (!res.ok) {
      return { ok: false, error: `Lỗi kết nối (${res.status}).` };
    }
    try {
      const data = await res.json();
      if (data && typeof data === 'object' && 'ok' in data && !data.ok) {
        return {
          ok: false,
          error: typeof data.error === 'string' ? data.error : 'Sheet từ chối lưu cấu hình.',
        };
      }
    } catch {
      // Apps Script may return plain text on success
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể kết nối Google Sheet.' };
  }
}

