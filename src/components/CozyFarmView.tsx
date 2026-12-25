import React, { useState, useEffect } from 'react';
import { RestaurantProp } from './RestaurantProp';
import { RestaurantModal } from './RestaurantModal';
import { MAP_LAYOUT_CONFIG } from '../data/openWorldConfig';
import { SoilPlot, InventoryItem, FarmAnimal, PondFish, FriendFarmSnapshot, CareEventType, GuardDogState, ActiveProcessingJob, SoilTier, AvatarConfig, EquippedOutfitState, FarmerActionPose, ActiveMiniEvent, FarmDecorationsState, FenceStyle, HouseRoofStyle, WeatherState, SurpriseVisitorState } from '../types/game';
import { CROPS_CONFIG, SOIL_TIERS_CONFIG, getEffectiveGrowthTime, normalizeSoilTier, getSoilTierLevel, getNextSoilTier, getSoilTierByLevel, CARE_ALL_COOLDOWN_SEC, getPondThemeConfig, FISH_BREED_FEE_COINS, FISH_BREED_DURATION_MIN } from '../data/gameConfig';
import { getCropSprite, getSoilSprite } from '../utils/sprites';
import { DEFAULT_AVATAR_CONFIG } from '../data/avatarConfig';
import { DEFAULT_FARM_DECORATIONS, HOUSE_ROOF_OPTIONS, FENCE_STYLE_OPTIONS, PET_RUG_OPTIONS, getRoofPalette, getFencePalette } from '../data/decorationsConfig';
import { soundService } from '../services/sound';
import { ambientMusic } from '../services/ambientMusic';
import { useSharedClock } from '../services/uiClock';
import { LivestockPen } from './LivestockPen';
import { FriendBarnModal } from './FriendBarnModal';
import { FishPond } from './FishPond';
import { GuardDogHouse } from './GuardDogHouse';
import { PetSpriteArt } from './PetSpriteArt';
import { PetCustomLayers } from './PetShopModal';
import { getPetSpecies } from '../data/petsConfig';
import { PetShopState, getOrCreatePetCustomization } from '../data/petShopConfig';
import { ProcessingMill } from './ProcessingMill';
import { OrderBoardProp } from './OrderBoardProp';
import { getLabelInverseScale, MapProximityLabel } from './MapProximityLabel';
import { useMapProximity, MapProximityCandidate } from '../hooks/useMapProximity';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import {
  OpenWorldScenery,
  MapSprite,
  getMapSprite,
  MAP_SPRITE_CATALOG,
  SCENERY_DEFAULT_ITEMS,
  EditableDefaultItemMeta,
  MapSpriteKey,
} from './OpenWorldScenery';
import { OpenWorldHud } from './OpenWorldHud';
import { AdminMapCalibrator, AdminEditorMode } from './AdminMapCalibrator';
import { FarmToolIcon, TOOL_CURSOR_HOTSPOTS } from './FarmToolIcons';
import {
  MapLayoutConfig,
  CustomMapItem,
  DEFAULT_MAP_LAYOUT,
  MAP_LAYOUT_DRAFT_KEY,
  cloneMapLayout,
  checkAdminFromSheet,
  getClusterEntry,
  getDefaultClusterEntry,
  setClusterEntry,
  isMapLayoutClusterKey,
  getMapLayoutFromSheet,
  readCachedAdminCheck,
  sanitizeMapLayout,
} from '../services/cloudSync';
import {
  WORLD_W,
  WORLD_H,
  FARM_OX,
  FARM_OY,
  FORAGE_SPOTS,
  ForageSpotConfig,
  WORLD_LANDMARKS,
  WorldZoneConfig,
  detectCurrentZone,
} from '../data/openWorldConfig';
import { Sparkles, Clock, Lock, Home, Wheat, Droplets, ArrowUpCircle, Gem, Coins, Sun, Sunset, Moon, SunMoon, Palette, Gift, BookOpen, Sprout, ClipboardList, CalendarHeart } from 'lucide-react';
import { CareResult, StealResult } from '../services/gameStore';

type TimeMode = 'auto' | 'day' | 'sunset' | 'night';
type ResolvedTime = 'day' | 'sunset' | 'night';
type SeasonTheme = 'default' | 'winter' | 'spring';

const TIME_MODE_KEY = 'ntku_time_mode';
const SEASON_THEME_KEY = 'ntku_season_theme';

function getAutoTimeOfDay(): ResolvedTime {
  const h = new Date().getHours();
  if (h >= 6 && h < 17) return 'day';
  if (h >= 17 && h < 19) return 'sunset';
  return 'night';
}

const WEATHER_RAIN_DROPS = Array.from({ length: 14 }, (_, i) => ({
  left: `${((i * 17 + 5) % 94) + 3}%`,
  dur: `${0.7 + (i % 4) * 0.14}s`,
  delay: `${-((i * 0.23) % 1.2).toFixed(2)}s`,
  height: 12 + (i % 3) * 5,
}));

const POND_FIREFLIES = [
  { x: -232, y: 382, dur: '3.2s', delay: '0s' },
  { x: -170, y: 360, dur: '3.8s', delay: '0.8s' },
  { x: -82, y: 374, dur: '2.9s', delay: '1.4s' },
  { x: -26, y: 416, dur: '3.5s', delay: '0.5s' },
  { x: -188, y: 468, dur: '4.1s', delay: '1.9s' },
  { x: -84, y: 472, dur: '3.1s', delay: '1.1s' },
];

const STARS: Array<{ left: string; top: string; size: number; delay: string; dur: string }> = [
  { left: '6%', top: '14%', size: 2.5, delay: '0s', dur: '2.8s' },
  { left: '13%', top: '24%', size: 2, delay: '0.7s', dur: '3.4s' },
  { left: '21%', top: '9%', size: 3, delay: '1.2s', dur: '2.5s' },
  { left: '29%', top: '20%', size: 2, delay: '0.4s', dur: '3.2s' },
  { left: '37%', top: '12%', size: 2.8, delay: '1.6s', dur: '2.9s' },
  { left: '46%', top: '26%', size: 1.8, delay: '0.9s', dur: '3.7s' },
  { left: '53%', top: '8%', size: 3.2, delay: '0.2s', dur: '2.6s' },
  { left: '61%', top: '19%', size: 2.2, delay: '1.4s', dur: '3.1s' },
  { left: '68%', top: '11%', size: 2.6, delay: '0.6s', dur: '3.5s' },
  { left: '74%', top: '27%', size: 2, delay: '1.9s', dur: '2.7s' },
  { left: '81%', top: '13%', size: 3, delay: '0.3s', dur: '3.3s' },
  { left: '88%', top: '22%', size: 2.2, delay: '1.1s', dur: '2.8s' },
  { left: '94%', top: '10%', size: 2.5, delay: '1.8s', dur: '3.6s' },
  { left: '18%', top: '31%', size: 2, delay: '1.5s', dur: '3.0s' },
  { left: '42%', top: '17%', size: 2, delay: '0.1s', dur: '2.4s' },
  { left: '77%', top: '6%', size: 2.8, delay: '0.8s', dur: '3.1s' },
];

const SNOWFLAKES = Array.from({ length: 24 }, (_, i) => ({
  left: `${((i * 19 + 4) % 96) + 1}%`,
  size: 3.5 + (i % 4) * 1.3,
  dur: `${6.8 + (i % 5) * 1.35}s`,
  delay: `${-((i * 1.1) % 9).toFixed(1)}s`,
  opacity: 0.65 + (i % 3) * 0.12,
}));

const BLOSSOM_PETALS = Array.from({ length: 18 }, (_, i) => ({
  left: `${((i * 23 + 3) % 95) + 2}%`,
  size: 6 + (i % 3) * 2.2,
  dur: `${7.5 + (i % 5) * 1.4}s`,
  delay: `${-((i * 1.3) % 10).toFixed(1)}s`,
  color: i % 2 === 0 ? '#fda4af' : '#fde047',
  border: i % 2 === 0 ? '#fb7185' : '#facc15',
}));

interface CozyFarmViewProps {
  isActive?: boolean;
  plots: SoilPlot[];
  animals: FarmAnimal[];
  fishPond: PondFish[];
  pondCapacity?: number;
  guardDog: GuardDogState;
  ownedPets?: string[];
  petFollowsOwner?: boolean;
  followingPetId?: string | null;
  guardingPetId?: string | null;
  petShop?: PetShopState;
  activePetId?: string;
  processingJob: ActiveProcessingJob | null;
  factoryLevel?: number;
  factoryQueue?: ActiveProcessingJob[];
  inventory: InventoryItem[];
  playerLevel: number;
  playerCoins: number;
  playerGems: number;
  onCollectRestaurantCoins?: (amount: number) => void;
  visitingFriend?: FriendFarmSnapshot | null;
  onLeaveFriend?: () => void;
  onHelpFriendPlot?: (plotId: number) => { event: CareEventType; xp: number; coins: number; label: string } | null;
  onStealFriendPlot?: (plotId: number) => StealResult;
  friendPondCleanRemaining?: number;
  onCleanFriendPond?: (friendUid: string) => {
    ok: boolean;
    coins: number;
    xp: number;
    cleaned: number;
    remainingToday: number;
    reason?: string;
  };
  friendBubbleStealRemaining?: number;
  onStealFriendBubble?: (friendUid: string) => {
    ok: boolean;
    coins: number;
    xp: number;
    remainingToday: number;
    reason?: string;
  };
  friendIntruderHelpRemaining?: number;
  onChaseFriendIntruder?: (friendUid: string) => {
    ok: boolean;
    coins: number;
    xp: number;
    remainingToday: number;
    reason?: string;
  };
  remainingFishBreedsToday?: number;
  onCoBreedFishFriend?: (params: {
    parentAId: string;
    parentBId: string;
    parentBFishId: string;
    parentBName: string;
    fromFriendUid: string;
    fromFriendName: string;
  }) => { ok: boolean; remainingToday?: number; reason?: string };
  myAnimals?: FarmAnimal[];
  feedInventory?: Record<string, number>;
  friendBarnHelpRemaining?: number;
  getRemainingBreeds?: (zoneId: 'poultry' | 'rabbit' | 'pig' | 'livestock') => number;
  onHelpFriendBarn?: (
    friendUid: string,
    kind: 'clean' | 'bug'
  ) => { ok: boolean; coins: number; xp: number; remainingToday: number; reason?: string };
  onCoBreedFriend?: (params: {
    zoneId: 'poultry' | 'rabbit' | 'pig' | 'livestock';
    parentAId: string;
    friendUid: string;
    friendName: string;
    friendParentId: string;
    friendParentName: string;
    friendParentAnimalId: string;
    friendParentVariantId?: string;
  }) => { ok: boolean; remainingToday?: number; reason?: string };
  onTillPlot?: (plotId: number) => boolean;
  onPlant: (plotId: number, cropId: string) => boolean;
  onWater: (plotId: number) => boolean;
  onCarePlot: (plotId: number) => CareResult | null;
  onHarvest: (plotId: number) => { cropName: string; count: number; xp: number; coins: number } | null;
  onConsumeEnergy?: (amount: number) => boolean;
  playerEnergy?: number;
  onUnlockPlot: (plotId: number) => boolean;
  onUpgradeSoil: (plotId: number, payWith: 'coins' | 'gems') => { ok: boolean; newTier?: SoilTier; reason?: string };
  onHarvestAll: () => { plotsCount: number; totalYield: number; totalXp: number; totalCoins: number };
  onCareAll: () => { plotsCount: number; totalXp: number; plotIds: number[] };
  onPlantAll?: (cropId: string) => { plantedCount: number; cropName: string; reason?: string };
  onOpenAnimals: () => void;
  onOpenPond: () => void;
  onOpenDog: () => void;
  onOpenHouse?: () => void;
  onOpenMill: () => void;
  canCheckIn?: boolean;
  canSpinWheel?: boolean;
  onOpenCheckIn?: () => void;
  readyOrdersCount?: number;
  onOpenOrders?: () => void;
  onOpenCollection?: () => void;
  claimableCollectionCount?: number;
  avatarConfig?: AvatarConfig;
  equippedOutfit?: EquippedOutfitState;
  onOpenAvatarEditor?: () => void;
  onOpenShop?: (tab?: 'seeds' | 'fashion') => void;
  onOpenPetShop?: () => void;
  onOpenLeaderboard?: () => void;
  claimedForageIds?: string[];
  onClaimForage?: (spotId: string) => {
    ok: boolean;
    name?: string;
    icon?: string;
    coins?: number;
    xp?: number;
    cropName?: string;
    cropIcon?: string;
    cropQty?: number;
    alreadyClaimed?: boolean;
  };
  onOpenEvents?: () => void;
  isWeekend?: boolean;
  activeMiniEvent?: ActiveMiniEvent | null;
  onOpenMerchant?: () => void;
  onClaimGiftBox?: () => void;
  decorations?: FarmDecorationsState;
  weather?: WeatherState;
  surpriseVisitor?: SurpriseVisitorState | null;
  socialPulseItems?: Array<{ id: string; icon: string; text: string; friendUid?: string }>;
  onUpdateDecoration?: (patch: Partial<FarmDecorationsState>) => void;
  onClaimSurpriseVisitor?: () => void;
  onVisitFriendById?: (friendUid: string) => void;
  userId?: string | null;
  onLogout?: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
}

/**
 * Optional custom PNG sprite overrides.
 * Paste any PNG URL here to replace the built-in cartoon SVG art automatically.
 */
export const PLOT_IMG_URLS: Partial<Record<'dry' | 'wet' | 'locked', string>> = {
  // dry: 'https://example.com/soil-dry.png',
  // wet: 'https://example.com/soil-wet.png',
  // locked: 'https://example.com/soil-locked.png',
};

// Isometric 2:1 projection constants for the 4x5 (20 plots) grid (~17% tighter footprint)
const COLS = 5;
const ROWS = 4;
const TW = 43; // diamond half-width (was 52)
const TH = 21.5; // diamond half-height (2:1 ratio)
const STEP_X = 46; // crisp grass seams between raised soil beds
const STEP_Y = 23;
const EXTRUDE = 12; // 3D soil side thickness
const ORIGIN_X = 430; // centered cleanly inside the Central Farm Island of world-map.png
const ORIGIN_Y = 185; // generous clearance below Main House & away from curved roads

function iso(c: number, r: number): { x: number; y: number } {
  return {
    x: ORIGIN_X + (c - r) * STEP_X,
    y: ORIGIN_Y + (c + r) * STEP_Y,
  };
}

function diamondPoints(cx: number, cy: number, hw: number, hh: number): string {
  return `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`;
}

// Reusable 2.5D Cozy Game Crop SVG (supports crop.imgUrl override seamlessly)
const CROP_BUD_COLORS: Record<string, string> = {
  carrot: '#fb923c',
  potato: '#f5deb3',
  cabbage: '#bbf7d0',
  corn: '#fde047',
  rice: '#fef08a',
  cucumber: '#fde047',
  tomato: '#fca5a5',
  strawberry: '#fda4af',
  watermelon: '#fde047',
  sunflower: '#facc15',
  onion: '#e9d5ff',
  bell_pepper: '#fde047',
  broccoli: '#86efac',
  grape: '#c084fc',
  pineapple: '#facc15',
  pumpkin: '#fb923c',
  wheat: '#fde68a',
  purple_sweet_potato: '#d8b4fe',
  tulip: '#f9a8d4',
  dragon_fruit: '#f472b6',
  melon: '#d9f99d',
  mangosteen: '#c084fc',
  lavender: '#c4b5fd',
  green_tea: '#bef264',
  coffee: '#f8fafc',
  soybean: '#bef264',
  blue_rose: '#7dd3fc',
  ginseng: '#fca5a5',
  magic_bean: '#e879f9',
  snow_lotus: '#e0f2fe',
  golden_fruit: '#fef08a',
};

const SeedThumb: React.FC<{ imgUrl?: string; icon: string; alt: string }> = ({ imgUrl, icon, alt }) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [imgUrl]);

  if (imgUrl && !imgFailed) {
    return (
      <span className="w-11 h-11 mb-1 flex items-center justify-center overflow-hidden rounded-xl">
        <img
          src={imgUrl}
          alt={alt}
          className="w-full h-full object-contain scale-105"
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  return <span className="text-3xl mb-1">{icon}</span>;
};

const CropArtwork: React.FC<{ cropId: string; stage: number; imgUrl?: string; isReady: boolean }> = ({
  cropId,
  stage,
  imgUrl,
  isReady,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = (name: string) => `cr_${uid}_${name}`;
  const [imgFailed, setImgFailed] = React.useState(false);
  const resolvedImg = imgUrl || getCropSprite(cropId);

  React.useEffect(() => {
    setImgFailed(false);
  }, [resolvedImg]);

  const renderReadyShimmer = () =>
    isReady ? (
      <g className="animate-ready-shimmer" pointerEvents="none">
        <path d="M-15,-34 L-13.8,-30.5 L-10.5,-29.5 L-13.8,-28.5 L-15,-25 L-16.2,-28.5 L-19.5,-29.5 L-16.2,-30.5 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.6" opacity="0.9" />
        <path d="M16,-30 L16.9,-27.4 L19.4,-26.5 L16.9,-25.6 L16,-23 L15.1,-25.6 L12.6,-26.5 L15.1,-27.4 Z" fill="#ffffff" stroke="#eab308" strokeWidth="0.5" opacity="0.85" />
      </g>
    ) : null;

  if (resolvedImg && !imgFailed && stage === 3) {
    return (
      <g>
        <ellipse cx="0" cy="2" rx="20" ry="7" fill="rgba(36,22,10,0.24)" />
        <svg
          x={-35}
          y={-54}
          width={70}
          height={59}
          viewBox="12 12 872 732"
          preserveAspectRatio="xMidYMax meet"
          style={{ overflow: 'visible' }}
        >
          <image
            href={resolvedImg}
            width={896}
            height={756}
            onError={() => setImgFailed(true)}
          />
        </svg>
        {renderReadyShimmer()}
      </g>
    );
  }

  // Stage 0: Seeds tucked into a rich soil mound with tiny golden specks
  if (stage <= 0) {
    return (
      <g>
        <defs>
          <radialGradient id={g('mound')} cx="45%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#9c6a3e" />
            <stop offset="100%" stopColor="#5c381c" />
          </radialGradient>
        </defs>
        <ellipse cx="0" cy="1" rx="17" ry="6.5" fill="rgba(36,22,10,0.24)" />
        <ellipse cx="0" cy="-1.5" rx="15" ry="5.5" fill={`url(#${g('mound')})`} stroke="#4a2c14" strokeWidth="1.2" />
        <path d="M-9 -1.5 Q0 -4.5 9 -1.5" stroke="#3d220e" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.65" />
        <ellipse cx="-4.5" cy="-2.2" rx="2.1" ry="1.4" fill="#e6b86a" stroke="#854d0e" strokeWidth="0.7" transform="rotate(-18 -4.5 -2.2)" />
        <ellipse cx="1" cy="-2.8" rx="2.2" ry="1.4" fill="#facc15" stroke="#854d0e" strokeWidth="0.7" transform="rotate(14 1 -2.8)" />
        <ellipse cx="5.2" cy="-1.8" rx="1.9" ry="1.3" fill="#eab308" stroke="#854d0e" strokeWidth="0.7" transform="rotate(28 5.2 -1.8)" />
        <circle cx="-1.5" cy="-1" r="0.8" fill="#fef08a" opacity="0.85" />
        <circle cx="3" cy="-0.8" r="0.65" fill="#fef9c3" opacity="0.78" />
      </g>
    );
  }

  // Stage 1: Lush veined sprout with glossy dewdrop
  if (stage === 1) {
    return (
      <g>
        <defs>
          <linearGradient id={g('leafL')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bef264" />
            <stop offset="55%" stopColor="#65d43b" />
            <stop offset="100%" stopColor="#2f8f1f" />
          </linearGradient>
          <linearGradient id={g('leafR')} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9f99d" />
            <stop offset="52%" stopColor="#84e84c" />
            <stop offset="100%" stopColor="#3fa32e" />
          </linearGradient>
          <radialGradient id={g('dew')} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#bae6fd" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        <ellipse cx="0" cy="1" rx="12.5" ry="4.5" fill="rgba(36,22,10,0.22)" />
        <path d="M0 0 Q-2.2 -12 -1 -19" stroke="#3f7a1c" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path
          d="M-1 -16 C-12 -25 -21 -16 -14.5 -8 C-9.5 -3.5 -2 -9 -1 -16 Z"
          fill={`url(#${g('leafL')})`}
          stroke="#2d6a1a"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M-2.5 -15 Q-8.5 -15.5 -13 -11.5" stroke="#d9f99d" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.8" />
        <path
          d="M-1 -18 C8 -28 19 -20.5 13.5 -11 C9 -6 1 -10 -1 -18 Z"
          fill={`url(#${g('leafR')})`}
          stroke="#2d6a1a"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M1 -17.5 Q7.5 -18 11.5 -13.5" stroke="#ecfccb" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.85" />
        {/* Glossy translucent dewdrop */}
        <circle cx="-10" cy="-14.5" r="2.1" fill={`url(#${g('dew')})`} stroke="#7dd3fc" strokeWidth="0.5" />
        <circle cx="-10.7" cy="-15.2" r="0.65" fill="#fff" />
        <ellipse cx="6.5" cy="-18.5" rx="3" ry="1.3" fill="#ecfccb" opacity="0.72" transform="rotate(20 6.5 -18.5)" />
      </g>
    );
  }

  // Stage 2: Layered leafy bush (shaded back / sunlit front) + veins + peeking flower buds
  if (stage === 2) {
    const budColor = CROP_BUD_COLORS[cropId] ?? '#fde047';
    return (
      <g>
        <defs>
          <radialGradient id={g('back')} cx="50%" cy="65%" r="65%">
            <stop offset="0%" stopColor="#22a54b" />
            <stop offset="100%" stopColor="#166534" />
          </radialGradient>
          <linearGradient id={g('mid')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="50%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id={g('front')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9f99d" />
            <stop offset="55%" stopColor="#65d43b" />
            <stop offset="100%" stopColor="#2f8f1f" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="1.5" rx="18" ry="6" fill="rgba(36,22,10,0.24)" />
        {/* Darker shaded back canopy */}
        <path
          d="M-19 -6 C-26 -20 -13 -32 -2 -22 C6 -35 20 -30 19 -12 C23 -4 14 2 0 1 C-12 2 -17 -2 -19 -6 Z"
          fill={`url(#${g('back')})`}
          stroke="#14532d"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Mid layered leaves */}
        <path
          d="M-15 -10 C-20 -24 -6 -31 2 -20 C9 -30 22 -22 15 -9 C10 -2 -10 -2 -15 -10 Z"
          fill={`url(#${g('mid')})`}
          stroke="#1d6f2a"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Sunlit upper crown leaf */}
        <path
          d="M-8 -22 C-10 -33 2 -39 9 -28 C13 -21 4 -13 -4 -15 Z"
          fill={`url(#${g('front')})`}
          stroke="#256d1c"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Crisp leaf veins */}
        <g stroke="#dcfce7" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.65">
          <path d="M-2 -18 Q-8 -21 -12 -16" />
          <path d="M3 -18 Q9 -20 12 -14" />
          <path d="M1 -16 Q2 -24 5 -27" />
        </g>
        {/* Peeking flower buds / baby fruit hints */}
        <circle cx="-9" cy="-16" r="2.8" fill={budColor} stroke="#4d7c0f" strokeWidth="0.7" />
        <circle cx="-9.8" cy="-16.8" r="0.9" fill="#ffffff" opacity="0.82" />
        <circle cx="9.5" cy="-14" r="2.6" fill={budColor} stroke="#4d7c0f" strokeWidth="0.7" />
        <circle cx="8.8" cy="-14.8" r="0.85" fill="#ffffff" opacity="0.8" />
        <circle cx="1.5" cy="-24.5" r="2.1" fill={budColor} stroke="#4d7c0f" strokeWidth="0.6" />
        <circle cx="0.9" cy="-25.1" r="0.7" fill="#ffffff" opacity="0.82" />
      </g>
    );
  }

  // Stage 3: Juicy, glossy 2.5D mature illustrations for ALL 31 crops
  const shadow = <ellipse cx="0" cy="1.8" rx="19" ry="6.2" fill="rgba(36,22,10,0.25)" />;
  const wrap = (content: React.ReactNode) => (
    <g>
      {shadow}
      {content}
      {renderReadyShimmer()}
    </g>
  );

  switch (cropId) {
    case 'carrot':
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('c1')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fdba74" />
              <stop offset="45%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
            <linearGradient id={g('lf')} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#86efac" />
            </linearGradient>
          </defs>
          <path d="M-2 -22 C-14 -39 -21 -34 -12 -21 Z" fill={`url(#${g('lf')})`} stroke="#1e6b22" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M0 -23 C-4 -43 7 -43 3 -23 Z" fill={`url(#${g('lf')})`} stroke="#1e6b22" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M2 -22 C13 -39 21 -32 11 -20 Z" fill={`url(#${g('lf')})`} stroke="#1e6b22" strokeWidth="1.4" strokeLinejoin="round" />
          <g transform="translate(-7.5, 1) rotate(-14)">
            <path d="M-8 -22 C-8 -27 8 -27 8 -22 L2 -1 C0 2.5 -2 2.5 -3 -1 Z" fill={`url(#${g('c1')})`} stroke="#9a3412" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M-3.5 -17 Q-2.8 -12 -1.8 -8" stroke="#ffedd5" strokeWidth="2.1" strokeLinecap="round" opacity="0.88" />
            <path d="M-5 -19 H-1 M1 -13 H5" stroke="#9a3412" strokeWidth="1" opacity="0.35" strokeLinecap="round" />
          </g>
          <g transform="translate(8, 2.5) rotate(13)">
            <path d="M-7 -20 C-7 -25 7 -25 7 -20 L2 -1 C0 2 -2 2 -3 -1 Z" fill={`url(#${g('c1')})`} stroke="#9a3412" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M-3 -15 L-1 -7" stroke="#ffedd5" strokeWidth="1.9" strokeLinecap="round" opacity="0.84" />
          </g>
        </g>
      );
    case 'potato':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('p1')} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f6dfb0" />
              <stop offset="58%" stopColor="#d4a359" />
              <stop offset="100%" stopColor="#8c5a2b" />
            </radialGradient>
            <linearGradient id={g('lf')} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#86efac" />
            </linearGradient>
          </defs>
          <path d="M-12 -17 C-19 -31 -4 -37 2 -26 C9 -35 19 -26 12 -13 Z" fill={`url(#${g('lf')})`} stroke="#1f6f26" strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="-8" cy="-8" rx="11.5" ry="8.8" fill={`url(#${g('p1')})`} stroke="#784a1f" strokeWidth="1.6" />
          <ellipse cx="9" cy="-6" rx="12" ry="9" fill={`url(#${g('p1')})`} stroke="#784a1f" strokeWidth="1.6" />
          <ellipse cx="-11.5" cy="-11.5" rx="3.8" ry="2" fill="#fff7e6" opacity="0.72" transform="rotate(-15 -11.5 -11.5)" />
          <ellipse cx="5" cy="-9.5" rx="4.2" ry="2" fill="#fff7e6" opacity="0.68" transform="rotate(-10 5 -9.5)" />
          <circle cx="11" cy="-3.8" r="1.15" fill="#7c4a1d" opacity="0.7" />
          <circle cx="-4.2" cy="-5.8" r="1.1" fill="#7c4a1d" opacity="0.7" />
          <circle cx="6.5" cy="-2" r="0.9" fill="#7c4a1d" opacity="0.55" />
        </g>
      );
    case 'corn':
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('cob')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="48%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
            <linearGradient id={g('husk')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <path d="M-4 -3 C-21 -16 -23 -31 -12 -37 C-8 -28 -6 -16 -2 -3 Z" fill={`url(#${g('husk')})`} stroke="#1d6a22" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4 -3 C21 -16 23 -31 12 -37 C8 -28 6 -16 2 -3 Z" fill={`url(#${g('husk')})`} stroke="#1d6a22" strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="0" cy="-23" rx="10" ry="18.5" fill={`url(#${g('cob')})`} stroke="#a16207" strokeWidth="1.6" />
          <path d="M-5.5 -32 H5.5 M-7.5 -25 H7.5 M-7.5 -18 H7.5 M-5.5 -11 H5.5" stroke="#eab308" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
          <path d="M-2.8 -37 V-9 M2.8 -37 V-9" stroke="#a16207" strokeWidth="0.9" opacity="0.35" />
          <ellipse cx="-3.8" cy="-27" rx="2.6" ry="6.5" fill="#fef9c3" opacity="0.78" />
        </g>
      );
    case 'tomato':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('t1')} cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#fca5a5" />
              <stop offset="38%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#991b1b" />
            </radialGradient>
            <linearGradient id={g('lf')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <path d="M-17 -14 C-23 -31 -6 -39 0 -28 C6 -39 23 -31 17 -14 Z" fill={`url(#${g('lf')})`} stroke="#1d6620" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="-8" cy="-12" r="10.8" fill={`url(#${g('t1')})`} stroke="#8b1d1d" strokeWidth="1.5" />
          <circle cx="9" cy="-10" r="10.2" fill={`url(#${g('t1')})`} stroke="#8b1d1d" strokeWidth="1.5" />
          <ellipse cx="-11.5" cy="-16" rx="3.8" ry="2.1" fill="#ffe4e6" opacity="0.88" transform="rotate(-25 -11.5 -16)" />
          <ellipse cx="5.8" cy="-13.8" rx="3.4" ry="1.9" fill="#ffe4e6" opacity="0.82" transform="rotate(-20 5.8 -13.8)" />
          <path d="M-11 -21.5 L-8 -18 L-5 -21.5 M6 -19 L9 -16 L12 -19" stroke="#15803d" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'strawberry':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('sb')} cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="40%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#be123c" />
            </radialGradient>
            <linearGradient id={g('lf')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <path d="M-18 -12 C-22 -28 -6 -36 0 -26 C8 -36 22 -26 18 -12 Z" fill={`url(#${g('lf')})`} stroke="#1d6620" strokeWidth="1.5" strokeLinejoin="round" />
          <g transform="translate(-8, -0.5)">
            <path d="M0 -18.5 C9.5 -18.5 11.5 -8 0 0.5 C-11.5 -8 -9.5 -18.5 0 -18.5 Z" fill={`url(#${g('sb')})`} stroke="#9f1239" strokeWidth="1.5" />
            <circle cx="-3.2" cy="-10" r="1.05" fill="#fef08a" />
            <circle cx="3.2" cy="-9" r="1.05" fill="#fef08a" />
            <circle cx="0" cy="-5" r="1.05" fill="#fef08a" />
            <ellipse cx="-3.2" cy="-13.8" rx="2.7" ry="1.45" fill="#ffe4e6" opacity="0.88" />
          </g>
          <g transform="translate(8, 1)">
            <path d="M0 -16.5 C8.5 -16.5 10.5 -7 0 0.5 C-10.5 -7 -8.5 -16.5 0 -16.5 Z" fill={`url(#${g('sb')})`} stroke="#9f1239" strokeWidth="1.5" />
            <circle cx="-2.6" cy="-9" r="0.95" fill="#fef08a" />
            <circle cx="2.6" cy="-8" r="0.95" fill="#fef08a" />
            <ellipse cx="-2.6" cy="-12.2" rx="2.3" ry="1.2" fill="#ffe4e6" opacity="0.84" />
          </g>
        </g>
      );
    case 'watermelon':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('wm')} cx="36%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="45%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </radialGradient>
          </defs>
          <path d="M-20 -6 C-26 -20 -12 -28 -2 -18 C10 -30 26 -20 18 -4 Z" fill="#4ade80" stroke="#1d6620" strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="0" cy="-13" rx="18.2" ry="14.2" fill={`url(#${g('wm')})`} stroke="#14532d" strokeWidth="1.7" />
          <path d="M-11 -24 Q-14 -13 -11 -2 M-3 -26 Q-5 -13 -3 0 M5 -26 Q7 -13 5 0 M12 -23 Q15 -13 12 -3" stroke="#14532d" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
          <ellipse cx="-6" cy="-20" rx="5.5" ry="2.4" fill="#ecfdf5" opacity="0.72" transform="rotate(-18 -6 -20)" />
        </g>
      );
    case 'pumpkin':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('pk')} cx="38%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fdba74" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#c2410c" />
            </radialGradient>
          </defs>
          <path d="M-1 -27 C-1 -36 7 -36 6 -27" stroke="#3f6212" strokeWidth="3.8" fill="none" strokeLinecap="round" />
          <ellipse cx="-9.5" cy="-13" rx="10" ry="13" fill={`url(#${g('pk')})`} stroke="#9a3412" strokeWidth="1.5" />
          <ellipse cx="9.5" cy="-13" rx="10" ry="13" fill={`url(#${g('pk')})`} stroke="#9a3412" strokeWidth="1.5" />
          <ellipse cx="0" cy="-13" rx="10.8" ry="14.2" fill={`url(#${g('pk')})`} stroke="#9a3412" strokeWidth="1.5" />
          <ellipse cx="-3.6" cy="-19.5" rx="3.8" ry="6" fill="#ffedd5" opacity="0.76" transform="rotate(-10 -3.6 -19.5)" />
        </g>
      );
    case 'sunflower':
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('pt')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <radialGradient id={g('ct')} cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#5c310e" />
            </radialGradient>
          </defs>
          <path d="M0 0 V-28" stroke="#2d7a22" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 -13 C-11 -18 -16 -10 -10 -5 Z" fill="#4cd137" stroke="#1f6f26" strokeWidth="1.4" />
          <path d="M0 -16 C11 -21 16 -13 10 -8 Z" fill="#65d43b" stroke="#1f6f26" strokeWidth="1.4" />
          <g transform="translate(0, -30)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
              <ellipse key={deg} cx="0" cy="-12" rx="4.7" ry="8.2" fill={`url(#${g('pt')})`} stroke="#b45309" strokeWidth="1.2" transform={`rotate(${deg})`} />
            ))}
            <circle cx="0" cy="0" r="8.6" fill={`url(#${g('ct')})`} stroke="#5c310e" strokeWidth="1.5" />
            <circle cx="-2.5" cy="-2.5" r="2.2" fill="#f59e0b" opacity="0.55" />
          </g>
        </g>
      );
    case 'cabbage':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('cb')} cx="42%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#dcfce7" />
              <stop offset="50%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#16a34a" />
            </radialGradient>
          </defs>
          <ellipse cx="0" cy="-14" rx="18.2" ry="14.2" fill={`url(#${g('cb')})`} stroke="#166534" strokeWidth="1.6" />
          <path d="M-15 -16 C-8 -28 8 -28 15 -16 C8 -6 -8 -6 -15 -16 Z" fill="#86efac" stroke="#15803d" strokeWidth="1.3" />
          <path d="M-8 -18 C-4 -24 4 -24 8 -18 C4 -11 -4 -11 -8 -18 Z" fill="#dcfce7" stroke="#22c55e" strokeWidth="1.1" />
          <ellipse cx="-5" cy="-21" rx="4.4" ry="2" fill="#f0fdf4" opacity="0.9" transform="rotate(-15 -5 -21)" />
        </g>
      );
    case 'rice':
    case 'wheat': {
      const isWheat = cropId === 'wheat';
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('gr')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWheat ? '#fef3c7' : '#fef08a'} />
              <stop offset="100%" stopColor={isWheat ? '#d97706' : '#ca8a04'} />
            </linearGradient>
          </defs>
          {[-10, -3, 4, 11].map((ox, i) => (
            <path
              key={i}
              d={`M${ox * 0.4} 0 Q${ox * 0.9} -20 ${ox * 1.45} -${28 + (i % 2) * 5}`}
              stroke={i % 2 === 0 ? '#eab308' : '#b45309'}
              strokeWidth="2.9"
              strokeLinecap="round"
              fill="none"
            />
          ))}
          {[-14, -6, 6, 15].map((ox, i) => (
            <g key={i} transform={`rotate(${ox > 0 ? 35 : -35} ${ox} ${-26 - (i % 2) * 4})`}>
              <ellipse cx={ox} cy={-26 - (i % 2) * 4} rx={isWheat ? 4.2 : 4.6} ry={isWheat ? 8.2 : 7.6} fill={`url(#${g('gr')})`} stroke="#92400e" strokeWidth="1.2" />
              <ellipse cx={ox - 1} cy={-28 - (i % 2) * 4} rx="1.4" ry="3" fill="#fffbeb" opacity="0.7" />
            </g>
          ))}
        </g>
      );
    }
    case 'cucumber':
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('cu')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
          </defs>
          <path d="M-16 -12 C-22 -26 -8 -34 2 -24 C10 -32 22 -24 16 -10 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.4" strokeLinejoin="round" />
          <g transform="translate(-7, -14) rotate(-28)">
            <rect x="-5.2" y="-14" width="10.4" height="26" rx="5.2" fill={`url(#${g('cu')})`} stroke="#14532d" strokeWidth="1.5" />
            <ellipse cx="-1.6" cy="-6" rx="1.8" ry="5.5" fill="#dcfce7" opacity="0.75" />
          </g>
          <g transform="translate(8, -11) rotate(24)">
            <rect x="-4.9" y="-13" width="9.8" height="24" rx="4.9" fill={`url(#${g('cu')})`} stroke="#14532d" strokeWidth="1.5" />
            <ellipse cx="-1.5" cy="-5" rx="1.5" ry="4.8" fill="#bbf7d0" opacity="0.7" />
          </g>
        </g>
      );
    case 'broccoli':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('br')} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="52%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
          </defs>
          <rect x="-5.2" y="-16" width="10.4" height="16" rx="4" fill="#86efac" stroke="#166534" strokeWidth="1.5" />
          <circle cx="-11" cy="-21" r="9.6" fill={`url(#${g('br')})`} stroke="#14532d" strokeWidth="1.5" />
          <circle cx="11" cy="-21" r="9.6" fill={`url(#${g('br')})`} stroke="#14532d" strokeWidth="1.5" />
          <circle cx="0" cy="-26" r="11.6" fill={`url(#${g('br')})`} stroke="#14532d" strokeWidth="1.6" />
          <circle cx="-4" cy="-29.5" r="3.6" fill="#dcfce7" opacity="0.58" />
        </g>
      );
    case 'grape':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('gp')} cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="45%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#581c87" />
            </radialGradient>
          </defs>
          <path d="M0 -34 Q2 -40 8 -38" stroke="#3f6212" strokeWidth="3.1" fill="none" strokeLinecap="round" />
          <path d="M-12 -30 C-18 -38 -4 -42 2 -32 C8 -42 20 -36 12 -28 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.4" />
          {[
            { x: -7, y: -23 }, { x: 0, y: -23 }, { x: 7, y: -23 },
            { x: -4.5, y: -16 }, { x: 4.5, y: -16 },
            { x: 0, y: -9 },
          ].map((pt, i) => (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r="6.3" fill={`url(#${g('gp')})`} stroke="#4c1d95" strokeWidth="1.3" />
              <circle cx={pt.x - 1.9} cy={pt.y - 2.1} r="1.7" fill="#f3e8ff" opacity="0.82" />
            </g>
          ))}
        </g>
      );
    case 'onion':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('on')} cx="36%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#f3e8ff" />
              <stop offset="48%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#7e22ce" />
            </radialGradient>
          </defs>
          <path d="M0 -22 C-4 -36 -10 -38 -6 -24 M0 -22 C2 -40 8 -40 4 -23 M0 -22 C10 -34 15 -32 6 -21" stroke="#4ade80" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M0 -26 C11 -22 14 -10 10 -3 C6 2 -6 2 -10 -3 C-14 -10 -11 -22 0 -26 Z" fill={`url(#${g('on')})`} stroke="#6b21a8" strokeWidth="1.5" />
          <path d="M0 -24 C-5 -16 -5 -6 -1 -1 M0 -24 C5 -16 5 -6 1 -1" stroke="#f3e8ff" strokeWidth="1.2" fill="none" opacity="0.55" />
          <ellipse cx="-4.5" cy="-14" rx="3" ry="5" fill="#fff" opacity="0.45" transform="rotate(-10 -4.5 -14)" />
        </g>
      );
    case 'bell_pepper':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('bp')} cx="36%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
          </defs>
          <path d="M0 -26 C0 -33 6 -34 5 -26" stroke="#16a34a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <ellipse cx="-7" cy="-13" rx="7.5" ry="12" fill={`url(#${g('bp')})`} stroke="#b45309" strokeWidth="1.4" />
          <ellipse cx="7" cy="-13" rx="7.5" ry="12" fill={`url(#${g('bp')})`} stroke="#b45309" strokeWidth="1.4" />
          <ellipse cx="0" cy="-12" rx="8.2" ry="13" fill={`url(#${g('bp')})`} stroke="#b45309" strokeWidth="1.4" />
          <ellipse cx="-3.5" cy="-18" rx="3" ry="5.2" fill="#fffbeb" opacity="0.72" transform="rotate(-12 -3.5 -18)" />
        </g>
      );
    case 'pineapple':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('pa')} cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
          </defs>
          <path d="M0 -24 L-12 -40 L-3 -29 L0 -44 L4 -29 L12 -40 L0 -24 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="0" cy="-13" rx="12.5" ry="15" fill={`url(#${g('pa')})`} stroke="#92400e" strokeWidth="1.6" />
          <path d="M-9 -20 L8 -5 M-11 -12 L5 -24 M-5 -2 L10 -14 M-9 -6 L5 -20" stroke="#92400e" strokeWidth="1.1" opacity="0.45" />
          <ellipse cx="-4.2" cy="-18" rx="3.4" ry="5.2" fill="#fef9c3" opacity="0.65" transform="rotate(-12 -4.2 -18)" />
        </g>
      );
    case 'purple_sweet_potato':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('ps')} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="52%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#6b21a8" />
            </radialGradient>
          </defs>
          <path d="M-12 -16 C-18 -30 -4 -36 2 -25 C8 -34 18 -25 12 -13 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="-6" cy="-9" rx="12.5" ry="7.2" fill={`url(#${g('ps')})`} stroke="#581c87" strokeWidth="1.5" transform="rotate(-18 -6 -9)" />
          <ellipse cx="8" cy="-6" rx="11.5" ry="6.8" fill={`url(#${g('ps')})`} stroke="#581c87" strokeWidth="1.5" transform="rotate(14 8 -6)" />
          <ellipse cx="-9" cy="-12" rx="4" ry="1.8" fill="#f5d0fe" opacity="0.72" transform="rotate(-18 -9 -12)" />
        </g>
      );
    case 'tulip':
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('tl')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="55%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>
          </defs>
          <path d="M0 0 V-22" stroke="#16a34a" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M0 -8 C-12 -14 -16 -26 -8 -24 C-4 -18 -2 -12 0 -8 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.3" />
          <path d="M0 -8 C12 -14 16 -26 8 -24 C4 -18 2 -12 0 -8 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.3" />
          <path d="M-11 -26 C-12 -38 -4 -42 0 -32 C4 -42 12 -38 11 -26 C11 -18 -11 -18 -11 -26 Z" fill={`url(#${g('tl')})`} stroke="#9d174d" strokeWidth="1.4" />
          <ellipse cx="-4" cy="-29" rx="2.8" ry="4.8" fill="#fdf2f8" opacity="0.6" />
        </g>
      );
    case 'dragon_fruit':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('df')} cx="36%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f9a8d4" />
              <stop offset="48%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#9d174d" />
            </radialGradient>
          </defs>
          <ellipse cx="0" cy="-15" rx="13" ry="15.5" fill={`url(#${g('df')})`} stroke="#9d174d" strokeWidth="1.5" />
          <path d="M-12 -20 Q-18 -26 -14 -30 Q-10 -24 -6 -27 M12 -20 Q18 -26 14 -30 Q10 -24 6 -27 M0 -29 Q2 -37 6 -33 M-13 -11 Q-19 -14 -16 -18 M13 -11 Q19 -14 16 -18" fill="none" stroke="#84cc16" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="-4.2" cy="-20" rx="3.5" ry="5" fill="#fdf2f8" opacity="0.58" transform="rotate(-12 -4.2 -20)" />
        </g>
      );
    case 'mangosteen':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('mg')} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="45%" stopColor="#7e22ce" />
              <stop offset="100%" stopColor="#3b0764" />
            </radialGradient>
          </defs>
          <circle cx="-7" cy="-11" r="10.2" fill={`url(#${g('mg')})`} stroke="#4c1d95" strokeWidth="1.5" />
          <circle cx="8" cy="-10" r="9.6" fill={`url(#${g('mg')})`} stroke="#4c1d95" strokeWidth="1.5" />
          <path d="M-12 -19 Q-7 -24 -2 -19 Q-7 -16 -12 -19 Z M3 -18 Q8 -23 13 -18 Q8 -15 3 -18 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
          <ellipse cx="-10" cy="-14" rx="3" ry="1.6" fill="#f3e8ff" opacity="0.65" transform="rotate(-20 -10 -14)" />
        </g>
      );
    case 'lavender':
      return wrap(
        <g>
          {[-8, 0, 8].map((ox, i) => (
            <g key={i} transform={`rotate(${ox * 1.4} ${ox * 0.5} 0)`}>
              <path d={`M${ox * 0.5} 0 V-30`} stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
              <ellipse cx={ox * 0.5} cy="-26" rx="4.2" ry="8.5" fill="#a78bfa" stroke="#6d28d9" strokeWidth="1.1" />
              <ellipse cx={ox * 0.5 - 1.1} cy="-29" rx="1.6" ry="3.5" fill="#ede9fe" opacity="0.72" />
            </g>
          ))}
        </g>
      );
    case 'green_tea':
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('gt')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9f99d" />
              <stop offset="55%" stopColor="#65a30d" />
              <stop offset="100%" stopColor="#365314" />
            </linearGradient>
          </defs>
          <path d="M-16 -8 C-22 -22 -8 -30 0 -22 C8 -30 22 -22 16 -8 C10 -2 -10 -2 -16 -8 Z" fill={`url(#${g('gt')})`} stroke="#365314" strokeWidth="1.4" />
          <path d="M0 -20 C-8 -36 4 -40 2 -20 Z" fill="#bef264" stroke="#3f6212" strokeWidth="1.2" />
          <path d="M-2 -18 Q-8 -20 -11 -14 M2 -18 Q8 -20 11 -14" stroke="#ecfccb" strokeWidth="1.1" fill="none" opacity="0.72" />
        </g>
      );
    case 'coffee':
      return wrap(
        <g>
          <path d="M-16 -10 C-22 -24 -6 -32 0 -24 C6 -32 22 -24 16 -10 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.4" />
          {[{ x: -7, y: -14 }, { x: 2, y: -17 }, { x: 8, y: -12 }, { x: -2, y: -9 }].map((c, i) => (
            <g key={i}>
              <circle cx={c.x} cy={c.y} r="4.8" fill={i % 2 === 0 ? '#dc2626' : '#b91c1c'} stroke="#7f1d1d" strokeWidth="1.2" />
              <circle cx={c.x - 1.4} cy={c.y - 1.6} r="1.4" fill="#fecaca" opacity="0.82" />
            </g>
          ))}
        </g>
      );
    case 'soybean':
      return wrap(
        <g>
          <path d="M-15 -10 C-20 -24 -6 -32 0 -24 C6 -32 20 -24 15 -10 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.4" />
          <g transform="translate(-7, -14) rotate(-25)">
            <ellipse cx="0" cy="0" rx="5.5" ry="11" fill="#bef264" stroke="#4d7c0f" strokeWidth="1.3" />
            <circle cx="0" cy="-4.5" r="2.6" fill="#a3e635" opacity="0.85" />
            <circle cx="0" cy="3" r="2.6" fill="#a3e635" opacity="0.85" />
          </g>
          <g transform="translate(8, -12) rotate(22)">
            <ellipse cx="0" cy="0" rx="5.2" ry="10.5" fill="#d9f99d" stroke="#4d7c0f" strokeWidth="1.3" />
            <circle cx="0" cy="-3.5" r="2.4" fill="#bef264" />
          </g>
        </g>
      );
    case 'blue_rose':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('br')} cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </radialGradient>
          </defs>
          <path d="M0 0 V-26" stroke="#15803d" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M0 -11 C-10 -16 -15 -8 -9 -4 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.3" />
          <path d="M0 -14 C10 -19 15 -11 9 -7 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.3" />
          <g transform="translate(0, -29)">
            <circle cx="-6" cy="2" r="7.5" fill={`url(#${g('br')})`} stroke="#1e40af" strokeWidth="1.3" />
            <circle cx="6" cy="2" r="7.5" fill={`url(#${g('br')})`} stroke="#1e40af" strokeWidth="1.3" />
            <circle cx="0" cy="-4" r="8.2" fill={`url(#${g('br')})`} stroke="#1e40af" strokeWidth="1.4" />
            <path d="M-4 -4 C-4 -8 4 -8 4 -4 C4 0 -2 0 -2 -3" stroke="#e0f2fe" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
        </g>
      );
    case 'melon':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('ml')} cx="36%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f7fee7" />
              <stop offset="50%" stopColor="#bef264" />
              <stop offset="100%" stopColor="#65a30d" />
            </radialGradient>
          </defs>
          <path d="M-2 -28 C-2 -36 6 -36 6 -28" stroke="#3f6212" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <circle cx="0" cy="-14" r="15.8" fill={`url(#${g('ml')})`} stroke="#4d7c0f" strokeWidth="1.6" />
          <path d="M-11 -22 L11 -6 M-13 -12 L9 -24 M-8 -2 L10 -16 M-12 -14 L12 -14" stroke="#65a30d" strokeWidth="1.3" opacity="0.52" />
          <ellipse cx="-5" cy="-21" rx="4.8" ry="2.3" fill="#ffffff" opacity="0.78" transform="rotate(-18 -5 -21)" />
        </g>
      );
    case 'ginseng':
      return wrap(
        <g>
          <defs>
            <linearGradient id={g('gs')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff7e6" />
              <stop offset="58%" stopColor="#e5c07b" />
              <stop offset="100%" stopColor="#b07b3a" />
            </linearGradient>
          </defs>
          <path d="M-12 -28 C-18 -38 -6 -44 0 -33 C6 -44 18 -38 12 -28 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.4" />
          <circle cx="-4" cy="-35" r="2.6" fill="#ef4444" stroke="#991b1b" strokeWidth="0.9" />
          <circle cx="4" cy="-35" r="2.6" fill="#ef4444" stroke="#991b1b" strokeWidth="0.9" />
          <path d="M-6 -26 C-12 -22 -14 -8 -7 0 M6 -26 C12 -22 14 -8 7 0" stroke="#a16207" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <ellipse cx="0" cy="-16" rx="8.6" ry="12" fill={`url(#${g('gs')})`} stroke="#854d0e" strokeWidth="1.5" />
          <path d="M-4 -20 H4 M-5 -14 H5 M-3 -8 H3" stroke="#92400e" strokeWidth="1.1" opacity="0.48" />
        </g>
      );
    case 'magic_bean':
      return wrap(
        <g>
          <path d="M-4 0 C-10 -14 10 -24 2 -38" stroke="#16a34a" strokeWidth="3.8" fill="none" strokeLinecap="round" />
          <path d="M2 -28 C-12 -32 -14 -20 -2 -18 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.3" />
          <path d="M2 -34 C14 -40 16 -28 4 -24 Z" fill="#86efac" stroke="#166534" strokeWidth="1.3" />
          <circle cx="-8" cy="-12" r="6" fill="#fde047" stroke="#a16207" strokeWidth="1.3" />
          <circle cx="-9.8" cy="-14" r="1.8" fill="#ffffff" opacity="0.82" />
          <circle cx="9" cy="-16" r="5.6" fill="#d8b4fe" stroke="#6b21a8" strokeWidth="1.3" />
          <circle cx="7.4" cy="-17.8" r="1.6" fill="#ffffff" opacity="0.82" />
          <circle cx="0" cy="-36" r="4.6" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1.3" />
          <circle cx="-1.3" cy="-37.4" r="1.3" fill="#ffffff" opacity="0.86" />
        </g>
      );
    case 'snow_lotus':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('sl')} cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </radialGradient>
          </defs>
          <ellipse cx="0" cy="-8" rx="18" ry="6.5" fill="#4ade80" stroke="#166534" strokeWidth="1.3" />
          <g transform="translate(0, -18)">
            {[-45, -20, 0, 20, 45].map((deg) => (
              <ellipse key={deg} cx="0" cy="-9" rx="5.5" ry="12" fill={`url(#${g('sl')})`} stroke="#38bdf8" strokeWidth="1.1" transform={`rotate(${deg} 0 4)`} />
            ))}
            <circle cx="0" cy="-1" r="5.2" fill="#fde047" stroke="#ca8a04" strokeWidth="1.1" />
            <circle cx="-1.4" cy="-2.6" r="1.6" fill="#fffbeb" opacity="0.86" />
          </g>
        </g>
      );
    case 'golden_fruit':
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('gf')} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
          </defs>
          <path d="M0 -28 Q2 -36 8 -34" stroke="#92400e" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M1 -28 C10 -34 16 -28 8 -22 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.2" />
          <circle cx="0" cy="-15" r="14.2" fill={`url(#${g('gf')})`} stroke="#a16207" strokeWidth="1.7" />
          <ellipse cx="-4.8" cy="-20" rx="4.5" ry="2.5" fill="#ffffff" opacity="0.85" transform="rotate(-24 -4.8 -20)" />
        </g>
      );
    default:
      return wrap(
        <g>
          <defs>
            <radialGradient id={g('dfu')} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor={isReady ? '#fef08a' : '#86efac'} />
              <stop offset="100%" stopColor={isReady ? '#d97706' : '#16a34a'} />
            </radialGradient>
          </defs>
          <circle cx="0" cy="-15" r="13.5" fill={`url(#${g('dfu')})`} stroke={isReady ? '#92400e' : '#166534'} strokeWidth="1.6" />
          <ellipse cx="-4.2" cy="-19.5" rx="4" ry="2.2" fill="#ffffff" opacity="0.72" transform="rotate(-22 -4.2 -19.5)" />
        </g>
      );
  }
};

// Isometric Post-and-Rail Fence segment connecting two grid coordinates
const FenceSegment: React.FC<{ c1: number; r1: number; c2: number; r2: number; isWinter?: boolean; fenceStyle?: FenceStyle }> = ({ c1, r1, c2, r2, isWinter = false, fenceStyle = 'rustic_wood' }) => {
  const p1 = iso(c1, r1);
  const p2 = iso(c2, r2);
  const pal = getFencePalette(fenceStyle);
  const rail1 = `M ${p1.x} ${p1.y - 24} L ${p2.x} ${p2.y - 24}`;
  const rail2 = `M ${p1.x} ${p1.y - 12} L ${p2.x} ${p2.y - 12}`;
  const snowRail = `M ${p1.x} ${p1.y - 26.8} L ${p2.x} ${p2.y - 26.8}`;
  return (
    <g>
      {/* Ground shadow */}
      <line x1={p1.x + 2} y1={p1.y + 2} x2={p2.x + 2} y2={p2.y + 2} stroke="rgba(0,0,0,0.22)" strokeWidth="7" strokeLinecap="round" />
      {/* Double horizontal rails (outline + customizable fill) */}
      <path d={rail1} stroke={pal.stroke} strokeWidth="9" strokeLinecap="round" />
      <path d={rail1} stroke={pal.railTop} strokeWidth="5.5" strokeLinecap="round" />
      {isWinter && <path d={snowRail} stroke="#f8fafc" strokeWidth="3.2" strokeLinecap="round" opacity="0.93" />}
      <path d={rail2} stroke={pal.stroke} strokeWidth="9" strokeLinecap="round" />
      <path d={rail2} stroke={pal.railBot} strokeWidth="5.5" strokeLinecap="round" />
    </g>
  );
};

const FencePost: React.FC<{ c: number; r: number; isWinter?: boolean; fenceStyle?: FenceStyle }> = ({ c, r, isWinter = false, fenceStyle = 'rustic_wood' }) => {
  const { x, y } = iso(c, r);
  const pal = getFencePalette(fenceStyle);
  return (
    <g>
      <ellipse cx={x} cy={y + 1} rx="8" ry="4" fill="rgba(0,0,0,0.25)" />
      <rect x={x - 5.5} y={y - 34} width="11" height="35" rx="2.5" fill={pal.post} stroke={pal.stroke} strokeWidth="2.4" />
      <rect x={x - 3.5} y={y - 32} width="3" height="29" rx="1" fill={pal.postHi} opacity="0.7" />
      <polygon points={`${x - 6.5},${y - 33} ${x},${y - 37} ${x + 6.5},${y - 33}`} fill={pal.cap} stroke={pal.stroke} strokeWidth="2" strokeLinejoin="round" />
      {isWinter && (
        <path d={`M ${x - 6.2} ${y - 33.2} Q ${x} ${y - 39} ${x + 6.2} ${y - 33.2}`} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.9" strokeLinejoin="round" />
      )}
    </g>
  );
};

// Grounded Cartoon Shade Tree
const ShadeTree: React.FC<{ x: number; y: number; scale?: number; tint?: 'bright' | 'warm'; isWinter?: boolean; isSpring?: boolean }> = ({
  x,
  y,
  scale = 1,
  tint = 'bright',
  isWinter = false,
  isSpring = false,
}) => {
  const sprite = getMapSprite('roundTree');
  const baseGreen = tint === 'warm' ? '#42ad36' : '#35a646';
  const midGreen = tint === 'warm' ? '#63d141' : '#53c94a';
  const lightGreen = tint === 'warm' ? '#a6f05b' : '#8ce85c';
  const spriteFilter = isWinter
    ? 'brightness(1.06) saturate(0.75) hue-rotate(8deg)'
    : tint === 'warm'
    ? 'saturate(1.06) hue-rotate(-5deg)'
    : undefined;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Soft oval ground shadow directly beneath trunk */}
      <ellipse cx="0" cy="4" rx={sprite ? 34 : 38} ry={sprite ? 12 : 15} fill="rgba(0,0,0,0.24)" />
      {sprite ? (
        <>
          <MapSprite spriteKey="roundTree" width={132} filter={spriteFilter} />
          {isSpring && (
            <g pointerEvents="none">
              <circle cx="-18" cy="-64" r="3" fill="#fda4af" opacity="0.88" />
              <circle cx="10" cy="-78" r="2.8" fill="#fde047" opacity="0.88" />
              <circle cx="20" cy="-58" r="3" fill="#fda4af" opacity="0.88" />
            </g>
          )}
        </>
      ) : (
        <>
          {/* Trunk */}
          <path
            d="M-9 2 C-8 -18 -11 -32 -14 -40 L14 -40 C10 -30 8 -16 10 2 C4 6 -4 6 -9 2 Z"
            fill="#8c5427"
            stroke="#46240c"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M-3 -34 C-2 -20 -3 -8 -4 1" stroke="#b37542" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          {/* Fluffy layered canopy */}
          <circle cx="-22" cy="-54" r="24" fill={baseGreen} stroke="#1d4d18" strokeWidth="3" />
          <circle cx="22" cy="-52" r="23" fill={baseGreen} stroke="#1d4d18" strokeWidth="3" />
          <circle cx="0" cy="-76" r="29" fill={baseGreen} stroke="#1d4d18" strokeWidth="3" />
          {/* Inner foliage fill to remove inner seams cleanly */}
          <circle cx="-20" cy="-56" r="21" fill={baseGreen} />
          <circle cx="20" cy="-54" r="20" fill={baseGreen} />
          <circle cx="0" cy="-74" r="26" fill={midGreen} />
          <circle cx="-13" cy="-63" r="16" fill={midGreen} />
          <circle cx="14" cy="-62" r="14" fill={midGreen} />
          {/* Sunlit highlight blobs */}
          <ellipse cx="-10" cy="-84" rx="13" ry="8" fill={lightGreen} opacity="0.85" transform="rotate(-18 -10 -84)" />
          <ellipse cx="-24" cy="-63" rx="7" ry="4.5" fill={lightGreen} opacity="0.7" transform="rotate(-22 -24 -63)" />
          {/* Snow dusting on Winter theme */}
          {isWinter && (
            <g pointerEvents="none" fill="#f8fafc" opacity="0.9">
              <ellipse cx="-2" cy="-93" rx="18" ry="7" />
              <ellipse cx="-23" cy="-69" rx="12" ry="5" transform="rotate(-14 -23 -69)" />
              <ellipse cx="22" cy="-67" rx="11" ry="4.8" transform="rotate(14 22 -67)" />
            </g>
          )}
          {/* Tiny peach & apricot blossom buds in Spring/Tet theme */}
          {isSpring && (
            <g pointerEvents="none">
              <circle cx="-16" cy="-76" r="3.4" fill="#fda4af" />
              <circle cx="8" cy="-86" r="3.2" fill="#fde047" />
              <circle cx="18" cy="-64" r="3.5" fill="#fda4af" />
              <circle cx="-26" cy="-58" r="2.8" fill="#fde047" />
              <circle cx="-2" cy="-62" r="3" fill="#fda4af" />
              <circle cx="6" cy="-50" r="2.6" fill="#fde047" />
            </g>
          )}
        </>
      )}
    </g>
  );
};

// Grounded Customizable Cartoon Barn
const CartoonBarn: React.FC<{
  x: number;
  y: number;
  isNight?: boolean;
  isWinter?: boolean;
  roofStyle?: HouseRoofStyle;
  onClick?: () => void;
  zoom?: number;
  hideLabel?: boolean;
  editorActive?: boolean;
}> = ({ x, y, isNight = false, isWinter = false, roofStyle = 'classic_red', onClick, zoom = 1, hideLabel = false, editorActive = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  const roof = getRoofPalette(roofStyle);
  const sprite = getMapSprite('warehouse');
  const spriteFilter = isNight
    ? 'brightness(0.84) saturate(0.95)'
    : isWinter
    ? 'brightness(1.05) saturate(0.9)'
    : undefined;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={onClick ? 'cursor-pointer hover:brightness-105 transition' : undefined}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? 'Vào Nhà của tôi' : undefined}
    >
      {/* Soft oval shadow beneath barn foundation */}
      <ellipse cx={sprite ? 0 : 4} cy={sprite ? 14 : 16} rx={sprite ? 86 : 90} ry={sprite ? 24 : 28} fill="rgba(0,0,0,0.2)" />
      {sprite ? (
        <>
          <g transform="translate(0, 14)">
            <MapSprite spriteKey="warehouse" width={236} filter={spriteFilter} />
          </g>
          {/* Warm glowing light accent over the barn window & doorway at night */}
          {isNight && (
            <g pointerEvents="none">
              <ellipse cx="-30" cy="-72" rx="22" ry="16" fill="rgba(253,224,71,0.28)" />
              <ellipse cx="-26" cy="-16" rx="42" ry="24" fill="rgba(253,224,71,0.22)" />
            </g>
          )}
        </>
      ) : (
        <g transform="scale(1.22)">
          {/* Right wall (darker shaded warm wood/red) */}
          <polygon points="10,20 64,-4 64,-54 10,-32" fill="#b42318" stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
          {/* Left front wall (brighter warm red) */}
          <polygon points="-58,-4 10,20 10,-32 -58,-56" fill="#dc3528" stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
          {/* Gable triangle */}
          <polygon points="-58,-56 10,-32 -24,-88" fill="#dc3528" stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
          {/* Customizable roof overhang (right slope) */}
          <polygon points="-24,-93 48,-66 72,-46 10,-26 -24,-88" fill={roof.shadow} stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="-22,-90 48,-64 68,-47 10,-29" fill={roof.top} stroke={roof.stroke} strokeWidth="2.5" strokeLinejoin="round" />
          {/* Shingle highlight lines */}
          <path d="M-12,-76 L46,-54 M-2,-60 L56,-39 M4,-46 L62,-28" stroke={roof.highlight} strokeWidth="1.5" opacity="0.55" />
          {/* Crisp snow cap on roof in Winter theme */}
          {isWinter && (
            <g pointerEvents="none">
              <polygon points="-22,-91 48,-65 70,-47 58,-47 36,-58 -14,-78" fill="#f8fafc" opacity="0.94" />
              <path d="M-63,-52 L-24,-92 L13,-29" fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.92" />
            </g>
          )}
          {/* Left front roof fascia trim */}
          <path d="M-64,-52 L-24,-92 L14,-28" fill="none" stroke="#fef3c7" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-64,-52 L-24,-92 L14,-28" fill="none" stroke={roof.stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Hayloft window (lights up warmly at night) */}
          {isNight && (
            <ellipse cx="-25" cy="-64" rx="18" ry="15" fill="rgba(253,224,71,0.32)" pointerEvents="none" />
          )}
          <rect x="-34" y="-66" width="18" height="16" rx="2" fill={isNight ? '#fde047' : '#431407'} stroke="#fef3c7" strokeWidth="3" transform="skewY(18)" />
          {/* White cross-braced barn doors */}
          <polygon points="-40,-1 -10,10 -10,-24 -40,-35" fill="#7f1d1d" stroke="#fef3c7" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="-40" y1="-35" x2="-10" y2="10" stroke="#fef3c7" strokeWidth="3" />
          <line x1="-10" y1="-24" x2="-40" y2="-1" stroke="#fef3c7" strokeWidth="3" />
          {/* Porch lantern glowing warmly around the main house at night */}
          <g transform="translate(-48, -22)" pointerEvents="none">
            {isNight && (
              <circle cx="0" cy="4" r="24" fill="rgba(253,224,71,0.28)" />
            )}
            <line x1="0" y1="-4" x2="0" y2="2" stroke="#451a03" strokeWidth="2" />
            <rect x="-4" y="2" width="8" height="9" rx="2.5" fill={isNight ? '#fef08a' : '#fed7aa'} stroke="#78350f" strokeWidth="1.5" />
          </g>
          <g transform="translate(-2, -4)" pointerEvents="none">
            {isNight && (
              <circle cx="0" cy="4" r="24" fill="rgba(253,224,71,0.28)" />
            )}
            <line x1="0" y1="-4" x2="0" y2="2" stroke="#451a03" strokeWidth="2" />
            <rect x="-4" y="2" width="8" height="9" rx="2.5" fill={isNight ? '#fef08a' : '#fed7aa'} stroke="#78350f" strokeWidth="1.5" />
          </g>
          {/* Side windows (bright warm glow at night) */}
          {isNight && (
            <ellipse cx="36" cy="-17" rx="22" ry="16" fill="rgba(253,224,71,0.32)" pointerEvents="none" />
          )}
          <polygon points="24,-20 48,-30 48,-14 24,-4" fill={isNight ? '#fde047' : '#fef08a'} stroke="#fef3c7" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}
      {(onClick || editorActive) && (
        <MapProximityLabel
          text="🏠 Nhà của tôi"
          x={-6}
          y={sprite ? -156 : -132}
          zoom={zoom}
          isHovered={isHovered && !hideLabel}
          editorActive={editorActive}
        />
      )}
    </g>
  );
};

// Grounded Cartoon Stone Wishing Well (uses PNG sprite if available, SVG fallback intact)
const WishingWell: React.FC<{ x: number; y: number; isWinter?: boolean }> = ({ x, y, isWinter = false }) => {
  const sprite = getMapSprite('well');
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="2" rx={sprite ? 26 : 28} ry={sprite ? 9 : 10} fill="rgba(0,0,0,0.2)" />
      {sprite ? (
        <MapSprite
          spriteKey="well"
          width={86}
          filter={isWinter ? 'brightness(1.06) saturate(0.86)' : undefined}
        />
      ) : (
        <>
          {/* Stone cylinder base */}
          <path d="M-21 -12 V2 C-21 10 21 10 21 2 V-12 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2.6" />
          <ellipse cx="0" cy="-12" rx="21" ry="9" fill="#64748b" stroke="#334155" strokeWidth="2.6" />
          <ellipse cx="0" cy="-11" rx="15" ry="5.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.6" />
          {/* Stone joints */}
          <path d="M-20 -4 C-8 3 8 3 20 -4 M-8 -6 V4 M8 -5 V5" stroke="#475569" strokeWidth="1.8" fill="none" />
          {/* Wooden support posts */}
          <rect x="-19" y="-44" width="5.5" height="34" rx="1.5" fill="#9c602e" stroke="#4a2810" strokeWidth="2.2" />
          <rect x="13.5" y="-44" width="5.5" height="34" rx="1.5" fill="#9c602e" stroke="#4a2810" strokeWidth="2.2" />
          {/* Rope & tiny bucket */}
          <line x1="0" y1="-44" x2="0" y2="-22" stroke="#d97706" strokeWidth="2" />
          <path d="M-5 -24 H5 L4 -17 H-4 Z" fill="#b45309" stroke="#451a03" strokeWidth="1.8" />
          {/* Pitched roof */}
          <polygon points="-29,-38 0,-56 29,-38 22,-34 0,-46 -22,-34" fill="#c2410c" stroke="#451a03" strokeWidth="2.5" strokeLinejoin="round" />
          {isWinter ? (
            <path d="M-27,-39 L0,-56 L27,-39" fill="none" stroke="#f8fafc" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
          ) : (
            <ellipse cx="-8" cy="-46" rx="7" ry="2.2" fill="#fdba74" opacity="0.55" transform="rotate(-26 -8 -46)" />
          )}
        </>
      )}
    </g>
  );
};

// Small Festive Christmas Tree with Blinking Lights (Winter theme)
const MiniChristmasTree: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 0.88 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="4" rx="22" ry="8.5" fill="rgba(0,0,0,0.25)" />
    {/* Trunk */}
    <rect x="-5" y="-8" width="10" height="12" rx="1.5" fill="#78350f" stroke="#451a03" strokeWidth="2" />
    {/* Tiered pine branches */}
    <polygon points="-24,-6 0,-34 24,-6" fill="#15803d" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
    <polygon points="-19,-22 0,-50 19,-22" fill="#16a34a" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
    <polygon points="-13,-38 0,-64 13,-38" fill="#22c55e" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
    {/* Delicate snow tips */}
    <path d="M-22,-7 L-14,-11 M12,-11 L22,-7 M-17,-23 L-10,-26 M10,-26 L17,-23" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    {/* Gold Star Topper */}
    <polygon points="0,-73 2.5,-66.5 9.5,-66.5 4,-62.2 6,-55.8 0,-59.8 -6,-55.8 -4,-62.2 -9.5,-66.5 -2.5,-66.5" fill="#facc15" stroke="#854d0e" strokeWidth="1.4" strokeLinejoin="round" />
    {/* Blinking Ornaments / Fairy Lights */}
    <circle cx="-9" cy="-14" r="3" fill="#ef4444" className="animate-bulb-blink" />
    <circle cx="8" cy="-13" r="3" fill="#facc15" className="animate-bulb-blink" style={{ animationDelay: '0.4s' }} />
    <circle cx="0" cy="-21" r="2.8" fill="#38bdf8" className="animate-bulb-blink" style={{ animationDelay: '0.8s' }} />
    <circle cx="-7" cy="-31" r="2.8" fill="#facc15" className="animate-bulb-blink" style={{ animationDelay: '0.6s' }} />
    <circle cx="7" cy="-30" r="2.8" fill="#ef4444" className="animate-bulb-blink" style={{ animationDelay: '0.2s' }} />
    <circle cx="0" cy="-46" r="2.6" fill="#fde047" className="animate-bulb-blink" style={{ animationDelay: '1.0s' }} />
  </g>
);

// Swaying Red Tet Lantern (Spring/Tet theme)
const RedLantern: React.FC<{ x: number; y: number; delay?: string }> = ({ x, y, delay = '0s' }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Small wooden hook bracket */}
    <line x1="0" y1="0" x2="0" y2="6" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
    <g className="animate-lantern-sway" style={{ animationDelay: delay }}>
      {/* Soft warm lantern halo */}
      <circle cx="0" cy="18" r="14" fill="rgba(251,146,60,0.28)" />
      {/* Gold top cap */}
      <rect x="-4.5" y="6" width="9" height="3.2" rx="1" fill="#facc15" stroke="#713f12" strokeWidth="1.2" />
      {/* Plump red body */}
      <ellipse cx="0" cy="18" rx="9" ry="10.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
      <ellipse cx="-2.5" cy="16" rx="2.5" ry="6" fill="#f87171" opacity="0.55" />
      <line x1="-8.5" y1="18" x2="8.5" y2="18" stroke="#facc15" strokeWidth="1.1" opacity="0.7" />
      {/* Gold bottom cap + tassel */}
      <rect x="-4" y="27.5" width="8" height="3" rx="1" fill="#facc15" stroke="#713f12" strokeWidth="1.1" />
      <line x1="0" y1="30.5" x2="0" y2="39" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="0" cy="39.5" r="1.8" fill="#fde047" />
    </g>
  </g>
);

// Grounded Wildflower Tuft
const FlowerTuft: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = '#fef08a' }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx="0" cy="1" rx="10" ry="4" fill="rgba(42,60,22,0.16)" />
    <path d="M-7 0 Q-9 -8 -4 -10 Q-2 -6 -2 0 M0 0 Q0 -11 4 -12 Q5 -7 3 0 M4 0 Q8 -7 11 -8 Q10 -4 6 0" fill="#2cb354" stroke="#1e6b32" strokeWidth="1.2" strokeLinejoin="round" />
    <circle cx="-5" cy="-10" r="3" fill={color} stroke="#9c7a3c" strokeWidth="0.9" />
    <circle cx="4" cy="-12" r="2.7" fill="#fffdf7" stroke="#9c7a3c" strokeWidth="0.9" />
    <circle cx="4" cy="-12" r="1.1" fill="#facc15" />
  </g>
);

// Delicate Soft Grass Blades for meadow continuity
const SoftGrassTuft: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path
      d="M-6 0 Q-8 -7 -10 -10 M-2 0 Q-1 -9 0 -13 M3 0 Q5 -8 8 -11"
      fill="none"
      stroke="#2d943c"
      strokeWidth="2.1"
      strokeLinecap="round"
      opacity="0.72"
    />
  </g>
);

// Cute Straw Scarecrow standing guard beside the crop yard (PNG sprite + SVG fallback)
const Scarecrow: React.FC<{ x: number; y: number; isWinter?: boolean }> = ({ x, y, isWinter = false }) => {
  const sprite = getMapSprite('scarecrow');
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="2" rx="18" ry="6.5" fill="rgba(48,32,12,0.2)" />
      {sprite ? (
        <MapSprite
          spriteKey="scarecrow"
          width={80}
          filter={isWinter ? 'brightness(1.06) saturate(0.88)' : undefined}
        />
      ) : (
        <>
          {/* Wooden cross post */}
          <rect x="-2.8" y="-44" width="5.6" height="46" rx="1.8" fill="#a66f38" stroke="#683e1d" strokeWidth="1.3" />
          <rect x="-22" y="-34" width="44" height="4.8" rx="2" fill="#b87b42" stroke="#683e1d" strokeWidth="1.2" />
          {/* Straw wisps sticking out of sleeves */}
          <path d="M-22 -33 l-6 -3 M-22 -31 l-7 1 M22 -33 l6 -3 M22 -31 l7 1" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cozy patched denim overalls & orange shirt */}
          <path d="M-11 -34 H11 L13 -16 H-13 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="-9" y="-22" width="18" height="10" rx="2" fill="#3b82f6" stroke="#1e40af" strokeWidth="1.2" />
          <rect x="-6" y="-29" width="4" height="8" rx="1" fill="#3b82f6" />
          <rect x="2" y="-29" width="4" height="8" rx="1" fill="#3b82f6" />
          {/* Straw patch under head */}
          <path d="M-7 -35 l-4 4 M7 -35 l4 4 M-3 -35 l-2 5 M3 -35 l2 5" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          {/* Smiling burlap head */}
          <circle cx="0" cy="-42" r="8.8" fill="#f3d5a5" stroke="#a67c52" strokeWidth="1.3" />
          <circle cx="-3" cy="-43.5" r="1.2" fill="#451a03" />
          <circle cx="3" cy="-43.5" r="1.2" fill="#451a03" />
          <path d="M-3 -39.5 Q0 -36.5 3 -39.5" stroke="#7c4a21" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          {/* Pointed straw hat */}
          <ellipse cx="0" cy="-49" rx="15" ry="4" fill="#d9a13b" stroke="#8c5a18" strokeWidth="1.2" />
          <path d="M-8 -49 L-2 -63 Q0 -66 3 -63 L8 -49 Z" fill="#f3c65f" stroke="#8c5a18" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="-8.5" y="-51" width="17" height="3" rx="1" fill="#dc2626" />
          {isWinter && (
            <path d="M-12 -49 Q0 -55 12 -49" fill="none" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
          )}
        </>
      )}
    </g>
  );
};

// Wooden Wheelbarrow heaped with golden hay beside the Livestock Pen (~0.9x farmer height)
const HayWheelbarrow: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const sprite = getMapSprite('hayCart');
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="4" rx={sprite ? 26 : 22} ry={sprite ? 8.5 : 7} fill="rgba(48,32,12,0.22)" />
      {sprite ? (
        <MapSprite spriteKey="hayCart" width={72} />
      ) : (
        <>
          {/* Rear wooden legs */}
          <line x1="6" y1="-2" x2="8" y2="5" stroke="#683e1d" strokeWidth="3" strokeLinecap="round" />
          <line x1="-2" y1="-2" x2="-4" y2="5" stroke="#683e1d" strokeWidth="3" strokeLinecap="round" />
          {/* Wooden handles */}
          <line x1="-18" y1="-10" x2="22" y2="-13" stroke="#8f5b2d" strokeWidth="3.2" strokeLinecap="round" />
          {/* Front wooden wheel */}
          <circle cx="-18" cy="-1" r="7.2" fill="#8f5b2d" stroke="#5e3a1a" strokeWidth="1.5" />
          <circle cx="-18" cy="-1" r="2.6" fill="#d9a067" />
          {/* Rounded golden hay mound */}
          <ellipse cx="0" cy="-14" rx="14" ry="8.5" fill="#facc15" stroke="#b58316" strokeWidth="1.2" />
          <path d="M-8 -16 l5 -3 M1 -17 l6 -2 M-5 -12 l8 -1 M4 -12 l5 -3" stroke="#fef9c3" strokeWidth="1.5" strokeLinecap="round" />
          {/* Wooden bucket bed */}
          <polygon points="-14,-13 13,-13 9,-1 -10,-1" fill="#c88d50" stroke="#683e1d" strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="-12" y1="-7" x2="11" y2="-7" stroke="#8f5b2d" strokeWidth="1" opacity="0.6" />
        </>
      )}
    </g>
  );
};

// Cozy Slatted Wooden Garden Bench (~0.85x farmer height)
const GardenBench: React.FC<{ x: number; y: number; isWinter?: boolean }> = ({ x, y, isWinter = false }) => {
  const sprite = getMapSprite('bench');
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="4" rx={sprite ? 28 : 26} ry="8" fill="rgba(48,32,12,0.2)" />
      {sprite ? (
        <MapSprite
          spriteKey="bench"
          width={72}
          filter={isWinter ? 'brightness(1.06) saturate(0.84)' : undefined}
        />
      ) : (
        <>
          {/* Support legs */}
          <rect x="-18" y="-12" width="4.5" height="16" rx="1.2" fill="#683e1d" />
          <rect x="13.5" y="-12" width="4.5" height="16" rx="1.2" fill="#683e1d" />
          {/* Backrest slats */}
          <rect x="-22" y="-22" width="44" height="5.5" rx="2" fill="#d49558" stroke="#70431d" strokeWidth="1.2" />
          <rect x="-22" y="-15" width="44" height="5" rx="2" fill="#c48347" stroke="#70431d" strokeWidth="1.1" />
          {/* Seat */}
          <polygon points="-24,-6 24,-6 20,-1 -20,-1" fill="#e0a66c" stroke="#70431d" strokeWidth="1.3" strokeLinejoin="round" />
          {isWinter && (
            <path d="M-21 -22 H21" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" opacity="0.92" />
          )}
        </>
      )}
    </g>
  );
};

// Wooden Garden Lantern Post with warm radial glow at Night! (PNG sprite + SVG fallback)
const GardenLantern: React.FC<{ x: number; y: number; isNight: boolean; isSunset?: boolean }> = ({
  x,
  y,
  isNight,
  isSunset = false,
}) => {
  const lit = isNight || isSunset;
  const sprite = getMapSprite('lantern');
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Ground warm radial light pool at Night/Sunset */}
      {lit && (
        <ellipse
          cx="4"
          cy="2"
          rx={isNight ? 78 : 48}
          ry={isNight ? 36 : 22}
          fill="url(#lanternGroundGlow)"
          opacity={isNight ? 0.85 : 0.42}
          pointerEvents="none"
        />
      )}
      <ellipse cx="0" cy="2" rx="9" ry="3.6" fill="rgba(48,32,12,0.24)" />
      {sprite ? (
        <MapSprite spriteKey="lantern" width={66} />
      ) : (
        <>
          {/* Wooden vertical post + hanging arm */}
          <rect x="-2.4" y="-44" width="4.8" height="46" rx="1.6" fill="#8f5b2d" stroke="#5e3a1a" strokeWidth="1.2" />
          <path d="M0 -42 H12" stroke="#8f5b2d" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M2 -34 L9 -42" stroke="#70431d" strokeWidth="2.2" strokeLinecap="round" />
          {/* Lantern halo in Night/Sunset */}
          {lit && (
            <circle
              cx="11"
              cy="-31"
              r={isNight ? 34 : 20}
              fill="url(#lanternBulbGlow)"
              opacity={isNight ? 0.9 : 0.5}
            />
          )}
          {/* Lantern body */}
          <line x1="11" y1="-41" x2="11" y2="-36" stroke="#5e3a1a" strokeWidth="1.2" />
          <polygon points="5,-35 17,-35 14,-39 8,-39" fill="#683e1d" />
          <rect
            x="6.5"
            y="-35"
            width="9"
            height="10"
            rx="2"
            fill={lit ? '#fef08a' : '#fef3c7'}
            stroke="#70431d"
            strokeWidth="1.2"
          />
          {lit && <circle cx="11" cy="-30" r="2.6" fill="#ffffff" opacity="0.9" />}
          <rect x="6" y="-25.5" width="10" height="2.4" rx="1" fill="#683e1d" />
        </>
      )}
    </g>
  );
};

export const CozyFarmView: React.FC<CozyFarmViewProps> = ({
  isActive = true,
  plots,
  animals,
  fishPond,
  pondCapacity = 6,
  guardDog,
  ownedPets,
  petFollowsOwner = false,
  followingPetId,
  guardingPetId,
  petShop,
  activePetId,
  processingJob,
  factoryLevel = 1,
  factoryQueue = [],
  inventory,
  playerLevel,
  playerCoins,
  playerGems,
  onCollectRestaurantCoins,
  visitingFriend = null,
  onLeaveFriend,
  onHelpFriendPlot,
  onStealFriendPlot,
  friendPondCleanRemaining = 3,
  onCleanFriendPond,
  friendBubbleStealRemaining = 3,
  onStealFriendBubble,
  friendIntruderHelpRemaining = 3,
  onChaseFriendIntruder,
  remainingFishBreedsToday = 2,
  onCoBreedFishFriend,
  myAnimals = [],
  feedInventory = {},
  friendBarnHelpRemaining = 3,
  getRemainingBreeds,
  onHelpFriendBarn,
  onCoBreedFriend,
  onTillPlot,
  onPlant,
  onWater: _onWater,
  onCarePlot,
  onHarvest,
  onConsumeEnergy,
  playerEnergy,
  onUnlockPlot,
  onUpgradeSoil,
  onHarvestAll,
  onCareAll,
  onPlantAll,
  onOpenAnimals,
  onOpenPond,
  onOpenDog,
  onOpenHouse,
  onOpenMill,
  canCheckIn = false,
  canSpinWheel = false,
  onOpenCheckIn,
  readyOrdersCount = 0,
  onOpenOrders,
  onOpenCollection,
  claimableCollectionCount = 0,
  avatarConfig = DEFAULT_AVATAR_CONFIG,
  equippedOutfit,
  onOpenAvatarEditor,
  onOpenShop,
  onOpenPetShop,
  onOpenLeaderboard,
  claimedForageIds = [],
  onClaimForage,
  onOpenEvents,
  isWeekend = false,
  activeMiniEvent = null,
  onOpenMerchant,
  onClaimGiftBox,
  decorations,
  weather,
  surpriseVisitor = null,
  socialPulseItems = [],
  onUpdateDecoration,
  onClaimSurpriseVisitor,
  onVisitFriendById,
  userId,
  onLogout,
  onShowToast,
}) => {
  const isVisiting = Boolean(visitingFriend);
  const AUTO_BUTTONS_UNLOCK_LEVEL = 40;
  const autoToolsLocked = playerLevel < AUTO_BUTTONS_UNLOCK_LEVEL;
  const notifyAutoToolsLocked = () => {
    soundService.playClick();
    onShowToast('Cần đạt Cấp 40 để mở khóa tính năng tự động này!', 'info');
  };
  const ZONE_UNLOCK_LEVELS = {
    livestockPen: 10,
    fishPond: 20,
    petHouse: 20,
    processingMill: 30,
    restaurant: 40,
  } as const;
  const livestockLocked = !isVisiting && playerLevel < ZONE_UNLOCK_LEVELS.livestockPen;
  const pondLocked = !isVisiting && playerLevel < ZONE_UNLOCK_LEVELS.fishPond;
  const petHouseLocked = !isVisiting && playerLevel < ZONE_UNLOCK_LEVELS.petHouse;
  const millLocked = !isVisiting && playerLevel < ZONE_UNLOCK_LEVELS.processingMill;
  const restaurantLocked = !isVisiting && playerLevel < ZONE_UNLOCK_LEVELS.restaurant;
  const notifyZoneLocked = (level: number, zoneName: string) => {
    soundService.playClick();
    onShowToast(`Cần đạt Cấp ${level} để mở khóa ${zoneName}!`, 'info');
  };
  const renderZoneLockBadge = (cx: number, cy: number, reqLevel: number) => (
    <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
      <rect
        x="-44"
        y="-13"
        width="88"
        height="26"
        rx="13"
        fill="#fffaf0"
        stroke="#6c4732"
        strokeWidth="2"
      />
      <text
        x="0"
        y="4"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="900"
        fill="#7c2d12"
      >
        {`🔒 Cấp ${reqLevel}`}
      </text>
    </g>
  );
  const [isSheetAdmin, setIsSheetAdmin] = useState<boolean>(false);
  const [mapLayout, setMapLayout] = useState<MapLayoutConfig>(DEFAULT_MAP_LAYOUT);
  const mapLayoutRef = React.useRef<MapLayoutConfig>(DEFAULT_MAP_LAYOUT);
  mapLayoutRef.current = mapLayout;
const [showRestaurant, setShowRestaurant] = useState(false);
const [restaurantPendingCoins, setRestaurantPendingCoins] = useState(120);
  // Admin editor UI state (strictly inert when !isSheetAdmin || isVisiting)
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editorMode, setEditorMode] = useState<AdminEditorMode>('select');
  const [selectedMapId, setSelectedMapId] = useState<string | null>('fishPond');
  const [addSpriteKey, setAddSpriteKey] = useState<MapSpriteKey>('pineTree');
  const [historyPast, setHistoryPast] = useState<MapLayoutConfig[]>([]);
  const [historyFuture, setHistoryFuture] = useState<MapLayoutConfig[]>([]);

  const itemDragRef = React.useRef<{
    pointerId: number;
    id: string;
    startClientX: number;
    startClientY: number;
    startWorldX: number;
    startWorldY: number;
    defaultX: number;
    defaultY: number;
    beforeSnapshot: MapLayoutConfig;
    moved: boolean;
  } | null>(null);

  const isEditorInteractive = isSheetAdmin && !isVisiting && isEditorOpen;

  const persistAdminDraft = React.useCallback((layoutToSave: MapLayoutConfig) => {
    if (!isSheetAdmin) return;
    try {
      localStorage.setItem(MAP_LAYOUT_DRAFT_KEY, JSON.stringify(layoutToSave));
    } catch {
      // ignore storage errors
    }
  }, [isSheetAdmin]);

  const commitMapLayout = React.useCallback((next: MapLayoutConfig, recordHistory = true) => {
    const clean = sanitizeMapLayout(next);
    if (recordHistory) {
      const prevSnap = cloneMapLayout(mapLayoutRef.current);
      setHistoryPast(past => [...past.slice(-39), prevSnap]);
      setHistoryFuture([]);
    }
    mapLayoutRef.current = clean;
    setMapLayout(clean);
    persistAdminDraft(clean);
  }, [persistAdminDraft]);

  const handleUndoLayout = React.useCallback(() => {
    setHistoryPast(past => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      const curSnap = cloneMapLayout(mapLayoutRef.current);
      setHistoryFuture(fut => [...fut.slice(-39), curSnap]);
      mapLayoutRef.current = previous;
      setMapLayout(previous);
      return past.slice(0, -1);
    });
  }, []);

  const handleRedoLayout = React.useCallback(() => {
    setHistoryFuture(fut => {
      if (fut.length === 0) return fut;
      const next = fut[fut.length - 1];
      const curSnap = cloneMapLayout(mapLayoutRef.current);
      setHistoryPast(past => [...past.slice(-39), curSnap]);
      mapLayoutRef.current = next;
      setMapLayout(next);
      return fut.slice(0, -1);
    });
  }, []);

  const handleToggleHiddenItem = React.useCallback((id: string) => {
    const next = cloneMapLayout(mapLayoutRef.current);
    const set = new Set(next.hiddenIds);
    if (set.has(id)) {
      set.delete(id);
    } else {
      set.add(id);
    }
    next.hiddenIds = Array.from(set);
    commitMapLayout(next, true);
  }, [commitMapLayout]);

  const handleDeleteCustomItem = React.useCallback((id: string) => {
    const next = cloneMapLayout(mapLayoutRef.current);
    next.customItems = next.customItems.filter(c => c.id !== id);
    next.hiddenIds = next.hiddenIds.filter(h => h !== id);
    commitMapLayout(next, true);
    setSelectedMapId(prev => (prev === id ? null : prev));
  }, [commitMapLayout]);

  const handleResetSingleOverride = React.useCallback((id: string) => {
    const next = cloneMapLayout(mapLayoutRef.current);
    delete next.overrides[id];
    commitMapLayout(next, true);
  }, [commitMapLayout]);

  const farmDefaultItems = React.useMemo<EditableDefaultItemMeta[]>(() => [
    { id: 'orderBoard', label: 'Bảng đơn hàng', icon: '📋', category: 'Quảng trường', x: WORLD_LANDMARKS.orderBoard.x, y: WORLD_LANDMARKS.orderBoard.y, scaleX: 1, scaleY: 1, zIndex: 18, group: 'farm' },
    { id: 'barn', label: 'Nhà chính / Nhà kho', icon: '🏠', category: 'Công trình', x: FARM_OX + 188, y: FARM_OY + 164, scaleX: 1, scaleY: 1, zIndex: 20, group: 'farm' },
    { id: 'tree_nw_0', label: 'Cây tròn NW 1', icon: '🌳', category: 'Rừng & Cây', x: FARM_OX - 85, y: FARM_OY - 55, scaleX: 0.92, scaleY: 0.92, zIndex: 18, group: 'farm' },
    { id: 'tree_nw_1', label: 'Cây tròn NW 2', icon: '🌳', category: 'Rừng & Cây', x: FARM_OX - 5, y: FARM_OY - 85, scaleX: 0.84, scaleY: 0.84, zIndex: 18, group: 'farm' },
    { id: 'tree_pond_0', label: 'Cây tròn bờ Ao 1', icon: '🌳', category: 'Rừng & Cây', x: FARM_OX - 510, y: FARM_OY + 380, scaleX: 0.94, scaleY: 0.94, zIndex: 18, group: 'farm' },
    { id: 'tree_pond_1', label: 'Cây tròn bờ Ao 2', icon: '🌳', category: 'Rừng & Cây', x: FARM_OX - 445, y: FARM_OY + 455, scaleX: 0.88, scaleY: 0.88, zIndex: 18, group: 'farm' },
    { id: 'tree_pond_2', label: 'Cây tròn bờ Ao 3', icon: '🌳', category: 'Rừng & Cây', x: FARM_OX - 435, y: FARM_OY + 255, scaleX: 0.9, scaleY: 0.9, zIndex: 18, group: 'farm' },
    { id: 'tree_se_0', label: 'Cây tròn SE 1', icon: '🌳', category: 'Rừng & Cây', x: FARM_OX + 1100, y: FARM_OY + 535, scaleX: 0.86, scaleY: 0.86, zIndex: 26, group: 'farm' },
    { id: 'tree_se_1', label: 'Cây tròn SE 2', icon: '🌳', category: 'Rừng & Cây', x: FARM_OX + 1175, y: FARM_OY + 565, scaleX: 0.78, scaleY: 0.78, zIndex: 26, group: 'farm' },
    { id: 'well_0', label: 'Giếng nước', icon: '🪣', category: 'Trang trí', x: FARM_OX + 45, y: FARM_OY + 255, scaleX: 1, scaleY: 1, zIndex: 20, group: 'farm' },
    { id: 'scarecrow_0', label: 'Bù nhìn', icon: '🧑‍🌾', category: 'Trang trí', x: FARM_OX + 440, y: FARM_OY + 96, scaleX: 1, scaleY: 1, zIndex: 20, group: 'farm' },
    { id: 'wheelbarrow_0', label: 'Xe rơm', icon: '🧺', category: 'Trang trí', x: FARM_OX + 1125, y: FARM_OY + 215, scaleX: 1, scaleY: 1, zIndex: 20, group: 'farm' },
    { id: 'bench_0', label: 'Ghế gỗ vườn 1', icon: '🪑', category: 'Trang trí', x: FARM_OX + 140, y: FARM_OY + 565, scaleX: 1, scaleY: 1, zIndex: 22, group: 'farm' },
    { id: 'bench_1', label: 'Ghế gỗ vườn 2', icon: '🪑', category: 'Trang trí', x: FARM_OX + 575, y: FARM_OY + 435, scaleX: 1, scaleY: 1, zIndex: 22, group: 'farm' },
    { id: 'gardenLantern_0', label: 'Đèn lồng vườn 1', icon: '🏮', category: 'Trang trí', x: FARM_OX + 696, y: FARM_OY + 294, scaleX: 1, scaleY: 1, zIndex: 22, group: 'farm' },
    { id: 'gardenLantern_1', label: 'Đèn lồng vườn 2', icon: '🏮', category: 'Trang trí', x: FARM_OX + 494, y: FARM_OY + 412, scaleX: 1, scaleY: 1, zIndex: 22, group: 'farm' },
    { id: 'gardenLantern_2', label: 'Đèn lồng vườn 3', icon: '🏮', category: 'Trang trí', x: FARM_OX + 1252, y: FARM_OY + 422, scaleX: 1, scaleY: 1, zIndex: 22, group: 'farm' },
    { id: 'gardenLantern_3', label: 'Đèn lồng vườn 4', icon: '🏮', category: 'Trang trí', x: FARM_OX + 1388, y: FARM_OY + 422, scaleX: 1, scaleY: 1, zIndex: 22, group: 'farm' },
    { id: 'grass_0', label: 'Bụi cỏ 1', icon: '🌿', category: 'Trang trí', x: FARM_OX + 72, y: FARM_OY + 268, scaleX: 0.95, scaleY: 0.95, zIndex: 14, group: 'farm' },
    { id: 'grass_1', label: 'Bụi cỏ 2', icon: '🌿', category: 'Trang trí', x: FARM_OX + 598, y: FARM_OY + 412, scaleX: 0.9, scaleY: 0.9, zIndex: 14, group: 'farm' },
    { id: 'grass_2', label: 'Bụi cỏ 3', icon: '🌿', category: 'Trang trí', x: FARM_OX - 60, y: FARM_OY + 588, scaleX: 0.95, scaleY: 0.95, zIndex: 14, group: 'farm' },
    { id: 'grass_3', label: 'Bụi cỏ 4', icon: '🌿', category: 'Trang trí', x: FARM_OX + 1152, y: FARM_OY + 232, scaleX: 0.92, scaleY: 0.92, zIndex: 14, group: 'farm' },
    { id: 'flower_0', label: 'Bụi hoa 1', icon: '🌼', category: 'Trang trí', x: FARM_OX + 22, y: FARM_OY + 272, scaleX: 1, scaleY: 1, zIndex: 15, group: 'farm' },
    { id: 'flower_1', label: 'Bụi hoa 2', icon: '🌸', category: 'Trang trí', x: FARM_OX + 412, y: FARM_OY + 108, scaleX: 1, scaleY: 1, zIndex: 15, group: 'farm' },
    { id: 'flower_2', label: 'Bụi hoa 3', icon: '🌸', category: 'Trang trí', x: FARM_OX - 415, y: FARM_OY + 420, scaleX: 1, scaleY: 1, zIndex: 15, group: 'farm' },
    { id: 'flower_3', label: 'Bụi hoa 4', icon: '🌼', category: 'Trang trí', x: FARM_OX - 395, y: FARM_OY + 510, scaleX: 1, scaleY: 1, zIndex: 15, group: 'farm' },
    { id: 'flower_4', label: 'Bụi hoa 5', icon: '💐', category: 'Trang trí', x: FARM_OX + 65, y: FARM_OY + 555, scaleX: 1, scaleY: 1, zIndex: 15, group: 'farm' },
    { id: 'flower_5', label: 'Bụi hoa 6', icon: '🌼', category: 'Trang trí', x: FARM_OX + 1412, y: FARM_OY + 410, scaleX: 1, scaleY: 1, zIndex: 15, group: 'farm' },
    { id: 'xmasTree_0', label: 'Cây thông Noel', icon: '🎄', category: 'Trang trí', x: FARM_OX + 102, y: FARM_OY + 214, scaleX: 0.85, scaleY: 0.85, zIndex: 21, group: 'farm' },
  ], []);

  const allDefaultItems = React.useMemo<EditableDefaultItemMeta[]>(
    () => [...SCENERY_DEFAULT_ITEMS, ...farmDefaultItems],
    [farmDefaultItems]
  );

  // Keyboard Undo / Redo for Admin editor
  useEffect(() => {
    if (!isEditorInteractive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedoLayout();
        else handleUndoLayout();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedoLayout();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditorInteractive, handleUndoLayout, handleRedoLayout]);

  const handleEditorItemPointerDown = React.useCallback(
    (fallbackId: string, fallbackDefX: number, fallbackDefY: number, e: React.PointerEvent<SVGGElement>) => {
      if (!isEditorInteractive) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      // Priority selection: inspect all stacked [data-map-item-id] elements at the click point
      // so small props (scarecrow, well, pine, flower, grass, custom sprites, etc.) ALWAYS win
      // over large background clusters (farmGrid, livestockPen, fishPond, barn, shops...).
      const LARGE_CLUSTER_IDS = new Set([
        'farmGrid',
        'livestockPen',
        'fishPond',
        'petHouse',
        'processingMill',
        'restaurant',
        'barn',
        'beachPier',
        'englishSchool',
        'seedShop',
        'fashionShop',
        'fountain',
      ]);

      let id = fallbackId;
      let defaultX = fallbackDefX;
      let defaultY = fallbackDefY;

      if (typeof document.elementsFromPoint === 'function') {
        const stacked = document.elementsFromPoint(e.clientX, e.clientY);
        const candidates: Array<{ id: string; isLarge: boolean; area: number; order: number }> = [];
        const seen = new Set<string>();
        stacked.forEach((el, order) => {
          const host = el.closest?.('[data-map-item-id]') as Element | null;
          const cid = host?.getAttribute('data-map-item-id');
          if (!cid || seen.has(cid)) return;
          seen.add(cid);
          const rect = host?.getBoundingClientRect();
          const area = rect ? Math.max(1, rect.width * rect.height) : 999999;
          candidates.push({ id: cid, isLarge: LARGE_CLUSTER_IDS.has(cid), area, order });
        });
        if (candidates.length > 0) {
          candidates.sort((a, b) => {
            if (a.isLarge !== b.isLarge) return a.isLarge ? 1 : -1;
            if (Math.abs(a.area - b.area) > 600) return a.area - b.area;
            return a.order - b.order;
          });
          const bestId = candidates[0].id;
          if (bestId !== fallbackId) {
            id = bestId;
            if (isMapLayoutClusterKey(bestId)) {
              const defEntry = getDefaultClusterEntry(bestId);
              defaultX = defEntry.x;
              defaultY = defEntry.y;
            } else {
              const customMatch = mapLayoutRef.current.customItems.find(c => c.id === bestId);
              if (customMatch) {
                defaultX = customMatch.x;
                defaultY = customMatch.y;
              } else {
                const defMeta = allDefaultItems.find(m => m.id === bestId);
                if (defMeta) {
                  defaultX = defMeta.x;
                  defaultY = defMeta.y;
                }
              }
            }
          }
        }
      }

      // In delete mode: remove custom item immediately or soft-hide default/core item
      if (editorMode === 'delete') {
        e.preventDefault();
        const isCustom = mapLayoutRef.current.customItems.some(c => c.id === id);
        if (isCustom) {
          handleDeleteCustomItem(id);
          onShowToast(`Đã xóa item ${id}.`, 'info');
        } else {
          handleToggleHiddenItem(id);
          onShowToast(`Đã ẩn ${id} (có thể khôi phục ở tab Layer hoặc Undo).`, 'info');
        }
        return;
      }

      if (editorMode !== 'select') return;
      e.preventDefault();
      setSelectedMapId(id);

      const cur = mapLayoutRef.current;
      let startWorldX = defaultX;
      let startWorldY = defaultY;
      if (isMapLayoutClusterKey(id)) {
        const entry = getClusterEntry(cur, id);
        startWorldX = entry.x;
        startWorldY = entry.y;
      } else {
        const custom = cur.customItems.find(c => c.id === id);
        if (custom) {
          startWorldX = custom.x;
          startWorldY = custom.y;
        } else {
          const ov = cur.overrides[id];
          startWorldX = ov?.x ?? defaultX;
          startWorldY = ov?.y ?? defaultY;
        }
      }

      itemDragRef.current = {
        pointerId: e.pointerId,
        id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX,
        startWorldY,
        defaultX,
        defaultY,
        beforeSnapshot: cloneMapLayout(cur),
        moved: false,
      };
      // Prevent viewport pan from claiming this drag
      panStartRef.current = null;
      suppressClickRef.current = true;
    },
    [isEditorInteractive, editorMode, allDefaultItems, handleDeleteCustomItem, handleToggleHiddenItem, onShowToast]
  );

  useEffect(() => {
    let cancelled = false;

    const cleanId = (userId ?? '').trim().toLowerCase();
    const isGuestId = !cleanId || cleanId === 'guest_local';

    const cachedAdmin = isGuestId ? false : readCachedAdminCheck(cleanId);
    if (cachedAdmin === true) {
      setIsSheetAdmin(true);
    } else {
      setIsSheetAdmin(false);
    }

    const loadDraftIfAdmin = (verifiedAdmin: boolean) => {
      if (!verifiedAdmin) return false;
      try {
        const rawDraft = localStorage.getItem(MAP_LAYOUT_DRAFT_KEY);
        if (rawDraft) {
          const parsed = sanitizeMapLayout(rawDraft);
          mapLayoutRef.current = parsed;
          setMapLayout(parsed);
          return true;
        }
      } catch {
        // ignore storage errors
      }
      return false;
    };

    const hydrateLayout = async () => {
      const sheetLayout = await getMapLayoutFromSheet();
      if (cancelled) return;
      if (sheetLayout) {
        mapLayoutRef.current = sheetLayout;
        setMapLayout(sheetLayout);
      }

      if (isGuestId) {
        setIsSheetAdmin(false);
        return;
      }

      const verified = await checkAdminFromSheet(cleanId);
      if (cancelled) return;
      setIsSheetAdmin(verified);
      if (verified) {
        loadDraftIfAdmin(true);
      }
    };

    void hydrateLayout();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const hiddenSet = React.useMemo(() => new Set(mapLayout.hiddenIds), [mapLayout.hiddenIds]);

  const gridCenter = iso(2, 1.5);
  const gridShiftX = mapLayout.farmGrid.x - DEFAULT_MAP_LAYOUT.farmGrid.x;
  const gridShiftY = mapLayout.farmGrid.y - DEFAULT_MAP_LAYOUT.farmGrid.y;
  const gridScaleX = mapLayout.farmGrid.scaleX ?? mapLayout.farmGrid.scale;
  const gridScaleY = mapLayout.farmGrid.scaleY ?? mapLayout.farmGrid.scale;
  const farmGridTransform = `translate(${gridCenter.x + gridShiftX}, ${gridCenter.y + gridShiftY}) scale(${gridScaleX}, ${gridScaleY}) translate(${-gridCenter.x}, ${-gridCenter.y})`;

  const millPos = mapLayout.processingMill;
  const millScaleX = millPos.scaleX ?? millPos.scale;
  const millScaleY = millPos.scaleY ?? millPos.scale;
  const millTransform = `translate(${millPos.x}, ${millPos.y}) scale(${millScaleX}, ${millScaleY}) translate(${-millPos.x}, ${-millPos.y})`;

  const petLocalX = mapLayout.petHouse.x - FARM_OX;
  const petLocalY = mapLayout.petHouse.y - FARM_OY;
  const petScaleX = mapLayout.petHouse.scaleX ?? mapLayout.petHouse.scale;
  const petScaleY = mapLayout.petHouse.scaleY ?? mapLayout.petHouse.scale;
  const petTransform = `translate(${petLocalX}, ${petLocalY}) scale(${petScaleX}, ${petScaleY}) translate(${-petLocalX}, ${-petLocalY})`;

  const pondLocalX = mapLayout.fishPond.x - FARM_OX;
  const pondLocalY = mapLayout.fishPond.y - FARM_OY;
  const pondScaleX = mapLayout.fishPond.scaleX ?? mapLayout.fishPond.scale;
  const pondScaleY = mapLayout.fishPond.scaleY ?? mapLayout.fishPond.scale;
  const pondTransform = `translate(${pondLocalX}, ${pondLocalY}) scale(${pondScaleX}, ${pondScaleY}) translate(${-pondLocalX}, ${-pondLocalY})`;
  const pondFireflyDx = pondLocalX - (DEFAULT_MAP_LAYOUT.fishPond.x - FARM_OX);
  const pondFireflyDy = pondLocalY - (DEFAULT_MAP_LAYOUT.fishPond.y - FARM_OY);

  const penLocalX = mapLayout.livestockPen.x - FARM_OX;
  const penLocalY = mapLayout.livestockPen.y - FARM_OY;
  const penScaleX = mapLayout.livestockPen.scaleX ?? mapLayout.livestockPen.scale;
  const penScaleY = mapLayout.livestockPen.scaleY ?? mapLayout.livestockPen.scale;
  const penTransform = `translate(${penLocalX}, ${penLocalY}) scale(${penScaleX}, ${penScaleY}) translate(${-penLocalX}, ${-penLocalY})`;

  const restaurantEntry = getClusterEntry(mapLayout, 'restaurant');
  const restaurantLocalX = restaurantEntry.x - FARM_OX;
  const restaurantLocalY = restaurantEntry.y - FARM_OY;
  const restaurantScaleX = restaurantEntry.scaleX ?? restaurantEntry.scale;
  const restaurantScaleY = restaurantEntry.scaleY ?? restaurantEntry.scale;
  const restaurantTransform = `translate(${restaurantLocalX}, ${restaurantLocalY}) scale(${restaurantScaleX}, ${restaurantScaleY}) translate(${-restaurantLocalX}, ${-restaurantLocalY})`;

  const renderFarmEditable = (
    id: string,
    label: string,
    defLocalX: number,
    defLocalY: number,
    defScaleX: number,
    defScaleY: number,
    renderInner: () => React.ReactNode,
    highlightR = 34,
    highlightY = -20,
    interactiveInPlay = false
  ) => {
    if (hiddenSet.has(id)) return null;
    const ov = mapLayout.overrides[id];
    const worldDefX = FARM_OX + defLocalX;
    const worldDefY = FARM_OY + defLocalY;
    const lx = ov?.x !== undefined ? ov.x - FARM_OX : defLocalX;
    const ly = ov?.y !== undefined ? ov.y - FARM_OY : defLocalY;
    const sx = ov?.scaleX ?? defScaleX;
    const sy = ov?.scaleY ?? defScaleY;
    const isSel = isEditorInteractive && selectedMapId === id;

    return (
      <g
        key={id}
        data-map-item-id={id}
        transform={`translate(${lx}, ${ly}) scale(${sx}, ${sy})`}
        className={isEditorInteractive ? 'cursor-move' : undefined}
        onPointerDown={
          isEditorInteractive
            ? (e) => {
                e.stopPropagation();
                handleEditorItemPointerDown(id, worldDefX, worldDefY, e);
              }
            : undefined
        }
        onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
      >
        <g pointerEvents={isEditorInteractive ? 'auto' : interactiveInPlay ? undefined : 'none'}>
          {renderInner()}
        </g>
        {isEditorInteractive && (
          <g>
            <circle
              cx="0"
              cy={highlightY}
              r={highlightR}
              pointerEvents="all"
              fill={isSel ? 'rgba(251,191,36,0.18)' : 'rgba(255,255,255,0.001)'}
              stroke={isSel ? '#f59e0b' : 'rgba(245,158,11,0.5)'}
              strokeWidth={isSel ? 3.5 : 1.5}
              strokeDasharray={isSel ? '7 4' : '4 4'}
            />
            {isSel && (
              <g transform={`translate(0, ${highlightY - highlightR - 10})`} pointerEvents="none">
                <rect x="-62" y="-11" width="124" height="20" rx="8" fill="#78350f" stroke="#fde68a" strokeWidth="1.6" />
                <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fef3c7">
                  {label} ({Math.round(lx + FARM_OX)},{Math.round(ly + FARM_OY)})
                </text>
              </g>
            )}
          </g>
        )}
      </g>
    );
  };

  const renderCustomItemsBucket = (minZ: number, maxZ: number) => {
    const filtered = mapLayout.customItems
      .filter(item => !hiddenSet.has(item.id) && item.zIndex >= minZ && item.zIndex < maxZ)
      .sort((a, b) => a.zIndex - b.zIndex);
    if (filtered.length === 0) return null;
    return (
      <g>
        {filtered.map((item: CustomMapItem) => {
          const cat = MAP_SPRITE_CATALOG.find(c => c.key === item.spriteKey);
          const w = item.width ?? cat?.defaultWidth ?? 96;
          const spriteUrl = getMapSprite(item.spriteKey as MapSpriteKey);
          const isSel = isEditorInteractive && selectedMapId === item.id;
          return (
            <g
              key={item.id}
              data-map-item-id={item.id}
              transform={`translate(${item.x}, ${item.y}) scale(${item.scaleX}, ${item.scaleY})`}
              className={isEditorInteractive ? 'cursor-move' : undefined}
              pointerEvents={isEditorInteractive ? 'auto' : 'none'}
              onPointerDown={
                isEditorInteractive
                  ? (e) => {
                      e.stopPropagation();
                      handleEditorItemPointerDown(item.id, item.x, item.y, e);
                    }
                  : undefined
              }
              onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
            >
              <ellipse cx="0" cy="4" rx={Math.round(w * 0.28)} ry={Math.round(w * 0.1)} fill="rgba(0,0,0,0.22)" />
              {spriteUrl ? (
                <MapSprite spriteKey={item.spriteKey as MapSpriteKey} width={w} />
              ) : (
                <text x="0" y="0" textAnchor="middle" fontSize="34">{cat?.icon ?? '✨'}</text>
              )}
              {isEditorInteractive && (
                <g>
                  <circle
                    cx="0"
                    cy={-w * 0.34}
                    r={Math.max(26, w * 0.38)}
                    pointerEvents="all"
                    fill={isSel ? 'rgba(16,185,129,0.18)' : 'rgba(255,255,255,0.001)'}
                    stroke={isSel ? '#059669' : 'rgba(16,185,129,0.6)'}
                    strokeWidth={isSel ? 3.5 : 1.5}
                    strokeDasharray={isSel ? '7 4' : '4 4'}
                  />
                  {isSel && (
                    <g transform={`translate(0, ${-w * 0.72 - 14})`} pointerEvents="none">
                      <rect x="-56" y="-11" width="112" height="20" rx="8" fill="#064e3b" stroke="#6ee7b7" strokeWidth="1.6" />
                      <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ecfdf5">
                        {cat?.label ?? item.spriteKey} ({Math.round(item.x)},{Math.round(item.y)})
                      </text>
                    </g>
                  )}
                </g>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  const displayPlots = visitingFriend ? visitingFriend.plots : plots;
  const displayAnimals = visitingFriend ? visitingFriend.animals : animals;
  const displayFish = visitingFriend ? visitingFriend.fish : fishPond;
  const displayDog = visitingFriend?.guardDog ?? guardDog;
  const displayOwnerLevel = visitingFriend ? visitingFriend.level : playerLevel;
  const activeDecor: FarmDecorationsState = {
    ...DEFAULT_FARM_DECORATIONS,
    ...(isVisiting ? visitingFriend?.decorations : decorations),
  };
  const currentWeather = weather?.type ?? 'sunny';
  const [selectedPlotId, setSelectedPlotId] = useState<number | null>(null);
  const [activeTool, setActiveTool] = useState<'cursor' | 'shovel' | 'seed' | 'water' | 'care' | 'harvest'>('cursor');
  const [toolCursor, setToolCursor] = useState<{ x: number; y: number; visible: boolean }>({ x: 0, y: 0, visible: false });
  const [isToolClicking, setIsToolClicking] = useState<boolean>(false);
  const [showSeedModal, setShowSeedModal] = useState<boolean>(false);
  const [showPlantAllModal, setShowPlantAllModal] = useState<boolean>(false);
  const [showEnglishModal, setShowEnglishModal] = useState<boolean>(false);
  const [showFriendPondModal, setShowFriendPondModal] = useState<boolean>(false);
  const [showFriendFishBreed, setShowFriendFishBreed] = useState<boolean>(false);
  const [coBreedMyFishId, setCoBreedMyFishId] = useState<string>('');
  const [coBreedFriendFishId, setCoBreedFriendFishId] = useState<string>('');
  const [showFriendBarnModal, setShowFriendBarnModal] = useState<boolean>(false);
  const [infoPlotId, setInfoPlotId] = useState<number | null>(null);
  const [unlockTarget, setUnlockTarget] = useState<SoilPlot | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [bouncingPlots, setBouncingPlots] = useState<Record<number, number>>({});
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [careAllCooldownUntil, setCareAllCooldownUntil] = useState<number>(0);
  const hasGrowingPlots =
    displayPlots.some(p => p.isUnlocked && p.cropId && p.growthStage < 3) ||
    careAllCooldownUntil > Date.now();
  useSharedClock(isActive && hasGrowingPlots);

  // Open World 2400x1600 Viewport, Camera & Free Movement State
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const [viewSize, setViewSize] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  });
  const MIN_ZOOM = 0.6;
  const MAX_ZOOM = 1.8;
  const ZOOM_STEP = 0.2;

  const initialPlayerPos = { x: 1200, y: 920 };
  const [farmerPos, setFarmerPos] = useState<{ x: number; y: number }>(initialPlayerPos);
  const [zoom, setZoom] = useState<number>(1);
  const [camPos, setCamPos] = useState<{ x: number; y: number }>({
    x: Math.max(0, Math.min(WORLD_W - 1280, initialPlayerPos.x - 640)),
    y: Math.max(0, Math.min(WORLD_H - 720, initialPlayerPos.y - 360)),
  });
  const [farmerFacing, setFarmerFacing] = useState<1 | -1>(1);
  const [farmerPose, setFarmerPose] = useState<FarmerActionPose>('idle');
  const [farmerBubble, setFarmerBubble] = useState<string | null>(null);
  const [walkRing, setWalkRing] = useState<{ x: number; y: number; stamp: number } | null>(null);
  const [isPanning, setIsPanning] = useState<boolean>(false);

  const playerPosRef = React.useRef(initialPlayerPos);
  const camPosRef = React.useRef(camPos);
  const zoomRef = React.useRef<number>(1);
  const viewSizeRef = React.useRef(viewSize);
  const manualCameraRef = React.useRef<boolean>(false);
  const activePointersRef = React.useRef<Map<number, { x: number; y: number }>>(new Map());
  const panStartRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    camX: number;
    camY: number;
    moved: boolean;
  } | null>(null);
  const pinchStartRef = React.useRef<{
    startDist: number;
    startZoom: number;
    worldMidX: number;
    worldMidY: number;
  } | null>(null);
  const suppressClickRef = React.useRef<boolean>(false);
  const clearClickTimerRef = React.useRef<number | null>(null);

  const keysRef = React.useRef<Set<string>>(new Set());
  const joystickRef = React.useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const poseRef = React.useRef<FarmerActionPose>('idle');
  const facingRef = React.useRef<1 | -1>(1);
  const walkTargetRef = React.useRef<{
    x: number;
    y: number;
    pose: FarmerActionPose;
    bubble?: string;
    onArrive?: () => void;
  } | null>(null);
  const farmerTimersRef = React.useRef<number[]>([]);

  const clearFarmerTimers = () => {
    farmerTimersRef.current.forEach(t => window.clearTimeout(t));
    farmerTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearFarmerTimers();
      if (clearClickTimerRef.current !== null) {
        window.clearTimeout(clearClickTimerRef.current);
      }
    };
  }, []);

  const clampCamera = (camX: number, camY: number, z: number) => {
    const visW = viewSizeRef.current.w / z;
    const visH = viewSizeRef.current.h / z;
    const x = visW >= WORLD_W ? (WORLD_W - visW) / 2 : Math.max(0, Math.min(WORLD_W - visW, camX));
    const y = visH >= WORLD_H ? (WORLD_H - visH) / 2 : Math.max(0, Math.min(WORLD_H - visH, camY));
    return { x, y };
  };

  const applyZoomAtScreenPoint = (nextZoomRaw: number, clientX: number, clientY: number) => {
    const el = viewportRef.current;
    const prevZoom = zoomRef.current;
    const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(nextZoomRaw * 1000) / 1000));
    if (!el || Math.abs(nextZoom - prevZoom) < 0.001) return;
    const rect = el.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const worldAnchorX = camPosRef.current.x + sx / prevZoom;
    const worldAnchorY = camPosRef.current.y + sy / prevZoom;
    const nextCam = clampCamera(worldAnchorX - sx / nextZoom, worldAnchorY - sy / nextZoom, nextZoom);
    manualCameraRef.current = true;
    zoomRef.current = nextZoom;
    setZoom(nextZoom);
    camPosRef.current = nextCam;
    setCamPos(nextCam);
  };

  const handleZoomByStep = (delta: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    applyZoomAtScreenPoint(zoomRef.current + delta, rect.left + rect.width / 2, rect.top + rect.height / 2);
  };

  const handleResetZoom = () => {
    manualCameraRef.current = false;
    zoomRef.current = 1;
    setZoom(1);
    const visW = viewSizeRef.current.w;
    const visH = viewSizeRef.current.h;
    const nextCam = clampCamera(playerPosRef.current.x - visW / 2, playerPosRef.current.y - visH / 2, 1);
    camPosRef.current = nextCam;
    setCamPos(nextCam);
  };

  // Non-passive mouse wheel zoom anchored cleanly at the pointer cursor
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      applyZoomAtScreenPoint(zoomRef.current * factor, e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    viewSizeRef.current = viewSize;
    const clamped = clampCamera(camPosRef.current.x, camPosRef.current.y, zoomRef.current);
    camPosRef.current = clamped;
    setCamPos(clamped);
  }, [viewSize]);

  // Measure viewport via ResizeObserver for accurate camera clamping
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewSize({ w: rect.width, h: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Clamp helper preventing leaving world bounds or walking deep into ocean off the pier
  const clampWorldPos = (x: number, y: number) => {
    const cx = Math.max(58, Math.min(WORLD_W - 58, x));
    let cy = Math.max(100, Math.min(WORLD_H - 72, y));
    // Keep player on the beach or on the wooden pier when near the southern ocean
    const onPier = cx >= WORLD_LANDMARKS.beachPier.x - 52 && cx <= WORLD_LANDMARKS.beachPier.x + 52;
    if (!onPier && cy > 1345) {
      cy = 1345;
    } else if (onPier && cy > 1495) {
      cy = 1495;
    }
    return { x: cx, y: cy };
  };

  // Trigger an action pose briefly after arriving/interacting
  const playTempPose = (pose: FarmerActionPose, bubble?: string) => {
    clearFarmerTimers();
    poseRef.current = pose;
    setFarmerPose(pose);
    setFarmerBubble(bubble ?? null);
    const idleTimer = window.setTimeout(() => {
      poseRef.current = 'idle';
      setFarmerPose('idle');
      setFarmerBubble(null);
    }, 1250);
    farmerTimersRef.current.push(idleTimer);
  };

  // Smooth world movement (used by clicks, buildings, East Plaza, Beach, Forest)
  const moveFarmerWorldTo = (
    worldX: number,
    worldY: number,
    actionPose: FarmerActionPose,
    bubble?: string,
    afterArrive?: () => void
  ) => {
    const clamped = clampWorldPos(worldX, worldY);
    const dist = Math.hypot(clamped.x - playerPosRef.current.x, clamped.y - playerPosRef.current.y);
    if (dist < 18) {
      walkTargetRef.current = null;
      playTempPose(actionPose, bubble);
      if (afterArrive) afterArrive();
      return;
    }
    clearFarmerTimers();
    setFarmerBubble(null);
    manualCameraRef.current = false;
    walkTargetRef.current = {
      x: clamped.x,
      y: clamped.y,
      pose: actionPose,
      bubble,
      onArrive: afterArrive,
    };
  };

  // Farm-local coordinate wrapper preserving all existing plot/barn calls
  const moveFarmerTo = (
    localX: number,
    localY: number,
    actionPose: FarmerActionPose,
    bubble?: string,
    afterArrive?: () => void,
    _maxMoveMs?: number
  ) => {
    moveFarmerWorldTo(FARM_OX + localX, FARM_OY + localY, actionPose, bubble, afterArrive);
  };

  const handleFastTravel = (zone: WorldZoneConfig) => {
    walkTargetRef.current = null;
    manualCameraRef.current = false;
    const clamped = clampWorldPos(zone.spawnX, zone.spawnY);
    playerPosRef.current = clamped;
    setFarmerPos(clamped);
    // Instantly nudge camera near destination while respecting active zoom level
    const z = zoomRef.current;
    const visW = viewSizeRef.current.w / z;
    const visH = viewSizeRef.current.h / z;
    const targetCam = clampCamera(clamped.x - visW / 2, clamped.y - visH / 2, z);
    camPosRef.current = targetCam;
    setCamPos(targetCam);
    playTempPose('wave', zone.icon);
    onShowToast(`Đã đến ${zone.name}!`, 'info');
  };

  // Smooth 60fps movement + camera follow loop (WASD / Arrow keys / Joystick / Click-to-walk)
  useEffect(() => {
    const SPEED = 305; // px/sec
    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      let vx = 0;
      let vy = 0;
      const keys = keysRef.current;
      if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
      if (keys.has('arrowright') || keys.has('d')) vx += 1;
      if (keys.has('arrowup') || keys.has('w')) vy -= 1;
      if (keys.has('arrowdown') || keys.has('s')) vy += 1;

      const jx = joystickRef.current.dx;
      const jy = joystickRef.current.dy;
      if (Math.hypot(jx, jy) > 0.08) {
        vx += jx;
        vy += jy;
      }

      let curX = playerPosRef.current.x;
      let curY = playerPosRef.current.y;
      let moved = false;

      if (Math.hypot(vx, vy) > 0.05) {
        // Manual movement cancels click-to-walk target and re-engages follow camera
        walkTargetRef.current = null;
        manualCameraRef.current = false;
        const mag = Math.hypot(vx, vy);
        const factor = Math.min(1, mag);
        const next = clampWorldPos(curX + (vx / mag) * factor * SPEED * dt, curY + (vy / mag) * factor * SPEED * dt);
        if (Math.abs(next.x - curX) > 0.05 || Math.abs(next.y - curY) > 0.05) {
          moved = true;
          if (Math.abs(vx) > 0.08) {
            const nextFace: 1 | -1 = vx < 0 ? -1 : 1;
            if (facingRef.current !== nextFace) {
              facingRef.current = nextFace;
              setFarmerFacing(nextFace);
            }
          }
          curX = next.x;
          curY = next.y;
          playerPosRef.current = next;
          setFarmerPos(next);
          if (poseRef.current !== 'walk') {
            poseRef.current = 'walk';
            setFarmerPose('walk');
          }
        }
      } else if (walkTargetRef.current) {
        const tgt = walkTargetRef.current;
        const dx = tgt.x - curX;
        const dy = tgt.y - curY;
        const dist = Math.hypot(dx, dy);
        const stepDist = SPEED * dt;
        if (dist <= stepDist + 2) {
          curX = tgt.x;
          curY = tgt.y;
          playerPosRef.current = { x: curX, y: curY };
          setFarmerPos({ x: curX, y: curY });
          walkTargetRef.current = null;
          playTempPose(tgt.pose, tgt.bubble);
          if (tgt.onArrive) tgt.onArrive();
        } else {
          moved = true;
          if (Math.abs(dx) > 2) {
            const nextFace: 1 | -1 = dx < 0 ? -1 : 1;
            if (facingRef.current !== nextFace) {
              facingRef.current = nextFace;
              setFarmerFacing(nextFace);
            }
          }
          const nx = curX + (dx / dist) * stepDist;
          const ny = curY + (dy / dist) * stepDist;
          playerPosRef.current = { x: nx, y: ny };
          curX = nx;
          curY = ny;
          setFarmerPos({ x: nx, y: ny });
          if (poseRef.current !== 'walk') {
            poseRef.current = 'walk';
            setFarmerPose('walk');
          }
        }
      } else if (poseRef.current === 'walk') {
        poseRef.current = 'idle';
        setFarmerPose('idle');
      }

      // Smooth follow camera clamped cleanly to world boundaries (paused while user manually pans/zooms)
      if (!manualCameraRef.current) {
        const z = zoomRef.current;
        const visW = viewSizeRef.current.w / z;
        const visH = viewSizeRef.current.h / z;
        const maxCamX = Math.max(0, WORLD_W - visW);
        const maxCamY = Math.max(0, WORLD_H - visH);
        const goalX = visW >= WORLD_W ? (WORLD_W - visW) / 2 : Math.max(0, Math.min(maxCamX, curX - visW / 2));
        const goalY = visH >= WORLD_H ? (WORLD_H - visH) / 2 : Math.max(0, Math.min(maxCamY, curY - visH / 2));

        const lerpAlpha = 1 - Math.exp(-8.5 * dt);
        const nextCamX = camPosRef.current.x + (goalX - camPosRef.current.x) * lerpAlpha;
        const nextCamY = camPosRef.current.y + (goalY - camPosRef.current.y) * lerpAlpha;
        if (moved || Math.abs(nextCamX - camPosRef.current.x) > 0.25 || Math.abs(nextCamY - camPosRef.current.y) > 0.25) {
          const finalCam = {
            x: Math.abs(goalX - nextCamX) < 0.35 ? goalX : nextCamX,
            y: Math.abs(goalY - nextCamY) < 0.35 ? goalY : nextCamY,
          };
          camPosRef.current = finalCam;
          setCamPos(finalCam);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const getPlotAnchor = (plotId: number) => {
    const idx = displayPlots.findIndex(p => p.id === plotId);
    if (idx === -1) return { x: 474, y: 404 };
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const pt = iso(col, row);
    return { x: pt.x + 28, y: pt.y + 18 };
  };

  const handleForageClick = (spot: ForageSpotConfig) => {
    if (isVisiting) return;
    if (claimedForageIds.includes(spot.id)) {
      onShowToast('Hôm nay bạn đã nhặt chỗ này rồi, ngày mai quay lại nhé!', 'info');
      return;
    }
    soundService.playClick();
    moveFarmerWorldTo(spot.x, spot.y + 18, 'care', spot.icon, () => {
      const res = onClaimForage?.(spot.id);
      if (res?.ok) {
        soundService.playHarvest();
        soundService.playCoin();
        const extra = res.cropQty && res.cropName ? ` +${res.cropQty} ${res.cropName}` : '';
        onShowToast(`${res.icon} Nhặt được ${res.name}: +${res.coins}g, +${res.xp} XP${extra}!`, 'success');
      } else if (res?.alreadyClaimed) {
        onShowToast('Hôm nay bạn đã nhặt rồi!', 'info');
      }
    });
  };

  const [timeMode, setTimeMode] = useState<TimeMode>(() => {
    try {
      const saved = window.localStorage.getItem(TIME_MODE_KEY);
      if (saved === 'auto' || saved === 'day' || saved === 'sunset' || saved === 'night') return saved;
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });

  const [seasonTheme, setSeasonTheme] = useState<SeasonTheme>(() => {
    try {
      const saved = window.localStorage.getItem(SEASON_THEME_KEY);
      if (saved === 'default' || saved === 'winter' || saved === 'spring') return saved;
    } catch {
      // ignore storage errors
    }
    return 'default';
  });

  const [showThemeMenu, setShowThemeMenu] = useState<boolean>(false);
  const [pulseIndex, setPulseIndex] = useState<number>(0);
  const [pulseDismissed, setPulseDismissed] = useState<boolean>(false);

  const resolvedTime: ResolvedTime = timeMode === 'auto' ? getAutoTimeOfDay() : timeMode;
  const isNight = resolvedTime === 'night';
  const isSunset = resolvedTime === 'sunset';
  const isWinter = seasonTheme === 'winter';
  const isSpring = seasonTheme === 'spring';

  useEffect(() => {
    ambientMusic.setTimeOfDay(resolvedTime);
  }, [resolvedTime]);

  useEffect(() => {
    if (!isActive || isVisiting || pulseDismissed || socialPulseItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setPulseIndex(prev => (prev + 1) % socialPulseItems.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isActive, isVisiting, pulseDismissed, socialPulseItems.length]);

  const cycleTimeMode = () => {
    const order: TimeMode[] = ['auto', 'day', 'sunset', 'night'];
    const next = order[(order.indexOf(timeMode) + 1) % order.length];
    setTimeMode(next);
    try {
      window.localStorage.setItem(TIME_MODE_KEY, next);
    } catch {
      // ignore
    }
    const labels: Record<TimeMode, string> = {
      auto: 'Ánh sáng: Tự động theo giờ thực',
      day: 'Ánh sáng: Buổi sáng nắng ấm',
      sunset: 'Ánh sáng: Hoàng hôn rực rỡ',
      night: 'Ánh sáng: Ban đêm ấm cúng',
    };
    onShowToast(labels[next], 'info');
  };

  const selectSeasonTheme = (theme: SeasonTheme) => {
    setSeasonTheme(theme);
    setShowThemeMenu(false);
    try {
      window.localStorage.setItem(SEASON_THEME_KEY, theme);
    } catch {
      // ignore
    }
    const labels: Record<SeasonTheme, string> = {
      default: 'Đã chuyển sang chủ đề Mặc định (Ngày thường)',
      winter: '❄️ Đã bật chủ đề Mùa Đông / Giáng Sinh!',
      spring: '🌸 Chúc mừng năm mới! Đã bật chủ đề Mùa Xuân / Tết!',
    };
    onShowToast(labels[theme], 'success');
  };

  const selectedPlot = selectedPlotId !== null ? plots.find(p => p.id === selectedPlotId) ?? null : null;
  const infoPlot = infoPlotId !== null ? plots.find(p => p.id === infoPlotId) ?? null : null;
  const readyPlotsCount = !isVisiting ? plots.filter(p => p.isUnlocked && p.cropId && p.growthStage === 3).length : 0;
  const carePlotsCount = !isVisiting
    ? plots.filter(p => p.isUnlocked && p.cropId && p.growthStage < 3 && (p.careEvent || !p.watered)).length
    : 0;
  const careCooldownSec = Math.max(0, Math.ceil((careAllCooldownUntil - Date.now()) / 1000));

  const skyGradient = isNight
    ? 'linear-gradient(180deg, #0b1120 0%, #1e1b4b 24%, #312e81 38%, #214a32 38.5%, #183a26 68%, #102819 100%)'
    : isSunset
    ? 'linear-gradient(180deg, #6d28d9 0%, #c2410c 18%, #fb923c 31%, #fde047 38%, #6e9f3b 38.5%, #4d7e2a 68%, #345c1c 100%)'
    : isWinter
    ? 'linear-gradient(180deg, #60a5fa 0%, #bae6fd 26%, #e0f2fe 38%, #82c48c 38.5%, #65ab70 68%, #4b8c56 100%)'
    : 'linear-gradient(180deg, #52b8ea 0%, #8ed8f8 26%, #d9f3ff 38%, #6ccf52 38.5%, #55ba3d 68%, #3f992c 100%)';

  const hillBackFill = isNight ? '#1e3a34' : isSunset ? '#788f3b' : isWinter ? '#9ec9ba' : '#82d964';
  const hillFrontFill = isNight ? '#162f26' : isSunset ? '#58722d' : isWinter ? '#7bb889' : '#63c749';

  const triggerShake = () => {
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 480);
    });
  };

  // Countdown ticks are driven by the single shared clock (paused automatically when hidden or idle).

  const triggerPlotBounce = (plotId: number) => {
    const stamp = Date.now();
    setBouncingPlots(prev => ({ ...prev, [plotId]: stamp }));
    setTimeout(() => {
      setBouncingPlots(prev => {
        if (prev[plotId] !== stamp) return prev;
        const copy = { ...prev };
        delete copy[plotId];
        return copy;
      });
    }, 460);
  };

  const addFloatingText = (text: string, x: number, y: number, color = '#fef08a') => {
    const id = `float_${Date.now()}_${Math.random()}`;
    setFloatingTexts(prev => [...prev, { id, text, x, y, color }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(f => f.id !== id));
    }, 1150);
  };

  const seedInventory = inventory.filter(i => i.type === 'seed');

  const handlePlotClick = (plot: SoilPlot, e: React.MouseEvent<SVGGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + 6;

    soundService.playClick();

    const activeEvent: CareEventType | null =
      plot.isUnlocked && plot.cropId && plot.growthStage < 3
        ? plot.careEvent ?? (!plot.watered ? 'dry' : null)
        : null;
    const isDryPlot = activeEvent === 'dry';
    const isWeedOrPestPlot = activeEvent === 'weeds' || activeEvent === 'pests';
    const isMaturePlot = plot.isUnlocked && Boolean(plot.cropId) && plot.growthStage === 3;

    // Visiting Friend Farm interactions: Help care events (+10 XP, +15 coins) & Steal x1 mature crop
    if (isVisiting && visitingFriend) {
      if (activeTool === 'shovel' || activeTool === 'seed') {
        onShowToast('Ở nhà bạn chỉ có thể giúp tưới nước, chăm sóc hoặc hái trộm thôi nhé!', 'info');
        return;
      }
      if (!plot.isUnlocked) {
        onShowToast('Ô đất này bạn bè chưa mở khóa.', 'info');
        return;
      }
      if (!plot.cropId) {
        onShowToast('Ô đất của bạn bè đang trống.', 'info');
        return;
      }
      if (activeTool === 'water') {
        if (!isDryPlot) {
          onShowToast(
            isMaturePlot
              ? 'Cây đã chín! Chọn Bàn tay ✋ để hái trộm nhé.'
              : isWeedOrPestPlot
              ? 'Ô đất có cỏ/sâu! Chọn Bắt sâu & Nhổ cỏ 🐛 nhé.'
              : 'Ô đất của bạn bè không bị khô.',
            'info'
          );
          return;
        }
      } else if (activeTool === 'care') {
        if (!isWeedOrPestPlot) {
          onShowToast(
            isMaturePlot
              ? 'Cây đã chín! Chọn Bàn tay ✋ để hái trộm nhé.'
              : isDryPlot
              ? 'Ô đất đang khô! Chọn Bình tưới 💧 nhé.'
              : 'Cây trồng của bạn bè không có cỏ hay sâu.',
            'info'
          );
          return;
        }
      } else if (activeTool === 'harvest') {
        if (!isMaturePlot) {
          onShowToast(
            isDryPlot
              ? 'Cây chưa chín và đang khô! Chọn Bình tưới 💧 giúp bạn nhé.'
              : isWeedOrPestPlot
              ? 'Cây chưa chín và có cỏ/sâu! Chọn Bắt sâu & Nhổ cỏ 🐛 giúp bạn nhé.'
              : 'Cây trồng của bạn bè chưa chín!',
            'info'
          );
          return;
        }
      }

      if (plot.growthStage === 3) {
        if (plot.stolenByMe) {
          onShowToast('Bạn đã hái trộm ô đất này rồi!', 'info');
          return;
        }
        const res = onStealFriendPlot?.(plot.id);
        const anchor = getPlotAnchor(plot.id);
        if (res?.status === 'caught') {
          soundService.playBark();
          triggerShake();
          moveFarmerTo(anchor.x, anchor.y, 'wave', '!');
          onShowToast('Gâu gâu! Chó nhà bạn phát hiện, bạn bị mất 20 Vàng và không trộm được!', 'error');
          addFloatingText(`-${res.lostCoins} 🪙 Gâu gâu!`, x, y, '#fca5a5');
        } else if (res?.status === 'stolen') {
          soundService.playHarvest();
          soundService.playCoin();
          triggerPlotBounce(plot.id);
          moveFarmerTo(anchor.x, anchor.y, 'harvest', '🧺');
          onShowToast(`Bạn đã hái trộm thành công x1 ${res.cropName}!`, 'success');
          addFloatingText(`+1 ${res.icon}`, x, y, '#fef08a');
        }
        return;
      }
      if (plot.careEvent || !plot.watered) {
        const res = onHelpFriendPlot?.(plot.id);
        if (res) {
          const anchor = getPlotAnchor(plot.id);
          if (res.event === 'dry') {
            soundService.playWater();
            moveFarmerTo(anchor.x, anchor.y, 'water', '💧');
          } else if (res.event === 'weeds') {
            soundService.playPlant();
            moveFarmerTo(anchor.x, anchor.y, 'care', '🌿');
          } else {
            soundService.playHarvest();
            moveFarmerTo(anchor.x, anchor.y, 'care', '✨');
          }
          triggerPlotBounce(plot.id);
          onShowToast(res.label, 'success');
          addFloatingText(`+${res.xp} XP  +${res.coins} 🪙`, x, y, '#bae6fd');
        }
        return;
      }
      onShowToast('Cây trồng của bạn bè đang lớn khỏe!', 'info');
      return;
    }

    const anchor = getPlotAnchor(plot.id);

    // Tool-specific strict handling (when activeTool !== 'cursor')
    if (activeTool !== 'cursor') {
      if (activeTool === 'shovel') {
        if (!plot.isUnlocked) {
          setUnlockTarget(plot);
        } else if (!plot.cropId && !plot.tilled) {
          const ok = onTillPlot ? onTillPlot(plot.id) : false;
          if (ok) {
            soundService.playPlant();
            moveFarmerTo(anchor.x, anchor.y, 'care', '⛏️');
            triggerPlotBounce(plot.id);
            onShowToast('Đã xới đất! Chọn Túi hạt 🌱 để gieo hạt nhé.', 'success');
            addFloatingText('⛏️ Đã xới đất!', x, y, '#fde68a');
          }
        } else if (!plot.cropId && plot.tilled) {
          onShowToast('Ô đất đã được xới rồi! Hãy chọn Túi hạt 🌱 để gieo hạt.', 'info');
        } else {
          onShowToast('Ô đất đang có cây trồng!', 'info');
        }
        return;
      }

      if (!plot.isUnlocked) {
        onShowToast('Ô đất đang bị khóa! Hãy chọn Cuốc ⛏️ để mở khóa nhé.', 'info');
        return;
      }

      if (activeTool === 'seed') {
        if (!plot.cropId) {
          if (!plot.tilled) {
            onShowToast('Hãy dùng Cuốc xới đất trước khi gieo hạt!', 'info');
            return;
          }
          moveFarmerTo(anchor.x, anchor.y, 'plant');
          if (seedInventory.length === 0) {
            onShowToast('Bạn đã hết hạt giống! Hãy ghé Cửa hàng để mua thêm nhé.', 'info');
            return;
          }
          setSelectedPlotId(plot.id);
          setShowSeedModal(true);
        } else if (isMaturePlot) {
          onShowToast('Cây đã chín! Hãy chọn Bàn tay ✋ để thu hoạch trước nhé.', 'info');
        } else {
          onShowToast('Ô đất đã có cây đang lớn!', 'info');
        }
        return;
      }

      if (activeTool === 'harvest') {
        if (isMaturePlot) {
          const res = onHarvest(plot.id);
          if (res) {
            soundService.playHarvest();
            soundService.playCoin();
            moveFarmerTo(anchor.x, anchor.y, 'harvest', '🌾');
            onShowToast(`+${res.count} ${res.cropName}`, 'success');
            addFloatingText(`+${res.xp} XP  +${res.coins} 🪙`, x, y, '#fef08a');
          }
        } else if (!plot.cropId) {
          onShowToast('Ô đất đang trống! Hãy chọn Túi hạt 🌱 để gieo trồng.', 'info');
        } else if (isDryPlot) {
          onShowToast('Cây chưa chín và đang bị khô! Hãy chọn Bình tưới 💧 để tưới nước.', 'info');
        } else if (isWeedOrPestPlot) {
          onShowToast('Cây chưa chín và đang có cỏ/sâu! Hãy chọn Bắt sâu & Nhổ cỏ 🐛.', 'info');
        } else {
          onShowToast('Cây chưa chín, hãy đợi thêm chút nhé!', 'info');
        }
        return;
      }

      if (activeTool === 'water') {
        if (isDryPlot) {
          const res = onCarePlot(plot.id);
          if (res) {
            soundService.playWater();
            moveFarmerTo(anchor.x, anchor.y, 'water', '💧');
            triggerPlotBounce(plot.id);
            onShowToast(res.label, 'success');
            addFloatingText(`+${res.xp} XP`, x, y, '#bae6fd');
          }
        } else if (!plot.cropId) {
          onShowToast('Ô đất đang trống! Hãy chọn Túi hạt 🌱 để gieo trồng.', 'info');
        } else if (isMaturePlot) {
          onShowToast('Cây đã chín! Hãy chọn Bàn tay ✋ để thu hoạch.', 'info');
        } else if (isWeedOrPestPlot) {
          onShowToast('Ô đất đang có cỏ/sâu! Hãy chọn Bắt sâu & Nhổ cỏ 🐛 để xử lý.', 'info');
        } else {
          onShowToast('Ô đất này vẫn đang đủ ẩm rồi!', 'info');
        }
        return;
      }

      if (activeTool === 'care') {
        if (isWeedOrPestPlot) {
          const res = onCarePlot(plot.id);
          if (res) {
            if (res.event === 'weeds') {
              soundService.playPlant();
              moveFarmerTo(anchor.x, anchor.y, 'care', '🌿');
            } else {
              soundService.playHarvest();
              moveFarmerTo(anchor.x, anchor.y, 'care', '✨');
            }
            triggerPlotBounce(plot.id);
            onShowToast(res.label, 'success');
            addFloatingText(`+${res.xp} XP`, x, y, '#fef08a');
          }
        } else if (!plot.cropId) {
          onShowToast('Ô đất đang trống! Hãy chọn Túi hạt 🌱 để gieo trồng.', 'info');
        } else if (isMaturePlot) {
          onShowToast('Cây đã chín! Hãy chọn Bàn tay ✋ để thu hoạch.', 'info');
        } else if (isDryPlot) {
          onShowToast('Ô đất đang bị khô! Hãy chọn Bình tưới 💧 để tưới nước.', 'info');
        } else {
          onShowToast('Cây trồng đang sạch cỏ và không có sâu!', 'info');
        }
        return;
      }
    }

    // Default 'cursor' smart behavior
    if (!plot.isUnlocked) {
      setUnlockTarget(plot);
      return;
    }

    if (!plot.cropId) {
      if (!plot.tilled) {
        onShowToast('Hãy dùng Cuốc xới đất trước khi gieo hạt!', 'info');
        return;
      }
      moveFarmerTo(anchor.x, anchor.y, 'plant');
      if (seedInventory.length === 0) {
        setInfoPlotId(plot.id);
        onShowToast('Hết hạt giống! Bạn có thể nâng cấp đất hoặc ghé Cửa hàng.', 'info');
        return;
      }
      setSelectedPlotId(plot.id);
      setShowSeedModal(true);
    } else if (plot.growthStage === 3) {
      const res = onHarvest(plot.id);
      if (res) {
        soundService.playHarvest();
        soundService.playCoin();
        moveFarmerTo(anchor.x, anchor.y, 'harvest', '🌾');
        onShowToast(`+${res.count} ${res.cropName}`, 'success');
        addFloatingText(`+${res.xp} XP  +${res.coins} 🪙`, x, y, '#fef08a');
      }
    } else if (plot.careEvent || !plot.watered) {
      const res = onCarePlot(plot.id);
      if (res) {
        if (res.event === 'dry') {
          soundService.playWater();
          moveFarmerTo(anchor.x, anchor.y, 'water', '💧');
        } else if (res.event === 'weeds') {
          soundService.playPlant();
          moveFarmerTo(anchor.x, anchor.y, 'care', '🌿');
        } else {
          soundService.playHarvest();
          moveFarmerTo(anchor.x, anchor.y, 'care', '✨');
        }
        triggerPlotBounce(plot.id);
        onShowToast(res.label, 'success');
        addFloatingText(`+${res.xp} XP`, x, y, res.event === 'dry' ? '#bae6fd' : '#fef08a');
      }
    } else {
      moveFarmerTo(anchor.x, anchor.y, 'idle');
      setInfoPlotId(plot.id);
    }
  };

  // Build ordered plot positions (painter's algorithm: back-to-front by col+row)
  const orderedPlots = displayPlots
    .map((plot, index) => {
      const col = index % COLS;
      const row = Math.floor(index / COLS);
      return { plot, col, row, depth: col + row };
    })
    .sort((a, b) => a.depth - b.depth || a.col - b.col);

  // Fence corners strictly symmetric around the 4x5 (20 plots) matrix with centered gate
  const C_MIN = -0.77;
  const C_MAX = 4.77;
  const R_MIN = -0.77;
  const R_MAX = 3.77;
  const GATE_R1 = 0.72;
  const GATE_R2 = 2.28;

  const fenceBackPosts: Array<[number, number]> = [
    [C_MIN, R_MIN],
    [0.62, R_MIN],
    [2.0, R_MIN],
    [3.38, R_MIN],
    [C_MAX, R_MIN],
    [C_MIN, 0.74],
    [C_MIN, 2.26],
    [C_MIN, R_MAX],
  ];

  const yardTop = iso(C_MIN, R_MIN);
  const yardRight = iso(C_MAX, R_MIN);
  const yardBottom = iso(C_MAX, R_MAX);
  const yardLeft = iso(C_MIN, R_MAX);

  const gateLeft = iso(C_MAX, GATE_R2);
  const gateRight = iso(C_MAX, GATE_R1);

  const emptyPlotsCount = plots.filter(p => p.isUnlocked && !p.cropId).length;
  const currentZone = detectCurrentZone(farmerPos.x, farmerPos.y);

  // Resolve live world positions from mapLayout (falls back to WORLD_LANDMARKS) so proximity prompts & labels stay aligned
  const barnWorldX = mapLayout.overrides.barn?.x ?? (FARM_OX + 188);
  const barnWorldY = mapLayout.overrides.barn?.y ?? (FARM_OY + 164);
  const seedShopPos = {
    x: mapLayout.overrides.seedShop?.x ?? WORLD_LANDMARKS.seedShop.x,
    y: mapLayout.overrides.seedShop?.y ?? WORLD_LANDMARKS.seedShop.y,
  };
  const fashionShopPos = {
    x: mapLayout.overrides.fashionShop?.x ?? WORLD_LANDMARKS.fashionShop.x,
    y: mapLayout.overrides.fashionShop?.y ?? WORLD_LANDMARKS.fashionShop.y,
  };
  const petShopPos = {
    x: mapLayout.overrides.petShop?.x ?? WORLD_LANDMARKS.petShop.x,
    y: mapLayout.overrides.petShop?.y ?? WORLD_LANDMARKS.petShop.y,
  };
  const orderBoardPos = {
    x: mapLayout.overrides.orderBoard?.x ?? WORLD_LANDMARKS.orderBoard.x,
    y: mapLayout.overrides.orderBoard?.y ?? WORLD_LANDMARKS.orderBoard.y,
  };
  const contestBoardPos = {
    x: mapLayout.overrides.contestBoard?.x ?? WORLD_LANDMARKS.contestBoard.x,
    y: mapLayout.overrides.contestBoard?.y ?? WORLD_LANDMARKS.contestBoard.y,
  };
  const englishSchoolPos = {
    x: mapLayout.overrides.englishSchool?.x ?? WORLD_LANDMARKS.englishSchool.x,
    y: mapLayout.overrides.englishSchool?.y ?? WORLD_LANDMARKS.englishSchool.y,
  };
  const millWorldX = mapLayout.processingMill.x;
  const millWorldY = mapLayout.processingMill.y;
  const pondWorldX = mapLayout.fishPond.x;
  const pondWorldY = mapLayout.fishPond.y;
  const petWorldX = mapLayout.petHouse.x;
  const petWorldY = mapLayout.petHouse.y;
  const penWorldX = mapLayout.livestockPen.x;
  const penWorldY = mapLayout.livestockPen.y;
  const fountainPos = {
    x: mapLayout.overrides.fountain?.x ?? WORLD_LANDMARKS.fountain.x,
    y: mapLayout.overrides.fountain?.y ?? WORLD_LANDMARKS.fountain.y,
  };

  // Compute nearest interactive landmark within proximity radius for floating prompt button
  const proximityCandidates: MapProximityCandidate[] = [
    ...(!isVisiting
      ? [
          {
            id: 'playerHouse',
            x: barnWorldX,
            y: barnWorldY + 24,
            promptY: barnWorldY - 178,
            radius: 126,
            label: 'Vào Nhà',
            icon: '🏠',
            onTrigger: () => onOpenHouse?.(),
          },
        ]
      : []),
    {
      id: 'dogHouse',
      x: petWorldX,
      y: petWorldY + 10,
      promptY: petWorldY - 78,
      radius: 102,
      label: isVisiting
        ? 'Xem Thú Cưng'
        : petHouseLocked
        ? `Cấp ${ZONE_UNLOCK_LEVELS.petHouse}`
        : 'Nhà Thú Cưng',
      icon: petHouseLocked ? '🔒' : '🐶',
      onTrigger: () => {
        if (isVisiting && visitingFriend) {
          onShowToast(`🛡️ ${displayDog.name} đang canh gác nhà ${visitingFriend.name}!`, 'info');
        } else if (petHouseLocked) {
          notifyZoneLocked(ZONE_UNLOCK_LEVELS.petHouse, 'Nhà thú cưng');
        } else {
          onOpenDog();
        }
      },
    },
    {
      id: 'fishPond',
      x: pondWorldX + 92,
      y: pondWorldY,
      promptY: pondWorldY - 88,
      radius: 142,
      label: pondLocked ? `Cấp ${ZONE_UNLOCK_LEVELS.fishPond}` : 'Ao Cá',
      icon: pondLocked ? '🔒' : '🐟',
      onTrigger: () => {
        if (isVisiting && visitingFriend) {
          soundService.playWater();
          setShowFriendPondModal(true);
        } else if (pondLocked) {
          notifyZoneLocked(ZONE_UNLOCK_LEVELS.fishPond, 'Ao cá');
        } else {
          onOpenPond();
        }
      },
    },
    {
      id: 'livestockPen',
      x: penWorldX,
      y: penWorldY + 82,
      promptY: penWorldY - 102,
      radius: 152,
      label: livestockLocked ? `Cấp ${ZONE_UNLOCK_LEVELS.livestockPen}` : 'Chuồng Trại',
      icon: livestockLocked ? '🔒' : '🐄',
      onTrigger: () => {
        if (isVisiting && visitingFriend) {
          soundService.playClick();
          setShowFriendBarnModal(true);
        } else if (livestockLocked) {
          notifyZoneLocked(ZONE_UNLOCK_LEVELS.livestockPen, 'Chuồng thú');
        } else {
          onOpenAnimals();
        }
      },
    },
    ...(!isVisiting
      ? [
          {
            id: 'fountain',
            x: fountainPos.x,
            y: fountainPos.y + 18,
            promptY: fountainPos.y - 118,
            radius: 118,
            label: 'Quảng Trường Làng',
            icon: '🏘️',
            onTrigger: () => {
              soundService.playClick();
              onShowToast('Chào mừng đến Quảng Trường Làng!', 'info');
            },
          },
          {
            id: 'seedShop',
            x: seedShopPos.x,
            y: seedShopPos.y + 26,
            promptY: seedShopPos.y - 96,
            radius: 112,
            label: 'Mở Shop',
            icon: '🌱',
            onTrigger: () => onOpenShop?.('seeds'),
          },
          {
            id: 'fashionShop',
            x: fashionShopPos.x,
            y: fashionShopPos.y + 26,
            promptY: fashionShopPos.y - 114,
            radius: 112,
            label: 'Mở Tiệm',
            icon: '👗',
            onTrigger: () => onOpenShop?.('fashion'),
          },
          ...(onOpenPetShop
            ? [
                {
                  id: 'petShop',
                  x: petShopPos.x,
                  y: petShopPos.y + 18,
                  promptY: petShopPos.y - 88,
                  radius: 108,
                  label: 'Pet Shop',
                  icon: '🎀',
                  onTrigger: () => onOpenPetShop(),
                },
              ]
            : []),
          {
            id: 'processingMill',
            x: millWorldX,
            y: millWorldY + 38,
            promptY: millWorldY - 110,
            radius: 122,
            label: millLocked ? `Cấp ${ZONE_UNLOCK_LEVELS.processingMill}` : 'Vào Nhà Máy',
            icon: millLocked ? '🔒' : '🏭',
            onTrigger: () => {
              if (millLocked) {
                notifyZoneLocked(ZONE_UNLOCK_LEVELS.processingMill, 'Xưởng chế biến');
              } else {
                onOpenMill();
              }
            },
          },
          {
            id: 'orderBoard',
            x: orderBoardPos.x,
            y: orderBoardPos.y + 18,
            promptY: orderBoardPos.y - 72,
            radius: 104,
            label: 'Bảng Đơn Hàng',
            icon: '📋',
            onTrigger: () => onOpenOrders?.(),
          },
          {
            id: 'contestBoard',
            x: contestBoardPos.x,
            y: contestBoardPos.y + 16,
            promptY: contestBoardPos.y - 76,
            radius: 102,
            label: 'Cuộc Thi & BXH',
            icon: '🏆',
            onTrigger: () => onOpenLeaderboard?.(),
          },
          {
            id: 'beachPier',
            x: WORLD_LANDMARKS.beachPier.x,
            y: WORLD_LANDMARKS.beachPier.y - 20,
            promptY: WORLD_LANDMARKS.beachPier.y - 122,
            radius: 132,
            label: pondLocked ? `Cấp ${ZONE_UNLOCK_LEVELS.fishPond}` : 'Câu cá',
            icon: pondLocked ? '🔒' : '🎣',
            onTrigger: () => {
              if (pondLocked) {
                notifyZoneLocked(ZONE_UNLOCK_LEVELS.fishPond, 'Ao cá');
              } else {
                onOpenPond();
              }
            },
          },
          {
            id: 'englishSchool',
            x: englishSchoolPos.x,
            y: englishSchoolPos.y + 42,
            promptY: englishSchoolPos.y - 128,
            radius: 128,
            label: 'Lớp Học Tiếng Anh',
            icon: '📚',
            onTrigger: () => setShowEnglishModal(true),
          },
          {
            id: 'restaurant',
            x: restaurantEntry.x,
            y: restaurantEntry.y + 52,
            promptY: restaurantEntry.y - 134,
            radius: 132,
            label: restaurantLocked ? `Cấp ${ZONE_UNLOCK_LEVELS.restaurant}` : 'Nhà Hàng',
            icon: restaurantLocked ? '🔒' : '🍽️',
            onTrigger: () => {
              if (restaurantLocked) {
                notifyZoneLocked(ZONE_UNLOCK_LEVELS.restaurant, 'Nhà Hàng Vui Vẻ');
              } else {
                setShowRestaurant(true);
              }
            },
          },
          ...FORAGE_SPOTS.filter(s => !claimedForageIds.includes(s.id)).map(spot => ({
            id: spot.id,
            x: spot.x,
            y: spot.y,
            promptY: spot.y - 36,
            radius: 78,
            label: spot.promptLabel,
            icon: spot.icon,
            onTrigger: () => handleForageClick(spot),
          })),
        ]
      : []),
  ];

  const { activeCandidate: activePrompt } = useMapProximity(farmerPos, proximityCandidates);

  const activePromptRef = React.useRef(activePrompt);
  activePromptRef.current = activePrompt;

  // Keyboard movement (WASD / Arrow keys) + E/Enter to trigger proximity interaction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;

      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        if (k.startsWith('arrow')) e.preventDefault();
        keysRef.current.add(k);
      } else if (k === 'e' || k === 'enter') {
        if (activePromptRef.current) {
          e.preventDefault();
          soundService.playClick();
          activePromptRef.current.onTrigger();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const onBlur = () => {
      keysRef.current.clear();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Track pointer position for custom floating tool cursor overlay when a tool is selected
  useEffect(() => {
    if (activeTool === 'cursor') {
      setToolCursor(prev => (prev.visible ? { ...prev, visible: false } : prev));
      setIsToolClicking(false);
      return;
    }
    let clickTimer: number | null = null;
    const handleMove = (e: MouseEvent) => {
      setToolCursor({ x: e.clientX, y: e.clientY, visible: true });
    };
    const handleDown = () => {
      setIsToolClicking(true);
      if (clickTimer !== null) window.clearTimeout(clickTimer);
      clickTimer = window.setTimeout(() => {
        setIsToolClicking(false);
        clickTimer = null;
      }, 150);
    };
    const handleLeave = () => setToolCursor(prev => ({ ...prev, visible: false }));
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      if (clickTimer !== null) window.clearTimeout(clickTimer);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [activeTool]);

  const anyModalOpen =
    showSeedModal ||
    showPlantAllModal ||
    showEnglishModal ||
    showFriendPondModal ||
    showFriendFishBreed ||
    showFriendBarnModal ||
    Boolean(unlockTarget) ||
    infoPlotId !== null ||
    showRestaurant ||
    isEditorInteractive;
  const showFloatingToolCursor = activeTool !== 'cursor' && isActive && !anyModalOpen;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none transition-[background] duration-700 ${
        isShaking ? 'animate-screen-shake' : ''
      } ${!isActive ? 'area-paused' : ''} ${showFloatingToolCursor ? 'cursor-none [&_*]:!cursor-none' : ''}`}
      style={{
        background: isNight
          ? '#122c1d'
          : isSunset
          ? '#4b7329'
          : isWinter
          ? '#72b37d'
          : '#55ba3d',
      }}
      onClick={() => {
        if (showThemeMenu) setShowThemeMenu(false);
      }}
    >
      {/* Soft Diagonal Mowed-Grass Texture covering the entire Open World viewport */}
      <div
        className={`absolute inset-0 pointer-events-none ${isNight ? 'opacity-10' : 'opacity-18'}`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(153.43deg, rgba(255,255,255,0.24) 0px, rgba(255,255,255,0.24) 48px, transparent 48px, transparent 96px)',
        }}
      />

      {/* Subtle Night Stars (GPU-light, no heavy blur shadow) */}
      {isNight && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
          {STARS.slice(0, 12).map((st, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-amber-100 animate-star-twinkle"
              style={{
                left: st.left,
                top: `${(parseFloat(st.top) * 2.2) % 72}%`,
                width: `${st.size + 1}px`,
                height: `${st.size + 1}px`,
                animationDelay: st.delay,
                animationDuration: st.dur,
              }}
            />
          ))}
        </div>
      )}

      {/* Soft Ambient Atmospheric Veil for Sunset / Night (non-blocking, no blur) */}
      {(isNight || isSunset) && (
        <div
          className="absolute inset-0 pointer-events-none z-20 transition-colors duration-700"
          style={{
            backgroundColor: isNight ? 'rgba(30, 27, 75, 0.24)' : 'rgba(249, 115, 22, 0.12)',
          }}
        />
      )}

      {/* Random Living World Weather Layer (lightweight CSS transform/opacity only) */}
      {currentWeather === 'rain' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20 bg-sky-900/10">
          {WEATHER_RAIN_DROPS.map((drop, idx) => (
            <span
              key={`w-rain-${idx}`}
              className="absolute top-0 bg-sky-200/75 rounded-full animate-weather-rain"
              style={{
                left: drop.left,
                width: '1.8px',
                height: `${drop.height}px`,
                animationDuration: drop.dur,
                animationDelay: drop.delay,
              }}
            />
          ))}
        </div>
      )}
      {currentWeather === 'fog' && (
        <div className="absolute inset-0 pointer-events-none z-20 bg-white/14" />
      )}

      {/* Weather / Seasonal Particle Layer (GPU CSS animations, strictly non-blocking) */}
      {isWinter && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
          {SNOWFLAKES.map((flake, idx) => (
            <span
              key={idx}
              className="absolute top-0 rounded-full bg-white animate-snow-fall"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                opacity: flake.opacity,
                boxShadow: '0 0 4px rgba(255,255,255,0.85)',
                animationDuration: flake.dur,
                animationDelay: flake.delay,
              }}
            />
          ))}
        </div>
      )}

      {isSpring && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
          {BLOSSOM_PETALS.map((petal, idx) => (
            <span
              key={idx}
              className="absolute top-0 animate-petal-fall"
              style={{
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size * 0.72}px`,
                backgroundColor: petal.color,
                border: `1px solid ${petal.border}`,
                borderRadius: '60% 10% 60% 10%',
                animationDuration: petal.dur,
                animationDelay: petal.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Random Mini-Event: Lucky Rain overlay */}
      {activeMiniEvent?.type === 'lucky_rain' && Date.now() < activeMiniEvent.endsAt && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20 bg-sky-500/10">
          {SNOWFLAKES.map((drop, idx) => (
            <span
              key={`rain-${idx}`}
              className="absolute top-0 bg-sky-200/80 rounded-full animate-snow-fall"
              style={{
                left: drop.left,
                width: '2px',
                height: `${14 + (idx % 3) * 6}px`,
                transform: 'rotate(14deg)',
                animationDuration: `${0.75 + (idx % 5) * 0.14}s`,
                animationDelay: drop.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Surprise Mini-Event: Butterfly & Rainbow overlay temporarily disabled for a cleaner map */}

      {/* Friend Farm Visit Banner */}
      {isVisiting && visitingFriend && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-amber-50/95 backdrop-blur-sm border-3 border-amber-700 rounded-full pl-2.5 pr-2 py-1.5 shadow-[0_4px_0_#78350f] animate-slide-in whitespace-nowrap">
          <span className="w-8 h-8 rounded-full bg-emerald-100 border-2 border-emerald-600 flex items-center justify-center text-lg">
            {visitingFriend.avatar}
          </span>
          <span className="text-xs sm:text-sm font-black text-amber-950">
            Đang thăm nông trại của <span className="text-emerald-700">{visitingFriend.name}</span>
          </span>
          <span className="hidden sm:inline-block text-[10px] font-black bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
            Lv.{visitingFriend.level}
          </span>
          <button
            onClick={() => {
              soundService.playClick();
              onLeaveFriend?.();
            }}
            className="ml-1 bg-rose-500 hover:bg-rose-600 text-white text-xs font-black px-3 py-1.5 rounded-full border-2 border-rose-900 shadow-[0_2px_0_#881337] active:translate-y-0.5 flex items-center gap-1 transition"
          >
            <Home size={13} /> Về nhà mình
          </button>
        </div>
      )}

      {/* Compact Single-Line Social Pulse Ticker (when not visiting a friend) */}
      {!isVisiting && !pulseDismissed && (() => {
        const curPulse =
          socialPulseItems.length > 0
            ? socialPulseItems[pulseIndex % socialPulseItems.length]
            : { id: 'pulse_empty', icon: '🌿', text: 'Chưa có hoạt động mới hôm nay', friendUid: undefined };
        return (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 max-w-[78vw] sm:max-w-[380px] bg-amber-50/95 border-2 border-amber-700/90 rounded-full pl-2.5 pr-1.5 py-1 shadow-[0_2px_0_rgba(120,53,15,0.45)]">
            <span className="text-xs leading-none shrink-0">{curPulse.icon}</span>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                if (curPulse.friendUid && onVisitFriendById) {
                  soundService.playClick();
                  onVisitFriendById(curPulse.friendUid);
                } else if (socialPulseItems.length > 1) {
                  setPulseIndex(prev => (prev + 1) % socialPulseItems.length);
                }
              }}
              className="text-[11px] font-extrabold text-amber-950 truncate text-left cursor-pointer hover:text-emerald-700 transition"
              title={curPulse.text}
            >
              {curPulse.text}
            </button>
            <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-200/80 text-amber-900">
              {currentWeather === 'rain' ? '🌧️' : currentWeather === 'fog' ? '🌫️' : '☀️'}
            </span>
            <button
              type="button"
              aria-label="Ẩn bảng tin"
              onClick={e => {
                e.stopPropagation();
                setPulseDismissed(true);
              }}
              className="shrink-0 w-4 h-4 rounded-full hover:bg-amber-200 text-amber-800 flex items-center justify-center text-[10px] font-black cursor-pointer"
            >
              ×
            </button>
          </div>
        );
      })()}

      {/* Open World HUD: Clickable Minimap (Top-Right), Virtual Joystick (Bottom-Left) & Zoom Controls (Bottom-Right) */}
      <OpenWorldHud
        playerPos={farmerPos}
        camPos={camPos}
        viewSize={viewSize}
        zoom={zoom}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        currentZone={currentZone}
        isVisiting={isVisiting}
        onFastTravel={handleFastTravel}
        onJoystickChange={(dx, dy) => {
          joystickRef.current = { dx, dy };
        }}
        onZoomIn={() => handleZoomByStep(ZOOM_STEP)}
        onZoomOut={() => handleZoomByStep(-ZOOM_STEP)}
        onResetZoom={handleResetZoom}
      />

      {/* Classic "Nông Trại Vui Vẻ" Tool Dock — Bottom Center above Bottom Nav */}
      {(() => {
        const dryPlotsCount = displayPlots.filter(
          p => p.isUnlocked && p.cropId && p.growthStage < 3 && (p.careEvent ?? (!p.watered ? 'dry' : null)) === 'dry'
        ).length;
        const pestWeedPlotsCount = displayPlots.filter(p => {
          const ev = p.isUnlocked && p.cropId && p.growthStage < 3 ? p.careEvent : null;
          return ev === 'weeds' || ev === 'pests';
        }).length;
        const lockedPlotsCount = !isVisiting ? displayPlots.filter(p => !p.isUnlocked).length : 0;
        const untilledPlotsCount = !isVisiting
          ? displayPlots.filter(p => p.isUnlocked && !p.cropId && !p.tilled).length
          : 0;
        const tilledEmptyPlotsCount = !isVisiting
          ? displayPlots.filter(p => p.isUnlocked && !p.cropId && Boolean(p.tilled)).length
          : 0;
        const harvestableCount = isVisiting
          ? displayPlots.filter(p => p.isUnlocked && p.cropId && p.growthStage === 3 && !p.stolenByMe).length
          : readyPlotsCount;

        const tools: Array<{
          id: 'cursor' | 'shovel' | 'seed' | 'water' | 'care' | 'harvest';
          icon: string;
          label: string;
          title: string;
          count?: number;
          badgeClass: string;
          activeClass: string;
        }> = [
          {
            id: 'cursor',
            icon: '↖️',
            label: 'Chuột',
            title: 'Mũi tên: Xem thông tin / Đi dạo / Tương tác công trình',
            badgeClass: 'bg-amber-600 text-white',
            activeClass: 'bg-gradient-to-b from-amber-200 to-amber-300 border-amber-900 ring-2 ring-amber-400/70',
          },
          {
            id: 'shovel',
            icon: '⛏️',
            label: 'Cuốc',
            title: 'Cuốc: Xới đất trống hoặc mở khóa ô đất bị khóa',
            count: untilledPlotsCount + lockedPlotsCount,
            badgeClass: 'bg-stone-600 text-white',
            activeClass: 'bg-gradient-to-b from-orange-200 to-amber-300 border-amber-900 ring-2 ring-orange-400/70',
          },
          {
            id: 'seed',
            icon: '🌱',
            label: 'Hạt',
            title: 'Túi hạt: Gieo hạt lên ô đất đã xới',
            count: tilledEmptyPlotsCount,
            badgeClass: 'bg-emerald-600 text-white',
            activeClass: 'bg-gradient-to-b from-emerald-200 to-lime-300 border-emerald-900 ring-2 ring-emerald-400/70',
          },
          {
            id: 'water',
            icon: '💧',
            label: 'Tưới',
            title: 'Bình tưới: Tưới nước cho ô đất bị khô',
            count: dryPlotsCount,
            badgeClass: 'bg-sky-500 text-white',
            activeClass: 'bg-gradient-to-b from-sky-200 to-cyan-300 border-sky-900 ring-2 ring-sky-400/80',
          },
          {
            id: 'care',
            icon: '🐛',
            label: 'Chăm',
            title: 'Bắt sâu & Nhổ cỏ: Xử lý cỏ dại và sâu bệnh',
            count: pestWeedPlotsCount,
            badgeClass: 'bg-lime-600 text-white',
            activeClass: 'bg-gradient-to-b from-lime-200 to-emerald-300 border-lime-900 ring-2 ring-lime-400/80',
          },
          {
            id: 'harvest',
            icon: '✋',
            label: 'Hái',
            title: isVisiting ? 'Bàn tay: Hái trộm cây chín ở nhà bạn' : 'Bàn tay: Thu hoạch cây chín',
            count: harvestableCount,
            badgeClass: 'bg-rose-500 text-white',
            activeClass: 'bg-gradient-to-b from-yellow-200 to-amber-300 border-amber-900 ring-2 ring-yellow-400/80',
          },
        ];

        return (
          <div
            className="absolute bottom-[106px] sm:bottom-[64px] left-1/2 -translate-x-1/2 z-30 pointer-events-auto select-none"
            onClick={e => e.stopPropagation()}
            role="toolbar"
            aria-label="Thanh công cụ nông trại"
          >
            <div className="flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-2xl bg-[#fff8ec]/95 backdrop-blur-md border-2 border-amber-800/85 shadow-[0_4px_0_rgba(120,53,15,0.38),0_8px_20px_rgba(69,26,3,0.18)]">
              {tools.map(tool => {
                const isSelected = activeTool === tool.id;
                const hasBadge = typeof tool.count === 'number' && tool.count > 0;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    title={tool.title}
                    aria-label={tool.title}
                    aria-pressed={isSelected}
                    onClick={() => {
                      soundService.playClick();
                      setActiveTool(tool.id);
                    }}
                    className={`relative flex flex-col items-center justify-center min-w-[40px] sm:min-w-[48px] h-[40px] sm:h-[46px] px-1 rounded-xl border-2 transition cursor-pointer ${
                      isSelected
                        ? `${tool.activeClass} -translate-y-1 shadow-[0_4px_0_rgba(120,53,15,0.35)]`
                        : 'bg-[#fffdf8] hover:bg-amber-100/90 border-amber-700/45 shadow-[0_2px_0_rgba(120,53,15,0.2)] active:translate-y-0.5'
                    }`}
                  >
                    <span className="flex items-center justify-center w-[22px] h-[22px] sm:w-[24px] sm:h-[24px] leading-none">
                      <FarmToolIcon tool={tool.id} size={22} />
                    </span>
                    <span className={`text-[8.5px] sm:text-[9.5px] font-black leading-tight mt-0.5 ${isSelected ? 'text-amber-950' : 'text-amber-900/85'}`}>
                      {tool.label}
                    </span>
                    {hasBadge && (
                      <span
                        className={`absolute -top-1.5 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full text-[8px] font-black border border-white flex items-center justify-center shadow ${tool.badgeClass}`}
                      >
                        {tool.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Compact 2-Column Quick Action Toolbar - Upper Left (leaves top-right free for Minimap) */}
      <div className="hud-quickbar absolute top-12 left-2 sm:top-13 sm:left-3 z-30 grid grid-cols-2 gap-1.5 justify-items-start">
        {!isVisiting && (
          <>
            {/* Harvest All Button (Locked until Lv.40) */}
            <button
              type="button"
              title={
                autoToolsLocked
                  ? `Cần đạt Cấp ${AUTO_BUTTONS_UNLOCK_LEVEL} để mở khóa Thu hoạch tất cả`
                  : 'Thu hoạch tất cả cây chín'
              }
              onClick={(e) => {
                e.stopPropagation();
                if (autoToolsLocked) {
                  notifyAutoToolsLocked();
                  return;
                }
                soundService.playClick();
                if (readyPlotsCount === 0) {
                  onShowToast('Chưa có cây nào chín để thu hoạch!', 'info');
                  return;
                }
                const res = onHarvestAll();
                if (res.plotsCount > 0) {
                  soundService.playHarvest();
                  soundService.playCoin();
                  onShowToast(
                    `Thu hoạch ${res.plotsCount} ô: +${res.totalYield} nông sản, +${res.totalXp} XP!`,
                    'success'
                  );
                }
              }}
              className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 ${
                autoToolsLocked
                  ? 'bg-stone-200/90 border-stone-500 text-stone-500 opacity-65 shadow-[0_2px_0_#57534e]'
                  : readyPlotsCount > 0
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-amber-900 text-amber-950 shadow-[0_2px_0_#451a03] hover:brightness-110'
                  : 'bg-amber-100/90 backdrop-blur-sm border-amber-800/60 text-amber-700/75 shadow-[0_2px_0_#78350f]'
              }`}
            >
              <Wheat className="w-4 h-4" strokeWidth={2.5} />
              {autoToolsLocked ? (
                <span className="absolute -top-1 -right-1 w-[15px] h-[15px] rounded-full bg-amber-950 text-amber-100 text-[8px] border border-white flex items-center justify-center shadow">
                  🔒
                </span>
              ) : (
                readyPlotsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-rose-500 text-white text-[8px] font-black border border-white flex items-center justify-center shadow">
                    {readyPlotsCount}
                  </span>
                )
              )}
            </button>

            {/* Plant All Quick Button (Locked until Lv.40) */}
            {onPlantAll && (
              <button
                type="button"
                title={
                  autoToolsLocked
                    ? `Cần đạt Cấp ${AUTO_BUTTONS_UNLOCK_LEVEL} để mở khóa Trồng cây tất cả`
                    : 'Gieo tất cả ô đất đã xới'
                }
                onClick={(e) => {
                  e.stopPropagation();
                  if (autoToolsLocked) {
                    notifyAutoToolsLocked();
                    return;
                  }
                  soundService.playClick();
                  if (emptyPlotsCount === 0) {
                    onShowToast('Không có ô đất trống nào để gieo!', 'info');
                    return;
                  }
                  if (plots.filter(p => p.isUnlocked && !p.cropId && p.tilled).length === 0) {
                    onShowToast('Hãy dùng Cuốc xới đất trước khi gieo hạt!', 'info');
                    return;
                  }
                  if (seedInventory.length === 0) {
                    onShowToast('Túi đồ hết hạt giống rồi, hãy vào Cửa hàng mua thêm nhé!', 'error');
                    return;
                  }
                  setShowPlantAllModal(true);
                }}
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 ${
                  autoToolsLocked
                    ? 'bg-stone-200/90 border-stone-500 text-stone-500 opacity-65 shadow-[0_2px_0_#57534e]'
                    : emptyPlotsCount > 0 && seedInventory.length > 0
                    ? 'bg-gradient-to-b from-lime-300 to-emerald-500 border-emerald-950 text-white shadow-[0_2px_0_#064e3b] hover:brightness-110'
                    : 'bg-emerald-100/90 backdrop-blur-sm border-amber-800/60 text-emerald-700/75 shadow-[0_2px_0_#78350f] hover:brightness-110'
                }`}
              >
                <Sprout className="w-4 h-4" strokeWidth={2.5} />
                {autoToolsLocked ? (
                  <span className="absolute -top-1 -right-1 w-[15px] h-[15px] rounded-full bg-amber-950 text-amber-100 text-[8px] border border-white flex items-center justify-center shadow">
                    🔒
                  </span>
                ) : (
                  emptyPlotsCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-emerald-600 text-white text-[8px] font-black border border-white flex items-center justify-center shadow">
                      {emptyPlotsCount}
                    </span>
                  )
                )}
              </button>
            )}

            {/* Care All Button (Locked until Lv.40, Free with 15s cooldown) */}
            <button
              type="button"
              title={
                autoToolsLocked
                  ? `Cần đạt Cấp ${AUTO_BUTTONS_UNLOCK_LEVEL} để mở khóa Chăm sóc tất cả`
                  : 'Chăm sóc tất cả (tưới, nhổ cỏ, bắt sâu)'
              }
              onClick={(e) => {
                e.stopPropagation();
                if (autoToolsLocked) {
                  notifyAutoToolsLocked();
                  return;
                }
                soundService.playClick();
                if (careCooldownSec > 0) {
                  onShowToast(`Đợi ${careCooldownSec}s để dùng lại Chăm sóc tất cả!`, 'info');
                  return;
                }
                if (carePlotsCount === 0) {
                  onShowToast('Tất cả ô đất đều đang khỏe mạnh!', 'info');
                  return;
                }
                const res = onCareAll();
                if (res.plotsCount > 0) {
                  soundService.playWater();
                  res.plotIds.forEach(id => triggerPlotBounce(id));
                  setCareAllCooldownUntil(Date.now() + CARE_ALL_COOLDOWN_SEC * 1000);
                  onShowToast(`Đã chăm sóc ${res.plotsCount} ô đất (+${res.totalXp} XP)!`, 'success');
                }
              }}
              className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 ${
                autoToolsLocked
                  ? 'bg-stone-200/90 border-stone-500 text-stone-500 opacity-65 shadow-[0_2px_0_#57534e]'
                  : careCooldownSec > 0
                  ? 'bg-slate-200 border-slate-500 text-slate-600 shadow-[0_2px_0_#475569] cursor-not-allowed'
                  : carePlotsCount > 0
                  ? 'bg-gradient-to-b from-sky-300 to-sky-500 border-amber-900 text-white shadow-[0_2px_0_#451a03] hover:brightness-110'
                  : 'bg-sky-100/90 backdrop-blur-sm border-amber-800/60 text-sky-700/75 shadow-[0_2px_0_#78350f]'
              }`}
            >
              {!autoToolsLocked && careCooldownSec > 0 ? (
                <span className="text-[9px] font-black">{careCooldownSec}s</span>
              ) : (
                <Droplets className="w-4 h-4" strokeWidth={2.5} />
              )}
              {autoToolsLocked ? (
                <span className="absolute -top-1 -right-1 w-[15px] h-[15px] rounded-full bg-amber-950 text-amber-100 text-[8px] border border-white flex items-center justify-center shadow">
                  🔒
                </span>
              ) : (
                careCooldownSec === 0 && carePlotsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-emerald-500 text-white text-[8px] font-black border border-white flex items-center justify-center shadow">
                    {carePlotsCount}
                  </span>
                )
              )}
            </button>

            {/* Daily Order Board Button */}
            {onOpenOrders && (
              <button
                type="button"
                title="Bảng Đơn Hàng Hàng Ngày"
                onClick={(e) => {
                  e.stopPropagation();
                  soundService.playClick();
                  onOpenOrders();
                }}
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 hover:brightness-110 ${
                  readyOrdersCount > 0
                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-950 text-white shadow-[0_2px_0_#064e3b]'
                    : 'bg-[#fff7e6]/92 backdrop-blur-sm border-amber-800/70 text-amber-900 shadow-[0_2px_0_#78350f]'
                }`}
              >
                <ClipboardList className="w-4 h-4" strokeWidth={2.5} />
                {readyOrdersCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-amber-400 text-amber-950 text-[8px] font-black border border-white flex items-center justify-center shadow">
                    {readyOrdersCount}
                  </span>
                )}
              </button>
            )}

            {/* Daily Check-in & Lucky Wheel Gift Button */}
            {onOpenCheckIn && (
              <button
                type="button"
                title="Điểm danh 7 ngày & Vòng Quay May Mắn"
                onClick={(e) => {
                  e.stopPropagation();
                  soundService.playClick();
                  onOpenCheckIn();
                }}
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 hover:brightness-110 ${
                  canCheckIn || canSpinWheel
                    ? 'bg-gradient-to-b from-rose-400 to-rose-600 border-rose-950 text-white shadow-[0_2px_0_#881337]'
                    : 'bg-rose-100/90 backdrop-blur-sm border-amber-800/60 text-rose-600/80 shadow-[0_2px_0_#78350f]'
                }`}
              >
                <Gift className="w-4 h-4" strokeWidth={2.5} />
                {(canCheckIn || canSpinWheel) && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-300 border border-rose-900 animate-ping" />
                )}
                {(canCheckIn || canSpinWheel) && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white" />
                )}
              </button>
            )}

            {/* Collection Book Button */}
            {onOpenCollection && (
              <button
                type="button"
                title="Sổ Tay Bộ Sưu Tập"
                onClick={(e) => {
                  e.stopPropagation();
                  soundService.playClick();
                  onOpenCollection();
                }}
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 hover:brightness-110 ${
                  claimableCollectionCount > 0
                    ? 'bg-gradient-to-b from-amber-300 to-orange-500 border-amber-950 text-amber-950 shadow-[0_2px_0_#7c2d12]'
                    : 'bg-amber-50/92 backdrop-blur-sm border-amber-800/70 text-amber-800 shadow-[0_2px_0_#78350f]'
                }`}
              >
                <BookOpen className="w-4 h-4" strokeWidth={2.5} />
                {claimableCollectionCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-rose-500 text-white text-[8px] font-black border border-white flex items-center justify-center shadow animate-bounce">
                    {claimableCollectionCount}
                  </span>
                )}
              </button>
            )}

            {/* Weekend Festival & Random Events Button */}
            {onOpenEvents && (
              <button
                type="button"
                title="Lễ Hội Hợp Tác Xã Cuối Tuần & Sự Kiện"
                onClick={(e) => {
                  e.stopPropagation();
                  soundService.playClick();
                  onOpenEvents();
                }}
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 hover:brightness-110 ${
                  isWeekend
                    ? 'bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 border-amber-950 text-white shadow-[0_2px_0_#7c2d12] animate-pulse'
                    : 'bg-gradient-to-b from-amber-50 to-orange-100 border-amber-800/70 text-orange-800 shadow-[0_2px_0_#78350f]'
                }`}
              >
                <CalendarHeart className="w-4 h-4" strokeWidth={2.5} />
                {isWeekend && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-yellow-300 border border-rose-900" />
                )}
              </button>
            )}
          </>
        )}

        {/* Day / Night Quick Toggle Button */}
        <button
          type="button"
          title="Chuyển ánh sáng (Tự động / Sáng / Chiều / Tối)"
          onClick={(e) => {
            e.stopPropagation();
            soundService.playClick();
            cycleTimeMode();
          }}
          className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 hover:brightness-110 ${
            timeMode === 'night'
              ? 'bg-gradient-to-b from-indigo-700 to-slate-900 border-indigo-200 text-amber-200 shadow-[0_2px_0_#0f172a]'
              : timeMode === 'sunset'
              ? 'bg-gradient-to-b from-orange-400 to-rose-500 border-amber-950 text-amber-50 shadow-[0_2px_0_#7c2d12]'
              : timeMode === 'day'
              ? 'bg-gradient-to-b from-yellow-200 to-amber-400 border-amber-900 text-amber-950 shadow-[0_2px_0_#78350f]'
              : 'bg-gradient-to-b from-sky-200 to-indigo-300 border-slate-800 text-slate-900 shadow-[0_2px_0_#1e293b]'
          }`}
        >
          {timeMode === 'auto' ? (
            <SunMoon className="w-4 h-4" strokeWidth={2.5} />
          ) : timeMode === 'day' ? (
            <Sun className="w-4 h-4" strokeWidth={2.5} />
          ) : timeMode === 'sunset' ? (
            <Sunset className="w-4 h-4" strokeWidth={2.5} />
          ) : (
            <Moon className="w-4 h-4" strokeWidth={2.5} />
          )}
          <span className="absolute -bottom-1.5 px-1 py-[0.5px] rounded-full bg-amber-950 text-amber-100 text-[7px] font-black leading-tight border border-amber-200/80 whitespace-nowrap">
            {timeMode === 'auto' ? 'Auto' : timeMode === 'day' ? 'Sáng' : timeMode === 'sunset' ? 'Chiều' : 'Tối'}
          </span>
        </button>

        {/* Seasonal Theme Switcher Button + Popover */}
        <div className="relative">
          <button
            type="button"
            title="Chủ đề mùa (Mặc định / Mùa Đông / Mùa Xuân)"
            onClick={(e) => {
              e.stopPropagation();
              soundService.playClick();
              setShowThemeMenu(prev => !prev);
            }}
            className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 hover:brightness-110 ${
              isWinter
                ? 'bg-gradient-to-b from-cyan-100 to-sky-300 border-sky-900 text-sky-950 shadow-[0_2px_0_#0c4a6e]'
                : isSpring
                ? 'bg-gradient-to-b from-rose-200 to-pink-400 border-rose-900 text-rose-950 shadow-[0_2px_0_#881337]'
                : 'bg-gradient-to-b from-emerald-200 to-green-400 border-emerald-900 text-emerald-950 shadow-[0_2px_0_#14532d]'
            }`}
          >
            {isWinter ? (
              <span className="text-sm leading-none">❄️</span>
            ) : isSpring ? (
              <span className="text-sm leading-none">🌸</span>
            ) : (
              <Palette className="w-4 h-4" strokeWidth={2.5} />
            )}
          </button>

          {showThemeMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-11 top-0 w-56 max-h-[75vh] overflow-y-auto bg-amber-50/98 border-3 border-amber-800 rounded-2xl p-2 shadow-[0_6px_0_rgba(69,26,3,0.45)] animate-fade-in"
            >
              <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-amber-800 border-b border-amber-300 mb-1.5">
                Chủ đề mùa
              </div>
              {[
                { id: 'default' as SeasonTheme, icon: '☀️', title: 'Mặc định', sub: 'Ngày thường nắng ấm' },
                { id: 'winter' as SeasonTheme, icon: '🎄', title: 'Mùa Đông', sub: 'Giáng Sinh · Tuyết rơi' },
                { id: 'spring' as SeasonTheme, icon: '🏮', title: 'Mùa Xuân', sub: 'Tết · Hoa đào & mai' },
              ].map(opt => {
                const active = seasonTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      selectSeasonTheme(opt.id);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-left transition mb-1 last:mb-0 border-2 ${
                      active
                        ? 'bg-amber-200 border-amber-700 text-amber-950 shadow-sm'
                        : 'bg-white/80 hover:bg-amber-100 border-transparent text-amber-900'
                    }`}
                  >
                    <span className="text-base leading-none">{opt.icon}</span>
                    <div className="min-w-0 leading-tight">
                      <div className="text-xs font-black truncate">{opt.title}</div>
                      <div className="text-[10px] font-bold text-amber-700 truncate">{opt.sub}</div>
                    </div>
                  </button>
                );
              })}

              {!isVisiting && onUpdateDecoration && (
                <div className="mt-2 pt-2 border-t border-amber-300 space-y-2 px-1">
                  <div className="px-1 text-[10px] font-black uppercase tracking-wider text-amber-800">
                    Trang trí miễn phí
                  </div>

                  <div>
                    <div className="text-[10px] font-bold text-amber-900 mb-1">🏠 Màu mái nhà chính</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {HOUSE_ROOF_OPTIONS.map(opt => {
                        const selected = activeDecor.roofStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            title={opt.name}
                            onClick={() => {
                              soundService.playClick();
                              onUpdateDecoration({ roofStyle: opt.id });
                            }}
                            className={`h-7 rounded-lg border-2 transition cursor-pointer ${
                              selected ? 'border-amber-950 scale-105 shadow-sm' : 'border-white/80 hover:scale-105'
                            }`}
                            style={{ backgroundColor: opt.swatch }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold text-amber-900 mb-1">🪵 Kiểu hàng rào</div>
                    <div className="grid grid-cols-3 gap-1">
                      {FENCE_STYLE_OPTIONS.map(opt => {
                        const selected = activeDecor.fenceStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              onUpdateDecoration({ fenceStyle: opt.id });
                            }}
                            className={`px-1.5 py-1 rounded-lg text-[10px] font-extrabold border-2 transition cursor-pointer truncate ${
                              selected
                                ? 'bg-amber-200 border-amber-800 text-amber-950'
                                : 'bg-white/80 border-amber-200 text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {opt.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold text-amber-900 mb-1">🐾 Thảm Nhà Thú Cưng</div>
                    <div className="grid grid-cols-3 gap-1">
                      {PET_RUG_OPTIONS.map(opt => {
                        const selected = activeDecor.petRugStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              onUpdateDecoration({ petRugStyle: opt.id });
                            }}
                            className={`px-1.5 py-1 rounded-lg text-[10px] font-extrabold border-2 transition cursor-pointer truncate ${
                              selected
                                ? 'bg-amber-200 border-amber-800 text-amber-950'
                                : 'bg-white/80 border-amber-200 text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {opt.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* True 2400x1600 2.5D Scrolling Open World Stage (Pointer Pan + Pinch-to-Zoom + Wheel Zoom) */}
      <div
        ref={viewportRef}
        className={`relative z-10 w-full h-full overflow-hidden touch-none ${
          isEditorInteractive && editorMode === 'add'
            ? 'cursor-crosshair'
            : isPanning
              ? 'cursor-grabbing'
              : 'cursor-grab'
        }`}
        style={{ touchAction: 'none' }}
        onPointerDownCapture={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          const target = e.target as HTMLElement | null;
          if (target?.closest?.('button')) return;

          if (clearClickTimerRef.current !== null) {
            window.clearTimeout(clearClickTimerRef.current);
            clearClickTimerRef.current = null;
          }

          const map = activePointersRef.current;
          map.set(e.pointerId, { x: e.clientX, y: e.clientY });

          if (map.size === 1) {
            suppressClickRef.current = false;
            pinchStartRef.current = null;
            panStartRef.current = {
              pointerId: e.pointerId,
              startX: e.clientX,
              startY: e.clientY,
              camX: camPosRef.current.x,
              camY: camPosRef.current.y,
              moved: false,
            };
          } else if (map.size === 2) {
            const pts = Array.from(map.values());
            const dx = pts[1].x - pts[0].x;
            const dy = pts[1].y - pts[0].y;
            const dist = Math.max(12, Math.hypot(dx, dy));
            const midX = (pts[0].x + pts[1].x) / 2;
            const midY = (pts[0].y + pts[1].y) / 2;
            const rect = e.currentTarget.getBoundingClientRect();
            const z = zoomRef.current;
            pinchStartRef.current = {
              startDist: dist,
              startZoom: z,
              worldMidX: camPosRef.current.x + (midX - rect.left) / z,
              worldMidY: camPosRef.current.y + (midY - rect.top) / z,
            };
            panStartRef.current = null;
            suppressClickRef.current = true;
            manualCameraRef.current = true;
            setIsPanning(true);
          }
        }}
        onPointerMove={(e) => {
          const itemDrag = itemDragRef.current;
          if (itemDrag && itemDrag.pointerId === e.pointerId) {
            const z = zoomRef.current;
            const dx = (e.clientX - itemDrag.startClientX) / z;
            const dy = (e.clientY - itemDrag.startClientY) / z;
            if (!itemDrag.moved && Math.hypot(e.clientX - itemDrag.startClientX, e.clientY - itemDrag.startClientY) > 3) {
              itemDrag.moved = true;
            }
            if (itemDrag.moved) {
              const nx = Math.max(0, Math.min(2400, Math.round(itemDrag.startWorldX + dx)));
              const ny = Math.max(0, Math.min(1600, Math.round(itemDrag.startWorldY + dy)));
              let next = cloneMapLayout(mapLayoutRef.current);
              if (isMapLayoutClusterKey(itemDrag.id)) {
                const prevEntry = getClusterEntry(next, itemDrag.id);
                next = setClusterEntry(next, itemDrag.id, { ...prevEntry, x: nx, y: ny });
              } else {
                const cIdx = next.customItems.findIndex(c => c.id === itemDrag.id);
                if (cIdx >= 0) {
                  next.customItems[cIdx] = { ...next.customItems[cIdx], x: nx, y: ny };
                } else {
                  const prevOv = next.overrides[itemDrag.id] ?? {};
                  next.overrides[itemDrag.id] = { ...prevOv, x: nx, y: ny };
                }
              }
              mapLayoutRef.current = next;
              setMapLayout(next);
            }
            return;
          }

          const map = activePointersRef.current;
          if (!map.has(e.pointerId)) return;
          map.set(e.pointerId, { x: e.clientX, y: e.clientY });

          if (map.size >= 2 && pinchStartRef.current) {
            const pts = Array.from(map.values());
            const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
            const midX = (pts[0].x + pts[1].x) / 2;
            const midY = (pts[0].y + pts[1].y) / 2;
            const rect = e.currentTarget.getBoundingClientRect();
            const pinch = pinchStartRef.current;
            const nextZoom = Math.max(
              MIN_ZOOM,
              Math.min(MAX_ZOOM, Math.round(pinch.startZoom * (dist / pinch.startDist) * 1000) / 1000)
            );
            const nextCam = clampCamera(
              pinch.worldMidX - (midX - rect.left) / nextZoom,
              pinch.worldMidY - (midY - rect.top) / nextZoom,
              nextZoom
            );
            zoomRef.current = nextZoom;
            setZoom(nextZoom);
            camPosRef.current = nextCam;
            setCamPos(nextCam);
            return;
          }

          const pan = panStartRef.current;
          if (map.size === 1 && pan && pan.pointerId === e.pointerId) {
            const dx = e.clientX - pan.startX;
            const dy = e.clientY - pan.startY;
            if (!pan.moved && Math.hypot(dx, dy) > 8) {
              pan.moved = true;
              suppressClickRef.current = true;
              manualCameraRef.current = true;
              setIsPanning(true);
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // ignore synthetic pointer capture errors
              }
            }
            if (pan.moved) {
              const z = zoomRef.current;
              const nextCam = clampCamera(pan.camX - dx / z, pan.camY - dy / z, z);
              camPosRef.current = nextCam;
              setCamPos(nextCam);
            }
          }
        }}
        onPointerUp={(e) => {
          const itemDrag = itemDragRef.current;
          if (itemDrag && itemDrag.pointerId === e.pointerId) {
            if (itemDrag.moved) {
              setHistoryPast(past => [...past.slice(-39), itemDrag.beforeSnapshot]);
              setHistoryFuture([]);
              persistAdminDraft(mapLayoutRef.current);
            }
            itemDragRef.current = null;
            if (clearClickTimerRef.current !== null) {
              window.clearTimeout(clearClickTimerRef.current);
            }
            clearClickTimerRef.current = window.setTimeout(() => {
              suppressClickRef.current = false;
              clearClickTimerRef.current = null;
            }, 90);
          }

          const map = activePointersRef.current;
          map.delete(e.pointerId);
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            // ignore
          }
          if (map.size < 2) {
            pinchStartRef.current = null;
          }
          if (map.size === 1) {
            const [[remainingId, pt]] = Array.from(map.entries());
            panStartRef.current = {
              pointerId: remainingId,
              startX: pt.x,
              startY: pt.y,
              camX: camPosRef.current.x,
              camY: camPosRef.current.y,
              moved: true,
            };
          } else if (map.size === 0) {
            panStartRef.current = null;
            setIsPanning(false);
            if (suppressClickRef.current) {
              clearClickTimerRef.current = window.setTimeout(() => {
                suppressClickRef.current = false;
                clearClickTimerRef.current = null;
              }, 80);
            }
          }
        }}
        onPointerCancel={(e) => {
          itemDragRef.current = null;
          activePointersRef.current.delete(e.pointerId);
          pinchStartRef.current = null;
          if (activePointersRef.current.size === 0) {
            panStartRef.current = null;
            setIsPanning(false);
            suppressClickRef.current = false;
          }
        }}
        onClickCapture={(e) => {
          if (suppressClickRef.current) {
            e.stopPropagation();
            e.preventDefault();
          }
        }}
        onClick={(e) => {
          if (suppressClickRef.current) return;
          if (showThemeMenu) {
            setShowThemeMenu(false);
            return;
          }
          const el = viewportRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const z = zoomRef.current;
          const wx = (e.clientX - rect.left) / z + camPosRef.current.x;
          const wy = (e.clientY - rect.top) / z + camPosRef.current.y;

          if (isEditorInteractive) {
            if (editorMode === 'add') {
              const cat = MAP_SPRITE_CATALOG.find(c => c.key === addSpriteKey);
              const newId = `c_${addSpriteKey}_${Date.now().toString(36)}`;
              const newItem: CustomMapItem = {
                id: newId,
                spriteKey: addSpriteKey,
                x: Math.max(0, Math.min(2400, Math.round(wx))),
                y: Math.max(0, Math.min(1600, Math.round(wy))),
                scaleX: 1,
                scaleY: 1,
                zIndex: cat?.defaultZ ?? 30,
                label: cat?.label ?? addSpriteKey,
                width: cat?.defaultWidth ?? 96,
              };
              const next = cloneMapLayout(mapLayoutRef.current);
              next.customItems.push(newItem);
              commitMapLayout(next, true);
              setSelectedMapId(newId);
              onShowToast(`Đã thêm ${newItem.label} tại (${newItem.x}, ${newItem.y})`, 'success');
              return;
            }
            setSelectedMapId(null);
            return;
          }

          const clamped = clampWorldPos(wx, wy);
          setWalkRing({ x: clamped.x, y: clamped.y, stamp: Date.now() });
          moveFarmerWorldTo(clamped.x, clamped.y, 'idle');
        }}
      >
        <div
          className="absolute top-0 left-0 will-change-transform"
          style={{
            width: WORLD_W,
            height: WORLD_H,
            transformOrigin: '0 0',
            transform: `translate3d(${-camPos.x * zoom}px, ${-camPos.y * zoom}px, 0) scale(${zoom})`,
          }}
        >
        <svg
          width={WORLD_W}
          height={WORLD_H}
          viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
          className="block"
          role="img"
          aria-label="Bản đồ Thế Giới Mở Nông Trại Ký Ức 2.5D"
        >
          <defs>
            <linearGradient id="meadowYardGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWinter ? '#9bd6a4' : '#7ede57'} />
              <stop offset="100%" stopColor={isWinter ? '#6cb377' : '#52b83a'} />
            </linearGradient>
            {/* Normal Soil */}
            <linearGradient id="soilTopDry" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#b0753f" />
              <stop offset="100%" stopColor="#8c5425" />
            </linearGradient>
            <linearGradient id="soilTopCrackedDry" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d2ab7a" />
              <stop offset="100%" stopColor="#ad8250" />
            </linearGradient>
            <linearGradient id="soilTopWet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#73451d" />
              <stop offset="100%" stopColor="#543011" />
            </linearGradient>
            {/* Red Soil (Đất Đỏ - Brick Red-Brown) */}
            <linearGradient id="soilTopRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#b84a32" />
              <stop offset="100%" stopColor="#8c2d19" />
            </linearGradient>
            <linearGradient id="soilTopRedWet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7d2514" />
              <stop offset="100%" stopColor="#59180b" />
            </linearGradient>
            <linearGradient id="soilTopRedDry" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d97b62" />
              <stop offset="100%" stopColor="#b0523c" />
            </linearGradient>
            {/* Black Soil (Đất Đen - Rich Fertile Humus) */}
            <linearGradient id="soilTopBlack" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3f3f46" />
              <stop offset="100%" stopColor="#1f2024" />
            </linearGradient>
            <linearGradient id="soilTopBlackWet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#26262a" />
              <stop offset="100%" stopColor="#0f1012" />
            </linearGradient>
            <linearGradient id="soilTopBlackDry" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#63636c" />
              <stop offset="100%" stopColor="#3e3e45" />
            </linearGradient>
            {/* Jade Soil (Đất Ngọc Lam - Lv.4) */}
            <linearGradient id="soilTopJade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
            <linearGradient id="soilTopJadeWet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#115e59" />
            </linearGradient>
            <linearGradient id="soilTopJadeDry" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5eead4" />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
            {/* Celestial Soil (Đất Thiên Hà - Lv.5) */}
            <linearGradient id="soilTopCelestial" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="52%" stopColor="#6d28d9" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="soilTopLocked" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9aa88c" />
              <stop offset="100%" stopColor="#7c8771" />
            </linearGradient>
            <filter id="hoverGoldGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#fde047" floodOpacity="0.95" />
            </filter>
            {/* Warm golden lantern light radial gradients for Night & Sunset */}
            <radialGradient id="lanternGroundGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
              <stop offset="48%" stopColor="#fbbf24" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lanternBulbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.72" />
              <stop offset="45%" stopColor="#fde047" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="dirtPathGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={isWinter ? '#e5d8c0' : '#ebd09a'} />
              <stop offset="50%" stopColor={isWinter ? '#d4c3a4' : '#dfc080'} />
              <stop offset="100%" stopColor={isWinter ? '#c4b08e' : '#cfb06e'} />
            </linearGradient>
          </defs>

          {/* Neighboring Open World Zones (North Forest, East Village Plaza, South Beach & Pier) */}
          <OpenWorldScenery
            isNight={isNight}
            isSunset={isSunset}
            isWinter={isWinter}
            isSpring={isSpring}
            isVisiting={isVisiting}
            claimedForageIds={claimedForageIds}
            overrides={mapLayout.overrides}
            hiddenIds={mapLayout.hiddenIds}
            editorActive={isEditorInteractive}
            selectedItemId={selectedMapId}
            zoom={zoom}
            proximityLandmarkId={activePrompt?.id ?? null}
            onEditorItemPointerDown={handleEditorItemPointerDown}
            onClickSeedShop={() => {
              soundService.playClick();
              moveFarmerWorldTo(seedShopPos.x, seedShopPos.y + 42, 'wave', '🌱', () => onOpenShop?.('seeds'));
            }}
            onClickFashionShop={() => {
              soundService.playClick();
              moveFarmerWorldTo(fashionShopPos.x, fashionShopPos.y + 42, 'wave', '👗', () => onOpenShop?.('fashion'));
            }}
            onClickPetShop={
              onOpenPetShop
                ? () => {
                    soundService.playClick();
                    moveFarmerWorldTo(petShopPos.x, petShopPos.y + 32, 'wave', '🎀', () => onOpenPetShop());
                  }
                : undefined
            }
            onClickContestBoard={() => {
              soundService.playClick();
              moveFarmerWorldTo(contestBoardPos.x, contestBoardPos.y + 28, 'wave', '🏆', () => onOpenLeaderboard?.());
            }}
            onClickBeachPier={() => {
              if (pondLocked) {
                notifyZoneLocked(ZONE_UNLOCK_LEVELS.fishPond, 'Ao cá');
                return;
              }
              soundService.playClick();
              moveFarmerWorldTo(WORLD_LANDMARKS.beachPier.x, WORLD_LANDMARKS.beachPier.y + 10, 'wave', '🎣', () => onOpenPond());
            }}
            onClickEnglishSchool={() => {
              soundService.playClick();
              moveFarmerWorldTo(englishSchoolPos.x, englishSchoolPos.y + 58, 'wave', '📚', () => setShowEnglishModal(true));
            }}
            onClickForage={handleForageClick}
          />

          {/* Background custom items (zIndex < 20) */}
          {renderCustomItemsBucket(-999, 20)}

          {/* Processing Mill & Daily Order Board placed inside East Village Plaza */}
          {!hiddenSet.has('processingMill') && (
            <g
              data-map-item-id="processingMill"
              transform={millTransform}
              className={isEditorInteractive ? 'cursor-move' : undefined}
              onPointerDown={
                isEditorInteractive
                  ? (e) => {
                      e.stopPropagation();
                      handleEditorItemPointerDown('processingMill', DEFAULT_MAP_LAYOUT.processingMill.x, DEFAULT_MAP_LAYOUT.processingMill.y, e);
                    }
                  : undefined
              }
              onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
            >
              <g opacity={millLocked && !isEditorInteractive ? 0.58 : 1}>
                <ProcessingMill
                  job={isVisiting ? null : processingJob}
                  factoryLevel={factoryLevel}
                  factoryQueue={isVisiting ? [] : factoryQueue}
                  x={millPos.x}
                  y={millPos.y}
                  readOnly={isVisiting}
                  isNight={isNight}
                  isWinter={isWinter}
                  zoom={zoom}
                  hideLabel={activePrompt?.id === 'processingMill'}
                  editorActive={isEditorInteractive}
                  onClick={
                    isEditorInteractive
                      ? () => {}
                      : () => {
                          if (isVisiting && visitingFriend) {
                            onShowToast(`Xưởng chế biến của ${visitingFriend.name}.`, 'info');
                          } else if (millLocked) {
                            notifyZoneLocked(ZONE_UNLOCK_LEVELS.processingMill, 'Xưởng chế biến');
                          } else {
                            soundService.playClick();
                            moveFarmerWorldTo(
                              millPos.x,
                              millPos.y + 52,
                              'wave',
                              '🏭',
                              onOpenMill
                            );
                          }
                        }
                  }
                />
              </g>
              {millLocked && !isEditorInteractive &&
                renderZoneLockBadge(millPos.x, millPos.y - 44, ZONE_UNLOCK_LEVELS.processingMill)}
              {isEditorInteractive && (
                <circle
                  cx={millPos.x}
                  cy={millPos.y - 24}
                  r={72}
                  pointerEvents="none"
                  fill={selectedMapId === 'processingMill' ? 'rgba(251,191,36,0.16)' : 'none'}
                  stroke={selectedMapId === 'processingMill' ? '#f59e0b' : 'rgba(245,158,11,0.45)'}
                  strokeWidth={selectedMapId === 'processingMill' ? 3 : 1.5}
                  strokeDasharray="6 4"
                />
              )}
            </g>
          )}
          {!hiddenSet.has('orderBoard') && (() => {
            const ov = mapLayout.overrides.orderBoard;
            const obX = ov?.x ?? WORLD_LANDMARKS.orderBoard.x;
            const obY = ov?.y ?? WORLD_LANDMARKS.orderBoard.y;
            const obSx = ov?.scaleX ?? 1;
            const obSy = ov?.scaleY ?? 1;
            const isSel = isEditorInteractive && selectedMapId === 'orderBoard';
            return (
              <g
                data-map-item-id="orderBoard"
                transform={`translate(${obX}, ${obY}) scale(${obSx}, ${obSy}) translate(${-obX}, ${-obY})`}
                className={isEditorInteractive ? 'cursor-move' : undefined}
                onPointerDown={
                  isEditorInteractive
                    ? (e) => {
                        e.stopPropagation();
                        handleEditorItemPointerDown('orderBoard', WORLD_LANDMARKS.orderBoard.x, WORLD_LANDMARKS.orderBoard.y, e);
                      }
                    : undefined
                }
                onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
              >
                <OrderBoardProp
                  x={obX}
                  y={obY}
                  readyCount={readyOrdersCount}
                  isWinter={isWinter}
                  readOnly={isVisiting}
                  zoom={zoom}
                  hideLabel={activePrompt?.id === 'orderBoard'}
                  editorActive={isEditorInteractive}
                  onClick={
                    isEditorInteractive
                      ? () => {}
                      : () => {
                          if (isVisiting && visitingFriend) {
                            onShowToast(`Bảng đơn hàng nhà ${visitingFriend.name}.`, 'info');
                          } else {
                            soundService.playClick();
                            moveFarmerWorldTo(
                              obX,
                              obY + 30,
                              'wave',
                              '📋',
                              () => onOpenOrders?.()
                            );
                          }
                        }
                  }
                />
                {isEditorInteractive && (
                  <circle
                    cx={obX}
                    cy={obY - 22}
                    r={44}
                    pointerEvents="none"
                    fill={isSel ? 'rgba(251,191,36,0.16)' : 'none'}
                    stroke={isSel ? '#f59e0b' : 'rgba(245,158,11,0.45)'}
                    strokeWidth={isSel ? 3 : 1.5}
                    strokeDasharray="6 4"
                  />
                )}
              </g>
            );
          })()}

          {/* Interactive Random Mini-Event: Mystery Merchant at Central Crossroads */}
          {!isVisiting && activeMiniEvent?.type === 'mystery_merchant' && Date.now() < activeMiniEvent.endsAt && (
            <g
              transform="translate(1285, 882)"
              className="iso-prop-group cursor-pointer"
              role="button"
              aria-label="Gặp Thương Lái Bí Ẩn"
              onClick={e => {
                e.stopPropagation();
                soundService.playClick();
                moveFarmerWorldTo(1265, 915, 'wave', '🧳', () => onOpenMerchant?.());
              }}
            >
              <ellipse cx="0" cy="8" rx="22" ry="8" fill="rgba(45,25,65,0.28)" />
              <rect x="-15" y="-22" width="30" height="28" rx="9" fill="#7c3aed" stroke="#3b0764" strokeWidth="2" />
              <circle cx="0" cy="-32" r="11" fill="#fde68a" stroke="#78350f" strokeWidth="1.8" />
              <polygon points="-14,-38 14,-38 7,-52 -7,-52" fill="#9333ea" stroke="#3b0764" strokeWidth="1.8" />
              <circle cx="-4" cy="-33" r="1.5" fill="#1e1b4b" />
              <circle cx="4" cy="-33" r="1.5" fill="#1e1b4b" />
              <path d="M-3,-28 Q0,-25 3,-28" stroke="#78350f" strokeWidth="1.4" fill="none" strokeLinecap="round" />
              <g transform="translate(0, -68)" pointerEvents="none">
                <rect x="-42" y="-12" width="84" height="21" rx="10" fill="#fef08a" stroke="#6b21a8" strokeWidth="2" />
                <text x="0" y="2" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#4c1d95">
                  {activeMiniEvent.merchantCropIcon} x{activeMiniEvent.merchantMult ?? 1.5} 🪙
                </text>
              </g>
            </g>
          )}

          {/* Interactive Random Mini-Event: Sparkling Gift Box near Crossroads */}
          {!isVisiting &&
            activeMiniEvent?.type === 'gift_box' &&
            !activeMiniEvent.giftClaimed &&
            Date.now() < activeMiniEvent.endsAt && (
              <g
                transform={`translate(${activeMiniEvent.giftX ?? 1265}, ${activeMiniEvent.giftY ?? 952})`}
                className="iso-prop-group cursor-pointer"
                role="button"
                aria-label="Nhặt Hộp Quà Rơi"
                onClick={e => {
                  e.stopPropagation();
                  soundService.playCoin();
                  moveFarmerWorldTo(
                    activeMiniEvent.giftX ?? 1265,
                    (activeMiniEvent.giftY ?? 952) + 20,
                    'harvest',
                    '🎁',
                    () => onClaimGiftBox?.()
                  );
                }}
              >
                <ellipse cx="0" cy="8" rx="22" ry="8" fill="rgba(180,83,9,0.28)" />
                <circle cx="0" cy="-12" r="24" fill="rgba(253,224,71,0.32)" />
                <rect x="-15" y="-22" width="30" height="26" rx="5" fill="#f43f5e" stroke="#881337" strokeWidth="2" />
                <rect x="-4" y="-22" width="8" height="26" fill="#fde047" />
                <rect x="-17" y="-28" width="34" height="9" rx="3" fill="#fb7185" stroke="#881337" strokeWidth="1.8" />
                <rect x="-4" y="-28" width="8" height="9" fill="#fde047" />
                <text x="0" y="-36" textAnchor="middle" fontSize="14">
                  ✨
                </text>
              </g>
            )}

          {/* Visual cue at Fish Pond when Sacred Fish event is active */}
          {!isVisiting && activeMiniEvent?.type === 'sacred_fish' && Date.now() < activeMiniEvent.endsAt && (
            <g transform={`translate(${mapLayout.fishPond.x}, ${mapLayout.fishPond.y})`} pointerEvents="none">
              <ellipse cx="0" cy="0" rx="84" ry="38" fill="none" stroke="#fde047" strokeWidth="3.2" strokeDasharray="10 7" opacity="0.92" />
              <rect x="-56" y="-56" width="112" height="21" rx="10.5" fill="rgba(2,132,199,0.94)" stroke="#fde047" strokeWidth="1.8" />
              <text x="0" y="-42" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fef08a">
                🐋 Cá Thần +50% hiếm!
              </text>
            </g>
          )}

          {/* === CENTRAL FARM ZONE (all 20 soil plots, House, Pet House, Livestock, Fish Pond) === */}
          <g transform={`translate(${FARM_OX}, ${FARM_OY})`}>

          {/* Soft Meadow Crop Yard Pad (tucked tightly inside fence, synced with farmGrid calibration) */}
          <g
            data-map-item-id="farmGrid"
            transform={farmGridTransform}
            className={isEditorInteractive ? 'cursor-move' : undefined}
            onPointerDown={
              isEditorInteractive
                ? (e) => {
                    e.stopPropagation();
                    handleEditorItemPointerDown('farmGrid', DEFAULT_MAP_LAYOUT.farmGrid.x, DEFAULT_MAP_LAYOUT.farmGrid.y, e);
                  }
                : undefined
            }
            onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
          >
            <polygon
              points={`${yardTop.x},${yardTop.y} ${yardRight.x},${yardRight.y} ${yardBottom.x},${yardBottom.y} ${yardLeft.x},${yardLeft.y}`}
              fill="url(#meadowYardGrad)"
              stroke={isEditorInteractive && selectedMapId === 'farmGrid' ? '#f59e0b' : '#3d9129'}
              strokeWidth={isEditorInteractive && selectedMapId === 'farmGrid' ? 5 : 3.2}
              strokeDasharray={isEditorInteractive ? '10 6' : undefined}
              strokeLinejoin="round"
            />
          </g>

          {/* Soft grounded doorway mat right in front of Main House (no fake stone road overlay over world-map.png) */}
          <ellipse
            cx="188"
            cy="192"
            rx="46"
            ry="15"
            fill={isNight ? '#6e685e' : isWinter ? '#e8e2d4' : '#e8dec6'}
            stroke={isNight ? '#444038' : '#b2a284'}
            strokeWidth="2"
            pointerEvents="none"
          />

          {/* Natural 2-tree shade cluster behind NW upper lawn */}
          {renderFarmEditable('tree_nw_0', 'Cây tròn NW 1', -85, -55, 0.92, 0.92, () => (
            <ShadeTree x={0} y={0} scale={1} tint="bright" isWinter={isWinter} isSpring={isSpring} />
          ), 40, -34)}
          {renderFarmEditable('tree_nw_1', 'Cây tròn NW 2', -5, -85, 0.84, 0.84, () => (
            <ShadeTree x={0} y={0} scale={1} tint="warm" isWinter={isWinter} isSpring={isSpring} />
          ), 40, -34)}

          {/* Main House ("Nhà của tôi", ~2.9x farmer height) */}
          {renderFarmEditable('barn', 'Nhà chính', 188, 164, 1, 1, () => (
            <CartoonBarn
              x={0}
              y={0}
              isNight={isNight}
              isWinter={isWinter}
              roofStyle={activeDecor.roofStyle}
              zoom={zoom}
              hideLabel={activePrompt?.id === 'playerHouse'}
              editorActive={isEditorInteractive}
              onClick={
                isVisiting || isEditorInteractive
                  ? undefined
                  : () => {
                      soundService.playClick();
                      moveFarmerTo(188, 206, 'wave', '🏠', () => onOpenHouse?.(), 420);
                    }
              }
            />
          ), 82, -32, true)}
          {isWinter && renderFarmEditable('xmasTree_0', 'Cây thông Noel', 102, 214, 0.85, 0.85, () => (
            <MiniChristmasTree x={0} y={0} scale={1} />
          ), 32, -26)}

          {/* Wishing Well */}
          {renderFarmEditable('well_0', 'Giếng nước', 45, 255, 1, 1, () => (
            <WishingWell x={0} y={0} isWinter={isWinter} />
          ), 34, -22)}

          {/* Scarecrow */}
          {renderFarmEditable('scarecrow_0', 'Bù nhìn', 440, 96, 1, 1, () => (
            <Scarecrow x={0} y={0} isWinter={isWinter} />
          ), 30, -24)}

          {/* Natural 3-tree round shade arc framing outer WEST rim of the sunken Fish Pond */}
          {renderFarmEditable('tree_pond_0', 'Cây tròn bờ Ao 1', -510, 380, 0.94, 0.94, () => (
            <ShadeTree x={0} y={0} scale={1} tint="bright" isWinter={isWinter} isSpring={isSpring} />
          ), 40, -34)}
          {renderFarmEditable('tree_pond_1', 'Cây tròn bờ Ao 2', -445, 455, 0.88, 0.88, () => (
            <ShadeTree x={0} y={0} scale={1} tint="warm" isWinter={isWinter} isSpring={isSpring} />
          ), 40, -34)}
          {renderFarmEditable('tree_pond_2', 'Cây tròn bờ Ao 3', -435, 255, 0.9, 0.9, () => (
            <ShadeTree x={0} y={0} scale={1} tint="bright" isWinter={isWinter} isSpring={isSpring} />
          ), 40, -34)}

          {/* Hay Wheelbarrow */}
          {renderFarmEditable('wheelbarrow_0', 'Xe rơm', 1125, 215, 1, 1, () => (
            <HayWheelbarrow x={0} y={0} />
          ), 34, -18)}

          {/* Symmetric Back, Side & Front Fence wrapping the 20-plot Crop Field (toggleable via Admin showFence) */}
          <g transform={farmGridTransform}>
          {mapLayout.showFence && (
            <>
              <FenceSegment c1={C_MIN} r1={R_MAX} c2={C_MIN} r2={R_MIN} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
              <FenceSegment c1={C_MIN} r1={R_MIN} c2={C_MAX} r2={R_MIN} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
              <FenceSegment c1={C_MIN} r1={R_MAX} c2={C_MAX} r2={R_MAX} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
              <FenceSegment c1={C_MAX} r1={R_MIN} c2={C_MAX} r2={GATE_R1} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
              <FenceSegment c1={C_MAX} r1={GATE_R2} c2={C_MAX} r2={R_MAX} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />

              {fenceBackPosts.map(([c, r], idx) => (
                <FencePost key={idx} c={c} r={r} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
              ))}
              <FencePost c={C_MAX} r={GATE_R1} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
              <FencePost c={C_MAX} r={GATE_R2} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
              <FencePost c={C_MAX} r={R_MAX} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
            </>
          )}

          {/* Surprise Visitor (Stray Cat / Little Bird perched on the back fence!) */}
          {!isVisiting && surpriseVisitor && Date.now() < surpriseVisitor.expiresAt && (() => {
            const p = iso(2.0, R_MIN);
            return (
              <g
                transform={`translate(${p.x}, ${p.y - 38})`}
                className="cursor-pointer"
                role="button"
                aria-label="Khách ghé thăm bất ngờ"
                onClick={e => {
                  e.stopPropagation();
                  soundService.playClick();
                  onClaimSurpriseVisitor?.();
                }}
              >
                <rect x="-20" y="-22" width="40" height="32" fill="transparent" />
                <ellipse cx="0" cy="-2" rx="14" ry="12" fill="rgba(254,240,138,0.45)" className="animate-pulse" />
                <text x="0" y="6" textAnchor="middle" fontSize="24" style={{ userSelect: 'none' }}>
                  {surpriseVisitor.kind === 'cat' ? '🐱' : '🐦'}
                </text>
                <g transform="translate(0, -24)">
                  <rect x="-22" y="-10" width="44" height="17" rx="8.5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
                  <text x="0" y="2" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
                    ✨ Chào!
                  </text>
                </g>
              </g>
            );
          })()}

          {mapLayout.showFence && isSpring && (
            <>
              <RedLantern x={gateLeft.x + 8} y={gateLeft.y - 34} delay="0s" />
              <RedLantern x={gateRight.x - 8} y={gateRight.y - 34} delay="-1.4s" />
            </>
          )}
          </g>

          {/* Clustered Grass Tufts & Wildflowers */}
          {renderFarmEditable('grass_0', 'Bụi cỏ 1', 72, 268, 0.95, 0.95, () => <SoftGrassTuft x={0} y={0} scale={1} />, 18, -6)}
          {renderFarmEditable('grass_1', 'Bụi cỏ 2', 598, 412, 0.9, 0.9, () => <SoftGrassTuft x={0} y={0} scale={1} />, 18, -6)}
          {renderFarmEditable('grass_2', 'Bụi cỏ 3', -60, 588, 0.95, 0.95, () => <SoftGrassTuft x={0} y={0} scale={1} />, 18, -6)}
          {renderFarmEditable('grass_3', 'Bụi cỏ 4', 1152, 232, 0.92, 0.92, () => <SoftGrassTuft x={0} y={0} scale={1} />, 18, -6)}
          {renderFarmEditable('flower_0', 'Bụi hoa 1', 22, 272, 1, 1, () => <FlowerTuft x={0} y={0} color="#fef08a" />, 18, -6)}
          {renderFarmEditable('flower_1', 'Bụi hoa 2', 412, 108, 1, 1, () => <FlowerTuft x={0} y={0} color="#fbcfe8" />, 18, -6)}
          {renderFarmEditable('flower_2', 'Bụi hoa 3', -415, 420, 1, 1, () => <FlowerTuft x={0} y={0} color="#fbcfe8" />, 18, -6)}
          {renderFarmEditable('flower_3', 'Bụi hoa 4', -395, 510, 1, 1, () => <FlowerTuft x={0} y={0} color="#fef08a" />, 18, -6)}
          {renderFarmEditable('flower_4', 'Bụi hoa 5', 65, 555, 1, 1, () => <FlowerTuft x={0} y={0} color="#bae6fd" />, 18, -6)}
          {renderFarmEditable('flower_5', 'Bụi hoa 6', 1412, 410, 1, 1, () => <FlowerTuft x={0} y={0} color="#fde68a" />, 18, -6)}

          {/* Two Cozy Wooden Garden Benches */}
          {renderFarmEditable('bench_0', 'Ghế gỗ vườn 1', 140, 565, 1, 1, () => <GardenBench x={0} y={0} isWinter={isWinter} />, 30, -10)}
          {renderFarmEditable('bench_1', 'Ghế gỗ vườn 2', 575, 435, 1, 1, () => <GardenBench x={0} y={0} isWinter={isWinter} />, 30, -10)}

          {/* 4 Wooden Garden Lanterns */}
          {renderFarmEditable('gardenLantern_0', 'Đèn lồng vườn 1', 696, 294, 1, 1, () => <GardenLantern x={0} y={0} isNight={isNight} isSunset={isSunset} />, 24, -24)}
          {renderFarmEditable('gardenLantern_1', 'Đèn lồng vườn 2', 494, 412, 1, 1, () => <GardenLantern x={0} y={0} isNight={isNight} isSunset={isSunset} />, 24, -24)}
          {renderFarmEditable('gardenLantern_2', 'Đèn lồng vườn 3', 1252, 422, 1, 1, () => <GardenLantern x={0} y={0} isNight={isNight} isSunset={isSunset} />, 24, -24)}
          {renderFarmEditable('gardenLantern_3', 'Đèn lồng vườn 4', 1388, 422, 1, 1, () => <GardenLantern x={0} y={0} isNight={isNight} isSunset={isSunset} />, 24, -24)}

          {/* Guard Dog House overlooking the south-east Farm entry (calibrated via Admin mapLayout) */}
          {!hiddenSet.has('petHouse') && (
            <g
              data-map-item-id="petHouse"
              transform={petTransform}
              className={isEditorInteractive ? 'cursor-move' : undefined}
              onPointerDown={
                isEditorInteractive
                  ? (e) => {
                      e.stopPropagation();
                      handleEditorItemPointerDown('petHouse', DEFAULT_MAP_LAYOUT.petHouse.x, DEFAULT_MAP_LAYOUT.petHouse.y, e);
                    }
                  : undefined
              }
              onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
            >
              <g opacity={petHouseLocked && !isEditorInteractive ? 0.58 : 1}>
                <GuardDogHouse
                  guardDog={displayDog}
                  x={petLocalX}
                  y={petLocalY}
                  isFriend={isVisiting}
                  isNight={isNight}
                  isWinter={isWinter}
                  followingPetId={
                    !isVisiting &&
                    petFollowsOwner &&
                    followingPetId &&
                    (!ownedPets || ownedPets.includes(followingPetId))
                      ? followingPetId
                      : null
                  }
                  guardingPetId={
                    isVisiting
                      ? displayDog.breedId
                      : guardingPetId && (!ownedPets || ownedPets.includes(guardingPetId))
                      ? guardingPetId
                      : null
                  }
                  zoom={zoom}
                  hideLabel={activePrompt?.id === 'dogHouse'}
                  editorActive={isEditorInteractive}
                  onClick={
                    isEditorInteractive
                      ? () => {}
                      : () => {
                          if (isVisiting && visitingFriend) {
                            const chance = Math.round((visitingFriend.guardDogChance ?? 0.35) * 100);
                            moveFarmerTo(petLocalX - 32, petLocalY + 14, 'wave', '♥');
                            onShowToast(`🛡️ ${displayDog.name} đang canh gác nhà ${visitingFriend.name} (${chance}% cản trộm)!`, 'info');
                          } else if (petHouseLocked) {
                            notifyZoneLocked(ZONE_UNLOCK_LEVELS.petHouse, 'Nhà thú cưng');
                          } else {
                            moveFarmerTo(petLocalX - 32, petLocalY + 14, 'wave', '♥', onOpenDog, 360);
                          }
                        }
                  }
                />
              </g>
              {petHouseLocked && !isEditorInteractive &&
                renderZoneLockBadge(petLocalX, petLocalY - 46, ZONE_UNLOCK_LEVELS.petHouse)}
              {isEditorInteractive && (
                <circle
                  cx={petLocalX}
                  cy={petLocalY - 18}
                  r={46}
                  pointerEvents="none"
                  fill={selectedMapId === 'petHouse' ? 'rgba(251,191,36,0.16)' : 'none'}
                  stroke={selectedMapId === 'petHouse' ? '#f59e0b' : 'rgba(245,158,11,0.45)'}
                  strokeWidth={selectedMapId === 'petHouse' ? 3 : 1.5}
                  strokeDasharray="6 4"
                />
              )}
            </g>
          )}

          {/* Natural Organic Fish Pond nestled right inside the sunken West pond basin of world-map.png */}
          {!hiddenSet.has('fishPond') && (
            <g
              data-map-item-id="fishPond"
              transform={pondTransform}
              className={isEditorInteractive ? 'cursor-move' : undefined}
              onPointerDown={
                isEditorInteractive
                  ? (e) => {
                      e.stopPropagation();
                      handleEditorItemPointerDown('fishPond', DEFAULT_MAP_LAYOUT.fishPond.x, DEFAULT_MAP_LAYOUT.fishPond.y, e);
                    }
                  : undefined
              }
              onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
            >
              <g opacity={pondLocked && !isEditorInteractive ? 0.68 : 1}>
                <FishPond
                  fish={displayFish}
                  ownerLevel={displayOwnerLevel}
                  pondCapacity={isVisiting ? Math.max(6, displayFish.length) : pondCapacity}
                  centerX={pondLocalX}
                  centerY={pondLocalY}
                  readOnly={isVisiting}
                  zoom={zoom}
                  hideLabel={activePrompt?.id === 'fishPond'}
                  editorActive={isEditorInteractive}
                  onOpenPond={
                    isEditorInteractive
                      ? () => {}
                      : () => {
                          if (isVisiting && visitingFriend) {
                            moveFarmerTo(pondLocalX + 128, pondLocalY + 4, 'wave', '🐟', () => setShowFriendPondModal(true), 260);
                          } else if (pondLocked) {
                            notifyZoneLocked(ZONE_UNLOCK_LEVELS.fishPond, 'Ao cá');
                          } else {
                            moveFarmerTo(pondLocalX + 128, pondLocalY + 4, 'wave', '🐟', onOpenPond, 380);
                          }
                        }
                  }
                />
              </g>

              {/* Soft CSS-animated fireflies around the Fish Pond at night */}
              {isNight && (
                <g pointerEvents="none" transform={`translate(${pondFireflyDx}, ${pondFireflyDy})`}>
                  {POND_FIREFLIES.map((ff, i) => (
                    <circle
                      key={`pond-ff-${i}`}
                      cx={ff.x}
                      cy={ff.y}
                      r="2.6"
                      fill="#fef08a"
                      className="animate-firefly"
                      style={{
                        animationDuration: ff.dur,
                        animationDelay: ff.delay,
                      }}
                    />
                  ))}
                </g>
              )}
             
              {isEditorInteractive && (
                <ellipse
                  cx={pondLocalX}
                  cy={pondLocalY}
                  rx={162}
                  ry={88}
                  pointerEvents="none"
                  fill={selectedMapId === 'fishPond' ? 'rgba(251,191,36,0.12)' : 'none'}
                  stroke={selectedMapId === 'fishPond' ? '#f59e0b' : 'rgba(245,158,11,0.45)'}
                  strokeWidth={selectedMapId === 'fishPond' ? 3 : 1.5}
                  strokeDasharray="8 5"
                />
              )}
            </g>
          )}
          {!isVisiting && !hiddenSet.has('restaurant') && (
            <g
              data-map-item-id="restaurant"
              transform={restaurantTransform}
              className={isEditorInteractive ? 'cursor-move' : undefined}
              onPointerDown={
                isEditorInteractive
                  ? (e) => {
                      e.stopPropagation();
                      handleEditorItemPointerDown(
                        'restaurant',
                        DEFAULT_MAP_LAYOUT.restaurant.x,
                        DEFAULT_MAP_LAYOUT.restaurant.y,
                        e
                      );
                    }
                  : undefined
              }
              onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
            >
              <g opacity={restaurantLocked && !isEditorInteractive ? 0.58 : 1}>
                <RestaurantProp
                  centerX={restaurantLocalX}
                  centerY={restaurantLocalY}
                  level={1}
                  pendingCoins={restaurantLocked ? 0 : restaurantPendingCoins}
                  zoom={zoom}
                  hideLabel={activePrompt?.id === 'restaurant'}
                  editorActive={isEditorInteractive}
                  onOpenRestaurant={
                    isEditorInteractive
                      ? () => {}
                      : () => {
                          if (restaurantLocked) {
                            notifyZoneLocked(ZONE_UNLOCK_LEVELS.restaurant, 'Nhà Hàng Vui Vẻ');
                            return;
                          }
                          moveFarmerTo(
                            restaurantLocalX - 10,
                            restaurantLocalY + 70,
                            'wave',
                            '🍽️',
                            () => setShowRestaurant(true),
                            320
                          );
                        }
                  }
                />
              </g>
              {restaurantLocked && !isEditorInteractive &&
                renderZoneLockBadge(
                  restaurantLocalX,
                  restaurantLocalY - 46,
                  ZONE_UNLOCK_LEVELS.restaurant
                )}
              {isEditorInteractive && (
                <g pointerEvents="none">
                  <rect
                    x={restaurantLocalX - 96}
                    y={restaurantLocalY - 128}
                    width={192}
                    height={212}
                    rx={20}
                    fill={selectedMapId === 'restaurant' ? 'rgba(251,191,36,0.14)' : 'none'}
                    stroke={selectedMapId === 'restaurant' ? '#f59e0b' : 'rgba(245,158,11,0.5)'}
                    strokeWidth={selectedMapId === 'restaurant' ? 3.5 : 1.6}
                    strokeDasharray="8 5"
                  />
                  {selectedMapId === 'restaurant' && (
                    <g transform={`translate(${restaurantLocalX}, ${restaurantLocalY - 140})`}>
                      <rect x="-64" y="-12" width="128" height="22" rx="9" fill="#78350f" stroke="#fde68a" strokeWidth="1.6" />
                      <text x="0" y="3" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fef3c7">
                        🍽️ Nhà Hàng ({Math.round(restaurantEntry.x)},{Math.round(restaurantEntry.y)})
                      </text>
                    </g>
                  )}
                </g>
              )}
            </g>
          )}
          {/* Expanded Isometric Livestock Pen squarely inside the open East pasture clearing */}
          {!hiddenSet.has('livestockPen') && (
            <g
              data-map-item-id="livestockPen"
              transform={penTransform}
              className={isEditorInteractive ? 'cursor-move' : undefined}
              onPointerDown={
                isEditorInteractive
                  ? (e) => {
                      e.stopPropagation();
                      handleEditorItemPointerDown('livestockPen', DEFAULT_MAP_LAYOUT.livestockPen.x, DEFAULT_MAP_LAYOUT.livestockPen.y, e);
                    }
                  : undefined
              }
              onClick={isEditorInteractive ? (e) => e.stopPropagation() : undefined}
            >
              <g opacity={livestockLocked && !isEditorInteractive ? 0.58 : 1}>
                <LivestockPen
                  animals={displayAnimals}
                  centerX={penLocalX}
                  centerY={penLocalY}
                  zoom={zoom}
                  hideLabel={activePrompt?.id === 'livestockPen'}
                  editorActive={isEditorInteractive}
                  onOpenAnimals={
                    isEditorInteractive
                      ? () => {}
                      : () => {
                          if (isVisiting && visitingFriend) {
                            moveFarmerTo(penLocalX, penLocalY + 102, 'wave', '🐾');
                            onShowToast(`Chuồng trại của ${visitingFriend.name} (${visitingFriend.animals.length} vật nuôi).`, 'info');
                          } else if (livestockLocked) {
                            notifyZoneLocked(ZONE_UNLOCK_LEVELS.livestockPen, 'Chuồng thú');
                          } else {
                            moveFarmerTo(penLocalX, penLocalY + 102, 'wave', '🐾', onOpenAnimals, 400);
                          }
                        }
                  }
                />
              </g>
              {livestockLocked && !isEditorInteractive &&
                renderZoneLockBadge(penLocalX, penLocalY - 40, ZONE_UNLOCK_LEVELS.livestockPen)}
              {isEditorInteractive && (
                <ellipse
                  cx={penLocalX}
                  cy={penLocalY}
                  rx={185}
                  ry={110}
                  pointerEvents="none"
                  fill={selectedMapId === 'livestockPen' ? 'rgba(251,191,36,0.12)' : 'none'}
                  stroke={selectedMapId === 'livestockPen' ? '#f59e0b' : 'rgba(245,158,11,0.45)'}
                  strokeWidth={selectedMapId === 'livestockPen' ? 3 : 1.5}
                  strokeDasharray="8 5"
                />
              )}
            </g>
          )}

          {/* 20 True 3D Extruded Isometric Soil Plots (#1 - #20, 4x5 grid) */}
          <g transform={farmGridTransform}>
          {orderedPlots.map(({ plot, col, row }) => {
            const { x, y } = iso(col, row);
            const cropConfig = plot.cropId ? CROPS_CONFIG.find(c => c.id === plot.cropId) : null;
            const isReady = plot.growthStage === 3;
            const activeEvent = plot.isUnlocked && plot.cropId && !isReady
              ? plot.careEvent ?? (!plot.watered ? 'dry' : null)
              : null;
            const isDry = activeEvent === 'dry';
            const hasWeeds = activeEvent === 'weeds';
            const hasPests = activeEvent === 'pests';
            const isBouncing = Boolean(bouncingPlots[plot.id]);
            const levelLocked = !plot.isUnlocked && Boolean(plot.requiredLevel && displayOwnerLevel < plot.requiredLevel);

            const tier: SoilTier = normalizeSoilTier(plot.soilTier);
            const soilSprite = plot.isUnlocked ? getSoilSprite(tier) : undefined;
            const plotImg = !plot.isUnlocked
              ? PLOT_IMG_URLS.locked
              : soilSprite || (isDry ? PLOT_IMG_URLS.dry : plot.watered ? PLOT_IMG_URLS.wet : PLOT_IMG_URLS.dry);
            const usingSoilSprite = Boolean(plot.isUnlocked && soilSprite);

            const topFill = !plot.isUnlocked
              ? 'url(#soilTopLocked)'
              : tier === 'red'
              ? isDry
                ? 'url(#soilTopRedDry)'
                : plot.watered
                ? 'url(#soilTopRedWet)'
                : 'url(#soilTopRed)'
              : tier === 'black'
              ? isDry
                ? 'url(#soilTopBlackDry)'
                : plot.watered
                ? 'url(#soilTopBlackWet)'
                : 'url(#soilTopBlack)'
              : tier === 'jade'
              ? isDry
                ? 'url(#soilTopJadeDry)'
                : plot.watered
                ? 'url(#soilTopJadeWet)'
                : 'url(#soilTopJade)'
              : tier === 'celestial'
              ? 'url(#soilTopCelestial)'
              : isDry
              ? 'url(#soilTopCrackedDry)'
              : plot.watered
              ? 'url(#soilTopWet)'
              : 'url(#soilTopDry)';

            const sideLeftFill = !plot.isUnlocked
              ? '#66705d'
              : tier === 'red'
              ? isDry ? '#9c4330' : plot.watered ? '#52170b' : '#7a2515'
              : tier === 'black'
              ? isDry ? '#45454d' : plot.watered ? '#111113' : '#26262b'
              : tier === 'jade'
              ? isDry ? '#2a9c8e' : plot.watered ? '#0f514b' : '#0f766e'
              : tier === 'celestial'
              ? isDry ? '#8b5cf6' : plot.watered ? '#3b0764' : '#5b21b6'
              : isDry ? '#8d6840' : plot.watered ? '#4a290f' : '#73421a';

            const sideRightFill = !plot.isUnlocked
              ? '#525b4a'
              : tier === 'red'
              ? isDry ? '#783222' : plot.watered ? '#3b1007' : '#5c1a0e'
              : tier === 'black'
              ? isDry ? '#303036' : plot.watered ? '#09090b' : '#18181b'
              : tier === 'jade'
              ? isDry ? '#1f7a70' : plot.watered ? '#0b3c38' : '#115e59'
              : tier === 'celestial'
              ? isDry ? '#6d28d9' : plot.watered ? '#2e1065' : '#4c1d95'
              : isDry ? '#6f5030' : plot.watered ? '#361c09' : '#593112';

            const topStroke = !plot.isUnlocked
              ? '#444c3c'
              : tier === 'red'
              ? '#4c1309'
              : tier === 'black'
              ? '#f59e0b'
              : tier === 'jade'
              ? '#5eead4'
              : tier === 'celestial'
              ? '#fde047'
              : isDry ? '#5e4022' : plot.watered ? '#2f1908' : '#4a270d';

            return (
              <g
                key={plot.id}
                className="iso-plot-group"
                onClick={(e) => handlePlotClick(plot, e)}
              >
                {/* Ground contact shadow under extruded soil block */}
                <polygon
                  points={diamondPoints(x + 1.5, y + EXTRUDE + 2.5, TW + 1.5, TH + 1.5)}
                  fill="rgba(0,0,0,0.22)"
                />

                {/* Hover Golden Glow Outline */}
                <polygon
                  className="iso-plot-hover-glow"
                  points={diamondPoints(x, y, TW + 3.5, TH + 2)}
                  fill="rgba(253,224,71,0.22)"
                  stroke="#fde047"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  filter="url(#hoverGoldGlow)"
                />

                {/* Active Tool Target Highlight (Shovel / Water / Care / Harvest) */}
                {(() => {
                  const isUntilled = !isVisiting && plot.isUnlocked && !plot.cropId && !plot.tilled;
                  const matchShovel = activeTool === 'shovel' && (isUntilled || (!isVisiting && !plot.isUnlocked));
                  const matchWater = activeTool === 'water' && plot.isUnlocked && Boolean(plot.cropId) && !isReady && isDry;
                  const matchCare = activeTool === 'care' && plot.isUnlocked && Boolean(plot.cropId) && !isReady && (hasWeeds || hasPests);
                  const matchHarvest = activeTool === 'harvest' && plot.isUnlocked && Boolean(plot.cropId) && isReady && (!isVisiting || !plot.stolenByMe);
                  if (!matchShovel && !matchWater && !matchCare && !matchHarvest) return null;
                  const hlColor = matchShovel ? '#f59e0b' : matchWater ? '#38bdf8' : matchCare ? '#4ade80' : '#facc15';
                  const hlFill = matchShovel
                    ? 'rgba(245,158,11,0.2)'
                    : matchWater
                    ? 'rgba(56,189,248,0.22)'
                    : matchCare
                    ? 'rgba(74,222,128,0.22)'
                    : 'rgba(250,204,21,0.24)';
                  return (
                    <polygon
                      points={diamondPoints(x, y, TW + 3, TH + 2)}
                      fill={hlFill}
                      stroke={hlColor}
                      strokeWidth="3.2"
                      strokeLinejoin="round"
                      pointerEvents="none"
                      className="animate-pulse"
                    />
                  );
                })()}

                {/* Full-Block Isometric PNG Soil Sprite (with wet/dry tint & SVG fallback) */}
                {usingSoilSprite ? (
                  <>
                    <svg
                      x={x - TW - 2}
                      y={y - TH - 2}
                      width={TW * 2 + 4}
                      height={TH * 2 + EXTRUDE + 3}
                      viewBox="120 178 656 430"
                      preserveAspectRatio="none"
                      pointerEvents="none"
                      style={{
                        filter:
                          plot.watered && !isDry
                            ? 'brightness(0.84) saturate(1.14)'
                            : isDry
                            ? 'brightness(1.06) saturate(0.82)'
                            : undefined,
                      }}
                    >
                      <image href={soilSprite} width={896} height={756} />
                    </svg>
                    {/* Crisp golden/event highlight rim around top diamond */}
                    {(isReady || activeEvent) && (
                      <polygon
                        points={diamondPoints(x, y, TW - 1, TH - 1)}
                        fill="none"
                        stroke={isReady ? '#facc15' : '#fb923c'}
                        strokeWidth={isReady ? 2.8 : 2.1}
                        strokeLinejoin="round"
                        pointerEvents="none"
                        opacity={0.92}
                      />
                    )}
                    {/* Subtle wet sheen overlay when watered */}
                    {plot.watered && !isDry && (
                      <polygon
                        points={diamondPoints(x, y, TW - 3, TH - 2)}
                        fill="rgba(14, 165, 233, 0.08)"
                        pointerEvents="none"
                      />
                    )}
                    {/* Subtle grass trim rim peeking at front base */}
                    <path
                      d={`M ${x - TW + 5} ${y + EXTRUDE + 1} L ${x} ${y + TH + EXTRUDE + 1.5} L ${x + TW - 5} ${y + EXTRUDE + 1}`}
                      fill="none"
                      stroke="#399425"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      opacity="0.5"
                      pointerEvents="none"
                    />
                  </>
                ) : (
                  <>
                    {/* 3D Extruded Front-Left Face */}
                    <polygon
                      points={`${x - TW},${y} ${x},${y + TH} ${x},${y + TH + EXTRUDE} ${x - TW},${y + EXTRUDE}`}
                      fill={sideLeftFill}
                      stroke={topStroke}
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    />
                    {/* 3D Extruded Front-Right Face */}
                    <polygon
                      points={`${x},${y + TH} ${x + TW},${y} ${x + TW},${y + EXTRUDE} ${x},${y + TH + EXTRUDE}`}
                      fill={sideRightFill}
                      stroke={topStroke}
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    />

                    {/* Subtle Grass Trim Rim Peeking at Front Base */}
                    <path
                      d={`M ${x - TW + 5} ${y + EXTRUDE + 1} L ${x} ${y + TH + EXTRUDE + 1.5} L ${x + TW - 5} ${y + EXTRUDE + 1}`}
                      fill="none"
                      stroke="#399425"
                      strokeWidth="2"
                      strokeLinecap="round"
                      opacity="0.7"
                    />

                    {/* Top Diamond Surface */}
                    {plotImg ? (
                      <image
                        href={plotImg}
                        x={x - TW}
                        y={y - TH}
                        width={TW * 2}
                        height={TH * 2}
                        preserveAspectRatio="none"
                      />
                    ) : (
                      <polygon
                        points={diamondPoints(x, y, TW, TH)}
                        fill={topFill}
                        stroke={isReady ? '#facc15' : activeEvent ? '#fb923c' : topStroke}
                        strokeWidth={isReady ? 3.2 : activeEvent ? 2.6 : 2.2}
                        strokeLinejoin="round"
                      />
                    )}

                    {/* Unlocked Soil Furrow Lines */}
                    {plot.isUnlocked && !plotImg && (
                      <g opacity={isDry ? 0.38 : plot.watered ? 0.55 : 0.65}>
                        {[-16, -5, 6, 17].map((offset, idx) => (
                          <line
                            key={idx}
                            x1={x - 22 + offset * 0.55}
                            y1={y + offset * 0.5 + 7}
                            x2={x + 20 + offset * 0.55}
                            y2={y + offset * 0.5 - 14}
                            stroke={
                              tier === 'black'
                                ? '#09090b'
                                : tier === 'red'
                                ? '#4a1207'
                                : tier === 'jade'
                                ? '#0f514b'
                                : tier === 'celestial'
                                ? '#4c1d95'
                                : plot.watered && !isDry
                                ? '#291406'
                                : '#5e3413'
                            }
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                        ))}
                        {/* Subtle fertile golden humus flecks on Đất Đen / Đất Thiên Hà */}
                        {(tier === 'black' || tier === 'celestial') && (
                          <g fill="#facc15" opacity="0.72">
                            <circle cx={x - 16} cy={y - 2} r="1.4" />
                            <circle cx={x + 12} cy={y + 4} r="1.3" />
                            <circle cx={x - 2} cy={y - 10} r="1.1" />
                            <circle cx={x + 18} cy={y - 6} r="1.2" />
                          </g>
                        )}
                        {/* Subtle terracotta sheen dots on Đất Đỏ */}
                        {tier === 'red' && (
                          <g fill="#fca5a5" opacity="0.45">
                            <circle cx={x - 14} cy={y + 3} r="1.3" />
                            <circle cx={x + 14} cy={y - 3} r="1.2" />
                          </g>
                        )}
                        {/* Subtle crystal sheen dots on Đất Ngọc Lam */}
                        {tier === 'jade' && (
                          <g fill="#99f6e4" opacity="0.65">
                            <circle cx={x - 14} cy={y + 3} r="1.3" />
                            <circle cx={x + 14} cy={y - 3} r="1.2" />
                          </g>
                        )}
                      </g>
                    )}

                    {/* Cracked Soil Lines when DRY */}
                    {isDry && !plotImg && (
                      <g stroke="#6b4423" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.78">
                        <path d={`M${x - 24} ${y - 2} L${x - 14} ${y + 3} L${x - 18} ${y + 9}`} />
                        <path d={`M${x + 10} ${y - 9} L${x + 16} ${y - 2} L${x + 26} ${y - 1}`} />
                        <path d={`M${x - 4} ${y + 8} L${x + 6} ${y + 13} L${x + 1} ${y + 18}`} />
                      </g>
                    )}

                    {/* Subtle sunlit top edge highlight */}
                    <polyline
                      points={`${x - TW + 3},${y - 0.8} ${x},${y - TH + 2.5} ${x + TW - 3},${y - 0.8}`}
                      fill="none"
                      stroke={plot.isUnlocked ? 'rgba(255,235,200,0.32)' : 'rgba(255,255,255,0.26)'}
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </>
                )}

                {/* Locked State: Golden Padlock + Price / Level requirement */}
                {!plot.isUnlocked && (
                  <g transform={`translate(${x}, ${y})`}>
                    <ellipse cx="0" cy="3" rx="14" ry="6" fill="rgba(0,0,0,0.25)" />
                    <path
                      d="M-6 -9 V-14 C-6 -19 6 -19 6 -14 V-9"
                      fill="none"
                      stroke="#78350f"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M-6 -9 V-14 C-6 -19 6 -19 6 -14 V-9"
                      fill="none"
                      stroke={levelLocked ? '#e2e8f0' : '#fde68a'}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <rect
                      x="-9.5"
                      y="-10"
                      width="19"
                      height="13.5"
                      rx="3"
                      fill={levelLocked ? '#94a3b8' : '#f59e0b'}
                      stroke="#451a03"
                      strokeWidth="2"
                    />
                    <circle cx="0" cy="-3.8" r="2" fill="#451a03" />
                    <rect x="-1" y="-2.8" width="2" height="3.2" rx="0.8" fill="#451a03" />
                    <rect
                      x="-22"
                      y="7"
                      width="44"
                      height="12.5"
                      rx="6.2"
                      fill="rgba(40,26,12,0.84)"
                      stroke={levelLocked ? '#cbd5e1' : '#f59e0b'}
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="16.2"
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="900"
                      fill={levelLocked ? '#f1f5f9' : '#fef08a'}
                    >
                      {levelLocked ? `Lv.${plot.requiredLevel}` : `${plot.unlockCost}g`}
                    </text>
                  </g>
                )}

                {/* Unlocked Crop Rendering with Soft Oval Shadow, Care Events & Animations */}
                {plot.isUnlocked && plot.cropId && cropConfig && (
                  <g transform={`translate(${x}, ${y + 2})`}>
                    {/* Soft oval drop shadow grounding the crop onto soil */}
                    <ellipse cx="0" cy="1" rx="17" ry="7" fill="rgba(0,0,0,0.25)" />

                    {/* Weeds sprouting at plot corners when WEEDS event is active */}
                    {hasWeeds && (
                      <g className="animate-sway">
                        <g transform="translate(-26, 2)">
                          <path d="M-4 0 L-8 -12 L-1 -5 L1 -14 L4 -4 L9 -10 L6 0 Z" fill="#4d9a2a" stroke="#1b3d0f" strokeWidth="1.6" strokeLinejoin="round" />
                        </g>
                        <g transform="translate(24, -1)">
                          <path d="M-5 0 L-9 -10 L-2 -4 L0 -13 L3 -5 L8 -9 L5 0 Z" fill="#65b832" stroke="#1b3d0f" strokeWidth="1.6" strokeLinejoin="round" />
                        </g>
                        <g transform="translate(-14, 11)">
                          <path d="M-4 0 L-7 -9 L-1 -4 L2 -10 L4 0 Z" fill="#59a82b" stroke="#1b3d0f" strokeWidth="1.5" strokeLinejoin="round" />
                        </g>
                      </g>
                    )}

                    {/* Crop Artwork (scaled nicely for the compact 4x5 beds) */}
                    <g transform="scale(0.74)">
                      <g className={isBouncing ? 'animate-care-pop' : isReady ? 'animate-crop-bounce' : 'animate-sway'}>
                        <CropArtwork
                          cropId={plot.cropId}
                          stage={plot.growthStage}
                          imgUrl={getCropSprite(plot.cropId) || cropConfig.imageUrl || cropConfig.imgUrl}
                          isReady={isReady}
                        />
                      </g>
                    </g>

                    {/* Crawling green cartoon caterpillar when PESTS event is active */}
                    {hasPests && (
                      <g transform="translate(0, -14)">
                        <g className="animate-pest-crawl">
                          <circle cx="-7" cy="0" r="3.4" fill="#65a30d" stroke="#1a2e05" strokeWidth="1.5" />
                          <circle cx="-2.5" cy="-1" r="3.8" fill="#84cc16" stroke="#1a2e05" strokeWidth="1.5" />
                          <circle cx="2.5" cy="0" r="3.8" fill="#a3e635" stroke="#1a2e05" strokeWidth="1.5" />
                          <circle cx="7.5" cy="-1.5" r="4.2" fill="#bef264" stroke="#1a2e05" strokeWidth="1.6" />
                          {/* Eyes & tiny antennae */}
                          <circle cx="9" cy="-2.5" r="1" fill="#1a2e05" />
                          <path d="M8 -5.5 L10 -9 M11 -5 L13.5 -8" stroke="#1a2e05" strokeWidth="1.2" strokeLinecap="round" />
                        </g>
                      </g>
                    )}

                    {/* Floating Care Indicator Badge */}
                    {isDry && (
                      <g transform="translate(17, -33)" className="animate-water-bob">
                        <circle cx="0" cy="0" r="8.5" fill="rgba(255,255,255,0.95)" stroke="#0284c7" strokeWidth="1.8" />
                        <path d="M0 -5 C3.4 -0.8 4.2 1.8 0 4.6 C-4.2 1.8 -3.4 -0.8 0 -5 Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.1" />
                      </g>
                    )}
                    {hasWeeds && (
                      <g transform="translate(17, -33)" className="animate-water-bob">
                        <circle cx="0" cy="0" r="8.5" fill="rgba(255,255,255,0.95)" stroke="#3f8f20" strokeWidth="1.8" />
                        <path d="M-3.8 3.5 L-4.5 -2 L-1 1 L0 -4.5 L1.5 1 L4.5 -2 L3.5 3.5 Z" fill="#65c431" stroke="#1e4610" strokeWidth="1.1" strokeLinejoin="round" />
                      </g>
                    )}
                    {hasPests && (
                      <g transform="translate(17, -33)" className="animate-water-bob">
                        <circle cx="0" cy="0" r="8.5" fill="rgba(255,255,255,0.95)" stroke="#dc2626" strokeWidth="1.8" />
                        <circle cx="-2.8" cy="0.5" r="2.2" fill="#84cc16" stroke="#1a2e05" strokeWidth="1" />
                        <circle cx="0.6" cy="-0.4" r="2.4" fill="#a3e635" stroke="#1a2e05" strokeWidth="1" />
                        <circle cx="3.8" cy="-0.8" r="2.3" fill="#bef264" stroke="#1a2e05" strokeWidth="1" />
                      </g>
                    )}

                    {/* Mature Indicator: Player harvest sparkle OR Friend steal hand/basket icon */}
                    {isReady && !isVisiting && (
                      <g transform="translate(18, -32)">
                        <path
                          d="M0 -7 L1.9 -1.9 L7 0 L1.9 1.9 L0 7 L-1.9 1.9 L-7 0 L-1.9 -1.9 Z"
                          fill="#fef08a"
                          stroke="#a16207"
                          strokeWidth="1.2"
                        />
                      </g>
                    )}
                    {isReady && isVisiting && !plot.stolenByMe && (
                      <g transform="translate(18, -34)" className="animate-water-bob">
                        <circle cx="0" cy="0" r="10" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
                        {/* Cute harvest basket icon */}
                        <path d="M-4.5 -1 Q0 -7.5 4.5 -1" fill="none" stroke="#78350f" strokeWidth="1.6" strokeLinecap="round" />
                        <path d="M-5.5 -1 H5.5 L4 4.5 H-4 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.3" strokeLinejoin="round" />
                        <line x1="-2.2" y1="-1" x2="-1.8" y2="4.2" stroke="#78350f" strokeWidth="1" />
                        <line x1="2.2" y1="-1" x2="1.8" y2="4.2" stroke="#78350f" strokeWidth="1" />
                      </g>
                    )}
                    {isReady && isVisiting && plot.stolenByMe && (
                      <g transform="translate(0, -34)">
                        <rect x="-18" y="-7" width="36" height="13" rx="6.5" fill="rgba(41,37,36,0.82)" stroke="#e7e5e4" strokeWidth="1" />
                        <text x="0" y="2.5" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#f5f5f4">
                          Đã hái
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {/* Empty Unlocked Soil: distinguish un-tilled soil (needs Hoe) vs tilled soil (ready for seeds) */}
                {!isVisiting && plot.isUnlocked && !plot.cropId && (
                  plot.tilled ? (
                    <g transform={`translate(${x}, ${y})`} className="iso-plot-empty-cue">
                      <circle cx="0" cy="0" r="8.5" fill="rgba(255,248,220,0.35)" stroke="#fef3c7" strokeWidth="1.6" strokeDasharray="3 2" />
                      <path d="M-3.8 0 H3.8 M0 -3.8 V3.8" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
                    </g>
                  ) : (
                    <g pointerEvents="none">
                      <polygon
                        points={diamondPoints(x, y, TW - 3, TH - 2)}
                        fill="rgba(214, 193, 142, 0.38)"
                        stroke="rgba(245, 232, 195, 0.72)"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                      <g transform={`translate(${x}, ${y})`}>
                        <circle cx="0" cy="0" r="9" fill="rgba(69,26,3,0.45)" stroke="#fde68a" strokeWidth="1.3" />
                        <text x="0" y="3.5" textAnchor="middle" fontSize="9.5">
                          ⛏️
                        </text>
                      </g>
                    </g>
                  )
                )}
              </g>
            );
          })}
          </g>

          {/* Warm night lantern wash softly illuminating Crop Gate & Livestock Pen South Gate */}
          {isNight && (
            <g pointerEvents="none" opacity="0.5">
              <ellipse cx="696" cy="294" rx="88" ry="42" fill="url(#lanternGroundGlow)" />
              <ellipse cx="494" cy="412" rx="95" ry="46" fill="url(#lanternGroundGlow)" />
              <ellipse cx="1320" cy="422" rx="132" ry="56" fill="url(#lanternGroundGlow)" />
            </g>
          )}

          {/* Natural 2-tree shade cluster on SE grassy headland south of East pasture road */}
          {renderFarmEditable('tree_se_0', 'Cây tròn SE 1', 1100, 535, 0.86, 0.86, () => (
            <ShadeTree x={0} y={0} scale={1} tint="warm" isWinter={isWinter} isSpring={isSpring} />
          ), 40, -34)}
          {renderFarmEditable('tree_se_1', 'Cây tròn SE 2', 1175, 565, 0.78, 0.78, () => (
            <ShadeTree x={0} y={0} scale={1} tint="bright" isWinter={isWinter} isSpring={isSpring} />
          ), 40, -34)}
          </g>
          {/* END CENTRAL FARM ZONE */}

          {/* Midground custom items (20 <= zIndex < 50) */}
          {renderCustomItemsBucket(20, 50)}

          {/* Click-to-walk target ripple marker on world ground */}
          {walkRing && (
            <g
              key={walkRing.stamp}
              transform={`translate(${walkRing.x}, ${walkRing.y})`}
              pointerEvents="none"
            >
              <ellipse cx="0" cy="0" rx="18" ry="8.5" fill="none" stroke="#fef08a" strokeWidth="3" opacity="0.9" className="animate-ping" />
              <ellipse cx="0" cy="0" rx="8" ry="4" fill="#fde047" opacity="0.7" />
            </g>
          )}

          {/* Single following pet walking with owner on the farm map */}
          {!isVisiting && (() => {
            const effectiveFollowId =
              petFollowsOwner &&
              followingPetId &&
              (!ownedPets || ownedPets.includes(followingPetId))
                ? followingPetId
                : null;
            if (!effectiveFollowId) return null;
            const followSpecies = getPetSpecies(effectiveFollowId);
            const followCustom = getOrCreatePetCustomization(petShop, followSpecies.id);
            const followOffsetX = -farmerFacing * 36;
            const followOffsetY = -42;
            return (
              <g
                style={{
                  transform: `translate(${farmerPos.x + followOffsetX}px, ${farmerPos.y + followOffsetY}px)`,
                  transition: 'transform 220ms ease-out',
                  cursor: 'pointer',
                }}
                onClick={e => {
                  e.stopPropagation();
                  soundService.playClick();
                  onOpenDog();
                }}
              >
                <ellipse cx="0" cy="40" rx="14" ry="5" fill="rgba(0,0,0,0.18)" />
                <foreignObject x="-24" y="-6" width="48" height="48" overflow="visible">
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <PetSpriteArt
                      breed={followSpecies}
                      equippedIds={guardDog.equippedAccessoryIds ?? []}
                      mood="happy"
                      facing={farmerFacing === 1 ? 'right' : 'left'}
                      className="w-12 h-12"
                    />
                    <PetCustomLayers customization={followCustom} />
                  </div>
                </foreignObject>
              </g>
            );
          })()}

          {/* Customizable Farmer Character walking freely across the 2400x1600 Open World */}
          <g
            style={{
              transform: `translate(${farmerPos.x}px, ${farmerPos.y}px)`,
              cursor: 'pointer',
            }}
            onClick={e => {
              e.stopPropagation();
              soundService.playClick();
              playTempPose('wave', '👋');
              if (onOpenAvatarEditor) {
                onOpenAvatarEditor();
              }
            }}
          >
            <g
              transform={`translate(0, -68) scale(${farmerFacing}, 1)`}
              style={{ transformOrigin: '0px 68px' }}
            >
              <g transform="translate(-28, 0)">
                <svg x={0} y={0} width={56} height={72} viewBox="0 0 100 128" overflow="visible">
                  <FarmerAvatarSvg config={avatarConfig} equippedOutfit={equippedOutfit} pose={farmerPose} showShadow />
                </svg>
              </g>
            </g>
            {farmerBubble && (
              <g transform="translate(0, -78)" pointerEvents="none" className="animate-farmer-drops">
                <circle cx="0" cy="0" r="12" fill="rgba(255,253,245,0.96)" stroke="#7c553b" strokeWidth="1.8" />
                <text x="0" y="4.5" textAnchor="middle" fontSize="13">
                  {farmerBubble}
                </text>
              </g>
            )}
          </g>

          {/* Foreground custom items (zIndex >= 50) */}
          {renderCustomItemsBucket(50, 999)}
        </svg>

        {/* Floating Proximity Interaction Prompt Button directly over nearby landmark */}
        {activePrompt && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundService.playClick();
              activePrompt.onTrigger();
            }}
            style={{
              left: activePrompt.x,
              top: activePrompt.promptY,
              transform: `translate(-50%, -100%) scale(${getLabelInverseScale(zoom)})`,
              transformOrigin: 'center bottom',
            }}
            className="absolute z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fffaf0]/95 hover:bg-amber-100 text-amber-950 text-[11.5px] leading-tight font-extrabold border-[1.8px] border-amber-800/85 shadow-[0_2px_0_rgba(120,53,15,0.45)] active:translate-y-0.5 transition whitespace-nowrap cursor-pointer"
          >
            <span className="text-[12px] leading-none">{activePrompt.icon}</span>
            <span>{activePrompt.label}</span>
            <span className="hidden sm:inline-block px-1 py-0 rounded bg-amber-200/95 text-amber-900 text-[9px] font-black border border-amber-600/60 leading-tight">
              E
            </span>
          </button>
        )}
        </div>
      </div>

      {/* Floating +XP / +Coins Popups */}
      {floatingTexts.map(f => (
        <div
          key={f.id}
          className="fixed z-50 pointer-events-none font-black text-sm tracking-tight whitespace-nowrap animate-float-up"
          style={{
            left: f.x,
            top: f.y,
            color: f.color,
            textShadow: '0 2px 0 #451a03, 0 -1px 0 #451a03, 1px 0 0 #451a03, -1px 0 0 #451a03',
          }}
        >
          {f.text}
        </div>
      ))}

      {/* Seed Selection Modal (with 5-tier Soil badge & quick Upgrade button) */}
      {showSeedModal && selectedPlot && (() => {
        const curTier: SoilTier = normalizeSoilTier(selectedPlot.soilTier);
        const curTierCfg = SOIL_TIERS_CONFIG[curTier];
        const nextTier = getNextSoilTier(curTier);
        const curSoilSprite = getSoilSprite(curTier);
        return (
          <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4">
            <div className="bg-amber-50 rounded-3xl p-5 max-w-md w-full shadow-2xl border-4 border-amber-800 animate-fade-in">
              <div className="flex items-center justify-between mb-3 border-b-2 border-amber-300 pb-3">
                <h3 className="text-lg font-black text-amber-900 flex items-center gap-2">
                  <Sparkles className="text-amber-600" size={20} /> Chọn hạt giống · Ô #{selectedPlot.id}
                </h3>
                <button
                  onClick={() => setShowSeedModal(false)}
                  className="text-amber-900 hover:bg-amber-300 font-black text-base bg-amber-200 w-8 h-8 rounded-full flex items-center justify-center border-2 border-amber-700"
                >
                  ✕
                </button>
              </div>

              {/* Compact Soil Tier bar + Upgrade shortcut */}
              <div className="mb-3 flex items-center justify-between gap-2 bg-white border-2 border-amber-300 rounded-2xl px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  {curSoilSprite ? (
                    <img
                      src={curSoilSprite}
                      alt={curTierCfg.name}
                      className="w-8 h-8 object-contain shrink-0"
                    />
                  ) : (
                    <span
                      className="w-4 h-4 rounded-full border border-black/30 shrink-0"
                      style={{ backgroundColor: curTierCfg.badgeColor }}
                    />
                  )}
                  <div className="min-w-0">
                    <span className="text-xs font-black text-amber-950 block leading-tight">
                      {curTierCfg.name} (Cấp {curTierCfg.level})
                    </span>
                    <span className="block text-[10px] font-bold text-amber-700 truncate">{curTierCfg.description}</span>
                  </div>
                </div>
                {nextTier && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setShowSeedModal(false);
                      setInfoPlotId(selectedPlot.id);
                    }}
                    className="shrink-0 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl border-2 border-emerald-900 shadow-[0_2px_0_#065f46] flex items-center gap-1 active:translate-y-0.5"
                  >
                    <ArrowUpCircle size={13} /> Nâng cấp đất
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                {seedInventory.map(seed => {
                  const cropConfig = CROPS_CONFIG.find(c => c.id === seed.itemId);
                  const reqSoilLv = cropConfig?.requiredSoilLevel ?? 1;
                  const reqSoilCfg = getSoilTierByLevel(reqSoilLv);
                  const isSoilLocked = curTierCfg.level < reqSoilLv;
                  const effTime = cropConfig
                    ? getEffectiveGrowthTime(cropConfig.growthTime, curTier, reqSoilLv)
                    : 0;
                  const isBoosted = curTierCfg.level > reqSoilLv;
                  return (
                    <button
                      key={seed.id}
                      onClick={(e) => {
                        if (isSoilLocked) {
                          soundService.playClick();
                          onShowToast(
                            `Cần nâng ô đất lên ${reqSoilCfg.name} (Cấp ${reqSoilLv}) để trồng cây này!`,
                            'error'
                          );
                          return;
                        }
                        const rect = e.currentTarget.getBoundingClientRect();
                        const success = onPlant(selectedPlot.id, seed.itemId);
                        if (success) {
                          soundService.playPlant();
                          const anchor = getPlotAnchor(selectedPlot.id);
                          moveFarmerTo(anchor.x, anchor.y, 'plant', '🌱');
                          onShowToast(`Đã trồng ${seed.name}!`, 'success');
                          addFloatingText('🌱 Đã gieo', rect.left + rect.width / 2, rect.top, '#bbf7d0');
                        } else if ((playerEnergy ?? 1) >= 1) {
                          onShowToast(
                            `Cần nâng ô đất lên ${reqSoilCfg.name} (Cấp ${reqSoilLv}) để trồng cây này!`,
                            'error'
                          );
                        }
                        setShowSeedModal(false);
                      }}
                      className={`rounded-2xl p-3 flex flex-col items-center transition border-2 relative ${
                        isSoilLocked
                          ? 'bg-slate-100 border-slate-300 opacity-75 cursor-pointer'
                          : 'bg-white hover:bg-amber-100 border-amber-500 transform active:translate-y-0.5 shadow-[0_4px_0_#b45309]'
                      }`}
                    >
                      <span
                        className="text-[9px] font-black px-1.5 py-0.5 rounded-full text-white mb-1 leading-none"
                        style={{ backgroundColor: reqSoilCfg.badgeColor }}
                      >
                        {isSoilLocked ? `🔒 Đất Cấp ${reqSoilLv}+` : `Đất Cấp ${reqSoilLv}+`}
                      </span>
                      <SeedThumb
                        imgUrl={getCropSprite(seed.itemId) || cropConfig?.imageUrl || cropConfig?.imgUrl}
                        icon={seed.icon}
                        alt={seed.name}
                      />
                      <span className="font-black text-sm text-amber-900 text-center leading-tight">{seed.name}</span>
                      <span className="text-xs text-gray-600 mt-0.5">Còn: {seed.quantity}</span>
                      {cropConfig && (
                        <span className={`text-[10px] mt-1 flex items-center gap-0.5 font-bold ${isBoosted ? 'text-emerald-700' : 'text-amber-700'}`}>
                          <Clock size={10} /> {effTime}s{isBoosted ? ' ⚡' : ''}
                        </span>
                      )}
                      {isSoilLocked && (
                        <span className="text-[9px] font-black text-rose-700 mt-1 text-center leading-tight">
                          Cần {reqSoilCfg.name}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Quick Plant All Modal (Gieo Hạt Nhanh) */}
      {showPlantAllModal && onPlantAll && (
        <div
          className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4"
          onClick={() => setShowPlantAllModal(false)}
        >
          <div
            className="bg-amber-50 rounded-3xl p-4 sm:p-5 max-w-md w-full shadow-2xl border-4 border-amber-800 animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3 border-b-2 border-amber-300 pb-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-amber-950 flex items-center gap-2">
                  <Sprout className="text-emerald-600" size={20} /> Gieo Hạt Nhanh
                </h3>
                <p className="text-xs font-bold text-amber-700 mt-0.5">
                  Đang có <span className="text-emerald-700 font-black">{emptyPlotsCount} ô đất trống</span> đã mở khóa
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPlantAllModal(false)}
                className="text-amber-900 hover:bg-amber-300 font-black text-base bg-amber-200 w-8 h-8 rounded-full flex items-center justify-center border-2 border-amber-700 shrink-0"
              >
                ✕
              </button>
            </div>

            {seedInventory.length === 0 ? (
              <div className="text-center py-8 text-amber-800 font-bold text-sm">
                Bạn chưa có hạt giống nào trong túi. Hãy ghé Cửa hàng mua thêm nhé!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 max-h-72 overflow-y-auto pr-1">
                {seedInventory.map(seed => {
                  const cropConfig = CROPS_CONFIG.find(c => c.id === seed.itemId);
                  const reqSoilLv = cropConfig?.requiredSoilLevel ?? 1;
                  const reqSoilCfg = getSoilTierByLevel(reqSoilLv);
                  const eligibleEmptyCount = plots.filter(
                    p => p.isUnlocked && !p.cropId && Boolean(p.tilled) && getSoilTierLevel(p.soilTier) >= reqSoilLv
                  ).length;
                  const willPlant = Math.min(seed.quantity, eligibleEmptyCount);
                  const isSoilBlocked = emptyPlotsCount > 0 && eligibleEmptyCount === 0;
                  return (
                    <button
                      key={seed.id}
                      type="button"
                      disabled={emptyPlotsCount <= 0}
                      onClick={(e) => {
                        if (isSoilBlocked) {
                          soundService.playClick();
                          onShowToast(
                            `Cần nâng ô đất lên ${reqSoilCfg.name} (Cấp ${reqSoilLv}) để trồng cây này!`,
                            'error'
                          );
                          return;
                        }
                        const rect = e.currentTarget.getBoundingClientRect();
                        const res = onPlantAll(seed.itemId);
                        if (res.plantedCount > 0) {
                          soundService.playPlant();
                          onShowToast(`Đã gieo nhanh ${res.plantedCount} ô ${res.cropName}!`, 'success');
                          addFloatingText(`🌱 +${res.plantedCount} ô`, rect.left + rect.width / 2, rect.top, '#bbf7d0');
                        } else {
                          onShowToast(
                            res.reason ?? `Cần nâng ô đất lên ${reqSoilCfg.name} (Cấp ${reqSoilLv}) để trồng cây này!`,
                            res.reason ? 'error' : 'info'
                          );
                        }
                        setShowPlantAllModal(false);
                      }}
                      className={`rounded-2xl p-3 flex flex-col items-center transition border-2 ${
                        isSoilBlocked
                          ? 'bg-slate-100 border-slate-300 opacity-75'
                          : 'bg-white hover:bg-emerald-50 border-amber-500 hover:border-emerald-600 active:translate-y-0.5 shadow-[0_3px_0_#b45309]'
                      } disabled:opacity-50`}
                    >
                      <span
                        className="text-[9px] font-black px-1.5 py-0.5 rounded-full text-white mb-1 leading-none"
                        style={{ backgroundColor: reqSoilCfg.badgeColor }}
                      >
                        {isSoilBlocked ? `🔒 Đất Cấp ${reqSoilLv}+` : `Đất Cấp ${reqSoilLv}+`}
                      </span>
                      <SeedThumb
                        imgUrl={getCropSprite(seed.itemId) || cropConfig?.imageUrl || cropConfig?.imgUrl}
                        icon={seed.icon}
                        alt={seed.name}
                      />
                      <span className="font-black text-xs sm:text-sm text-amber-950 text-center leading-tight">
                        {seed.name}
                      </span>
                      <span className="text-[11px] font-bold text-stone-600 mt-0.5">
                        Còn: {seed.quantity} hạt
                      </span>
                      {isSoilBlocked ? (
                        <span className="mt-1 px-2 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-700 text-[9.5px] font-black">
                          Cần {reqSoilCfg.name}
                        </span>
                      ) : (
                        <span className="mt-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-emerald-800 text-[10px] font-black">
                          Sẽ gieo: {willPlant} ô
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Plot Info & 5-Tier Soil Upgrade Modal */}
      {infoPlot && (() => {
        const curTier: SoilTier = normalizeSoilTier(infoPlot.soilTier);
        const curCfg = SOIL_TIERS_CONFIG[curTier];
        const nextTier: SoilTier | null = getNextSoilTier(curTier);
        const nextCfg = nextTier ? SOIL_TIERS_CONFIG[nextTier] : null;
        const curSoilSprite = getSoilSprite(curTier);
        const nextSoilSprite = nextTier ? getSoilSprite(nextTier) : undefined;
        const cropCfg = infoPlot.cropId ? CROPS_CONFIG.find(c => c.id === infoPlot.cropId) : null;
        const reqSoilLv = cropCfg?.requiredSoilLevel ?? 1;
        const effTime = cropCfg ? getEffectiveGrowthTime(cropCfg.growthTime, curTier, reqSoilLv) : 0;
        const remainSec = cropCfg ? Math.max(0, Math.ceil(effTime - (infoPlot.growthElapsed ?? 0))) : 0;
        const progPct = cropCfg ? Math.min(100, Math.round(((infoPlot.growthElapsed ?? 0) / effTime) * 100)) : 0;
        const growingSprite = cropCfg ? getCropSprite(cropCfg.id) || cropCfg.imageUrl || cropCfg.imgUrl : undefined;

        return (
          <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4">
            <div className="bg-amber-50 rounded-3xl p-5 max-w-sm w-full shadow-2xl border-4 border-amber-800 animate-fade-in">
              <div className="flex items-center justify-between mb-3 border-b-2 border-amber-300 pb-2.5">
                <h3 className="text-lg font-black text-amber-950 flex items-center gap-2">
                  <ArrowUpCircle className="text-emerald-600" size={22} /> Ô đất #{infoPlot.id}
                </h3>
                <button
                  onClick={() => setInfoPlotId(null)}
                  className="text-amber-900 hover:bg-amber-300 font-black text-base bg-amber-200 w-8 h-8 rounded-full flex items-center justify-center border-2 border-amber-700"
                >
                  ✕
                </button>
              </div>

              {/* Growing Crop Progress (if planted) */}
              {cropCfg && (
                <div className="mb-3 bg-white border-2 border-amber-200 rounded-2xl p-3 flex items-center gap-3">
                  {growingSprite ? (
                    <span className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 overflow-hidden">
                      <img src={growingSprite} alt={cropCfg.name} className="w-full h-full object-contain scale-105" />
                    </span>
                  ) : (
                    <span className="text-3xl">{cropCfg.icon}</span>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 text-xs font-black text-amber-950">
                      <span className="truncate">{cropCfg.name}</span>
                      <span className="text-emerald-700 shrink-0">Còn {remainSec}s</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className="text-[9px] font-black px-1.5 py-0.5 rounded-full text-white leading-none"
                        style={{ backgroundColor: getSoilTierByLevel(reqSoilLv).badgeColor }}
                      >
                        Đất Cấp {reqSoilLv}+
                      </span>
                      {curCfg.level > reqSoilLv && (
                        <span className="text-[9px] font-black text-emerald-700">
                          ⚡ Tăng tốc +{curCfg.level - reqSoilLv} cấp
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 h-2.5 bg-amber-100 rounded-full overflow-hidden border border-amber-300">
                      <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progPct}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Current Soil Tier */}
              <div className="bg-white border-2 border-amber-300 rounded-2xl p-3.5 mb-3">
                <div className="flex items-center gap-2.5 mb-1">
                  {curSoilSprite ? (
                    <img src={curSoilSprite} alt={curCfg.name} className="w-10 h-10 object-contain shrink-0" />
                  ) : (
                    <span
                      className="w-4 h-4 rounded-full border-2 border-black/30"
                      style={{ backgroundColor: curCfg.badgeColor }}
                    />
                  )}
                  <div>
                    <span className="text-sm font-black text-amber-950 block leading-tight">
                      Hiện tại: {curCfg.name} (Cấp {curCfg.level}/5)
                    </span>
                    <p className="text-xs font-bold text-amber-800">{curCfg.description}</p>
                  </div>
                </div>
              </div>

              {/* Upgrade Section */}
              {nextCfg ? (
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-3.5">
                  <div className="flex items-center gap-2.5 mb-2">
                    {nextSoilSprite ? (
                      <img src={nextSoilSprite} alt={nextCfg.name} className="w-10 h-10 object-contain shrink-0" />
                    ) : (
                      <span
                        className="w-4 h-4 rounded-full border-2 border-black/30"
                        style={{ backgroundColor: nextCfg.badgeColor }}
                      />
                    )}
                    <div>
                      <span className="text-sm font-black text-emerald-950 block leading-tight">
                        Nâng lên: {nextCfg.name} (Cấp {nextCfg.level}/5)
                      </span>
                      <p className="text-xs font-bold text-emerald-800">{nextCfg.description}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <button
                      type="button"
                      disabled={playerCoins < nextCfg.upgradeCoins}
                      onClick={() => {
                        const res = onUpgradeSoil(infoPlot.id, 'coins');
                        if (res.ok && res.newTier) {
                          soundService.playLevelUp();
                          onShowToast(`Đã nâng ô #${infoPlot.id} lên ${SOIL_TIERS_CONFIG[res.newTier].name}!`, 'success');
                          triggerPlotBounce(infoPlot.id);
                          setInfoPlotId(null);
                        } else {
                          onShowToast(res.reason ?? 'Không thể nâng cấp!', 'error');
                        }
                      }}
                      className={`py-2 px-2 rounded-xl text-xs font-black border-2 flex items-center justify-center gap-1 transition active:translate-y-0.5 ${
                        playerCoins >= nextCfg.upgradeCoins
                          ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-amber-900 shadow-[0_3px_0_#78350f]'
                          : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Coins size={14} /> {nextCfg.upgradeCoins.toLocaleString()}
                    </button>
                    <button
                      type="button"
                      disabled={playerGems < nextCfg.upgradeGems}
                      onClick={() => {
                        const res = onUpgradeSoil(infoPlot.id, 'gems');
                        if (res.ok && res.newTier) {
                          soundService.playLevelUp();
                          onShowToast(`Đã nâng ô #${infoPlot.id} lên ${SOIL_TIERS_CONFIG[res.newTier].name}!`, 'success');
                          triggerPlotBounce(infoPlot.id);
                          setInfoPlotId(null);
                        } else {
                          onShowToast(res.reason ?? 'Không thể nâng cấp!', 'error');
                        }
                      }}
                      className={`py-2 px-2 rounded-xl text-xs font-black border-2 flex items-center justify-center gap-1 transition active:translate-y-0.5 ${
                        playerGems >= nextCfg.upgradeGems
                          ? 'bg-sky-400 hover:bg-sky-500 text-sky-950 border-sky-900 shadow-[0_3px_0_#075985]'
                          : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Gem size={14} /> {nextCfg.upgradeGems}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-violet-950 to-purple-900 text-amber-200 rounded-2xl p-3 text-center text-xs font-black border-2 border-amber-400">
                  ✨ Ô đất đã đạt cấp tối đa (Đất Thiên Hà — Cấp 5)!
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* In-Game Unlock Confirmation Modal */}
      {unlockTarget && (() => {
        const reqLevel = unlockTarget.requiredLevel ?? 1;
        const meetsLevel = playerLevel >= reqLevel;
        return (
          <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4">
            <div className="bg-amber-50 rounded-3xl p-6 max-w-xs w-full shadow-2xl border-4 border-amber-800 text-center animate-fade-in">
              <div className="mx-auto w-14 h-14 bg-amber-200 border-3 border-amber-700 rounded-2xl flex items-center justify-center mb-3 shadow-[0_3px_0_#92400e]">
                <Lock className="text-amber-800" size={28} />
              </div>
              <h3 className="text-lg font-black text-amber-950 mb-1">Mở khóa ô đất #{unlockTarget.id}?</h3>
              <p className="text-sm font-bold text-amber-800 mb-1">
                Chi phí: <span className="text-amber-600">{unlockTarget.unlockCost.toLocaleString()} 🪙</span>
              </p>
              {reqLevel > 1 && (
                <p className={`text-xs font-extrabold mb-4 ${meetsLevel ? 'text-emerald-700' : 'text-rose-600'}`}>
                  Yêu cầu: Cấp {reqLevel} {meetsLevel ? '✓' : `(Hiện tại: Cấp ${playerLevel})`}
                </p>
              )}
              {reqLevel <= 1 && <div className="mb-4" />}
              <div className="flex gap-2.5">
                <button
                  onClick={() => setUnlockTarget(null)}
                  className="flex-1 bg-stone-200 hover:bg-stone-300 text-stone-800 font-black py-2.5 rounded-2xl border-2 border-stone-500 shadow-[0_3px_0_#57534e] active:translate-y-0.5"
                >
                  Để sau
                </button>
                <button
                  disabled={!meetsLevel}
                  onClick={() => {
                    const success = onUnlockPlot(unlockTarget.id);
                    if (success) {
                      soundService.playCoin();
                      onShowToast(`Đã mở khóa ô #${unlockTarget.id}!`, 'success');
                    } else if (!meetsLevel) {
                      onShowToast(`Cần đạt Cấp ${reqLevel} để mở!`, 'error');
                    } else {
                      onShowToast('Không đủ vàng để mở khóa!', 'error');
                    }
                    setUnlockTarget(null);
                  }}
                  className={`flex-1 font-black py-2.5 rounded-2xl border-2 shadow-[0_3px_0_rgba(0,0,0,0.3)] active:translate-y-0.5 ${
                    meetsLevel
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-900'
                      : 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed'
                  }`}
                >
                  Mở ngay
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* "Lớp Học Tiếng Anh" Coming Soon Modal */}
      {showEnglishModal && (
        <div
          className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowEnglishModal(false)}
        >
          <div
            className="bg-sky-50 rounded-3xl p-6 max-w-sm w-full shadow-2xl border-4 border-sky-800 text-center animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="mx-auto w-16 h-16 bg-sky-200 border-3 border-sky-700 rounded-2xl flex items-center justify-center text-3xl mb-3 shadow-[0_3px_0_#075985]">
              📚
            </div>
            <h3 className="text-xl font-black text-sky-950 mb-1.5">Lớp Học Tiếng Anh</h3>
            <span className="inline-block px-3 py-0.5 rounded-full bg-amber-300 text-amber-950 text-[11px] font-black border border-amber-700 mb-3">
              Sắp mở!
            </span>
            <p className="text-sm font-bold text-sky-900 leading-relaxed mb-5">
              Cô giáo và các bài học từ vựng nông trại siêu vui đang được chuẩn bị. Hãy ghé lại sau nhé!
            </p>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowEnglishModal(false);
              }}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-black py-2.5 rounded-2xl border-2 border-sky-950 shadow-[0_3px_0_#082f49] active:translate-y-0.5 transition"
            >
              Đã hiểu!
            </button>
          </div>
        </div>
      )}

      {/* Friend Pond Modal ("Ao Cá nhà bạn": Dọn rêu, Nhặt ké báu vật, Đuổi kẻ phá ao, Lai cá ké) */}
      {showFriendPondModal && isVisiting && visitingFriend && (() => {
        const algaePct = Math.round(Math.min(100, Math.max(0, visitingFriend.pondAlgae ?? 20)));
        const cleanPct = 100 - algaePct;
        const canClean = friendPondCleanRemaining > 0 && algaePct > 0;
        const friendTheme = getPondThemeConfig(visitingFriend.pondTheme);
        const nowTs = Date.now();
        const myMatureFish = fishPond.filter(f => f.readyToCollect || f.readyAt <= nowTs);
        const friendMatureFish = visitingFriend.fish.filter(f => f.readyToCollect || f.readyAt <= nowTs);
        const canStealBubble = friendBubbleStealRemaining > 0 && visitingFriend.fish.length > 0;
        const canChaseIntruder = friendIntruderHelpRemaining > 0 && visitingFriend.fish.length > 0;
        const canCoBreedFish =
          remainingFishBreedsToday > 0 &&
          myMatureFish.length > 0 &&
          friendMatureFish.length > 0 &&
          coBreedMyFishId &&
          coBreedFriendFishId;

        return (
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => {
              setShowFriendPondModal(false);
              setShowFriendFishBreed(false);
            }}
          >
            <div
              className="bg-[#fffaf0] rounded-3xl p-4 sm:p-5 max-w-sm w-full max-h-[88vh] overflow-y-auto shadow-2xl border-4 border-[#136070] text-center animate-fade-in"
              onClick={e => e.stopPropagation()}
            >
              {/* Theme preview header */}
              <div
                className="rounded-2xl p-3 text-white shadow-inner border-2 border-white/60 mb-3 flex items-center gap-3 text-left"
                style={{ background: friendTheme.previewBg }}
              >
                <div className="w-12 h-12 rounded-xl bg-white/25 backdrop-blur-sm flex items-center justify-center text-3xl shrink-0">
                  {friendTheme.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black truncate drop-shadow">
                    Ao Cá nhà {visitingFriend.name}
                  </h3>
                  <div className="text-[11px] font-bold text-white/95">
                    {friendTheme.name} · {visitingFriend.fish.length} cá
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-2xl bg-cyan-50 border border-cyan-200">
                <div className="flex items-center justify-between text-xs font-black text-[#125366] mb-1">
                  <span>💧 Độ sạch mặt hồ</span>
                  <span className={cleanPct < 45 ? 'text-rose-600' : 'text-emerald-700'}>{cleanPct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-cyan-950/15 overflow-hidden border border-cyan-400/50">
                  <div
                    className={`h-full transition-all duration-300 ${cleanPct < 45 ? 'bg-lime-600' : 'bg-emerald-500'}`}
                    style={{ width: `${cleanPct}%` }}
                  />
                </div>
              </div>

              {/* 3 Friendly Action Buttons */}
              <div className="mt-3 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={!canClean || !onCleanFriendPond}
                  onClick={() => {
                    if (!onCleanFriendPond) return;
                    const res = onCleanFriendPond(visitingFriend.uid);
                    if (res.ok) {
                      soundService.playWater();
                      soundService.playCoin();
                      onShowToast(
                        `Đã dọn ${res.cleaned}% rêu giúp ${visitingFriend.name}! +${res.coins} 🪙, +${res.xp} XP & gửi quà 20 🪙!`,
                        'success'
                      );
                    } else {
                      onShowToast(res.reason ?? 'Không thể dọn rêu lúc này.', 'info');
                    }
                  }}
                  className={`py-2.5 px-3 rounded-2xl font-black text-xs border-2 flex items-center justify-between transition ${
                    canClean
                      ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 text-white border-emerald-900 shadow-[0_2px_0_#064e3b] active:translate-y-0.5'
                      : 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                  }`}
                >
                  <span>🧹 Dọn rêu hộ (+25🪙, +15XP)</span>
                  <span className="text-[10.5px] opacity-90">{friendPondCleanRemaining}/3</span>
                </button>

                <button
                  type="button"
                  disabled={!canStealBubble || !onStealFriendBubble}
                  onClick={() => {
                    if (!onStealFriendBubble) return;
                    const res = onStealFriendBubble(visitingFriend.uid);
                    if (res.ok) {
                      soundService.playCoin();
                      onShowToast(
                        `🫧 Đã nhặt ké bong bóng báu vật! +${res.coins} 🪙, +${res.xp} XP (không làm mất quà của bạn bè).`,
                        'success'
                      );
                    } else {
                      onShowToast(res.reason ?? 'Chưa thể nhặt ké lúc này.', 'info');
                    }
                  }}
                  className={`py-2.5 px-3 rounded-2xl font-black text-xs border-2 flex items-center justify-between transition ${
                    canStealBubble
                      ? 'bg-gradient-to-b from-amber-300 to-yellow-500 text-amber-950 border-amber-800 shadow-[0_2px_0_#92400e] active:translate-y-0.5'
                      : 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                  }`}
                >
                  <span>🫧 Nhặt ké báu vật</span>
                  <span className="text-[10.5px] opacity-90">{friendBubbleStealRemaining}/3</span>
                </button>

                <button
                  type="button"
                  disabled={!canChaseIntruder || !onChaseFriendIntruder}
                  onClick={() => {
                    if (!onChaseFriendIntruder) return;
                    const res = onChaseFriendIntruder(visitingFriend.uid);
                    if (res.ok) {
                      soundService.playHarvest();
                      onShowToast(
                        `🛡️ Đã đuổi Mèo Hoang/Cua Đá giúp ${visitingFriend.name}! +${res.coins} 🪙, +${res.xp} XP & gửi quà 20 🪙!`,
                        'success'
                      );
                    } else {
                      onShowToast(res.reason ?? 'Không thể đuổi hộ lúc này.', 'info');
                    }
                  }}
                  className={`py-2.5 px-3 rounded-2xl font-black text-xs border-2 flex items-center justify-between transition ${
                    canChaseIntruder
                      ? 'bg-gradient-to-b from-rose-400 to-rose-600 text-white border-rose-900 shadow-[0_2px_0_#881337] active:translate-y-0.5'
                      : 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                  }`}
                >
                  <span>🐱 Đuổi kẻ phá ao hộ (+25🪙)</span>
                  <span className="text-[10.5px] opacity-90">{friendIntruderHelpRemaining}/3</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowFriendFishBreed(v => !v)}
                  className="py-2.5 px-3 rounded-2xl font-black text-xs border-2 flex items-center justify-between bg-gradient-to-b from-fuchsia-400 to-pink-600 text-white border-pink-900 shadow-[0_2px_0_#831843] active:translate-y-0.5 transition"
                >
                  <span>💕 Lai cá ké (tăng tỷ lệ hiếm!)</span>
                  <span className="text-[10.5px] opacity-90">{remainingFishBreedsToday}/2</span>
                </button>
              </div>

              {/* Inline Co-breed Picker */}
              {showFriendFishBreed && (
                <div className="mt-3 p-3 rounded-2xl bg-pink-50 border-2 border-pink-200 text-left space-y-2">
                  {myMatureFish.length === 0 || friendMatureFish.length === 0 ? (
                    <p className="text-[11px] font-bold text-rose-700 text-center">
                      Cả ao nhà bạn và ao {visitingFriend.name} cần có ít nhất 1 con cá trưởng thành (100%) để ghép ké!
                    </p>
                  ) : (
                    <>
                      <div>
                        <label className="text-[10.5px] font-black text-pink-900">Cá trưởng thành nhà bạn:</label>
                        <select
                          value={coBreedMyFishId}
                          onChange={e => setCoBreedMyFishId(e.target.value)}
                          className="mt-0.5 w-full rounded-xl border border-pink-300 bg-white px-2 py-1.5 text-xs font-bold text-[#125366]"
                        >
                          <option value="">-- Chọn cá của bạn --</option>
                          {myMatureFish.map(f => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10.5px] font-black text-pink-900">Cá trưởng thành nhà {visitingFriend.name}:</label>
                        <select
                          value={coBreedFriendFishId}
                          onChange={e => setCoBreedFriendFishId(e.target.value)}
                          className="mt-0.5 w-full rounded-xl border border-cyan-300 bg-white px-2 py-1.5 text-xs font-bold text-[#125366]"
                        >
                          <option value="">-- Chọn cá của bạn bè --</option>
                          {friendMatureFish.map(f => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        disabled={!canCoBreedFish || !onCoBreedFishFriend}
                        onClick={() => {
                          if (!onCoBreedFishFriend) return;
                          const fFish = friendMatureFish.find(f => f.id === coBreedFriendFishId);
                          if (!fFish) return;
                          const res = onCoBreedFishFriend({
                            parentAId: coBreedMyFishId,
                            parentBId: fFish.id,
                            parentBFishId: fFish.fishId,
                            parentBName: fFish.name,
                            fromFriendUid: visitingFriend.uid,
                            fromFriendName: visitingFriend.name,
                          });
                          if (res.ok) {
                            soundService.playHarvest();
                            onShowToast(
                              `💕 Đã lai cá ké thành công! Trứng cá đang ấp (${FISH_BREED_DURATION_MIN} phút) & đã gửi +50 🪙 cho ${visitingFriend.name}!`,
                              'success'
                            );
                            setShowFriendFishBreed(false);
                            setCoBreedMyFishId('');
                            setCoBreedFriendFishId('');
                          } else {
                            onShowToast(res.reason ?? 'Chưa thể lai cá ké lúc này.', 'error');
                          }
                        }}
                        className={`w-full py-2 rounded-xl font-black text-xs border ${
                          canCoBreedFish
                            ? 'bg-pink-600 hover:bg-pink-500 text-white border-pink-900'
                            : 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                        }`}
                      >
                        Ấp trứng ({FISH_BREED_FEE_COINS}🪙 · +50🪙 cho bạn)
                      </button>
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowFriendPondModal(false);
                  setShowFriendFishBreed(false);
                }}
                className="mt-3 w-full py-2 rounded-2xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-black text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        );
      })()}

      {/* Friend Barn Modal (Dọn chuồng hộ, Bắt bọ giúp, Ghép ké) */}
      {showFriendBarnModal && isVisiting && visitingFriend && onHelpFriendBarn && onCoBreedFriend && (
        <FriendBarnModal
          friend={visitingFriend}
          myAnimals={myAnimals}
          feedInventory={feedInventory}
          playerCoins={playerCoins}
          helpRemainingToday={friendBarnHelpRemaining}
          getRemainingBreeds={z => (getRemainingBreeds ? getRemainingBreeds(z) : 2)}
          onHelpFriendBarn={onHelpFriendBarn}
          onCoBreed={onCoBreedFriend}
          onShowToast={onShowToast}
          onClose={() => setShowFriendBarnModal(false)}
        />
      )}

      {/* Admin Map Calibrator — strictly shown ONLY when Google Sheet checkAdmin returns isAdmin === true */}
      {isSheetAdmin && !isVisiting && userId && (
        <AdminMapCalibrator
          userId={userId}
          isOpen={isEditorOpen}
          onToggleOpen={setIsEditorOpen}
          editorMode={editorMode}
          onChangeEditorMode={setEditorMode}
          selectedId={selectedMapId}
          onSelectId={setSelectedMapId}
          addSpriteKey={addSpriteKey}
          onChangeAddSpriteKey={setAddSpriteKey}
          allDefaultItems={allDefaultItems}
          layout={mapLayout}
          canUndo={historyPast.length > 0}
          canRedo={historyFuture.length > 0}
          onUndo={handleUndoLayout}
          onRedo={handleRedoLayout}
          onUpdateLayout={commitMapLayout}
          onToggleHidden={handleToggleHiddenItem}
          onDeleteCustomItem={handleDeleteCustomItem}
          onResetSingleOverride={handleResetSingleOverride}
          onShowToast={onShowToast}
          onLogout={onLogout}
        />
      )}
     {showRestaurant && (
        <RestaurantModal
          playerCoins={playerCoins}
          pendingCoins={restaurantPendingCoins}
          onConsumeEnergy={onConsumeEnergy}
          onCollectCoins={(extraAmount = 0) => {
            const collected = restaurantPendingCoins + extraAmount;
            if (collected <= 0) return;
            onCollectRestaurantCoins?.(collected);
            onShowToast?.(`Đã thu ${collected.toLocaleString('vi-VN')} xu từ Nhà Hàng!`, 'success');
            setRestaurantPendingCoins(0);
          }}
          onShowToast={(msg, type) => onShowToast?.(msg, type)}
          onClose={() => setShowRestaurant(false)}
        />
      )}
      {showFloatingToolCursor && toolCursor.visible && (() => {
        const hotspot = TOOL_CURSOR_HOTSPOTS[activeTool];
        return (
          <div
            className="fixed pointer-events-none z-[1200] select-none transition-transform duration-150 ease-out will-change-transform"
            style={{
              left: toolCursor.x - hotspot.offsetX,
              top: toolCursor.y - hotspot.offsetY,
              transformOrigin: hotspot.origin,
              transform: isToolClicking ? 'rotate(-20deg) scale(0.94)' : 'rotate(0deg) scale(1)',
              filter: 'drop-shadow(0 3px 4px rgba(108,71,50,0.38))',
            }}
          >
            <FarmToolIcon tool={activeTool} size={38} />
          </div>
        );
      })()}
    </div>
  );
};
