import { UserProfile, SoilPlot, FarmAnimal, InventoryItem, Friend, MarketListing, Mission, Achievement, CareEventType, PondFish, PondDecorState, PondDecorId, FishingStats, FishingCatchResult, FriendFarmSnapshot, GuardDogState, ActiveProcessingJob, SoilTier, PetItemConfig, FeedTypeId, DailyOrder, OrderItemRequirement, LuckyWheelPrize, PetRoomDecorState, PetDecorItemConfig, PetMiniGameId, PetProgressEntry, PetGrowthStage, HouseDecorState, HouseLayoutState, HouseItemLayoutEntry, HouseRoomId, WallPatternId, HouseFloorId, HouseFurnitureConfig, AvatarConfig, EquippedOutfitState, FashionCategory, FashionItemConfig, MailItem, MailItemStatus, MailItemPayload, FarmLogEntry, ActiveTab, StepStarRating, TeamMemberEntry, ActiveMiniEvent, EventHistoryEntry, ActiveEventBuffs, MiniEventType, WeekendOrderGoal, WeekendTeamLeaderboardEntry, ShowcaseEntry, WeeklyEventConfig } from '../types/game';
import { CROPS_CONFIG, ANIMALS_CONFIG, INITIAL_MISSIONS, INITIAL_ACHIEVEMENTS, TOTAL_PLOTS, FISH_CONFIG, POND_UNLOCK_LEVEL, POND_CAPACITY_TIERS, POND_DECOR_CONFIG, DOG_BREEDS, DOG_FEED_COST, DOG_STEAL_PENALTY, PROCESSING_RECIPES, SOIL_TIERS_CONFIG, getEffectiveGrowthTime, DAILY_CHECKIN_REWARDS, DailyRewardConfig, PET_ITEMS_CONFIG, PET_DECOR_CONFIG, DEFAULT_PET_ROOM_DECOR, PET_MINIGAME_DAILY_LIMIT, COLLECTION_MILESTONES, FEEDS_CONFIG, DEFAULT_FEED_INVENTORY, getRequiredFeedForAnimal, ORDER_CUSTOMERS, LUCKY_WHEEL_PRIZES, ORDER_BATCH_DURATION_MS, getAnimalMaxHarvests, calculateAnimalSellPrice, FACTORY_LEVELS_CONFIG, getFactoryLevelConfig, getRecipeStageDurations, getRecipeSteps } from '../data/gameConfig';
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
  fishingStats: FishingStats;
  pondFeedDate?: string | null;
  pondFeedCount?: number;
  guardDog: GuardDogState;
  ownedPets: string[];
  petProgress: Record<string, PetProgressEntry>;
  petTapDate: string | null;
  petTapCount: number;
  activePetId: string;
  petItems: PetItemsState;
  petHappiness: number; // 0..100
  processingJob: ActiveProcessingJob | null;
  factoryLevel: number;
  factoryQueue: ActiveProcessingJob[];
  friendFarms: Record<string, FriendFarmSnapshot>;
  inventory: InventoryItem[];
  feedInventory: Record<string, number>;
  friends: Friend[];
  marketListings: MarketListing[];
  missions: Mission[];
  achievements: Achievement[];
  lastCheckInDate: string | null;
  checkInStreak: number;
  dailyOrders: DailyOrder[];
  orderBatchExpiresAt: number | null;
  lastOrderRefreshDate: string | null;
  lastSpinDate: string | null;
  collectedItems: Record<string, number>;
  claimedCollectionMilestones: number[];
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
}

function getPlotUnlockCost(plotId: number): number {
  if (plotId <= 12) return plotId * 500;
  // Smooth escalating costs for expansion plots #13 - #20
  const extraCosts: Record<number, number> = {
    13: 6500,
    14: 7500,
    15: 8500,
    16: 10000,
    17: 11500,
    18: 13000,
    19: 15000,
    20: 18000,
  };
  return extraCosts[plotId] ?? plotId * 900;
}

function getPlotRequiredLevel(plotId: number): number {
  if (plotId <= 12) return 1;
  if (plotId <= 14) return 3;
  if (plotId <= 16) return 4;
  if (plotId <= 18) return 5;
  return 6;
}

function createPlot(id: number): SoilPlot {
  return {
    id,
    isUnlocked: id <= 6, // First 6 plots unlocked initially
    unlockCost: getPlotUnlockCost(id),
    requiredLevel: getPlotRequiredLevel(id),
    cropId: null,
    plantedAt: null,
    watered: false,
    growthStage: 0,
    careEvent: null,
    growthElapsed: 0,
  };
}

const DEFAULT_PLOTS: SoilPlot[] = Array.from({ length: TOTAL_PLOTS }, (_, i) => createPlot(i + 1));

const DEFAULT_ANIMALS: FarmAnimal[] = [
  { id: 'a_1', animalId: 'chicken', name: 'Gà Mái Vàng', fed: true, fedAt: Date.now() - 60000, readyToCollect: true, readyAt: Date.now(), harvestCount: 0, maxHarvests: 6 },
  { id: 'a_2', animalId: 'chicken', name: 'Gà Sơ Mi', fed: false, fedAt: null, readyToCollect: false, readyAt: null, harvestCount: 0, maxHarvests: 6 },
  { id: 'a_3', animalId: 'duck', name: 'Vịt Bầu', fed: true, fedAt: Date.now() - 120000, readyToCollect: true, readyAt: Date.now(), harvestCount: 0, maxHarvests: 6 },
];

const DEFAULT_INVENTORY: InventoryItem[] = [
  { id: 'inv_carrot_seed', type: 'seed', itemId: 'carrot', name: 'Hạt giống Cà rốt', icon: '🥕', quantity: 10 },
  { id: 'inv_potato_seed', type: 'seed', itemId: 'potato', name: 'Hạt giống Khoai tây', icon: '🥔', quantity: 8 },
  { id: 'inv_corn_seed', type: 'seed', itemId: 'corn', name: 'Hạt giống Bắp ngô', icon: '🌽', quantity: 5 },
  { id: 'inv_tomato_seed', type: 'seed', itemId: 'tomato', name: 'Hạt giống Cà chua', icon: '🍅', quantity: 3 },
  { id: 'inv_egg', type: 'product', itemId: 'egg', name: 'Trứng gà', icon: '🥚', quantity: 4 },
];

const DEFAULT_FRIENDS: Friend[] = [
  { uid: 'f_1', name: 'Bà Xã Nông Trại', level: 12, avatar: '👩‍🌾', lastActive: 'Vừa xong', isOnline: true, helpedToday: false },
  { uid: 'f_2', name: 'Út Miền Tây', level: 8, avatar: '👧', lastActive: '5 phút trước', isOnline: true, helpedToday: false },
  { uid: 'f_3', name: 'Lão Nông Tri Điền', level: 15, avatar: '👨‍🌾', lastActive: '1 giờ trước', isOnline: false, helpedToday: true },
  { uid: 'f_4', name: 'Cô Ba Sài Gòn', level: 5, avatar: '👩‍🦰', lastActive: 'Hôm qua', isOnline: false, helpedToday: false },
];

const DEFAULT_MARKET: MarketListing[] = [
  { id: 'm_1', sellerUid: 'f_1', sellerName: 'Bà Xã Nông Trại', itemId: 'strawberry', itemType: 'crop', itemName: 'Dâu tây', itemIcon: '🍓', quantity: 5, pricePerUnit: 250, createdAt: Date.now() - 100000 },
  { id: 'm_2', sellerUid: 'f_2', sellerName: 'Út Miền Tây', itemId: 'watermelon', itemType: 'crop', itemName: 'Dưa hấu', itemIcon: '🍉', quantity: 2, pricePerUnit: 380, createdAt: Date.now() - 200000 },
  { id: 'm_3', sellerUid: 'f_3', sellerName: 'Lão Nông Tri Điền', itemId: 'milk', itemType: 'product', itemName: 'Sữa tươi', itemIcon: '🥛', quantity: 3, pricePerUnit: 1200, createdAt: Date.now() - 300000 },
];

const DEFAULT_PROFILE: UserProfile = {
  uid: 'user_local_01',
  name: 'Nông Dân Tập Sự',
  email: 'nongdan@kyuc.vn',
  avatar: '🤠',
  level: 1,
  xp: 0,
  coins: 1000,
  gems: 50,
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
  private cloudSaveTimer: number | null = null;
  private hasPendingCloudSave: boolean = false;
  private lastLocalPersistAt: number = 0;

  constructor() {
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
   * Switches active student account, hydrates from Google Sheets response when found
   * (falling back to local backup `farm_save_${userId}`), runs migrations, and notifies UI.
   */
  public setUser(
    userId: string,
    name: string,
    options?: { isGuest?: boolean; cloudData?: CloudLoadResponse | null }
  ) {
    if (this.cloudSaveTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.cloudSaveTimer);
      this.cloudSaveTimer = null;
    }
    this.hasPendingCloudSave = false;

    const cleanId = userId.trim();
    const cleanName = (name || cleanId).trim();
    const isGuest = Boolean(options?.isGuest);
    this.activeUserId = cleanId;
    this.isGuest = isGuest;

    const userKey = `farm_save_${cleanId}`;
    let localBackup: GameState | null = null;
    if (typeof window !== 'undefined') {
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

    const base = localBackup ?? this.getDefaultState();
    const cloud = options?.cloudData;

    if (cloud?.found) {
      const cloudGs =
        cloud.gameState && typeof cloud.gameState === 'object'
          ? (cloud.gameState as Partial<SerializedGameState>)
          : null;

      this.state = {
        ...base,
        ...(cloudGs ?? {}),
        profile: {
          ...DEFAULT_PROFILE,
          ...(base.profile ?? {}),
          ...(cloudGs?.profile ?? {}),
          uid: cleanId,
          name: cleanName || cloud.name || cloudGs?.profile?.name || cleanId,
          level: cloud.level ?? cloudGs?.profile?.level ?? base.profile.level,
          xp: cloud.xp ?? cloudGs?.profile?.xp ?? base.profile.xp,
          coins: cloud.gold ?? cloudGs?.profile?.coins ?? base.profile.coins,
          gems: cloud.gems ?? cloudGs?.profile?.gems ?? base.profile.gems,
          isAdmin: isGuest ? true : Boolean(cloudGs?.profile?.isAdmin ?? false),
        },
        lastSaved: cloudGs?.lastSaved ?? base.lastSaved ?? Date.now(),
      };
    } else {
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
    this.processOfflineGrowth();
    this.lastTickAt = Date.now();
    this.save(false);
  }

  public getActiveUserId(): string | null {
    return this.activeUserId;
  }

  public isGuestMode(): boolean {
    return this.isGuest;
  }

  private scheduleCloudSave() {
    if (typeof window === 'undefined' || this.isGuest || !this.activeUserId) {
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

  public async flushCloudSave(keepalive = false): Promise<void> {
    if (typeof window === 'undefined' || this.isGuest || !this.activeUserId || !this.hasPendingCloudSave) {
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
      await saveToGoogleSheets(payload, keepalive);
    } catch (e) {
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
          requiredLevel: p.requiredLevel ?? getPlotRequiredLevel(p.id),
          careEvent: normalizedEvent,
          growthElapsed: initialElapsed,
          soilTier: p.soilTier ?? 'normal',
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
      this.state.fishingStats = { totalCaught: 0, treasuresFound: 0, rareCaught: 0 };
    }
    if (this.state.feedInventory && typeof this.state.feedInventory.premium_bait !== 'number') {
      this.state.feedInventory.premium_bait = DEFAULT_FEED_INVENTORY.premium_bait ?? 2;
    }
    if (!this.state.guardDog || typeof this.state.guardDog !== 'object') {
      this.state.guardDog = {
        breedId: 'yellow_dog',
        name: 'Cún Vàng',
        foodLevel: 85,
        isGuarding: true,
        lastFedAt: Date.now(),
        guardUntil: Date.now() + 3600 * 1000,
        friendliness: 40,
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
        this.state.guardDog.friendliness = 40;
      }
      if (this.state.guardDog.guardUntil === undefined) {
        this.state.guardDog.guardUntil = this.state.guardDog.isGuarding ? Date.now() + 30 * 60 * 1000 : null;
      }
    }
    // Backfill new 30-pet system state from legacy guardDog seamlessly
    const legacyBreed = this.state.guardDog.breedId || 'yellow_dog';
    const validActive = PET_SPECIES_CONFIG.some(p => p.id === this.state.activePetId)
      ? this.state.activePetId
      : PET_SPECIES_CONFIG.some(p => p.id === legacyBreed)
      ? legacyBreed
      : 'yellow_dog';
    this.state.activePetId = validActive;
    const ownedSet = new Set<string>(Array.isArray(this.state.ownedPets) ? this.state.ownedPets : []);
    ownedSet.add('yellow_dog');
    ownedSet.add(validActive);
    this.state.ownedPets = Array.from(ownedSet);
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
    // Backfill animal lifespan fields (harvestCount / maxHarvests)
    if (!Array.isArray(this.state.animals)) {
      this.state.animals = DEFAULT_ANIMALS.map(a => ({ ...a }));
    } else {
      this.state.animals = this.state.animals.map(a => {
        const maxH = getAnimalMaxHarvests(a.animalId);
        const used = typeof a.harvestCount === 'number' && Number.isFinite(a.harvestCount) ? Math.max(0, Math.floor(a.harvestCount)) : 0;
        return {
          ...a,
          maxHarvests: typeof a.maxHarvests === 'number' && a.maxHarvests > 0 ? a.maxHarvests : maxH,
          harvestCount: Math.min(maxH, used),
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
        const isReady = Boolean(legacy.readyToCollect || Date.now() >= legacy.readyAt);
        this.state.factoryQueue = [
          {
            ...legacy,
            slotIndex: 0,
            currentStep: legacy.currentStep ?? (isReady ? 'pack_ready' : 'cook_wait'),
            stepEndTime: legacy.stepEndTime !== undefined ? legacy.stepEndTime : isReady ? null : legacy.readyAt,
            readyToCollect: isReady,
          },
        ];
      } else {
        this.state.factoryQueue = [];
      }
    } else {
      this.state.factoryQueue = this.state.factoryQueue.map((j, idx) => {
        const isReady = Boolean(j.readyToCollect || j.currentStep === 'pack_ready');
        const recipe = PROCESSING_RECIPES.find(r => r.id === j.recipeId);
        const totalSteps = recipe ? getRecipeSteps(recipe).length : 3;
        const legacyIdx =
          typeof j.activeStepIndex === 'number'
            ? j.activeStepIndex
            : isReady
            ? totalSteps
            : j.currentStep === 'cook_game' || j.currentStep === 'cook_wait'
            ? Math.max(0, totalSteps - 1)
            : 0;
        const legacyWaiting =
          typeof j.isWaitingStep === 'boolean'
            ? j.isWaitingStep
            : j.currentStep === 'prep_wait' || j.currentStep === 'cook_wait';
        return {
          ...j,
          slotIndex: typeof j.slotIndex === 'number' ? j.slotIndex : idx,
          currentStep: j.currentStep ?? (isReady ? 'pack_ready' : 'cook_wait'),
          stepEndTime: j.stepEndTime !== undefined ? j.stepEndTime : isReady ? null : j.readyAt,
          readyToCollect: isReady,
          activeStepIndex: legacyIdx,
          stepScores: Array.isArray(j.stepScores) ? j.stepScores : [],
          isWaitingStep: legacyWaiting,
          isPremiumQuality: Boolean(j.isPremiumQuality ?? j.cookPerfect),
        };
      });
    }
    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    const defaults = createInitialFriendFarms();
    if (!this.state.friendFarms || typeof this.state.friendFarms !== 'object') {
      this.state.friendFarms = defaults;
    } else {
      Object.keys(defaults).forEach(uid => {
        const existing = this.state.friendFarms[uid];
        if (!existing || !Array.isArray(existing.plots) || existing.plots.length < TOTAL_PLOTS) {
          this.state.friendFarms[uid] = defaults[uid];
        } else if (!existing.guardDog) {
          this.state.friendFarms[uid] = {
            ...existing,
            guardDog: defaults[uid].guardDog,
            guardDogChance: defaults[uid].guardDogChance,
          };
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
      this.state.dailyOrders.some(order =>
        order.items.some(req => {
          if (req.itemType === 'crop') {
            const c = CROPS_CONFIG.find(x => x.id === req.itemId);
            return c ? c.requiredLevel > lv : true;
          }
          const r = PROCESSING_RECIPES.find(x => x.id === req.itemId);
          if (r) return r.requiredLevel > lv;
          const f = FISH_CONFIG.find(x => x.id === req.itemId);
          if (f) return f.requiredLevel > lv;
          const a = ANIMALS_CONFIG.find(x => x.produceName === req.itemId || x.produceName === req.name);
          if (a) return a.requiredLevel > lv;
          return false;
        })
      );
    const expiredBatch =
      typeof this.state.orderBatchExpiresAt !== 'number' ||
      !Number.isFinite(this.state.orderBatchExpiresAt) ||
      nowMs >= this.state.orderBatchExpiresAt;
    if (!Array.isArray(this.state.dailyOrders) || this.state.dailyOrders.length === 0 || expiredBatch || hasLockedOrderItem) {
      const nextExpiresAt = nowMs + ORDER_BATCH_DURATION_MS;
      this.state.orderBatchExpiresAt = nextExpiresAt;
      this.state.dailyOrders = this.buildOrderBatch(lv, nowMs, nextExpiresAt);
    }

    // Backfill new achievements (a4..a7) without losing existing player progress
    if (!Array.isArray(this.state.achievements)) {
      this.state.achievements = INITIAL_ACHIEVEMENTS.map(a => ({ ...a }));
    } else {
      const existingIds = new Set(this.state.achievements.map(a => a.id));
      INITIAL_ACHIEVEMENTS.forEach(def => {
        if (!existingIds.has(def.id)) {
          this.state.achievements.push({ ...def });
        }
      });
    }

    if (this.state.profile.level >= POND_UNLOCK_LEVEL) {
      this.syncPondAchievement();
    }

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

    // Ensure every friend has userId
    if (!Array.isArray(this.state.friends)) {
      this.state.friends = DEFAULT_FRIENDS.map(f => ({ ...f, userId: f.uid }));
    } else {
      this.state.friends = this.state.friends.map(f => ({
        ...f,
        userId: f.userId || f.uid,
      }));
    }

    // Backfill Mailbox, Farm Logs, and sent friend request tracking
    const myId = this.activeUserId || this.state.profile?.uid || 'guest_local';
    if (!Array.isArray(this.state.mailbox) || this.state.mailbox.length === 0) {
      this.state.mailbox = createDefaultSampleMailbox(myId);
    }
    const localIncoming = readLocalSharedMailbox(myId);
    if (localIncoming.length > 0) {
      const byId = new Map(this.state.mailbox.map(m => [m.id, m]));
      localIncoming.forEach(m => {
        if (!byId.has(m.id)) byId.set(m.id, m);
      });
      this.state.mailbox = Array.from(byId.values())
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 60);
    }
    if (!Array.isArray(this.state.farmLogs) || this.state.farmLogs.length === 0) {
      this.state.farmLogs = createDefaultFarmLogs();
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
    if (!Array.isArray(this.state.teamMembers)) this.state.teamMembers = [];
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
    if (this.state.activeMiniEvent && Date.now() >= this.state.activeMiniEvent.endsAt) {
      this.state.activeMiniEvent = null;
    }
    if (!this.state.nextMiniEventAt || this.state.nextMiniEventAt < Date.now() - 60000) {
      // Schedule first surprise mini-event nicely between 45s and 2.5 minutes after login
      this.state.nextMiniEventAt = Date.now() + (45 + Math.floor(Math.random() * 90)) * 1000;
    }

    this.syncOwnedToCollection();
  }

  private buildOrderBatch(playerLevel: number, now = Date.now(), expiresAt = now + ORDER_BATCH_DURATION_MS): DailyOrder[] {
    const lv = Math.max(1, playerLevel);
    return [
      this.generateDailyOrder(lv, 0, true, expiresAt),
      this.generateDailyOrder(lv, 1, true, expiresAt),
      this.generateDailyOrder(lv, 2, false, expiresAt),
      this.generateDailyOrder(lv, 3, false, expiresAt),
    ];
  }

  private generateDailyOrder(
    playerLevel: number,
    indexHint = 0,
    forceFactory = false,
    expiresAt?: number
  ): DailyOrder {
    const lv = Math.max(1, playerLevel);
    const unlockedCrops = CROPS_CONFIG.filter(c => c.requiredLevel <= lv);
    const cropPool = unlockedCrops.length > 0 ? unlockedCrops : CROPS_CONFIG.slice(0, 3);
    const unlockedAnimals = ANIMALS_CONFIG.filter(a => a.requiredLevel <= lv);
    const animalPool = unlockedAnimals.length > 0 ? unlockedAnimals : ANIMALS_CONFIG.slice(0, 2);
    const unlockedFish = lv >= POND_UNLOCK_LEVEL ? FISH_CONFIG.filter(f => f.requiredLevel <= lv) : [];
    const unlockedRecipes = PROCESSING_RECIPES.filter(r => r.requiredLevel <= lv);
    const recipePool = unlockedRecipes.length > 0 ? unlockedRecipes : PROCESSING_RECIPES.slice(0, 2);

    const reqs: OrderItemRequirement[] = [];
    const isFactoryOrder = (forceFactory || Math.random() < 0.42) && recipePool.length > 0;

    if (isFactoryOrder) {
      const recipe = recipePool[Math.floor(Math.random() * recipePool.length)];
      reqs.push({
        itemType: 'product',
        itemId: recipe.id,
        name: recipe.name,
        icon: recipe.icon,
        quantity: 1,
        unitSellPrice: recipe.sellPrice,
        unitXp: recipe.xpReward,
      });

      // Pair with 1 unlocked farm crop, fish/seafood, or animal product
      const rollPair = Math.random();
      if (unlockedFish.length > 0 && rollPair < 0.25) {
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
      } else if (animalPool.length > 0 && rollPair < 0.6) {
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
        const pickCrop = cropPool[Math.floor(Math.random() * cropPool.length)];
        reqs.push({
          itemType: 'crop',
          itemId: pickCrop.id,
          name: pickCrop.name,
          icon: pickCrop.icon,
          quantity: 2 + Math.floor(Math.random() * 2),
          unitSellPrice: pickCrop.sellPrice,
          unitXp: pickCrop.xpReward,
        });
      }
    } else {
      const pickCrop = cropPool[Math.floor(Math.random() * cropPool.length)];
      const cropQty = 2 + Math.floor(Math.random() * 3); // 2..4
      reqs.push({
        itemType: 'crop',
        itemId: pickCrop.id,
        name: pickCrop.name,
        icon: pickCrop.icon,
        quantity: cropQty,
        unitSellPrice: pickCrop.sellPrice,
        unitXp: pickCrop.xpReward,
      });

      // Second item: unlocked fish/seafood, animal product, or a distinct crop
      const rollSecond = Math.random();
      if (unlockedFish.length > 0 && rollSecond < 0.28) {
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
      } else if (animalPool.length > 0 && rollSecond < 0.78) {
        const pickAnimal = animalPool[Math.floor(Math.random() * animalPool.length)];
        const prodQty = 1 + Math.floor(Math.random() * 2); // 1..2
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
        const others = cropPool.filter(c => c.id !== pickCrop.id);
        const pickCrop2 = others[Math.floor(Math.random() * others.length)];
        const qty2 = 2 + Math.floor(Math.random() * 2); // 2..3
        reqs.push({
          itemType: 'crop',
          itemId: pickCrop2.id,
          name: pickCrop2.name,
          icon: pickCrop2.icon,
          quantity: qty2,
          unitSellPrice: pickCrop2.sellPrice,
          unitXp: pickCrop2.xpReward,
        });
      }
    }

    const baseCoins = reqs.reduce((sum, r) => sum + r.unitSellPrice * r.quantity, 0);
    const baseXp = reqs.reduce((sum, r) => sum + r.unitXp * r.quantity, 0);
    const multiplier = isFactoryOrder ? 1.35 : 1.25;
    const rewardCoins = Math.round(baseCoins * multiplier);
    const rewardXp = Math.max(isFactoryOrder ? 32 : 18, Math.round(baseXp * multiplier));
    const rewardGems = isFactoryOrder ? 2 + (lv >= 4 ? 1 : 0) : Math.random() < 0.45 ? 1 : 0;

    const cust = ORDER_CUSTOMERS[(indexHint + Math.floor(Math.random() * ORDER_CUSTOMERS.length)) % ORDER_CUSTOMERS.length];
    return {
      id: `order_${Date.now()}_${indexHint}_${Math.floor(Math.random() * 10000)}`,
      customerName: cust.name,
      customerEmoji: cust.emoji,
      items: reqs,
      rewardCoins,
      rewardXp,
      rewardGems,
      expiresAt: expiresAt ?? this.state?.orderBatchExpiresAt ?? Date.now() + ORDER_BATCH_DURATION_MS,
      isFactoryOrder,
      createdAt: Date.now(),
    };
  }

  private recordCollection(category: 'crop' | 'animal' | 'fish' | 'pet', id: string, increment = 1) {
    if (!this.state.collectedItems || typeof this.state.collectedItems !== 'object') {
      this.state.collectedItems = {};
    }
    const key = `${category}:${id}`;
    const prev = this.state.collectedItems[key] ?? 0;
    this.state.collectedItems[key] = prev + increment;
  }

  private ensureCollectionDiscovered(category: 'crop' | 'animal' | 'fish' | 'pet', id: string) {
    if (!this.state.collectedItems || typeof this.state.collectedItems !== 'object') {
      this.state.collectedItems = {};
    }
    const key = `${category}:${id}`;
    if (this.state.collectedItems[key] === undefined) {
      this.state.collectedItems[key] = 0; // discovered/owned, 0 harvests so far
    }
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
    if (this.state.guardDog?.breedId) {
      this.ensureCollectionDiscovered('pet', this.state.guardDog.breedId);
    }
  }

  public getCollectionStats(): { collected: number; total: number; percent: number } {
    const map = this.state.collectedItems ?? {};
    let collected = 0;
    CROPS_CONFIG.forEach(c => { if (map[`crop:${c.id}`] !== undefined) collected += 1; });
    ANIMALS_CONFIG.forEach(a => { if (map[`animal:${a.id}`] !== undefined) collected += 1; });
    FISH_CONFIG.forEach(f => { if (map[`fish:${f.id}`] !== undefined) collected += 1; });
    DOG_BREEDS.forEach(d => { if (map[`pet:${d.id}`] !== undefined) collected += 1; });
    const total = CROPS_CONFIG.length + ANIMALS_CONFIG.length + FISH_CONFIG.length + DOG_BREEDS.length;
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
      fishingStats: { totalCaught: 0, treasuresFound: 0, rareCaught: 0 },
      guardDog: {
        breedId: 'yellow_dog',
        name: 'Shiba Vàng',
        foodLevel: 85,
        isGuarding: true,
        lastFedAt: Date.now(),
        guardUntil: Date.now() + 3600 * 1000,
        friendliness: 40,
        ownedAccessoryIds: [],
        equippedAccessoryIds: [],
      },
      ownedPets: ['yellow_dog'],
      petProgress: { yellow_dog: createDefaultPetProgress() },
      petTapDate: null,
      petTapCount: 0,
      activePetId: 'yellow_dog',
      petItems: createDefaultPetItemsState(),
      petHappiness: 82,
      processingJob: null,
      factoryLevel: 1,
      factoryQueue: [],
      friendFarms: createInitialFriendFarms(),
      inventory: DEFAULT_INVENTORY.map(i => ({ ...i })),
      feedInventory: { ...DEFAULT_FEED_INVENTORY },
      friends: DEFAULT_FRIENDS.map(f => ({ ...f })),
      marketListings: DEFAULT_MARKET.map(m => ({ ...m })),
      missions: INITIAL_MISSIONS.map(m => ({ ...m })),
      achievements: INITIAL_ACHIEVEMENTS.map(a => ({ ...a })),
      lastCheckInDate: null,
      checkInStreak: 0,
      dailyOrders: this.buildOrderBatch(1, Date.now(), Date.now() + ORDER_BATCH_DURATION_MS),
      orderBatchExpiresAt: Date.now() + ORDER_BATCH_DURATION_MS,
      lastOrderRefreshDate: null,
      lastSpinDate: null,
      collectedItems: { 'animal:chicken': 0, 'animal:duck': 0, 'pet:yellow_dog': 0 },
      claimedCollectionMilestones: [],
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
      lastSaved: Date.now(),
    };
  }

  // --- Daily Check-in (7-Day Streak) ---

  public canCheckInToday(): boolean {
    return this.state.lastCheckInDate !== getTodayDateStr();
  }

  public claimDailyCheckIn(): DailyRewardConfig | null {
    const today = getTodayDateStr();
    if (this.state.lastCheckInDate === today) {
      return null;
    }

    const yesterday = getYesterdayDateStr();
    const isConsecutive = this.state.lastCheckInDate === yesterday;
    const prevStreak = this.state.checkInStreak ?? 0;
    const nextStreak = isConsecutive ? (prevStreak >= 7 ? 1 : prevStreak + 1) : 1;

    const reward = DAILY_CHECKIN_REWARDS.find(r => r.day === nextStreak) ?? DAILY_CHECKIN_REWARDS[0];
    this.state.profile.coins += reward.coins;
    this.state.profile.gems += reward.gems;
    this.state.lastCheckInDate = today;
    this.state.checkInStreak = nextStreak;
    this.updateAchievementProgress('a1', this.state.profile.coins);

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
    batchRefreshed?: boolean;
    hasPremiumBonus?: boolean;
    reason?: string;
  } {
    const orders = this.state.dailyOrders ?? [];
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return { ok: false, rewardCoins: 0, rewardXp: 0, rewardGems: 0, reason: 'Đơn hàng không tồn tại!' };
    const order = orders[idx];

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

    // Reward Coins + XP + Gems bonus (+20% Gold & +20% XP when Thượng Hạng product included)
    const eventBuffs = this.getActiveEventBuffs();
    const qualityMult = hasPremiumBonus ? 1.2 : 1;
    const rewardCoins = Math.round(order.rewardCoins * qualityMult);
    const rewardXp = Math.round(order.rewardXp * qualityMult * eventBuffs.orderXpMult);
    const rewardGems = order.rewardGems ?? 0;
    this.state.profile.coins += rewardCoins;
    if (rewardGems > 0) {
      this.state.profile.gems += rewardGems;
    }
    this.addXp(rewardXp);
    this.state.eventPoints = (this.state.eventPoints ?? 0) + 10;
    this.updateMissionProgress('sell', totalSoldUnits);
    this.updateAchievementProgress('a1', this.state.profile.coins);

    // Remove completed order; if the whole batch is cleared, issue a fresh timed batch
    const remainingOrders = orders.filter((_, i) => i !== idx);
    let batchRefreshed = false;
    const now = Date.now();
    if (remainingOrders.length === 0 || (this.state.orderBatchExpiresAt && now >= this.state.orderBatchExpiresAt)) {
      const nextExpiresAt = now + ORDER_BATCH_DURATION_MS;
      this.state.orderBatchExpiresAt = nextExpiresAt;
      this.state.dailyOrders = this.buildOrderBatch(this.state.profile.level, now, nextExpiresAt);
      batchRefreshed = true;
    } else {
      this.state.dailyOrders = remainingOrders;
    }

    this.save(true);
    return {
      ok: true,
      customerName: order.customerName,
      rewardCoins,
      rewardXp,
      rewardGems,
      batchRefreshed,
      hasPremiumBonus,
    };
  }

  public canRefreshOrdersToday(): boolean {
    return this.state.lastOrderRefreshDate !== getTodayDateStr();
  }

  public refreshDailyOrdersFree(): boolean {
    const today = getTodayDateStr();
    if (this.state.lastOrderRefreshDate === today) return false;
    const now = Date.now();
    const nextExpiresAt = now + ORDER_BATCH_DURATION_MS;
    this.state.orderBatchExpiresAt = nextExpiresAt;
    this.state.dailyOrders = this.buildOrderBatch(Math.max(1, this.state.profile.level), now, nextExpiresAt);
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
    const today = getTodayDateStr();
    if (this.state.lastSpinDate === today) {
      return {
        ok: false,
        prizeIndex: 0,
        prize: LUCKY_WHEEL_PRIZES[0],
        reason: 'Hôm nay bạn đã hết lượt quay miễn phí rồi!',
      };
    }

    const prizeIndex = Math.floor(Math.random() * LUCKY_WHEEL_PRIZES.length);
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
    this.state.lastSaved = now;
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

        const effectiveTime = getEffectiveGrowthTime(crop.growthTime, plot.soilTier);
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

    if (this.state.guardDog) {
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

      const effectiveTime = getEffectiveGrowthTime(crop.growthTime, plot.soilTier);
      const growthBoostPct = this.getPetSkillBonus('crop_growth_speed_pct');
      const petSpeedMult = growthBoostPct > 0 ? 1 / Math.max(0.5, 1 - growthBoostPct / 100) : 1;
      const rainSpeedMult = this.state.activeMiniEvent?.type === 'lucky_rain' && now < this.state.activeMiniEvent.endsAt ? 1.3 : 1;
      // Growth rate slows to 20% while any care event is active
      const speed = (plot.careEvent || !plot.watered ? 0.2 : 1) * petSpeedMult * rainSpeedMult;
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

    if (
      this.state.orderBatchExpiresAt &&
      now >= this.state.orderBatchExpiresAt
    ) {
      const nextExpiresAt = now + ORDER_BATCH_DURATION_MS;
      this.state.orderBatchExpiresAt = nextExpiresAt;
      this.state.dailyOrders = this.buildOrderBatch(Math.max(1, this.state.profile.level), now, nextExpiresAt);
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

  public plantCrop(plotId: number, cropId: string): boolean {
    const plot = this.state.plots.find(p => p.id === plotId);
    const cropConfig = CROPS_CONFIG.find(c => c.id === cropId);
    const seedItem = this.state.inventory.find(i => i.type === 'seed' && i.itemId === cropId);

    if (!plot || !plot.isUnlocked || plot.cropId || !cropConfig || !seedItem || seedItem.quantity <= 0) {
      return false;
    }

    if (this.state.profile.level < cropConfig.requiredLevel) {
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
    this.updateAchievementProgress('a4', 1);

    this.save();
    return true;
  }

  public plantAllEmptyPlots(cropId: string): { plantedCount: number; cropName: string } {
    const cropConfig = CROPS_CONFIG.find(c => c.id === cropId);
    if (!cropConfig || this.state.profile.level < cropConfig.requiredLevel) {
      return { plantedCount: 0, cropName: cropConfig?.name ?? '' };
    }
    const seedItem = this.state.inventory.find(i => i.type === 'seed' && i.itemId === cropId);
    if (!seedItem || seedItem.quantity <= 0) {
      return { plantedCount: 0, cropName: cropConfig.name };
    }

    let plantedCount = 0;
    const now = Date.now();
    for (const plot of this.state.plots) {
      if (!plot.isUnlocked || plot.cropId) continue;
      if (seedItem.quantity <= 0) break;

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
      this.updateAchievementProgress('a4', plantedCount);
      this.save();
    }

    return { plantedCount, cropName: cropConfig.name };
  }

  public waterPlot(plotId: number): boolean {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || !plot.cropId || plot.growthStage === 3) return false;
    if (plot.watered && plot.careEvent !== 'dry') return false;

    plot.watered = true;
    if (plot.careEvent === 'dry') {
      plot.careEvent = null;
    }
    if (plot.growthStage < 2) {
      plot.growthStage = 2;
    }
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
    this.updateAchievementProgress('a7', 1);
    this.save();
    return { event, xp, label };
  }

  public harvestCrop(plotId: number): { cropName: string; count: number; xp: number; coins: number } | null {
    const plot = this.state.plots.find(p => p.id === plotId);
    if (!plot || !plot.cropId || plot.growthStage !== 3) return null;

    const cropConfig = CROPS_CONFIG.find(c => c.id === plot.cropId);
    if (!cropConfig) return null;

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

    // Reset plot (preserve soilTier!)
    plot.cropId = null;
    plot.plantedAt = null;
    plot.watered = false;
    plot.growthStage = 0;
    plot.careEvent = null;
    plot.growthElapsed = 0;

    // Update missions & achievements
    this.updateMissionProgress('harvest', count);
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

    const currentTier: SoilTier = plot.soilTier ?? 'normal';
    const nextTier: SoilTier | null = currentTier === 'normal' ? 'red' : currentTier === 'red' ? 'black' : null;
    if (!nextTier) return { ok: false, reason: 'Ô đất đã đạt cấp cao nhất!' };

    const cfg = SOIL_TIERS_CONFIG[nextTier];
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
        const effectiveTime = getEffectiveGrowthTime(crop.growthTime, nextTier);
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

    this.state.plots.forEach(plot => {
      if (!plot.isUnlocked || !plot.cropId || plot.growthStage !== 3) return;
      const cropConfig = CROPS_CONFIG.find(c => c.id === plot.cropId);
      if (!cropConfig) return;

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
      this.updateAchievementProgress('a2', count);
      this.recordCollection('crop', cropConfig.id, 1);
      this.updateAchievementProgress('a5', 1);

      plot.cropId = null;
      plot.plantedAt = null;
      plot.watered = false;
      plot.growthStage = 0;
      plot.careEvent = null;
      plot.growthElapsed = 0;

      plotsCount += 1;
      totalYield += count;
      totalXp += xpReward;
      totalCoins += cropConfig.sellPrice * count;
    });

    if (plotsCount > 0) {
      this.save();
    }
    return { plotsCount, totalYield, totalXp, totalCoins };
  }

  public careAllPlots(): { plotsCount: number; totalXp: number; plotIds: number[] } {
    let plotsCount = 0;
    let totalXp = 0;
    const plotIds: number[] = [];

    this.state.plots.forEach(plot => {
      if (!plot.isUnlocked || !plot.cropId || plot.growthStage >= 3) return;
      const event: CareEventType | null = plot.careEvent ?? (!plot.watered ? 'dry' : null);
      if (!event) return;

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
    });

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

    const feedId = getRequiredFeedForAnimal(config.id);
    if (!this.state.feedInventory) this.state.feedInventory = { ...DEFAULT_FEED_INVENTORY };
    const available = this.state.feedInventory[feedId] ?? 0;
    if (available <= 0) return false;

    this.state.feedInventory[feedId] = available - 1;
    animal.fed = true;
    animal.fedAt = Date.now();
    animal.readyAt = Date.now() + config.productionTime * 1000;
    animal.readyToCollect = false;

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
    this.save();
    return {
      ok: true,
      boostedCount: this.state.fishPond.length,
      xpGained,
      xpRemainingToday,
    };
  }

  public cleanPondAlgae(): { ok: boolean; cleaned: number; xpBonus: number } {
    if (this.state.profile.level < POND_UNLOCK_LEVEL) {
      return { ok: false, cleaned: 0, xpBonus: 0 };
    }
    const cleaned = Math.round(this.state.pondAlgae ?? 0);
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
    const nextHarvestCount = (animal.harvestCount ?? 0) + 1;
    const retired = nextHarvestCount >= maxHarvests;
    const animalName = animal.name;

    if (retired) {
      this.state.animals.splice(idx, 1);
      this.addFarmLog(
        'harvest',
        config.icon,
        `${animalName} đã hết hạn thu hoạch (${nextHarvestCount}/${maxHarvests}) và rời chuồng.`
      );
    } else {
      animal.harvestCount = nextHarvestCount;
      animal.maxHarvests = maxHarvests;
      animal.fed = false;
      animal.readyToCollect = false;
      animal.readyAt = null;
    }

    this.recordCollection('animal', config.id, 1);
    this.updateMissionProgress('feed', 1);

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

  public buyAnimal(animalId: string): boolean {
    const config = ANIMALS_CONFIG.find(c => c.id === animalId);
    if (!config || this.state.profile.coins < config.buyPrice) return false;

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
    });

    this.ensureCollectionDiscovered('animal', animalId);
    this.updateAchievementProgress('a3', 1);
    this.save();
    return true;
  }

  public sellAnimal(animalInstanceId: string): {
    ok: boolean;
    name?: string;
    refund?: number;
    buyPrice?: number;
    loss?: number;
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
    const refund = calculateAnimalSellPrice(config.buyPrice, harvestCount, maxHarvests);
    const loss = Math.max(0, config.buyPrice - refund);
    const remainingHarvests = Math.max(0, maxHarvests - harvestCount);

    this.state.animals.splice(idx, 1);
    this.state.profile.coins += refund;
    this.updateAchievementProgress('a1', this.state.profile.coins);
    this.save();
    return {
      ok: true,
      name: animal.name,
      refund,
      buyPrice: config.buyPrice,
      loss,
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
    this.save();
    return true;
  }

  public getInventoryItemUnitPrice(item: InventoryItem): number {
    if (item.type === 'crop') {
      const crop = CROPS_CONFIG.find(c => c.id === item.itemId);
      if (crop) return crop.sellPrice;
    } else if (item.type === 'product') {
      const prod = ANIMALS_CONFIG.find(a => a.produceName === item.itemId || a.produceName === item.name);
      const fish = FISH_CONFIG.find(f => f.id === item.itemId || f.name === item.name);
      const recipe = PROCESSING_RECIPES.find(r => r.id === item.itemId || r.name === item.name);
      if (prod) return prod.produceSellPrice;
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
    this.save();
    return true;
  }

  private syncPondAchievement() {
    const pondAch = this.state.achievements.find(a => a.id === 'a6');
    if (pondAch && !pondAch.claimed) {
      pondAch.progress = pondAch.target;
    }
  }

  private addXp(amount: number) {
    this.state.profile.xp += amount;
    let xpNeeded = this.state.profile.level * 200;
    while (this.state.profile.xp >= xpNeeded) {
      this.state.profile.level += 1;
      this.state.profile.xp -= xpNeeded;
      this.state.profile.gems += 5; // Level up bonus gems!
      xpNeeded = this.state.profile.level * 200;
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
    if (this.state.profile.level < cfg.requiredLevel) return false;
    if (this.state.profile.coins < cfg.buyPrice) return false;

    const now = Date.now();
    this.state.profile.coins -= cfg.buyPrice;
    this.state.fishPond.push({
      id: `fish_${now}_${Math.floor(Math.random() * 1000)}`,
      fishId: cfg.id,
      name: `${cfg.name} #${this.state.fishPond.length + 1}`,
      releasedAt: now,
      readyAt: now + cfg.growTime * 1000,
      readyToCollect: false,
      fed: true,
      fedUntil: now + 5 * 60 * 1000, // Start fed for 5 minutes after release
    });
    this.ensureCollectionDiscovered('fish', cfg.id);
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

  public claimFishingCatch(baitType: 'normal' | 'premium', isCrit: boolean): FishingCatchResult {
    if (!this.state.fishingStats) {
      this.state.fishingStats = { totalCaught: 0, treasuresFound: 0, rareCaught: 0 };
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
    const rarePetPct = this.getPetSkillBonus('fishing_rare_pct') + eventBuffs.fishRareBoostPct;
    const fishXpMult = (1 + this.getPetSkillBonus('fishing_xp_pct') / 100) * eventBuffs.fishXpMult;
    const gemPetBonus = this.getPetSkillBonus('gem_drop_pct') / 100;
    const unownedDecors = POND_DECOR_CONFIG.filter(d => !this.state.pondDecor.ownedIds.includes(d.id));
    const decorChance = unownedDecors.length > 0 ? (baitType === 'premium' ? (isCrit ? 0.18 : 0.1) : (isCrit ? 0.08 : 0.03)) + rarePetPct / 500 : 0;
    const treasureChance = (baitType === 'premium' ? (isCrit ? 0.34 : 0.24) : (isCrit ? 0.24 : 0.15)) + rarePetPct / 200;

    this.state.fishingStats.totalCaught += 1;

    // 1) Lucky pond decor drop!
    if (roll < decorChance) {
      const decor = unownedDecors[Math.floor(Math.random() * unownedDecors.length)];
      this.state.pondDecor.ownedIds.push(decor.id);
      if (!this.state.pondDecor.activeIds.includes(decor.id)) {
        this.state.pondDecor.activeIds.push(decor.id);
      }
      this.state.fishingStats.treasuresFound += 1;
      const xp = isCrit ? 60 : 40;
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
    }

    // 2) Small Treasure Chest!
    if (roll < decorChance + treasureChance) {
      const coins = baitType === 'premium'
        ? Math.round((240 + Math.random() * 280) * (isCrit ? 1.35 : 1))
        : Math.round((90 + Math.random() * 130) * (isCrit ? 1.3 : 1));
      const gems = Math.random() < (baitType === 'premium' ? (isCrit ? 0.45 : 0.25) : 0.08) + gemPetBonus * 0.5 ? 1 : 0;
      const bonusFeedPool = [
        { id: 'fish_pellet', name: 'Cám cá viên', qty: baitType === 'premium' ? 3 : 2 },
        { id: 'poultry_feed', name: 'Thóc gia cầm', qty: 3 },
        { id: 'grass_carrot', name: 'Cỏ & Cà rốt', qty: 2 },
      ];
      const feedPick = bonusFeedPool[Math.floor(Math.random() * bonusFeedPool.length)];
      this.state.profile.coins += coins;
      if (gems > 0) this.state.profile.gems += gems;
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
    }

    // 3) Caught a Fish or Seafood! (progressively unlocked by playerLevel, weighted by rarity & bait)
    const lv = Math.max(1, this.state.profile.level);
    const unlockedFishPool = FISH_CONFIG.filter(f => f.requiredLevel <= lv);
    const fishPool = unlockedFishPool.length > 0 ? unlockedFishPool : FISH_CONFIG.slice(0, 3);

    const weightForFish = (cfg: typeof FISH_CONFIG[number]): number => {
      const rarity = cfg.rarity ?? 'common';
      const isSeafood = cfg.waterCategory === 'seafood';
      const rareBoost = 1 + rarePetPct / 25;
      if (baitType === 'premium') {
        if (rarity === 'special') return (isCrit ? 20 : 12) * rareBoost;
        if (rarity === 'rare') return (isSeafood ? (isCrit ? 24 : 20) : 18) * rareBoost;
        return 10;
      }
      if (rarity === 'special') return (isCrit ? 6 : 3) * rareBoost;
      if (rarity === 'rare') return (isCrit ? 15 : 11) * rareBoost;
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

    const cap = this.state.pondCapacity ?? 6;
    let placedInPond = false;
    if (this.state.fishPond.length < cap) {
      this.state.fishPond.push({
        id: `fish_${now}_${Math.floor(Math.random() * 1000)}`,
        fishId: chosen.id,
        name: `${chosen.name} #${this.state.fishPond.length + 1}`,
        releasedAt: now,
        readyAt: now + chosen.growTime * 1000,
        readyToCollect: false,
        fed: true,
        fedUntil: now + 8 * 60 * 1000,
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

    if (chosen.rarity === 'rare' || chosen.rarity === 'special') {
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
      rarity: chosen.rarity ?? 'common',
      placedInPond,
      xp,
      isCrit,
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
    const goldMult =
      (1 + this.getPetSkillBonus('sell_gold_pct') / 100) *
      (1 + eventBuffs.fishWeightBonusPct / 100);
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

    const eventBuffs = this.getActiveEventBuffs();
    const xp = Math.round(10 * eventBuffs.friendHelpXpMult);
    const coins = Math.round(15 * eventBuffs.friendHelpCoinMult);
    this.addXp(xp);
    this.state.profile.coins += coins;
    this.state.eventPoints = (this.state.eventPoints ?? 0) + 4;
    this.updateAchievementProgress('a1', this.state.profile.coins);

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

    this.addFarmLog('help', '💧', `${label} (${farm.name}, +${coins} 🪙).`);
    this.save();
    return { event, xp, coins, label };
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
    const pet = this.getActivePetConfig();
    const base = pet.skill.effects[stat] ?? 0;
    if (base <= 0) return 0;
    const progress = this.getPetProgress(pet.id);
    return Math.round(base * getPetSkillMultiplier(progress.petLevel));
  }

  public getEffectivePetBiteChance(): number {
    const pet = this.getActivePetConfig();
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
      this.state.ownedPets = ['yellow_dog'];
    }
    const alreadyOwned = this.state.ownedPets.includes(pet.id);
    if (!alreadyOwned) {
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
    this.state.guardDog = {
      ...this.state.guardDog,
      breedId: pet.id,
      name: pet.name,
      isGuarding: true,
      foodLevel: Math.max(this.state.guardDog.foodLevel ?? 80, alreadyOwned ? this.state.guardDog.foodLevel : 100),
      lastFedAt: alreadyOwned ? this.state.guardDog.lastFedAt : now,
      guardUntil: alreadyOwned ? this.state.guardDog.guardUntil : Math.max(now, this.state.guardDog.guardUntil ?? now) + 3600 * 1000,
    };
    if (!alreadyOwned) {
      this.state.petHappiness = Math.min(100, (this.state.petHappiness ?? 80) + 15);
      this.addFarmLog('dog', pet.icon, `Đã đón bé ${pet.name} về Nhà Thú Cưng!`);
    }
    this.save();
    return { ok: true, adopted: !alreadyOwned, pet };
  }

  public buyPetFood(foodId: string, useAndBuy = true): { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; foodName?: string; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number } {
    const food = getPetFood(foodId);
    if (!food) return { ok: false, reason: 'Món ăn không tồn tại!' };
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
    const rewarded = used < PET_MINIGAME_DAILY_LIMIT;

    const baseRewards: Record<PetMiniGameId, { coins: number; xp: number; petXp: number; friendliness: number; happiness: number }> = {
      petting: { coins: 55, xp: 22, petXp: 20, friendliness: 10, happiness: 14 },
      bath: { coins: 85, xp: 32, petXp: 30, friendliness: 14, happiness: 22 },
      nail_trim: { coins: 75, xp: 28, petXp: 25, friendliness: 12, happiness: 16 },
    };

    const diffMult: Record<PetMiniGameDifficulty, number> = {
      easy: 1,
      medium: 1.45,
      hard: 2.0,
    };
    const rankMult: Record<PetMiniGameRank, number> = {
      S: 1.3,
      A: 1.0,
      B: 0.75,
    };

    const base = baseRewards[gameId];
    const mult = diffMult[difficulty] * rankMult[rank];
    const coins = Math.round(base.coins * mult);
    const xp = Math.round(base.xp * mult);
    const petXp = Math.round(base.petXp * mult);
    const friendliness = Math.round(base.friendliness * mult);
    const happiness = Math.round(base.happiness * rankMult[rank]);

    const pet = this.getActivePetConfig();
    let petExpRes = { petExpGain: 0, leveledUp: false, newLevel: this.getPetProgress(pet.id).petLevel, newStage: this.getPetProgress(pet.id).growthStage };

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
      this.save();
    }

    return {
      rewarded,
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
      const recipe = PROCESSING_RECIPES.find(r => r.id === job.recipeId);
      const totalSteps = recipe ? getRecipeSteps(recipe).length : 3;

      if (job.isWaitingStep && job.stepEndTime && now >= job.stepEndTime) {
        const nextIdx = (job.activeStepIndex ?? 0) + 1;
        job.isWaitingStep = false;
        job.stepEndTime = null;
        if (nextIdx >= totalSteps) {
          job.activeStepIndex = totalSteps;
          job.currentStep = 'pack_ready';
          job.readyToCollect = true;
        } else {
          job.activeStepIndex = nextIdx;
          job.currentStep = nextIdx >= totalSteps - 1 ? 'cook_game' : 'prep_game';
          job.readyToCollect = false;
        }
        changed = true;
      } else if (job.currentStep === 'prep_wait' && job.stepEndTime && now >= job.stepEndTime) {
        job.isWaitingStep = false;
        job.activeStepIndex = Math.min(totalSteps - 1, (job.activeStepIndex ?? 0) + 1);
        job.currentStep = job.activeStepIndex >= totalSteps - 1 ? 'cook_game' : 'prep_game';
        job.stepEndTime = null;
        job.readyToCollect = false;
        changed = true;
      } else if (job.currentStep === 'cook_wait' && job.stepEndTime && now >= job.stepEndTime) {
        job.isWaitingStep = false;
        job.activeStepIndex = totalSteps;
        job.currentStep = 'pack_ready';
        job.stepEndTime = null;
        job.readyToCollect = true;
        changed = true;
      } else if (!job.currentStep && !job.readyToCollect && now >= job.readyAt) {
        job.isWaitingStep = false;
        job.activeStepIndex = totalSteps;
        job.currentStep = 'pack_ready';
        job.stepEndTime = null;
        job.readyToCollect = true;
        changed = true;
      }
    });
    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    return changed;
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
    const petMillSpeedPct = Math.min(30, this.getPetSkillBonus('mill_speed_pct'));
    const eventMillSpeedPct = this.getActiveEventBuffs().millSpeedBonusPct;
    const totalSpeedPct = Math.min(60, factoryCfg.speedBonusPct + petMillSpeedPct + eventMillSpeedPct);
    const steps = getRecipeSteps(recipe, totalSpeedPct);
    const totalWaitSec = steps.reduce((sum, s) => sum + s.waitSeconds, 0);
    const { prepDurationSec, cookDurationSec } = getRecipeStageDurations(recipe, totalSpeedPct);

    const usedSlots = new Set(this.state.factoryQueue.map(j => j.slotIndex ?? 0));
    let slotIndex = 0;
    while (usedSlots.has(slotIndex)) slotIndex++;

    const job: ActiveProcessingJob = {
      id: `job_${now}_${Math.floor(Math.random() * 1000)}`,
      recipeId: recipe.id,
      slotIndex,
      startedAt: now,
      readyAt: now + totalWaitSec * 1000,
      readyToCollect: false,
      currentStep: 'prep_game',
      stepEndTime: null,
      prepDurationSec: steps[0]?.waitSeconds ?? prepDurationSec,
      cookDurationSec: steps[steps.length - 1]?.waitSeconds ?? cookDurationSec,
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
    if (!job || job.isWaitingStep || job.readyToCollect) {
      return { ok: false, waitSec: 0, bonusXp: 0, isFinalStep: false, isPremiumQuality: false };
    }
    const recipe = PROCESSING_RECIPES.find(r => r.id === job.recipeId);
    if (!recipe) {
      return { ok: false, waitSec: 0, bonusXp: 0, isFinalStep: false, isPremiumQuality: false };
    }

    const factoryCfg = getFactoryLevelConfig(this.state.factoryLevel ?? 1);
    const petMillSpeedPct = Math.min(30, this.getPetSkillBonus('mill_speed_pct'));
    const eventMillSpeedPct = this.getActiveEventBuffs().millSpeedBonusPct;
    const totalSpeedPct = Math.min(60, factoryCfg.speedBonusPct + petMillSpeedPct + eventMillSpeedPct);
    const steps = getRecipeSteps(recipe, totalSpeedPct);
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

    const now = Date.now();
    const waitSec = stepCfg.waitSeconds;
    const isFinalStep = curIdx >= steps.length - 1;
    const perfectCount = nextScores.filter(s => s === 3).length;
    const isPremiumQuality = isFinalStep ? perfectCount >= Math.ceil(steps.length / 2) : false;

    job.isWaitingStep = true;
    job.stepEndTime = now + waitSec * 1000;
    if (isFinalStep) {
      job.isPremiumQuality = isPremiumQuality;
      job.cookPerfect = isPremiumQuality;
      job.currentStep = 'cook_wait';
      job.readyAt = job.stepEndTime;
    } else {
      const remainingFutureWait = steps.slice(curIdx + 1).reduce((s, x) => s + x.waitSeconds, 0);
      job.currentStep = 'prep_wait';
      job.prepDurationSec = waitSec;
      job.readyAt = now + (waitSec + remainingFutureWait) * 1000;
    }

    this.state.processingJob = this.state.factoryQueue[0] ?? null;
    this.save(true);
    return {
      ok: true,
      waitSec,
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
    const ready =
      job.readyToCollect ||
      job.currentStep === 'pack_ready' ||
      (job.isWaitingStep && job.stepEndTime && Date.now() >= job.stepEndTime && job.currentStep === 'cook_wait') ||
      (job.currentStep === 'cook_wait' && job.stepEndTime && Date.now() >= job.stepEndTime);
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

    if (sellImmediately) {
      const goldMult = 1 + this.getPetSkillBonus('sell_gold_pct') / 100;
      const saleCoins = Math.round(recipe.sellPrice * count * goldMult * qualityMult);
      this.state.profile.coins += saleCoins;
      this.updateMissionProgress('sell', count);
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

  public collectProcessingJob(sellImmediately: boolean): { name: string; icon: string; xp: number; coins: number; sold: boolean } | null {
    const ready = (this.state.factoryQueue ?? []).find(
      j => j.readyToCollect || j.currentStep === 'pack_ready'
    );
    if (!ready) return null;
    return this.collectProcessingJobById(ready.id, sellImmediately);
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
    const weeklyIds = new Set(weekly.map(e => e.id));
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
    if (weeklyIds.has('harvest_king')) {
      labels.push(`Vua Thu Hoạch: ${getWeeklyHarvestTheme(now, offset).icon} +25% XP`);
    }
    if (weeklyIds.has('harbor_angler')) {
      fishRareBoostPct += 35;
      fishWeightBonusPct += 25;
      labels.push('Cần Thủ: +35% cá hiếm & +25% giá trị cá');
    }
    if (weeklyIds.has('night_market')) {
      sellGoldMult = Math.max(sellGoldMult, 1.5);
      friendHelpXpMult = Math.max(friendHelpXpMult, 1.5);
      friendHelpCoinMult = Math.max(friendHelpCoinMult, 1.5);
      labels.push('Chợ Phiên: x1.5 Vàng bán & giúp bạn');
    }
    if (weeklyIds.has('mill_festival')) {
      millSpeedBonusPct += 30;
      orderXpMult = Math.max(orderXpMult, 1.25);
      labels.push('Nhà Máy: -30% thời gian · +25% XP đơn hàng');
    }
    if (weeklyIds.has('coop_fair')) {
      labels.push('Hội Chợ HTX: Mở đơn hàng nhóm 3–5 người');
    }
    if (weeklyIds.has('home_showcase')) {
      labels.push('Khoe Nhà/Vườn: Bình chọn nhận Vàng & XP');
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
      return { ok: false, reason: 'Mã nhóm chưa hợp lệ (VD: HTX-SEN1)!' };
    }
    const myId = this.getCurrentUserId();
    const leaderboardMatch = getSampleTeamLeaderboard(null).find(t => t.teamId === cleanCode);
    const resolvedName = customName?.trim() || leaderboardMatch?.teamName || `Tổ Đội ${cleanCode.replace(/^HTX-/, '')}`;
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
      this.state.nextMiniEventAt = now + (180 + Math.floor(Math.random() * 120)) * 1000;
      changed = true;
    } else if (!this.state.activeMiniEvent && this.state.nextMiniEventAt && now >= this.state.nextMiniEventAt) {
      this.triggerMiniEvent();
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
