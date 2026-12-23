export type Rarity = 'common' | 'rare' | 'special';

export interface CropConfig {
  id: string;
  name: string;
  icon: string;
  imgUrl?: string;
  imageUrl?: string;
  rarity?: Rarity;
  seedPrice: number;
  sellPrice: number;
  growthTime: number; // in seconds
  xpReward: number;
  requiredLevel: number;
  requiredSoilLevel?: number; // 1..5 matching SoilTier level
  description: string;
}

export interface AnimalConfig {
  id: string;
  name: string;
  icon: string;
  imageUrl?: string;
  rarity?: Rarity;
  buyPrice: number;
  produceName: string;
  produceIcon: string;
  produceSellPrice: number;
  productionTime: number; // in seconds
  xpReward: number;
  requiredLevel: number;
  maxHarvests?: number;
  adultFeedsRequired?: number;
  meatName?: string;
  meatIcon?: string;
  meatQty?: number;
  meatSellPrice?: number;
  marketXpReward?: number;
  description: string;
}

export type CareEventType = 'dry' | 'weeds' | 'pests';
export type SoilTier = 'normal' | 'red' | 'black' | 'jade' | 'celestial';

export interface SoilPlot {
  id: number;
  isUnlocked: boolean;
  unlockCost: number;
  requiredLevel?: number;
  cropId: string | null;
  plantedAt: number | null; // timestamp ms
  watered: boolean;
  growthStage: number; // 0: empty, 1: seed, 2: growing, 3: mature
  careEvent?: CareEventType | null;
  growthElapsed?: number; // accumulated growth time in seconds
  stolenByMe?: boolean; // used when visiting friends' farms
  soilTier?: SoilTier;
  tilled?: boolean; // true once hoed and ready for planting; resets to false on unlock/harvest
}

export type AnimalVariantRarity = 'common' | 'uncommon' | 'rare' | 'mythic';

export interface FarmAnimal {
  id: string;
  animalId: string;
  name: string;
  fed: boolean;
  fedAt: number | null;
  readyToCollect: boolean;
  readyAt: number | null;
  harvestCount?: number;
  maxHarvests?: number;
  growthFeedCount?: number;
  growthStage?: 'baby' | 'adult';
  pettedAt?: number | null;
  variantId?: string;
  variantName?: string;
  variantRarity?: AnimalVariantRarity;
  bredFromFriend?: string | null;
}

export interface BreedingJob {
  id: string;
  zoneId: BarnZoneId;
  parentAId: string;
  parentAName: string;
  parentBId: string;
  parentBName: string;
  friendUid?: string | null;
  friendName?: string | null;
  offspringAnimalId: string;
  variantId: string;
  variantName: string;
  variantRarity: AnimalVariantRarity;
  startedAt: number;
  finishAt: number;
}

export interface BarnMess {
  id: string;
  zoneId: BarnZoneId;
  kind: 'mud' | 'bug';
  x: number;
  y: number;
  createdAt: number;
}

export interface InventoryItem {
  id: string;
  type: 'seed' | 'crop' | 'product' | 'decoration' | 'tool' | 'pet_item';
  itemId: string;
  name: string;
  icon: string;
  quantity: number;
  quality?: 'normal' | 'premium';
}

export interface Friend {
  uid: string;
  userId?: string;
  name: string;
  level: number;
  avatar: string;
  avatarConfig?: AvatarConfig;
  lastActive: string;
  isOnline: boolean;
  helpedToday: boolean;
}

export interface FriendRequest {
  id: string;
  fromUid: string;
  fromName: string;
  avatar: string;
  createdAt: number;
}

export type MailItemType = 'message' | 'friend_request' | 'friend_accepted' | 'quest_invite' | 'system';
export type MailItemStatus = 'unread' | 'read' | 'accepted' | 'declined';

export interface MailItemPayload {
  kind?: 'order_help' | 'mission_coop' | 'market_trade' | 'gift' | 'team_invite' | 'general';
  orderId?: string;
  missionId?: string;
  listingId?: string;
  teamId?: string;
  teamName?: string;
  rewardHint?: string;
  targetTab?: ActiveTab | 'orders' | 'events';
  coinsGift?: number;
  itemName?: string;
  itemIcon?: string;
  quantity?: number;
}

export interface MailItem {
  id: string;
  fromId: string;
  fromName: string;
  fromLevel: number;
  fromAvatar?: string;
  fromAvatarConfig?: AvatarConfig;
  toId: string;
  type: MailItemType;
  title: string;
  content: string;
  payload?: MailItemPayload;
  status: MailItemStatus;
  createdAt: number;
}

export interface FarmLogEntry {
  id: string;
  category: 'harvest' | 'help' | 'dog' | 'friend' | 'mail' | 'market' | 'event' | 'system';
  icon: string;
  text: string;
  createdAt: number;
}

export interface MarketListing {
  id: string;
  sellerUid: string;
  sellerName: string;
  itemId: string;
  itemType: 'crop' | 'product' | 'seed';
  itemName: string;
  itemIcon: string;
  quantity: number;
  pricePerUnit: number;
  createdAt: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: 'harvest' | 'plant' | 'feed' | 'sell' | 'visit';
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  completed: boolean;
  claimed: boolean;
}

export type DailyQuestCategory =
  | 'farming'
  | 'animals_pets'
  | 'pond'
  | 'factory'
  | 'economy'
  | 'social';

export type DailyQuestDifficulty = 'easy' | 'medium' | 'hard';

export type DailyQuestAction =
  | 'plant_crop'
  | 'harvest_crop'
  | 'water_plot'
  | 'harvest_rare'
  | 'feed_animal'
  | 'collect_animal'
  | 'market_animal'
  | 'pet_interact'
  | 'pet_play'
  | 'pet_feed'
  | 'release_fish'
  | 'collect_fish'
  | 'feed_pond'
  | 'craft_recipe'
  | 'craft_3star'
  | 'deliver_order'
  | 'deliver_vip'
  | 'earn_gold'
  | 'visit_friend'
  | 'help_friend'
  | 'send_mail';

export interface DailyQuest {
  id: string;
  dateStr: string;
  category: DailyQuestCategory;
  difficulty: DailyQuestDifficulty;
  action: DailyQuestAction;
  targetItemId?: string;
  targetItemName?: string;
  icon: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  rewardGems: number;
  completed: boolean;
  claimed: boolean;
}

export interface DailyQuestsState {
  dateStr: string;
  quests: DailyQuest[];
  bonusClaimed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  progress: number;
  rewardGems: number;
  claimed: boolean;
  category?: 'general' | 'exclusive';
  exclusiveLabel?: string;
  exclusiveBadgeType?: 'achievement' | 'event';
  rewardSummary?: string;
  rewardPetId?: string;
  rewardFishId?: string;
  rewardItemKey?: 'goldenWateringCan' | 'goldenOven' | 'neighborTitle' | 'chefBadge' | 'goldenKoi';
}

export interface ExclusiveRewardsState {
  goldenWateringCan?: boolean; // +15% crop growth speed
  goldenOven?: boolean;        // -15% factory wait time
  neighborTitle?: boolean;     // Special title & name frame
  chefBadge?: boolean;         // Chef badge
  goldenKoi?: boolean;         // Unlocked golden_koi fish
  autoPestDate?: string | null; // Tracks 1/day auto pest-catch passive
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  coins: number;
  gems: number;
  energy?: number;
  maxEnergy?: number;
  lastEnergyTickAt?: number;
  lastEnergyRegenAt?: number;
  snackEnergyUsedToday?: number;
  snackEnergyDateStr?: string;
  isAdmin: boolean;
  createdAt: number;
}

export type FishWaterCategory = 'freshwater' | 'seafood';

export interface FishConfig {
  id: string;
  name: string;
  icon: string;
  imageUrl?: string;
  rarity?: Rarity;
  waterCategory?: FishWaterCategory;
  bodyColor: string;
  finColor: string;
  buyPrice: number;
  sellPrice: number;
  growTime: number; // in seconds
  xpReward: number;
  gemReward?: number;
  gemDropChance?: number; // 0..1 chance to drop gemReward on harvest
  requiredLevel: number;
  description: string;
  exclusiveBadge?: 'achievement' | 'event';
  exclusiveHint?: string;
}

export type PondThemeId = 'classic' | 'coral' | 'night_aquarium' | 'sunken_castle';

export type FishVariantRarity = 'common' | 'uncommon' | 'rare' | 'mythic';

export interface PondFish {
  id: string;
  fishId: string;
  name: string;
  releasedAt: number;
  readyAt: number;
  readyToCollect: boolean;
  fed?: boolean;
  fedUntil?: number;
  weightKg?: number;
  variantId?: string;
  variantName?: string;
  variantRarity?: FishVariantRarity;
  bredFromFriend?: string;
  lastBubbleAt?: number;
}

export interface FishBreedJob {
  id: string;
  parentAId: string;
  parentAFishId: string;
  parentBId: string;
  parentBFishId: string;
  parentBName?: string;
  fromFriendUid?: string;
  fromFriendName?: string;
  startedAt: number;
  finishAt: number;
  resultFishId: string;
  resultVariantId: string;
  resultVariantName: string;
  resultRarity: FishVariantRarity;
}

export interface PondTreasureBubble {
  id: string;
  fishInstanceId: string;
  fishName: string;
  x: number; // % left on pond
  y: number; // % top on pond
  rewardKind: 'coins' | 'xp' | 'gem' | 'shard';
  amount: number;
  spawnedAt: number;
  stolenByMe?: boolean;
}

export interface PondIntruderState {
  kind: 'cat' | 'crab';
  name: string;
  icon: string;
  hp: number; // starts at 3 taps
  maxHp: number;
  x: number;
  y: number;
  spawnedAt: number;
}

export type PondDecorId =
  | 'floating_lanterns'
  | 'lotus_cluster'
  | 'waterfall_rockery'
  | 'lantern_bridge';

export interface PondDecorConfig {
  id: PondDecorId;
  name: string;
  icon: string;
  priceCoins: number;
  priceGems?: number;
  requiredLevel: number;
  description: string;
}

export interface PondDecorState {
  ownedIds: string[];
  activeIds: string[];
}

export interface FishingStats {
  totalCaught: number;
  treasuresFound: number;
  rareCaught: number;
  bestWeightKg?: number;
  fishWeightRecords?: Record<string, number>;
}

export type FishingShadowKind = 'common' | 'rare' | 'treasure';

export type FishingCatchResult =
  | {
      kind: 'fish';
      fishId: string;
      fishName: string;
      icon: string;
      rarity: Rarity;
      placedInPond: boolean;
      xp: number;
      isCrit: boolean;
      weightKg?: number;
      isNewRecord?: boolean;
      prevRecordKg?: number;
    }
  | {
      kind: 'treasure';
      coins: number;
      gems: number;
      feedName?: string;
      feedQty?: number;
      xp: number;
      isCrit: boolean;
    }
  | {
      kind: 'decor';
      decorId: PondDecorId;
      decorName: string;
      icon: string;
      xp: number;
      isCrit: boolean;
    };

export interface DogBreedConfig {
  id: string;
  name: string;
  icon: string;
  species?: 'dog' | 'cat' | 'wolf' | 'rabbit';
  furColor: string;
  bellyColor: string;
  earColor: string;
  collarColor: string;
  biteChance: number; // 0..1 chance to stop a thief
  upgradeCost: number;
  requiredLevel: number;
  description: string;
}

export interface PetItemConfig {
  id: string;
  name: string;
  icon: string;
  kind: 'food' | 'accessory';
  rarity: Rarity;
  buyPrice: number;
  guardHours?: number;
  xpBonus?: number;
  biteChanceBonus?: number;
  friendlinessBonus?: number;
  requiredLevel: number;
  description: string;
}

export interface GuardDogState {
  breedId: string;
  name: string;
  foodLevel: number; // 0..100
  isGuarding: boolean;
  lastFedAt: number;
  guardUntil?: number | null;
  friendliness?: number; // 0..100
  ownedAccessoryIds?: string[];
  equippedAccessoryIds?: string[];
}

export interface RecipeIngredient {
  itemType: 'crop' | 'product';
  itemId: string;
  name: string;
  icon: string;
  quantity: number;
}

export type ProcessingMachineCategory = 'bakery' | 'juice' | 'seafood' | 'craft';

export interface ProcessingMachineConfig {
  id: ProcessingMachineCategory;
  name: string;
  shortName: string;
  icon: string;
  description: string;
}

export interface ProgressionTierConfig {
  id: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  rangeLabel: string;
  minLevel: number;
  maxLevel: number;
  badgeColor: string;
  headerBg: string;
  icon: string;
}

export type RecipeMiniGameType =
  | 'stir'
  | 'place'
  | 'oven'
  | 'slice'
  | 'fill'
  | 'shake'
  | 'trace'
  | 'season'
  | 'flip'
  | 'sort'
  | 'rhythm';

export type RecipeCraftGroup = 'bakery' | 'drink' | 'seafood' | 'craft';

export type StepStarRating = 1 | 2 | 3;

export interface RecipeStepConfig {
  stepName: string;
  miniGameType: RecipeMiniGameType;
  waitSeconds: number;
  icon: string;
  hint: string;
}

export interface ProcessingRecipe {
  id: string;
  name: string;
  icon: string;
  machine?: ProcessingMachineCategory;
  craftGroup?: RecipeCraftGroup;
  steps?: RecipeStepConfig[];
  ingredients: RecipeIngredient[];
  processTime: number; // legacy base seconds
  craftTime?: number;  // balanced Hay Day queue duration in seconds (10m–5h)
  sellPrice: number;
  xpReward: number;
  requiredLevel: number;
  description: string;
}

export interface FeedMillRecipe {
  id: string;
  name: string;
  icon: string;
  outputTarget: 'feedInventory' | 'petFood';
  outputId: string;
  outputName: string;
  outputQty: number;
  ingredients: RecipeIngredient[];
  craftTime: number; // seconds
  xpReward: number;
  requiredLevel: number;
  benefitTag: string;
  description: string;
}

export type ProcessingJobStep =
  | 'prep_game'
  | 'prep_wait'
  | 'cook_game'
  | 'cook_wait'
  | 'pack_ready';

export interface FactoryLevelConfig {
  level: 1 | 2 | 3 | 4 | 5;
  slots: number;
  speedBonusPct: number;
  doubleChancePct: number;
  requiredLevel: number;
  costCoins: number;
  costGems: number;
  label: string;
}

export interface ActiveProcessingJob {
  id: string;
  recipeId: string;
  slotIndex?: number;
  startedAt: number;
  readyAt: number;
  finishAt?: number;
  durationMs?: number;
  status?: 'producing' | 'done';
  quality?: 'normal' | 'premium';
  readyToCollect: boolean;
  currentStep?: ProcessingJobStep;
  stepEndTime?: number | null;
  prepDurationSec?: number;
  cookDurationSec?: number;
  cookPerfect?: boolean;
  activeStepIndex?: number;
  stepScores?: StepStarRating[];
  isWaitingStep?: boolean;
  isPremiumQuality?: boolean;
}

export type HouseRoofStyle = 'classic_red' | 'mint_green' | 'cream_gold' | 'pastel_pink';
export type FenceStyle = 'rustic_wood' | 'classic_white' | 'green_bamboo';
export type PetRugStyle = 'plain_cream' | 'pastel_check' | 'green_grass';

export interface FarmDecorationsState {
  roofStyle: HouseRoofStyle;
  fenceStyle: FenceStyle;
  petRugStyle: PetRugStyle;
}

export type WeatherType = 'sunny' | 'rain' | 'fog';

export interface WeatherState {
  type: WeatherType;
  expiresAt: number;
}

export interface SurpriseVisitorState {
  kind: 'cat' | 'bird';
  greeting: string;
  expiresAt: number;
}

export interface FriendFarmSnapshot {
  uid: string;
  name: string;
  level: number;
  avatar: string;
  plots: SoilPlot[];
  animals: FarmAnimal[];
  fish: PondFish[];
  pondAlgae?: number;
  pondTheme?: PondThemeId;
  guardDog?: GuardDogState;
  guardDogChance?: number; // 0.3..0.4 default when friend's dog guards
  decorations?: FarmDecorationsState;
}

export type ActiveTab = 'farm' | 'shop' | 'inventory' | 'animals' | 'pond' | 'dog' | 'house' | 'mill' | 'friends' | 'market' | 'missions' | 'admin';

export type BarnZoneId = 'poultry' | 'rabbit' | 'pig' | 'livestock';

export type FeedTypeId =
  | 'poultry_feed'
  | 'grass_carrot'
  | 'pig_feed'
  | 'fish_pellet'
  | 'premium_bait'
  | 'pet_bone'
  | 'pet_chicken_leg'
  | 'pet_salmon_pate';

export interface FeedItemConfig {
  id: FeedTypeId;
  name: string;
  shortName: string;
  icon: string;
  rarity: Rarity;
  category: 'animal' | 'fish' | 'pet';
  targetLabel: string;
  priceCoins: number;
  packSize: number;
  priceGems: number;
  gemPackSize: number;
  guardHours?: number;
  xpBonus?: number;
  description: string;
}

export interface CollectionMilestoneConfig {
  percent: 25 | 50 | 75 | 100;
  rewardGems: number;
  label: string;
}

export interface OrderItemRequirement {
  itemType: 'crop' | 'product';
  itemId: string;
  name: string;
  icon: string;
  quantity: number;
  unitSellPrice: number;
  unitXp: number;
}

export interface DailyOrder {
  id: string;
  customerName: string;
  customerEmoji: string;
  customerRole?: string;
  customerDialogue?: string;
  isNpc?: boolean;
  items: OrderItemRequirement[];
  rewardCoins: number;
  rewardXp: number;
  rewardGems?: number;
  expiresAt?: number;
  isFactoryOrder?: boolean;
  isVip?: boolean;
  slotKind?: 'normal' | 'vip';
  rewardShards?: number;
  createdAt: number;
}

export interface LuckyWheelPrize {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  textColor: string;
  type: 'coins' | 'gems' | 'feed' | 'rare_seed';
  amount: number;
  weight: number;
  feedId?: FeedTypeId;
}

export type PetDecorSlot = 'bed' | 'plant' | 'furniture' | 'rug' | 'wall' | 'lighting' | 'window';

export interface PetDecorItemConfig {
  id: string;
  name: string;
  icon: string;
  slot: PetDecorSlot;
  slotLabel: string;
  rarity: Rarity;
  buyPrice: number;
  requiredLevel: number;
  friendlinessBonus?: number;
  description: string;
}

export interface PetRoomDecorState {
  ownedIds: string[];
  equippedBySlot: Partial<Record<PetDecorSlot, string>>;
}

export type PetMiniGameId = 'petting' | 'bath' | 'nail_trim';

export type PetGrowthStage = 'baby' | 'teen' | 'adult';

export interface PetProgressEntry {
  petLevel: number;
  petExp: number;
  growthStage: PetGrowthStage;
}

// --- Multi-Room Adorable Home System ---
export type HouseRoomId = 'living' | 'kitchen' | 'bedroom' | 'bathroom' | 'balcony';

export type WallPatternId = 'solid' | 'stripes' | 'plaid' | 'floral' | 'brick';

export type HouseFloorId =
  | 'light_oak'
  | 'walnut'
  | 'vintage_tile'
  | 'fluffy_carpet'
  | 'terracotta'
  | 'deck_wood';

export type HouseItemAnimation = 'spin' | 'clock' | 'glow' | 'breeze' | 'fish' | 'sway';

export interface HouseItemStyleOption {
  id: string;
  label: string;
  color: string;
  accent: string;
  priceMultiplier?: number;
}

export interface HouseFurnitureConfig {
  id: string;
  roomId: HouseRoomId;
  name: string;
  icon: string;
  category: string;
  /** SVG anchor zone (x, y) in 1000x580 room viewBox */
  x: number;
  y: number;
  scale?: number;
  layer?: 'wall' | 'back' | 'floor' | 'mid' | 'front' | 'ceiling';
  requiredLevel: number;
  basePrice: number;
  rarity: Rarity;
  friendlinessBonus?: number;
  animation?: HouseItemAnimation;
  /** Visual shape key used by HouseRoomScene SVG renderer */
  shape: string;
  styles: HouseItemStyleOption[];
  description: string;
}

export interface HouseRoomConfig {
  id: HouseRoomId;
  name: string;
  shortName: string;
  icon: string;
  requiredLevel: number;
  defaultWallColor: string;
  defaultWallPattern: WallPatternId;
  defaultFloorId: HouseFloorId;
  description: string;
}

export interface RoomDecorState {
  wallColor: string;
  wallPattern: WallPatternId;
  floorId: HouseFloorId;
  /** Maps furniture itemId -> active equipped styleId */
  placedItems: Record<string, string>;
}

export interface HouseDecorState {
  /** Maps furniture itemId -> owned styleIds[] */
  ownedItems: Record<string, string[]>;
  rooms: Record<HouseRoomId, RoomDecorState>;
}

export interface HouseItemLayoutEntry {
  id: string;
  x: number;
  y: number;
  scale: number;
  flipX: boolean;
  zLayer: number;
}

export type HouseLayoutState = Partial<
  Record<HouseRoomId, Record<string, HouseItemLayoutEntry>>
>;

// --- Pokémon-Style Layered Modular Farmer Avatar ---
export type AvatarSkinId = 'fair' | 'ivory' | 'peach' | 'warm' | 'tan' | 'bronze';
export type AvatarEyeId =
  | 'sparkle'
  | 'happy'
  | 'monolid'
  | 'cool'
  | 'gentle'
  | 'wink'
  | 'star'
  | 'sleepy';
export type AvatarEyeColorId =
  | 'dark_brown'
  | 'black'
  | 'amber'
  | 'hazel'
  | 'ocean'
  | 'emerald'
  | 'violet'
  | 'rose';
export type AvatarNoseId = 'dot' | 'soft' | 'button' | 'line' | 'tiny_v' | 'round';
export type AvatarMouthId =
  | 'smile'
  | 'soft_smile'
  | 'grin'
  | 'pout'
  | 'cat'
  | 'calm'
  | 'oh'
  | 'smirk';
export type AvatarHairStyleId =
  | 'short'
  | 'side_bangs'
  | 'curly'
  | 'layered'
  | 'long'
  | 'ponytail'
  | 'bun'
  | 'spiky'
  | 'bob'
  | 'twintails';
export type AvatarHairColorId =
  | 'black'
  | 'blue_black'
  | 'espresso'
  | 'chestnut'
  | 'auburn'
  | 'honey'
  | 'caramel'
  | 'ash_grey'
  | 'sakura'
  | 'lavender'
  | 'sky'
  | 'mint';
export type AvatarOutfitId =
  | 'tee_overalls'
  | 'striped_tee'
  | 'plaid_shirt'
  | 'hoodie_farm'
  | 'dress_apron';
export type AvatarHatId = 'none' | 'straw' | 'cap' | 'sunhat';
export type AvatarScarfId = 'none' | 'red' | 'gold' | 'mint';
export type AvatarBagId = 'none' | 'satchel' | 'basket';

export type FarmerActionPose = 'idle' | 'walk' | 'plant' | 'water' | 'harvest' | 'care' | 'wave';

export interface AvatarConfig {
  skin: AvatarSkinId;
  eyes: AvatarEyeId;
  eyeColor?: AvatarEyeColorId;
  nose?: AvatarNoseId;
  mouth: AvatarMouthId;
  blush?: boolean;
  freckles?: boolean;
  hairStyle: AvatarHairStyleId;
  hairColor: AvatarHairColorId;
  outfit: AvatarOutfitId;
  shirtColor: string;
  hat: AvatarHatId;
  scarf: AvatarScarfId;
  bag: AvatarBagId;
}

// --- Fashion Shop & Wardrobe System (8 categories x 30 items = 240 items) ---
export type FashionCategory =
  | 'hat'
  | 'tshirt'
  | 'shirt'
  | 'jacket'
  | 'pants'
  | 'socks'
  | 'shoes'
  | 'accessory';

export type FashionRarity = 'common' | 'rare' | 'special';

export type FashionPattern =
  | 'solid'
  | 'stripe'
  | 'plaid'
  | 'dots'
  | 'floral'
  | 'tie_dye'
  | 'raglan'
  | 'sport'
  | 'cow'
  | 'strawberry'
  | 'watermelon'
  | 'cat'
  | 'chicken'
  | 'carrot'
  | 'leaf'
  | 'heart'
  | 'star'
  | 'fishnet'
  | 'knit'
  | 'denim'
  | 'hawaii'
  | 'check';

export interface FashionItemConfig {
  id: string;
  name: string;
  category: FashionCategory;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern: FashionPattern;
  rarity: FashionRarity;
  priceCoins: number;
  priceGems?: number;
  requiredLevel: number;
  isStarter?: boolean;
  description: string;
}

export type EquippedOutfitState = Record<FashionCategory, string | null>;

// --- Weekend Festival, Seeded Weekly Community Events & Random Mini-Events ---
export type WeeklyEventId =
  | 'harvest_king'
  | 'harbor_angler'
  | 'coop_fair'
  | 'night_market'
  | 'home_showcase'
  | 'mill_festival';

export interface WeeklyEventConfig {
  id: WeeklyEventId;
  title: string;
  shortTitle: string;
  icon: string;
  accentGradient: string;
  badgeText: string;
  summary: string;
  buffs: string[];
  hasCoopOrder?: boolean;
  hasVoting?: boolean;
}

export interface TeamMemberEntry {
  uid: string;
  name: string;
  avatar: string;
  level: number;
  contribution: number;
  isSelf?: boolean;
}

export interface WeekendOrderGoal {
  itemType: 'crop' | 'product';
  itemId: string;
  itemName: string;
  itemIcon: string;
  targetQty: number;
  currentQty: number;
  rewardCoinsPerUnit: number;
  rewardXpPerUnit: number;
}

export interface WeekendTeamLeaderboardEntry {
  teamId: string;
  teamName: string;
  score: number;
  memberCount: number;
  badge: string;
  isSelfTeam?: boolean;
}

export interface ShowcaseEntry {
  id: string;
  ownerName: string;
  ownerClass: string;
  title: string;
  roomType: 'house' | 'garden';
  icon: string;
  votes: number;
  themeDesc: string;
}

export type MiniEventType =
  | 'lucky_rain'
  | 'mystery_merchant'
  | 'butterfly_rainbow'
  | 'gift_box'
  | 'sacred_fish';

export interface ActiveMiniEvent {
  id: string;
  type: MiniEventType;
  title: string;
  icon: string;
  description: string;
  buffText: string;
  startedAt: number;
  endsAt: number;
  merchantCropId?: string;
  merchantCropName?: string;
  merchantCropIcon?: string;
  merchantMult?: number;
  giftX?: number;
  giftY?: number;
  giftClaimed?: boolean;
}

export interface EventHistoryEntry {
  id: string;
  weekKey: string;
  eventTitle: string;
  icon: string;
  points: number;
  completedAt: number;
}

export interface ActiveEventBuffs {
  isWeekend: boolean;
  friendHelpXpMult: number;
  friendHelpCoinMult: number;
  sellGoldMult: number;
  harvestXpMult: number;
  animalXpMult: number;
  fishXpMult: number;
  fishRareBoostPct: number;
  fishWeightBonusPct: number;
  millSpeedBonusPct: number;
  orderXpMult: number;
  cropGrowthBonusPct: number;
  labels: string[];
}

// --- Restaurant City-Inspired Cozy Restaurant System ---
export type RestaurantStaffRole = 'chef' | 'waiter' | 'cleaner';

export interface RestaurantStaffState {
  id: string;
  name: string;
  role: RestaurantStaffRole;
  energy: number; // 0..100
  isSleeping?: boolean;
  color: string;
  hatColor: string;
  accentColor: string;
}

export interface RestaurantDishProgress {
  level: number; // 1..10
  xp: number;
  soldCount: number;
  dishLevel?: number;
  dishXp?: number;
}

export interface RestaurantOfflineReport {
  awaySeconds: number;
  dishesServed: number;
  coinsEarned: number;
  xpEarned: number;
  popularityDelta: number;
  stoppedByEnergy: boolean;
  energyRemainingByStaff: Array<{ name: string; role: RestaurantStaffRole; energy: number }>;
  generatedAt: number;
}

export type RestaurantFurnitureCategory = 'stove' | 'counter' | 'table' | 'wc' | 'music' | 'plant';

export type RestaurantFurnitureRotation = 0 | 1 | 2 | 3;

export type RestaurantGridSize = 6 | 8 | 10 | 12;

export interface RestaurantFurnitureItem {
  id: string;
  itemId: string;
  x: number; // 0..gridSize-1
  y: number; // 0..gridSize-1
  rotation: RestaurantFurnitureRotation; // 0=0°, 1=90°, 2=180°, 3=270°
}

export interface RestaurantState {
  staff: RestaurantStaffState[];
  activeDishIds: string[]; // 1..3 dishes open simultaneously
  dishProgress: Record<string, RestaurantDishProgress>;
  dishLevels?: Record<string, number>;
  dishXp?: Record<string, number>;
  popularity: number; // 0.0..50.0
  pendingCoins: number;
  pendingXp: number;
  servedCount: number;
  tipsEarnedTotal: number;
  lastRestaurantTickAt: number; // timestamp ms persisted in state & Google Sheets
  lastOfflineReport?: RestaurantOfflineReport | null;
  gridSize?: RestaurantGridSize; // 6 (Lv.1+), 8 (Lv.5+), 10 (Lv.12+), 12 (Lv.20+)
  furnitureLayout?: RestaurantFurnitureItem[];
  furnitureInventory?: Record<string, number>;
}

