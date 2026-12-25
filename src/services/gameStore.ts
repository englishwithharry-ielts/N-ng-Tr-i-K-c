import { ensureGameDataVersion } from '../data/dataVersion';
import { UserProfile, SoilPlot, FarmAnimal, BarnZoneId, BreedingJob, BarnMess, AnimalVariantRarity, InventoryItem, Friend, MarketListing, Mission, DailyQuestAction, DailyQuestsState, Achievement, ExclusiveRewardsState, CareEventType, PondFish, PondDecorState, PondDecorId, PondThemeId, FishBreedJob, PondTreasureBubble, PondIntruderState, FishingStats, FishingCatchResult, FishingShadowKind, FriendFarmSnapshot, GuardDogState, ActiveProcessingJob, SoilTier, PetItemConfig, FeedTypeId, DailyOrder, OrderItemRequirement, LuckyWheelPrize, PetRoomDecorState, PetDecorItemConfig, PetMiniGameId, PetProgressEntry, PetGrowthStage, HouseDecorState, HouseLayoutState, HouseItemLayoutEntry, HouseRoomId, WallPatternId, HouseFloorId, HouseFurnitureConfig, AvatarConfig, EquippedOutfitState, FashionCategory, FashionItemConfig, MailItem, MailItemStatus, MailItemPayload, FarmLogEntry, ActiveTab, StepStarRating, TeamMemberEntry, ActiveMiniEvent, EventHistoryEntry, ActiveEventBuffs, MiniEventType, WeekendOrderGoal, WeekendTeamLeaderboardEntry, ShowcaseEntry, WeeklyEventConfig, FarmDecorationsState, WeatherState, WeatherType, SurpriseVisitorState } from '../types/game';
import { DEFAULT_FARM_DECORATIONS } from '../data/decorationsConfig';
import { createDailyQuestsState, DAILY_CHEST_REWARD } from './dailyQuestGenerator';
import { CROPS_CONFIG, ANIMALS_CONFIG, INITIAL_MISSIONS, INITIAL_ACHIEVEMENTS, TOTAL_PLOTS, FISH_CONFIG, POND_UNLOCK_LEVEL, getXpForNextLevel, getMaxEnergyForLevel, ENERGY_REGEN_MS, MAX_DAILY_SNACK_ENERGY, SNACK_ENERGY_BONUS, SNACK_ENERGY_UNLOCK_LEVEL, ENERGY_REFILL_GEMS, POND_CAPACITY_TIERS, POND_DECOR_CONFIG, POND_THEMES_CONFIG, getPondThemeConfig, FISH_VARIANTS_CONFIG, getFishVariant, rollFishVariant, FISH_BREED_FEE_COINS, FISH_BREED_DURATION_MIN, MAX_DAILY_FISH_BREEDS, MAX_DAILY_FRIEND_BUBBLE_STEALS, MAX_DAILY_FRIEND_INTRUDER_HELPS, DOG_BREEDS, DOG_FEED_COST, DOG_STEAL_PENALTY, PROCESSING_RECIPES, SOIL_TIERS_CONFIG, getEffectiveGrowthTime, normalizeSoilTier, getSoilTierLevel, getNextSoilTier, getSoilTierByLevel, DAILY_CHECKIN_REWARDS, DailyRewardConfig, PET_ITEMS_CONFIG, PET_DECOR_CONFIG, DEFAULT_PET_ROOM_DECOR, PET_MINIGAME_DAILY_LIMIT, COLLECTION_MILESTONES, FEEDS_CONFIG, DEFAULT_FEED_INVENTORY, getRequiredFeedForAnimal, BARN_CAPACITY_TIERS, BARN_BREED_CONFIG, getBarnCapacityForLevel, getBarnZoneForAnimal, getAnimalVariant, getAnimalVariantsForZone, rollAnimalVariant, TOWN_NPC_CUSTOMERS, TownNpcCustomer, LUCKY_WHEEL_PRIZES, ORDER_BATCH_DURATION_MS, MAX_NORMAL_ORDERS, getCurrentVipWindowKey, getNextVipSlotTimestamp, getAnimalMaxHarvests, calculateAnimalSellPrice, ANIMAL_MEAT_PRICE_MAP, getAnimalAdultFeedsRequired, getAnimalMarketPayout, FACTORY_LEVELS_CONFIG, getFactoryLevelConfig, getRecipeStageDurations, getRecipeSteps, FEED_MILL_RECIPES, getFeedMillSlotsForLevel } from '../data/gameConfig';
import {
  getWeekInfo,
  isWeekendTime,
  getActiveWeeklyEvents,
  isWeeklyEventActive,
  getWeeklyHarvestTheme,
  getWeeklyCoopOrder,
  generateTeamCode,
  createSampleTeamMembers,
  getSampleTeamLeaderboard,
  getSampleShowcaseEntries,
  rollRandomMiniEvent,
} from '../data/eventsConfig';
import { HOUSE_FURNITURE_CONFIG, HOUSE_ROOMS_CONFIG, createDefaultHouseDecorState } from '../data/houseDecorConfig';
import { FORAGE_SPOTS } from '../data/openWorldConfig';
import { DEFAULT_AVATAR_CONFIG, normalizeAvatarConfig } from '../data/avatarConfig';
import { DEFAULT_EQUIPPED_OUTFIT, FASHION_CATEGORIES, STARTER_OWNED_OUTFITS, getFashionItem, normalizeEquippedOutfit } from '../data/fashionConfig';
import {
  PET_SPECIES_CONFIG,
  PET_ACCESSORIES_CONFIG,
  PetSpeciesConfig,
  PetItemsState,
  PetSkillStat,
  PetMiniGameDifficulty,
  PetMiniGameRank,
  getPetSpecies,
  getPetFood,
  getPetToy,
  getPetAccessory,
  isFoodFavoriteForPet,
  isToyFavoriteForPet,
  isAccessoryFavoriteForPet,
  createDefaultPetItemsState,
  createDefaultPetProgress,
  getPetExpForNextLevel,
  getPetGrowthStage,
  getPetSkillMultiplier,
} from '../data/petsConfig';
import {
  MAX_PET_CUSTOM_NAME_LEN,
  MAX_ROOM_CUSTOM_NAME_LEN,
  PET_ROOM_CAPACITY,
  PetOutfitSlot,
  PetShopState,
  UNIVERSAL_PET_FOOD_ID,
  createDefaultPetShopState,
  findPetHairstyleById,
  findPetOutfitItemById,
  findSignatureSetById,
  getOrCreatePetCustomization,
  getPetDisplayName,
  getRoomDisplayName,
  getUnlockedPetRoomCount,
  migratePetRoomAssignments,
  normalizePetRoomAssignments,
  sanitizePetCustomNames,
  sanitizePetShopState,
  sanitizeRoomCustomNames,
} from '../data/petShopConfig';
import { createInitialFriendFarms, createFallbackFriendFarmSnapshot, buildFriendFarmSnapshotFromCloud } from '../data/friendFarms';
import {
  createDefaultSampleMailbox,
  createDefaultFarmLogs,
  pushToLocalSharedMailbox,
  readLocalSharedMailbox,
  updateLocalSharedMailStatus,
} from '../data/socialConfig';
import {
  CloudLoadResponse,
  SerializedGameState,
  loadFromGoogleSheets,
  saveToGoogleSheets,
  fetchMailboxFromCloud,
  sendMailToCloud,
  updateMailStatusInCloud,
  isFriendAcceptedMail,
  normalizeMailType,
  normalizeMailStatus,
} from './cloudSync';

const LEGACY_STORAGE_KEY = 'nong_trai_ky_uc_save_v1';
const CLOUD_DEBOUNCE_MS = 9000;
const LOCAL_TICK_PERSIST_MS = 15000;

function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getTodayDateStr(): string {
  return formatLocalDate(new Date());
}

function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatLocalDate(d);
}

export type StealResult =
  | { status: 'stolen'; cropName: string; icon: string }
  | { status: 'caught'; lostCoins: number; dogName: string }
  | null;

export interface GameState {
  profile: UserProfile;
  plots: SoilPlot[];
  animals: FarmAnimal[];
  fishPond: PondFish[];
  pondAlgae: number; // 0..100 algae level; pauses fish growth when >= 60
  pondCapacity: number; // 6 | 8 | 10 | 12
  pondDecor: PondDecorState;
  pondTheme?: PondThemeId;
  ownedPondThemes?: PondThemeId[];
  unlockedFishVariants?: string[];
  dailyFishBreedDate?: string | null;
  dailyFishBreedCount?: number;
  fishBreedJobs?: FishBreedJob[];
  pondTreasureBubbles?: PondTreasureBubble[];
  friendPondBubbleStealDate?: string | null;
  friendPondBubbleStealCount?: number;
  pondIntruder?: PondIntruderState | null;
  friendIntruderHelpDate?: string | null;
  friendIntruderHelpCount?: number;
  fishingStats: FishingStats;
  pondFeedDate?: string | null;
  pondFeedCount?: number;
  guardDog: GuardDogState;
  ownedPets: string[];
  petProgress: Record<string, PetProgressEntry>;
  petTapDate: string | null;
  petTapCount: number;
  activePetId: string;
  mainPetId?: string | null;
  followingPetId?: string | null;
  guardingPetId?: string | null;
  petRoomAssignments?: Record<string, number>;
  petCustomNames?: Record<string, string>;
  roomCustomNames?: Record<number, string>;
  petItems: PetItemsState;
  petHappiness: number; // 0..100
  petFollowsOwner?: boolean;
  petShop?: PetShopState;
  processingJob: ActiveProcessingJob | null;
  factoryLevel: number;
  factoryQueue: ActiveProcessingJob[];
  feedMillQueue?: ActiveProcessingJob[];
  goldenFishBuffUntil?: number | null;
  friendFarms: Record<string, FriendFarmSnapshot>;
  inventory: InventoryItem[];
  feedInventory: Record<string, number>;
  friends: Friend[];
  marketListings: MarketListing[];
  missions: Mission[];
  dailyQuests?: DailyQuestsState;
  achievements: Achievement[];
  lastCheckInDate: string | null;
  checkInStreak: number;
  checkInStreakBest?: number;
  dailyOrders: DailyOrder[];
  orderBatchExpiresAt: number | null;
  normalOrderCooldownUntil?: number | null;
  lastVipOrderWindowKey?: string | null;
  badgeShards?: number;
  lastOrderRefreshDate: string | null;
  lastSpinDate: string | null;
  collectedItems: Record<string, number>;
  claimedCollectionMilestones: number[];
  claimedRewards?: string[];
  exclusiveRewards?: ExclusiveRewardsState;
  friendHelpCount?: number;
  threeStarCraftCount?: number;
  petRoomDecor: PetRoomDecorState;
  houseDecor: HouseDecorState;
  houseLayout: HouseLayoutState;
  petPlayDate: string | null;
  petPlayCounts: Record<string, number>;
  avatarConfig: AvatarConfig;
  avatarCreated: boolean;
  ownedOutfits: string[];
  equippedOutfit: EquippedOutfitState;
  forestForageDate: string | null;
  claimedForageIds: string[];
  mailbox: MailItem[];
  farmLogs: FarmLogEntry[];
  sentFriendRequestIds: string[];
  teamId?: string | null;
  teamName?: string | null;
  teamMembers?: TeamMemberEntry[];
  weekendContribution?: number;
  weekendOrderWeekKey?: string | null;
  weekendOrderProgress?: number;
  eventPoints?: number;
  eventWeekOffset?: number;
  votedShowcaseIds?: string[];
  activeMiniEvent?: ActiveMiniEvent | null;
  nextMiniEventAt?: number | null;
  eventHistory?: EventHistoryEntry[];
  lastSaved: number;
  lastSyncTime?: number;
  friendHelpRewardDate?: string | null;
  friendHelpRewardCount?: number;
  pondTapRewardDate?: string | null;
  pondTapRewardCount?: number;
  friendPondCleanDate?: string | null;
  friendPondCleanCount?: number;
  barnLevels?: Partial<Record<BarnZoneId, number>>;
  unlockedAnimalVariants?: string[];
  claimedVariantZoneRewards?: BarnZoneId[];
  dailyBreedDate?: string | null;
  dailyBreedCount?: Partial<Record<BarnZoneId, number>>;
  breedingJobs?: BreedingJob[];
  barnMesses?: BarnMess[];
  lastBarnMessSpawnAt?: number;
  friendBarnHelpDate?: string | null;
  friendBarnHelpCount?: number;
  giftClaimDate?: string | null;
  giftClaimCount?: number;
  decorations?: FarmDecorationsState;
  weather?: WeatherState;
  surpriseVisitor?: SurpriseVisitorState | null;
}

export const MAX_DAILY_FRIEND_HELPS_REWARDED = 10;
export const MAX_DAILY_POND_TAP_REWARDS = 10;
export const MAX_DAILY_FRIEND_POND_CLEANS = 3;
export const MAX_DAILY_FRIEND_BARN_HELPS = 3;
export const MAX_DAILY_BREEDS_PER_ZONE = 2;
export const MAX_DAILY_GIFT_CLAIMS = 2;
export const MAX_GIFT_COINS = 200;
export const CLOCK_TAMPERED_MSG = 'Vui lòng đồng bộ lại đúng ngày giờ thiết bị để nhận thưởng.';

function getPlotUnlockCost(plotId: number): number {
  // Smooth gold sink: gentle for beginners (#7–#10), escalating clearly for late-game (#11–#20)
  const plotCosts: Record<number, number> = {
    7: 500,
    8: 900,
    9: 1400,
    10: 2000,
    11: 3000,
    12: 4500,
    13: 6500,
    14: 8500,
    15: 11000,
    16: 13500,
    17: 16500,
    18: 19500,
    19: 22500,
    20: 26000,
  };
  return plotCosts[plotId] ?? plotId * 1200;
}

function getPlotRequiredLevel(plotId: number): number {
  // Plots 1–4 start unlocked at Lv.1; each extra plot unlocks +1 level (5 -> Lv.2, ..., 20 -> Lv.17)
  if (plotId <= 4) return 1;
  return plotId - 3;
}

function createPlot(id: number): SoilPlot {
  return {
    id,
    isUnlocked: id <= 4, // First 4 plots unlocked initially at Lv.1
    unlockCost: getPlotUnlockCost(id),
    requiredLevel: getPlotRequiredLevel(id),
    cropId: null,
    plantedAt: null,
    watered: false,
    growthStage: 0,
    careEvent: null,
    growthElapsed: 0,
    tilled: false,
  };
}

const DEFAULT_PLOTS: SoilPlot[] = Array.from({ length: TOTAL_PLOTS }, (_, i) => createPlot(i + 1));

const DEFAULT_ANIMALS: FarmAnimal[] = [
  { id: 'a_1', animalId: 'chicken', name: 'Gà Mái Vàng', fed: true, fedAt: Date.now() - 60000, readyToCollect: true, readyAt: Date.now(), harvestCount: 0, maxHarvests: 6, growthFeedCount: 1, growthStage: 'baby' },
  { id: 'a_2', animalId: 'chicken', name: 'Gà Sơ Mi', fed: false, fedAt: null, readyToCollect: false, readyAt: null, harvestCount: 0, maxHarvests: 6, growthFeedCount: 0, growthStage: 'baby' },
  { id: 'a_3', animalId: 'duck', name: 'Vịt Bầu', fed: true, fedAt: Date.now() - 120000, readyToCollect: true, readyAt: Date.now(), harvestCount: 0, maxHarvests: 6, growthFeedCount: 2, growthStage: 'adult' },
];

const DEFAULT_INVENTORY: InventoryItem[] = [
  { id: 'inv_carrot_seed', type: 'seed', itemId: 'carrot', name: 'Hạt giống Cà rốt', icon: '🥕', quantity: 10 },
  { id: 'inv_potato_seed', type: 'seed', itemId: 'potato', name: 'Hạt giống Khoai tây', icon: '🥔', quantity: 8 },
  { id: 'inv_corn_seed', type: 'seed', itemId: 'corn', name: 'Hạt giống Bắp ngô', icon: '🌽', quantity: 5 },
  { id: 'inv_tomato_seed', type: 'seed', itemId: 'tomato', name: 'Hạt giống Cà chua', icon: '🍅', quantity: 3 },
  { id: 'inv_egg', type: 'product', itemId: 'egg', name: 'Trứng gà', icon: '🥚', quantity: 4 },
];

const LEGACY_BOT_IDS = new Set([
  'f_1',
  'f_2',
  'f_3',
  'f_4',
  '10c8_minhanh',
  '10c8_giabao',
  '10c8_khanhlinh',
  '10c8_ducanh',
  '10c8_ngocha',
  'sample_minh_anh',
  'sample_gia_huy',
]);

function isLegacyBotId(rawId?: string | null): boolean {
  const id = String(rawId ?? '').trim().toLowerCase();
  if (!id) return false;
  return LEGACY_BOT_IDS.has(id) || id.startsWith('sample_');
}

const DEFAULT_FRIENDS: Friend[] = [];

const DEFAULT_MARKET: MarketListing[] = [];

const DEFAULT_PROFILE: UserProfile = {
  uid: 'user_local_01',
  name: 'Nông Dân Tập Sự',
  email: 'nongdan@kyuc.vn',
  avatar: '🤠',
  level: 1,
  xp: 0,
  coins: 1000,
  gems: 50,
  energy: 60,
  maxEnergy: 60,
  isAdmin: true,
  createdAt: Date.now(),
};

export interface CareResult {
  event: CareEventType;
  xp: number;
  label: string;
}

export class GameStore {
  private state: GameState;
  private listeners: ((state: GameState) => void)[] = [];
  private lastTickAt: number = Date.now();
  private lastEventRollAt: number = Date.now();
  private activeUserId: string | null = null;
  private isGuest: boolean = true;
  private blockCloudSyncUntilVerified: boolean = false;
  private cloudSaveTimer: number | null = null;
  private hasPendingCloudSave: boolean = false;
  private lastLocalPersistAt: number = 0;
  private sessionStartWallMs: number = Date.now();
  private sessionStartPerfMs: number = typeof performance !== 'undefined' ? performance.now() : 0;
  private maxSeenTimestamp: number = Date.now();
  private collectionUnlockListeners: Array<(info: { category: string; id: string; name: string; icon: string }) => void> = [];
  private outOfEnergyListeners: Array<() => void> = [];
  private pendingPetRoomMigrationCount: number = 0;

  public onCollectionUnlock(
    listener: (info: { category: string; id: string; name: string; icon: string }) => void
  ): () => void {
    this.collectionUnlockListeners.push(listener);
    return () => {
      this.collectionUnlockListeners = this.collectionUnlockListeners.filter(l => l !== listener);
    };
  }

  public onOutOfEnergy(listener: () => void): () => void {
    this.outOfEnergyListeners.push(listener);
    return () => {
      this.outOfEnergyListeners = this.outOfEnergyListeners.filter(l => l !== listener);
    };
  }

  private notifyOutOfEnergy(): void {
    this.outOfEnergyListeners.forEach(listener => {
      try {
        listener();
      } catch (e) {
        console.error('outOfEnergy listener error:', e);
      }
    });
  }

  constructor() {
    ensureGameDataVersion();
    this.state = this.loadLocalState(LEGACY_STORAGE_KEY);
    this.migratePlots();
    this.migratePondAndFriends();
    this.processOfflineGrowth();
    this.lastTickAt = Date.now();
  }

  private getStorageKey(): string {
    return this.activeUserId ? `farm_save_${this.activeUserId}` : LEGACY_STORAGE_KEY;
  }

  private loadLocalState(key: string): GameState {
    if (typeof window === 'undefined') {
      return this.getDefaultState();
    }
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...this.getDefaultState(),
          ...parsed,
          profile: {
            ...DEFAULT_PROFILE,
            ...(parsed.profile || {}),
          },
        };
      }
    } catch (e) {
      console.error('Error loading save data:', e);
    }
    return this.getDefaultState();
  }

  /**
   * Switches active student account, hydrates from Google Sheets response when found,
   * or starts completely fresh when the Sheet is verified empty (never pushing stale
   * localStorage data back up to overwrite an empty/reset Sheet).
   */
  public setUser(
    userId: string,
    name: string,
    options?: {
      isGuest?: boolean;
      cloudData?: CloudLoadResponse | null;
      cloudChecked?: boolean;
      skipCloudSync?: boolean;
    }
  ) {
    ensureGameDataVersion();
    if (this.cloudSaveTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.cloudSaveTimer);
      this.cloudSaveTimer = null;
    }
    this.hasPendingCloudSave = false;

    const cleanId = userId.trim();
    const cleanName = (name || cleanId).trim();
    const isGuest = Boolean(options?.isGuest);
    const cloud = options?.cloudData;
    const cloudChecked = Boolean(options?.cloudChecked);
    const skipCloudSync = Boolean(options?.skipCloudSync);
    this.activeUserId = cleanId;
    this.isGuest = isGuest;

    const userKey = `farm_save_${cleanId}`;
    const freshDefault = this.getDefaultState();

    if (cloud?.found) {
      // Account exists on Google Sheets: hydrate strictly from Sheet (do NOT merge stale localBackup).
      this.blockCloudSyncUntilVerified = false;
      const cloudGs =
        cloud.gameState && typeof cloud.gameState === 'object'
          ? (cloud.gameState as Partial<SerializedGameState>)
          : null;

      this.state = {
        ...freshDefault,
        ...(cloudGs ?? {}),
        profile: {
          ...DEFAULT_PROFILE,
          ...(cloudGs?.profile ?? {}),
          uid: cleanId,
          name: cleanName || cloud.name || cloudGs?.profile?.name || cleanId,
          level: cloud.level ?? cloudGs?.profile?.level ?? freshDefault.profile.level,
          xp: cloud.xp ?? cloudGs?.profile?.xp ?? freshDefault.profile.xp,
          coins: cloud.gold ?? cloudGs?.profile?.coins ?? freshDefault.profile.coins,
          gems: cloud.gems ?? cloudGs?.profile?.gems ?? freshDefault.profile.gems,
          isAdmin: isGuest ? true : Boolean(cloudGs?.profile?.isAdmin ?? false),
        },
        lastSaved: cloudGs?.lastSaved ?? freshDefault.lastSaved ?? Date.now(),
        lastSyncTime: Math.max(
          (cloudGs as { lastSyncTime?: number } | null)?.lastSyncTime ?? 0,
          cloudGs?.lastSaved ?? 0,
          freshDefault.lastSyncTime ?? 0,
          freshDefault.lastSaved ?? 0
        ),
      };
      this.maxSeenTimestamp = Math.max(
        this.maxSeenTimestamp,
        this.state.lastSyncTime ?? 0,
        this.state.lastSaved ?? 0
      );
    } else if (cloudChecked && !cloud?.found) {
      // Google Sheets explicitly confirmed EMPTY/reset for this user:
      // wipe any local residual key and start completely fresh — NEVER push old local data!
      this.blockCloudSyncUntilVerified = false;
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem(userKey);
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
      }
      this.state = {
        ...freshDefault,
        profile: {
          ...DEFAULT_PROFILE,
          ...freshDefault.profile,
          uid: cleanId,
          name: cleanName || freshDefault.profile.name,
          isAdmin: isGuest ? true : false,
        },
      };
    } else {
      // Either loading placeholder (`enterImmediately`) or offline / Sheet unreachable.
      // Never auto-push local state back to Google Sheets until Sheet state is verified.
      this.blockCloudSyncUntilVerified = !isGuest;
      let localBackup: GameState | null = null;
      if (!skipCloudSync && typeof window !== 'undefined') {
        try {
          const rawUserSave = localStorage.getItem(userKey);
          if (rawUserSave) {
            localBackup = this.loadLocalState(userKey);
          } else if (isGuest && localStorage.getItem(LEGACY_STORAGE_KEY)) {
            localBackup = this.loadLocalState(LEGACY_STORAGE_KEY);
          }
        } catch (e) {
          console.error('Error reading backup save:', e);
        }
      }
      const base = localBackup ?? freshDefault;
      this.state = {
        ...base,
        profile: {
          ...DEFAULT_PROFILE,
          ...base.profile,
          uid: cleanId,
          name: cleanName || base.profile.name,
          isAdmin: isGuest ? true : false,
        },
      };
    }

    this.migratePlots();
    this.migratePondAndFriends();
    this.syncWeather(Date.now());
    this.maybeSpawnSurpriseVisitor(Date.now(), true);
    this.processOfflineGrowth();
    this.lastTickAt = Date.now();
    // Only persist locally when we aren't just showing a temporary loading placeholder
    if (!(skipCloudSync && !cloudChecked && !cloud?.found)) {
      this.save(false);
    } else {
      this.notify();
    }
    // Only auto-sync back up when the account is already confirmed on Google Sheets
    if (!isGuest && cleanId && cloud?.found && !this.blockCloudSyncUntilVerified) {
      this.scheduleCloudSave();
    }
  }

  public getActiveUserId(): string | null {
    return this.activeUserId;
  }

  public isGuestMode(): boolean {
    return this.isGuest;
  }

  private scheduleCloudSave() {
    if (
      typeof window === 'undefined' ||
      this.isGuest ||
      !this.activeUserId ||
      this.blockCloudSyncUntilVerified
    ) {
      return;
    }
    this.hasPendingCloudSave = true;
    if (this.cloudSaveTimer !== null) {
      window.clearTimeout(this.cloudSaveTimer);
    }
    this.cloudSaveTimer = window.setTimeout(() => {
      this.cloudSaveTimer = null;
      void this.flushCloudSave(false);
    }, CLOUD_DEBOUNCE_MS);
  }

  public async flushCloudSave(keepalive = false, force = false): Promise<void> {
    if (
      typeof window === 'undefined' ||
      this.isGuest ||
      !this.activeUserId ||
      this.blockCloudSyncUntilVerified ||
      (!this.hasPendingCloudSave && !force)
    ) {
      return;
    }
    if (this.cloudSaveTimer !== null) {
      window.clearTimeout(this.cloudSaveTimer);
      this.cloudSaveTimer = null;
    }
    this.hasPendingCloudSave = false;

    const payload = {
      userId: this.activeUserId,
      name: this.state.profile.name,
      level: this.state.profile.level,
      xp: this.state.profile.xp,
      gold: this.state.profile.coins,
      gems: this.state.profile.gems,
      gameState: JSON.parse(JSON.stringify(this.state)) as SerializedGameState,
    };

    try {
      const ok = await saveToGoogleSheets(payload, keepalive);
      if (!ok) {
        this.hasPendingCloudSave = true;
      }
    } catch (e) {
      this.hasPendingCloudSave = true;
      console.warn('Cloud save failed (backup retained in localStorage):', e);
    }
  }

  /**
   * Preserves all existing player plots (#1..#12) verbatim and appends #13..#20 locked.
   * Also backfills optional fields (`careEvent`, `growthElapsed`, `requiredLevel`).
   */
  private migratePlots() {
    const existing = Array.isArray(this.state.plots) ? this.state.plots : [];
    const byId = new Map<number, SoilPlot>();
    existing.forEach(p => {
      if (p && typeof p.id === 'number') {
        const plantedAt = p.plantedAt ?? null;
        const initialElapsed =
          typeof p.growthElapsed === 'number'
            ? p.growthElapsed
            : p.cropId && plantedAt && p.watered
            ? Math.max(0, (Date.now() - plantedAt) / 1000)
            : 0;
        const normalizedEvent: CareEventType | null =
          p.careEvent !== undefined
            ? p.careEvent
            : p.cropId && !p.watered && p.growthStage < 3
            ? 'dry'
            : null;
        byId.set(p.id, {
          ...p,
          unlockCost: p.unlockCost ?? getPlotUnlockCost(p.id),
          requiredLevel: p.isUnlocked ? (p.requiredLevel ?? getPlotRequiredLevel(p.id)) : getPlotRequiredLevel(p.id),
          careEvent: normalizedEvent,
          growthElapsed: initialElapsed,
          soilTier: normalizeSoilTier(p.soilTier),
          tilled: p.cropId ? true : Boolean(p.tilled),
        });
      }
    });

    const migrated: SoilPlot[] = [];
    for (let id = 1; id <= TOTAL_PLOTS; id++) {
      const found = byId.get(id);
      if (found) {
        migrated.push(found);
      } else {
        // New expansion plots #13..#20 start locked with escalating cost & level requirement
        migrated.push({
          ...createPlot(id),
          isUnlocked: false,
        });
      }
    }
    this.state.plots = migrated;
  }

  /**
   * Safely backfills fishPond, guardDog, processingJob, and friendFarms for legacy saves without losing player data.
   */
  private migratePondAndFriends() {
    if (!Array.isArray(this.state.fishPond)) {
      this.state.fishPond = [];
    } else {
      const graceUntil = Date.now() + 10 * 60 * 1000;
      this.state.fishPond.forEach(fish => {
        if (typeof fish.fedUntil !== 'number' || !Number.isFinite(fish.fedUntil)) {
          fish.fed = true;
          fish.fedUntil = graceUntil;
        }
      });
    }
    if (typeof this.state.pondAlgae !== 'number' || !Number.isFinite(this.state.pondAlgae)) {
      this.state.pondAlgae = 0;
    } else {
      this.state.pondAlgae = Math.min(100, Math.max(0, this.state.pondAlgae));
    }
    if (typeof this.state.pondCapacity !== 'number' || ![6, 8, 10, 12].includes(this.state.pondCapacity)) {
      this.state.pondCapacity = 6;
    }
    if (!this.state.pondDecor || typeof this.state.pondDecor !== 'object') {
      this.state.pondDecor = { ownedIds: [], activeIds: [] };
    } else {
      if (!Array.isArray(this.state.pondDecor.ownedIds)) this.state.pondDecor.ownedIds = [];
      if (!Array.isArray(this.state.pondDecor.activeIds)) this.state.pondDecor.activeIds = [];
    }
    if (!this.state.fishingStats || typeof this.state.fishingStats !== 'object') {
      this.state.fishingStats = { totalCaught: 0, treasuresFound: 0, rareCaught: 0, fishWeightRecords: {} };
    } else if (!this.state.fishingStats.fishWeightRecords || typeof this.state.fishingStats.fishWeightRecords !== 'object') {
      this.state.fishingStats.fishWeightRecords = {};
    }
    if (typeof this.state.pondTapRewardCount !== 'number' || !Number.isFinite(this.state.pondTapRewardCount)) {
      this.state.pondTapRewardCount = 0;
    }
    if (typeof this.state.friendPondCleanCount !== 'number' || !Number.isFinite(this.state.friendPondCleanCount)) {
      this.state.friendPondCleanCount = 0;
    }
    if (!this.state.pondTheme) this.state.pondTheme = 'classic';
    if (!Array.isArray(this.state.ownedPondThemes) || this.state.ownedPondThemes.length === 0) {
      this.state.ownedPondThemes = ['classic'];
    } else if (!this.state.ownedPondThemes.includes('classic')) {
      this.state.ownedPondThemes.unshift('classic');
    }
    if (!Array.isArray(this.state.unlockedFishVariants)) {
      this.state.unlockedFishVariants = [];
    }
    if (typeof this.state.dailyFishBreedCount !== 'number' || !Number.isFinite(this.state.dailyFishBreedCount)) {
      this.state.dailyFishBreedCount = 0;
    }
    if (!Array.isArray(this.state.fishBreedJobs)) {
      this.state.fishBreedJobs = [];
    }
    if (!Array.isArray(this.state.pondTreasureBubbles)) {
      this.state.pondTreasureBubbles = [];
    }
    if (typeof this.state.friendPondBubbleStealCount !== 'number' || !Number.isFinite(this.state.friendPondBubbleStealCount)) {
      this.state.friendPondBubbleStealCount = 0;
    }
    if (typeof this.state.friendIntruderHelpCount !== 'number' || !Number.isFinite(this.state.friendIntruderHelpCount)) {
      this.state.friendIntruderHelpCount = 0;
    }
    if (!Array.isArray(this.state.unlockedAnimalVariants)) {
      this.state.unlockedAnimalVariants = [];
    }
    if (!Array.isArray(this.state.claimedVariantZoneRewards)) {
      this.state.claimedVariantZoneRewards = [];
    }
    if (!this.state.dailyBreedCount || typeof this.state.dailyBreedCount !== 'object') {
      this.state.dailyBreedCount = {};
    }
    if (!Array.isArray(this.state.breedingJobs)) {
      this.state.breedingJobs = [];
    }
    if (!Array.isArray(this.state.barnMesses)) {
      this.state.barnMesses = [];
    }
    if (typeof this.state.friendBarnHelpCount !== 'number' || !Number.isFinite(this.state.friendBarnHelpCount)) {
      this.state.friendBarnHelpCount = 0;
    }
    if (this.state.feedInventory && typeof this.state.feedInventory.premium_bait !== 'number') {
      this.state.feedInventory.premium_bait = DEFAULT_FEED_INVENTORY.premium_bait ?? 2;
    }
    if (!this.state.guardDog || typeof this.state.guardDog !== 'object') {
      this.state.guardDog = {
        breedId: '',
        name: '',
        foodLevel: 0,
        isGuarding: false,
        lastFedAt: 0,
        guardUntil: null,
        friendliness: 0,
        ownedAccessoryIds: [],
        equippedAccessoryIds: [],
      };
    } else {
      if (!Array.isArray(this.state.guardDog.ownedAccessoryIds)) {
        this.state.guardDog.ownedAccessoryIds = [];
      }
      if (!Array.isArray(this.state.guardDog.equippedAccessoryIds)) {
        this.state.guardDog.equippedAccessoryIds = [];
      }
      if (typeof this.state.guardDog.friendliness !== 'number' || !Number.isFinite(this.state.guardDog.friendliness)) {
        this.state.guardDog.friendliness = 0;
      }
      if (this.state.guardDog.guardUntil === undefined) {
        this.state.guardDog.guardUntil = this.state.guardDog.isGuarding ? Date.now() + 30 * 60 * 1000 : null;
      }
    }
    // Keep ownedPets strictly to actually owned valid species (never auto-grant yellow_dog!)
    const validSpeciesIds = new Set(PET_SPECIES_CONFIG.map(p => p.id));
    const ownedSet = new Set<string>(
      (Array.isArray(this.state.ownedPets) ? this.state.ownedPets : []).filter(
        id => typeof id === 'string' && validSpeciesIds.has(id)
      )
    );
    this.state.ownedPets = Array.from(ownedSet);
    if (this.state.activePetId && ownedSet.has(this.state.activePetId)) {
      // keep existing valid owned activePetId
    } else {
      this.state.activePetId = this.state.ownedPets[0] ?? '';
    }
    if (!this.state.petProgress || typeof this.state.petProgress !== 'object') {
      this.state.petProgress = {};
    }
    for (const pid of this.state.ownedPets) {
      const existing = this.state.petProgress[pid];
      const lvl = existing && typeof existing.petLevel === 'number' && Number.isFinite(existing.petLevel)
        ? Math.max(1, Math.floor(existing.petLevel))
        : 1;
      const exp = existing && typeof existing.petExp === 'number' && Number.isFinite(existing.petExp)
        ? Math.max(0, Math.floor(existing.petExp))
        : 0;
      this.state.petProgress[pid] = {
        petLevel: lvl,
        petExp: exp,
        growthStage: getPetGrowthStage(lvl),
      };
    }
    if (this.state.petTapDate === undefined) {
      this.state.petTapDate = null;
    }
    if (typeof this.state.petTapCount !== 'number' || !Number.isFinite(this.state.petTapCount)) {
      this.state.petTapCount = 0;
    }
    if (!this.state.petItems || typeof this.state.petItems !== 'object') {
      const def = createDefaultPetItemsState();
      this.state.petItems = {
        ...def,
        ownedAccessoryIds: [...(this.state.guardDog.ownedAccessoryIds ?? [])],
        equippedAccessoryIds: [...(this.state.guardDog.equippedAccessoryIds ?? [])],
      };
    } else {
      if (!this.state.petItems.foods || typeof this.state.petItems.foods !== 'object') {
        this.state.petItems.foods = createDefaultPetItemsState().foods;
      }
      if (!this.state.petItems.toys || typeof this.state.petItems.toys !== 'object') {
        this.state.petItems.toys = createDefaultPetItemsState().toys;
      }
      const accOwned = new Set<string>([
        ...(Array.isArray(this.state.petItems.ownedAccessoryIds) ? this.state.petItems.ownedAccessoryIds : []),
        ...(Array.isArray(this.state.guardDog.ownedAccessoryIds) ? this.state.guardDog.ownedAccessoryIds : []),
      ]);
      const accEq = new Set<string>([
        ...(Array.isArray(this.state.petItems.equippedAccessoryIds) ? this.state.petItems.equippedAccessoryIds : []),
        ...(Array.isArray(this.state.guardDog.equippedAccessoryIds) ? this.state.guardDog.equippedAccessoryIds : []),
      ]);
      this.state.petItems.ownedAccessoryIds = Array.from(accOwned);
      this.state.petItems.equippedAccessoryIds = Array.from(accEq).filter(id => accOwned.has(id));
    }
    this.state.guardDog.ownedAccessoryIds = [...this.state.petItems.ownedAccessoryIds];
    this.state.guardDog.equippedAccessoryIds = [...this.state.petItems.equippedAccessoryIds];
    if (typeof this.state.petHappiness !== 'number' || !Number.isFinite(this.state.petHappiness)) {
      this.state.petHappiness = 78;
    }
    if (typeof this.state.petFollowsOwner !== 'boolean') {
      this.state.petFollowsOwner = false;
    }
    // Normalize exclusive followingPetId & guardingPetId (reset invalid/unowned pets safely)
    if (!this.state.followingPetId || !ownedSet.has(this.state.followingPetId)) {
      this.state.followingPetId = null;
      this.state.petFollowsOwner = false;
    }
    if (!this.state.guardingPetId || !ownedSet.has(this.state.guardingPetId)) {
      this.state.guardingPetId = null;
    }
    if (
      this.state.followingPetId &&
      this.state.guardingPetId &&
      this.state.followingPetId === this.state.guardingPetId
    ) {
      this.state.guardingPetId = null;
    }
    this.state.petFollowsOwner = Boolean(this.state.followingPetId && this.state.petFollowsOwner);
    if (!this.state.petFollowsOwner) {
      this.state.followingPetId = null;
    }
    if (this.state.guardingPetId) {
      const gPet = getPetSpecies(this.state.guardingPetId);
      this.state.guardDog.breedId = gPet.id;
      this.state.guardDog.name = gPet.name;
    } else {
      this.state.guardDog.isGuarding = false;
      if (this.state.ownedPets.length === 0) {
        this.state.guardDog.breedId = '';
        this.state.guardDog.name = '';
        this.state.guardDog.guardUntil = null;
      }
    }
    // Sanitize custom names (safe merge for legacy saves)
    this.state.petCustomNames = sanitizePetCustomNames(this.state.petCustomNames);
    this.state.roomCustomNames = sanitizeRoomCustomNames(this.state.roomCustomNames);
    // Migrate & normalize room assignments (strictly 1 pet per room; Room 1 = Main Pet)
    const roomMigration = migratePetRoomAssignments(
      this.state.ownedPets,
      this.state.petRoomAssignments,
      getUnlockedPetRoomCount(this.state.profile?.level ?? 1)
    );
    this.state.petRoomAssignments = roomMigration.assignments;
    if (roomMigration.migrated && roomMigration.movedCount > 0) {
      this.pendingPetRoomMigrationCount = Math.max(
        this.pendingPetRoomMigrationCount,
        roomMigration.movedCount
      );
    }
    this.state.mainPetId = roomMigration.mainPetId;
    if (roomMigration.mainPetId) {
      this.state.activePetId = roomMigration.mainPetId;
    }
    this.state.petShop = sanitizePetShopState(this.state.petShop);
    // Backfill animal lifespan fields (harvestCount / maxHarvests)
    if (!Array.isArray(this.state.animals)) {
      this.state.animals = DEFAULT_ANIMALS.map(a => ({ ...a }));
    } else {
      this.state.animals = this.state.animals.map(a => {
        const maxH = getAnimalMaxHarvests(a.animalId);
        const used = typeof a.harvestCount === 'number' && Number.isFinite(a.harvestCount) ? Math.max(0, Math.floor(a.harvestCount)) : 0;
        const adultReq = getAnimalAdultFeedsRequired(a.animalId);
        const growthFeeds =
          typeof a.growthFeedCount === 'number' && Number.isFinite(a.growthFeedCount)
            ? Math.max(used, Math.floor(a.growthFeedCount))
            : used;
        const growthStage: 'baby' | 'adult' =
          a.growthStage === 'adult' || growthFeeds >= adultReq ? 'adult' : 'baby';
        return {
          ...a,
          maxHarvests: typeof a.maxHarvests === 'number' && a.maxHarvests > 0 ? a.maxHarvests : maxH,
          harvestCount: Math.min(maxH, used),
          growthFeedCount: growthFeeds,
          growthStage,
        };
      });
    }
    // Backfill Factory level (1..5) and multi-slot queue (migrating legacy processingJob)
    if (typeof this.state.factoryLevel !== 'number' || !Number.isFinite(this.state.factoryLevel)) {
      this.state.factoryLevel = 1;
    } else {
      this.state.factoryLevel = Math.min(5, Math.max(1, Math.floor(this.state.factoryLevel)));
    }
    if (!Array.isArray(this.state.factoryQueue)) {
      if (this.state.processingJob) {
        const legacy = this.state.processingJob;
        const finishAt = legacy.finishAt ?? legacy.readyAt;
        const isReady = Boolean(legacy.readyToCollect || legacy.status === 'done' || Date.now() >= finishAt);
        this.state.factoryQueue = [
          {
            ...legacy,
            slotIndex: 0,
            finishAt,
            readyAt: finishAt,
            durationMs: Math.max(1000, legacy.durationMs ?? finishAt - legacy.startedAt),
            status: isReady ? 'done' : 'producing',
            quality: legacy.quality ?? (legacy.isPremiumQuality || legacy.cookPerfect ? 'premium' : 'normal'),
            currentStep: legacy.currentStep ?? (isReady ? 'pack_ready' : 'cook_wait'),
            stepEndTime: isReady ? null : finishAt,
            readyToCollect: isReady,
          },
        ];
      } else {
        this.state.factoryQueue = [];
      }
    } else {
      const now = Date.now();
      this.state.factoryQueue = this.state.factoryQueue.map((j, idx) => {
        const finishAt = j.finishAt ?? j.readyAt;
        const isReady = Boolean(
          j.readyToCollect ||
          j.status === 'done' ||
          j.currentStep === 'pack_ready' ||
          now >= finishAt
        );
        const recipe = PROCESSING_RECIPES.find(r => r.id === j.recipeId);
        const totalSteps = recipe ? getRecipeSteps(recipe).length : 3;
        const quality: 'normal' | 'premium' =
          j.quality ?? (j.isPremiumQuality || j.cookPerfect ? 'premium' : 'normal');
        const legacyIdx =
          typeof j.activeStepIndex === 'number'
            ? j.activeStepIndex
            : isReady
            ? totalSteps
            : 0;
        return {
          ...j,
          slotIndex: typeof j.slotIndex === 'number' ? j.slotIndex : idx,
          finishAt,
          readyAt: finishAt,
          durationMs: Math.max(1000, j.durationMs ?? finishAt - j.startedAt),
          status: isReady ? 'done' : 'producing',
          quality,
          currentStep: isReady ? 'pack_ready' : j.currentStep ?? 'prep_game',
          stepEndTime: isReady ? null : finishAt,
          readyToCollect: isReady,
          activeStepIndex: legacyIdx,
          stepScores: Array.isArray(j.stepScores) ? j.stepScores : [],
          isWaitingStep: false,
          isPremiumQuality: quality === 'premium',
        };
      });
    }
    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    if (!Array.isArray(this.state.feedMillQueue)) {
      this.state.feedMillQueue = [];
    } else {
      const now = Date.now();
      this.state.feedMillQueue = this.state.feedMillQueue.map((j, idx) => {
        const finishAt = j.finishAt ?? j.readyAt;
        const isReady = Boolean(j.readyToCollect || j.status === 'done' || now >= finishAt);
        return {
          ...j,
          slotIndex: typeof j.slotIndex === 'number' ? j.slotIndex : idx,
          finishAt,
          readyAt: finishAt,
          durationMs: Math.max(1000, j.durationMs ?? finishAt - j.startedAt),
          status: isReady ? 'done' : 'producing',
          readyToCollect: isReady,
          stepEndTime: isReady ? null : finishAt,
        };
      });
    }
    if (typeof this.state.goldenFishBuffUntil !== 'number') {
      this.state.goldenFishBuffUntil = null;
    }
    if (!this.state.friendFarms || typeof this.state.friendFarms !== 'object') {
      this.state.friendFarms = {};
    } else {
      Object.keys(this.state.friendFarms).forEach(uid => {
        if (isLegacyBotId(uid)) {
          delete this.state.friendFarms[uid];
        }
      });
    }

    // Backfill check-in fields for legacy saves
    if (this.state.lastCheckInDate === undefined) {
      this.state.lastCheckInDate = null;
    }
    if (typeof this.state.checkInStreak !== 'number' || !Number.isFinite(this.state.checkInStreak)) {
      this.state.checkInStreak = 0;
    }

    // Backfill Order Board & Lucky Wheel fields for legacy saves
    if (this.state.lastOrderRefreshDate === undefined) {
      this.state.lastOrderRefreshDate = null;
    }
    if (this.state.lastSpinDate === undefined) {
      this.state.lastSpinDate = null;
    }
    const nowMs = Date.now();
    const lv = Math.max(1, this.state.profile?.level ?? 1);
    const hasLockedOrderItem =
      Array.isArray(this.state.dailyOrders) &&
      this.state.dailyOrders.some(
        order =>
          !order.items ||
          order.items.length === 0 ||
          order.items.some(req => !this.isOrderItemUnlockedForLevel(req, lv))
      );
    if (!Array.isArray(this.state.dailyOrders) || this.state.dailyOrders.length === 0 || hasLockedOrderItem) {
      this.state.dailyOrders = this.buildOrderBatch(lv, nowMs);
      this.state.normalOrderCooldownUntil = null;
      this.state.lastVipOrderWindowKey = getCurrentVipWindowKey(nowMs);
      this.state.orderBatchExpiresAt = getNextVipSlotTimestamp(nowMs);
    } else {
      this.rebalanceOrderRewardsInPlace(lv);
      this.syncOrdersSchedule(nowMs);
    }

    this.syncDailyQuests(getTodayDateStr());

    // Backfill new achievements (a4..a7 + long-term exclusive milestones) without losing existing player progress
    if (!Array.isArray(this.state.achievements)) {
      this.state.achievements = INITIAL_ACHIEVEMENTS.map(a => ({ ...a }));
    } else {
      const existingIds = new Set(this.state.achievements.map(a => a.id));
      INITIAL_ACHIEVEMENTS.forEach(def => {
        if (!existingIds.has(def.id)) {
          this.state.achievements.push({ ...def });
        } else {
          // Keep exclusive metadata up to date on legacy saves
          const cur = this.state.achievements.find(a => a.id === def.id);
          if (cur && def.category === 'exclusive') {
            cur.category = def.category;
            cur.exclusiveLabel = def.exclusiveLabel;
            cur.exclusiveBadgeType = def.exclusiveBadgeType;
            cur.rewardSummary = def.rewardSummary;
            cur.rewardPetId = def.rewardPetId;
            cur.rewardFishId = def.rewardFishId;
            cur.rewardItemKey = def.rewardItemKey;
          }
        }
      });
    }

    if (!Array.isArray(this.state.claimedRewards)) this.state.claimedRewards = [];
    if (!this.state.exclusiveRewards || typeof this.state.exclusiveRewards !== 'object') {
      this.state.exclusiveRewards = {};
    }
    if (typeof this.state.friendHelpCount !== 'number') this.state.friendHelpCount = 0;
    if (typeof this.state.threeStarCraftCount !== 'number') this.state.threeStarCraftCount = 0;
    if (typeof this.state.badgeShards !== 'number') this.state.badgeShards = 0;
    if (typeof this.state.checkInStreakBest !== 'number') {
      this.state.checkInStreakBest = this.state.checkInStreak ?? 0;
    }

    if (this.state.profile.level >= POND_UNLOCK_LEVEL) {
      this.syncPondAchievement();
    }
    this.syncLongTermAchievements();
    this.syncPlayerEnergy(Date.now());

    // Backfill collection book fields for legacy saves & sync currently owned items
    if (!this.state.collectedItems || typeof this.state.collectedItems !== 'object') {
      this.state.collectedItems = {};
    }
    if (!Array.isArray(this.state.claimedCollectionMilestones)) {
      this.state.claimedCollectionMilestones = [];
    }
    // Backfill feedInventory for legacy saves
    if (!this.state.feedInventory || typeof this.state.feedInventory !== 'object') {
      this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    } else {
      Object.keys(DEFAULT_FEED_INVENTORY).forEach(k => {
        if (typeof this.state.feedInventory[k] !== 'number' || !Number.isFinite(this.state.feedInventory[k])) {
          this.state.feedInventory[k] = DEFAULT_FEED_INVENTORY[k];
        }
      });
    }

    // Backfill petRoomDecor for legacy saves (always owns default pink cushion)
    if (!this.state.petRoomDecor || typeof this.state.petRoomDecor !== 'object') {
      this.state.petRoomDecor = {
        ownedIds: [...DEFAULT_PET_ROOM_DECOR.ownedIds],
        equippedBySlot: { ...DEFAULT_PET_ROOM_DECOR.equippedBySlot },
      };
    } else {
      const ownedSet = new Set(Array.isArray(this.state.petRoomDecor.ownedIds) ? this.state.petRoomDecor.ownedIds : []);
      ownedSet.add('dec_pink_cushion');
      this.state.petRoomDecor.ownedIds = Array.from(ownedSet);
      if (!this.state.petRoomDecor.equippedBySlot || typeof this.state.petRoomDecor.equippedBySlot !== 'object') {
        this.state.petRoomDecor.equippedBySlot = { bed: 'dec_pink_cushion' };
      } else if (!this.state.petRoomDecor.equippedBySlot.bed) {
        this.state.petRoomDecor.equippedBySlot.bed = 'dec_pink_cushion';
      }
    }

    // Backfill multi-room houseDecor for legacy saves
    const defaultHouse = createDefaultHouseDecorState();
    if (!this.state.houseDecor || typeof this.state.houseDecor !== 'object') {
      this.state.houseDecor = defaultHouse;
    } else {
      const owned =
        this.state.houseDecor.ownedItems && typeof this.state.houseDecor.ownedItems === 'object'
          ? { ...defaultHouse.ownedItems, ...this.state.houseDecor.ownedItems }
          : { ...defaultHouse.ownedItems };
      const rooms = { ...defaultHouse.rooms };
      (Object.keys(defaultHouse.rooms) as HouseRoomId[]).forEach(roomId => {
        const savedRoom = this.state.houseDecor.rooms?.[roomId];
        if (savedRoom && typeof savedRoom === 'object') {
          rooms[roomId] = {
            wallColor: savedRoom.wallColor || defaultHouse.rooms[roomId].wallColor,
            wallPattern: savedRoom.wallPattern || defaultHouse.rooms[roomId].wallPattern,
            floorId: savedRoom.floorId || defaultHouse.rooms[roomId].floorId,
            placedItems:
              savedRoom.placedItems && typeof savedRoom.placedItems === 'object'
                ? { ...savedRoom.placedItems }
                : { ...defaultHouse.rooms[roomId].placedItems },
          };
        }
      });
      this.state.houseDecor = { ownedItems: owned, rooms };
    }

    // Backfill houseLayout for legacy saves
    if (!this.state.houseLayout || typeof this.state.houseLayout !== 'object') {
      this.state.houseLayout = {};
    }

    // Backfill pet mini-game daily limits
    if (this.state.petPlayDate === undefined) {
      this.state.petPlayDate = null;
    }
    if (!this.state.petPlayCounts || typeof this.state.petPlayCounts !== 'object') {
      this.state.petPlayCounts = {};
    }

    // Backfill Pokémon-style avatar customization for legacy saves
    this.state.avatarConfig = normalizeAvatarConfig(this.state.avatarConfig);
    if (typeof this.state.avatarCreated !== 'boolean') {
      this.state.avatarCreated = false;
    }

    // Backfill fashion wardrobe ownership & equipped outfit
    const rawOwned = Array.isArray(this.state.ownedOutfits) ? this.state.ownedOutfits : [];
    const mergedOwned = Array.from(
      new Set([
        ...STARTER_OWNED_OUTFITS,
        ...rawOwned.filter(id => typeof id === 'string' && Boolean(getFashionItem(id))),
      ])
    );
    this.state.ownedOutfits = mergedOwned;
    this.state.equippedOutfit = normalizeEquippedOutfit(this.state.equippedOutfit);

    // Backfill daily forest foraging fields
    if (this.state.forestForageDate === undefined) {
      this.state.forestForageDate = null;
    }
    if (!Array.isArray(this.state.claimedForageIds)) {
      this.state.claimedForageIds = [];
    }

    // Ensure every friend has userId and strip legacy bot accounts from old saves
    if (!Array.isArray(this.state.friends)) {
      this.state.friends = [];
    } else {
      this.state.friends = this.state.friends
        .filter(f => !isLegacyBotId(f.userId || f.uid))
        .map(f => ({
          ...f,
          userId: f.userId || f.uid,
        }));
    }

    // Strip legacy bot market listings from old saves
    if (Array.isArray(this.state.marketListings)) {
      this.state.marketListings = this.state.marketListings.filter(
        m => !isLegacyBotId(m.sellerUid)
      );
    } else {
      this.state.marketListings = [];
    }

    // Backfill Mailbox, Farm Logs, and sent friend request tracking
    const myId = this.activeUserId || this.state.profile?.uid || 'guest_local';
    if (!Array.isArray(this.state.mailbox) || this.state.mailbox.length === 0) {
      this.state.mailbox = createDefaultSampleMailbox(myId);
    } else {
      this.state.mailbox = this.state.mailbox.filter(m => !isLegacyBotId(m.fromId));
      if (this.state.mailbox.length === 0) {
        this.state.mailbox = createDefaultSampleMailbox(myId);
      }
    }
    const localIncoming = readLocalSharedMailbox(myId);
    if (localIncoming.length > 0) {
      const byId = new Map(this.state.mailbox.map(m => [m.id, m]));
      localIncoming.forEach(m => {
        if (!byId.has(m.id) && !isLegacyBotId(m.fromId)) byId.set(m.id, m);
      });
      this.state.mailbox = Array.from(byId.values())
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 60);
    }
    if (!Array.isArray(this.state.farmLogs) || this.state.farmLogs.length === 0) {
      this.state.farmLogs = createDefaultFarmLogs();
    } else {
      this.state.farmLogs = this.state.farmLogs.filter(
        l => !l.text.includes('Bà Xã Nông Trại') && !l.text.includes('Út Miền Tây') && !l.text.includes('Lão Nông Tri Điền') && !l.text.includes('Cô Ba Sài Gòn')
      );
    }
    if (!Array.isArray(this.state.sentFriendRequestIds)) {
      this.state.sentFriendRequestIds = [];
    }
    this.state.mailbox = this.state.mailbox.map(m => ({
      ...m,
      type: normalizeMailType(m.type),
      status: normalizeMailStatus(m.status),
    }));
    this.processFriendAcceptedMails();

    // Backfill Weekend Festival & Random Events fields
    if (this.state.teamId === undefined) this.state.teamId = null;
    if (this.state.teamName === undefined) this.state.teamName = null;
    if (!Array.isArray(this.state.teamMembers)) {
      this.state.teamMembers = [];
    } else {
      this.state.teamMembers = this.state.teamMembers.filter(m => !isLegacyBotId(m.uid));
    }
    if (typeof this.state.weekendContribution !== 'number') this.state.weekendContribution = 0;
    if (typeof this.state.weekendOrderProgress !== 'number') this.state.weekendOrderProgress = 0;
    if (typeof this.state.eventPoints !== 'number') this.state.eventPoints = 0;
    if (typeof this.state.eventWeekOffset !== 'number') this.state.eventWeekOffset = 0;
    if (!Array.isArray(this.state.votedShowcaseIds)) this.state.votedShowcaseIds = [];
    if (!Array.isArray(this.state.eventHistory)) this.state.eventHistory = [];
    const curWeekKey = getWeekInfo(Date.now(), this.state.eventWeekOffset ?? 0).weekKey;
    if (this.state.weekendOrderWeekKey !== curWeekKey) {
      this.state.weekendOrderWeekKey = curWeekKey;
      this.state.weekendOrderProgress = 0;
      this.state.votedShowcaseIds = [];
    }
    // Temporarily disable surprise mini-events (e.g., butterfly_rainbow) to keep the farm map clean
    if (this.state.activeMiniEvent?.type === 'butterfly_rainbow' || (this.state.activeMiniEvent && Date.now() >= this.state.activeMiniEvent.endsAt)) {
      this.state.activeMiniEvent = null;
    }
    this.state.nextMiniEventAt = null;

    // Backfill cosmetic farm decorations & living world fields
    this.state.decorations = {
      ...DEFAULT_FARM_DECORATIONS,
      ...(this.state.decorations ?? {}),
    };
    if (!this.state.weather || typeof this.state.weather.expiresAt !== 'number') {
      this.syncWeather(Date.now());
    }
    if (this.state.surpriseVisitor && Date.now() >= this.state.surpriseVisitor.expiresAt) {
      this.state.surpriseVisitor = null;
    }

    this.syncOwnedToCollection();
  }

  private buildOrderBatch(playerLevel: number, now = Date.now(), _expiresAt?: number): DailyOrder[] {
    const lv = Math.max(1, playerLevel);
    const vipExpiresAt = getNextVipSlotTimestamp(now);
    const vipCount = Math.random() < 0.55 ? 2 : 1;
    const vipOrders: DailyOrder[] = [];
    for (let i = 0; i < vipCount; i++) {
      vipOrders.push(this.generateDailyOrder(lv, 10 + i, true, vipExpiresAt, true));
    }
    const normalOrders: DailyOrder[] = [
      this.generateDailyOrder(lv, 0, true, undefined, false),
      this.generateDailyOrder(lv, 1, false, undefined, false),
      this.generateDailyOrder(lv, 2, false, undefined, false),
    ];
    return [...vipOrders, ...normalOrders];
  }

  private syncOrdersSchedule(now = Date.now()): boolean {
    let changed = false;
    const lv = Math.max(1, this.state.profile.level);
    const orders = Array.isArray(this.state.dailyOrders) ? [...this.state.dailyOrders] : [];

    // 1. Refresh VIP Gold orders at 07:00 and 19:00 local time
    const curVipKey = getCurrentVipWindowKey(now);
    const nextVipAt = getNextVipSlotTimestamp(now);
    if (this.state.lastVipOrderWindowKey !== curVipKey) {
      const normals = orders.filter(o => !o.isVip);
      const vipCount = Math.random() < 0.55 ? 2 : 1;
      const freshVips: DailyOrder[] = [];
      for (let i = 0; i < vipCount; i++) {
        freshVips.push(this.generateDailyOrder(lv, 10 + i, true, nextVipAt, true));
      }
      this.state.dailyOrders = [...freshVips, ...normals];
      this.state.lastVipOrderWindowKey = curVipKey;
      this.state.orderBatchExpiresAt = nextVipAt;
      changed = true;
    }

    // 2. Normal orders regenerate 1 order every 2 hours up to MAX_NORMAL_ORDERS (3)
    const normalOrders = (this.state.dailyOrders ?? []).filter(o => !o.isVip);
    const vipOrders = (this.state.dailyOrders ?? []).filter(o => o.isVip);
    if (normalOrders.length < MAX_NORMAL_ORDERS) {
      if (!this.state.normalOrderCooldownUntil) {
        this.state.normalOrderCooldownUntil = now + ORDER_BATCH_DURATION_MS;
        changed = true;
      } else if (now >= this.state.normalOrderCooldownUntil) {
        const added = this.generateDailyOrder(lv, normalOrders.length, Math.random() < 0.45, undefined, false);
        const updatedNormals = [...normalOrders, added];
        this.state.dailyOrders = [...vipOrders, ...updatedNormals];
        this.state.normalOrderCooldownUntil =
          updatedNormals.length < MAX_NORMAL_ORDERS ? now + ORDER_BATCH_DURATION_MS : null;
        changed = true;
      }
    } else if (this.state.normalOrderCooldownUntil) {
      this.state.normalOrderCooldownUntil = null;
      changed = true;
    }

    return changed;
  }

  private isOrderItemUnlockedForLevel(req: OrderItemRequirement, playerLevel: number): boolean {
    const lv = Math.max(1, playerLevel);
    const BARN_UNLOCK_LEVEL = 10;
    const MILL_UNLOCK_LEVEL = 30;

    if (req.itemType === 'crop') {
      const crop = CROPS_CONFIG.find(c => c.id === req.itemId);
      if (!crop) return false;
      if (crop.requiredLevel > lv) return false;
      if (lv < BARN_UNLOCK_LEVEL && crop.rarity === 'special') return false;
      return true;
    }

    const recipe = PROCESSING_RECIPES.find(r => r.id === req.itemId);
    if (recipe) {
      return lv >= MILL_UNLOCK_LEVEL && recipe.requiredLevel <= lv;
    }

    const fish = FISH_CONFIG.find(f => f.id === req.itemId);
    if (fish) {
      return (
        lv >= POND_UNLOCK_LEVEL &&
        !fish.exclusiveBadge &&
        fish.buyPrice > 0 &&
        fish.requiredLevel <= lv
      );
    }

    const animal = ANIMALS_CONFIG.find(
      a => a.produceName === req.itemId || a.produceName === req.name
    );
    if (animal) {
      // Strictly exclude breed-only rare/legendary animals (buyPrice: 0) such as Bông ngọc ánh trăng, Thịt hảo hạng, Phô mai tuyết
      return lv >= BARN_UNLOCK_LEVEL && animal.buyPrice > 0 && animal.requiredLevel <= lv;
    }

    return false;
  }

  private rebalanceOrderRewardsInPlace(playerLevel: number): boolean {
    if (!Array.isArray(this.state.dailyOrders)) return false;
    let changed = false;
    const lv = Math.max(1, playerLevel);

    this.state.dailyOrders = this.state.dailyOrders.map(order => {
      const baseGold = order.items.reduce((s, r) => s + r.unitSellPrice * r.quantity, 0);
      const baseXp = order.items.reduce((s, r) => s + r.unitXp * r.quantity, 0);
      const isVip = Boolean(order.isVip);
      const currentGems = order.rewardGems ?? 0;

      const expectedCoins = isVip
        ? Math.max(30, Math.round(baseGold * 2.0))
        : Math.max(15, Math.round(baseGold * (order.isFactoryOrder ? 1.35 : 1.3)));
      const expectedXp = isVip
        ? Math.max(20, Math.round(baseXp * 2.0))
        : Math.max(10, Math.round(baseXp * 1.3));

      const needsFix = isVip
        ? order.rewardCoins !== expectedCoins ||
          order.rewardXp !== expectedXp ||
          currentGems < 2 ||
          currentGems > 3 ||
          (order.rewardShards ?? 0) !== 1
        : order.rewardCoins > Math.round(baseGold * 1.4) ||
          order.rewardCoins < Math.round(baseGold * 1.2) ||
          order.rewardXp > Math.round(baseXp * 1.4) ||
          order.rewardXp < Math.round(baseXp * 1.2) ||
          currentGems > 1 ||
          (lv < 10 && currentGems > 1);

      if (!needsFix) return order;
      changed = true;
      return {
        ...order,
        rewardCoins: expectedCoins,
        rewardXp: expectedXp,
        rewardGems: isVip
          ? Math.min(3, Math.max(2, currentGems || 2))
          : Math.min(1, Math.max(0, currentGems)),
        rewardShards: isVip ? 1 : 0,
      };
    });

    return changed;
  }

  /**
   * Public validator called whenever the player opens the Order Board.
   * Cancels and regenerates any order containing locked/rare/unreleased items
   * and corrects legacy inverted reward values immediately.
   */
  public ensureValidDailyOrders(): number {
    const now = Date.now();
    const lv = Math.max(1, this.state.profile?.level ?? 1);
    const current = Array.isArray(this.state.dailyOrders) ? this.state.dailyOrders : [];

    if (current.length === 0) {
      this.state.dailyOrders = this.buildOrderBatch(lv, now);
      this.state.normalOrderCooldownUntil = null;
      this.state.lastVipOrderWindowKey = getCurrentVipWindowKey(now);
      this.state.orderBatchExpiresAt = getNextVipSlotTimestamp(now);
      this.save();
      return this.state.dailyOrders.length;
    }

    let replacedCount = 0;
    const nextOrders = current.map((order, idx) => {
      const hasInvalid =
        !Array.isArray(order.items) ||
        order.items.length === 0 ||
        order.items.some(req => !this.isOrderItemUnlockedForLevel(req, lv));
      if (!hasInvalid) return order;
      replacedCount += 1;
      const isVip = Boolean(order.isVip);
      return this.generateDailyOrder(
        lv,
        isVip ? 10 + idx : idx,
        !isVip && idx === 0 && lv >= 30,
        isVip ? order.expiresAt ?? getNextVipSlotTimestamp(now) : undefined,
        isVip
      );
    });

    if (replacedCount > 0) {
      this.state.dailyOrders = nextOrders;
    }
    const rewardsFixed = this.rebalanceOrderRewardsInPlace(lv);
    const scheduleChanged = this.syncOrdersSchedule(now);
    if (replacedCount > 0 || rewardsFixed || scheduleChanged) {
      this.save();
    }
    return replacedCount;
  }

  private generateDailyOrder(
    playerLevel: number,
    indexHint = 0,
    forceFactory = false,
    expiresAt?: number,
    isVip = false
  ): DailyOrder {
    const lv = Math.max(1, playerLevel);
    const BARN_UNLOCK_LEVEL = 10;
    const MILL_UNLOCK_LEVEL = 30;

    // 1. Strict level & building zone filtering (NEVER fall back to locked animals/fish/recipes!)
    const unlockedCrops = CROPS_CONFIG.filter(
      c => c.requiredLevel <= lv && (lv >= BARN_UNLOCK_LEVEL || c.rarity !== 'special')
    );
    const cropPool =
      unlockedCrops.length > 0
        ? unlockedCrops
        : CROPS_CONFIG.filter(c => c.requiredLevel <= 1);
    const highCropPool = [...cropPool]
      .sort((a, b) => b.requiredLevel - a.requiredLevel)
      .slice(0, Math.max(2, Math.ceil(cropPool.length / 2)));

    // Lv.10+: shop-buyable barn animal produce only (exclude buyPrice: 0 breed-only legendaries)
    const animalPool =
      lv >= BARN_UNLOCK_LEVEL
        ? ANIMALS_CONFIG.filter(a => a.buyPrice > 0 && a.requiredLevel <= lv)
        : [];

    // Lv.20+: unlocked pond/beach fish only
    const unlockedFish =
      lv >= POND_UNLOCK_LEVEL
        ? FISH_CONFIG.filter(f => !f.exclusiveBadge && f.buyPrice > 0 && f.requiredLevel <= lv)
        : [];

    // Lv.30+: unlocked factory processing recipes only
    const recipePool =
      lv >= MILL_UNLOCK_LEVEL
        ? PROCESSING_RECIPES.filter(r => r.requiredLevel <= lv)
        : [];

    const reqs: OrderItemRequirement[] = [];
    const canUseFactory = recipePool.length > 0;
    const isFactoryOrder = canUseFactory && (isVip ? Math.random() < 0.7 : forceFactory || Math.random() < 0.35);

    const pushCropReq = (pool: typeof cropPool, excludeId?: string, minQty = 2, maxQty = 3) => {
      const candidates = excludeId ? pool.filter(c => c.id !== excludeId) : pool;
      const source = candidates.length > 0 ? candidates : pool;
      if (source.length === 0) return null;
      const pick = source[Math.floor(Math.random() * source.length)];
      const qty = minQty + Math.floor(Math.random() * (maxQty - minQty + 1));
      reqs.push({
        itemType: 'crop',
        itemId: pick.id,
        name: pick.name,
        icon: pick.icon,
        quantity: qty,
        unitSellPrice: pick.sellPrice,
        unitXp: pick.xpReward,
      });
      return pick.id;
    };

    if (isFactoryOrder) {
      const highRecipes = [...recipePool]
        .sort((a, b) => b.requiredLevel - a.requiredLevel)
        .slice(0, Math.max(2, Math.ceil(recipePool.length / 2)));
      const pickPool = isVip ? highRecipes : recipePool;
      const recipe = pickPool[Math.floor(Math.random() * pickPool.length)];
      reqs.push({
        itemType: 'product',
        itemId: recipe.id,
        name: recipe.name,
        icon: recipe.icon,
        quantity: isVip && Math.random() < 0.4 ? 2 : 1,
        unitSellPrice: recipe.sellPrice,
        unitXp: recipe.xpReward,
      });

      const rollPair = Math.random();
      if (unlockedFish.length > 0 && rollPair < 0.3) {
        const pickFish = unlockedFish[Math.floor(Math.random() * unlockedFish.length)];
        reqs.push({
          itemType: 'product',
          itemId: pickFish.id,
          name: pickFish.name,
          icon: pickFish.icon,
          quantity: 1,
          unitSellPrice: pickFish.sellPrice,
          unitXp: pickFish.xpReward,
        });
      } else if (animalPool.length > 0 && rollPair < 0.65) {
        const pickAnimal = animalPool[Math.floor(Math.random() * animalPool.length)];
        reqs.push({
          itemType: 'product',
          itemId: pickAnimal.produceName,
          name: pickAnimal.produceName,
          icon: pickAnimal.produceIcon,
          quantity: 1 + Math.floor(Math.random() * 2),
          unitSellPrice: pickAnimal.produceSellPrice,
          unitXp: pickAnimal.xpReward,
        });
      } else {
        pushCropReq(isVip ? highCropPool : cropPool, undefined, isVip ? 3 : 2, isVip ? 4 : 3);
      }
    } else {
      const firstCropId = pushCropReq(
        isVip ? highCropPool : cropPool,
        undefined,
        isVip ? 3 : 2,
        isVip ? 5 : 4
      ) ?? undefined;

      const rollSecond = Math.random();
      if (unlockedFish.length > 0 && rollSecond < 0.28) {
        const pickFish = unlockedFish[Math.floor(Math.random() * unlockedFish.length)];
        reqs.push({
          itemType: 'product',
          itemId: pickFish.id,
          name: pickFish.name,
          icon: pickFish.icon,
          quantity: isVip ? 2 : 1,
          unitSellPrice: pickFish.sellPrice,
          unitXp: pickFish.xpReward,
        });
      } else if (animalPool.length > 0 && rollSecond < 0.7) {
        const pickAnimal = animalPool[Math.floor(Math.random() * animalPool.length)];
        const prodQty = isVip ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2);
        reqs.push({
          itemType: 'product',
          itemId: pickAnimal.produceName,
          name: pickAnimal.produceName,
          icon: pickAnimal.produceIcon,
          quantity: prodQty,
          unitSellPrice: pickAnimal.produceSellPrice,
          unitXp: pickAnimal.xpReward,
        });
      } else if (cropPool.length > 1) {
        pushCropReq(isVip ? highCropPool : cropPool, firstCropId, isVip ? 3 : 2, isVip ? 4 : 3);
      }
    }

    // 2. Balanced reward formula: Normal = 1.25–1.35x gold, 1.3x XP, 25% +1 gem.
    //    VIP (07:00 & 19:00) ALWAYS pays higher: 2.0x gold, 2.0x XP, +2..3 gems, +1 Badge Shard.
    const baseGold = reqs.reduce((sum, r) => sum + r.unitSellPrice * r.quantity, 0);
    const baseXp = reqs.reduce((sum, r) => sum + r.unitXp * r.quantity, 0);
    const normalGoldMult = isFactoryOrder ? 1.35 : 1.25 + Math.random() * 0.1;
    const rewardCoins = isVip
      ? Math.max(30, Math.round(baseGold * 2.0))
      : Math.max(15, Math.round(baseGold * normalGoldMult));
    const rewardXp = isVip
      ? Math.max(20, Math.round(baseXp * 2.0))
      : Math.max(10, Math.round(baseXp * 1.3));
    const rewardGems = isVip
      ? Math.random() < 0.5 ? 3 : 2
      : Math.random() < 0.25 ? 1 : 0;
    const rewardShards = isVip ? 1 : 0;

    const npc = this.pickTownNpcForOrder(reqs, isVip, indexHint);
    const dialogue = npc.dialogues[Math.floor(Math.random() * npc.dialogues.length)] || '';
    return {
      id: `${isVip ? 'vip' : 'order'}_${Date.now()}_${indexHint}_${Math.floor(Math.random() * 10000)}`,
      customerName: isVip ? `👑 ${npc.name}` : npc.name,
      customerEmoji: npc.emoji,
      customerRole: npc.role,
      customerDialogue: dialogue,
      isNpc: true,
      items: reqs,
      rewardCoins,
      rewardXp,
      rewardGems,
      rewardShards,
      expiresAt: isVip ? expiresAt ?? getNextVipSlotTimestamp(Date.now()) : undefined,
      isFactoryOrder,
      isVip,
      slotKind: isVip ? 'vip' : 'normal',
      createdAt: Date.now(),
    };
  }

  private pickTownNpcForOrder(
    reqs: OrderItemRequirement[],
    isVip: boolean,
    indexHint: number
  ): TownNpcCustomer {
    if (isVip) {
      return TOWN_NPC_CUSTOMERS.find(c => c.isVipOnly) ?? TOWN_NPC_CUSTOMERS[TOWN_NPC_CUSTOMERS.length - 1];
    }
    const normals = TOWN_NPC_CUSTOMERS.filter(c => !c.isVipOnly);
    const combinedText = reqs.map(r => `${r.itemId} ${r.name}`.toLowerCase()).join(' ');
    const hasMeat = /thịt|gà|heo|bò|cừu|vịt|thỏ|steak|nướng|xúc xích|bánh mì thịt|hầm/.test(combinedText);
    const hasSweet = /strawberry|dâu|watermelon|dưa hấu|mứt|kẹo|bánh ngọt|kem|sinh tố|hoa/.test(combinedText);
    const hasFish = reqs.some(r => FISH_CONFIG.some(f => f.id === r.itemId));
    const hasFactoryOrDairy = reqs.some(r => PROCESSING_RECIPES.some(p => p.id === r.itemId)) || /trứng|sữa|phô mai|bơ|bánh/.test(combinedText);

    let preferredCat: TownNpcCustomer['preferredCategories'][number] = 'basic_crop';
    if (hasMeat) preferredCat = 'meat';
    else if (hasSweet) preferredCat = 'fruit_sweet';
    else if (hasFish) preferredCat = 'fish_drink';
    else if (hasFactoryOrDairy) preferredCat = 'bakery_dairy';

    const matched = normals.find(c => c.preferredCategories.includes(preferredCat));
    if (matched) return matched;
    return normals[(indexHint + Math.floor(Math.random() * normals.length)) % normals.length];
  }

  private emitCollectionUnlock(category: string, id: string) {
    let name = id;
    let icon = '✨';
    if (category === 'fish') {
      const f = FISH_CONFIG.find(x => x.id === id);
      if (f) { name = f.name; icon = f.icon; }
    } else if (category === 'pet') {
      const p = PET_SPECIES_CONFIG.find(x => x.id === id);
      if (p) { name = p.name; icon = p.icon; }
    } else if (category === 'dish3star') {
      const r = PROCESSING_RECIPES.find(x => x.id === id);
      if (r) { name = `${r.name} (3⭐ Thượng Hạng)`; icon = r.icon; }
    } else if (category === 'crop') {
      const c = CROPS_CONFIG.find(x => x.id === id);
      if (c) { name = c.name; icon = c.icon; }
    } else if (category === 'animal') {
      const a = ANIMALS_CONFIG.find(x => x.id === id);
      if (a) { name = a.name; icon = a.icon; }
    }
    this.collectionUnlockListeners.forEach(l => l({ category, id, name, icon }));
  }

  private recordCollection(category: 'crop' | 'animal' | 'fish' | 'pet' | 'dish3star', id: string, increment = 1) {
    if (!this.state.collectedItems || typeof this.state.collectedItems !== 'object') {
      this.state.collectedItems = {};
    }
    const key = `${category}:${id}`;
    const wasNew = this.state.collectedItems[key] === undefined;
    const prev = this.state.collectedItems[key] ?? 0;
    this.state.collectedItems[key] = prev + increment;
    if (wasNew) {
      this.emitCollectionUnlock(category, id);
    }
    if (category === 'fish') {
      this.syncLongTermAchievements();
    }
  }

  private ensureCollectionDiscovered(category: 'crop' | 'animal' | 'fish' | 'pet' | 'dish3star', id: string, notify = false) {
    if (!this.state.collectedItems || typeof this.state.collectedItems !== 'object') {
      this.state.collectedItems = {};
    }
    const key = `${category}:${id}`;
    if (this.state.collectedItems[key] === undefined) {
      this.state.collectedItems[key] = 0; // discovered/owned, 0 harvests so far
      if (notify) {
        this.emitCollectionUnlock(category, id);
      }
      if (category === 'fish') {
        this.syncLongTermAchievements();
      }
    }
  }

  private unlockExclusivePet(petId: string) {
    if (!Array.isArray(this.state.ownedPets)) {
      this.state.ownedPets = [];
    }
    if (!this.state.ownedPets.includes(petId)) {
      this.state.ownedPets = [...this.state.ownedPets, petId];
      if (!this.state.petProgress) this.state.petProgress = {};
      if (!this.state.petProgress[petId]) {
        this.state.petProgress[petId] = createDefaultPetProgress();
      }
      const p = PET_SPECIES_CONFIG.find(x => x.id === petId);
      this.ensureCollectionDiscovered('pet', petId, true);
      if (p) {
        this.addFarmLog('dog', p.icon, `Mở khóa thú cưng ĐỘC QUYỀN: ${p.name}!`);
      }
    }
  }

  private syncLongTermAchievements() {
    if (!Array.isArray(this.state.achievements)) return;
    const map = this.state.collectedItems ?? {};
    const fishSpeciesCount = FISH_CONFIG.filter(f => map[`fish:${f.id}`] !== undefined).length;
    const streakBest = Math.max(this.state.checkInStreakBest ?? 0, this.state.checkInStreak ?? 0);
    const friendHelps = this.state.friendHelpCount ?? 0;
    const threeStarCount = this.state.threeStarCraftCount ?? 0;

    const setProgress = (id: string, value: number) => {
      const ach = this.state.achievements.find(a => a.id === id);
      if (ach && !ach.claimed) {
        ach.progress = Math.min(ach.target, Math.max(ach.progress, value));
      }
    };

    setProgress('lt_streak_14', streakBest);
    setProgress('lt_neighbor_20', friendHelps);
    setProgress('lt_chef_30', threeStarCount);
    setProgress('lt_fish_10', fishSpeciesCount);
  }

  private syncOwnedToCollection() {
    this.state.plots.forEach(p => {
      if (p.cropId) this.ensureCollectionDiscovered('crop', p.cropId);
    });
    this.state.inventory.forEach(i => {
      if (i.type === 'crop') this.ensureCollectionDiscovered('crop', i.itemId);
    });
    this.state.animals.forEach(a => this.ensureCollectionDiscovered('animal', a.animalId));
    this.state.fishPond.forEach(f => this.ensureCollectionDiscovered('fish', f.fishId));
    if (Array.isArray(this.state.ownedPets)) {
      this.state.ownedPets.forEach(id => this.ensureCollectionDiscovered('pet', id));
    }
  }

  public getCollectionStats(): { collected: number; total: number; percent: number } {
    const map = this.state.collectedItems ?? {};
    let collected = 0;
    FISH_CONFIG.forEach(f => { if (map[`fish:${f.id}`] !== undefined) collected += 1; });
    PET_SPECIES_CONFIG.forEach(p => { if (map[`pet:${p.id}`] !== undefined) collected += 1; });
    PROCESSING_RECIPES.forEach(r => { if (map[`dish3star:${r.id}`] !== undefined) collected += 1; });
    const total = FISH_CONFIG.length + PET_SPECIES_CONFIG.length + PROCESSING_RECIPES.length;
    const percent = total > 0 ? Math.round((collected / total) * 100) : 0;
    return { collected, total, percent };
  }

  public claimCollectionMilestone(percent: 25 | 50 | 75 | 100): { ok: boolean; gems: number; reason?: string } {
    const stats = this.getCollectionStats();
    const milestone = COLLECTION_MILESTONES.find(m => m.percent === percent);
    if (!milestone) return { ok: false, gems: 0, reason: 'Mốc thưởng không hợp lệ!' };
    if (stats.percent < percent) return { ok: false, gems: 0, reason: `Cần đạt ${percent}% bộ sưu tập!` };
    if (this.state.claimedCollectionMilestones.includes(percent)) {
      return { ok: false, gems: 0, reason: 'Bạn đã nhận mốc này rồi!' };
    }
    this.state.claimedCollectionMilestones = [...this.state.claimedCollectionMilestones, percent];
    this.state.profile.gems += milestone.rewardGems;
    this.save();
    return { ok: true, gems: milestone.rewardGems };
  }

  private getDefaultState(): GameState {
    return {
      profile: DEFAULT_PROFILE,
      plots: DEFAULT_PLOTS.map(p => ({ ...p })),
      animals: DEFAULT_ANIMALS.map(a => ({ ...a })),
      fishPond: [],
      pondAlgae: 0,
      pondCapacity: 6,
      pondDecor: { ownedIds: [], activeIds: [] },
      pondTheme: 'classic',
      ownedPondThemes: ['classic'],
      unlockedFishVariants: [],
      dailyFishBreedDate: null,
      dailyFishBreedCount: 0,
      fishBreedJobs: [],
      pondTreasureBubbles: [],
      friendPondBubbleStealDate: null,
      friendPondBubbleStealCount: 0,
      pondIntruder: null,
      friendIntruderHelpDate: null,
      friendIntruderHelpCount: 0,
      fishingStats: { totalCaught: 0, treasuresFound: 0, rareCaught: 0, fishWeightRecords: {} },
      pondTapRewardDate: null,
      pondTapRewardCount: 0,
      friendPondCleanDate: null,
      friendPondCleanCount: 0,
      unlockedAnimalVariants: [],
      claimedVariantZoneRewards: [],
      dailyBreedDate: null,
      dailyBreedCount: {},
      breedingJobs: [],
      barnMesses: [],
      lastBarnMessSpawnAt: 0,
      friendBarnHelpDate: null,
      friendBarnHelpCount: 0,
      guardDog: {
        breedId: '',
        name: '',
        foodLevel: 0,
        isGuarding: false,
        lastFedAt: 0,
        guardUntil: null,
        friendliness: 0,
        ownedAccessoryIds: [],
        equippedAccessoryIds: [],
      },
      ownedPets: [],
      petProgress: {},
      petTapDate: null,
      petTapCount: 0,
      activePetId: '',
      mainPetId: null,
      followingPetId: null,
      guardingPetId: null,
      petFollowsOwner: false,
      petRoomAssignments: {},
      petCustomNames: {},
      roomCustomNames: {},
      petItems: createDefaultPetItemsState(),
      petHappiness: 82,
      processingJob: null,
      factoryLevel: 1,
      factoryQueue: [],
      feedMillQueue: [],
      goldenFishBuffUntil: null,
      friendFarms: createInitialFriendFarms(),
      inventory: DEFAULT_INVENTORY.map(i => ({ ...i })),
      feedInventory: { ...DEFAULT_FEED_INVENTORY },
      friends: DEFAULT_FRIENDS.map(f => ({ ...f })),
      marketListings: DEFAULT_MARKET.map(m => ({ ...m })),
      missions: INITIAL_MISSIONS.map(m => ({ ...m })),
      dailyQuests: createDailyQuestsState(getTodayDateStr(), 1, this.activeUserId || 'guest'),
      achievements: INITIAL_ACHIEVEMENTS.map(a => ({ ...a })),
      lastCheckInDate: null,
      checkInStreak: 0,
      checkInStreakBest: 0,
      dailyOrders: this.buildOrderBatch(1, Date.now()),
      orderBatchExpiresAt: getNextVipSlotTimestamp(Date.now()),
      normalOrderCooldownUntil: null,
      lastVipOrderWindowKey: getCurrentVipWindowKey(Date.now()),
      badgeShards: 0,
      lastOrderRefreshDate: null,
      lastSpinDate: null,
      collectedItems: { 'animal:chicken': 0, 'animal:duck': 0 },
      claimedCollectionMilestones: [],
      claimedRewards: [],
      exclusiveRewards: {},
      friendHelpCount: 0,
      threeStarCraftCount: 0,
      petRoomDecor: {
        ownedIds: [...DEFAULT_PET_ROOM_DECOR.ownedIds],
        equippedBySlot: { ...DEFAULT_PET_ROOM_DECOR.equippedBySlot },
      },
      houseDecor: createDefaultHouseDecorState(),
      houseLayout: {},
      petPlayDate: null,
      petPlayCounts: {},
      avatarConfig: { ...DEFAULT_AVATAR_CONFIG },
      avatarCreated: false,
      ownedOutfits: [...STARTER_OWNED_OUTFITS],
      equippedOutfit: { ...DEFAULT_EQUIPPED_OUTFIT },
      forestForageDate: null,
      claimedForageIds: [],
      mailbox: createDefaultSampleMailbox('guest_local'),
      farmLogs: createDefaultFarmLogs(),
      sentFriendRequestIds: [],
      decorations: { ...DEFAULT_FARM_DECORATIONS },
      weather: { type: 'sunny', expiresAt: Date.now() + 2.5 * 3600 * 1000 },
      surpriseVisitor: null,
      lastSaved: Date.now(),
    };
  }

  // --- Daily Check-in (7-Day Streak) ---

  public canCheckInToday(): boolean {
    return this.state.lastCheckInDate !== getTodayDateStr();
  }

  public isClockTampered(): boolean {
    const now = Date.now();
    const refTs = Math.max(
      this.maxSeenTimestamp,
      this.state.lastSyncTime ?? 0,
      this.state.lastSaved ?? 0
    );
    // 1. Rolled back > 10 minutes relative to latest known sync/save timestamp
    if (refTs > 0 && now < refTs - 10 * 60 * 1000) {
      return true;
    }
    // 2. Forward jump > 3 hours relative to monotonic elapsed time within this session
    if (typeof performance !== 'undefined') {
      const expectedNow = this.sessionStartWallMs + (performance.now() - this.sessionStartPerfMs);
      if (Math.abs(now - expectedNow) > 3 * 60 * 60 * 1000) {
        return true;
      }
    }
    return false;
  }

  public getClockTamperedMessage(): string {
    return CLOCK_TAMPERED_MSG;
  }

  public claimDailyCheckIn(): DailyRewardConfig | null {
    if (this.isClockTampered()) {
      return null;
    }
    const today = getTodayDateStr();
    if (this.state.lastCheckInDate === today) {
      return null;
    }

    const yesterday = getYesterdayDateStr();
    const isConsecutive = this.state.lastCheckInDate === yesterday;
    const prevStreak = this.state.checkInStreak ?? 0;
    const nextStreak = isConsecutive ? (prevStreak >= 14 ? 1 : prevStreak + 1) : 1;

    const reward = DAILY_CHECKIN_REWARDS.find(r => r.day === nextStreak) ?? DAILY_CHECKIN_REWARDS[0];
    this.state.profile.coins += reward.coins;
    this.state.profile.gems += reward.gems;
    if (reward.xp && reward.xp > 0) {
      this.addXp(reward.xp);
    }
    if (reward.feedId && reward.feedQty && reward.feedQty > 0) {
      if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
      this.state.feedInventory[reward.feedId] = (this.state.feedInventory[reward.feedId] ?? 0) + reward.feedQty;
    }
    if (reward.exclusivePetId) {
      this.unlockExclusivePet(reward.exclusivePetId);
    }
    this.state.lastCheckInDate = today;
    this.state.checkInStreak = nextStreak;
    this.state.checkInStreakBest = Math.max(this.state.checkInStreakBest ?? 0, nextStreak);
    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.syncLongTermAchievements();

    this.save(true);
    return reward;
  }

  // --- Daily Order Board ---

  public getOrderInventoryCount(req: OrderItemRequirement): number {
    return this.state.inventory
      .filter(i => i.type === req.itemType && (i.itemId === req.itemId || i.name === req.name))
      .reduce((sum, i) => sum + i.quantity, 0);
  }

  public canFulfillOrder(orderId: string): boolean {
    const order = (this.state.dailyOrders ?? []).find(o => o.id === orderId);
    if (!order) return false;
    return order.items.every(req => this.getOrderInventoryCount(req) >= req.quantity);
  }

  public getFulfillableOrdersCount(): number {
    return (this.state.dailyOrders ?? []).filter(o =>
      o.items.every(req => this.getOrderInventoryCount(req) >= req.quantity)
    ).length;
  }

  public deliverDailyOrder(orderId: string): {
    ok: boolean;
    customerName?: string;
    rewardCoins: number;
    rewardXp: number;
    rewardGems: number;
    rewardShards?: number;
    batchRefreshed?: boolean;
    hasPremiumBonus?: boolean;
    isVip?: boolean;
    reason?: string;
  } {
    const orders = this.state.dailyOrders ?? [];
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return { ok: false, rewardCoins: 0, rewardXp: 0, rewardGems: 0, reason: 'Đơn hàng không tồn tại!' };
    const order = orders[idx];
    if (order.isVip && this.isClockTampered()) {
      return {
        ok: false,
        rewardCoins: 0,
        rewardXp: 0,
        rewardGems: 0,
        reason: CLOCK_TAMPERED_MSG,
      };
    }

    for (const req of order.items) {
      if (this.getOrderInventoryCount(req) < req.quantity) {
        return { ok: false, rewardCoins: 0, rewardXp: 0, rewardGems: 0, reason: `Chưa đủ ${req.name} trong túi đồ!` };
      }
    }

    // Deduct required items cleanly (detect if any Thượng Hạng product was delivered)
    let totalSoldUnits = 0;
    let hasPremiumBonus = false;
    for (const req of order.items) {
      let remaining = req.quantity;
      totalSoldUnits += req.quantity;
      for (const invItem of this.state.inventory) {
        if (remaining <= 0) break;
        if (invItem.type === req.itemType && (invItem.itemId === req.itemId || invItem.name === req.name)) {
          const take = Math.min(invItem.quantity, remaining);
          if (take > 0 && invItem.quality === 'premium') {
            hasPremiumBonus = true;
          }
          invItem.quantity -= take;
          remaining -= take;
        }
      }
    }
    this.state.inventory = this.state.inventory.filter(i => i.quantity > 0);

    // Reward Coins + XP + Gems + Rare Badge Shards (+20% Gold & +20% XP when Thượng Hạng product included)
    const eventBuffs = this.getActiveEventBuffs();
    const qualityMult = hasPremiumBonus ? 1.2 : 1;
    const rewardCoins = Math.round(order.rewardCoins * qualityMult);
    const xpEventMult = order.isVip ? 1 : eventBuffs.orderXpMult;
    const rewardXp = Math.round(order.rewardXp * qualityMult * xpEventMult);
    const rewardGems = order.rewardGems ?? 0;
    const rewardShards = order.rewardShards ?? 0;
    this.state.profile.coins += rewardCoins;
    if (rewardGems > 0) {
      this.state.profile.gems += rewardGems;
    }
    if (rewardShards > 0) {
      this.state.badgeShards = (this.state.badgeShards ?? 0) + rewardShards;
    }
    this.addXp(rewardXp);
    this.state.eventPoints = (this.state.eventPoints ?? 0) + (order.isVip ? 20 : 10);
    this.updateMissionProgress('sell', totalSoldUnits);
    this.updateDailyQuestProgress('deliver_order', 1);
    if (order.isVip) {
      this.updateDailyQuestProgress('deliver_vip', 1);
    }
    this.updateDailyQuestProgress('earn_gold', rewardCoins);
    this.updateAchievementProgress('a1', this.state.profile.coins);

    // Remove completed order; normal orders start a 2-hour regen timer when below max 3
    const remainingOrders = orders.filter((_, i) => i !== idx);
    this.state.dailyOrders = remainingOrders;
    const now = Date.now();
    if (!order.isVip) {
      const remainingNormals = remainingOrders.filter(o => !o.isVip).length;
      if (remainingNormals < MAX_NORMAL_ORDERS && !this.state.normalOrderCooldownUntil) {
        this.state.normalOrderCooldownUntil = now + ORDER_BATCH_DURATION_MS;
      }
    }

    this.save(true);
    return {
      ok: true,
      customerName: order.customerName,
      rewardCoins,
      rewardXp,
      rewardGems,
      rewardShards,
      batchRefreshed: false,
      hasPremiumBonus,
      isVip: order.isVip,
    };
  }

  public canRefreshOrdersToday(): boolean {
    return this.state.lastOrderRefreshDate !== getTodayDateStr();
  }

  public refreshDailyOrdersFree(): boolean {
    const today = getTodayDateStr();
    if (this.state.lastOrderRefreshDate === today) return false;
    const now = Date.now();
    const vipOrders = (this.state.dailyOrders ?? []).filter(o => o.isVip);
    const lv = Math.max(1, this.state.profile.level);
    const freshNormals: DailyOrder[] = [
      this.generateDailyOrder(lv, 0, true, undefined, false),
      this.generateDailyOrder(lv, 1, false, undefined, false),
      this.generateDailyOrder(lv, 2, false, undefined, false),
    ];
    this.state.dailyOrders = [...vipOrders, ...freshNormals];
    this.state.normalOrderCooldownUntil = null;
    this.state.lastOrderRefreshDate = today;
    this.save(true);
    return true;
  }

  // --- Lucky Wheel (1 free spin/day, synced to Google Sheets) ---

  public canSpinWheelToday(): boolean {
    return this.state.lastSpinDate !== getTodayDateStr();
  }

  public spinLuckyWheel(): {
    ok: boolean;
    prizeIndex: number;
    prize: LuckyWheelPrize;
    grantedSeedName?: string;
    grantedSeedIcon?: string;
    reason?: string;
  } {
    if (this.isClockTampered()) {
      return {
        ok: false,
        prizeIndex: 0,
        prize: LUCKY_WHEEL_PRIZES[0],
        reason: CLOCK_TAMPERED_MSG,
      };
    }
    const today = getTodayDateStr();
    if (this.state.lastSpinDate === today) {
      return {
        ok: false,
        prizeIndex: 0,
        prize: LUCKY_WHEEL_PRIZES[0],
        reason: 'Hôm nay bạn đã hết lượt quay miễn phí rồi!',
      };
    }

    const totalWeight = LUCKY_WHEEL_PRIZES.reduce((sum, p) => sum + (p.weight ?? 1), 0);
    let roll = Math.random() * totalWeight;
    let prizeIndex = LUCKY_WHEEL_PRIZES.length - 1;
    for (let i = 0; i < LUCKY_WHEEL_PRIZES.length; i++) {
      roll -= LUCKY_WHEEL_PRIZES[i].weight ?? 1;
      if (roll < 0) {
        prizeIndex = i;
        break;
      }
    }
    const prize = LUCKY_WHEEL_PRIZES[prizeIndex];
    this.state.lastSpinDate = today;

    let grantedSeedName: string | undefined;
    let grantedSeedIcon: string | undefined;

    if (prize.type === 'coins') {
      this.state.profile.coins += prize.amount;
      this.updateAchievementProgress('a1', this.state.profile.coins);
    } else if (prize.type === 'gems') {
      this.state.profile.gems += prize.amount;
    } else if (prize.type === 'feed' && prize.feedId) {
      if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
      this.state.feedInventory[prize.feedId] = (this.state.feedInventory[prize.feedId] ?? 0) + prize.amount;
    } else if (prize.type === 'rare_seed') {
      const rareCrops = CROPS_CONFIG.filter(c => c.rarity === 'rare' || c.rarity === 'special');
      const pool = rareCrops.length > 0 ? rareCrops : CROPS_CONFIG.slice(-3);
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      grantedSeedName = chosen.name;
      grantedSeedIcon = chosen.icon;
      const existing = this.state.inventory.find(i => i.type === 'seed' && i.itemId === chosen.id);
      if (existing) {
        existing.quantity += prize.amount;
      } else {
        this.state.inventory.push({
          id: `inv_seed_${chosen.id}_${Date.now()}`,
          type: 'seed',
          itemId: chosen.id,
          name: `Hạt giống ${chosen.name}`,
          icon: chosen.icon,
          quantity: prize.amount,
        });
      }
      this.ensureCollectionDiscovered('crop', chosen.id);
    }

    this.save(true);
    return {
      ok: true,
      prizeIndex,
      prize,
      grantedSeedName,
      grantedSeedIcon,
    };
  }

  public save(syncCloud = true, persistLocal = true) {
    if (typeof window === 'undefined') return;
    const now = Date.now();
    // Do not overwrite lastSaved/lastSyncTime backwards if device clock appears rolled back
    if (!this.isClockTampered()) {
      this.state.lastSaved = now;
      this.state.lastSyncTime = Math.max(this.state.lastSyncTime ?? 0, now);
      this.maxSeenTimestamp = Math.max(this.maxSeenTimestamp, now);
    }
    if (persistLocal || now - this.lastLocalPersistAt >= LOCAL_TICK_PERSIST_MS) {
      this.lastLocalPersistAt = now;
      try {
        localStorage.setItem(this.getStorageKey(), JSON.stringify(this.state));
      } catch (e) {
        console.error('Error saving state:', e);
      }
    }
    if (syncCloud) {
      this.scheduleCloudSave();
    }
    this.notify();
  }

  public getState(): GameState {
    return this.state;
  }

  public subscribe(listener: (state: GameState) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.state));
  }

  private processOfflineGrowth() {
    const now = Date.now();
    const offlineSec = Math.max(0, (now - (this.state.lastSaved || now)) / 1000);
    let updated = false;

    this.state.plots.forEach(plot => {
      if (plot.cropId && plot.growthStage < 3) {
        const crop = CROPS_CONFIG.find(c => c.id === plot.cropId);
        if (!crop) return;

        // If a care event is active, growth slows dramatically (20% speed)
        const speed = plot.careEvent || !plot.watered ? 0.2 : 1;
        const baseElapsed =
          typeof plot.growthElapsed === 'number'
            ? plot.growthElapsed
            : plot.plantedAt && plot.watered
            ? Math.max(0, (now - plot.plantedAt) / 1000)
            : 0;

        const effectiveTime = getEffectiveGrowthTime(crop.growthTime, plot.soilTier, crop.requiredSoilLevel ?? 1);
        // Avoid double-counting offline time when migrating legacy plantedAt
        const nextElapsed =
          plot.growthElapsed !== undefined ? baseElapsed + offlineSec * speed : baseElapsed;

        plot.growthElapsed = Math.min(effectiveTime, nextElapsed);

        const nextStage =
          plot.growthElapsed >= effectiveTime
            ? 3
            : plot.growthElapsed >= effectiveTime * 0.35
            ? 2
            : 1;

        if (nextStage !== plot.growthStage) {
          plot.growthStage = nextStage;
          updated = true;
        }
        if (nextStage === 3 && plot.careEvent) {
          plot.careEvent = null;
          updated = true;
        }
      }
    });

    this.state.animals.forEach(animal => {
      if (animal.fed && animal.readyAt && now >= animal.readyAt && !animal.readyToCollect) {
        animal.readyToCollect = true;
        updated = true;
      }
    });

    if (this.state.fishPond.length > 0 && offlineSec > 0) {
      const nextAlgae = Math.min(100, Math.max(0, (this.state.pondAlgae ?? 0) + offlineSec * 0.08));
      if (nextAlgae !== this.state.pondAlgae) {
        this.state.pondAlgae = nextAlgae;
        updated = true;
      }
    }

    this.state.fishPond.forEach(fish => {
      if (fish.readyToCollect) return;
      const algaeHigh = (this.state.pondAlgae ?? 0) >= 60;
      fish.fed = (fish.fedUntil ?? 0) > now;
      if (!algaeHigh && now >= fish.readyAt) {
        fish.readyToCollect = true;
        updated = true;
      } else if (algaeHigh && offlineSec > 0) {
        // Keep fish growth paused only while pond algae is >= 60%
        fish.readyAt += offlineSec * 1000;
        updated = true;
      }
    });

    if (this.advanceFactoryQueue(now)) {
      updated = true;
    }
    if (this.advanceFeedMillQueue(now)) {
      updated = true;
    }

    if (this.state.guardDog && this.getGuardingPetId()) {
      const guardUntil = this.state.guardDog.guardUntil ?? 0;
      if (guardUntil > now) {
        const remainHours = (guardUntil - now) / (3600 * 1000);
        this.state.guardDog.isGuarding = true;
        this.state.guardDog.foodLevel = Math.min(100, Math.max(15, Math.round((remainHours / 6) * 100)));
        updated = true;
      } else {
        // Gentle offline hunger drain (~100% over 12 minutes) after guard timer expires
        const drain = offlineSec * (100 / 720);
        if (drain > 0 && this.state.guardDog.foodLevel > 0) {
          this.state.guardDog.foodLevel = Math.max(0, this.state.guardDog.foodLevel - drain);
          this.state.guardDog.isGuarding = this.state.guardDog.foodLevel > 0;
          updated = true;
        }
      }
    } else if (this.state.guardDog && this.state.guardDog.isGuarding) {
      this.state.guardDog.isGuarding = false;
      updated = true;
    }

    if (offlineSec > 0 && typeof this.state.petHappiness === 'number' && this.state.petHappiness > 15) {
      const decayReduce = Math.min(0.6, this.getPetSkillBonus('pet_decay_reduce_pct') / 100);
      const happyDrain = offlineSec * (100 / 7200) * (1 - decayReduce);
      if (happyDrain > 0.5) {
        this.state.petHappiness = Math.max(15, this.state.petHappiness - happyDrain);
        updated = true;
      }
    }

    if (updated) {
      this.save(false);
    }
  }

  /**
   * Real-time tick called periodically by UI to advance crops (slowing during care events),
   * check animal production, and occasionally trigger random care events (dry / weeds / pests).
   */
  public tick() {
    const now = Date.now();
    const dtSec = Math.min(10, Math.max(0, (now - this.lastTickAt) / 1000));
    this.lastTickAt = now;
    if (dtSec <= 0) return;

    let changed = this.tickMiniEvents(now);
    if (this.syncWeather(now)) {
      changed = true;
    }
    if (this.syncPlayerEnergy(now)) {
      changed = true;
    }
    if (this.maybeSpawnSurpriseVisitor(now, false)) {
      changed = true;
    }
    const shouldRollEvents = now - this.lastEventRollAt >= 12000;
    if (shouldRollEvents) {
      this.lastEventRollAt = now;
    }

    this.state.plots.forEach(plot => {
      if (!plot.isUnlocked || !plot.cropId || plot.growthStage >= 3) return;
      const crop = CROPS_CONFIG.find(c => c.id === plot.cropId);
      if (!crop) return;

      // Occasional random care event on growing crops (dry / weeds / pests)
      if (shouldRollEvents && !plot.careEvent && Math.random() < 0.22) {
        const pool: CareEventType[] = ['dry', 'weeds', 'pests'];
        const picked = pool[Math.floor(Math.random() * pool.length)];
        plot.careEvent = picked;
        if (picked === 'dry') {
          plot.watered = false;
        }
        changed = true;
      }

      // Exclusive pet passive: Kỳ Lân Mini auto-catches pests 1 time per day
      if (
        plot.careEvent === 'pests' &&
        (this.state.ownedPets ?? []).includes('mini_unicorn') &&
        this.state.exclusiveRewards?.autoPestDate !== getTodayDateStr()
      ) {
        plot.careEvent = null;
        if (!this.state.exclusiveRewards) this.state.exclusiveRewards = {};
        this.state.exclusiveRewards.autoPestDate = getTodayDateStr();
        this.addFarmLog('dog', '🦄', 'Kỳ Lân Mini đã tự động bắt sâu bảo vệ ô đất cho bạn!');
        changed = true;
      }

      const effectiveTime = getEffectiveGrowthTime(crop.growthTime, plot.soilTier, crop.requiredSoilLevel ?? 1);
      const growthBoostPct = this.getPetSkillBonus('crop_growth_speed_pct');
      const petSpeedMult = growthBoostPct > 0 ? 1 / Math.max(0.5, 1 - growthBoostPct / 100) : 1;
      const goldenCanMult = this.state.exclusiveRewards?.goldenWateringCan ? 1.15 : 1;
      const rainSpeedMult = this.state.activeMiniEvent?.type === 'lucky_rain' && now < this.state.activeMiniEvent.endsAt ? 1.3 : 1;
      // Growth rate slows to 20% while any care event is active
      const speed = (plot.careEvent || !plot.watered ? 0.2 : 1) * petSpeedMult * goldenCanMult * rainSpeedMult;
      const prevElapsed = plot.growthElapsed ?? 0;
      const nextElapsed = Math.min(effectiveTime, prevElapsed + dtSec * speed);
      plot.growthElapsed = nextElapsed;

      const nextStage =
        nextElapsed >= effectiveTime
          ? 3
          : nextElapsed >= effectiveTime * 0.35
          ? 2
          : 1;

      if (nextStage !== plot.growthStage) {
        plot.growthStage = nextStage;
        changed = true;
      }
      if (nextStage === 3 && plot.careEvent) {
        plot.careEvent = null;
        changed = true;
      }
    });

    this.state.animals.forEach(animal => {
      if (animal.fed && animal.readyAt && now >= animal.readyAt && !animal.readyToCollect) {
        animal.readyToCollect = true;
        changed = true;
      }
    });

    if (this.state.fishPond.length > 0) {
      const prevAlgae = this.state.pondAlgae ?? 0;
      const nextAlgae = Math.min(100, prevAlgae + dtSec * 0.12);
      if (nextAlgae !== prevAlgae) {
        this.state.pondAlgae = nextAlgae;
        // Only trigger UI re-render when whole-integer algae % changes (avoids 1Hz full-app re-render)
        if (Math.floor(nextAlgae) !== Math.floor(prevAlgae)) {
          changed = true;
        }
      }
    }

    const pondTooDirty = (this.state.pondAlgae ?? 0) >= 60;
    this.state.fishPond.forEach(fish => {
      if (fish.readyToCollect) return;
      const isFedVisual = Boolean(fish.fedUntil && now <= fish.fedUntil);
      if (fish.fed !== isFedVisual) {
        fish.fed = isFedVisual;
        changed = true;
      }
      if (pondTooDirty) {
        // Pause growth timer only while algae >= 60%; fish grow strictly on real time otherwise
        fish.readyAt += dtSec * 1000;
      } else if (now >= fish.readyAt) {
        fish.readyToCollect = true;
        changed = true;
      }
    });

    if (this.advanceFactoryQueue(now)) {
      changed = true;
    }
    if (this.advanceFeedMillQueue(now)) {
      changed = true;
    }

    if (this.syncOrdersSchedule(now)) {
      changed = true;
    }

    if (this.syncDailyQuests(getTodayDateStr())) {
      changed = true;
    }

    if (this.state.guardDog) {
      const guardUntil = this.state.guardDog.guardUntil ?? 0;
      if (guardUntil > now) {
        const remainHours = (guardUntil - now) / (3600 * 1000);
        const nextFood = Math.min(100, Math.max(15, Math.round((remainHours / 6) * 100)));
        if (!this.state.guardDog.isGuarding || Math.abs(nextFood - this.state.guardDog.foodLevel) >= 1) {
          this.state.guardDog.isGuarding = true;
          this.state.guardDog.foodLevel = nextFood;
          changed = true;
        }
      } else if (this.state.guardDog.foodLevel > 0) {
        const prevRounded = Math.floor(this.state.guardDog.foodLevel);
        this.state.guardDog.foodLevel = Math.max(0, this.state.guardDog.foodLevel - dtSec * (100 / 720));
        const nextRounded = Math.floor(this.state.guardDog.foodLevel);
        const nextGuarding = this.state.guardDog.foodLevel > 0;
        if (nextGuarding !== this.state.guardDog.isGuarding || nextRounded !== prevRounded) {
          this.state.guardDog.isGuarding = nextGuarding;
          changed = true;
        }
      }
    }

    if (typeof this.state.petHappiness === 'number' && this.state.petHappiness > 15) {
      const decayReduce = Math.min(0.6, this.getPetSkillBonus('pet_decay_reduce_pct') / 100);
      const prevH = Math.floor(this.state.petHappiness);
      this.state.petHappiness = Math.max(15, this.state.petHappiness - dtSec * (100 / 5400) * (1 - decayReduce));
      if (Math.floor(this.state.petHappiness) !== prevH) {
        changed = true;
      }
    }

    if (changed) {
      this.save(false, false);
    }
  }

  // --- Game Actions ---

  public tillPlot(plotId: number): boolean {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || !plot.isUnlocked || plot.cropId || plot.tilled) return false;
    if (!this.consumeEnergy(1, false)) return false;
    plot.tilled = true;
    this.save();
    return true;
  }

  public plantCrop(plotId: number, cropId: string): boolean {
    const plot = this.state.plots.find(p => p.id === plotId);
    const cropConfig = CROPS_CONFIG.find(c => c.id === cropId);
    const seedItem = this.state.inventory.find(i => i.type === 'seed' && i.itemId === cropId);

    if (!plot || !plot.isUnlocked || !plot.tilled || plot.cropId || !cropConfig || !seedItem || seedItem.quantity <= 0) {
      return false;
    }

    if (this.state.profile.level < cropConfig.requiredLevel) {
      return false;
    }

    const requiredSoilLevel = cropConfig.requiredSoilLevel ?? 1;
    if (getSoilTierLevel(plot.soilTier) < requiredSoilLevel) {
      return false;
    }

    if (!this.consumeEnergy(1, false)) {
      return false;
    }

    // Deduct seed
    seedItem.quantity -= 1;
    if (seedItem.quantity <= 0) {
      this.state.inventory = this.state.inventory.filter(i => i !== seedItem);
    }

    plot.cropId = cropId;
    plot.plantedAt = Date.now();
    plot.watered = false;
    plot.growthStage = 1;
    plot.careEvent = 'dry'; // Freshly planted soil needs first watering
    plot.growthElapsed = 0;

    this.ensureCollectionDiscovered('crop', cropId);

    // Update missions & achievements
    this.updateMissionProgress('plant', 1);
    this.updateDailyQuestProgress('plant_crop', 1, cropId);
    this.updateAchievementProgress('a4', 1);

    this.save();
    return true;
  }

  public plantAllEmptyPlots(cropId: string): { plantedCount: number; cropName: string; reason?: string } {
    const cropConfig = CROPS_CONFIG.find(c => c.id === cropId);
    if (!cropConfig || this.state.profile.level < cropConfig.requiredLevel) {
      return { plantedCount: 0, cropName: cropConfig?.name ?? '' };
    }
    const seedItem = this.state.inventory.find(i => i.type === 'seed' && i.itemId === cropId);
    if (!seedItem || seedItem.quantity <= 0) {
      return { plantedCount: 0, cropName: cropConfig.name };
    }

    const requiredSoilLevel = cropConfig.requiredSoilLevel ?? 1;
    let plantedCount = 0;
    let emptyPlotsSeen = 0;
    let untilledCount = 0;
    let blockedBySoilCount = 0;
    let blockedByEnergy = false;
    const now = Date.now();
    for (const plot of this.state.plots) {
      if (!plot.isUnlocked || plot.cropId) continue;
      emptyPlotsSeen += 1;
      if (!plot.tilled) {
        untilledCount += 1;
        continue;
      }
      if (getSoilTierLevel(plot.soilTier) < requiredSoilLevel) {
        blockedBySoilCount += 1;
        continue;
      }
      if (seedItem.quantity <= 0) break;
      if (!this.consumeEnergy(1, false)) {
        blockedByEnergy = true;
        break;
      }

      seedItem.quantity -= 1;
      plot.cropId = cropId;
      plot.plantedAt = now;
      plot.watered = false;
      plot.growthStage = 1;
      plot.careEvent = 'dry';
      plot.growthElapsed = 0;
      plantedCount += 1;
    }

    if (seedItem.quantity <= 0) {
      this.state.inventory = this.state.inventory.filter(i => i !== seedItem);
    }

    if (plantedCount > 0) {
      this.ensureCollectionDiscovered('crop', cropId);
      this.updateMissionProgress('plant', plantedCount);
      this.updateDailyQuestProgress('plant_crop', plantedCount, cropId);
      this.updateAchievementProgress('a4', plantedCount);
      this.save();
    } else if (blockedByEnergy) {
      return {
        plantedCount: 0,
        cropName: cropConfig.name,
        reason: 'Hết năng lượng rồi!',
      };
    } else if (emptyPlotsSeen > 0 && untilledCount === emptyPlotsSeen) {
      return {
        plantedCount: 0,
        cropName: cropConfig.name,
        reason: 'Hãy dùng Cuốc xới đất trước khi gieo hạt!',
      };
    } else if (emptyPlotsSeen > 0 && blockedBySoilCount === emptyPlotsSeen - untilledCount) {
      const reqSoil = getSoilTierByLevel(requiredSoilLevel);
      return {
        plantedCount: 0,
        cropName: cropConfig.name,
        reason: `Cần nâng ô đất lên ${reqSoil.name} (Cấp ${requiredSoilLevel}) để trồng cây này!`,
      };
    }

    return { plantedCount, cropName: cropConfig.name };
  }

  public waterPlot(plotId: number): boolean {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || !plot.cropId || plot.growthStage === 3) return false;
    if (plot.watered && plot.careEvent !== 'dry') return false;
    if (!this.consumeEnergy(1, false)) return false;

    plot.watered = true;
    if (plot.careEvent === 'dry') {
      plot.careEvent = null;
    }
    if (plot.growthStage < 2) {
      plot.growthStage = 2;
    }
    this.updateDailyQuestProgress('water_plot', 1);
    this.updateAchievementProgress('a7', 1);
    this.save();
    return true;
  }

  /**
   * Resolves any active care event on a plot ('dry' / 'weeds' / 'pests')
   * and immediately rewards +5 to +10 XP.
   */
  public resolveCareEvent(plotId: number): CareResult | null {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || !plot.cropId || plot.growthStage >= 3) return null;

    const event: CareEventType | null = plot.careEvent ?? (!plot.watered ? 'dry' : null);
    if (!event) return null;
    if (!this.consumeEnergy(1, false)) return null;

    let xp = 8;
    let label = 'Đã tưới nước!';
    if (event === 'dry') {
      plot.watered = true;
      xp = 8;
      label = 'Đã tưới nước!';
      if (plot.growthStage < 2) {
        plot.growthStage = 2;
      }
    } else if (event === 'weeds') {
      xp = 7;
      label = 'Đã nhổ cỏ dại!';
    } else {
      xp = 10;
      label = 'Đã bắt sâu!';
    }

    plot.careEvent = null;
    this.addXp(xp);
    if (event === 'dry') {
      this.updateDailyQuestProgress('water_plot', 1);
    }
    this.updateAchievementProgress('a7', 1);
    this.save();
    return { event, xp, label };
  }

  public harvestCrop(plotId: number): { cropName: string; count: number; xp: number; coins: number } | null {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || !plot.cropId || plot.growthStage !== 3) return null;

    const cropConfig = CROPS_CONFIG.find(c => c.id === plot.cropId);
    if (!cropConfig) return null;
    if (!this.consumeEnergy(1, false)) return null;

    const tierCfg = SOIL_TIERS_CONFIG[plot.soilTier ?? 'normal'];
    const baseCount = Math.floor(Math.random() * 2) + 2; // 2-3 yield
    const count = baseCount + tierCfg.yieldBonus; // Black soil grants +1 extra (+25%+)
    const baseXp = Math.round(cropConfig.xpReward * tierCfg.xpMultiplier);
    const xpPct = this.getPetSkillBonus('harvest_xp_pct');
    const eventBuffs = this.getActiveEventBuffs();
    const harvestTheme = this.getWeeklyHarvestTheme();
    const isThemeCrop =
      isWeeklyEventActive('harvest_king', Date.now(), this.state.eventWeekOffset ?? 0) &&
      harvestTheme.id === cropConfig.id;
    const themeXpMult = isThemeCrop ? 1.25 : 1;
    const xpReward = Math.round(baseXp * (1 + xpPct / 100) * eventBuffs.harvestXpMult * themeXpMult);
    if (isThemeCrop) {
      this.state.eventPoints = (this.state.eventPoints ?? 0) + count * 3;
    } else {
      this.state.eventPoints = (this.state.eventPoints ?? 0) + 1;
    }
    const gemBonusPct = this.getPetSkillBonus('gem_drop_pct');
    if (gemBonusPct > 0 && Math.random() < (gemBonusPct / 100) * 0.22) {
      this.state.profile.gems += 1;
      this.addFarmLog('harvest', '💎', `${this.getActivePetConfig().shortName} tìm thấy +1 Kim cương khi thu hoạch!`);
    }

    // Add to inventory
    const existing = this.state.inventory.find(i => i.type === 'crop' && i.itemId === cropConfig.id);
    if (existing) {
      existing.quantity += count;
    } else {
      this.state.inventory.push({
        id: `crop_${Date.now()}_${Math.random()}`,
        type: 'crop',
        itemId: cropConfig.id,
        name: cropConfig.name,
        icon: cropConfig.icon,
        quantity: count,
      });
    }

    // Add XP & check level up
    this.addXp(xpReward);

    // Reset plot (preserve soilTier, require hoe tilling before next planting)
    plot.cropId = null;
    plot.plantedAt = null;
    plot.watered = false;
    plot.growthStage = 0;
    plot.careEvent = null;
    plot.growthElapsed = 0;
    plot.tilled = false;

    // Update missions & achievements
    this.updateMissionProgress('harvest', count);
    this.updateDailyQuestProgress('harvest_crop', count, cropConfig.id);
    if ((cropConfig.rarity && cropConfig.rarity !== 'common') || cropConfig.requiredLevel >= 5) {
      this.updateDailyQuestProgress('harvest_rare', count, cropConfig.id);
    }
    this.updateAchievementProgress('a2', count);
    this.recordCollection('crop', cropConfig.id, 1);
    this.updateAchievementProgress('a5', 1);
    this.addFarmLog('harvest', cropConfig.icon, `Thu hoạch ${count} ${cropConfig.name} (+${xpReward} XP).`);

    this.save();
    return {
      cropName: cropConfig.name,
      count,
      xp: xpReward,
      coins: cropConfig.sellPrice * count,
    };
  }

  public upgradePlotSoil(plotId: number, payWith: 'coins' | 'gems'): { ok: boolean; newTier?: SoilTier; reason?: string } {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || !plot.isUnlocked) return { ok: false, reason: 'Ô đất chưa mở khóa!' };

    const currentTier: SoilTier = normalizeSoilTier(plot.soilTier);
    const nextTier: SoilTier | null = getNextSoilTier(currentTier);
    if (!nextTier) return { ok: false, reason: 'Ô đất đã đạt cấp cao nhất!' };

    const cfg = SOIL_TIERS_CONFIG[nextTier];
    if (cfg.level >= 2) {
      const tierCrops = CROPS_CONFIG.filter(c => (c.requiredSoilLevel ?? 1) === cfg.level);
      const firstTierCrop = tierCrops.reduce<(typeof CROPS_CONFIG)[number] | null>(
        (best, c) => (!best || c.requiredLevel < best.requiredLevel ? c : best),
        null
      );
      if (firstTierCrop && this.state.profile.level < firstTierCrop.requiredLevel) {
        return {
          ok: false,
          reason: `Cần đạt Lv.${firstTierCrop.requiredLevel} để mở khóa cây ${firstTierCrop.name} trước khi nâng lên ${cfg.name} (Cấp ${cfg.level})!`,
        };
      }
    }
    if (payWith === 'coins') {
      if (this.state.profile.coins < cfg.upgradeCoins) {
        return { ok: false, reason: 'Không đủ Vàng để nâng cấp!' };
      }
      this.state.profile.coins -= cfg.upgradeCoins;
    } else {
      if (this.state.profile.gems < cfg.upgradeGems) {
        return { ok: false, reason: 'Không đủ Kim cương để nâng cấp!' };
      }
      this.state.profile.gems -= cfg.upgradeGems;
    }

    plot.soilTier = nextTier;

    // If a crop is currently growing on this plot, check if faster soil immediately matures it
    if (plot.cropId && plot.growthStage < 3) {
      const crop = CROPS_CONFIG.find(c => c.id === plot.cropId);
      if (crop) {
        const effectiveTime = getEffectiveGrowthTime(crop.growthTime, nextTier, crop.requiredSoilLevel ?? 1);
        if ((plot.growthElapsed ?? 0) >= effectiveTime) {
          plot.growthStage = 3;
          plot.careEvent = null;
        }
      }
    }

    this.save();
    return { ok: true, newTier: nextTier };
  }

  public harvestAllMature(): { plotsCount: number; totalYield: number; totalXp: number; totalCoins: number } {
    let plotsCount = 0;
    let totalYield = 0;
    let totalXp = 0;
    let totalCoins = 0;

    for (const plot of this.state.plots) {
      if (!plot.isUnlocked || !plot.cropId || plot.growthStage !== 3) continue;
      const cropConfig = CROPS_CONFIG.find(c => c.id === plot.cropId);
      if (!cropConfig) continue;
      if (!this.consumeEnergy(1, false)) break;

      const tierCfg = SOIL_TIERS_CONFIG[plot.soilTier ?? 'normal'];
      const count = Math.floor(Math.random() * 2) + 2 + tierCfg.yieldBonus;
      const eventBuffs = this.getActiveEventBuffs();
      const harvestTheme = this.getWeeklyHarvestTheme();
      const isThemeCrop =
        isWeeklyEventActive('harvest_king', Date.now(), this.state.eventWeekOffset ?? 0) &&
        harvestTheme.id === cropConfig.id;
      const xpReward = Math.round(
        cropConfig.xpReward * tierCfg.xpMultiplier * eventBuffs.harvestXpMult * (isThemeCrop ? 1.25 : 1)
      );
      this.state.eventPoints = (this.state.eventPoints ?? 0) + (isThemeCrop ? count * 3 : 1);

      const existing = this.state.inventory.find(i => i.type === 'crop' && i.itemId === cropConfig.id);
      if (existing) {
        existing.quantity += count;
      } else {
        this.state.inventory.push({
          id: `crop_${Date.now()}_${Math.random()}`,
          type: 'crop',
          itemId: cropConfig.id,
          name: cropConfig.name,
          icon: cropConfig.icon,
          quantity: count,
        });
      }

      this.addXp(xpReward);
      this.updateMissionProgress('harvest', count);
      this.updateDailyQuestProgress('harvest_crop', count, cropConfig.id);
      if ((cropConfig.rarity && cropConfig.rarity !== 'common') || cropConfig.requiredLevel >= 5) {
        this.updateDailyQuestProgress('harvest_rare', count, cropConfig.id);
      }
      this.updateAchievementProgress('a2', count);
      this.recordCollection('crop', cropConfig.id, 1);
      this.updateAchievementProgress('a5', 1);

      plot.cropId = null;
      plot.plantedAt = null;
      plot.watered = false;
      plot.growthStage = 0;
      plot.careEvent = null;
      plot.growthElapsed = 0;
      plot.tilled = false;

      plotsCount += 1;
      totalYield += count;
      totalXp += xpReward;
      totalCoins += cropConfig.sellPrice * count;
    }

    if (plotsCount > 0) {
      this.save();
    }
    return { plotsCount, totalYield, totalXp, totalCoins };
  }

  public careAllPlots(): { plotsCount: number; totalXp: number; plotIds: number[] } {
    let plotsCount = 0;
    let totalXp = 0;
    const plotIds: number[] = [];

    for (const plot of this.state.plots) {
      if (!plot.isUnlocked || !plot.cropId || plot.growthStage >= 3) continue;
      const event: CareEventType | null = plot.careEvent ?? (!plot.watered ? 'dry' : null);
      if (!event) continue;
      if (!this.consumeEnergy(1, false)) break;

      let xp = 8;
      if (event === 'dry') {
        plot.watered = true;
        xp = 8;
        if (plot.growthStage < 2) plot.growthStage = 2;
      } else if (event === 'weeds') {
        xp = 7;
      } else {
        xp = 10;
      }

      plot.careEvent = null;
      this.addXp(xp);
      plotsCount += 1;
      totalXp += xp;
      plotIds.push(plot.id);
    }

    if (plotsCount > 0) {
      this.updateAchievementProgress('a7', plotsCount);
      this.save();
    }
    return { plotsCount, totalXp, plotIds };
  }

  public getFeedCount(feedId: FeedTypeId | string): number {
    return Math.max(0, Math.floor(this.state.feedInventory?.[feedId] ?? 0));
  }

  public buyFeed(
    feedId: FeedTypeId | string,
    payWith: 'coins' | 'gems' = 'coins'
  ): { ok: boolean; added: number; name?: string; reason?: string } {
    const cfg = FEEDS_CONFIG.find(f => f.id === feedId);
    if (!cfg) return { ok: false, added: 0, reason: 'Loại thức ăn không tồn tại!' };
    if (cfg.craftOnly) {
      return { ok: false, added: 0, reason: 'Loại cám này chỉ nhận được khi xay tại Xưởng Thức Ăn!' };
    }
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };

    const added = payWith === 'gems' ? cfg.gemPackSize : cfg.packSize;
    if (payWith === 'gems') {
      if (this.state.profile.gems < cfg.priceGems) {
        return { ok: false, added: 0, reason: 'Không đủ Kim cương!' };
      }
      this.state.profile.gems -= cfg.priceGems;
    } else {
      if (this.state.profile.coins < cfg.priceCoins) {
        return { ok: false, added: 0, reason: 'Không đủ Vàng!' };
      }
      this.state.profile.coins -= cfg.priceCoins;
    }

    this.state.feedInventory[cfg.id] = (this.state.feedInventory[cfg.id] ?? 0) + added;
    this.save();
    return { ok: true, added, name: cfg.name };
  }

  public feedAnimal(animalInstanceId: string): boolean {
    const animal = this.state.animals.find(a => a.id === animalInstanceId);
    const config = ANIMALS_CONFIG.find(c => c.id === animal?.animalId);
    if (!animal || !config || animal.fed) return false;

    const maxHarvests = animal.maxHarvests ?? getAnimalMaxHarvests(animal.animalId);
    if ((animal.harvestCount ?? 0) >= maxHarvests) {
      return false; // Already reached end of by-product cycle — ready for Xuất chuồng
    }

    const feedId = getRequiredFeedForAnimal(config.id);
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const available = this.state.feedInventory[feedId] ?? 0;
    if (available <= 0) return false;
    if (!this.consumeEnergy(2, false)) return false;

    this.state.feedInventory[feedId] = available - 1;
    const zoneId = getBarnZoneForAnimal(config.id);
    const hasMessInZone = (this.state.barnMesses ?? []).some(m => m.zoneId === zoneId);
    const effectiveDurationSec = hasMessInZone
      ? Math.round(config.productionTime * 1.15) // Dirt/bugs gently slow growth by 15%
      : config.productionTime;
    animal.fed = true;
    animal.fedAt = Date.now();
    animal.readyAt = Date.now() + effectiveDurationSec * 1000;
    animal.readyToCollect = false;

    // Advance livestock lifecycle (Con non -> Trưởng thành)
    const adultReq = getAnimalAdultFeedsRequired(config.id);
    const prevStage = animal.growthStage ?? 'baby';
    const nextGrowthFeeds = Math.max(animal.harvestCount ?? 0, animal.growthFeedCount ?? 0) + 1;
    animal.growthFeedCount = nextGrowthFeeds;
    if (nextGrowthFeeds >= adultReq) {
      animal.growthStage = 'adult';
      if (prevStage !== 'adult') {
        this.addFarmLog(
          'system',
          config.icon,
          `${animal.name} đã trưởng thành! Có thể Xuất chuồng nhận Vàng + ${config.meatName ?? 'Thịt'}!`
        );
      }
    } else {
      animal.growthStage = 'baby';
    }

    this.updateDailyQuestProgress('feed_animal', 1, config.id);
    this.save();
    return true;
  }

  public feedPondFish(): {
    ok: boolean;
    reason?: string;
    boostedCount: number;
    xpGained: number;
    xpRemainingToday: number;
  } {
    const MAX_DAILY_XP_FEEDS = 5;
    if (this.state.profile.level < POND_UNLOCK_LEVEL) {
      return {
        ok: false,
        reason: `Ao cá mở khóa ở Cấp ${POND_UNLOCK_LEVEL}!`,
        boostedCount: 0,
        xpGained: 0,
        xpRemainingToday: 0,
      };
    }
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const pellets = this.state.feedInventory.fish_pellet ?? 0;
    if (pellets <= 0) {
      return { ok: false, reason: 'no_feed', boostedCount: 0, xpGained: 0, xpRemainingToday: 0 };
    }
    if (this.state.fishPond.length === 0) {
      return {
        ok: false,
        reason: 'Ao chưa có cá để ngắm rắc cám!',
        boostedCount: 0,
        xpGained: 0,
        xpRemainingToday: 0,
      };
    }

    const now = Date.now();
    const today = getTodayDateStr();
    if (this.state.pondFeedDate !== today) {
      this.state.pondFeedDate = today;
      this.state.pondFeedCount = 0;
    }

    this.state.feedInventory.fish_pellet = pellets - 1;
    // Visual play/fullness indicator only — NEVER alters readyAt / growthTime
    const visualFedUntil = now + 2 * 60 * 1000;
    this.state.fishPond.forEach(fish => {
      fish.fed = true;
      fish.fedUntil = visualFedUntil;
    });

    const usedToday = this.state.pondFeedCount ?? 0;
    let xpGained = 0;
    if (usedToday < MAX_DAILY_XP_FEEDS) {
      xpGained = 5;
      this.state.pondFeedCount = usedToday + 1;
      this.addXp(xpGained);
    }
    const xpRemainingToday = Math.max(0, MAX_DAILY_XP_FEEDS - (this.state.pondFeedCount ?? 0));
    this.updateDailyQuestProgress('feed_pond', 1);
    this.save();
    return {
      ok: true,
      boostedCount: this.state.fishPond.length,
      xpGained,
      xpRemainingToday,
    };
  }

  public isGoldenFishBuffActive(now = Date.now()): boolean {
    return typeof this.state.goldenFishBuffUntil === 'number' && this.state.goldenFishBuffUntil > now;
  }

  public useGoldenFishFeed(): {
    ok: boolean;
    reason?: string;
    boostedCount: number;
    xpGained: number;
    buffUntil?: number;
  } {
    if (this.state.profile.level < POND_UNLOCK_LEVEL) {
      return {
        ok: false,
        reason: `Ao cá mở khóa ở Cấp ${POND_UNLOCK_LEVEL}!`,
        boostedCount: 0,
        xpGained: 0,
      };
    }
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const qty = this.state.feedInventory.golden_fish_feed ?? 0;
    if (qty <= 0) {
      return {
        ok: false,
        reason: 'Bạn chưa có Cám cá Vàng! Hãy xay tại Xưởng Thức Ăn nhé.',
        boostedCount: 0,
        xpGained: 0,
      };
    }
    const now = Date.now();
    this.state.feedInventory.golden_fish_feed = qty - 1;
    const visualFedUntil = now + 10 * 60 * 1000;
    let boostedCount = 0;
    this.state.fishPond.forEach(fish => {
      fish.fed = true;
      fish.fedUntil = visualFedUntil;
      if (!fish.readyToCollect) {
        const remainMs = Math.max(0, fish.readyAt - now);
        if (remainMs > 0) {
          fish.readyAt = now + Math.round(remainMs * 0.8); // +20% faster growth
          if (fish.readyAt <= now + 1000) {
            fish.readyToCollect = true;
          }
          boostedCount += 1;
        }
      }
    });
    const buffDurationMs = 2 * 60 * 60 * 1000; // 2 hours
    const baseBuff = Math.max(now, this.state.goldenFishBuffUntil ?? now);
    // Cap stacking to 6 hours so players stay balanced
    this.state.goldenFishBuffUntil = Math.min(now + 6 * 60 * 60 * 1000, baseBuff + buffDurationMs);

    const xpGained = 12;
    this.addXp(xpGained);
    this.updateDailyQuestProgress('feed_pond', 1);
    this.addFarmLog(
      'system',
      '✨',
      `Đã rắc Cám cá Vàng! Cá lớn nhanh +20% và +15% cơ hội câu cá hiếm.`
    );
    this.save(true);
    return {
      ok: true,
      boostedCount,
      xpGained,
      buffUntil: this.state.goldenFishBuffUntil,
    };
  }

  public cleanPondAlgae(): { ok: boolean; cleaned: number; xpBonus: number; reason?: string } {
    if (this.state.profile.level < POND_UNLOCK_LEVEL) {
      return { ok: false, cleaned: 0, xpBonus: 0 };
    }
    const cleaned = Math.round(this.state.pondAlgae ?? 0);
    if (cleaned < 5) {
      return { ok: false, cleaned, xpBonus: 0 };
    }
    if (!this.consumeEnergy(2, false)) {
      return { ok: false, cleaned: 0, xpBonus: 0, reason: 'no_energy' };
    }
    this.state.pondAlgae = 0;
    const xpBonus = cleaned >= 15 ? 5 : 0;
    if (xpBonus > 0) {
      this.addXp(xpBonus);
    }
    this.save();
    return { ok: true, cleaned, xpBonus };
  }

  public feedPetFromStock(foodId: 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate'): { ok: boolean; reason?: string; guardHours?: number; xpBonus?: number; name?: string } {
    const cfg = FEEDS_CONFIG.find(f => f.id === foodId && f.category === 'pet');
    if (!cfg) return { ok: false, reason: 'Thức ăn không hợp lệ!' };
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const available = this.state.feedInventory[foodId] ?? 0;
    if (available <= 0) return { ok: false, reason: 'no_feed' };

    const now = Date.now();
    this.state.feedInventory[foodId] = available - 1;
    const hoursMs = (cfg.guardHours ?? 1) * 3600 * 1000;
    const baseTime = Math.max(now, this.state.guardDog.guardUntil ?? now);
    this.state.guardDog.guardUntil = baseTime + hoursMs;
    this.state.guardDog.foodLevel = 100;
    this.state.guardDog.isGuarding = true;
    this.state.guardDog.lastFedAt = now;
    if (cfg.xpBonus && cfg.xpBonus > 0) {
      this.addXp(cfg.xpBonus);
    }
    this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + 6);
    this.updateDailyQuestProgress('pet_feed', 1);
    this.save();
    return { ok: true, guardHours: cfg.guardHours, xpBonus: cfg.xpBonus, name: cfg.name };
  }

  public collectAnimal(animalInstanceId: string): {
    produceName: string;
    icon: string;
    count: number;
    xp: number;
    retired: boolean;
    animalName: string;
    harvestCount: number;
    maxHarvests: number;
  } | null {
    const idx = this.state.animals.findIndex(a => a.id === animalInstanceId);
    const animal = idx >= 0 ? this.state.animals[idx] : undefined;
    const config = ANIMALS_CONFIG.find(c => c.id === animal?.animalId);
    if (!animal || !config || !animal.readyToCollect) return null;

    const count = 1;
    // Add product to inventory
    const existing = this.state.inventory.find(i => i.type === 'product' && i.itemId === config.produceName);
    if (existing) {
      existing.quantity += count;
    } else {
      this.state.inventory.push({
        id: `prod_${Date.now()}`,
        type: 'product',
        itemId: config.produceName,
        name: config.produceName,
        icon: config.produceIcon,
        quantity: count,
      });
    }

    const eventBuffs = this.getActiveEventBuffs();
    this.addXp(Math.round(config.xpReward * eventBuffs.animalXpMult));

    const maxHarvests = animal.maxHarvests ?? getAnimalMaxHarvests(animal.animalId);
    const nextHarvestCount = Math.min(maxHarvests, (animal.harvestCount ?? 0) + 1);
    const reachedMax = nextHarvestCount >= maxHarvests;
    const animalName = animal.name;

    // Keep the animal in the pen as Trưởng thành so player actively clicks "Xuất chuồng" for Gold + Meat + XP!
    animal.harvestCount = nextHarvestCount;
    animal.maxHarvests = maxHarvests;
    animal.growthFeedCount = Math.max(animal.growthFeedCount ?? 0, nextHarvestCount);
    if (animal.growthFeedCount >= getAnimalAdultFeedsRequired(animal.animalId) || reachedMax) {
      animal.growthStage = 'adult';
    }
    animal.fed = false;
    animal.readyToCollect = false;
    animal.readyAt = null;
    const retired = reachedMax;

    if (reachedMax) {
      this.addFarmLog(
        'harvest',
        config.icon,
        `${animalName} đã hoàn thành đủ ${maxHarvests} lượt phụ phẩm — sẵn sàng Xuất chuồng nhận Vàng + ${config.meatName ?? 'Thịt'}!`
      );
    }

    this.recordCollection('animal', config.id, 1);
    this.updateMissionProgress('feed', 1);
    this.updateDailyQuestProgress('collect_animal', 1, config.id);

    this.save();
    return {
      produceName: config.produceName,
      icon: config.produceIcon,
      count,
      xp: config.xpReward,
      retired,
      animalName,
      harvestCount: nextHarvestCount,
      maxHarvests,
    };
  }

  public buySeed(cropId: string, quantity: number): boolean {
    const crop = CROPS_CONFIG.find(c => c.id === cropId);
    if (!crop) return false;
    const totalCost = crop.seedPrice * quantity;
    if (this.state.profile.coins < totalCost) return false;

    this.state.profile.coins -= totalCost;
    const existing = this.state.inventory.find(i => i.type === 'seed' && i.itemId === cropId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.state.inventory.push({
        id: `seed_${cropId}_${Date.now()}`,
        type: 'seed',
        itemId: cropId,
        name: `Hạt giống ${crop.name}`,
        icon: crop.icon,
        quantity,
      });
    }

    this.save();
    return true;
  }

  public getBarnZoneLevel(zoneId: BarnZoneId): 1 | 2 | 3 {
    const raw = this.state.barnLevels?.[zoneId] ?? 1;
    return Math.min(3, Math.max(1, Math.floor(raw))) as 1 | 2 | 3;
  }

  public getBarnZoneCapacity(zoneId: BarnZoneId): number {
    return getBarnCapacityForLevel(this.getBarnZoneLevel(zoneId));
  }

  public upgradeBarnZone(zoneId: BarnZoneId): { ok: boolean; newLevel?: number; newCapacity?: number; reason?: string } {
    const curLevel = this.getBarnZoneLevel(zoneId);
    if (curLevel >= 3) {
      return { ok: false, reason: 'Chuồng đã đạt cấp tối đa (Lv.3 · 12 con)!' };
    }
    const nextTier = BARN_CAPACITY_TIERS.find(t => t.level === curLevel + 1);
    if (!nextTier) {
      return { ok: false, reason: 'Không tìm thấy mốc nâng cấp.' };
    }
    if (this.state.profile.coins < nextTier.upgradeCoins) {
      return { ok: false, reason: `Cần ${nextTier.upgradeCoins.toLocaleString()} Vàng để nâng cấp chuồng!` };
    }
    this.state.profile.coins -= nextTier.upgradeCoins;
    this.state.barnLevels = {
      ...(this.state.barnLevels ?? {}),
      [zoneId]: nextTier.level,
    };
    this.addFarmLog('system', '🏠', `Đã nâng cấp chuồng lên Lv.${nextTier.level} (sức chứa ${nextTier.capacity} con).`);
    this.save(true);
    return { ok: true, newLevel: nextTier.level, newCapacity: nextTier.capacity };
  }

  public petBarnAnimal(animalInstanceId: string): {
    ok: boolean;
    xp?: number;
    timeSavedSec?: number;
    reason?: string;
    cooldownRemainSec?: number;
  } {
    const animal = this.state.animals.find(a => a.id === animalInstanceId);
    if (!animal) return { ok: false, reason: 'Không tìm thấy vật nuôi!' };
    const now = Date.now();
    const cooldownMs = 2 * 60 * 60 * 1000; // 2 giờ/con
    if (typeof animal.pettedAt === 'number' && now - animal.pettedAt < cooldownMs) {
      const remainSec = Math.ceil((cooldownMs - (now - animal.pettedAt)) / 1000);
      return { ok: false, cooldownRemainSec: remainSec, reason: 'Bé vừa được vuốt ve rồi, quay lại sau nhé!' };
    }
    animal.pettedAt = now;
    let timeSavedSec = 0;
    if (animal.fed && !animal.readyToCollect && typeof animal.readyAt === 'number' && animal.readyAt > now) {
      const remMs = animal.readyAt - now;
      const trimMs = Math.min(remMs, Math.max(10000, Math.round(remMs * 0.2)));
      animal.readyAt = now + Math.max(0, remMs - trimMs);
      timeSavedSec = Math.round(trimMs / 1000);
      if (animal.readyAt <= now) {
        animal.readyToCollect = true;
      }
    }
    const xp = 10;
    this.addXp(xp);
    this.save();
    return { ok: true, xp, timeSavedSec };
  }

  public getRemainingBreedsToday(zoneId: BarnZoneId): number {
    const today = getTodayDateStr();
    if (this.state.dailyBreedDate !== today) return MAX_DAILY_BREEDS_PER_ZONE;
    const used = this.state.dailyBreedCount?.[zoneId] ?? 0;
    return Math.max(0, MAX_DAILY_BREEDS_PER_ZONE - used);
  }

  public startBreeding(params: {
    zoneId: BarnZoneId;
    parentAId: string;
    parentBId?: string;
    friendUid?: string;
    friendName?: string;
    friendParentId?: string;
    friendParentName?: string;
    friendParentAnimalId?: string;
    friendParentVariantId?: string;
  }): {
    ok: boolean;
    job?: BreedingJob;
    remainingToday?: number;
    reason?: string;
  } {
    const {
      zoneId,
      parentAId,
      parentBId,
      friendUid,
      friendName,
      friendParentId,
      friendParentName,
      friendParentAnimalId,
      friendParentVariantId,
    } = params;

    const today = getTodayDateStr();
    if (this.state.dailyBreedDate !== today) {
      this.state.dailyBreedDate = today;
      this.state.dailyBreedCount = {};
    }
    if (!this.state.dailyBreedCount) this.state.dailyBreedCount = {};

    const used = this.state.dailyBreedCount[zoneId] ?? 0;
    if (used >= MAX_DAILY_BREEDS_PER_ZONE) {
      return { ok: false, remainingToday: 0, reason: 'Chuồng này đã hết 2 lượt lai giống hôm nay!' };
    }

    const parentA = this.state.animals.find(a => a.id === parentAId);
    if (!parentA || getBarnZoneForAnimal(parentA.animalId) !== zoneId) {
      return { ok: false, reason: 'Hãy chọn 1 con vật trưởng thành trong chuồng của bạn!' };
    }
    const isAdult = (a: FarmAnimal) => {
      const req = getAnimalAdultFeedsRequired(a.animalId);
      const gf = Math.max(a.harvestCount ?? 0, a.growthFeedCount ?? (a.growthStage === 'adult' ? req : 0));
      return a.growthStage === 'adult' || gf >= req;
    };
    if (!isAdult(parentA)) {
      return { ok: false, reason: `${parentA.name} chưa trưởng thành 100%!` };
    }

    let finalParentBId = '';
    let finalParentBName = '';
    let parentBVariantRarity: AnimalVariantRarity | undefined;

    if (friendUid && friendParentAnimalId) {
      finalParentBId = friendParentId ?? `friend_${friendUid}_${friendParentAnimalId}`;
      finalParentBName = friendParentName ?? `Thú của ${friendName ?? 'bạn bè'}`;
      parentBVariantRarity = friendParentVariantId
        ? getAnimalVariant(friendParentVariantId)?.rarity
        : undefined;
    } else {
      if (!parentBId || parentBId === parentAId) {
        return { ok: false, reason: 'Hãy chọn 2 con vật khác nhau để ghép đôi!' };
      }
      const parentB = this.state.animals.find(a => a.id === parentBId);
      if (!parentB || getBarnZoneForAnimal(parentB.animalId) !== zoneId) {
        return { ok: false, reason: 'Không tìm thấy con vật thứ 2 cùng chuồng!' };
      }
      if (!isAdult(parentB)) {
        return { ok: false, reason: `${parentB.name} chưa trưởng thành 100%!` };
      }
      finalParentBId = parentB.id;
      finalParentBName = parentB.name;
      parentBVariantRarity =
        parentB.variantRarity ?? getAnimalVariant(parentB.variantId)?.rarity;
    }

    const cap = this.getBarnZoneCapacity(zoneId);
    const currentCount = this.state.animals.filter(a => getBarnZoneForAnimal(a.animalId) === zoneId).length;
    const pendingJobs = (this.state.breedingJobs ?? []).filter(j => j.zoneId === zoneId).length;
    if (currentCount + pendingJobs >= cap) {
      return {
        ok: false,
        reason: `Chuồng đã đầy (${currentCount}/${cap} con)! Hãy xuất chuồng bớt hoặc nâng cấp chuồng nhé.`,
      };
    }

    const breedCfg = BARN_BREED_CONFIG[zoneId];
    if (this.state.profile.coins < breedCfg.feeCoins) {
      return { ok: false, reason: `Cần ${breedCfg.feeCoins.toLocaleString()} Vàng để lai giống!` };
    }
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const feedHave = this.state.feedInventory[breedCfg.feedId] ?? 0;
    if (feedHave < 1) {
      const feedName = FEEDS_CONFIG.find(f => f.id === breedCfg.feedId)?.shortName ?? 'thức ăn';
      return { ok: false, reason: `Cần ít nhất 1 túi ${feedName} từ Xưởng Thức Ăn!` };
    }

    // Deduct costs
    this.state.profile.coins -= breedCfg.feeCoins;
    this.state.feedInventory[breedCfg.feedId] = feedHave - 1;
    this.state.dailyBreedCount[zoneId] = used + 1;

    const parentARarity =
      parentA.variantRarity ?? getAnimalVariant(parentA.variantId)?.rarity;
    const hasRareParent =
      parentARarity === 'rare' ||
      parentARarity === 'mythic' ||
      parentBVariantRarity === 'rare' ||
      parentBVariantRarity === 'mythic';

    const rolled = rollAnimalVariant(zoneId, hasRareParent);
    const now = Date.now();
    const job: BreedingJob = {
      id: `breed_${now}_${Math.random().toString(36).slice(2, 6)}`,
      zoneId,
      parentAId: parentA.id,
      parentAName: parentA.name,
      parentBId: finalParentBId,
      parentBName: finalParentBName,
      friendUid: friendUid ?? null,
      friendName: friendName ?? null,
      offspringAnimalId: rolled.baseAnimalId,
      variantId: rolled.id,
      variantName: rolled.name,
      variantRarity: rolled.rarity,
      startedAt: now,
      finishAt: now + breedCfg.durationMinutes * 60 * 1000,
    };

    this.state.breedingJobs = [...(this.state.breedingJobs ?? []), job];

    // If co-breeding at a real friend's barn, send +50 Gold mail notification (never removes their animal!)
    if (friendUid && !isLegacyBotId(friendUid)) {
      const myId = this.getCurrentUserId();
      const mail: MailItem = {
        id: `mail_breed_${now}_${Math.random().toString(36).slice(2, 6)}`,
        fromId: myId,
        fromName: this.state.profile.name,
        fromLevel: this.state.profile.level,
        fromAvatar: this.state.profile.avatar,
        fromAvatarConfig: this.state.avatarConfig,
        toId: friendUid,
        type: 'message',
        title: `💕 ${this.state.profile.name} đã ghép ké chuồng bạn!`,
        content: `Mình vừa ghép đôi ké với bé ${finalParentBName} nhà bạn. Gửi tặng bạn 50 Vàng cảm ơn nhé!`,
        payload: { kind: 'gift', coinsGift: 50, rewardHint: '+50 Vàng' },
        status: 'unread',
        createdAt: now,
      };
      this.dispatchMail(mail);
    }

    this.addFarmLog(
      'system',
      '🥚',
      friendName
        ? `Đang ấp giống lai cùng chuồng bạn ${friendName} (${breedCfg.durationMinutes} phút).`
        : `Đang ấp giống lai từ ${parentA.name} & ${finalParentBName} (${breedCfg.durationMinutes} phút).`
    );
    this.save(true);
    return {
      ok: true,
      job,
      remainingToday: Math.max(0, MAX_DAILY_BREEDS_PER_ZONE - (used + 1)),
    };
  }

  public claimBreedingJob(jobId: string): {
    ok: boolean;
    animal?: FarmAnimal;
    isNewVariant?: boolean;
    isRareOrMythic?: boolean;
    reason?: string;
  } {
    const jobs = this.state.breedingJobs ?? [];
    const idx = jobs.findIndex(j => j.id === jobId);
    if (idx === -1) return { ok: false, reason: 'Không tìm thấy ổ ấp giống!' };
    const job = jobs[idx];
    if (Date.now() < job.finishAt) {
      return { ok: false, reason: 'Bé chưa sẵn sàng nở, đợi thêm chút nhé!' };
    }

    const cap = this.getBarnZoneCapacity(job.zoneId);
    const currentCount = this.state.animals.filter(a => getBarnZoneForAnimal(a.animalId) === job.zoneId).length;
    if (currentCount >= cap) {
      return {
        ok: false,
        reason: `Chuồng đang đầy (${currentCount}/${cap})! Hãy xuất chuồng bớt hoặc nâng cấp chuồng để đón bé mới.`,
      };
    }

    jobs.splice(idx, 1);
    this.state.breedingJobs = [...jobs];

    const maxHarvests = getAnimalMaxHarvests(job.offspringAnimalId);
    const newAnimal: FarmAnimal = {
      id: `animal_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      animalId: job.offspringAnimalId,
      name: job.variantName,
      fed: false,
      fedAt: null,
      readyToCollect: false,
      readyAt: null,
      harvestCount: 0,
      maxHarvests,
      growthFeedCount: 0,
      growthStage: 'baby',
      variantId: job.variantId,
      variantName: job.variantName,
      variantRarity: job.variantRarity,
      bredFromFriend: job.friendName ?? null,
    };

    this.state.animals.push(newAnimal);
    this.ensureCollectionDiscovered('animal', job.offspringAnimalId);

    if (!Array.isArray(this.state.unlockedAnimalVariants)) {
      this.state.unlockedAnimalVariants = [];
    }
    const isNewVariant = !this.state.unlockedAnimalVariants.includes(job.variantId);
    if (isNewVariant) {
      this.state.unlockedAnimalVariants.push(job.variantId);
    }

    const isRareOrMythic = job.variantRarity === 'rare' || job.variantRarity === 'mythic';
    this.addXp(isRareOrMythic ? 45 : 18);

    // Highlight Rare / Mythic hatches on farmLogs & Social Pulse ticker!
    if (isRareOrMythic) {
      const icon = job.variantRarity === 'mythic' ? '👑' : '✨';
      this.addFarmLog(
        'event',
        icon,
        `${this.state.profile.name} vừa lai tạo thành công ${job.variantName}!`
      );
    } else {
      this.addFarmLog(
        'system',
        '🐣',
        `Bé ${job.variantName} đã chào đời trong chuồng!`
      );
    }

    this.save(true);
    return { ok: true, animal: newAnimal, isNewVariant, isRareOrMythic };
  }

  public ensureBarnMesses(zoneId?: BarnZoneId): BarnMess[] {
    if (!Array.isArray(this.state.barnMesses)) {
      this.state.barnMesses = [];
    }
    const now = Date.now();
    const cooldownMs = 90 * 1000; // Spawn gently at most every 90s
    const zones: BarnZoneId[] = zoneId ? [zoneId] : ['poultry', 'rabbit', 'pig', 'livestock'];
    let changed = false;

    if (!this.state.lastBarnMessSpawnAt || now - this.state.lastBarnMessSpawnAt >= cooldownMs) {
      for (const z of zones) {
        const hasAnimals = this.state.animals.some(a => getBarnZoneForAnimal(a.animalId) === z);
        if (!hasAnimals) continue;
        const countInZone = this.state.barnMesses.filter(m => m.zoneId === z).length;
        if (countInZone < 2) {
          const kind: 'mud' | 'bug' = Math.random() > 0.45 ? 'mud' : 'bug';
          this.state.barnMesses.push({
            id: `mess_${now}_${z}_${Math.random().toString(36).slice(2, 5)}`,
            zoneId: z,
            kind,
            x: 18 + Math.round(Math.random() * 64),
            y: 54 + Math.round(Math.random() * 24),
            createdAt: now,
          });
          changed = true;
        }
      }
      if (changed) {
        this.state.lastBarnMessSpawnAt = now;
        this.save();
      }
    }
    return this.state.barnMesses;
  }

  public cleanBarnMess(messId: string): { ok: boolean; xp?: number; kind?: 'mud' | 'bug' } {
    const list = this.state.barnMesses ?? [];
    const idx = list.findIndex(m => m.id === messId);
    if (idx === -1) return { ok: false };
    const [removed] = list.splice(idx, 1);
    this.state.barnMesses = [...list];
    const xp = 5 + Math.floor(Math.random() * 6); // +5..10 XP
    this.addXp(xp);
    this.save();
    return { ok: true, xp, kind: removed.kind };
  }

  public claimVariantZoneReward(zoneId: BarnZoneId): {
    ok: boolean;
    coins?: number;
    gems?: number;
    reason?: string;
  } {
    const variants = getAnimalVariantsForZone(zoneId);
    const unlocked = new Set(this.state.unlockedAnimalVariants ?? []);
    const claimed = new Set(this.state.claimedVariantZoneRewards ?? []);
    if (claimed.has(zoneId)) {
      return { ok: false, reason: 'Bạn đã nhận thưởng sưu tầm chuồng này rồi!' };
    }
    if (!variants.every(v => unlocked.has(v.id))) {
      return { ok: false, reason: 'Hãy mở khóa đủ 100% biến thể của chuồng này trước nhé!' };
    }
    const cfg = BARN_BREED_CONFIG[zoneId];
    this.state.profile.coins += cfg.codexRewardCoins;
    this.state.profile.gems += cfg.codexRewardGems;
    this.state.claimedVariantZoneRewards = [...Array.from(claimed), zoneId];
    this.addFarmLog(
      'event',
      '🏆',
      `Hoàn tất 100% Sổ tay biến thể (${cfg.codexRewardCoins} 🪙, +${cfg.codexRewardGems} 💎)!`
    );
    this.save(true);
    return { ok: true, coins: cfg.codexRewardCoins, gems: cfg.codexRewardGems };
  }

  public getRemainingFriendBarnHelpsToday(): number {
    const today = getTodayDateStr();
    if (this.state.friendBarnHelpDate !== today) return MAX_DAILY_FRIEND_BARN_HELPS;
    return Math.max(0, MAX_DAILY_FRIEND_BARN_HELPS - (this.state.friendBarnHelpCount ?? 0));
  }

  public helpFriendBarn(
    friendUid: string,
    kind: 'clean' | 'bug'
  ): {
    ok: boolean;
    coins: number;
    xp: number;
    remainingToday: number;
    reason?: string;
  } {
    const farm = this.getFriendFarm(friendUid);
    if (!farm) {
      return { ok: false, coins: 0, xp: 0, remainingToday: 0, reason: 'Không tìm thấy chuồng của bạn này.' };
    }
    const today = getTodayDateStr();
    if (this.state.friendBarnHelpDate !== today) {
      this.state.friendBarnHelpDate = today;
      this.state.friendBarnHelpCount = 0;
    }
    const used = this.state.friendBarnHelpCount ?? 0;
    if (used >= MAX_DAILY_FRIEND_BARN_HELPS) {
      return {
        ok: false,
        coins: 0,
        xp: 0,
        remainingToday: 0,
        reason: `Bạn đã dùng hết ${MAX_DAILY_FRIEND_BARN_HELPS} lượt phụ giúp chuồng bạn bè hôm nay!`,
      };
    }

    this.state.friendBarnHelpCount = used + 1;
    const remainingToday = Math.max(0, MAX_DAILY_FRIEND_BARN_HELPS - this.state.friendBarnHelpCount);
    const coins = 20;
    const xp = 15;
    this.state.profile.coins += coins;
    this.addXp(xp);
    this.state.friendHelpCount = (this.state.friendHelpCount ?? 0) + 1;
    this.updateDailyQuestProgress('help_friend', 1);
    this.updateDailyQuestProgress('earn_gold', coins);

    if (!isLegacyBotId(farm.uid)) {
      const myId = this.getCurrentUserId();
      const actionText = kind === 'clean' ? 'dọn chuồng hộ' : 'bắt bọ giúp chuồng';
      const icon = kind === 'clean' ? '🧹' : '🐞';
      const mail: MailItem = {
        id: `mail_barnhelp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        fromId: myId,
        fromName: this.state.profile.name,
        fromLevel: this.state.profile.level,
        fromAvatar: this.state.profile.avatar,
        fromAvatarConfig: this.state.avatarConfig,
        toId: farm.uid,
        type: 'message',
        title: `${icon} ${this.state.profile.name} đã ${actionText}!`,
        content: `Mình vừa ghé thăm và ${actionText} nhà bạn. Gửi tặng bạn 20 Vàng nhé!`,
        payload: { kind: 'gift', coinsGift: 20, rewardHint: '+20 Vàng' },
        status: 'unread',
        createdAt: Date.now(),
      };
      this.dispatchMail(mail);
    }

    this.addFarmLog(
      'help',
      kind === 'clean' ? '🧹' : '🐞',
      `Đã ${kind === 'clean' ? 'dọn chuồng hộ' : 'bắt bọ giúp'} nhà ${farm.name} (+${coins} 🪙, +${xp} XP).`
    );
    this.save(true);
    return { ok: true, coins, xp, remainingToday };
  }

  public buyAnimal(animalId: string): boolean {
    const config = ANIMALS_CONFIG.find(c => c.id === animalId);
    if (!config || this.state.profile.coins < config.buyPrice) return false;
    if (this.state.profile.level < config.requiredLevel) return false;
    const zoneId = getBarnZoneForAnimal(animalId);
    const currentInZone = this.state.animals.filter(a => getBarnZoneForAnimal(a.animalId) === zoneId).length;
    const cap = this.getBarnZoneCapacity(zoneId);
    if (currentInZone >= cap) return false;

    this.state.profile.coins -= config.buyPrice;
    const maxHarvests = getAnimalMaxHarvests(animalId);
    this.state.animals.push({
      id: `animal_${Date.now()}`,
      animalId,
      name: `${config.name} #${this.state.animals.length + 1}`,
      fed: false,
      fedAt: null,
      readyToCollect: false,
      readyAt: null,
      harvestCount: 0,
      maxHarvests,
      growthFeedCount: 0,
      growthStage: 'baby',
    });

    this.ensureCollectionDiscovered('animal', animalId);
    this.updateAchievementProgress('a3', 1);
    this.save();
    return true;
  }

  public sellAnimal(animalInstanceId: string): {
    ok: boolean;
    name?: string;
    isAdult?: boolean;
    refund?: number;
    meatName?: string;
    meatIcon?: string;
    meatQty?: number;
    xpReward?: number;
    buyPrice?: number;
    loss?: number;
    profitMultiplier?: number;
    remainingHarvests?: number;
    maxHarvests?: number;
    reason?: string;
  } {
    const idx = this.state.animals.findIndex(a => a.id === animalInstanceId);
    if (idx === -1) {
      return { ok: false, reason: 'Không tìm thấy vật nuôi!' };
    }
    const animal = this.state.animals[idx];
    const config = ANIMALS_CONFIG.find(c => c.id === animal.animalId);
    if (!config) {
      return { ok: false, reason: 'Loài vật nuôi không hợp lệ!' };
    }
    const maxHarvests = animal.maxHarvests ?? getAnimalMaxHarvests(animal.animalId);
    const harvestCount = animal.harvestCount ?? 0;
    const payout = getAnimalMarketPayout(
      animal.animalId,
      harvestCount,
      animal.growthFeedCount ?? (animal.growthStage === 'adult' ? getAnimalAdultFeedsRequired(animal.animalId) : harvestCount),
      animal.variantId
    );
    const remainingHarvests = Math.max(0, maxHarvests - harvestCount);

    // Remove the barn livestock animal (NEVER touches guardDog / ownedPets!)
    this.state.animals.splice(idx, 1);
    this.state.profile.coins += payout.marketCoins;

    if (payout.isAdult && payout.meatQty > 0) {
      // Add Meat product to inventory
      const existingMeat = this.state.inventory.find(
        i => i.type === 'product' && i.itemId === payout.meatName
      );
      if (existingMeat) {
        existingMeat.quantity += payout.meatQty;
      } else {
        this.state.inventory.push({
          id: `meat_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          type: 'product',
          itemId: payout.meatName,
          name: payout.meatName,
          icon: payout.meatIcon,
          quantity: payout.meatQty,
        });
      }
      if (payout.xpReward > 0) {
        this.addXp(payout.xpReward);
      }
      this.updateDailyQuestProgress('market_animal', 1, config.id);
      this.addFarmLog(
        'harvest',
        payout.meatIcon,
        `Xuất chuồng ${animal.name}: +${payout.marketCoins.toLocaleString()} 🪙 + ${payout.meatQty} ${payout.meatName} (+${payout.xpReward} XP)!`
      );
    } else {
      this.addFarmLog(
        'system',
        config.icon,
        `Bán sớm ${animal.name} (chưa trưởng thành): +${payout.marketCoins.toLocaleString()} 🪙.`
      );
    }

    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.save(true);
    return {
      ok: true,
      name: animal.name,
      isAdult: payout.isAdult,
      refund: payout.marketCoins,
      meatName: payout.meatName,
      meatIcon: payout.meatIcon,
      meatQty: payout.meatQty,
      xpReward: payout.xpReward,
      buyPrice: config.buyPrice,
      loss: payout.isAdult ? 0 : Math.max(0, config.buyPrice - payout.marketCoins),
      profitMultiplier: payout.profitMultiplier,
      remainingHarvests,
      maxHarvests,
    };
  }

  public unlockPlot(plotId: number): boolean {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || plot.isUnlocked) return false;
    if (plot.requiredLevel && this.state.profile.level < plot.requiredLevel) return false;
    if (this.state.profile.coins < plot.unlockCost) return false;

    this.state.profile.coins -= plot.unlockCost;
    plot.isUnlocked = true;
    plot.tilled = false;
    this.save();
    return true;
  }

  public getInventoryItemUnitPrice(item: InventoryItem): number {
    if (item.type === 'crop') {
      const crop = CROPS_CONFIG.find(c => c.id === item.itemId);
      if (crop) return crop.sellPrice;
    } else if (item.type === 'product') {
      const prod = ANIMALS_CONFIG.find(a => a.produceName === item.itemId || a.produceName === item.name);
      const meat = ANIMAL_MEAT_PRICE_MAP[item.itemId] ?? ANIMAL_MEAT_PRICE_MAP[item.name];
      const fish = FISH_CONFIG.find(f => f.id === item.itemId || f.name === item.name);
      const recipe = PROCESSING_RECIPES.find(r => r.id === item.itemId || r.name === item.name);
      if (prod) return prod.produceSellPrice;
      if (meat) return meat.price;
      if (item.itemId === 'Nấm cục' || item.name === 'Nấm cục') return 340;
      if (item.itemId === 'Nấm thông rừng' || item.name === 'Nấm thông rừng') return 430;
      if (fish) return fish.sellPrice;
      if (recipe) {
        return item.quality === 'premium' ? Math.round(recipe.sellPrice * 1.2) : recipe.sellPrice;
      }
    } else if (item.type === 'seed') {
      const seed = CROPS_CONFIG.find(c => c.id === item.itemId);
      if (seed) return Math.floor(seed.seedPrice / 2);
    }
    return 10;
  }

  public sellInventoryItem(inventoryItemId: string, quantity: number): number {
    const item = this.state.inventory.find(i => i.id === inventoryItemId);
    if (!item || item.quantity < quantity || quantity <= 0) return 0;

    const unitPrice = this.getInventoryItemUnitPrice(item);
    const eventBuffs = this.getActiveEventBuffs();
    const goldMult = (1 + this.getPetSkillBonus('sell_gold_pct') / 100) * eventBuffs.sellGoldMult;
    const totalCoins = Math.round(unitPrice * quantity * goldMult);
    item.quantity -= quantity;
    if (item.quantity <= 0) {
      this.state.inventory = this.state.inventory.filter(i => i !== item);
    }

    this.state.profile.coins += totalCoins;
    this.updateMissionProgress('sell', quantity);
    this.updateDailyQuestProgress('earn_gold', totalCoins);
    this.updateAchievementProgress('a1', this.state.profile.coins);

    this.save();
    return totalCoins;
  }

  public sellAllInventoryByType(type: 'crop' | 'product'): { totalCoins: number; totalUnits: number; typesCount: number } {
    const targets = this.state.inventory.filter(i => i.type === type && i.quantity > 0);
    if (targets.length === 0) return { totalCoins: 0, totalUnits: 0, typesCount: 0 };

    const eventBuffs = this.getActiveEventBuffs();
    const goldMult = (1 + this.getPetSkillBonus('sell_gold_pct') / 100) * eventBuffs.sellGoldMult;
    let totalCoins = 0;
    let totalUnits = 0;
    for (const item of targets) {
      totalCoins += Math.round(this.getInventoryItemUnitPrice(item) * item.quantity * goldMult);
      totalUnits += item.quantity;
    }

    this.state.inventory = this.state.inventory.filter(i => i.type !== type);
    this.state.profile.coins += totalCoins;
    this.updateMissionProgress('sell', totalUnits);
    this.updateDailyQuestProgress('earn_gold', totalCoins);
    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.save();
    return { totalCoins, totalUnits, typesCount: targets.length };
  }

  public updateAvatarConfig(config: AvatarConfig) {
    this.state.avatarConfig = normalizeAvatarConfig(config);
    this.state.avatarCreated = true;
    this.save(true);
  }

  public buyFashionItem(
    itemId: string,
    payWith: 'coins' | 'gems' = 'coins'
  ): { ok: boolean; reason?: string; item?: FashionItemConfig } {
    const item = getFashionItem(itemId);
    if (!item) return { ok: false, reason: 'Không tìm thấy mẫu trang phục!' };
    if (this.state.ownedOutfits.includes(item.id)) {
      this.equipFashionItem(item.id);
      return { ok: true, item };
    }
    if (this.state.profile.level < item.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${item.requiredLevel} để mua món này!` };
    }
    if (payWith === 'gems') {
      const cost = item.priceGems ?? 0;
      if (cost <= 0) return { ok: false, reason: 'Món này chỉ bán bằng Vàng!' };
      if (this.state.profile.gems < cost) return { ok: false, reason: 'Không đủ Kim cương!' };
      this.state.profile.gems -= cost;
    } else {
      if (this.state.profile.coins < item.priceCoins) return { ok: false, reason: 'Không đủ Vàng!' };
      this.state.profile.coins -= item.priceCoins;
    }
    this.state.ownedOutfits = [...this.state.ownedOutfits, item.id];
    this.state.equippedOutfit = {
      ...this.state.equippedOutfit,
      [item.category]: item.id,
    };
    this.save(true);
    return { ok: true, item };
  }

  public equipFashionItem(itemId: string): boolean {
    const item = getFashionItem(itemId);
    if (!item) return false;
    if (!this.state.ownedOutfits.includes(item.id)) return false;
    this.state.equippedOutfit = {
      ...this.state.equippedOutfit,
      [item.category]: item.id,
    };
    this.save(true);
    return true;
  }

  public unequipFashionSlot(category: FashionCategory): boolean {
    const meta = FASHION_CATEGORIES.find(c => c.id === category);
    if (!meta || !meta.removable) return false;
    this.state.equippedOutfit = {
      ...this.state.equippedOutfit,
      [category]: null,
    };
    this.save(true);
    return true;
  }

  public addMarketListing(itemId: string, quantity: number, pricePerUnit: number): boolean {
    const item = this.state.inventory.find(i => i.id === itemId || i.itemId === itemId);
    if (!item || item.quantity < quantity) return false;

    item.quantity -= quantity;
    if (item.quantity <= 0) {
      this.state.inventory = this.state.inventory.filter(i => i !== item);
    }

    this.state.marketListings.unshift({
      id: `listing_${Date.now()}`,
      sellerUid: this.state.profile.uid,
      sellerName: this.state.profile.name,
      itemId: item.itemId,
      itemType: item.type === 'crop' ? 'crop' : item.type === 'product' ? 'product' : 'seed',
      itemName: item.name,
      itemIcon: item.icon,
      quantity,
      pricePerUnit,
      createdAt: Date.now(),
    });

    this.save();
    return true;
  }

  public buyMarketListing(listingId: string): boolean {
    const listing = this.state.marketListings.find(l => l.id === listingId);
    if (!listing) return false;
    const totalCost = listing.pricePerUnit * listing.quantity;
    if (this.state.profile.coins < totalCost) return false;
    if (listing.sellerUid === this.state.profile.uid) return false;

    this.state.profile.coins -= totalCost;

    // Add to buyer inventory
    const existing = this.state.inventory.find(i => i.itemId === listing.itemId);
    if (existing) {
      existing.quantity += listing.quantity;
    } else {
      this.state.inventory.push({
        id: `bought_${Date.now()}`,
        type: listing.itemType === 'seed' ? 'seed' : listing.itemType === 'crop' ? 'crop' : 'product',
        itemId: listing.itemId,
        name: listing.itemName,
        icon: listing.itemIcon,
        quantity: listing.quantity,
      });
    }

    // Remove listing
    this.state.marketListings = this.state.marketListings.filter(l => l.id !== listingId);
    this.save();
    return true;
  }

  public claimMissionReward(missionId: string): boolean {
    const mission = this.state.missions.find(m => m.id === missionId);
    if (!mission || !mission.completed || mission.claimed) return false;

    mission.claimed = true;
    this.state.profile.coins += mission.rewardCoins;
    this.addXp(mission.rewardXp);
    this.save();
    return true;
  }

  public claimAchievementReward(achId: string): boolean {
    const ach = this.state.achievements.find(a => a.id === achId);
    if (!ach || ach.progress < ach.target || ach.claimed) return false;

    ach.claimed = true;
    this.state.profile.gems += ach.rewardGems;
    if (!Array.isArray(this.state.claimedRewards)) this.state.claimedRewards = [];
    if (!this.state.claimedRewards.includes(achId)) {
      this.state.claimedRewards = [...this.state.claimedRewards, achId];
    }
    if (!this.state.exclusiveRewards) this.state.exclusiveRewards = {};

    if (achId === 'lt_streak_14' || ach.rewardPetId) {
      this.unlockExclusivePet(ach.rewardPetId || 'mini_unicorn');
    }
    if (achId === 'lt_neighbor_20') {
      this.state.exclusiveRewards.goldenWateringCan = true;
      this.state.exclusiveRewards.neighborTitle = true;
      this.addFarmLog('friend', '🚿', 'Nhận thưởng Hàng Xóm Quốc Dân: Bình Tưới Vàng (+15% tốc độ lớn cây) & Khung tên đặc biệt!');
    }
    if (achId === 'lt_chef_30') {
      this.state.exclusiveRewards.goldenOven = true;
      this.state.exclusiveRewards.chefBadge = true;
      this.addFarmLog('mail', '👨‍🍳', 'Nhận thưởng Bếp Trưởng Thượng Hạng: Lò Nướng Vàng (-15% thời gian chờ Nhà Máy) & Huy hiệu Đầu bếp!');
    }
    if (achId === 'lt_fish_10') {
      this.state.exclusiveRewards.goldenKoi = true;
      this.ensureCollectionDiscovered('fish', 'golden_koi', true);
      const koiCfg = FISH_CONFIG.find(f => f.id === 'golden_koi');
      if (koiCfg) {
        const now = Date.now();
        this.state.fishPond.push({
          id: `fish_gkoi_${now}`,
          fishId: koiCfg.id,
          name: 'Cá Koi Hoàng Kim ★',
          releasedAt: now,
          readyAt: now + koiCfg.growTime * 1000,
          readyToCollect: false,
          fed: true,
          fedUntil: now + 10 * 60 * 1000,
        });
      }
      this.addFarmLog('mail', '👑', 'Nhận thưởng Vua Sưu Tập: Cá Koi Hoàng Kim độc quyền đã được thả vào Ao Cá!');
    }

    this.save(true);
    void this.flushCloudSave(false);
    return true;
  }

  private syncPondAchievement() {
    const pondAch = this.state.achievements.find(a => a.id === 'a6');
    if (pondAch && !pondAch.claimed) {
      pondAch.progress = pondAch.target;
    }
  }

  private syncPlayerEnergy(now: number = Date.now()): boolean {
    const profile = this.state.profile;
    let changed = false;
    const maxE = getMaxEnergyForLevel(profile.level ?? 1);
    if (profile.maxEnergy !== maxE) {
      profile.maxEnergy = maxE;
      changed = true;
    }

    const storedTs =
      typeof profile.lastEnergyRegenAt === 'number' && Number.isFinite(profile.lastEnergyRegenAt)
        ? profile.lastEnergyRegenAt
        : typeof profile.lastEnergyTickAt === 'number' && Number.isFinite(profile.lastEnergyTickAt)
        ? profile.lastEnergyTickAt
        : undefined;

    if (typeof profile.energy !== 'number' || !Number.isFinite(profile.energy)) {
      profile.energy = maxE;
      profile.lastEnergyTickAt = now;
      profile.lastEnergyRegenAt = now;
      changed = true;
    } else if (profile.energy < maxE) {
      const lastTick = storedTs ?? now;
      const elapsed = Math.max(0, now - lastTick);
      const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
      if (gained > 0) {
        profile.energy = Math.min(maxE, profile.energy + gained);
        const nextTs = profile.energy >= maxE ? now : lastTick + gained * ENERGY_REGEN_MS;
        profile.lastEnergyTickAt = nextTs;
        profile.lastEnergyRegenAt = nextTs;
        changed = true;
      } else if (storedTs === undefined) {
        profile.lastEnergyTickAt = now;
        profile.lastEnergyRegenAt = now;
        changed = true;
      } else if (profile.lastEnergyTickAt !== storedTs || profile.lastEnergyRegenAt !== storedTs) {
        profile.lastEnergyTickAt = storedTs;
        profile.lastEnergyRegenAt = storedTs;
      }
    } else if (profile.energy > maxE) {
      profile.energy = maxE;
      profile.lastEnergyTickAt = now;
      profile.lastEnergyRegenAt = now;
      changed = true;
    }

    const today = getTodayDateStr();
    if (profile.snackEnergyDateStr !== today) {
      profile.snackEnergyDateStr = today;
      profile.snackEnergyUsedToday = 0;
      changed = true;
    } else if (typeof profile.snackEnergyUsedToday !== 'number' || !Number.isFinite(profile.snackEnergyUsedToday)) {
      profile.snackEnergyUsedToday = 0;
      changed = true;
    }
    return changed;
  }

  /**
   * Shared energy deduction guard used by all farm/barn/pond/restaurant actions.
   * Returns `false` and triggers the "Hết năng lượng rồi!" toast when insufficient.
   */
  public consumeEnergy(amount: number, commit = true): boolean {
    const cost = Math.max(0, Math.floor(amount));
    if (cost <= 0) return true;
    const now = Date.now();
    this.syncPlayerEnergy(now);
    const profile = this.state.profile;
    const maxE = profile.maxEnergy ?? getMaxEnergyForLevel(profile.level ?? 1);
    const current = Math.min(maxE, Math.max(0, profile.energy ?? maxE));

    if (current < cost) {
      this.notifyOutOfEnergy();
      return false;
    }

    const wasFull = current >= maxE;
    profile.energy = Math.max(0, current - cost);
    profile.maxEnergy = maxE;
    if (wasFull || typeof profile.lastEnergyRegenAt !== 'number') {
      profile.lastEnergyTickAt = now;
      profile.lastEnergyRegenAt = now;
    }
    if (commit) {
      this.save();
    }
    return true;
  }

  public getEnergyState() {
    const now = Date.now();
    this.syncPlayerEnergy(now);
    const profile = this.state.profile;
    const maxEnergy = profile.maxEnergy ?? getMaxEnergyForLevel(profile.level ?? 1);
    const energy = Math.min(maxEnergy, Math.max(0, profile.energy ?? maxEnergy));
    const lastTick = profile.lastEnergyRegenAt ?? profile.lastEnergyTickAt ?? now;
    const nextRegenSec = energy >= maxEnergy
      ? 0
      : Math.max(0, Math.ceil((ENERGY_REGEN_MS - Math.max(0, now - lastTick)) / 1000));
    const snackItems = (this.state.inventory ?? []).filter(
      i => (i.type === 'crop' || i.type === 'product') && i.quantity > 0
    );
    return {
      energy,
      maxEnergy,
      nextRegenSec,
      snackUsedToday: profile.snackEnergyUsedToday ?? 0,
      snackItems,
    };
  }

  public buyFullEnergyWithGems(): { ok: boolean; reason?: string; energy?: number; maxEnergy?: number } {
    const now = Date.now();
    this.syncPlayerEnergy(now);
    const profile = this.state.profile;
    const maxE = profile.maxEnergy ?? getMaxEnergyForLevel(profile.level ?? 1);
    const curE = profile.energy ?? maxE;
    if (curE >= maxE) {
      return { ok: false, reason: 'Năng lượng đã đầy rồi!' };
    }
    if (profile.gems < ENERGY_REFILL_GEMS) {
      return { ok: false, reason: `Không đủ ${ENERGY_REFILL_GEMS} Kim cương!` };
    }
    profile.gems -= ENERGY_REFILL_GEMS;
    profile.energy = maxE;
    profile.lastEnergyTickAt = now;
    profile.lastEnergyRegenAt = now;
    this.save();
    return { ok: true, energy: maxE, maxEnergy: maxE };
  }

  public eatSnackForEnergy(inventoryItemId: string): {
    ok: boolean;
    reason?: string;
    gained?: number;
    energy?: number;
    maxEnergy?: number;
    itemName?: string;
    itemIcon?: string;
    usedToday?: number;
  } {
    const now = Date.now();
    this.syncPlayerEnergy(now);
    const profile = this.state.profile;
    if (profile.level < SNACK_ENERGY_UNLOCK_LEVEL) {
      return { ok: false, reason: `Cần đạt Cấp ${SNACK_ENERGY_UNLOCK_LEVEL} để mở khóa Ăn nhẹ hồi lực!` };
    }
    const used = profile.snackEnergyUsedToday ?? 0;
    if (used >= MAX_DAILY_SNACK_ENERGY) {
      return { ok: false, reason: `Bạn đã dùng hết ${MAX_DAILY_SNACK_ENERGY} lượt Ăn nhẹ hồi lực hôm nay!` };
    }
    const maxE = profile.maxEnergy ?? getMaxEnergyForLevel(profile.level ?? 1);
    const curE = profile.energy ?? maxE;
    if (curE >= maxE) {
      return { ok: false, reason: 'Năng lượng đang đầy, không cần ăn nhẹ!' };
    }
    const item = this.state.inventory.find(
      i => i.id === inventoryItemId && (i.type === 'crop' || i.type === 'product') && i.quantity > 0
    );
    if (!item) {
      return { ok: false, reason: 'Không tìm thấy nông sản hoặc món ăn phù hợp trong túi đồ!' };
    }

    item.quantity -= 1;
    if (item.quantity <= 0) {
      this.state.inventory = this.state.inventory.filter(i => i !== item);
    }

    const nextEnergy = Math.min(maxE, curE + SNACK_ENERGY_BONUS);
    profile.energy = nextEnergy;
    profile.snackEnergyUsedToday = used + 1;
    if (nextEnergy >= maxE) {
      profile.lastEnergyTickAt = now;
      profile.lastEnergyRegenAt = now;
    }
    this.save();
    return {
      ok: true,
      gained: nextEnergy - curE,
      energy: nextEnergy,
      maxEnergy: maxE,
      itemName: item.name,
      itemIcon: item.icon,
      usedToday: profile.snackEnergyUsedToday,
    };
  }

  private addXp(amount: number) {
    const prevLevel = this.state.profile.level;
    this.state.profile.xp += amount;
    let xpNeeded = getXpForNextLevel(this.state.profile.level);
    while (this.state.profile.xp >= xpNeeded) {
      this.state.profile.level += 1;
      this.state.profile.xp -= xpNeeded;
      this.state.profile.gems += 5; // Level up bonus gems!
      xpNeeded = getXpForNextLevel(this.state.profile.level);
    }
    // On Level Up, grant +10 energy (never refill to 100%) capped safely at newMaxEnergy
    if (this.state.profile.level > prevLevel) {
      const now = Date.now();
      const levelsGained = this.state.profile.level - prevLevel;
      const prevMaxEnergy = this.state.profile.maxEnergy ?? getMaxEnergyForLevel(prevLevel);
      const prevEnergy = Math.min(prevMaxEnergy, Math.max(0, this.state.profile.energy ?? prevMaxEnergy));
      const newMaxEnergy = getMaxEnergyForLevel(this.state.profile.level);
      const nextEnergy = Math.min(newMaxEnergy, prevEnergy + 10 * levelsGained);
      this.state.profile.maxEnergy = newMaxEnergy;
      this.state.profile.energy = nextEnergy;
      if (nextEnergy >= newMaxEnergy) {
        this.state.profile.lastEnergyTickAt = now;
        this.state.profile.lastEnergyRegenAt = now;
      }
      this.hasPendingCloudSave = true;
      void this.flushCloudSave(false);
    } else {
      this.state.profile.maxEnergy = getMaxEnergyForLevel(this.state.profile.level);
    }
    if (this.state.profile.level >= POND_UNLOCK_LEVEL) {
      this.syncPondAchievement();
    }
  }

  private updateMissionProgress(type: string, amount: number) {
    this.state.missions.forEach(m => {
      if (m.type === type && !m.completed) {
        m.progress = Math.min(m.target, m.progress + amount);
        if (m.progress >= m.target) {
          m.completed = true;
        }
      }
    });
  }

  private syncDailyQuests(today: string): boolean {
    const dq = this.state.dailyQuests;
    if (!dq || dq.dateStr !== today || !Array.isArray(dq.quests) || dq.quests.length === 0) {
      this.state.dailyQuests = createDailyQuestsState(
        today,
        this.state.profile.level ?? 1,
        this.activeUserId || 'guest'
      );
      return true;
    }
    return false;
  }

  public getDailyQuests(): DailyQuestsState {
    const today = getTodayDateStr();
    this.syncDailyQuests(today);
    return this.state.dailyQuests!;
  }

  public claimDailyQuestReward(questId: string): {
    ok: boolean;
    coins: number;
    xp: number;
    gems: number;
    allCompleted?: boolean;
    reason?: string;
  } {
    if (this.isClockTampered()) {
      return { ok: false, coins: 0, xp: 0, gems: 0, reason: CLOCK_TAMPERED_MSG };
    }
    const dq = this.getDailyQuests();
    const quest = dq.quests.find(q => q.id === questId);
    if (!quest || quest.progress < quest.target || quest.claimed) {
      return { ok: false, coins: 0, xp: 0, gems: 0 };
    }
    quest.completed = true;
    quest.claimed = true;
    this.state.profile.coins += quest.rewardCoins;
    if (quest.rewardGems > 0) {
      this.state.profile.gems += quest.rewardGems;
    }
    this.addXp(quest.rewardXp);
    this.updateAchievementProgress('a1', this.state.profile.coins);
    const allCompleted = dq.quests.every(q => q.progress >= q.target);
    this.save(true);
    return {
      ok: true,
      coins: quest.rewardCoins,
      xp: quest.rewardXp,
      gems: quest.rewardGems,
      allCompleted,
    };
  }

  public claimDailyQuestChest(): {
    ok: boolean;
    coins: number;
    xp: number;
    gems: number;
    reason?: string;
  } {
    if (this.isClockTampered()) {
      return { ok: false, coins: 0, xp: 0, gems: 0, reason: CLOCK_TAMPERED_MSG };
    }
    const dq = this.getDailyQuests();
    if (dq.bonusClaimed) {
      return { ok: false, coins: 0, xp: 0, gems: 0, reason: 'Hôm nay bạn đã nhận Rương Hoàn Thành rồi!' };
    }
    const allDone = dq.quests.length > 0 && dq.quests.every(q => q.progress >= q.target);
    if (!allDone) {
      return { ok: false, coins: 0, xp: 0, gems: 0, reason: 'Hãy hoàn thành đủ 4/4 nhiệm vụ hôm nay nhé!' };
    }
    dq.bonusClaimed = true;
    this.state.profile.coins += DAILY_CHEST_REWARD.coins;
    this.state.profile.gems += DAILY_CHEST_REWARD.gems;
    this.addXp(DAILY_CHEST_REWARD.xp);
    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.addFarmLog(
      'harvest',
      '🎁',
      `Mở Rương Nhiệm Vụ Hằng Ngày: +${DAILY_CHEST_REWARD.coins} 🪙, +${DAILY_CHEST_REWARD.xp} XP, +${DAILY_CHEST_REWARD.gems} 💎!`
    );
    this.save(true);
    return {
      ok: true,
      coins: DAILY_CHEST_REWARD.coins,
      xp: DAILY_CHEST_REWARD.xp,
      gems: DAILY_CHEST_REWARD.gems,
    };
  }

  public recordFriendVisit(friendUid: string) {
    if (!friendUid) return;
    this.updateDailyQuestProgress('visit_friend', 1);
    this.save(false);
  }

  private updateDailyQuestProgress(
    action: DailyQuestAction,
    amount: number,
    targetItemId?: string
  ) {
    if (!amount || amount <= 0) return;
    this.syncDailyQuests(getTodayDateStr());
    const dq = this.state.dailyQuests;
    if (!dq) return;
    for (const q of dq.quests) {
      if (q.completed || q.claimed) continue;
      if (q.action !== action) continue;
      if (q.targetItemId && targetItemId && q.targetItemId !== targetItemId) continue;
      if (q.targetItemId && !targetItemId) continue;
      q.progress = Math.min(q.target, q.progress + amount);
      if (q.progress >= q.target) {
        q.completed = true;
      }
    }
  }

  private updateAchievementProgress(achId: string, amount: number) {
    const ach = this.state.achievements.find(a => a.id === achId);
    if (ach && !ach.claimed) {
      ach.progress = Math.min(ach.target, achId === 'a1' ? amount : ach.progress + amount);
    }
  }

  // --- Fish Pond Actions ---

  public buyAndReleaseFish(fishId: string): boolean {
    if (this.state.profile.level < POND_UNLOCK_LEVEL) return false;
    const cap = this.state.pondCapacity ?? 6;
    if (this.state.fishPond.length >= cap) return false;
    const cfg = FISH_CONFIG.find(f => f.id === fishId);
    if (!cfg) return false;
    if (cfg.exclusiveBadge) return false; // Exclusive fish cannot be purchased with Gold
    if (this.state.profile.level < cfg.requiredLevel) return false;
    if (this.state.profile.coins < cfg.buyPrice) return false;

    const now = Date.now();
    this.state.profile.coins -= cfg.buyPrice;
    this.state.fishPond.push({
      id: `fish_${now}_${Math.floor(Math.random() * 1000)}`,
      fishId: cfg.id,
      name: `${cfg.name} #${this.state.fishPond.length + 1}`,
      releasedAt: now,
      readyAt: now + Math.round(cfg.growTime * 1000 * (this.isGoldenFishBuffActive(now) ? 0.8 : 1)),
      readyToCollect: false,
      fed: true,
      fedUntil: now + 5 * 60 * 1000, // Start fed for 5 minutes after release
    });
    this.ensureCollectionDiscovered('fish', cfg.id);
    this.updateDailyQuestProgress('release_fish', 1, cfg.id);
    this.save();
    return true;
  }

  public upgradePondCapacity(): { ok: boolean; newCapacity?: number; reason?: string } {
    const currentCap = this.state.pondCapacity ?? 6;
    const nextTier = POND_CAPACITY_TIERS.find(t => t.capacity > currentCap);
    if (!nextTier) {
      return { ok: false, reason: 'Ao cá đã đạt sức chứa tối đa (12 con)!' };
    }
    if (this.state.profile.level < nextTier.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${nextTier.requiredLevel} để mở rộng lên ${nextTier.capacity} con!` };
    }
    if (this.state.profile.coins < nextTier.upgradeCoins) {
      return { ok: false, reason: `Không đủ vàng (cần ${nextTier.upgradeCoins.toLocaleString()}🪙)!` };
    }
    if (this.state.profile.gems < nextTier.upgradeGems) {
      return { ok: false, reason: `Không đủ kim cương (cần ${nextTier.upgradeGems}💎)!` };
    }
    this.state.profile.coins -= nextTier.upgradeCoins;
    this.state.profile.gems -= nextTier.upgradeGems;
    this.state.pondCapacity = nextTier.capacity;
    this.addXp(45);
    this.save();
    return { ok: true, newCapacity: nextTier.capacity };
  }

  public buyPondDecor(decorId: PondDecorId): { ok: boolean; reason?: string; name?: string } {
    const cfg = POND_DECOR_CONFIG.find(d => d.id === decorId);
    if (!cfg) return { ok: false, reason: 'Vật phẩm trang trí không hợp lệ.' };
    if (!this.state.pondDecor) this.state.pondDecor = { ownedIds: [], activeIds: [] };
    if (this.state.pondDecor.ownedIds.includes(decorId)) {
      return { ok: false, reason: 'Bạn đã sở hữu tiểu cảnh này!' };
    }
    if (this.state.profile.level < cfg.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${cfg.requiredLevel}!` };
    }
    if (this.state.profile.coins < cfg.priceCoins) {
      return { ok: false, reason: `Không đủ vàng (cần ${cfg.priceCoins.toLocaleString()}🪙)!` };
    }
    if ((cfg.priceGems ?? 0) > 0 && this.state.profile.gems < (cfg.priceGems ?? 0)) {
      return { ok: false, reason: `Không đủ kim cương (cần ${cfg.priceGems}💎)!` };
    }
    this.state.profile.coins -= cfg.priceCoins;
    this.state.profile.gems -= cfg.priceGems ?? 0;
    this.state.pondDecor.ownedIds.push(decorId);
    if (!this.state.pondDecor.activeIds.includes(decorId)) {
      this.state.pondDecor.activeIds.push(decorId);
    }
    this.addXp(30);
    this.save();
    return { ok: true, name: cfg.name };
  }

  public togglePondDecor(decorId: PondDecorId): boolean {
    if (!this.state.pondDecor) this.state.pondDecor = { ownedIds: [], activeIds: [] };
    if (!this.state.pondDecor.ownedIds.includes(decorId)) return false;
    const isActive = this.state.pondDecor.activeIds.includes(decorId);
    if (isActive) {
      this.state.pondDecor.activeIds = this.state.pondDecor.activeIds.filter(id => id !== decorId);
    } else {
      this.state.pondDecor.activeIds.push(decorId);
    }
    this.save();
    return true;
  }

  public consumeFishingBait(baitType: 'normal' | 'premium'): { ok: boolean; reason?: string } {
    if (baitType === 'normal') {
      return { ok: true };
    }
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const stock = this.state.feedInventory.premium_bait ?? 0;
    if (stock <= 0) {
      return { ok: false, reason: 'no_bait' };
    }
    this.state.feedInventory.premium_bait = stock - 1;
    this.save();
    return { ok: true };
  }

  public tapPondWater(): { rewarded: boolean; coins?: number; xp?: number; remainingToday: number } {
    const today = getTodayDateStr();
    if (this.state.pondTapRewardDate !== today) {
      this.state.pondTapRewardDate = today;
      this.state.pondTapRewardCount = 0;
    }
    const used = this.state.pondTapRewardCount ?? 0;
    if (used >= MAX_DAILY_POND_TAP_REWARDS) {
      return { rewarded: false, remainingToday: 0 };
    }
    if (Math.random() >= 0.22) {
      return { rewarded: false, remainingToday: MAX_DAILY_POND_TAP_REWARDS - used };
    }
    this.state.pondTapRewardCount = used + 1;
    const remainingToday = Math.max(0, MAX_DAILY_POND_TAP_REWARDS - this.state.pondTapRewardCount);
    if (Math.random() < 0.65) {
      const coins = 5 + Math.floor(Math.random() * 11); // 5..15
      this.state.profile.coins += coins;
      this.updateDailyQuestProgress('earn_gold', coins);
      this.updateAchievementProgress('a1', this.state.profile.coins);
      this.save();
      return { rewarded: true, coins, remainingToday };
    }
    const xp = 5;
    this.addXp(xp);
    this.save();
    return { rewarded: true, xp, remainingToday };
  }

  public claimFishingCatch(
    baitType: 'normal' | 'premium',
    isCrit: boolean,
    forcedShadow?: FishingShadowKind
  ): FishingCatchResult {
    if (!this.state.fishingStats) {
      this.state.fishingStats = { totalCaught: 0, treasuresFound: 0, rareCaught: 0, fishWeightRecords: {} };
    }
    if (!this.state.fishingStats.fishWeightRecords) {
      this.state.fishingStats.fishWeightRecords = {};
    }
    if (!this.state.pondDecor) {
      this.state.pondDecor = { ownedIds: [], activeIds: [] };
    }
    if (!this.state.feedInventory) {
      this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    }

    const now = Date.now();
    const roll = Math.random();
    const eventBuffs = this.getActiveEventBuffs();
    const goldenFishRareBonus = this.isGoldenFishBuffActive(now) ? 15 : 0;
    const rarePetPct = this.getPetSkillBonus('fishing_rare_pct') + eventBuffs.fishRareBoostPct + goldenFishRareBonus;
    const fishXpMult = (1 + this.getPetSkillBonus('fishing_xp_pct') / 100) * eventBuffs.fishXpMult;
    const gemPetBonus = this.getPetSkillBonus('gem_drop_pct') / 100;
    const unownedDecors = POND_DECOR_CONFIG.filter(d => !this.state.pondDecor.ownedIds.includes(d.id));
    const decorChance = unownedDecors.length > 0 ? (baitType === 'premium' ? (isCrit ? 0.18 : 0.1) : (isCrit ? 0.08 : 0.03)) + rarePetPct / 500 : 0;
    const treasureChance = (baitType === 'premium' ? (isCrit ? 0.34 : 0.24) : (isCrit ? 0.24 : 0.15)) + rarePetPct / 200;

    this.state.fishingStats.totalCaught += 1;

    const grantDecorDrop = (): FishingCatchResult => {
      const decor = unownedDecors[Math.floor(Math.random() * unownedDecors.length)];
      this.state.pondDecor.ownedIds.push(decor.id);
      if (!this.state.pondDecor.activeIds.includes(decor.id)) {
        this.state.pondDecor.activeIds.push(decor.id);
      }
      this.state.fishingStats.treasuresFound += 1;
      const xp = Math.round((isCrit ? 60 : 40) * fishXpMult);
      this.addXp(xp);
      this.save();
      return {
        kind: 'decor',
        decorId: decor.id,
        decorName: decor.name,
        icon: decor.icon,
        xp,
        isCrit,
      };
    };

    const grantTreasureDrop = (): FishingCatchResult => {
      const coins = baitType === 'premium'
        ? Math.round((240 + Math.random() * 280) * (isCrit ? 1.35 : 1))
        : Math.round((90 + Math.random() * 130) * (isCrit ? 1.3 : 1));
      // Treasure chests grant 1–3 gems (higher chance for 2–3 with premium bait / crit)
      const gemRoll = Math.random() + gemPetBonus * 0.25;
      const gems = baitType === 'premium'
        ? (gemRoll > 0.72 || (isCrit && gemRoll > 0.52) ? 3 : gemRoll > 0.38 ? 2 : 1)
        : (gemRoll > 0.85 ? 3 : gemRoll > 0.52 ? 2 : 1);
      const bonusFeedPool = [
        { id: 'premium_bait', name: 'Mồi cao cấp', qty: baitType === 'premium' || isCrit ? 2 : 1 },
        { id: 'fish_pellet', name: 'Cám cá viên', qty: baitType === 'premium' ? 3 : 2 },
        { id: 'poultry_feed', name: 'Thóc gia cầm', qty: 3 },
        { id: 'grass_carrot', name: 'Cỏ & Cà rốt', qty: 2 },
      ];
      const feedPick = bonusFeedPool[Math.floor(Math.random() * bonusFeedPool.length)];
      this.state.profile.coins += coins;
      this.state.profile.gems += gems;
      this.state.feedInventory[feedPick.id] = (this.state.feedInventory[feedPick.id] ?? 0) + feedPick.qty;
      this.state.fishingStats.treasuresFound += 1;
      const xp = Math.round((isCrit ? 45 : 28) * fishXpMult);
      this.addXp(xp);
      this.updateAchievementProgress('a1', this.state.profile.coins);
      this.save();
      return {
        kind: 'treasure',
        coins,
        gems,
        feedName: feedPick.name,
        feedQty: feedPick.qty,
        xp,
        isCrit,
      };
    };

    if (forcedShadow === 'treasure') {
      if (unownedDecors.length > 0 && Math.random() < (isCrit ? 0.35 : 0.22)) {
        return grantDecorDrop();
      }
      return grantTreasureDrop();
    }

    if (!forcedShadow) {
      // 1) Lucky pond decor drop!
      if (roll < decorChance) {
        return grantDecorDrop();
      }
      // 2) Small Treasure Chest!
      if (roll < decorChance + treasureChance) {
        return grantTreasureDrop();
      }
    }

    // 3) Caught a Fish or Seafood! (progressively unlocked by playerLevel, matched to shadowKind)
    const lv = Math.max(1, this.state.profile.level);
    const unlockedFishPool = FISH_CONFIG.filter(f => f.requiredLevel <= lv && !f.exclusiveBadge);
    const basePool = unlockedFishPool.length > 0 ? unlockedFishPool : FISH_CONFIG.filter(f => !f.exclusiveBadge).slice(0, 3);
    let fishPool = basePool;
    if (forcedShadow === 'rare') {
      const rarePool = basePool.filter(f => f.rarity === 'rare' || f.rarity === 'special');
      if (rarePool.length > 0) fishPool = rarePool;
    } else if (forcedShadow === 'common') {
      const commonPool = basePool.filter(f => (f.rarity ?? 'common') === 'common');
      if (commonPool.length > 0) fishPool = commonPool;
    }

    const weightForFish = (cfg: typeof FISH_CONFIG[number]): number => {
      const rarity = cfg.rarity ?? 'common';
      const isSeafood = cfg.waterCategory === 'seafood';
      const rareBoost = 1 + rarePetPct / 25;
      if (baitType === 'premium') {
        if (rarity === 'special') return (isCrit ? 22 : 14) * rareBoost;
        if (rarity === 'rare') return (isSeafood ? (isCrit ? 24 : 20) : 18) * rareBoost;
        return 10;
      }
      if (rarity === 'special') return (isCrit ? 7 : 3) * rareBoost;
      if (rarity === 'rare') return (isCrit ? 16 : 11) * rareBoost;
      return isSeafood ? 22 : 30;
    };

    const weights = fishPool.map(f => weightForFish(f));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let pickRoll = Math.random() * totalWeight;
    let chosen = fishPool[0];
    for (let i = 0; i < fishPool.length; i++) {
      pickRoll -= weights[i];
      if (pickRoll <= 0) {
        chosen = fishPool[i];
        break;
      }
    }

    // Roll realistic catch weight (0.5 kg - 12.0 kg)
    const rarity = chosen.rarity ?? 'common';
    const [minKg, maxKg] =
      rarity === 'special' ? [4.2, 10.6]
        : rarity === 'rare' ? [2.1, 7.6]
          : [0.5, 3.8];
    const buffMult = (isCrit ? 1.14 : 1) * (this.isGoldenFishBuffActive(now) ? 1.08 : 1);
    const rawKg = (minKg + Math.random() * (maxKg - minKg)) * buffMult;
    const weightKg = Math.round(Math.min(12.0, Math.max(0.5, rawKg)) * 10) / 10;
    const prevRecordKg = this.state.fishingStats.fishWeightRecords[chosen.id] ?? 0;
    const isNewRecord = weightKg > prevRecordKg;
    if (isNewRecord) {
      this.state.fishingStats.fishWeightRecords[chosen.id] = weightKg;
    }
    if (weightKg > (this.state.fishingStats.bestWeightKg ?? 0)) {
      this.state.fishingStats.bestWeightKg = weightKg;
    }

    const cap = this.state.pondCapacity ?? 6;
    let placedInPond = false;
    if (this.state.fishPond.length < cap) {
      this.state.fishPond.push({
        id: `fish_${now}_${Math.floor(Math.random() * 1000)}`,
        fishId: chosen.id,
        name: `${chosen.name} #${this.state.fishPond.length + 1}`,
        releasedAt: now,
        readyAt: now + Math.round(chosen.growTime * 1000 * (this.isGoldenFishBuffActive(now) ? 0.8 : 1)),
        readyToCollect: false,
        fed: true,
        fedUntil: now + 8 * 60 * 1000,
        weightKg,
      });
      placedInPond = true;
    } else {
      const existing = this.state.inventory.find(i => i.type === 'product' && i.itemId === chosen.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        this.state.inventory.push({
          id: `prod_${chosen.id}_${now}`,
          type: 'product',
          itemId: chosen.id,
          name: chosen.name,
          icon: chosen.icon,
          quantity: 1,
        });
      }
    }

    if (rarity === 'rare' || rarity === 'special') {
      this.state.fishingStats.rareCaught += 1;
    }
    this.ensureCollectionDiscovered('fish', chosen.id);
    this.recordCollection('fish', chosen.id, 1);
    const xp = Math.round((chosen.xpReward * 0.45) * (isCrit ? 1.35 : 1) * fishXpMult);
    this.addXp(xp);
    this.save();

    return {
      kind: 'fish',
      fishId: chosen.id,
      fishName: chosen.name,
      icon: chosen.icon,
      rarity,
      placedInPond,
      xp,
      isCrit,
      weightKg,
      isNewRecord,
      prevRecordKg: prevRecordKg > 0 ? prevRecordKg : undefined,
    };
  }

  public collectFish(
    fishInstanceId: string,
    mode: 'sell' | 'store' = 'sell'
  ): { fishName: string; icon: string; coins: number; xp: number; gems?: number; stored?: boolean } | null {
    const fish = this.state.fishPond.find(f => f.id === fishInstanceId);
    if (!fish || (!fish.readyToCollect && fish.readyAt > Date.now())) return null;
    const cfg = FISH_CONFIG.find(c => c.id === fish.fishId);
    if (!cfg) return null;

    let bonusGems = 0;
    const gemBonusChance = this.getPetSkillBonus('gem_drop_pct') / 100;
    if (cfg.gemReward && cfg.gemReward > 0) {
      const chance = Math.min(1, (cfg.gemDropChance ?? 1) + gemBonusChance * 0.5);
      if (Math.random() < chance) {
        bonusGems = cfg.gemReward;
      }
    }

    const eventBuffs = this.getActiveEventBuffs();
    const variantCfg = getFishVariant(fish.variantId);
    const variantMult = variantCfg?.sellMultiplier ?? 1;
    const goldMult =
      (1 + this.getPetSkillBonus('sell_gold_pct') / 100) *
      (1 + eventBuffs.fishWeightBonusPct / 100) *
      variantMult;
    const fishSaleCoins = Math.round(cfg.sellPrice * goldMult);

    this.state.fishPond = this.state.fishPond.filter(f => f.id !== fishInstanceId);
    if (mode === 'store') {
      const existing = this.state.inventory.find(i => i.type === 'product' && i.itemId === cfg.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        this.state.inventory.push({
          id: `prod_${cfg.id}_${Date.now()}`,
          type: 'product',
          itemId: cfg.id,
          name: cfg.name,
          icon: cfg.icon,
          quantity: 1,
        });
      }
    } else {
      this.state.profile.coins += fishSaleCoins;
    }

    if (bonusGems > 0) {
      this.state.profile.gems += bonusGems;
    }
    this.recordCollection('fish', cfg.id, 1);
    this.updateDailyQuestProgress('collect_fish', 1, cfg.id);
    if (mode !== 'store') {
      this.updateDailyQuestProgress('earn_gold', fishSaleCoins);
    }
    this.addXp(cfg.xpReward);
    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.save();
    return {
      fishName: cfg.name,
      icon: cfg.icon,
      coins: mode === 'store' ? 0 : fishSaleCoins,
      xp: cfg.xpReward,
      gems: bonusGems,
      stored: mode === 'store',
    };
  }

  // --- Friend Farm Visit Actions ---

  public getFriendFarmKey(friendUid: string): string | null {
    const clean = friendUid.trim();
    if (!clean) return null;
    if (this.state.friendFarms[clean]) return clean;
    const lower = clean.toLowerCase();
    const matchedKey = Object.keys(this.state.friendFarms).find(k => k.trim().toLowerCase() === lower);
    return matchedKey ?? null;
  }

  public getFriendFarm(friendUid: string): FriendFarmSnapshot | null {
    const key = this.getFriendFarmKey(friendUid);
    return key ? this.state.friendFarms[key] ?? null : null;
  }

  public ensureFriendFarm(friendUid: string): FriendFarmSnapshot {
    const existing = this.getFriendFarm(friendUid);
    if (existing) return existing;
    const lower = friendUid.trim().toLowerCase();
    const friend = (this.state.friends ?? []).find(
      f => String(f.userId || f.uid || '').trim().toLowerCase() === lower
    );
    const snapshot = createFallbackFriendFarmSnapshot({
      uid: friend?.uid || friendUid,
      name: friend?.name || friendUid,
      level: friend?.level || 1,
      avatar: friend?.avatar,
    });
    this.state.friendFarms[snapshot.uid] = snapshot;
    this.save(false);
    return snapshot;
  }

  public async loadFriendFarmFromCloud(friendUid: string): Promise<FriendFarmSnapshot> {
    const clean = friendUid.trim();
    const lower = clean.toLowerCase();
    const friend = (this.state.friends ?? []).find(
      f => String(f.userId || f.uid || '').trim().toLowerCase() === lower
    );
    const fallbackMeta = {
      name: friend?.name || clean,
      level: friend?.level || 1,
      avatar: friend?.avatar,
    };
    const immediate = this.ensureFriendFarm(clean);
    if (this.isGuest || /^f_\d+$/.test(clean)) {
      return immediate;
    }
    try {
      const cloud = await loadFromGoogleSheets(clean);
      if (cloud.found && cloud.gameState) {
        const parsed =
          typeof cloud.gameState === 'string'
            ? (JSON.parse(cloud.gameState) as Record<string, unknown>)
            : cloud.gameState;
        const realSnapshot = buildFriendFarmSnapshotFromCloud(
          immediate.uid,
          {
            name: cloud.name,
            level: cloud.level,
            gameState: parsed as Parameters<typeof buildFriendFarmSnapshotFromCloud>[1]['gameState'],
          },
          fallbackMeta
        );
        this.state.friendFarms[immediate.uid] = realSnapshot;
        this.save(false);
        return realSnapshot;
      }
    } catch {
      // Keep playable fallback snapshot when offline or friend hasn't saved yet
    }
    return immediate;
  }

  public helpFriendPlot(friendUid: string, plotId: number): { event: CareEventType; xp: number; coins: number; label: string } | null {
    const farm = this.getFriendFarm(friendUid);
    if (!farm) return null;
    const plot = farm.plots.find(p => p.id === plotId);
    if (!plot || !plot.isUnlocked || !plot.cropId || plot.growthStage >= 3) return null;

    const event: CareEventType | null = plot.careEvent ?? (!plot.watered ? 'dry' : null);
    if (!event) return null;

    plot.careEvent = null;
    plot.watered = true;

    const today = getTodayDateStr();
    if (this.state.friendHelpRewardDate !== today) {
      this.state.friendHelpRewardDate = today;
      this.state.friendHelpRewardCount = 0;
    }
    const usedHelps = this.state.friendHelpRewardCount ?? 0;
    const withinRewardCap = usedHelps < MAX_DAILY_FRIEND_HELPS_REWARDED;

    const eventBuffs = this.getActiveEventBuffs();
    const xp = withinRewardCap ? Math.round(10 * eventBuffs.friendHelpXpMult) : 0;
    const coins = withinRewardCap ? Math.round(15 * eventBuffs.friendHelpCoinMult) : 0;
    if (withinRewardCap) {
      this.state.friendHelpRewardCount = usedHelps + 1;
      this.addXp(xp);
      this.state.profile.coins += coins;
      this.state.eventPoints = (this.state.eventPoints ?? 0) + 4;
      this.updateDailyQuestProgress('earn_gold', coins);
      this.updateAchievementProgress('a1', this.state.profile.coins);
    }
    this.state.friendHelpCount = (this.state.friendHelpCount ?? 0) + 1;
    this.updateDailyQuestProgress('help_friend', 1);
    this.syncLongTermAchievements();

    const lower = friendUid.trim().toLowerCase();
    const friend = this.state.friends.find(
      f => String(f.userId || f.uid || '').trim().toLowerCase() === lower
    );
    if (friend) {
      friend.helpedToday = true;
    }

    let label = 'Đã tưới giúp bạn bè!';
    if (event === 'weeds') label = 'Đã nhổ cỏ giúp bạn bè!';
    else if (event === 'pests') label = 'Đã bắt sâu giúp bạn bè!';
    if (!withinRewardCap) {
      label += ` (Đã đủ ${MAX_DAILY_FRIEND_HELPS_REWARDED} lượt thưởng hôm nay)`;
    }

    this.addFarmLog(
      'help',
      '💧',
      withinRewardCap
        ? `${label} (${farm.name}, +${coins} 🪙).`
        : `${label} (${farm.name}).`
    );
    this.save();
    return { event, xp, coins, label };
  }

  public getFriendPondCleanRemaining(): number {
    const today = getTodayDateStr();
    if (this.state.friendPondCleanDate !== today) {
      return MAX_DAILY_FRIEND_POND_CLEANS;
    }
    return Math.max(0, MAX_DAILY_FRIEND_POND_CLEANS - (this.state.friendPondCleanCount ?? 0));
  }

  public cleanFriendPond(friendUid: string): {
    ok: boolean;
    coins: number;
    xp: number;
    cleaned: number;
    remainingToday: number;
    reason?: string;
  } {
    const farm = this.getFriendFarm(friendUid);
    if (!farm) {
      return { ok: false, coins: 0, xp: 0, cleaned: 0, remainingToday: this.getFriendPondCleanRemaining(), reason: 'Không tìm thấy ao cá của bạn bè.' };
    }
    const today = getTodayDateStr();
    if (this.state.friendPondCleanDate !== today) {
      this.state.friendPondCleanDate = today;
      this.state.friendPondCleanCount = 0;
    }
    const used = this.state.friendPondCleanCount ?? 0;
    if (used >= MAX_DAILY_FRIEND_POND_CLEANS) {
      return {
        ok: false,
        coins: 0,
        xp: 0,
        cleaned: 0,
        remainingToday: 0,
        reason: `Bạn đã dùng hết ${MAX_DAILY_FRIEND_POND_CLEANS} lượt dọn rêu hộ hôm nay!`,
      };
    }

    const prevAlgae = Math.round(Math.min(100, Math.max(0, farm.pondAlgae ?? 20)));
    if (prevAlgae <= 0) {
      return {
        ok: false,
        coins: 0,
        xp: 0,
        cleaned: 0,
        remainingToday: MAX_DAILY_FRIEND_POND_CLEANS - used,
        reason: `Ao cá của ${farm.name} đang sạch bong rồi!`,
      };
    }

    const cleaned = Math.min(prevAlgae, 35);
    farm.pondAlgae = Math.max(0, prevAlgae - cleaned);
    this.state.friendPondCleanCount = used + 1;
    const remainingToday = Math.max(0, MAX_DAILY_FRIEND_POND_CLEANS - this.state.friendPondCleanCount);

    const coins = 25;
    const xp = 15;
    this.state.profile.coins += coins;
    this.addXp(xp);
    this.state.eventPoints = (this.state.eventPoints ?? 0) + 4;
    this.state.friendHelpCount = (this.state.friendHelpCount ?? 0) + 1;
    this.updateDailyQuestProgress('help_friend', 1);
    this.updateDailyQuestProgress('earn_gold', coins);
    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.syncLongTermAchievements();

    if (!isLegacyBotId(farm.uid)) {
      const myId = this.getCurrentUserId();
      const giftMail: MailItem = {
        id: `mail_pondclean_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        fromId: myId,
        fromName: this.state.profile.name,
        fromLevel: this.state.profile.level,
        fromAvatar: this.state.profile.avatar,
        fromAvatarConfig: this.state.avatarConfig,
        toId: farm.uid,
        type: 'message',
        title: `🧹 ${this.state.profile.name} đã dọn rêu hộ ao cá!`,
        content: `Mình vừa ghé thăm và dọn sạch ${cleaned}% rêu giúp ao cá nhà bạn. Gửi tặng bạn chút quà nhỏ nhé!`,
        payload: { kind: 'gift', coinsGift: 20, rewardHint: '+20 Vàng' },
        status: 'unread',
        createdAt: Date.now(),
      };
      this.dispatchMail(giftMail);
    }

    this.addFarmLog('help', '🧹', `Đã dọn ${cleaned}% rêu hộ ao cá nhà ${farm.name} (+${coins} 🪙, +${xp} XP).`);
    this.save();
    return { ok: true, coins, xp, cleaned, remainingToday };
  }

  // === AO CÁ VUI VẺ: PHÔNG NỀN, NHẢ BÁU VẬT, LAI CÁ & ĐUỔI KẺ PHÁ AO ===

  public buyOrSelectPondTheme(themeId: PondThemeId): { ok: boolean; bought?: boolean; name?: string; reason?: string } {
    const theme = getPondThemeConfig(themeId);
    const owned = this.state.ownedPondThemes ?? ['classic'];
    if (owned.includes(theme.id)) {
      this.state.pondTheme = theme.id;
      this.save();
      return { ok: true, bought: false, name: theme.name };
    }
    if (this.state.profile.level < theme.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${theme.requiredLevel} để mở phông nền ${theme.name}!` };
    }
    if (this.state.profile.coins < theme.priceCoins) {
      return { ok: false, reason: `Cần ${theme.priceCoins.toLocaleString()} Vàng để mua ${theme.name}!` };
    }
    this.state.profile.coins -= theme.priceCoins;
    this.state.ownedPondThemes = Array.from(new Set([...owned, theme.id]));
    this.state.pondTheme = theme.id;
    this.addFarmLog('system', theme.icon, `Đã đổi phông nền Ao Cá sang "${theme.name}"!`);
    this.save();
    return { ok: true, bought: true, name: theme.name };
  }

  public ensurePondTreasureBubbles(): PondTreasureBubble[] {
    const now = Date.now();
    const bubbles = Array.isArray(this.state.pondTreasureBubbles) ? [...this.state.pondTreasureBubbles] : [];
    const existingByFish = new Set(bubbles.map(b => b.fishInstanceId));
    let changed = false;

    const matureFish = this.state.fishPond.filter(f => f.readyToCollect || f.readyAt <= now);
    for (const fish of matureFish) {
      if (bubbles.length >= 4) break;
      if (existingByFish.has(fish.id)) continue;
      // 2 - 4 hours real-time cooldown per mature fish; first bubble can appear immediately when fish is ready
      const cooldownMs = fish.variantRarity === 'mythic' || fish.variantRarity === 'rare'
        ? 2 * 3600 * 1000
        : 3.5 * 3600 * 1000;
      if (fish.lastBubbleAt && now - fish.lastBubbleAt < cooldownMs) continue;

      const roll = Math.random();
      let rewardKind: PondTreasureBubble['rewardKind'] = 'coins';
      let amount = 25 + Math.floor(Math.random() * 35);
      if (roll < 0.12) {
        rewardKind = 'gem';
        amount = 1;
      } else if (roll < 0.30) {
        rewardKind = 'shard';
        amount = 1;
      } else if (roll < 0.58) {
        rewardKind = 'xp';
        amount = 15 + Math.floor(Math.random() * 20);
      }

      const x = 22 + Math.floor(Math.random() * 56);
      const y = 28 + Math.floor(Math.random() * 44);
      bubbles.push({
        id: `pb_${fish.id}_${now}_${Math.random().toString(36).slice(2, 5)}`,
        fishInstanceId: fish.id,
        fishName: fish.name,
        x,
        y,
        rewardKind,
        amount,
        spawnedAt: now,
      });
      fish.lastBubbleAt = now;
      existingByFish.add(fish.id);
      changed = true;
    }

    if (changed) {
      this.state.pondTreasureBubbles = bubbles;
      this.save();
    }
    return this.state.pondTreasureBubbles ?? [];
  }

  public collectPondTreasureBubble(bubbleId: string): {
    ok: boolean;
    rewardKind?: PondTreasureBubble['rewardKind'];
    amount?: number;
    label?: string;
    x?: number;
    y?: number;
  } {
    const bubbles = this.state.pondTreasureBubbles ?? [];
    const target = bubbles.find(b => b.id === bubbleId);
    if (!target) return { ok: false };

    this.state.pondTreasureBubbles = bubbles.filter(b => b.id !== bubbleId);
    let label = '';
    if (target.rewardKind === 'coins') {
      this.state.profile.coins += target.amount;
      label = `+${target.amount} 🪙`;
      this.updateDailyQuestProgress('earn_gold', target.amount);
      this.updateAchievementProgress('a1', this.state.profile.coins);
    } else if (target.rewardKind === 'xp') {
      this.addXp(target.amount);
      label = `+${target.amount} XP`;
    } else if (target.rewardKind === 'gem') {
      this.state.profile.gems += target.amount;
      label = `+${target.amount} 💎`;
    } else {
      this.state.badgeShards = (this.state.badgeShards ?? 0) + target.amount;
      label = `+${target.amount} Mảnh trang trí`;
    }

    this.save();
    return { ok: true, rewardKind: target.rewardKind, amount: target.amount, label, x: target.x, y: target.y };
  }

  public getRemainingFriendBubbleStealsToday(): number {
    const today = getTodayDateStr();
    if (this.state.friendPondBubbleStealDate !== today) {
      return MAX_DAILY_FRIEND_BUBBLE_STEALS;
    }
    return Math.max(0, MAX_DAILY_FRIEND_BUBBLE_STEALS - (this.state.friendPondBubbleStealCount ?? 0));
  }

  public stealFriendPondBubble(friendUid: string): {
    ok: boolean;
    coins: number;
    xp: number;
    remainingToday: number;
    reason?: string;
  } {
    const farm = this.getFriendFarm(friendUid);
    if (!farm) {
      return { ok: false, coins: 0, xp: 0, remainingToday: this.getRemainingFriendBubbleStealsToday(), reason: 'Không tìm thấy ao cá của bạn bè.' };
    }
    const today = getTodayDateStr();
    if (this.state.friendPondBubbleStealDate !== today) {
      this.state.friendPondBubbleStealDate = today;
      this.state.friendPondBubbleStealCount = 0;
    }
    const used = this.state.friendPondBubbleStealCount ?? 0;
    if (used >= MAX_DAILY_FRIEND_BUBBLE_STEALS) {
      return { ok: false, coins: 0, xp: 0, remainingToday: 0, reason: `Hôm nay bạn đã nhặt ké đủ ${MAX_DAILY_FRIEND_BUBBLE_STEALS} bong bóng rồi!` };
    }
    const hasMatureFish = farm.fish.some(f => f.readyToCollect || f.readyAt <= Date.now());
    if (!hasMatureFish && farm.fish.length === 0) {
      return { ok: false, coins: 0, xp: 0, remainingToday: MAX_DAILY_FRIEND_BUBBLE_STEALS - used, reason: `Ao cá nhà ${farm.name} chưa có cá trưởng thành nhả báu vật.` };
    }

    this.state.friendPondBubbleStealCount = used + 1;
    const coins = 18 + Math.floor(Math.random() * 18);
    const xp = 10;
    this.state.profile.coins += coins;
    this.addXp(xp);
    this.updateDailyQuestProgress('earn_gold', coins);
    this.updateAchievementProgress('a1', this.state.profile.coins);

    if (!isLegacyBotId(farm.uid)) {
      const myId = this.getCurrentUserId();
      this.dispatchMail({
        id: `mail_bubblesteal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        fromId: myId,
        fromName: this.state.profile.name,
        fromLevel: this.state.profile.level,
        fromAvatar: this.state.profile.avatar,
        fromAvatarConfig: this.state.avatarConfig,
        toId: farm.uid,
        type: 'message',
        title: `🫧 ${this.state.profile.name} đã nhặt ké bong bóng báu vật!`,
        content: `Mình ghé ao cá nhà bạn thấy cá nhả bong bóng đẹp quá nên nhặt ké 1 phần nhỏ (không làm mất báu vật của bạn đâu!).`,
        payload: { kind: 'gift', coinsGift: 10, rewardHint: '+10 Vàng' },
        status: 'unread',
        createdAt: Date.now(),
      });
    }

    this.addFarmLog('help', '🫧', `Đã nhặt ké bong bóng báu vật ở ao nhà ${farm.name} (+${coins} 🪙, +${xp} XP).`);
    this.save();
    return {
      ok: true,
      coins,
      xp,
      remainingToday: Math.max(0, MAX_DAILY_FRIEND_BUBBLE_STEALS - this.state.friendPondBubbleStealCount),
    };
  }

  public getRemainingFishBreedsToday(): number {
    const today = getTodayDateStr();
    if (this.state.dailyFishBreedDate !== today) {
      return MAX_DAILY_FISH_BREEDS;
    }
    return Math.max(0, MAX_DAILY_FISH_BREEDS - (this.state.dailyFishBreedCount ?? 0));
  }

  public startFishBreeding(params: {
    parentAId: string;
    parentBId: string;
    parentBFishId?: string;
    parentBName?: string;
    fromFriendUid?: string;
    fromFriendName?: string;
  }): { ok: boolean; job?: FishBreedJob; remainingToday?: number; reason?: string } {
    const now = Date.now();
    const today = getTodayDateStr();
    if (this.state.dailyFishBreedDate !== today) {
      this.state.dailyFishBreedDate = today;
      this.state.dailyFishBreedCount = 0;
    }
    const used = this.state.dailyFishBreedCount ?? 0;
    if (used >= MAX_DAILY_FISH_BREEDS) {
      return { ok: false, remainingToday: 0, reason: `Hôm nay bạn đã lai đủ ${MAX_DAILY_FISH_BREEDS} lần rồi! Quay lại ngày mai nhé.` };
    }
    const parentA = this.state.fishPond.find(f => f.id === params.parentAId);
    if (!parentA) return { ok: false, reason: 'Không tìm thấy cá bố/mẹ trong ao nhà bạn!' };
    if (!parentA.readyToCollect && parentA.readyAt > now) {
      return { ok: false, reason: 'Cá phải trưởng thành (100%) mới có thể lai giống!' };
    }

    let parentBFishId = params.parentBFishId;
    let parentBName = params.parentBName;
    if (!params.fromFriendUid) {
      if (params.parentAId === params.parentBId) {
        return { ok: false, reason: 'Hãy chọn 2 con cá khác nhau để lai giống!' };
      }
      const parentB = this.state.fishPond.find(f => f.id === params.parentBId);
      if (!parentB) return { ok: false, reason: 'Không tìm thấy cá ghép đôi trong ao!' };
      if (!parentB.readyToCollect && parentB.readyAt > now) {
        return { ok: false, reason: 'Cả 2 con cá đều phải trưởng thành (100%)!' };
      }
      parentBFishId = parentB.fishId;
      parentBName = parentB.name;
    } else if (!parentBFishId) {
      return { ok: false, reason: 'Thiếu thông tin cá của bạn bè!' };
    }

    const activeJobs = this.state.fishBreedJobs ?? [];
    if (activeJobs.length >= 2) {
      return { ok: false, reason: 'Đang ấp tối đa 2 ổ trứng cá rồi! Hãy nhận cá nở trước nhé.' };
    }
    if (this.state.profile.coins < FISH_BREED_FEE_COINS) {
      return { ok: false, reason: `Cần ${FISH_BREED_FEE_COINS} Vàng phí ấp trứng cá!` };
    }

    this.state.profile.coins -= FISH_BREED_FEE_COINS;
    this.state.dailyFishBreedCount = used + 1;

    const variant = rollFishVariant(parentA.fishId, parentBFishId, Boolean(params.fromFriendUid));
    const job: FishBreedJob = {
      id: `fbj_${now}_${Math.random().toString(36).slice(2, 6)}`,
      parentAId: parentA.id,
      parentAFishId: parentA.fishId,
      parentBId: params.parentBId,
      parentBFishId,
      parentBName,
      fromFriendUid: params.fromFriendUid,
      fromFriendName: params.fromFriendName,
      startedAt: now,
      finishAt: now + FISH_BREED_DURATION_MIN * 60 * 1000,
      resultFishId: variant.fishId,
      resultVariantId: variant.id,
      resultVariantName: variant.name,
      resultRarity: variant.rarity,
    };

    this.state.fishBreedJobs = [...activeJobs, job];

    if (params.fromFriendUid && !isLegacyBotId(params.fromFriendUid)) {
      const myId = this.getCurrentUserId();
      this.dispatchMail({
        id: `mail_fishbreed_${now}_${Math.random().toString(36).slice(2, 6)}`,
        fromId: myId,
        fromName: this.state.profile.name,
        fromLevel: this.state.profile.level,
        fromAvatar: this.state.profile.avatar,
        fromAvatarConfig: this.state.avatarConfig,
        toId: params.fromFriendUid,
        type: 'message',
        title: `💕 ${this.state.profile.name} đã ghép cá ké tại ao bạn!`,
        content: `Mình vừa ghép giống cùng "${parentBName || 'bé cá xinh'}" trong ao nhà bạn. Gửi tặng bạn +50 Vàng cảm ơn nhé!`,
        payload: { kind: 'gift', coinsGift: 50, rewardHint: '+50 Vàng' },
        status: 'unread',
        createdAt: now,
      });
    }

    this.addFarmLog(
      'system',
      '🥚',
      params.fromFriendName
        ? `Đã lai cá ké với ao nhà ${params.fromFriendName}, đang ấp trứng cá!`
        : `Đã bắt đầu ấp trứng cá mới (${FISH_BREED_DURATION_MIN} phút)!`
    );
    this.save();
    return {
      ok: true,
      job,
      remainingToday: Math.max(0, MAX_DAILY_FISH_BREEDS - this.state.dailyFishBreedCount),
    };
  }

  public claimFishBreedJob(jobId: string): {
    ok: boolean;
    fish?: PondFish;
    isNewVariant?: boolean;
    reason?: string;
  } {
    const jobs = this.state.fishBreedJobs ?? [];
    const job = jobs.find(j => j.id === jobId);
    if (!job) return { ok: false, reason: 'Không tìm thấy ổ trứng cá!' };
    if (job.finishAt > Date.now()) {
      return { ok: false, reason: 'Trứng cá chưa đến giờ nở!' };
    }
    const maxCap = this.state.pondCapacity ?? 6;
    if (this.state.fishPond.length >= maxCap) {
      return { ok: false, reason: `Ao cá đã đầy (${this.state.fishPond.length}/${maxCap}). Hãy thu hoạch hoặc mở rộng ao trước nhé!` };
    }

    const baseCfg = FISH_CONFIG.find(c => c.id === job.resultFishId) ?? FISH_CONFIG[0];
    const now = Date.now();
    const babyFish: PondFish = {
      id: `fish_${job.resultFishId}_${now}_${Math.random().toString(36).slice(2, 5)}`,
      fishId: baseCfg.id,
      name: job.resultVariantName,
      releasedAt: now,
      readyAt: now + baseCfg.growTime * 1000,
      readyToCollect: false,
      variantId: job.resultVariantId,
      variantName: job.resultVariantName,
      variantRarity: job.resultRarity,
      bredFromFriend: job.fromFriendName,
    };

    this.state.fishPond = [...this.state.fishPond, babyFish];
    this.state.fishBreedJobs = jobs.filter(j => j.id !== jobId);

    const unlocked = this.state.unlockedFishVariants ?? [];
    const isNewVariant = !unlocked.includes(job.resultVariantId);
    if (isNewVariant) {
      this.state.unlockedFishVariants = [...unlocked, job.resultVariantId];
    }

    this.recordCollection('fish', baseCfg.id, 1);
    this.addXp(job.resultRarity === 'mythic' ? 60 : job.resultRarity === 'rare' ? 35 : 18);

    if (job.resultRarity === 'rare' || job.resultRarity === 'mythic') {
      this.addFarmLog(
        'event',
        job.resultRarity === 'mythic' ? '👑' : '✨',
        `Lai thành công cá ${job.resultRarity === 'mythic' ? 'THẦN THOẠI' : 'Quý Tộc'}: ${job.resultVariantName}!`
      );
    }

    this.save();
    return { ok: true, fish: babyFish, isNewVariant };
  }

  public maybeSpawnPondIntruder(): PondIntruderState | null {
    if (this.state.pondIntruder) return this.state.pondIntruder;
    if (this.state.profile.level < POND_UNLOCK_LEVEL) return null;
    if (this.state.fishPond.length === 0) return null;
    // 28% chance when entering the pond
    if (Math.random() > 0.28) return null;

    const isCat = Math.random() < 0.55;
    const intruder: PondIntruderState = isCat
      ? {
          kind: 'cat',
          name: 'Mèo Hoang rình cá',
          icon: '🐱',
          hp: 3,
          maxHp: 3,
          x: 84,
          y: 22,
          spawnedAt: Date.now(),
        }
      : {
          kind: 'crab',
          name: 'Cua Đá quậy nước',
          icon: '🦀',
          hp: 3,
          maxHp: 3,
          x: 72,
          y: 68,
          spawnedAt: Date.now(),
        };
    this.state.pondIntruder = intruder;
    this.save();
    return intruder;
  }

  public hitPondIntruder(): {
    ok: boolean;
    defeated: boolean;
    hpLeft: number;
    coins?: number;
    xp?: number;
    name?: string;
  } {
    const intruder = this.state.pondIntruder;
    if (!intruder) return { ok: false, defeated: false, hpLeft: 0 };

    const nextHp = intruder.hp - 1;
    if (nextHp <= 0) {
      const coins = 20 + Math.floor(Math.random() * 31); // 20 - 50 Gold
      const xp = 10;
      const name = intruder.name;
      this.state.pondIntruder = null;
      this.state.profile.coins += coins;
      this.addXp(xp);
      this.updateDailyQuestProgress('earn_gold', coins);
      this.updateAchievementProgress('a1', this.state.profile.coins);
      this.addFarmLog('system', intruder.icon, `Đã đuổi ${name} bảo vệ Ao Cá (+${coins} 🪙, +${xp} XP)!`);
      this.save();
      return { ok: true, defeated: true, hpLeft: 0, coins, xp, name };
    }

    this.state.pondIntruder = { ...intruder, hp: nextHp };
    this.save();
    return { ok: true, defeated: false, hpLeft: nextHp, name: intruder.name };
  }

  public getRemainingFriendIntruderHelpsToday(): number {
    const today = getTodayDateStr();
    if (this.state.friendIntruderHelpDate !== today) {
      return MAX_DAILY_FRIEND_INTRUDER_HELPS;
    }
    return Math.max(0, MAX_DAILY_FRIEND_INTRUDER_HELPS - (this.state.friendIntruderHelpCount ?? 0));
  }

  public chaseFriendPondIntruder(friendUid: string): {
    ok: boolean;
    coins: number;
    xp: number;
    remainingToday: number;
    reason?: string;
  } {
    const farm = this.getFriendFarm(friendUid);
    if (!farm) {
      return { ok: false, coins: 0, xp: 0, remainingToday: this.getRemainingFriendIntruderHelpsToday(), reason: 'Không tìm thấy ao cá của bạn bè.' };
    }
    const today = getTodayDateStr();
    if (this.state.friendIntruderHelpDate !== today) {
      this.state.friendIntruderHelpDate = today;
      this.state.friendIntruderHelpCount = 0;
    }
    const used = this.state.friendIntruderHelpCount ?? 0;
    if (used >= MAX_DAILY_FRIEND_INTRUDER_HELPS) {
      return { ok: false, coins: 0, xp: 0, remainingToday: 0, reason: `Hôm nay bạn đã đuổi kẻ phá ao hộ đủ ${MAX_DAILY_FRIEND_INTRUDER_HELPS} lần rồi!` };
    }

    this.state.friendIntruderHelpCount = used + 1;
    const coins = 25;
    const xp = 12;
    this.state.profile.coins += coins;
    this.addXp(xp);
    this.state.friendHelpCount = (this.state.friendHelpCount ?? 0) + 1;
    this.updateDailyQuestProgress('help_friend', 1);
    this.updateDailyQuestProgress('earn_gold', coins);
    this.updateAchievementProgress('a1', this.state.profile.coins);

    if (!isLegacyBotId(farm.uid)) {
      const myId = this.getCurrentUserId();
      this.dispatchMail({
        id: `mail_pondguard_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        fromId: myId,
        fromName: this.state.profile.name,
        fromLevel: this.state.profile.level,
        fromAvatar: this.state.profile.avatar,
        fromAvatarConfig: this.state.avatarConfig,
        toId: farm.uid,
        type: 'message',
        title: `🐱 ${this.state.profile.name} đã đuổi kẻ phá ao hộ bạn!`,
        content: `Mình bắt gặp mèo hoang/cua đá rình ao cá nhà bạn nên đã xua đi giúp rồi. Tặng bạn +20 Vàng nhé!`,
        payload: { kind: 'gift', coinsGift: 20, rewardHint: '+20 Vàng' },
        status: 'unread',
        createdAt: Date.now(),
      });
    }

    this.addFarmLog('help', '🛡️', `Đã đuổi kẻ phá ao hộ nhà ${farm.name} (+${coins} 🪙, +${xp} XP).`);
    this.save();
    return {
      ok: true,
      coins,
      xp,
      remainingToday: Math.max(0, MAX_DAILY_FRIEND_INTRUDER_HELPS - this.state.friendIntruderHelpCount),
    };
  }

  public stealFriendPlot(friendUid: string, plotId: number): StealResult {
    const farm = this.getFriendFarm(friendUid);
    if (!farm) return null;
    const plot = farm.plots.find(p => p.id === plotId);
    if (!plot || !plot.isUnlocked || !plot.cropId || plot.growthStage !== 3 || plot.stolenByMe) return null;

    const crop = CROPS_CONFIG.find(c => c.id === plot.cropId);
    if (!crop) return null;

    // Check if friend's guard dog catches the player (30% - 40% chance)
    const dogActive = Boolean(farm.guardDog && farm.guardDog.isGuarding);
    const catchChance = farm.guardDogChance ?? 0.35;
    if (dogActive && Math.random() < catchChance) {
      const lostCoins = Math.min(this.state.profile.coins, DOG_STEAL_PENALTY);
      this.state.profile.coins = Math.max(0, this.state.profile.coins - lostCoins);
      this.addFarmLog('dog', '🐶', `Bị ${farm.guardDog?.name ?? 'Chó giữ nhà'} nhà ${farm.name} đuổi (-${lostCoins} 🪙).`);
      this.save();
      return {
        status: 'caught',
        lostCoins,
        dogName: farm.guardDog?.name ?? 'Chó giữ nhà',
      };
    }

    plot.stolenByMe = true;
    const existing = this.state.inventory.find(i => i.type === 'crop' && i.itemId === crop.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.state.inventory.push({
        id: `crop_${Date.now()}_${Math.random()}`,
        type: 'crop',
        itemId: crop.id,
        name: crop.name,
        icon: crop.icon,
        quantity: 1,
      });
    }

    this.save();
    return {
      status: 'stolen',
      cropName: crop.name,
      icon: crop.icon,
    };
  }

  // --- Guard Dog / 30-Pet House Actions ---

  public getActivePetConfig(): PetSpeciesConfig {
    return getPetSpecies(this.state.activePetId || this.state.guardDog?.breedId);
  }

  public getPetProgress(petId?: string): PetProgressEntry {
    const id = petId || this.state.activePetId || this.state.guardDog?.breedId || 'yellow_dog';
    const existing = this.state.petProgress?.[id];
    if (!existing) return createDefaultPetProgress();
    const lvl = Math.max(1, Math.floor(existing.petLevel || 1));
    return {
      petLevel: lvl,
      petExp: Math.max(0, Math.floor(existing.petExp || 0)),
      growthStage: getPetGrowthStage(lvl),
    };
  }

  private addPetExp(
    petId: string,
    amount: number
  ): { petExpGain: number; leveledUp: boolean; newLevel: number; newStage: PetGrowthStage } {
    if (!this.state.petProgress || typeof this.state.petProgress !== 'object') {
      this.state.petProgress = {};
    }
    const current = this.getPetProgress(petId);
    let petLevel = current.petLevel;
    let petExp = current.petExp + Math.max(0, Math.round(amount));
    let leveledUp = false;
    while (petExp >= getPetExpForNextLevel(petLevel) && petLevel < 30) {
      petExp -= getPetExpForNextLevel(petLevel);
      petLevel += 1;
      leveledUp = true;
    }
    const growthStage = getPetGrowthStage(petLevel);
    this.state.petProgress[petId] = {
      petLevel,
      petExp,
      growthStage,
    };
    if (leveledUp) {
      const petCfg = getPetSpecies(petId);
      const stageText = growthStage === 'adult' ? 'Trưởng thành' : growthStage === 'teen' ? 'Thiếu niên' : 'Sơ sinh';
      this.addFarmLog('dog', petCfg.icon, `Bé ${petCfg.shortName} đã lên Lv.${petLevel} (${stageText})!`);
    }
    return { petExpGain: Math.max(0, Math.round(amount)), leveledUp, newLevel: petLevel, newStage: growthStage };
  }

  public getPetSkillBonus(stat: PetSkillStat): number {
    if (!Array.isArray(this.state.ownedPets) || this.state.ownedPets.length === 0) return 0;
    const pet = this.getActivePetConfig();
    const base = pet.skill.effects[stat] ?? 0;
    if (base <= 0) return 0;
    const progress = this.getPetProgress(pet.id);
    return Math.round(base * getPetSkillMultiplier(progress.petLevel));
  }

  public getFollowingPetId(): string | null {
    if (!this.state.petFollowsOwner) return null;
    const id = this.state.followingPetId;
    if (!id) return null;
    return Array.isArray(this.state.ownedPets) && this.state.ownedPets.includes(id) ? id : null;
  }

  public getGuardingPetId(): string | null {
    const id = this.state.guardingPetId;
    if (!id) return null;
    return Array.isArray(this.state.ownedPets) && this.state.ownedPets.includes(id) ? id : null;
  }

  public getUnlockedPetRooms(): number {
    return getUnlockedPetRoomCount(this.state.profile?.level ?? 1);
  }

  public getPetRoomAssignments(): Record<string, number> {
    return normalizePetRoomAssignments(
      this.state.ownedPets ?? [],
      this.state.petRoomAssignments,
      this.getUnlockedPetRooms()
    );
  }

  public getMainPetId(): string | null {
    const assignments = this.getPetRoomAssignments();
    for (const [petId, room] of Object.entries(assignments)) {
      if (room === 1 && this.state.ownedPets.includes(petId)) {
        return petId;
      }
    }
    return null;
  }

  public getPetCustomNames(): Record<string, string> {
    return sanitizePetCustomNames(this.state.petCustomNames);
  }

  public getRoomCustomNames(): Record<number, string> {
    return sanitizeRoomCustomNames(this.state.roomCustomNames);
  }

  public getPetDisplayName(petId: string, useShort = false): string {
    const pet = getPetSpecies(petId);
    const fallback = useShort ? pet.shortName : pet.name;
    return getPetDisplayName(petId, fallback, this.state.petCustomNames);
  }

  public getRoomDisplayName(roomNumber: number): string {
    return getRoomDisplayName(roomNumber, this.state.roomCustomNames);
  }

  public setPetCustomName(
    petId: string,
    rawName: string
  ): { ok: boolean; name: string; reset: boolean } {
    if (!petId || !this.state.ownedPets.includes(petId)) {
      const fallback = getPetSpecies(petId).name;
      return { ok: false, name: fallback, reset: false };
    }
    const cleaned = rawName.replace(/\s+/g, ' ').trim().slice(0, MAX_PET_CUSTOM_NAME_LEN);
    const next = { ...sanitizePetCustomNames(this.state.petCustomNames) };
    const pet = getPetSpecies(petId);
    let reset = false;
    if (!cleaned) {
      delete next[petId];
      reset = true;
    } else {
      next[petId] = cleaned;
    }
    this.state.petCustomNames = next;
    this.save();
    return { ok: true, name: reset ? pet.name : cleaned, reset };
  }

  public setRoomCustomName(
    roomNumber: number,
    rawName: string
  ): { ok: boolean; name: string; reset: boolean } {
    const roomNum = Math.floor(Number(roomNumber));
    const unlocked = this.getUnlockedPetRooms();
    if (!Number.isFinite(roomNum) || roomNum < 1 || roomNum > unlocked) {
      return { ok: false, name: `Phòng ${Math.max(1, roomNum || 1)}`, reset: false };
    }
    const cleaned = rawName.replace(/\s+/g, ' ').trim().slice(0, MAX_ROOM_CUSTOM_NAME_LEN);
    const next = { ...sanitizeRoomCustomNames(this.state.roomCustomNames) };
    let reset = false;
    if (!cleaned) {
      delete next[roomNum];
      reset = true;
    } else {
      next[roomNum] = cleaned;
    }
    this.state.roomCustomNames = next;
    this.save();
    return { ok: true, name: reset ? `Phòng ${roomNum}` : cleaned, reset };
  }

  public getPendingPetRoomMigrationCount(): number {
    return this.pendingPetRoomMigrationCount;
  }

  public consumePetRoomMigrationNotice(): number {
    const count = this.pendingPetRoomMigrationCount;
    this.pendingPetRoomMigrationCount = 0;
    return count;
  }

  public getEffectivePetBiteChance(): number {
    const guardingId = this.getGuardingPetId();
    if (!guardingId) return 0;
    const pet = getPetSpecies(guardingId);
    const equipped = this.state.petItems?.equippedAccessoryIds ?? this.state.guardDog.equippedAccessoryIds ?? [];
    const bonus = equipped.reduce((sum, id) => {
      const acc = getPetAccessory(id);
      if (acc?.biteChanceBonus) return sum + acc.biteChanceBonus;
      const legacy = PET_ITEMS_CONFIG.find(p => p.id === id);
      return sum + (legacy?.biteChanceBonus ?? 0);
    }, 0);
    return Math.min(0.95, pet.biteChance + (pet.skill.guardBonus ?? 0) + bonus);
  }

  public feedGuardDog(): boolean {
    if (this.state.profile.coins < DOG_FEED_COST) return false;
    const now = Date.now();
    this.state.profile.coins -= DOG_FEED_COST;
    this.state.guardDog.foodLevel = 100;
    this.state.guardDog.isGuarding = true;
    this.state.guardDog.lastFedAt = now;
    this.state.guardDog.guardUntil = Math.max(now, this.state.guardDog.guardUntil ?? now) + 3600 * 1000;
    this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 75) + 10);
    this.save();
    return true;
  }

  public adoptOrSelectPet(petId: string): { ok: boolean; reason?: string; adopted?: boolean; pet?: PetSpeciesConfig } {
    const pet = PET_SPECIES_CONFIG.find(p => p.id === petId);
    if (!pet) return { ok: false, reason: 'Không tìm thấy loài thú cưng!' };

    if (!Array.isArray(this.state.ownedPets)) {
      this.state.ownedPets = [];
    }
    const alreadyOwned = this.state.ownedPets.includes(pet.id);
    if (!alreadyOwned) {
      if (pet.exclusiveBadge) {
        return { ok: false, reason: pet.exclusiveHint ?? 'Thú cưng độc quyền không bán bằng Vàng!' };
      }
      if (this.state.profile.level < pet.requiredLevel) {
        return { ok: false, reason: `Cần đạt Cấp ${pet.requiredLevel} để mở khóa!` };
      }
      if (this.state.profile.coins < pet.upgradeCostCoins) {
        return { ok: false, reason: 'Không đủ Vàng!' };
      }
      if (pet.upgradeCostGems && this.state.profile.gems < pet.upgradeCostGems) {
        return { ok: false, reason: 'Không đủ Kim cương!' };
      }
      this.state.profile.coins -= pet.upgradeCostCoins;
      if (pet.upgradeCostGems) {
        this.state.profile.gems -= pet.upgradeCostGems;
      }
      this.state.ownedPets = [...this.state.ownedPets, pet.id];
      if (!this.state.petProgress) this.state.petProgress = {};
      if (!this.state.petProgress[pet.id]) {
        this.state.petProgress[pet.id] = createDefaultPetProgress();
      }
      this.ensureCollectionDiscovered('pet', pet.id);
    }

    const now = Date.now();
    this.state.activePetId = pet.id;
    if (!alreadyOwned) {
      // Auto-place newly adopted pet in the first unlocked room with free capacity; otherwise keep in collection/storage
      const unlocked = this.getUnlockedPetRooms();
      const assignments = this.getPetRoomAssignments();
      const roomCounts: Record<number, number> = {};
      for (const r of Object.values(assignments)) {
        roomCounts[r] = (roomCounts[r] ?? 0) + 1;
      }
      for (let r = 1; r <= unlocked; r++) {
        if ((roomCounts[r] ?? 0) < PET_ROOM_CAPACITY) {
          assignments[pet.id] = r;
          if (r === 1) {
            this.state.mainPetId = pet.id;
            this.state.activePetId = pet.id;
          }
          break;
        }
      }
      this.state.petRoomAssignments = assignments;
      this.state.guardDog = {
        ...this.state.guardDog,
        foodLevel: Math.max(this.state.guardDog.foodLevel ?? 80, 100),
        lastFedAt: now,
        guardUntil: Math.max(now, this.state.guardDog.guardUntil ?? now) + 3600 * 1000,
      };
      this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 80) + 15);
      this.addFarmLog('dog', pet.icon, `Đã đón bé ${pet.name} về Nhà Thú Cưng!`);
    }
    this.save();
    return { ok: true, adopted: !alreadyOwned, pet };
  }

  public buyPetFood(foodId: string, useAndBuy = true): { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; foodName?: string; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number } {
    const food = getPetFood(foodId);
    if (!food) return { ok: false, reason: 'Món ăn không tồn tại!' };
    if (food.craftOnly) {
      return { ok: false, reason: 'Món này chỉ nhận được khi xay tại Xưởng Thức Ăn!' };
    }
    if (this.state.profile.level < food.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${food.requiredLevel}!` };
    }
    if (this.state.profile.coins < food.buyPriceCoins) {
      return { ok: false, reason: 'Không đủ Vàng!' };
    }
    if (food.buyPriceGems && this.state.profile.gems < food.buyPriceGems) {
      return { ok: false, reason: 'Không đủ Kim cương!' };
    }
    this.state.profile.coins -= food.buyPriceCoins;
    if (food.buyPriceGems) this.state.profile.gems -= food.buyPriceGems;
    this.state.petItems.foods[food.id] = (this.state.petItems.foods[food.id] ?? 0) + 1;
    if (useAndBuy) {
      return this.usePetFood(food.id);
    }
    this.save();
    return { ok: true, foodName: food.name };
  }

  public usePetFood(foodId: string): { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; foodName?: string; xpBonus?: number; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number } {
    const food = getPetFood(foodId);
    if (!food) return { ok: false, reason: 'Món ăn không tồn tại!' };
    const qty = this.state.petItems.foods[food.id] ?? 0;
    if (qty <= 0) return { ok: false, reason: 'Hết món này, hãy mua thêm!' };

    this.state.petItems.foods[food.id] = qty - 1;
    const pet = this.getActivePetConfig();
    const isFav = isFoodFavoriteForPet(food, pet);
    const mult = isFav ? 1.5 : 1;
    const happinessGain = Math.round(food.happinessGain * mult);
    const friendlinessGain = Math.round(food.friendlinessGain * mult);
    const petExpRes = this.addPetExp(pet.id, Math.round(14 * mult));

    const now = Date.now();
    this.state.guardDog.foodLevel = Math.min(100, (this.state.guardDog.foodLevel ?? 0) + food.hungerGain);
    this.state.guardDog.isGuarding = true;
    this.state.guardDog.lastFedAt = now;
    this.state.guardDog.guardUntil = Math.max(now, this.state.guardDog.guardUntil ?? now) + food.guardHours * 3600 * 1000;
    this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 70) + happinessGain);
    this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + friendlinessGain);
    if (food.xpBonus && food.xpBonus > 0) {
      this.addXp(food.xpBonus);
    }
    this.updateDailyQuestProgress('pet_feed', 1);
    this.save();
    return {
      ok: true,
      isFavorite: isFav,
      happinessGain,
      friendlinessGain,
      foodName: food.name,
      xpBonus: food.xpBonus,
      petExpGain: petExpRes.petExpGain,
      petLeveledUp: petExpRes.leveledUp,
      petNewLevel: petExpRes.newLevel,
    };
  }

  public setFollowingPet(petId: string | null): {
    ok: boolean;
    reason?: string;
    clearedGuard?: boolean;
    followingPetId: string | null;
  } {
    if (petId !== null && !this.state.ownedPets.includes(petId)) {
      return { ok: false, reason: 'Bạn chưa sở hữu thú cưng này!', followingPetId: this.getFollowingPetId() };
    }
    let clearedGuard = false;
    if (petId !== null && this.getGuardingPetId() === petId) {
      this.state.guardingPetId = null;
      this.state.guardDog = { ...this.state.guardDog, isGuarding: false };
      clearedGuard = true;
    }
    this.state.followingPetId = petId;
    this.state.petFollowsOwner = Boolean(petId);
    if (petId) {
      this.state.activePetId = petId;
    }
    this.save();
    return { ok: true, clearedGuard, followingPetId: petId };
  }

  public setGuardingPet(petId: string | null): {
    ok: boolean;
    reason?: string;
    clearedFollow?: boolean;
    guardingPetId: string | null;
  } {
    if (petId !== null && !this.state.ownedPets.includes(petId)) {
      return { ok: false, reason: 'Bạn chưa sở hữu thú cưng này!', guardingPetId: this.getGuardingPetId() };
    }
    let clearedFollow = false;
    if (petId !== null && this.getFollowingPetId() === petId) {
      this.state.followingPetId = null;
      this.state.petFollowsOwner = false;
      clearedFollow = true;
    }
    this.state.guardingPetId = petId;
    if (petId) {
      const pet = getPetSpecies(petId);
      this.state.activePetId = petId;
      this.state.guardDog = {
        ...this.state.guardDog,
        breedId: pet.id,
        name: pet.name,
        isGuarding: true,
      };
    } else {
      this.state.guardDog = {
        ...this.state.guardDog,
        isGuarding: false,
      };
    }
    this.save();
    return { ok: true, clearedFollow, guardingPetId: petId };
  }

  public assignPetToRoom(
    petId: string,
    roomNumber: number | null
  ): { ok: boolean; reason?: string; roomNumber: number | null } {
    if (!this.state.ownedPets.includes(petId)) {
      return { ok: false, reason: 'Bạn chưa sở hữu thú cưng này!', roomNumber: null };
    }
    const unlocked = this.getUnlockedPetRooms();
    const assignments = { ...this.getPetRoomAssignments() };
    const previousRoom = assignments[petId] ?? null;
    if (roomNumber === null) {
      delete assignments[petId];
      this.state.petRoomAssignments = assignments;
      if (previousRoom === 1) {
        this.state.mainPetId = null;
      }
      this.save();
      return { ok: true, roomNumber: null };
    }
    const targetRoom = Math.floor(roomNumber);
    if (targetRoom < 1 || targetRoom > unlocked) {
      return {
        ok: false,
        reason: `${this.getRoomDisplayName(targetRoom)} chưa mở khóa!`,
        roomNumber: previousRoom,
      };
    }
    const countInTarget = Object.entries(assignments).filter(
      ([pid, r]) => pid !== petId && r === targetRoom
    ).length;
    if (countInTarget >= PET_ROOM_CAPACITY) {
      return {
        ok: false,
        reason: `${this.getRoomDisplayName(targetRoom)} đã đầy (${PET_ROOM_CAPACITY}/${PET_ROOM_CAPACITY}). Hãy cất bé đang ở phòng đó vào Kho trước!`,
        roomNumber: previousRoom,
      };
    }
    assignments[petId] = targetRoom;
    this.state.petRoomAssignments = assignments;
    if (targetRoom === 1) {
      // Room 1 pet is always the Main Pet
      this.state.mainPetId = petId;
      this.state.activePetId = petId;
    } else if (previousRoom === 1) {
      this.state.mainPetId = null;
    }
    this.save();
    return { ok: true, roomNumber: targetRoom };
  }

  public togglePetFollowsOwner(): boolean {
    if (this.getFollowingPetId()) {
      this.setFollowingPet(null);
      return false;
    }
    const mainPetId = this.getMainPetId();
    const target =
      mainPetId ??
      (this.state.ownedPets.includes(this.state.activePetId)
        ? this.state.activePetId
        : this.state.ownedPets[0] ?? null);
    if (!target) return false;
    this.setFollowingPet(target);
    return true;
  }

  public buyUniversalPetFood(qty = 1): { ok: boolean; reason?: string; qty?: number } {
    const food = getPetFood(UNIVERSAL_PET_FOOD_ID);
    if (!food) return { ok: false, reason: 'Không tìm thấy thức ăn đa năng!' };
    const count = Math.max(1, Math.floor(qty));
    const totalCost = food.buyPriceCoins * count;
    if (this.state.profile.coins < totalCost) {
      return { ok: false, reason: 'Không đủ Vàng!' };
    }
    this.state.profile.coins -= totalCost;
    this.state.petItems.foods[food.id] = (this.state.petItems.foods[food.id] ?? 0) + count;
    this.save();
    return { ok: true, qty: this.state.petItems.foods[food.id] };
  }

  public feedActivePetFromTray(): {
    ok: boolean;
    reason?: string;
    foodName?: string;
    isFullDay?: boolean;
    happinessGain?: number;
    hungerGain?: number;
    petExpGain?: number;
    petLeveledUp?: boolean;
    petNewLevel?: number;
  } {
    if (!Array.isArray(this.state.ownedPets) || this.state.ownedPets.length === 0) {
      return {
        ok: false,
        reason: 'Bạn chưa có thú cưng nào! Hãy ghé Shop mua bé đầu tiên nhé.',
      };
    }
    const foods = this.state.petItems?.foods ?? {};
    // Prioritize crafted full-day foods first, then universal quick food, then any owned legacy food
    const priorityOrder = [
      'food_milled_mythic_elixir',
      'food_milled_dog_feast',
      'food_milled_treat',
      'food_milled_pet',
      UNIVERSAL_PET_FOOD_ID,
      ...Object.keys(foods),
    ];
    const pickedId = priorityOrder.find(id => (foods[id] ?? 0) > 0 && Boolean(getPetFood(id)));
    if (!pickedId) {
      return {
        ok: false,
        reason: 'Khay thức ăn đang trống! Hãy mua Hạt Ăn Nhanh Đa Năng ở Cửa hàng hoặc chế biến tại Nhà Máy.',
      };
    }
    const foodCfg = getPetFood(pickedId);
    const res = this.usePetFood(pickedId);
    if (!res.ok) return { ok: false, reason: res.reason };
    return {
      ok: true,
      foodName: res.foodName,
      isFullDay: Boolean(foodCfg?.craftOnly),
      happinessGain: res.happinessGain,
      hungerGain: foodCfg?.hungerGain,
      petExpGain: res.petExpGain,
      petLeveledUp: res.petLeveledUp,
      petNewLevel: res.petNewLevel,
    };
  }

  private ensurePetShopState(): PetShopState {
    this.state.petShop = sanitizePetShopState(this.state.petShop);
    return this.state.petShop;
  }

  /**
   * Internal helper for future quests/events to unlock a species Signature set.
   * Signature sets are NEVER sold for coins or gems.
   */
  public unlockPetSignatureSet(setId: string): { ok: boolean; reason?: string; alreadyUnlocked?: boolean } {
    const set = findSignatureSetById(setId);
    if (!set) return { ok: false, reason: 'Không tìm thấy bộ Signature!' };
    const shop = this.ensurePetShopState();
    if (shop.unlockedSignatureIds.includes(setId)) {
      return { ok: true, alreadyUnlocked: true };
    }
    shop.unlockedSignatureIds = [...shop.unlockedSignatureIds, setId];
    this.save();
    return { ok: true, alreadyUnlocked: false };
  }

  public equipPetSignatureSet(
    petId: string,
    setId: string
  ): { ok: boolean; reason?: string } {
    const set = findSignatureSetById(setId);
    if (!set || set.petId !== petId) {
      return { ok: false, reason: 'Bộ Signature không thuộc loài thú cưng này!' };
    }
    const shop = this.ensurePetShopState();
    if (!shop.unlockedSignatureIds.includes(setId)) {
      return { ok: false, reason: 'Bộ Signature này chỉ mở khóa qua Nhiệm vụ / Sự kiện!' };
    }
    const custom = getOrCreatePetCustomization(shop, petId);
    custom.equippedBySlot = {
      hat: set.items.hat.id,
      outfit: set.items.outfit.id,
      shoes: set.items.shoes.id,
      glasses: set.items.glasses.id,
    };
    custom.slotColors = {
      hat: set.items.hat.defaultColor,
      outfit: set.items.outfit.defaultColor,
      shoes: set.items.shoes.defaultColor,
      glasses: set.items.glasses.defaultColor,
    };
    shop.customizations[petId] = custom;
    this.save();
    return { ok: true };
  }

  public buyPetShopOutfitItem(
    petId: string,
    itemId: string,
    colorHex?: string
  ): { ok: boolean; reason?: string; alreadyOwned?: boolean } {
    if (!this.state.ownedPets.includes(petId)) {
      return { ok: false, reason: 'Bạn cần sở hữu loài thú cưng này trước khi mua đồ cho bé!' };
    }
    const item = findPetOutfitItemById(itemId);
    if (!item) {
      return { ok: false, reason: 'Vật phẩm không còn tồn tại trong cửa hàng!' };
    }
    if (item.petId !== 'all' && item.petId !== petId) {
      return { ok: false, reason: 'Vật phẩm không thuộc loài thú cưng này!' };
    }
    const shop = this.ensurePetShopState();
    if (item.isSignature) {
      if (!item.signatureSetId || !shop.unlockedSignatureIds.includes(item.signatureSetId)) {
        return { ok: false, reason: 'Đồ Signature không bán bằng xu! Hãy mở khóa qua Nhiệm vụ / Sự kiện.' };
      }
      const custom = getOrCreatePetCustomization(shop, petId);
      custom.equippedBySlot[item.slot] = item.id;
      custom.slotColors[item.slot] = colorHex ?? item.defaultColor;
      shop.customizations[petId] = custom;
      this.save();
      return { ok: true, alreadyOwned: true };
    }

    const alreadyOwned = shop.ownedItemIds.includes(item.id);
    if (!alreadyOwned) {
      if (this.state.profile.coins < item.priceCoins) {
        return { ok: false, reason: 'Không đủ Vàng!' };
      }
      if (item.priceGems && this.state.profile.gems < item.priceGems) {
        return { ok: false, reason: 'Không đủ Kim cương!' };
      }
      this.state.profile.coins -= item.priceCoins;
      if (item.priceGems) this.state.profile.gems -= item.priceGems;
      shop.ownedItemIds = [...shop.ownedItemIds, item.id];
    }
    const custom = getOrCreatePetCustomization(shop, petId);
    custom.equippedBySlot[item.slot] = item.id;
    custom.slotColors[item.slot] = colorHex ?? custom.slotColors[item.slot] ?? item.defaultColor;
    shop.customizations[petId] = custom;
    this.save();
    return { ok: true, alreadyOwned };
  }

  public equipPetShopOutfitItem(
    petId: string,
    slot: PetOutfitSlot,
    itemId: string | null,
    colorHex?: string
  ): boolean {
    const shop = this.ensurePetShopState();
    const custom = getOrCreatePetCustomization(shop, petId);
    if (itemId === null) {
      delete custom.equippedBySlot[slot];
    } else {
      const item = findPetOutfitItemById(itemId);
      if (!item) return false;
      if (item.isSignature) {
        if (!item.signatureSetId || !shop.unlockedSignatureIds.includes(item.signatureSetId)) {
          return false;
        }
      } else if (!shop.ownedItemIds.includes(itemId)) {
        return false;
      }
      custom.equippedBySlot[slot] = itemId;
      if (colorHex) custom.slotColors[slot] = colorHex;
    }
    shop.customizations[petId] = custom;
    this.save();
    return true;
  }

  public setPetShopItemColor(petId: string, slot: PetOutfitSlot, colorHex: string): boolean {
    const shop = this.ensurePetShopState();
    const custom = getOrCreatePetCustomization(shop, petId);
    custom.slotColors[slot] = colorHex;
    shop.customizations[petId] = custom;
    this.save();
    return true;
  }

  public buyOrSelectPetHairstyle(
    petId: string,
    hairId: string,
    hairColor?: string
  ): { ok: boolean; reason?: string } {
    if (!this.state.ownedPets.includes(petId)) {
      return { ok: false, reason: 'Bạn cần sở hữu loài thú cưng này trước!' };
    }
    const hair = findPetHairstyleById(hairId);
    if (!hair || hair.petId !== petId) {
      return { ok: false, reason: 'Kiểu tóc không hợp lệ!' };
    }
    const shop = this.ensurePetShopState();
    const owned = shop.ownedHairstyleIds.includes(hair.id) || hair.priceCoins === 0;
    if (!owned) {
      if (this.state.profile.coins < hair.priceCoins) {
        return { ok: false, reason: 'Không đủ Vàng để mở kiểu tóc này!' };
      }
      this.state.profile.coins -= hair.priceCoins;
      shop.ownedHairstyleIds = [...shop.ownedHairstyleIds, hair.id];
    }
    const custom = getOrCreatePetCustomization(shop, petId);
    custom.hairstyleId = hair.id;
    custom.hairColor = hairColor ?? custom.hairColor ?? hair.defaultColor;
    shop.customizations[petId] = custom;
    this.save();
    return { ok: true };
  }

  public buyOrSelectPetFurColor(
    petId: string,
    colorHex: string | null
  ): { ok: boolean; reason?: string } {
    if (!this.state.ownedPets.includes(petId)) {
      return { ok: false, reason: 'Bạn cần sở hữu loài thú cưng này trước!' };
    }
    const shop = this.ensurePetShopState();
    const custom = getOrCreatePetCustomization(shop, petId);
    if (colorHex === null) {
      custom.furColor = null;
      shop.customizations[petId] = custom;
      this.save();
      return { ok: true };
    }
    const ownedColors = shop.ownedFurColors[petId] ?? [];
    if (!ownedColors.includes(colorHex)) {
      const price = 250;
      if (this.state.profile.coins < price) {
        return { ok: false, reason: `Không đủ ${price} Vàng để nhuộm màu lông!` };
      }
      this.state.profile.coins -= price;
      shop.ownedFurColors[petId] = [...ownedColors, colorHex];
    }
    custom.furColor = colorHex;
    shop.customizations[petId] = custom;
    this.save();
    return { ok: true };
  }

  public buyPetToy(toyId: string, useAndBuy = true): { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; toyName?: string; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number } {
    const toy = getPetToy(toyId);
    if (!toy) return { ok: false, reason: 'Đồ chơi không tồn tại!' };
    if (this.state.profile.level < toy.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${toy.requiredLevel}!` };
    }
    if (this.state.profile.coins < toy.buyPriceCoins) {
      return { ok: false, reason: 'Không đủ Vàng!' };
    }
    if (toy.buyPriceGems && this.state.profile.gems < toy.buyPriceGems) {
      return { ok: false, reason: 'Không đủ Kim cương!' };
    }
    this.state.profile.coins -= toy.buyPriceCoins;
    if (toy.buyPriceGems) this.state.profile.gems -= toy.buyPriceGems;
    this.state.petItems.toys[toy.id] = (this.state.petItems.toys[toy.id] ?? 0) + 1;
    if (useAndBuy) {
      return this.usePetToy(toy.id);
    }
    this.save();
    return { ok: true, toyName: toy.name };
  }

  public usePetToy(toyId: string): { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; toyName?: string; xpBonus?: number; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number } {
    const toy = getPetToy(toyId);
    if (!toy) return { ok: false, reason: 'Đồ chơi không tồn tại!' };
    const qty = this.state.petItems.toys[toy.id] ?? 0;
    if (qty <= 0) return { ok: false, reason: 'Chưa có đồ chơi này!' };

    // Keep toys reusable once owned (or just let players enjoy them happily!)
    const pet = this.getActivePetConfig();
    const isFav = isToyFavoriteForPet(toy, pet);
    const mult = isFav ? 1.5 : 1;
    const happinessGain = Math.round(toy.happinessGain * mult);
    const friendlinessGain = Math.round(toy.friendlinessGain * mult);
    const petExpRes = this.addPetExp(pet.id, Math.round(8 * mult));

    this.state.petItems.lastToyId = toy.id;
    this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 70) + happinessGain);
    this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + friendlinessGain);
    if (toy.xpBonus && toy.xpBonus > 0 && qty === 1) {
      this.addXp(Math.round(toy.xpBonus * 0.4));
    }
    this.updateDailyQuestProgress('pet_play', 1);
    this.save();
    return {
      ok: true,
      isFavorite: isFav,
      happinessGain,
      friendlinessGain,
      toyName: toy.name,
      xpBonus: toy.xpBonus,
      petExpGain: petExpRes.petExpGain,
      petLeveledUp: petExpRes.leveledUp,
      petNewLevel: petExpRes.newLevel,
    };
  }

  public buyPetAccessory(accId: string): { ok: boolean; reason?: string; isFavorite?: boolean; accName?: string } {
    const acc = getPetAccessory(accId);
    if (!acc) return { ok: false, reason: 'Phụ kiện không tồn tại!' };
    if (this.state.profile.level < acc.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${acc.requiredLevel}!` };
    }
    if (this.state.petItems.ownedAccessoryIds.includes(acc.id)) {
      this.togglePetAccessoryV2(acc.id);
      return { ok: true, accName: acc.name };
    }
    if (this.state.profile.coins < acc.buyPriceCoins) {
      return { ok: false, reason: 'Không đủ Vàng!' };
    }
    if (acc.buyPriceGems && this.state.profile.gems < acc.buyPriceGems) {
      return { ok: false, reason: 'Không đủ Kim cương!' };
    }
    this.state.profile.coins -= acc.buyPriceCoins;
    if (acc.buyPriceGems) this.state.profile.gems -= acc.buyPriceGems;
    this.state.petItems.ownedAccessoryIds = [...this.state.petItems.ownedAccessoryIds, acc.id];
    this.state.guardDog.ownedAccessoryIds = [...this.state.petItems.ownedAccessoryIds];

    const pet = this.getActivePetConfig();
    const isFav = isAccessoryFavoriteForPet(acc, pet);
    const bonusFriend = Math.round(acc.friendlinessBonus * (isFav ? 1.5 : 1));
    this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + bonusFriend);

    // Equip into its slot (replacing previous item in same slot so accessories don't overlap)
    const nextEquipped = this.state.petItems.equippedAccessoryIds.filter(existingId => {
      const ex = getPetAccessory(existingId);
      return !ex || ex.slot !== acc.slot;
    });
    nextEquipped.push(acc.id);
    this.state.petItems.equippedAccessoryIds = nextEquipped;
    this.state.guardDog.equippedAccessoryIds = [...nextEquipped];
    this.save();
    return { ok: true, isFavorite: isFav, accName: acc.name };
  }

  public togglePetAccessoryV2(accId: string): boolean {
    if (!this.state.petItems.ownedAccessoryIds.includes(accId)) return false;
    const acc = getPetAccessory(accId);
    const current = this.state.petItems.equippedAccessoryIds;
    let next: string[];
    if (current.includes(accId)) {
      next = current.filter(id => id !== accId);
    } else if (acc) {
      next = [
        ...current.filter(existingId => {
          const ex = getPetAccessory(existingId);
          return !ex || ex.slot !== acc.slot;
        }),
        accId,
      ];
    } else {
      next = [...current, accId];
    }
    this.state.petItems.equippedAccessoryIds = next;
    this.state.guardDog.equippedAccessoryIds = [...next];
    this.save();
    return true;
  }

  public petInteractTap(): { happinessGain: number; friendlinessGain: number; petExpGain: number; petLeveledUp: boolean; petNewLevel: number } {
    if (!Array.isArray(this.state.ownedPets) || this.state.ownedPets.length === 0) {
      return { happinessGain: 0, friendlinessGain: 0, petExpGain: 0, petLeveledUp: false, petNewLevel: 1 };
    }
    const today = getTodayDateStr();
    if (this.state.petTapDate !== today) {
      this.state.petTapDate = today;
      this.state.petTapCount = 0;
    }
    const pet = this.getActivePetConfig();
    let petExpRes = { petExpGain: 0, leveledUp: false, newLevel: this.getPetProgress(pet.id).petLevel, newStage: this.getPetProgress(pet.id).growthStage };
    if ((this.state.petTapCount ?? 0) < 10) {
      this.state.petTapCount = (this.state.petTapCount ?? 0) + 1;
      petExpRes = this.addPetExp(pet.id, 3);
    }
    this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 75) + 2);
    this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + 1);
    this.updateDailyQuestProgress('pet_interact', 1);
    this.save(false);
    return {
      happinessGain: 2,
      friendlinessGain: 1,
      petExpGain: petExpRes.petExpGain,
      petLeveledUp: petExpRes.leveledUp,
      petNewLevel: petExpRes.newLevel,
    };
  }

  public buyPetItem(itemId: string): { ok: boolean; reason?: string; item?: PetItemConfig } {
    const item = PET_ITEMS_CONFIG.find(p => p.id === itemId);
    if (!item) return { ok: false, reason: 'Vật phẩm không tồn tại!' };
    if (this.state.profile.level < item.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${item.requiredLevel}!` };
    }

    const owned = this.state.petItems.ownedAccessoryIds ?? [];
    if (item.kind === 'accessory' && owned.includes(item.id)) {
      return { ok: false, reason: 'Bạn đã sở hữu phụ kiện này!' };
    }
    if (this.state.profile.coins < item.buyPrice) {
      return { ok: false, reason: 'Không đủ vàng để mua!' };
    }

    const now = Date.now();
    this.state.profile.coins -= item.buyPrice;

    if (item.kind === 'food') {
      const hoursMs = (item.guardHours ?? 1) * 3600 * 1000;
      const baseTime = Math.max(now, this.state.guardDog.guardUntil ?? now);
      this.state.guardDog.guardUntil = baseTime + hoursMs;
      this.state.guardDog.foodLevel = 100;
      this.state.guardDog.isGuarding = true;
      this.state.guardDog.lastFedAt = now;
      if (item.xpBonus && item.xpBonus > 0) {
        this.addXp(item.xpBonus);
      }
      this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + 5);
      this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 70) + 12);
    } else {
      this.state.petItems.ownedAccessoryIds = [...owned, item.id];
      this.state.guardDog.ownedAccessoryIds = [...this.state.petItems.ownedAccessoryIds];
      const equipped = this.state.petItems.equippedAccessoryIds ?? [];
      if (!equipped.includes(item.id)) {
        const acc = PET_ACCESSORIES_CONFIG.find(a => a.id === item.id);
        const filtered = acc
          ? equipped.filter(exId => getPetAccessory(exId)?.slot !== acc.slot)
          : equipped;
        this.state.petItems.equippedAccessoryIds = [...filtered, item.id];
        this.state.guardDog.equippedAccessoryIds = [...this.state.petItems.equippedAccessoryIds];
      }
      if (item.friendlinessBonus) {
        this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + item.friendlinessBonus);
      }
    }

    this.save();
    return { ok: true, item };
  }

  public togglePetAccessory(itemId: string): boolean {
    return this.togglePetAccessoryV2(itemId);
  }

  public upgradeGuardDog(breedId: string): boolean {
    return this.adoptOrSelectPet(breedId).ok;
  }

  // --- Pet Room Decor & Mini-Games ---

  public buyPetDecor(decorId: string): { ok: boolean; reason?: string; item?: PetDecorItemConfig } {
    const item = PET_DECOR_CONFIG.find(d => d.id === decorId);
    if (!item) return { ok: false, reason: 'Nội thất không tồn tại!' };
    if (this.state.profile.level < item.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${item.requiredLevel}!` };
    }
    const decor = this.state.petRoomDecor ?? {
      ownedIds: [...DEFAULT_PET_ROOM_DECOR.ownedIds],
      equippedBySlot: { ...DEFAULT_PET_ROOM_DECOR.equippedBySlot },
    };
    if (decor.ownedIds.includes(item.id)) {
      return { ok: false, reason: 'Bạn đã sở hữu món đồ này!' };
    }
    if (this.state.profile.coins < item.buyPrice) {
      return { ok: false, reason: 'Không đủ vàng để mua!' };
    }

    this.state.profile.coins -= item.buyPrice;
    decor.ownedIds = [...decor.ownedIds, item.id];
    decor.equippedBySlot = { ...decor.equippedBySlot, [item.slot]: item.id };
    this.state.petRoomDecor = decor;

    if (item.friendlinessBonus) {
      this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + item.friendlinessBonus);
    }

    this.save();
    return { ok: true, item };
  }

  public togglePetDecor(decorId: string): boolean {
    const item = PET_DECOR_CONFIG.find(d => d.id === decorId);
    if (!item) return false;
    const decor = this.state.petRoomDecor ?? {
      ownedIds: [...DEFAULT_PET_ROOM_DECOR.ownedIds],
      equippedBySlot: { ...DEFAULT_PET_ROOM_DECOR.equippedBySlot },
    };
    if (!decor.ownedIds.includes(decorId)) return false;

    const current = decor.equippedBySlot[item.slot];
    if (current === decorId) {
      if (item.slot === 'bed') {
        // Keep at least the default pink cushion equipped on the bed slot
        decor.equippedBySlot = { ...decor.equippedBySlot, bed: 'dec_pink_cushion' };
      } else {
        const next = { ...decor.equippedBySlot };
        delete next[item.slot];
        decor.equippedBySlot = next;
      }
    } else {
      decor.equippedBySlot = { ...decor.equippedBySlot, [item.slot]: decorId };
    }
    this.state.petRoomDecor = decor;
    this.save();
    return true;
  }

  // --- Multi-Room House Decor Actions ---

  public setRoomWallStyle(roomId: HouseRoomId, wallColor: string, wallPattern: WallPatternId): boolean {
    const roomCfg = HOUSE_ROOMS_CONFIG.find(r => r.id === roomId);
    if (!roomCfg || this.state.profile.level < roomCfg.requiredLevel) return false;
    const house = this.state.houseDecor ?? createDefaultHouseDecorState();
    house.rooms[roomId] = {
      ...house.rooms[roomId],
      wallColor,
      wallPattern,
    };
    this.state.houseDecor = { ...house, rooms: { ...house.rooms } };
    this.save();
    return true;
  }

  public setRoomFloorStyle(roomId: HouseRoomId, floorId: HouseFloorId): boolean {
    const roomCfg = HOUSE_ROOMS_CONFIG.find(r => r.id === roomId);
    if (!roomCfg || this.state.profile.level < roomCfg.requiredLevel) return false;
    const house = this.state.houseDecor ?? createDefaultHouseDecorState();
    house.rooms[roomId] = {
      ...house.rooms[roomId],
      floorId,
    };
    this.state.houseDecor = { ...house, rooms: { ...house.rooms } };
    this.save();
    return true;
  }

  public buyHouseFurniture(
    itemId: string,
    styleId: string
  ): { ok: boolean; reason?: string; item?: HouseFurnitureConfig; cost?: number } {
    const item = HOUSE_FURNITURE_CONFIG.find(i => i.id === itemId);
    if (!item) return { ok: false, reason: 'Không tìm thấy vật dụng!' };
    const style = item.styles.find(s => s.id === styleId) ?? item.styles[0];
    if (this.state.profile.level < item.requiredLevel) {
      return { ok: false, reason: `Cần đạt Cấp ${item.requiredLevel} để mua món này!` };
    }

    const house = this.state.houseDecor ?? createDefaultHouseDecorState();
    const prevOwned = house.ownedItems[item.id] ?? [];
    if (prevOwned.includes(style.id)) {
      // Already owned — simply place it
      house.rooms[item.roomId] = {
        ...house.rooms[item.roomId],
        placedItems: { ...house.rooms[item.roomId].placedItems, [item.id]: style.id },
      };
      this.state.houseDecor = { ...house, rooms: { ...house.rooms } };
      this.save();
      return { ok: true, item, cost: 0 };
    }

    const cost = Math.round(item.basePrice * (style.priceMultiplier ?? 1));
    if (this.state.profile.coins < cost) {
      return { ok: false, reason: `Cần ${cost.toLocaleString()} Vàng để mua kiểu ${style.label}!` };
    }

    this.state.profile.coins -= cost;
    const isFirstStyle = prevOwned.length === 0;
    house.ownedItems = {
      ...house.ownedItems,
      [item.id]: [...prevOwned, style.id],
    };
    house.rooms[item.roomId] = {
      ...house.rooms[item.roomId],
      placedItems: { ...house.rooms[item.roomId].placedItems, [item.id]: style.id },
    };
    this.state.houseDecor = { ...house, rooms: { ...house.rooms } };

    if (isFirstStyle && item.friendlinessBonus) {
      this.state.guardDog.friendliness = Math.min(100, (this.state.guardDog.friendliness ?? 40) + item.friendlinessBonus);
    }

    this.save();
    return { ok: true, item, cost };
  }

  public toggleHouseFurniture(itemId: string, styleId: string): boolean {
    const item = HOUSE_FURNITURE_CONFIG.find(i => i.id === itemId);
    if (!item) return false;
    const house = this.state.houseDecor ?? createDefaultHouseDecorState();
    const ownedStyles = house.ownedItems[itemId] ?? [];
    if (!ownedStyles.includes(styleId)) return false;

    const room = house.rooms[item.roomId];
    const currentStyle = room.placedItems[itemId];
    const nextPlaced = { ...room.placedItems };
    if (currentStyle === styleId) {
      // Remove if already placed with the exact same style
      delete nextPlaced[itemId];
    } else {
      nextPlaced[itemId] = styleId;
    }
    house.rooms[item.roomId] = { ...room, placedItems: nextPlaced };
    this.state.houseDecor = { ...house, rooms: { ...house.rooms } };
    this.save();
    return true;
  }

  public saveRoomLayout(
    roomId: HouseRoomId,
    roomLayout: Record<string, HouseItemLayoutEntry>
  ): void {
    const sanitized: Record<string, HouseItemLayoutEntry> = {};
    Object.values(roomLayout).forEach(entry => {
      if (!entry || typeof entry.id !== 'string') return;
      sanitized[entry.id] = {
        id: entry.id,
        x: Math.max(20, Math.min(980, Number.isFinite(entry.x) ? Math.round(entry.x) : 500)),
        y: Math.max(20, Math.min(565, Number.isFinite(entry.y) ? Math.round(entry.y) : 360)),
        scale: Math.max(0.6, Math.min(1.6, Number.isFinite(entry.scale) ? Number(entry.scale.toFixed(2)) : 1)),
        flipX: Boolean(entry.flipX),
        zLayer: Math.max(-5, Math.min(8, Number.isFinite(entry.zLayer) ? Math.round(entry.zLayer) : 0)),
      };
    });
    this.state.houseLayout = {
      ...(this.state.houseLayout ?? {}),
      [roomId]: sanitized,
    };
    this.save();
  }

  private ensurePetPlayDate() {
    const today = getTodayDateStr();
    if (this.state.petPlayDate !== today) {
      this.state.petPlayDate = today;
      this.state.petPlayCounts = {};
    }
  }

  public getPetMiniGameRemaining(gameId: PetMiniGameId): number {
    this.ensurePetPlayDate();
    const used = this.state.petPlayCounts?.[gameId] ?? 0;
    return Math.max(0, PET_MINIGAME_DAILY_LIMIT - used);
  }

  public getAllPetMiniGameRemaining(): Record<PetMiniGameId, number> {
    this.ensurePetPlayDate();
    return {
      petting: Math.max(0, PET_MINIGAME_DAILY_LIMIT - (this.state.petPlayCounts?.petting ?? 0)),
      bath: Math.max(0, PET_MINIGAME_DAILY_LIMIT - (this.state.petPlayCounts?.bath ?? 0)),
      nail_trim: Math.max(0, PET_MINIGAME_DAILY_LIMIT - (this.state.petPlayCounts?.nail_trim ?? 0)),
    };
  }

  public completePetMiniGame(
    gameId: PetMiniGameId,
    difficulty: PetMiniGameDifficulty = 'easy',
    rank: PetMiniGameRank = 'A'
  ): {
    rewarded: boolean;
    failed?: boolean;
    coins: number;
    xp: number;
    petExpGain: number;
    petLeveledUp: boolean;
    petNewLevel: number;
    friendlinessGain: number;
    happinessGain: number;
    remaining: number;
  } {
    this.ensurePetPlayDate();
    const used = this.state.petPlayCounts?.[gameId] ?? 0;
    const pet = this.getActivePetConfig();
    const currentProg = this.getPetProgress(pet.id);

    // Grade F (< 40%): zero reward AND do NOT consume daily reward turn!
    if (rank === 'F') {
      return {
        rewarded: false,
        failed: true,
        coins: 0,
        xp: 0,
        petExpGain: 0,
        petLeveledUp: false,
        petNewLevel: currentProg.petLevel,
        friendlinessGain: 0,
        happinessGain: 0,
        remaining: Math.max(0, PET_MINIGAME_DAILY_LIMIT - used),
      };
    }

    const rewarded = used < PET_MINIGAME_DAILY_LIMIT;

    const baseRewards: Record<PetMiniGameId, { coins: number; xp: number; petXp: number; friendliness: number; happiness: number }> = {
      petting: { coins: 60, xp: 24, petXp: 22, friendliness: 10, happiness: 14 },
      bath: { coins: 85, xp: 32, petXp: 30, friendliness: 14, happiness: 22 },
      nail_trim: { coins: 75, xp: 28, petXp: 25, friendliness: 12, happiness: 16 },
    };

    const diffMult: Record<PetMiniGameDifficulty, number> = {
      easy: 1,
      medium: 1.45,
      hard: 2.0,
    };
    const rankMult: Record<PetMiniGameRank, number> = {
      S: 1.2,  // 95-100%: +20% bonus
      A: 1.0,  // 85-94%: full 100%
      B: 0.65, // 65-84%: 65%
      C: 0.3,  // 40-64%: 30%
      F: 0,
    };

    const base = baseRewards[gameId];
    const mult = diffMult[difficulty] * rankMult[rank];
    const coins = Math.round(base.coins * mult);
    const xp = Math.round(base.xp * mult);
    const petXp = Math.round(base.petXp * mult);
    const friendliness = Math.round(base.friendliness * mult);
    const happiness = Math.round(base.happiness * rankMult[rank]);

    let petExpRes = { petExpGain: 0, leveledUp: false, newLevel: currentProg.petLevel, newStage: currentProg.growthStage };

    if (rewarded) {
      this.state.petPlayCounts = { ...this.state.petPlayCounts, [gameId]: used + 1 };
      this.state.profile.coins += coins;
      this.addXp(xp);
      petExpRes = this.addPetExp(pet.id, petXp);
      this.state.guardDog.friendliness = Math.min(
        100,
        (this.state.guardDog.friendliness ?? 40) + friendliness
      );
      this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 70) + happiness);
      this.updateDailyQuestProgress('pet_play', 1);
      this.save();
    }

    return {
      rewarded,
      failed: false,
      coins: rewarded ? coins : 0,
      xp: rewarded ? xp : 0,
      petExpGain: rewarded ? petExpRes.petExpGain : 0,
      petLeveledUp: rewarded ? petExpRes.leveledUp : false,
      petNewLevel: petExpRes.newLevel,
      friendlinessGain: rewarded ? friendliness : 0,
      happinessGain: rewarded ? happiness : 0,
      remaining: Math.max(0, PET_MINIGAME_DAILY_LIMIT - (rewarded ? used + 1 : used)),
    };
  }

  // --- Processing Mill Actions ---

  public getIngredientCount(itemType: 'crop' | 'product', itemId: string, name: string): number {
    return this.state.inventory
      .filter(i => i.type === itemType && (i.itemId === itemId || i.name.toLowerCase() === name.toLowerCase()))
      .reduce((sum, i) => sum + i.quantity, 0);
  }

  private consumeIngredient(itemType: 'crop' | 'product', itemId: string, name: string, needed: number) {
    let left = needed;
    for (const item of this.state.inventory) {
      if (left <= 0) break;
      if (item.type === itemType && (item.itemId === itemId || item.name.toLowerCase() === name.toLowerCase())) {
        const take = Math.min(item.quantity, left);
        item.quantity -= take;
        left -= take;
      }
    }
    this.state.inventory = this.state.inventory.filter(i => i.quantity > 0);
  }

  private advanceFactoryQueue(now: number): boolean {
    if (!Array.isArray(this.state.factoryQueue)) {
      this.state.factoryQueue = [];
      this.state.processingJob = null;
      return false;
    }
    let changed = false;
    this.state.factoryQueue.forEach(job => {
      const finishAt = job.finishAt ?? job.readyAt;
      if (job.finishAt !== finishAt) {
        job.finishAt = finishAt;
        changed = true;
      }
      const isDone = now >= finishAt || job.status === 'done' || job.readyToCollect;
      if (isDone && (!job.readyToCollect || job.status !== 'done')) {
        const recipe = PROCESSING_RECIPES.find(r => r.id === job.recipeId);
        const totalSteps = recipe ? getRecipeSteps(recipe).length : 3;
        job.status = 'done';
        job.readyToCollect = true;
        job.isWaitingStep = false;
        job.stepEndTime = null;
        job.activeStepIndex = totalSteps;
        job.currentStep = 'pack_ready';
        changed = true;
      } else if (!isDone && job.status !== 'producing') {
        job.status = 'producing';
        changed = true;
      }
    });
    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    return changed;
  }

  public hasGoldenOven(): boolean {
    return Boolean(this.state.exclusiveRewards?.goldenOven);
  }

  public getEffectiveRecipeDurationSec(recipeIdOrId: string): number {
    const recipe = PROCESSING_RECIPES.find(r => r.id === recipeIdOrId);
    if (!recipe) return 600;
    const factoryCfg = getFactoryLevelConfig(this.state.factoryLevel ?? 1);
    const petMillSpeedPct = Math.min(30, this.getPetSkillBonus('mill_speed_pct'));
    const eventMillSpeedPct = this.getActiveEventBuffs().millSpeedBonusPct;
    const baseSec = recipe.craftTime ?? recipe.processTime;
    const speedMult = Math.max(0.55, 1 - (factoryCfg.speedBonusPct + petMillSpeedPct + eventMillSpeedPct) / 100);
    // Exact -15% reduction when player owns Golden Oven (Lò Nướng Vàng)
    const goldenOvenMult = this.hasGoldenOven() ? 0.85 : 1;
    return Math.max(60, Math.round(baseSec * speedMult * goldenOvenMult));
  }

  public upgradeFactory(): { ok: boolean; newLevel?: number; reason?: string } {
    const current = Math.min(5, Math.max(1, this.state.factoryLevel ?? 1));
    if (current >= 5) {
      return { ok: false, reason: 'Nhà máy đã đạt cấp tối đa (Lv.5)!' };
    }
    const nextCfg = FACTORY_LEVELS_CONFIG.find(c => c.level === current + 1);
    if (!nextCfg) return { ok: false, reason: 'Không tìm thấy cấp tiếp theo!' };
    if (this.state.profile.level < nextCfg.requiredLevel) {
      return { ok: false, reason: `Cần đạt cấp độ người chơi Lv.${nextCfg.requiredLevel}!` };
    }
    if (this.state.profile.coins < nextCfg.costCoins) {
      return { ok: false, reason: `Cần đủ ${nextCfg.costCoins.toLocaleString()} Vàng!` };
    }
    if (this.state.profile.gems < nextCfg.costGems) {
      return { ok: false, reason: `Cần đủ ${nextCfg.costGems} Kim cương!` };
    }
    this.state.profile.coins -= nextCfg.costCoins;
    this.state.profile.gems -= nextCfg.costGems;
    this.state.factoryLevel = nextCfg.level;
    this.addFarmLog(
      'system',
      '🏭',
      `Đã nâng cấp Nhà Máy Chế Biến lên Lv.${nextCfg.level} (${nextCfg.slots} ô sản xuất)!`
    );
    this.save(true);
    return { ok: true, newLevel: nextCfg.level };
  }

  public startProcessing(recipeId: string): ActiveProcessingJob | null {
    const factoryCfg = getFactoryLevelConfig(this.state.factoryLevel ?? 1);
    if (!Array.isArray(this.state.factoryQueue)) this.state.factoryQueue = [];
    this.advanceFactoryQueue(Date.now());
    if (this.state.factoryQueue.length >= factoryCfg.slots) return null;

    const recipe = PROCESSING_RECIPES.find(r => r.id === recipeId);
    if (!recipe) return null;
    if (this.state.profile.level < recipe.requiredLevel) return null;

    for (const ing of recipe.ingredients) {
      if (this.getIngredientCount(ing.itemType, ing.itemId, ing.name) < ing.quantity) {
        return null;
      }
    }

    for (const ing of recipe.ingredients) {
      this.consumeIngredient(ing.itemType, ing.itemId, ing.name, ing.quantity);
    }

    const now = Date.now();
    const durationSec = this.getEffectiveRecipeDurationSec(recipe.id);
    const durationMs = durationSec * 1000;

    // Hay Day sequential queue: append behind the latest unfinished job's finishAt
    const activeAhead = this.state.factoryQueue.filter(
      j => j.status !== 'done' && !j.readyToCollect && (j.finishAt ?? j.readyAt) > now
    );
    const lastFinishAt = activeAhead.reduce(
      (maxTs, j) => Math.max(maxTs, j.finishAt ?? j.readyAt),
      now
    );
    const startedAt = activeAhead.length > 0 ? lastFinishAt : now;
    const finishAt = startedAt + durationMs;

    const usedSlots = new Set(this.state.factoryQueue.map(j => j.slotIndex ?? 0));
    let slotIndex = 0;
    while (usedSlots.has(slotIndex)) slotIndex++;

    const job: ActiveProcessingJob = {
      id: `job_${now}_${Math.floor(Math.random() * 1000)}`,
      recipeId: recipe.id,
      slotIndex,
      startedAt,
      finishAt,
      readyAt: finishAt,
      durationMs,
      status: 'producing',
      quality: 'normal',
      readyToCollect: false,
      currentStep: 'prep_game',
      stepEndTime: finishAt,
      prepDurationSec: Math.round(durationSec * 0.4),
      cookDurationSec: Math.round(durationSec * 0.6),
      cookPerfect: false,
      activeStepIndex: 0,
      stepScores: [],
      isWaitingStep: false,
      isPremiumQuality: false,
    };

    this.state.factoryQueue = [...this.state.factoryQueue, job];
    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    this.save(true);
    return job;
  }

  public completeFactoryStep(
    jobId: string,
    stepIndex: number,
    stars: StepStarRating
  ): {
    ok: boolean;
    waitSec: number;
    bonusXp: number;
    isFinalStep: boolean;
    isPremiumQuality: boolean;
    stepName?: string;
  } {
    const job = (this.state.factoryQueue ?? []).find(j => j.id === jobId);
    if (!job || job.readyToCollect || job.status === 'done') {
      return { ok: false, waitSec: 0, bonusXp: 0, isFinalStep: false, isPremiumQuality: false };
    }
    const recipe = PROCESSING_RECIPES.find(r => r.id === job.recipeId);
    if (!recipe) {
      return { ok: false, waitSec: 0, bonusXp: 0, isFinalStep: false, isPremiumQuality: false };
    }

    const steps = getRecipeSteps(recipe);
    const curIdx = job.activeStepIndex ?? 0;
    if (stepIndex !== curIdx || curIdx >= steps.length) {
      return { ok: false, waitSec: 0, bonusXp: 0, isFinalStep: false, isPremiumQuality: false };
    }

    const stepCfg = steps[curIdx];
    const nextScores: StepStarRating[] = Array.isArray(job.stepScores) ? [...job.stepScores] : [];
    nextScores[curIdx] = stars;
    job.stepScores = nextScores;

    const bonusXp = stars === 3 ? 12 : stars === 2 ? 6 : 2;
    this.addXp(bonusXp);

    const isFinalStep = curIdx >= steps.length - 1;
    const perfectCount = nextScores.filter(s => s === 3).length;
    const isPremiumQuality = isFinalStep ? perfectCount >= Math.ceil(steps.length / 2) : false;

    // Keep Hay Day sequential queue startedAt/finishAt untouched — mini-game boosts quality & bonus XP!
    job.activeStepIndex = isFinalStep ? steps.length : curIdx + 1;
    job.isWaitingStep = false;
    if (isFinalStep) {
      job.isPremiumQuality = isPremiumQuality;
      job.cookPerfect = isPremiumQuality;
      job.quality = isPremiumQuality ? 'premium' : 'normal';
    }

    const finishAt = job.finishAt ?? job.readyAt;
    const remainSec = Math.max(0, Math.ceil((finishAt - Date.now()) / 1000));
    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    this.save(true);
    return {
      ok: true,
      waitSec: remainSec,
      bonusXp,
      isFinalStep,
      isPremiumQuality,
      stepName: stepCfg.stepName,
    };
  }

  public completeFactoryPrep(jobId: string): { ok: boolean; waitSec: number } {
    const job = (this.state.factoryQueue ?? []).find(j => j.id === jobId);
    if (!job) return { ok: false, waitSec: 0 };
    const res = this.completeFactoryStep(jobId, job.activeStepIndex ?? 0, 2);
    return { ok: res.ok, waitSec: res.waitSec };
  }

  public completeFactoryCook(
    jobId: string,
    perfect: boolean
  ): { ok: boolean; waitSec: number; bonusXp: number } {
    const job = (this.state.factoryQueue ?? []).find(j => j.id === jobId);
    if (!job) return { ok: false, waitSec: 0, bonusXp: 0 };
    const res = this.completeFactoryStep(jobId, job.activeStepIndex ?? 0, perfect ? 3 : 1);
    return { ok: res.ok, waitSec: res.waitSec, bonusXp: res.bonusXp };
  }

  public collectProcessingJobById(
    jobId: string,
    sellImmediately: boolean
  ): {
    name: string;
    icon: string;
    count: number;
    isDouble: boolean;
    isPerfect: boolean;
    xp: number;
    coins: number;
    sold: boolean;
  } | null {
    const queue = this.state.factoryQueue ?? [];
    const idx = queue.findIndex(j => j.id === jobId);
    if (idx === -1) return null;
    const job = queue[idx];
    const finishAt = job.finishAt ?? job.readyAt;
    const ready =
      job.readyToCollect ||
      job.status === 'done' ||
      job.currentStep === 'pack_ready' ||
      Date.now() >= finishAt;
    if (!ready) return null;

    const recipe = PROCESSING_RECIPES.find(r => r.id === job.recipeId);
    if (!recipe) return null;

    const factoryCfg = getFactoryLevelConfig(this.state.factoryLevel ?? 1);
    const isDouble = factoryCfg.doubleChancePct > 0 && Math.random() * 100 < factoryCfg.doubleChancePct;
    const count = isDouble ? 2 : 1;
    const isPremium = Boolean(job.isPremiumQuality || job.cookPerfect);
    const qualityMult = isPremium ? 1.2 : 1;
    const xpReward = Math.round(recipe.xpReward * qualityMult) * count;

    this.state.factoryQueue = queue.filter((_, i) => i !== idx);
    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    this.addXp(xpReward);

    this.updateDailyQuestProgress('craft_recipe', count, recipe.id);
    if (isPremium) {
      this.state.threeStarCraftCount = (this.state.threeStarCraftCount ?? 0) + 1;
      this.recordCollection('dish3star', recipe.id, count);
      this.updateDailyQuestProgress('craft_3star', 1);
      this.syncLongTermAchievements();
    }

    if (sellImmediately) {
      const goldMult = 1 + this.getPetSkillBonus('sell_gold_pct') / 100;
      const saleCoins = Math.round(recipe.sellPrice * count * goldMult * qualityMult);
      this.state.profile.coins += saleCoins;
      this.updateMissionProgress('sell', count);
      this.updateDailyQuestProgress('earn_gold', saleCoins);
      this.updateAchievementProgress('a1', this.state.profile.coins);
      this.save(true);
      return {
        name: isPremium ? `${recipe.name} (Thượng Hạng)` : recipe.name,
        icon: recipe.icon,
        count,
        isDouble,
        isPerfect: isPremium,
        xp: xpReward,
        coins: saleCoins,
        sold: true,
      };
    }

    const targetQuality = isPremium ? 'premium' : 'normal';
    const existing = this.state.inventory.find(
      i =>
        i.type === 'product' &&
        i.itemId === recipe.id &&
        (i.quality ?? 'normal') === targetQuality
    );
    if (existing) {
      existing.quantity += count;
    } else {
      this.state.inventory.push({
        id: `craft_${recipe.id}_${targetQuality}_${Date.now()}`,
        type: 'product',
        itemId: recipe.id,
        name: isPremium ? `${recipe.name} (Thượng Hạng)` : recipe.name,
        icon: recipe.icon,
        quantity: count,
        quality: targetQuality,
      });
    }
    this.save(true);
    return {
      name: isPremium ? `${recipe.name} (Thượng Hạng)` : recipe.name,
      icon: recipe.icon,
      count,
      isDouble,
      isPerfect: isPremium,
      xp: xpReward,
      coins: 0,
      sold: false,
    };
  }

  public collectAllReadyFactoryJobs(sellImmediately = false): {
    collectedCount: number;
    totalUnits: number;
    totalXp: number;
    totalCoins: number;
    doubleCount: number;
    premiumCount: number;
    items: Array<{ name: string; icon: string; count: number }>;
  } {
    const now = Date.now();
    this.advanceFactoryQueue(now);
    const readyIds = (this.state.factoryQueue ?? [])
      .filter(j => j.status === 'done' || j.readyToCollect || now >= (j.finishAt ?? j.readyAt))
      .map(j => j.id);
    const summary: Record<string, { name: string; icon: string; count: number }> = {};
    let collectedCount = 0;
    let totalUnits = 0;
    let totalXp = 0;
    let totalCoins = 0;
    let doubleCount = 0;
    let premiumCount = 0;

    for (const id of readyIds) {
      const res = this.collectProcessingJobById(id, sellImmediately);
      if (!res) continue;
      collectedCount += 1;
      totalUnits += res.count;
      totalXp += res.xp;
      totalCoins += res.coins;
      if (res.isDouble) doubleCount += 1;
      if (res.isPerfect) premiumCount += 1;
      const key = `${res.icon}:${res.name}`;
      if (!summary[key]) {
        summary[key] = { name: res.name, icon: res.icon, count: 0 };
      }
      summary[key].count += res.count;
    }

    return {
      collectedCount,
      totalUnits,
      totalXp,
      totalCoins,
      doubleCount,
      premiumCount,
      items: Object.values(summary),
    };
  }

  public collectProcessingJob(sellImmediately: boolean): { name: string; icon: string; xp: number; coins: number; sold: boolean } | null {
    const now = Date.now();
    const ready = (this.state.factoryQueue ?? []).find(
      j => j.readyToCollect || j.status === 'done' || j.currentStep === 'pack_ready' || now >= (j.finishAt ?? j.readyAt)
    );
    if (!ready) return null;
    return this.collectProcessingJobById(ready.id, sellImmediately);
  }

  // === XƯỞNG THỨC ĂN (CỐI XAY CÁM) SEQUENTIAL PRODUCTION QUEUE ===
  private advanceFeedMillQueue(now: number): boolean {
    if (!Array.isArray(this.state.feedMillQueue)) {
      this.state.feedMillQueue = [];
      return false;
    }
    let changed = false;
    this.state.feedMillQueue.forEach(job => {
      const finishAt = job.finishAt ?? job.readyAt;
      if (job.finishAt !== finishAt) {
        job.finishAt = finishAt;
        changed = true;
      }
      const isDone = now >= finishAt || job.status === 'done' || job.readyToCollect;
      if (isDone && (!job.readyToCollect || job.status !== 'done')) {
        job.status = 'done';
        job.readyToCollect = true;
        job.stepEndTime = null;
        job.currentStep = 'pack_ready';
        changed = true;
      } else if (!isDone && job.status !== 'producing') {
        job.status = 'producing';
        changed = true;
      }
    });
    return changed;
  }

  public getFeedMillDurationSec(recipeId: string): number {
    const recipe = FEED_MILL_RECIPES.find(r => r.id === recipeId);
    if (!recipe) return 300;
    const factoryCfg = getFactoryLevelConfig(this.state.factoryLevel ?? 1);
    const petMillSpeedPct = Math.min(25, this.getPetSkillBonus('mill_speed_pct'));
    const speedMult = Math.max(0.6, 1 - (factoryCfg.speedBonusPct + petMillSpeedPct) / 100);
    const goldenOvenMult = this.hasGoldenOven() ? 0.85 : 1;
    return Math.max(30, Math.round(recipe.craftTime * speedMult * goldenOvenMult));
  }

  public startFeedMillJob(recipeId: string): ActiveProcessingJob | null {
    const maxSlots = getFeedMillSlotsForLevel(this.state.factoryLevel ?? 1);
    if (!Array.isArray(this.state.feedMillQueue)) this.state.feedMillQueue = [];
    const now = Date.now();
    this.advanceFeedMillQueue(now);
    if (this.state.feedMillQueue.length >= maxSlots) return null;

    const recipe = FEED_MILL_RECIPES.find(r => r.id === recipeId);
    if (!recipe) return null;
    if (this.state.profile.level < recipe.requiredLevel) return null;

    for (const ing of recipe.ingredients) {
      if (this.getIngredientCount(ing.itemType, ing.itemId, ing.name) < ing.quantity) {
        return null;
      }
    }

    for (const ing of recipe.ingredients) {
      this.consumeIngredient(ing.itemType, ing.itemId, ing.name, ing.quantity);
    }

    const durationSec = this.getFeedMillDurationSec(recipe.id);
    const durationMs = durationSec * 1000;

    // Sequential queue: append behind the latest unfinished job
    const activeAhead = this.state.feedMillQueue.filter(
      j => j.status !== 'done' && !j.readyToCollect && (j.finishAt ?? j.readyAt) > now
    );
    const lastFinishAt = activeAhead.reduce(
      (maxTs, j) => Math.max(maxTs, j.finishAt ?? j.readyAt),
      now
    );
    const startedAt = activeAhead.length > 0 ? lastFinishAt : now;
    const finishAt = startedAt + durationMs;

    const usedSlots = new Set(this.state.feedMillQueue.map(j => j.slotIndex ?? 0));
    let slotIndex = 0;
    while (usedSlots.has(slotIndex)) slotIndex++;

    const job: ActiveProcessingJob = {
      id: `fm_${now}_${Math.floor(Math.random() * 1000)}`,
      recipeId: recipe.id,
      slotIndex,
      startedAt,
      finishAt,
      readyAt: finishAt,
      durationMs,
      status: 'producing',
      quality: 'normal',
      readyToCollect: false,
      currentStep: 'cook_wait',
      stepEndTime: finishAt,
    };

    this.state.feedMillQueue = [...this.state.feedMillQueue, job];
    this.save(true);
    return job;
  }

  public collectFeedMillJobById(jobId: string): {
    recipeId: string;
    name: string;
    icon: string;
    outputTarget: 'feedInventory' | 'petFood';
    qty: number;
    xp: number;
  } | null {
    if (!Array.isArray(this.state.feedMillQueue)) return null;
    const now = Date.now();
    this.advanceFeedMillQueue(now);
    const idx = this.state.feedMillQueue.findIndex(j => j.id === jobId);
    if (idx === -1) return null;
    const job = this.state.feedMillQueue[idx];
    const isDone = job.status === 'done' || job.readyToCollect || now >= (job.finishAt ?? job.readyAt);
    if (!isDone) return null;

    const recipe = FEED_MILL_RECIPES.find(r => r.id === job.recipeId);
    this.state.feedMillQueue = this.state.feedMillQueue.filter((_, i) => i !== idx);
    if (!recipe) {
      this.save(true);
      return null;
    }

    if (recipe.outputTarget === 'feedInventory') {
      if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
      this.state.feedInventory[recipe.outputId] =
        (this.state.feedInventory[recipe.outputId] ?? 0) + recipe.outputQty;
    } else {
      if (!this.state.petItems) this.state.petItems = createDefaultPetItemsState();
      this.state.petItems.foods[recipe.outputId] =
        (this.state.petItems.foods[recipe.outputId] ?? 0) + recipe.outputQty;
    }

    this.addXp(recipe.xpReward);
    this.updateDailyQuestProgress('craft_recipe', 1, recipe.id);
    this.addFarmLog(
      'system',
      recipe.icon,
      `Đã xay xong x${recipe.outputQty} ${recipe.outputName} (+${recipe.xpReward} XP)!`
    );
    this.save(true);
    return {
      recipeId: recipe.id,
      name: recipe.outputName,
      icon: recipe.icon,
      outputTarget: recipe.outputTarget,
      qty: recipe.outputQty,
      xp: recipe.xpReward,
    };
  }

  public collectAllReadyFeedMillJobs(): {
    collectedCount: number;
    totalXp: number;
    items: Array<{ name: string; icon: string; qty: number }>;
  } {
    const now = Date.now();
    this.advanceFeedMillQueue(now);
    const readyIds = (this.state.feedMillQueue ?? [])
      .filter(j => j.status === 'done' || j.readyToCollect || now >= (j.finishAt ?? j.readyAt))
      .map(j => j.id);

    let collectedCount = 0;
    let totalXp = 0;
    const summary: Record<string, { name: string; icon: string; qty: number }> = {};
    for (const id of readyIds) {
      const res = this.collectFeedMillJobById(id);
      if (!res) continue;
      collectedCount += 1;
      totalXp += res.xp;
      const key = `${res.icon}:${res.name}`;
      if (!summary[key]) summary[key] = { name: res.name, icon: res.icon, qty: 0 };
      summary[key].qty += res.qty;
    }
    return { collectedCount, totalXp, items: Object.values(summary) };
  }

  // Daily Pine Forest foraging (berries, mushrooms, herbs — free once per spot per day)
  public getClaimedForageIds(): string[] {
    const today = getTodayDateStr();
    if (this.state.forestForageDate !== today) {
      return [];
    }
    return Array.isArray(this.state.claimedForageIds) ? this.state.claimedForageIds : [];
  }

  public claimForestForage(spotId: string): {
    ok: boolean;
    name?: string;
    icon?: string;
    coins?: number;
    xp?: number;
    cropName?: string;
    cropIcon?: string;
    cropQty?: number;
    alreadyClaimed?: boolean;
  } {
    const spot = FORAGE_SPOTS.find(s => s.id === spotId);
    if (!spot) return { ok: false };

    const today = getTodayDateStr();
    if (this.state.forestForageDate !== today) {
      this.state.forestForageDate = today;
      this.state.claimedForageIds = [];
    }
    if (this.state.claimedForageIds.includes(spotId)) {
      return { ok: false, alreadyClaimed: true };
    }

    this.state.claimedForageIds = [...this.state.claimedForageIds, spotId];
    this.state.profile.coins += spot.rewardCoins;
    this.addXp(spot.rewardXp);
    this.updateAchievementProgress('a1', this.state.profile.coins);

    if (spot.rewardCropId && spot.rewardCropName && spot.rewardCropIcon && spot.rewardCropQty) {
      const existing = this.state.inventory.find(
        i => i.type === 'crop' && i.itemId === spot.rewardCropId
      );
      if (existing) {
        existing.quantity += spot.rewardCropQty;
      } else {
        this.state.inventory.push({
          id: `forage_${spot.rewardCropId}_${Date.now()}`,
          type: 'crop',
          itemId: spot.rewardCropId,
          name: spot.rewardCropName,
          icon: spot.rewardCropIcon,
          quantity: spot.rewardCropQty,
        });
      }
      this.recordCollection('crop', spot.rewardCropId, spot.rewardCropQty);
    }

    this.save();
    return {
      ok: true,
      name: spot.name,
      icon: spot.icon,
      coins: spot.rewardCoins,
      xp: spot.rewardXp,
      cropName: spot.rewardCropName,
      cropIcon: spot.rewardCropIcon,
      cropQty: spot.rewardCropQty,
    };
  }

  // --- Mailbox, Two-Way Friend Requests & Farm Log ---

  public getCurrentUserId(): string {
    return this.activeUserId || this.state.profile?.uid || 'guest_local';
  }

  public addFarmLog(category: FarmLogEntry['category'], icon: string, text: string) {
    if (!Array.isArray(this.state.farmLogs)) this.state.farmLogs = [];
    this.state.farmLogs = [
      {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category,
        icon,
        text,
        createdAt: Date.now(),
      },
      ...this.state.farmLogs,
    ].slice(0, 60);
  }

  public getUnreadMailCount(): number {
    return (this.state.mailbox ?? []).filter(m => m.status === 'unread').length;
  }

  public getPendingRequestsCount(): number {
    return (this.state.mailbox ?? []).filter(m => {
      const t = normalizeMailType(m.type);
      const s = normalizeMailStatus(m.status);
      return (t === 'friend_request' || t === 'quest_invite') && s !== 'accepted' && s !== 'declined';
    }).length;
  }

  private processFriendAcceptedMails(): boolean {
    const myIdKey = this.getCurrentUserId().trim().toLowerCase();
    const mailbox = this.state.mailbox ?? [];
    let added = false;
    const nextFriends = [...(this.state.friends ?? [])];
    const nextSent = [...(this.state.sentFriendRequestIds ?? [])];

    for (const m of mailbox) {
      if (!isFriendAcceptedMail(m)) continue;
      const fromId = String(m.fromId ?? '').trim();
      const fromKey = fromId.toLowerCase();
      if (!fromId || fromKey === myIdKey) continue;

      const exists = nextFriends.some(
        f => String(f.userId || f.uid || '').trim().toLowerCase() === fromKey
      );
      if (!exists) {
        nextFriends.unshift({
          uid: fromId,
          userId: fromId,
          name: m.fromName || fromId,
          level: Number(m.fromLevel) || 1,
          avatar: m.fromAvatar || '🧑‍🌾',
          avatarConfig: m.fromAvatarConfig,
          lastActive: 'Vừa kết bạn',
          isOnline: true,
          helpedToday: false,
        });
        if (!this.getFriendFarm(fromId)) {
          this.state.friendFarms[fromId] = createFallbackFriendFarmSnapshot({
            uid: fromId,
            name: m.fromName || fromId,
            level: Number(m.fromLevel) || 1,
            avatar: m.fromAvatar || '🧑‍🌾',
          });
        }
        this.addFarmLog('friend', '🤝', `${m.fromName || fromId} đã đồng ý kết bạn với bạn!`);
        added = true;
      }

      const sentIdx = nextSent.findIndex(id => id.trim().toLowerCase() === fromKey);
      if (sentIdx !== -1) {
        nextSent.splice(sentIdx, 1);
      }
    }

    if (added) {
      this.state.friends = nextFriends;
      this.state.sentFriendRequestIds = nextSent;
    }
    return added;
  }

  public async syncMailboxFromCloud(): Promise<void> {
    const myId = this.getCurrentUserId();
    const localIncoming = readLocalSharedMailbox(myId);
    const cloudList = this.isGuest ? null : await fetchMailboxFromCloud(myId);
    const existingList = (this.state.mailbox ?? []).map(m => ({
      ...m,
      type: isFriendAcceptedMail(m) ? ('friend_accepted' as const) : normalizeMailType(m.type),
      status: normalizeMailStatus(m.status),
    }));
    const mergedMap = new Map<string, MailItem>(existingList.map(m => [m.id.trim(), m]));
    let changed = false;

    const mergeMail = (rawMail: MailItem) => {
      const m: MailItem = {
        ...rawMail,
        id: rawMail.id.trim(),
        fromId: String(rawMail.fromId ?? '').trim(),
        toId: String(rawMail.toId ?? '').trim(),
        type: isFriendAcceptedMail(rawMail)
          ? 'friend_accepted'
          : normalizeMailType(rawMail.type),
        status: normalizeMailStatus(rawMail.status),
      };
      const prev = mergedMap.get(m.id);
      if (!prev) {
        mergedMap.set(m.id, m);
        changed = true;
        return;
      }
      const prevDone = prev.status === 'accepted' || prev.status === 'declined';
      const incomingDone = m.status === 'accepted' || m.status === 'declined';
      if (!prevDone && incomingDone) {
        mergedMap.set(m.id, { ...prev, status: m.status, type: m.type });
        changed = true;
      } else if (prev.type !== m.type) {
        mergedMap.set(m.id, { ...prev, type: m.type });
        changed = true;
      }
    };

    localIncoming.forEach(mergeMail);
    if (cloudList) {
      cloudList.forEach(mergeMail);
    }

    const next = Array.from(mergedMap.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 60);

    if (changed || next.length !== existingList.length) {
      this.state.mailbox = next;
    }

    const friendsAdded = this.processFriendAcceptedMails();
    if (friendsAdded) {
      this.save(true);
      void this.flushCloudSave(false);
    } else if (changed || next.length !== existingList.length) {
      this.save(false);
    }
  }

  private dispatchMail(mail: MailItem) {
    // Store in local shared mailbox bus so two IDs in the same browser communicate immediately
    pushToLocalSharedMailbox(mail);
    // Attempt Google Sheets `Mailbox` tab sync (fire-and-forget safe)
    if (!this.isGuest) {
      void sendMailToCloud(mail);
    }
  }

  public sendMailMessage(
    toId: string,
    toName: string,
    title: string,
    content: string,
    payload?: MailItemPayload
  ): { ok: boolean; reason?: string } {
    const cleanTo = toId.trim();
    const cleanTitle = title.trim() || 'Tin nhắn từ bạn bè';
    const cleanContent = content.trim();
    const myId = this.getCurrentUserId();
    if (!cleanTo) return { ok: false, reason: 'Vui lòng nhập ID người nhận!' };
    if (cleanTo.toLowerCase() === myId.toLowerCase()) {
      return { ok: false, reason: 'Không thể gửi thư cho chính mình!' };
    }
    if (!cleanContent) return { ok: false, reason: 'Vui lòng nhập nội dung tin nhắn!' };

    const mail: MailItem = {
      id: `mail_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fromId: myId,
      fromName: this.state.profile.name,
      fromLevel: this.state.profile.level,
      fromAvatar: this.state.profile.avatar,
      fromAvatarConfig: this.state.avatarConfig,
      toId: cleanTo,
      type: 'message',
      title: cleanTitle,
      content: cleanContent,
      payload,
      status: 'unread',
      createdAt: Date.now(),
    };
    this.dispatchMail(mail);
    this.updateDailyQuestProgress('send_mail', 1);
    this.addFarmLog('mail', '✉️', `Đã gửi thư "${cleanTitle}" tới ${toName || cleanTo}.`);
    this.save();
    return { ok: true };
  }

  public sendFriendRequest(target: {
    userId: string;
    name: string;
    level: number;
    avatar?: string;
    avatarConfig?: AvatarConfig;
  }): { ok: boolean; reason?: string } {
    const myId = this.getCurrentUserId();
    const targetId = target.userId.trim();
    if (!targetId) return { ok: false, reason: 'ID bạn bè không hợp lệ!' };
    if (targetId.toLowerCase() === myId.toLowerCase()) {
      return { ok: false, reason: 'Bạn không thể tự kết bạn với chính mình!' };
    }
    const alreadyFriend = this.state.friends.some(
      f => (f.userId || f.uid).toLowerCase() === targetId.toLowerCase()
    );
    if (alreadyFriend) {
      return { ok: false, reason: `${target.name} đã có trong danh sách bạn bè!` };
    }
    if (this.state.sentFriendRequestIds.some(id => id.toLowerCase() === targetId.toLowerCase())) {
      return { ok: false, reason: `Bạn đã gửi lời mời kết bạn cho ${target.name} rồi!` };
    }

    const reqMail: MailItem = {
      id: `freq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fromId: myId,
      fromName: this.state.profile.name,
      fromLevel: this.state.profile.level,
      fromAvatar: this.state.profile.avatar,
      fromAvatarConfig: this.state.avatarConfig,
      toId: targetId,
      type: 'friend_request',
      title: `Lời mời kết bạn từ ${this.state.profile.name}`,
      content: `${this.state.profile.name} (Cấp ${this.state.profile.level}) muốn kết bạn với bạn trong Nông Trại Ký Ức!`,
      status: 'unread',
      createdAt: Date.now(),
    };

    this.state.sentFriendRequestIds = [...this.state.sentFriendRequestIds, targetId];
    this.dispatchMail(reqMail);
    this.addFarmLog('friend', '💌', `Đã gửi lời mời kết bạn tới ${target.name} (${targetId}).`);
    this.save();
    return { ok: true };
  }

  public acceptFriendRequest(mailId: string): { ok: boolean; friendName?: string } {
    const targetId = mailId.trim();
    const mail = (this.state.mailbox ?? []).find(
      m => m.id.trim() === targetId && normalizeMailType(m.type) === 'friend_request'
    );
    if (!mail) return { ok: false };

    const myId = this.getCurrentUserId().trim();
    const fromId = String(mail.fromId ?? '').trim();
    const fromKey = fromId.toLowerCase();
    const friendName = String(mail.fromName ?? '').trim() || fromId;
    if (!fromId) return { ok: false };

    const exists = (this.state.friends ?? []).some(
      f => String(f.userId || f.uid || '').trim().toLowerCase() === fromKey
    );
    if (!exists) {
      this.state.friends = [
        {
          uid: fromId,
          userId: fromId,
          name: friendName,
          level: Number(mail.fromLevel) || 1,
          avatar: mail.fromAvatar || '🧑‍🌾',
          avatarConfig: mail.fromAvatarConfig,
          lastActive: 'Vừa kết bạn',
          isOnline: true,
          helpedToday: false,
        },
        ...(this.state.friends ?? []),
      ];
    }

    // Ensure sender's farm is immediately visitable (and refresh from cloud in background)
    if (!this.getFriendFarm(fromId)) {
      this.state.friendFarms[fromId] = createFallbackFriendFarmSnapshot({
        uid: fromId,
        name: friendName,
        level: Number(mail.fromLevel) || 1,
        avatar: mail.fromAvatar || '🧑‍🌾',
      });
    }
    void this.loadFriendFarmFromCloud(fromId);

    this.state.sentFriendRequestIds = (this.state.sentFriendRequestIds ?? []).filter(
      id => id.trim().toLowerCase() !== fromKey
    );

    this.state.mailbox = (this.state.mailbox ?? []).map(m =>
      m.id.trim() === targetId
        ? { ...m, type: 'friend_request' as const, status: 'accepted' as MailItemStatus }
        : m
    );

    updateLocalSharedMailStatus(myId, mail.id, 'accepted');

    // Two-way sync: always send friend_accepted mail back to sender with lowercased toId
    const confirmMail: MailItem = {
      id: `fack_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fromId: myId,
      fromName: this.state.profile.name,
      fromLevel: this.state.profile.level,
      fromAvatar: this.state.profile.avatar,
      fromAvatarConfig: this.state.avatarConfig,
      toId: fromKey,
      type: 'friend_accepted',
      title: 'Đã chấp nhận kết bạn',
      content: `${this.state.profile.name} đã đồng ý lời mời kết bạn của bạn!`,
      status: 'unread',
      createdAt: Date.now(),
    };
    pushToLocalSharedMailbox(confirmMail);

    // Run Google Sheets POSTs strictly sequentially so Apps Script doesn't drop one write
    if (!this.isGuest) {
      void (async () => {
        await updateMailStatusInCloud(mail.id, myId, 'accepted');
        await sendMailToCloud(confirmMail);
      })();
    }

    this.addFarmLog('friend', '🤝', `Đã đồng ý kết bạn với ${friendName} (${fromId}).`);
    this.save(true);
    void this.flushCloudSave(false);
    return { ok: true, friendName };
  }

  public declineFriendRequest(mailId: string): boolean {
    const targetId = mailId.trim();
    const mail = (this.state.mailbox ?? []).find(
      m => m.id.trim() === targetId && normalizeMailType(m.type) === 'friend_request'
    );
    if (!mail) return false;
    const myId = this.getCurrentUserId().trim();
    this.state.mailbox = (this.state.mailbox ?? []).map(m =>
      m.id.trim() === targetId
        ? { ...m, type: 'friend_request' as const, status: 'declined' as MailItemStatus }
        : m
    );
    updateLocalSharedMailStatus(myId, mail.id, 'declined');
    if (!this.isGuest) {
      void updateMailStatusInCloud(mail.id, myId, 'declined');
    }
    this.addFarmLog('friend', '✖️', `Đã từ chối lời mời kết bạn từ ${mail.fromName}.`);
    this.save(true);
    void this.flushCloudSave(false);
    return true;
  }

  public removeFriend(friendUid: string): boolean {
    const target = this.state.friends.find(f => f.uid === friendUid || f.userId === friendUid);
    if (!target) return false;
    this.state.friends = this.state.friends.filter(f => f.uid !== friendUid && f.userId !== friendUid);
    this.addFarmLog('friend', '👋', `Đã xóa ${target.name} khỏi danh sách bạn bè.`);
    this.save();
    return true;
  }

  public sendGiftToFriend(friendUid: string, coinsAmount: number, note?: string): { ok: boolean; reason?: string } {
    const target = this.state.friends.find(f => f.uid === friendUid || f.userId === friendUid);
    if (!target) return { ok: false, reason: 'Không tìm thấy bạn bè!' };
    const gift = Math.max(0, Math.floor(coinsAmount));
    if (gift > MAX_GIFT_COINS) {
      return { ok: false, reason: `Mỗi lần tặng quà chỉ tối đa ${MAX_GIFT_COINS} Vàng để giữ cân bằng game!` };
    }
    if (gift > 0 && this.state.profile.coins < gift) {
      return { ok: false, reason: `Không đủ ${gift} Vàng để tặng quà!` };
    }
    if (gift > 0) {
      this.state.profile.coins -= gift;
    }
    const targetId = target.userId || target.uid;
    this.sendMailMessage(
      targetId,
      target.name,
      gift > 0 ? `Quà tặng ${gift} 🪙 từ ${this.state.profile.name}` : `Lời chào từ ${this.state.profile.name}`,
      note?.trim() || (gift > 0 ? `Gửi tặng bạn ${gift} Vàng làm quà nhé!` : 'Chúc bạn một ngày trồng trọt vui vẻ!'),
      gift > 0 ? { kind: 'gift', coinsGift: gift } : { kind: 'general' }
    );
    this.addFarmLog('mail', '🎁', `Đã gửi quà ${gift > 0 ? `${gift} 🪙 ` : ''}tới ${target.name}.`);
    this.save();
    return { ok: true };
  }

  public getRemainingGiftClaimsToday(): number {
    const today = getTodayDateStr();
    const used = this.state.giftClaimDate === today ? (this.state.giftClaimCount ?? 0) : 0;
    return Math.max(0, MAX_DAILY_GIFT_CLAIMS - used);
  }

  public getRemainingFriendHelpRewardsToday(): number {
    const today = getTodayDateStr();
    const used = this.state.friendHelpRewardDate === today ? (this.state.friendHelpRewardCount ?? 0) : 0;
    return Math.max(0, MAX_DAILY_FRIEND_HELPS_REWARDED - used);
  }

  public claimMailGift(mailId: string): { ok: boolean; coins?: number; reason?: string } {
    if (this.isClockTampered()) {
      return { ok: false, reason: CLOCK_TAMPERED_MSG };
    }
    const mail = (this.state.mailbox ?? []).find(m => m.id === mailId);
    if (!mail || !mail.payload?.coinsGift || mail.payload.coinsGift <= 0) {
      return { ok: false, reason: 'Thư này không có quà để nhận!' };
    }
    if (mail.status === 'accepted') {
      return { ok: false, reason: 'Bạn đã nhận món quà này rồi!' };
    }
    const today = getTodayDateStr();
    if (this.state.giftClaimDate !== today) {
      this.state.giftClaimDate = today;
      this.state.giftClaimCount = 0;
    }
    const used = this.state.giftClaimCount ?? 0;
    if (used >= MAX_DAILY_GIFT_CLAIMS) {
      return {
        ok: false,
        reason: `Hôm nay bạn đã nhận tối đa ${MAX_DAILY_GIFT_CLAIMS} phần quà qua Hòm thư rồi!`,
      };
    }
    const coins = Math.min(MAX_GIFT_COINS, Math.max(0, Math.floor(mail.payload.coinsGift)));
    this.state.giftClaimCount = used + 1;
    this.state.profile.coins += coins;
    mail.status = 'accepted';
    this.updateAchievementProgress('a1', this.state.profile.coins);
    const myId = this.getCurrentUserId();
    updateLocalSharedMailStatus(myId, mail.id, 'accepted');
    if (!this.isGuest) {
      void updateMailStatusInCloud(mail.id, myId, 'accepted');
    }
    this.addFarmLog('mail', '🎁', `Đã nhận quà +${coins} 🪙 từ ${mail.fromName} (${used + 1}/${MAX_DAILY_GIFT_CLAIMS} hôm nay).`);
    this.save(true);
    return { ok: true, coins };
  }

  public sendQuestInviteMail(
    toId: string,
    toName: string,
    title: string,
    content: string,
    payload: MailItemPayload
  ): { ok: boolean; reason?: string } {
    const cleanTo = toId.trim();
    const myId = this.getCurrentUserId();
    if (!cleanTo) return { ok: false, reason: 'Vui lòng chọn bạn hoặc nhập ID!' };
    if (cleanTo.toLowerCase() === myId.toLowerCase()) {
      return { ok: false, reason: 'Không thể tự mời chính mình!' };
    }
    const mail: MailItem = {
      id: `qinv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fromId: myId,
      fromName: this.state.profile.name,
      fromLevel: this.state.profile.level,
      fromAvatar: this.state.profile.avatar,
      fromAvatarConfig: this.state.avatarConfig,
      toId: cleanTo,
      type: 'quest_invite',
      title,
      content,
      payload,
      status: 'unread',
      createdAt: Date.now(),
    };
    this.dispatchMail(mail);
    this.updateDailyQuestProgress('send_mail', 1);
    this.addFarmLog('mail', '📣', `Đã gửi lời mời "${title}" tới ${toName || cleanTo}.`);
    this.save();
    return { ok: true };
  }

  public acceptQuestInvite(mailId: string): { ok: boolean; targetTab?: ActiveTab | 'orders' | 'events'; bonusCoins?: number; bonusXp?: number; joinedTeamName?: string } {
    const mail = this.state.mailbox.find(m => m.id === mailId && m.type === 'quest_invite');
    if (!mail) return { ok: false };
    const myId = this.getCurrentUserId();
    const alreadyDone = mail.status === 'accepted';
    mail.status = 'accepted';
    updateLocalSharedMailStatus(myId, mail.id, 'accepted');
    if (!this.isGuest) {
      void updateMailStatusInCloud(mail.id, myId, 'accepted');
    }
    let joinedTeamName: string | undefined;
    if (mail.payload?.kind === 'team_invite' && mail.payload.teamId) {
      const joinRes = this.joinWeekendTeam(mail.payload.teamId, mail.payload.teamName);
      if (joinRes.ok) {
        joinedTeamName = joinRes.teamName;
      }
    }
    const bonusCoins = alreadyDone ? 0 : 30;
    const bonusXp = alreadyDone ? 0 : 25;
    if (!alreadyDone) {
      this.state.profile.coins += bonusCoins;
      this.addXp(bonusXp);
      this.addFarmLog('mail', '🤝', `Nhận lời mời "${mail.title}" từ ${mail.fromName} (+${bonusCoins} 🪙, +${bonusXp} XP).`);
    }
    this.save();
    return { ok: true, targetTab: mail.payload?.targetTab, bonusCoins, bonusXp, joinedTeamName };
  }

  public markMailRead(mailId: string) {
    const mail = this.state.mailbox.find(m => m.id === mailId);
    if (!mail || mail.status !== 'unread') return;
    const myId = this.getCurrentUserId();
    mail.status = 'read';
    updateLocalSharedMailStatus(myId, mail.id, 'read');
    if (!this.isGuest) {
      void updateMailStatusInCloud(mail.id, myId, 'read');
    }
    this.save();
  }

  public deleteMail(mailId: string) {
    this.state.mailbox = (this.state.mailbox ?? []).filter(m => m.id !== mailId);
    this.save();
  }

  // --- Weekend Festival, Seeded Weekly Events & Random Mini-Events ---

  public getWeekInfoData() {
    return getWeekInfo(Date.now(), this.state.eventWeekOffset ?? 0);
  }

  public getActiveWeeklyEvents(): WeeklyEventConfig[] {
    return getActiveWeeklyEvents(Date.now(), this.state.eventWeekOffset ?? 0);
  }

  public getWeeklyHarvestTheme() {
    return getWeeklyHarvestTheme(Date.now(), this.state.eventWeekOffset ?? 0);
  }

  public getWeeklyCoopOrder(): WeekendOrderGoal {
    const members = this.state.teamMembers ?? [];
    const avgLevel =
      members.length > 0
        ? Math.max(1, Math.round(members.reduce((s, m) => s + (m.level || 1), 0) / members.length))
        : Math.max(1, this.state.profile.level);
    const curWeekKey = getWeekInfo(Date.now(), this.state.eventWeekOffset ?? 0).weekKey;
    const progress = this.state.weekendOrderWeekKey === curWeekKey ? this.state.weekendOrderProgress ?? 0 : 0;
    return getWeeklyCoopOrder(Date.now(), this.state.eventWeekOffset ?? 0, avgLevel, progress);
  }

  public getWeekendTeamLeaderboard(): WeekendTeamLeaderboardEntry[] {
    const selfTeam = this.state.teamId
      ? {
          teamId: this.state.teamId,
          teamName: this.state.teamName || 'Hợp Tác Xã',
          score: (this.state.teamMembers ?? []).reduce((s, m) => s + (m.contribution || 0), 0),
          memberCount: Math.max(1, (this.state.teamMembers ?? []).length),
        }
      : null;
    return getSampleTeamLeaderboard(selfTeam);
  }

  public getShowcaseEntries(): ShowcaseEntry[] {
    const voted = new Set(this.state.votedShowcaseIds ?? []);
    return getSampleShowcaseEntries().map(entry => ({
      ...entry,
      votes: entry.votes + (voted.has(entry.id) ? 1 : 0),
    }));
  }

  public getActiveEventBuffs(): ActiveEventBuffs {
    const now = Date.now();
    const offset = this.state.eventWeekOffset ?? 0;
    const weekend = isWeekendTime(now);
    const weekly = getActiveWeeklyEvents(now, offset);
    const mainWeekly = weekly[0] ?? null;
    const mini = this.state.activeMiniEvent && now < this.state.activeMiniEvent.endsAt ? this.state.activeMiniEvent : null;

    let friendHelpXpMult = weekend ? 1.5 : 1;
    let friendHelpCoinMult = 1;
    let sellGoldMult = 1;
    let harvestXpMult = 1;
    let animalXpMult = 1;
    let fishXpMult = 1;
    let fishRareBoostPct = weekend ? 35 : 0;
    let fishWeightBonusPct = weekend ? 20 : 0;
    let millSpeedBonusPct = 0;
    let orderXpMult = 1;
    let cropGrowthBonusPct = 0;
    const labels: string[] = [];

    if (weekend) {
      labels.push('Cuối tuần: x1.5 XP giúp bạn · +35% cá hiếm');
    }
    // Strictly activate only 1 main weekly event buff per week to prevent stacking inflation
    if (mainWeekly) {
      switch (mainWeekly.id) {
        case 'harvest_king':
          labels.push(`Vua Thu Hoạch: ${getWeeklyHarvestTheme(now, offset).icon} +25% XP`);
          break;
        case 'harbor_angler':
          fishRareBoostPct += 35;
          fishWeightBonusPct += 25;
          labels.push('Cần Thủ: +35% cá hiếm & +25% giá trị cá');
          break;
        case 'night_market':
          sellGoldMult = Math.max(sellGoldMult, 1.5);
          friendHelpXpMult = Math.max(friendHelpXpMult, 1.5);
          friendHelpCoinMult = Math.max(friendHelpCoinMult, 1.5);
          labels.push('Chợ Phiên: x1.5 Vàng bán & giúp bạn');
          break;
        case 'mill_festival':
          millSpeedBonusPct += 30;
          orderXpMult = Math.max(orderXpMult, 1.25);
          labels.push('Nhà Máy: -30% thời gian · +25% XP đơn hàng');
          break;
        case 'coop_fair':
          labels.push('Hội Chợ HTX: Mở đơn hàng nhóm 3–5 người');
          break;
        case 'home_showcase':
          labels.push('Khoe Nhà/Vườn: Bình chọn nhận Vàng & XP');
          break;
      }
    }

    if (mini) {
      if (mini.type === 'lucky_rain') {
        cropGrowthBonusPct += 30;
        labels.push('🌧️ Mưa Rào: Cây lớn nhanh +30%');
      } else if (mini.type === 'butterfly_rainbow') {
        harvestXpMult *= 1.3;
        animalXpMult *= 1.3;
        fishXpMult *= 1.3;
        labels.push('🌈 Cầu Vồng: +30% XP');
      } else if (mini.type === 'sacred_fish') {
        fishRareBoostPct += 50;
        labels.push('🐋 Cá Thần: +50% cá hiếm');
      } else if (mini.type === 'mystery_merchant') {
        labels.push(`🧳 Thương Lái: ${mini.merchantCropIcon ?? ''} x${mini.merchantMult ?? 1.5}`);
      }
    }

    return {
      isWeekend: weekend,
      friendHelpXpMult,
      friendHelpCoinMult,
      sellGoldMult,
      harvestXpMult,
      animalXpMult,
      fishXpMult,
      fishRareBoostPct,
      fishWeightBonusPct,
      millSpeedBonusPct,
      orderXpMult,
      cropGrowthBonusPct,
      labels,
    };
  }

  public createWeekendTeam(teamName: string): { ok: boolean; teamId?: string; teamName?: string; reason?: string } {
    const clean = teamName.trim().slice(0, 28);
    if (clean.length < 2) {
      return { ok: false, reason: 'Tên nhóm cần ít nhất 2 ký tự!' };
    }
    const teamId = generateTeamCode();
    const myId = this.getCurrentUserId();
    const selfEntry: TeamMemberEntry = {
      uid: myId,
      name: this.state.profile.name,
      avatar: this.state.profile.avatar,
      level: this.state.profile.level,
      contribution: this.state.weekendContribution ?? 0,
      isSelf: true,
    };
    this.state.teamId = teamId;
    this.state.teamName = clean;
    this.state.teamMembers = createSampleTeamMembers(selfEntry);
    this.addFarmLog('event', '🎪', `Đã thành lập Hợp Tác Xã "${clean}" (Mã: ${teamId}).`);
    this.save(true);
    return { ok: true, teamId, teamName: clean };
  }

  public joinWeekendTeam(code: string, customName?: string): { ok: boolean; teamId?: string; teamName?: string; reason?: string } {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode.length < 4) {
      return { ok: false, reason: 'Mã nhóm chưa hợp lệ (VD: HTX-ABCD)!' };
    }
    const myId = this.getCurrentUserId();
    const resolvedName = customName?.trim() || `Tổ Đội ${cleanCode.replace(/^HTX-/, '')}`;
    const selfEntry: TeamMemberEntry = {
      uid: myId,
      name: this.state.profile.name,
      avatar: this.state.profile.avatar,
      level: this.state.profile.level,
      contribution: this.state.weekendContribution ?? 0,
      isSelf: true,
    };
    this.state.teamId = cleanCode;
    this.state.teamName = resolvedName;
    this.state.teamMembers = createSampleTeamMembers(selfEntry);
    this.addFarmLog('event', '🤝', `Đã gia nhập Hợp Tác Xã "${resolvedName}" (${cleanCode}).`);
    this.save(true);
    return { ok: true, teamId: cleanCode, teamName: resolvedName };
  }

  public leaveWeekendTeam() {
    if (!this.state.teamId) return;
    const oldName = this.state.teamName || this.state.teamId;
    this.state.teamId = null;
    this.state.teamName = null;
    this.state.teamMembers = [];
    this.addFarmLog('event', '👋', `Đã rời nhóm "${oldName}".`);
    this.save(true);
  }

  public contributeToWeekendOrder(qty: number = 1): {
    ok: boolean;
    coins: number;
    xp: number;
    addedQty: number;
    completedOrder: boolean;
    reason?: string;
  } {
    if (!this.state.teamId) {
      return { ok: false, coins: 0, xp: 0, addedQty: 0, completedOrder: false, reason: 'Hãy tạo hoặc tham gia 1 nhóm trước khi đóng góp!' };
    }
    const order = this.getWeeklyCoopOrder();
    if (order.currentQty >= order.targetQty) {
      return { ok: false, coins: 0, xp: 0, addedQty: 0, completedOrder: true, reason: 'Nhóm đã hoàn thành đơn hàng tuần này rồi!' };
    }
    const available = this.getIngredientCount(order.itemType, order.itemId, order.itemName);
    const donateQty = Math.min(Math.max(1, qty), available, order.targetQty - order.currentQty);
    if (available <= 0 || donateQty <= 0) {
      return { ok: false, coins: 0, xp: 0, addedQty: 0, completedOrder: false, reason: `Bạn chưa có ${order.itemName} trong Túi đồ để đóng góp!` };
    }

    this.consumeIngredient(order.itemType, order.itemId, order.itemName, donateQty);

    const curWeekKey = this.getWeekInfoData().weekKey;
    this.state.weekendOrderWeekKey = curWeekKey;
    const nextProgress = Math.min(order.targetQty, (this.state.weekendOrderProgress ?? 0) + donateQty);
    this.state.weekendOrderProgress = nextProgress;

    const pointsAdded = donateQty * 10;
    this.state.weekendContribution = (this.state.weekendContribution ?? 0) + pointsAdded;
    this.state.eventPoints = (this.state.eventPoints ?? 0) + pointsAdded;

    const myId = this.getCurrentUserId();
    const members = [...(this.state.teamMembers ?? [])];
    const selfIdx = members.findIndex(m => m.isSelf || m.uid === myId);
    if (selfIdx >= 0) {
      members[selfIdx] = {
        ...members[selfIdx],
        level: this.state.profile.level,
        contribution: (members[selfIdx].contribution || 0) + pointsAdded,
      };
    } else {
      members.unshift({
        uid: myId,
        name: this.state.profile.name,
        avatar: this.state.profile.avatar,
        level: this.state.profile.level,
        contribution: pointsAdded,
        isSelf: true,
      });
    }
    this.state.teamMembers = members;

    const coins = order.rewardCoinsPerUnit * donateQty;
    const xp = order.rewardXpPerUnit * donateQty;
    const completedOrder = nextProgress >= order.targetQty;
    const bonusCoins = completedOrder ? 250 : 0;
    const bonusXp = completedOrder ? 120 : 0;

    this.state.profile.coins += coins + bonusCoins;
    this.addXp(xp + bonusXp);
    this.updateAchievementProgress('a1', this.state.profile.coins);

    if (completedOrder) {
      this.state.eventHistory = [
        {
          id: `eh_${Date.now()}`,
          weekKey: curWeekKey,
          eventTitle: `Hoàn thành đơn ${order.itemName}`,
          icon: order.itemIcon,
          points: pointsAdded + 50,
          completedAt: Date.now(),
        },
        ...(this.state.eventHistory ?? []).slice(0, 19),
      ];
      this.addFarmLog('event', '🏆', `Nhóm "${this.state.teamName}" hoàn tất đơn ${order.itemName}! Thưởng +${bonusCoins} 🪙, +${bonusXp} XP.`);
    } else {
      this.addFarmLog('event', order.itemIcon, `Đóng góp x${donateQty} ${order.itemName} cho nhóm (+${coins} 🪙, +${xp} XP).`);
    }

    this.save(true);
    return {
      ok: true,
      coins: coins + bonusCoins,
      xp: xp + bonusXp,
      addedQty: donateQty,
      completedOrder,
    };
  }

  public voteShowcaseEntry(entryId: string): { ok: boolean; coins: number; xp: number; reason?: string } {
    if (!this.state.votedShowcaseIds) this.state.votedShowcaseIds = [];
    if (this.state.votedShowcaseIds.includes(entryId)) {
      return { ok: false, coins: 0, xp: 0, reason: 'Bạn đã bình chọn tác phẩm này rồi!' };
    }
    this.state.votedShowcaseIds.push(entryId);
    const coins = 20;
    const xp = 20;
    this.state.profile.coins += coins;
    this.addXp(xp);
    this.state.eventPoints = (this.state.eventPoints ?? 0) + 5;
    this.addFarmLog('event', '💖', `Đã bình chọn Nhà/Vườn đẹp (+${coins} 🪙, +${xp} XP).`);
    this.save();
    return { ok: true, coins, xp };
  }

  public adminCycleWeeklyEvent(): WeeklyEventConfig[] {
    this.state.eventWeekOffset = ((this.state.eventWeekOffset ?? 0) + 1) % 6;
    const nextEvents = this.getActiveWeeklyEvents();
    const curWeekKey = this.getWeekInfoData().weekKey;
    this.state.weekendOrderWeekKey = curWeekKey;
    this.state.weekendOrderProgress = 0;
    this.state.votedShowcaseIds = [];
    this.addFarmLog(
      'event',
      '🔄',
      `Đã đổi sự kiện tuần thử: ${nextEvents.map(e => e.shortTitle).join(' & ')}.`
    );
    this.save();
    return nextEvents;
  }

  public triggerMiniEvent(forcedType?: MiniEventType): ActiveMiniEvent {
    const now = Date.now();
    const mev = rollRandomMiniEvent(now, forcedType, this.state.profile.level);
    this.state.activeMiniEvent = mev;
    // Schedule next mini-event 4-6 minutes after this one ends
    this.state.nextMiniEventAt = mev.endsAt + (180 + Math.floor(Math.random() * 120)) * 1000;

    if (mev.type === 'lucky_rain') {
      let wateredCount = 0;
      this.state.plots.forEach(p => {
        if (p.isUnlocked && p.cropId && p.growthStage < 3) {
          p.watered = true;
          if (p.careEvent === 'dry') p.careEvent = null;
          if (p.growthStage < 2) p.growthStage = 2;
          wateredCount++;
        }
      });
      if (wateredCount > 0) {
        mev.buffText = `Đã tưới ${wateredCount} ô đất · Cây lớn nhanh +30%`;
      }
    }

    this.addFarmLog('event', mev.icon, `Sự kiện bất ngờ: ${mev.title} — ${mev.buffText}.`);
    this.save();
    return mev;
  }

  public tickMiniEvents(now: number = Date.now()): boolean {
    let changed = false;
    if (this.state.activeMiniEvent && now >= this.state.activeMiniEvent.endsAt) {
      this.state.activeMiniEvent = null;
      changed = true;
    }
    // Auto-spawning of surprise mini-events is temporarily disabled to keep the map uncluttered
    if (this.state.nextMiniEventAt) {
      this.state.nextMiniEventAt = null;
      changed = true;
    }
    return changed;
  }

  public claimMiniEventGiftBox(): {
    ok: boolean;
    coins: number;
    feedName?: string;
    feedQty?: number;
    seedName?: string;
    seedIcon?: string;
    seedQty?: number;
    xp: number;
  } {
    const mev = this.state.activeMiniEvent;
    if (!mev || mev.type !== 'gift_box' || mev.giftClaimed || Date.now() >= mev.endsAt) {
      return { ok: false, coins: 0, xp: 0 };
    }
    mev.giftClaimed = true;
    const coins = 120 + Math.floor(Math.random() * 120);
    const xp = 35;
    this.state.profile.coins += coins;
    this.addXp(xp);
    this.state.eventPoints = (this.state.eventPoints ?? 0) + 15;

    // Bonus animal feed
    const feedPick = FEEDS_CONFIG[Math.floor(Math.random() * FEEDS_CONFIG.length)];
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const feedQty = 2;
    this.state.feedInventory[feedPick.id] = (this.state.feedInventory[feedPick.id] ?? 0) + feedQty;

    // Bonus rare/unlocked seed
    const pool = CROPS_CONFIG.filter(c => c.requiredLevel <= Math.max(2, this.state.profile.level + 1));
    const seedPick = pool[Math.floor(Math.random() * pool.length)] ?? CROPS_CONFIG[0];
    const seedQty = 2;
    const existingSeed = this.state.inventory.find(i => i.type === 'seed' && i.itemId === seedPick.id);
    if (existingSeed) {
      existingSeed.quantity += seedQty;
    } else {
      this.state.inventory.push({
        id: `seed_gift_${seedPick.id}_${Date.now()}`,
        type: 'seed',
        itemId: seedPick.id,
        name: `Hạt ${seedPick.name}`,
        icon: seedPick.icon,
        quantity: seedQty,
      });
    }

    this.state.activeMiniEvent = null;
    this.state.nextMiniEventAt = Date.now() + (180 + Math.floor(Math.random() * 120)) * 1000;
    this.addFarmLog(
      'event',
      '🎁',
      `Nhặt hộp quà rơi: +${coins} 🪙, +${feedQty} ${feedPick.name}, +${seedQty} Hạt ${seedPick.name}!`
    );
    this.save(true);
    return {
      ok: true,
      coins,
      feedName: feedPick.name,
      feedQty,
      seedName: seedPick.name,
      seedIcon: seedPick.icon,
      seedQty,
      xp,
    };
  }

  public sellToMysteryMerchant(qty: number): {
    ok: boolean;
    coins: number;
    soldQty: number;
    cropName?: string;
    mult?: number;
    reason?: string;
  } {
    const mev = this.state.activeMiniEvent;
    if (!mev || mev.type !== 'mystery_merchant' || !mev.merchantCropId || Date.now() >= mev.endsAt) {
      return { ok: false, coins: 0, soldQty: 0, reason: 'Thương lái đã rời đi rồi!' };
    }
    const crop = CROPS_CONFIG.find(c => c.id === mev.merchantCropId);
    if (!crop) return { ok: false, coins: 0, soldQty: 0, reason: 'Nông sản không hợp lệ!' };
    const invItem = this.state.inventory.find(i => i.type === 'crop' && i.itemId === crop.id);
    if (!invItem || invItem.quantity <= 0) {
      return { ok: false, coins: 0, soldQty: 0, reason: `Bạn chưa có ${crop.name} trong Túi đồ!` };
    }
    const sellCount = Math.min(invItem.quantity, Math.max(1, qty));
    const mult = mev.merchantMult ?? 1.5;
    const coins = Math.round(crop.sellPrice * mult * sellCount);

    invItem.quantity -= sellCount;
    if (invItem.quantity <= 0) {
      this.state.inventory = this.state.inventory.filter(i => i !== invItem);
    }
    this.state.profile.coins += coins;
    this.state.eventPoints = (this.state.eventPoints ?? 0) + sellCount * 3;
    this.updateMissionProgress('sell', sellCount);
    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.addFarmLog('event', '🧳', `Bán x${sellCount} ${crop.name} cho Thương Lái Bí Ẩn (x${mult}): +${coins.toLocaleString()} 🪙!`);
    this.save(true);
    return { ok: true, coins, soldQty: sellCount, cropName: crop.name, mult };
  }

  // --- Living World: Weather, Surprise Visitor, Cosmetic Decorations & Social Pulse ---

  public getDecorations(): FarmDecorationsState {
    return {
      ...DEFAULT_FARM_DECORATIONS,
      ...(this.state.decorations ?? {}),
    };
  }

  public setFarmDecoration(patch: Partial<FarmDecorationsState>): FarmDecorationsState {
    const next: FarmDecorationsState = {
      ...this.getDecorations(),
      ...patch,
    };
    this.state.decorations = next;
    this.save(true);
    return next;
  }

  public syncWeather(now: number = Date.now()): boolean {
    const cur = this.state.weather;
    let changed = false;
    if (!cur || now >= cur.expiresAt) {
      const r = Math.random();
      const type: WeatherType = r < 0.7 ? 'sunny' : r < 0.9 ? 'rain' : 'fog';
      // Rotate every 2–3 hours
      const durationMs = (2 + Math.random()) * 3600 * 1000;
      this.state.weather = { type, expiresAt: now + durationMs };
      changed = true;
      if (type === 'rain') {
        const watered = this.autoWaterPlotsForRain();
        if (watered > 0) {
          this.addFarmLog('event', '🌧️', `Mưa rào nhẹ đã tự động tưới nước cho ${watered} ô đất đang trồng!`);
        }
      }
    } else if (cur.type === 'rain') {
      // Keep planted growing plots watered gently during rain
      if (this.autoWaterPlotsForRain() > 0) {
        changed = true;
      }
    }
    return changed;
  }

  private autoWaterPlotsForRain(): number {
    let watered = 0;
    for (const plot of this.state.plots) {
      if (plot.isUnlocked && plot.cropId && plot.growthStage < 3 && (!plot.watered || plot.careEvent === 'dry')) {
        plot.watered = true;
        if (plot.careEvent === 'dry') {
          plot.careEvent = null;
        }
        watered += 1;
      }
    }
    return watered;
  }

  public maybeSpawnSurpriseVisitor(now: number = Date.now(), isInitialLoad = false): boolean {
    const cur = this.state.surpriseVisitor;
    if (cur && now >= cur.expiresAt) {
      this.state.surpriseVisitor = null;
      return true;
    }
    if (cur) return false;
    // Light probability: higher on initial entry (~35%) so players meet visitors naturally, tiny per tick
    const chance = isInitialLoad ? 0.35 : 0.0025;
    if (Math.random() >= chance) return false;
    const isCat = Math.random() < 0.52;
    const catGreetings = [
      'Meo~ Vườn hôm nay thật thơm mùi đất mới!',
      'Meo meo! Cho mình nằm phơi nắng trên hàng rào xíu nhé!',
      'Meo~ Chủ vườn chăm cây giỏi quá, tặng bạn một món quà nhỏ nè!',
    ];
    const birdGreetings = [
      'Chíp chíp! Gió mát quá, mình ghé chào bạn nhé!',
      'Líu lo~ Nông trại nhà bạn xanh mướt thích quá đi!',
      'Chíp! Mình nhặt được chút quà trên đường bay, gửi tặng bạn nha!',
    ];
    const pool = isCat ? catGreetings : birdGreetings;
    this.state.surpriseVisitor = {
      kind: isCat ? 'cat' : 'bird',
      greeting: pool[Math.floor(Math.random() * pool.length)],
      expiresAt: now + 4 * 60 * 1000,
    };
    return true;
  }

  public claimSurpriseVisitor(): {
    ok: boolean;
    kind?: 'cat' | 'bird';
    greeting?: string;
    rewardCoins?: number;
    gotFertilizer?: boolean;
    boostedPlotId?: number | null;
  } {
    const visitor = this.state.surpriseVisitor;
    if (!visitor || Date.now() >= visitor.expiresAt) {
      this.state.surpriseVisitor = null;
      return { ok: false };
    }
    this.state.surpriseVisitor = null;
    const giveFertilizer = Math.random() < 0.4;
    let rewardCoins = 0;
    let boostedPlotId: number | null = null;
    if (giveFertilizer) {
      // If there's a growing crop, apply directly for instant delight; otherwise save to inventory
      const growingPlot = this.state.plots.find(p => p.isUnlocked && p.cropId && p.growthStage < 3);
      if (growingPlot && growingPlot.cropId) {
        const crop = CROPS_CONFIG.find(c => c.id === growingPlot.cropId);
        if (crop) {
          const eff = getEffectiveGrowthTime(crop.growthTime, growingPlot.soilTier, crop.requiredSoilLevel ?? 1);
          growingPlot.growthElapsed = Math.min(eff, (growingPlot.growthElapsed ?? 0) + eff * 0.3);
          growingPlot.watered = true;
          if (growingPlot.growthElapsed >= eff) {
            growingPlot.growthStage = 3;
            growingPlot.careEvent = null;
          } else if (growingPlot.growthElapsed >= eff * 0.35) {
            growingPlot.growthStage = 2;
          }
          boostedPlotId = growingPlot.id;
        }
      } else {
        const existing = this.state.inventory.find(i => i.type === 'product' && i.itemId === 'fertilizer');
        if (existing) {
          existing.quantity += 1;
        } else {
          this.state.inventory.push({
            id: `fert_${Date.now()}`,
            type: 'product',
            itemId: 'fertilizer',
            name: 'Phân bón hữu cơ',
            icon: '🧪',
            quantity: 1,
          });
        }
      }
      this.addFarmLog(
        'event',
        visitor.kind === 'cat' ? '🐱' : '🐦',
        `Bạn ${visitor.kind === 'cat' ? 'mèo hoang' : 'chim nhỏ'} ghé chơi và tặng 1 Phân bón hữu cơ!`
      );
    } else {
      rewardCoins = 30 + Math.floor(Math.random() * 31); // 30–60 Vàng
      this.state.profile.coins += rewardCoins;
      this.updateAchievementProgress('a1', this.state.profile.coins);
      this.addFarmLog(
        'event',
        visitor.kind === 'cat' ? '🐱' : '🐦',
        `Bạn ${visitor.kind === 'cat' ? 'mèo hoang' : 'chim nhỏ'} ghé chơi và tặng +${rewardCoins} 🪙!`
      );
    }
    this.save(true);
    return {
      ok: true,
      kind: visitor.kind,
      greeting: visitor.greeting,
      rewardCoins,
      gotFertilizer: giveFertilizer,
      boostedPlotId,
    };
  }

  public getSocialPulseItems(): Array<{ id: string; icon: string; text: string; friendUid?: string }> {
    const items: Array<{ id: string; icon: string; text: string; friendUid?: string; ts: number }> = [];
    const logs = this.state.farmLogs ?? [];
    for (const log of logs.slice(0, 6)) {
      const matchedFriend = this.state.friends.find(f =>
        f.name && log.text.toLowerCase().includes(f.name.toLowerCase())
      );
      items.push({
        id: `pulse_log_${log.id}`,
        icon: log.icon,
        text: log.text,
        friendUid: matchedFriend?.uid,
        ts: log.createdAt,
      });
    }
    for (const m of (this.state.mailbox ?? []).slice(0, 6)) {
      if (m.fromId === 'system') continue;
      if (items.length >= 8) break;
      const t = normalizeMailType(m.type);
      const isGift = m.payload?.kind === 'gift' || Boolean(m.payload?.coinsGift && m.payload.coinsGift > 0);
      const label =
        t === 'friend_accepted'
          ? `${m.fromName} vừa trở thành bạn vườn của bạn!`
          : t === 'friend_request'
          ? `${m.fromName} gửi lời mời kết bạn!`
          : isGift
          ? `${m.fromName} gửi tặng một món quà!`
          : `${m.fromName}: ${m.title}`;
      const matchedFriend = this.state.friends.find(
        f => f.uid.toLowerCase() === String(m.fromId).trim().toLowerCase()
      );
      items.push({
        id: `pulse_mail_${m.id}`,
        icon: isGift ? '🎁' : t === 'friend_accepted' ? '🤝' : '💌',
        text: label,
        friendUid: matchedFriend?.uid,
        ts: m.createdAt,
      });
    }
    return items
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 5)
      .map(({ id, icon, text, friendUid }) => ({ id, icon, text, friendUid }));
  }

  // Admin actions
  public adminGiveCoins(amount: number) {
    this.state.profile.coins += amount;
    this.save();
  }

  public adminGiveGems(amount: number) {
    this.state.profile.gems += amount;
    this.save();
  }

  public adminAddLevel() {
    this.state.profile.level += 1;
    if (this.state.profile.level >= POND_UNLOCK_LEVEL) {
      this.syncPondAchievement();
    }
    this.save();
  }
}

export const gameStore = new GameStore();
