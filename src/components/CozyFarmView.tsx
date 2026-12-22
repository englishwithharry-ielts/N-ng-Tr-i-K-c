import React, { useState, useEffect } from 'react';
import { SoilPlot, InventoryItem, FarmAnimal, PondFish, FriendFarmSnapshot, CareEventType, GuardDogState, ActiveProcessingJob, SoilTier, AvatarConfig, EquippedOutfitState, FarmerActionPose, ActiveMiniEvent, FarmDecorationsState, FenceStyle, HouseRoofStyle, WeatherState, SurpriseVisitorState } from '../types/game';
import { CROPS_CONFIG, SOIL_TIERS_CONFIG, getEffectiveGrowthTime, CARE_ALL_COOLDOWN_SEC, getPondThemeConfig, FISH_BREED_FEE_COINS, FISH_BREED_DURATION_MIN } from '../data/gameConfig';
import { DEFAULT_AVATAR_CONFIG } from '../data/avatarConfig';
import { DEFAULT_FARM_DECORATIONS, HOUSE_ROOF_OPTIONS, FENCE_STYLE_OPTIONS, PET_RUG_OPTIONS, getRoofPalette, getFencePalette } from '../data/decorationsConfig';
import { soundService } from '../services/sound';
import { ambientMusic } from '../services/ambientMusic';
import { useSharedClock } from '../services/uiClock';
import { LivestockPen } from './LivestockPen';
import { FriendBarnModal } from './FriendBarnModal';
import { FishPond } from './FishPond';
import { GuardDogHouse } from './GuardDogHouse';
import { ProcessingMill } from './ProcessingMill';
import { OrderBoardProp } from './OrderBoardProp';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import { OpenWorldScenery } from './OpenWorldScenery';
import { OpenWorldHud } from './OpenWorldHud';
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
const MAP_SPRITES = import.meta.glob('../assets/map/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const MAP_SPRITE_FILES = {
  barn: 'nha-kho.png',
  treeRound: 'cay-tron.png',
  well: 'gieng-nuoc.png',
  scarecrow: 'bu-nhin.png',
  wheelbarrow: 'xe-rom.png',
  bench: 'ghe-go.png',
  lantern: 'den-long.png',
} as const;

function resolveMapSprite(key: keyof typeof MAP_SPRITE_FILES): string | undefined {
  return MAP_SPRITES[`../assets/map/${MAP_SPRITE_FILES[key]}`];
}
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
  { x: 102, y: 368, dur: '3.2s', delay: '0s' },
  { x: 138, y: 352, dur: '3.8s', delay: '0.8s' },
  { x: 184, y: 364, dur: '2.9s', delay: '1.4s' },
  { x: 206, y: 396, dur: '3.5s', delay: '0.5s' },
  { x: 124, y: 416, dur: '4.1s', delay: '1.9s' },
  { x: 168, y: 422, dur: '3.1s', delay: '1.1s' },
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
  guardDog: GuardDogState;
  processingJob: ActiveProcessingJob | null;
  factoryLevel?: number;
  factoryQueue?: ActiveProcessingJob[];
  inventory: InventoryItem[];
  playerLevel: number;
  playerCoins: number;
  playerGems: number;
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
  onPlant: (plotId: number, cropId: string) => boolean;
  onWater: (plotId: number) => boolean;
  onCarePlot: (plotId: number) => CareResult | null;
  onHarvest: (plotId: number) => { cropName: string; count: number; xp: number; coins: number } | null;
  onUnlockPlot: (plotId: number) => boolean;
  onUpgradeSoil: (plotId: number, payWith: 'coins' | 'gems') => { ok: boolean; newTier?: SoilTier; reason?: string };
  onHarvestAll: () => { plotsCount: number; totalYield: number; totalXp: number; totalCoins: number };
  onCareAll: () => { plotsCount: number; totalXp: number; plotIds: number[] };
  onPlantAll?: (cropId: string) => { plantedCount: number; cropName: string };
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

// Isometric 2:1 projection constants for the 4x5 (20 plots) grid
const COLS = 5;
const ROWS = 4;
const TW = 52; // diamond half-width
const TH = 26; // diamond half-height (2:1 ratio)
const STEP_X = 56; // crisp grass seams between raised soil beds
const STEP_Y = 28;
const EXTRUDE = 15; // 3D soil side thickness
const ORIGIN_X = 368; // positions 20 plots left-of-center beside Livestock Pen
const ORIGIN_Y = 166; // fits sky/barn/trees above and stepping stones below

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
      <img
        src={imgUrl}
        alt={alt}
        className="w-10 h-10 object-contain mb-1"
        onError={() => setImgFailed(true)}
      />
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

  React.useEffect(() => {
    setImgFailed(false);
  }, [imgUrl]);

  const renderReadyShimmer = () =>
    isReady ? (
      <g className="animate-ready-shimmer" pointerEvents="none">
        <path d="M-15,-34 L-13.8,-30.5 L-10.5,-29.5 L-13.8,-28.5 L-15,-25 L-16.2,-28.5 L-19.5,-29.5 L-16.2,-30.5 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.6" opacity="0.9" />
        <path d="M16,-30 L16.9,-27.4 L19.4,-26.5 L16.9,-25.6 L16,-23 L15.1,-25.6 L12.6,-26.5 L15.1,-27.4 Z" fill="#ffffff" stroke="#eab308" strokeWidth="0.5" opacity="0.85" />
      </g>
    ) : null;

  if (imgUrl && !imgFailed && stage === 3) {
    return (
      <g>
        <ellipse cx="0" cy="1" rx="18" ry="6.5" fill="rgba(36,22,10,0.22)" />
        <image
          href={imgUrl}
          x={-28}
          y={-52}
          width={56}
          height={56}
          preserveAspectRatio="xMidYMax meet"
          onError={() => setImgFailed(true)}
        />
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
  const sprite = resolveMapSprite('treeRound');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`} pointerEvents="none">
        <ellipse cx="4" cy="4" rx="38" ry="15" fill="rgba(0,0,0,0.22)" />
        <image
          href={sprite}
          x={-58}
          y={-114}
          width={116}
          height={120}
          preserveAspectRatio="xMidYMid meet"
          style={{ filter: isWinter ? 'brightness(1.06)' : undefined }}
        />
      </g>
    );
  }

  const baseGreen = tint === 'warm' ? '#42ad36' : '#35a646';
  const midGreen = tint === 'warm' ? '#63d141' : '#53c94a';
  const lightGreen = tint === 'warm' ? '#a6f05b' : '#8ce85c';

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="4" cy="4" rx="38" ry="15" fill="rgba(0,0,0,0.25)" />
      <path
        d="M-9 2 C-8 -18 -11 -32 -14 -40 L14 -40 C10 -30 8 -16 10 2 C4 6 -4 6 -9 2 Z"
        fill="#8c5427"
        stroke="#46240c"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M-3 -34 C-2 -20 -3 -8 -4 1" stroke="#b37542" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <circle cx="-22" cy="-54" r="24" fill={baseGreen} stroke="#1d4d18" strokeWidth="3" />
      <circle cx="22" cy="-52" r="23" fill={baseGreen} stroke="#1d4d18" strokeWidth="3" />
      <circle cx="0" cy="-76" r="29" fill={baseGreen} stroke="#1d4d18" strokeWidth="3" />
      <circle cx="-20" cy="-56" r="21" fill={baseGreen} />
      <circle cx="20" cy="-54" r="20" fill={baseGreen} />
      <circle cx="0" cy="-74" r="26" fill={midGreen} />
      <circle cx="-13" cy="-63" r="16" fill={midGreen} />
      <circle cx="14" cy="-62" r="14" fill={midGreen} />
      <ellipse cx="-10" cy="-84" rx="13" ry="8" fill={lightGreen} opacity="0.85" transform="rotate(-18 -10 -84)" />
      <ellipse cx="-24" cy="-63" rx="7" ry="4.5" fill={lightGreen} opacity="0.7" transform="rotate(-22 -24 -63)" />
      {isWinter && (
        <g pointerEvents="none" fill="#f8fafc" opacity="0.9">
          <ellipse cx="-2" cy="-93" rx="18" ry="7" />
          <ellipse cx="-23" cy="-69" rx="12" ry="5" transform="rotate(-14 -23 -69)" />
          <ellipse cx="22" cy="-67" rx="11" ry="4.8" transform="rotate(14 22 -67)" />
        </g>
      )}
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
}> = ({ x, y, isNight = false, isWinter = false, roofStyle = 'classic_red', onClick }) => {
  const sprite = resolveMapSprite('barn');
  if (sprite) {
    return (
      <g
        transform={`translate(${x}, ${y})`}
        onClick={onClick}
        className={onClick ? 'cursor-pointer hover:brightness-105 transition' : undefined}
        role={onClick ? 'button' : undefined}
        aria-label={onClick ? 'Vào Nhà của tôi' : undefined}
      >
        <ellipse cx="4" cy="14" rx="78" ry="28" fill="rgba(0,0,0,0.22)" />
        <image
          href={sprite}
          x={-84}
          y={-106}
          width={168}
          height={132}
          preserveAspectRatio="xMidYMid meet"
          style={{ filter: isNight ? 'brightness(0.76)' : undefined }}
        />
        {onClick && (
          <g transform="translate(-8, -104)" pointerEvents="none">
            <rect x="-46" y="-11" width="92" height="22" rx="11" fill="#fffaf0" stroke="#6c4732" strokeWidth="2" />
            <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5c3f2e">
              🏠 Nhà của tôi
            </text>
          </g>
        )}
      </g>
    );
  }

  const roof = getRoofPalette(roofStyle);
  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      className={onClick ? 'cursor-pointer hover:brightness-105 transition' : undefined}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? 'Vào Nhà của tôi' : undefined}
    >
      <ellipse cx="4" cy="14" rx="78" ry="28" fill="rgba(0,0,0,0.25)" />
      <polygon points="10,20 64,-4 64,-54 10,-32" fill="#b42318" stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="-58,-4 10,20 10,-32 -58,-56" fill="#dc3528" stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="-58,-56 10,-32 -24,-88" fill="#dc3528" stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="-24,-93 48,-66 72,-46 10,-26 -24,-88" fill={roof.shadow} stroke={roof.stroke} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="-22,-90 48,-64 68,-47 10,-29" fill={roof.top} stroke={roof.stroke} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-12,-76 L46,-54 M-2,-60 L56,-39 M4,-46 L62,-28" stroke={roof.highlight} strokeWidth="1.5" opacity="0.55" />
      {isWinter && (
        <g pointerEvents="none">
          <polygon points="-22,-91 48,-65 70,-47 58,-47 36,-58 -14,-78" fill="#f8fafc" opacity="0.94" />
          <path d="M-63,-52 L-24,-92 L13,-29" fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.92" />
        </g>
      )}
      <path d="M-64,-52 L-24,-92 L14,-28" fill="none" stroke="#fef3c7" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-64,-52 L-24,-92 L14,-28" fill="none" stroke={roof.stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {isNight && (
        <ellipse cx="-25" cy="-64" rx="18" ry="15" fill="rgba(253,224,71,0.32)" pointerEvents="none" />
      )}
      <rect x="-34" y="-66" width="18" height="16" rx="2" fill={isNight ? '#fde047' : '#431407'} stroke="#fef3c7" strokeWidth="3" transform="skewY(18)" />
      <polygon points="-40,-1 -10,10 -10,-24 -40,-35" fill="#7f1d1d" stroke="#fef3c7" strokeWidth="3.5" strokeLinejoin="round" />
      <line x1="-40" y1="-35" x2="-10" y2="10" stroke="#fef3c7" strokeWidth="3" />
      <line x1="-10" y1="-24" x2="-40" y2="-1" stroke="#fef3c7" strokeWidth="3" />
      <g transform="translate(-48, -22)" pointerEvents="none">
        {isNight && <circle cx="0" cy="4" r="24" fill="rgba(253,224,71,0.28)" />}
        <line x1="0" y1="-4" x2="0" y2="2" stroke="#451a03" strokeWidth="2" />
        <rect x="-4" y="2" width="8" height="9" rx="2.5" fill={isNight ? '#fef08a' : '#fed7aa'} stroke="#78350f" strokeWidth="1.5" />
      </g>
      <g transform="translate(-2, -4)" pointerEvents="none">
        {isNight && <circle cx="0" cy="4" r="24" fill="rgba(253,224,71,0.28)" />}
        <line x1="0" y1="-4" x2="0" y2="2" stroke="#451a03" strokeWidth="2" />
        <rect x="-4" y="2" width="8" height="9" rx="2.5" fill={isNight ? '#fef08a' : '#fed7aa'} stroke="#78350f" strokeWidth="1.5" />
      </g>
      {isNight && (
        <ellipse cx="36" cy="-17" rx="22" ry="16" fill="rgba(253,224,71,0.32)" pointerEvents="none" />
      )}
      <polygon points="24,-20 48,-30 48,-14 24,-4" fill={isNight ? '#fde047' : '#fef08a'} stroke="#fef3c7" strokeWidth="2.5" strokeLinejoin="round" />
      {onClick && (
        <g transform="translate(-8, -104)" pointerEvents="none">
          <rect x="-46" y="-11" width="92" height="22" rx="11" fill="#fffaf0" stroke="#6c4732" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5c3f2e">
            🏠 Nhà của tôi
          </text>
        </g>
      )}
    </g>
  );
};

// Grounded Cartoon Stone Wishing Well
const WishingWell: React.FC<{ x: number; y: number; isWinter?: boolean }> = ({ x, y, isWinter = false }) => {
  const sprite = resolveMapSprite('well');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <ellipse cx="2" cy="8" rx="30" ry="12" fill="rgba(0,0,0,0.22)" />
        <image href={sprite} x={-42} y={-68} width={84} height={82} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="2" cy="8" rx="30" ry="12" fill="rgba(0,0,0,0.25)" />
      <path d="M-21 -12 V2 C-21 10 21 10 21 2 V-12 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2.6" />
      <ellipse cx="0" cy="-12" rx="21" ry="9" fill="#64748b" stroke="#334155" strokeWidth="2.6" />
      <ellipse cx="0" cy="-11" rx="15" ry="5.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.6" />
      <path d="M-20 -4 C-8 3 8 3 20 -4 M-8 -6 V4 M8 -5 V5" stroke="#475569" strokeWidth="1.8" fill="none" />
      <rect x="-19" y="-44" width="5.5" height="34" rx="1.5" fill="#9c602e" stroke="#4a2810" strokeWidth="2.2" />
      <rect x="13.5" y="-44" width="5.5" height="34" rx="1.5" fill="#9c602e" stroke="#4a2810" strokeWidth="2.2" />
      <line x1="0" y1="-44" x2="0" y2="-22" stroke="#d97706" strokeWidth="2" />
      <path d="M-5 -24 H5 L4 -17 H-4 Z" fill="#b45309" stroke="#451a03" strokeWidth="1.8" />
      <polygon points="-29,-38 0,-56 29,-38 22,-34 0,-46 -22,-34" fill="#c2410c" stroke="#451a03" strokeWidth="2.5" strokeLinejoin="round" />
      {isWinter ? (
        <path d="M-27,-39 L0,-56 L27,-39" fill="none" stroke="#f8fafc" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
      ) : (
        <ellipse cx="-8" cy="-46" rx="7" ry="2.2" fill="#fdba74" opacity="0.55" transform="rotate(-26 -8 -46)" />
      )}
    </g>
  );
};

// Small Festive Christmas Tree with Blinking Lights (Winter theme)
const MiniChristmasTree: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 0.88 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} pointerEvents="none">
    <ellipse cx="0" cy="4" rx="22" ry="8.5" fill="rgba(0,0,0,0.25)" />
    <rect x="-5" y="-8" width="10" height="12" rx="1.5" fill="#78350f" stroke="#451a03" strokeWidth="2" />
    <polygon points="-24,-6 0,-34 24,-6" fill="#15803d" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
    <polygon points="-19,-22 0,-50 19,-22" fill="#16a34a" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
    <polygon points="-13,-38 0,-64 13,-38" fill="#22c55e" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M-22,-7 L-14,-11 M12,-11 L22,-7 M-17,-23 L-10,-26 M10,-26 L17,-23" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <polygon points="0,-73 2.5,-66.5 9.5,-66.5 4,-62.2 6,-55.8 0,-59.8 -6,-55.8 -4,-62.2 -9.5,-66.5 -2.5,-66.5" fill="#facc15" stroke="#854d0e" strokeWidth="1.4" strokeLinejoin="round" />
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
  <g transform={`translate(${x}, ${y})`} pointerEvents="none">
    <line x1="0" y1="0" x2="0" y2="6" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
    <g className="animate-lantern-sway" style={{ animationDelay: delay }}>
      <circle cx="0" cy="18" r="14" fill="rgba(251,146,60,0.28)" />
      <rect x="-4.5" y="6" width="9" height="3.2" rx="1" fill="#facc15" stroke="#713f12" strokeWidth="1.2" />
      <ellipse cx="0" cy="18" rx="9" ry="10.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
      <ellipse cx="-2.5" cy="16" rx="2.5" ry="6" fill="#f87171" opacity="0.55" />
      <line x1="-8.5" y1="18" x2="8.5" y2="18" stroke="#facc15" strokeWidth="1.1" opacity="0.7" />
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
  <g transform={`translate(${x}, ${y}) scale(${scale})`} pointerEvents="none">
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

// Cute Straw Scarecrow standing guard beside the crop yard
const Scarecrow: React.FC<{ x: number; y: number; isWinter?: boolean }> = ({ x, y, isWinter = false }) => {
  const sprite = resolveMapSprite('scarecrow');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y})`} pointerEvents="none">
        <ellipse cx="0" cy="3" rx="16" ry="6" fill="rgba(48,32,12,0.2)" />
        <image href={sprite} x={-34} y={-72} width={68} height={78} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      <ellipse cx="0" cy="3" rx="16" ry="6" fill="rgba(48,32,12,0.22)" />
      <rect x="-2.8" y="-44" width="5.6" height="46" rx="1.8" fill="#a66f38" stroke="#683e1d" strokeWidth="1.3" />
      <rect x="-22" y="-34" width="44" height="4.8" rx="2" fill="#b87b42" stroke="#683e1d" strokeWidth="1.2" />
      <path d="M-22 -33 l-6 -3 M-22 -31 l-7 1 M22 -33 l6 -3 M22 -31 l7 1" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-11 -34 H11 L13 -16 H-13 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="-9" y="-22" width="18" height="10" rx="2" fill="#3b82f6" stroke="#1e40af" strokeWidth="1.2" />
      <rect x="-6" y="-29" width="4" height="8" rx="1" fill="#3b82f6" />
      <rect x="2" y="-29" width="4" height="8" rx="1" fill="#3b82f6" />
      <path d="M-7 -35 l-4 4 M7 -35 l4 4 M-3 -35 l-2 5 M3 -35 l2 5" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="0" cy="-42" r="8.8" fill="#f3d5a5" stroke="#a67c52" strokeWidth="1.3" />
      <circle cx="-3" cy="-43.5" r="1.2" fill="#451a03" />
      <circle cx="3" cy="-43.5" r="1.2" fill="#451a03" />
      <path d="M-3 -39.5 Q0 -36.5 3 -39.5" stroke="#7c4a21" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="-49" rx="15" ry="4" fill="#d9a13b" stroke="#8c5a18" strokeWidth="1.2" />
      <path d="M-8 -49 L-2 -63 Q0 -66 3 -63 L8 -49 Z" fill="#f3c65f" stroke="#8c5a18" strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="-8.5" y="-51" width="17" height="3" rx="1" fill="#dc2626" />
      {isWinter && (
        <path d="M-12 -49 Q0 -55 12 -49" fill="none" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
      )}
    </g>
  );
};

// Wooden Wheelbarrow heaped with golden hay beside the Livestock Pen
const HayWheelbarrow: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const sprite = resolveMapSprite('wheelbarrow');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y})`} pointerEvents="none">
        <ellipse cx="0" cy="4" rx="22" ry="7" fill="rgba(48,32,12,0.2)" />
        <image href={sprite} x={-34} y={-40} width={68} height={48} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      <ellipse cx="0" cy="4" rx="22" ry="7" fill="rgba(48,32,12,0.22)" />
      <line x1="6" y1="-2" x2="8" y2="5" stroke="#683e1d" strokeWidth="3" strokeLinecap="round" />
      <line x1="-2" y1="-2" x2="-4" y2="5" stroke="#683e1d" strokeWidth="3" strokeLinecap="round" />
      <line x1="-18" y1="-10" x2="22" y2="-13" stroke="#8f5b2d" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="-18" cy="-1" r="7.2" fill="#8f5b2d" stroke="#5e3a1a" strokeWidth="1.5" />
      <circle cx="-18" cy="-1" r="2.6" fill="#d9a067" />
      <ellipse cx="0" cy="-14" rx="14" ry="8.5" fill="#facc15" stroke="#b58316" strokeWidth="1.2" />
      <path d="M-8 -16 l5 -3 M1 -17 l6 -2 M-5 -12 l8 -1 M4 -12 l5 -3" stroke="#fef9c3" strokeWidth="1.5" strokeLinecap="round" />
      <polygon points="-14,-13 13,-13 9,-1 -10,-1" fill="#c88d50" stroke="#683e1d" strokeWidth="1.4" strokeLinejoin="round" />
      <line x1="-12" y1="-7" x2="11" y2="-7" stroke="#8f5b2d" strokeWidth="1" opacity="0.6" />
    </g>
  );
};

// Cozy Slatted Wooden Garden Bench
const GardenBench: React.FC<{ x: number; y: number; isWinter?: boolean }> = ({ x, y, isWinter = false }) => {
  const sprite = resolveMapSprite('bench');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y})`} pointerEvents="none">
        <ellipse cx="0" cy="4" rx="26" ry="8" fill="rgba(48,32,12,0.18)" />
        <image href={sprite} x={-38} y={-42} width={76} height={50} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      <ellipse cx="0" cy="4" rx="26" ry="8" fill="rgba(48,32,12,0.2)" />
      <rect x="-18" y="-12" width="4.5" height="16" rx="1.2" fill="#683e1d" />
      <rect x="13.5" y="-12" width="4.5" height="16" rx="1.2" fill="#683e1d" />
      <rect x="-22" y="-22" width="44" height="5.5" rx="2" fill="#d49558" stroke="#70431d" strokeWidth="1.2" />
      <rect x="-22" y="-15" width="44" height="5" rx="2" fill="#c48347" stroke="#70431d" strokeWidth="1.1" />
      <polygon points="-24,-6 24,-6 20,-1 -20,-1" fill="#e0a66c" stroke="#70431d" strokeWidth="1.3" strokeLinejoin="round" />
      {isWinter && (
        <path d="M-21 -22 H21" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" opacity="0.92" />
      )}
    </g>
  );
};

// Wooden Garden Lantern Post with warm radial glow at Night!
const GardenLantern: React.FC<{ x: number; y: number; isNight: boolean; isSunset?: boolean }> = ({
  x,
  y,
  isNight,
  isSunset = false,
}) => {
  const lit = isNight || isSunset;
  const sprite = resolveMapSprite('lantern');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y})`} pointerEvents="none">
        {lit && (
          <ellipse
            cx="8"
            cy="2"
            rx={isNight ? 78 : 48}
            ry={isNight ? 36 : 22}
            fill="url(#lanternGroundGlow)"
            opacity={isNight ? 0.85 : 0.42}
          />
        )}
        <image href={sprite} x={-26} y={-68} width={56} height={72} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      {lit && (
        <ellipse
          cx="8"
          cy="2"
          rx={isNight ? 78 : 48}
          ry={isNight ? 36 : 22}
          fill="url(#lanternGroundGlow)"
          opacity={isNight ? 0.85 : 0.42}
        />
      )}
      <ellipse cx="0" cy="2" rx="8" ry="3.4" fill="rgba(48,32,12,0.24)" />
      <rect x="-2.4" y="-44" width="4.8" height="46" rx="1.6" fill="#8f5b2d" stroke="#5e3a1a" strokeWidth="1.2" />
      <path d="M0 -42 H12" stroke="#8f5b2d" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M2 -34 L9 -42" stroke="#70431d" strokeWidth="2.2" strokeLinecap="round" />
      {lit && (
        <circle
          cx="11"
          cy="-31"
          r={isNight ? 34 : 20}
          fill="url(#lanternBulbGlow)"
          opacity={isNight ? 0.9 : 0.5}
        />
      )}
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
    </g>
  );
};

export const CozyFarmView: React.FC<CozyFarmViewProps> = ({
  isActive = true,
  plots,
  animals,
  fishPond,
  guardDog,
  processingJob,
  factoryLevel = 1,
  factoryQueue = [],
  inventory,
  playerLevel,
  playerCoins,
  playerGems,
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
  onPlant,
  onWater: _onWater,
  onCarePlot,
  onHarvest,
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
  onShowToast,
}) => {
  const isVisiting = Boolean(visitingFriend);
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

  const initialPlayerPos = { x: FARM_OX + 474, y: FARM_OY + 404 };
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

    // Visiting Friend Farm interactions: Help care events (+10 XP, +15 coins) & Steal x1 mature crop
    if (isVisiting && visitingFriend) {
      if (!plot.isUnlocked) {
        onShowToast('Ô đất này bạn bè chưa mở khóa.', 'info');
        return;
      }
      if (!plot.cropId) {
        onShowToast('Ô đất của bạn bè đang trống.', 'info');
        return;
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

    if (!plot.isUnlocked) {
      setUnlockTarget(plot);
      return;
    }

    const anchor = getPlotAnchor(plot.id);

    if (!plot.cropId) {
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

  // Fence corner posts wrapping the full 4x5 (20 plots) yard with clean margins
  const fenceBackPosts: Array<[number, number]> = [
    [-0.72, -0.72],
    [0.65, -0.72],
    [2.02, -0.72],
    [3.4, -0.72],
    [4.78, -0.72],
    [-0.72, 0.81],
    [-0.72, 2.34],
    [-0.72, 3.88],
  ];

  const yardTop = iso(-0.72, -0.72);
  const yardRight = iso(4.78, -0.72);
  const yardBottom = iso(4.78, 3.88);
  const yardLeft = iso(-0.72, 3.88);

  const gateLeft = iso(0.95, 3.88);
  const gateRight = iso(4.78, 1.15);

  const emptyPlotsCount = plots.filter(p => p.isUnlocked && !p.cropId).length;
  const currentZone = detectCurrentZone(farmerPos.x, farmerPos.y);

  // Compute nearest interactive landmark within proximity radius for floating prompt button
  const proximityCandidates: Array<{
    id: string;
    x: number;
    y: number;
    promptY: number;
    radius: number;
    label: string;
    icon: string;
    onTrigger: () => void;
  }> = [
    ...(!isVisiting
      ? [
          {
            id: 'playerHouse',
            x: WORLD_LANDMARKS.playerHouse.x,
            y: WORLD_LANDMARKS.playerHouse.y + 16,
            promptY: WORLD_LANDMARKS.playerHouse.y - 108,
            radius: 112,
            label: 'Vào Nhà',
            icon: '🏠',
            onTrigger: () => onOpenHouse?.(),
          },
        ]
      : []),
    {
      id: 'dogHouse',
      x: WORLD_LANDMARKS.dogHouse.x,
      y: WORLD_LANDMARKS.dogHouse.y + 8,
      promptY: WORLD_LANDMARKS.dogHouse.y - 70,
      radius: 95,
      label: isVisiting ? 'Xem Thú Cưng' : 'Nhà Thú Cưng',
      icon: '🐶',
      onTrigger: () => {
        if (isVisiting && visitingFriend) {
          onShowToast(`🛡️ ${displayDog.name} đang canh gác nhà ${visitingFriend.name}!`, 'info');
        } else {
          onOpenDog();
        }
      },
    },
    {
      id: 'fishPond',
      x: WORLD_LANDMARKS.fishPond.x + 56,
      y: WORLD_LANDMARKS.fishPond.y,
      promptY: WORLD_LANDMARKS.fishPond.y - 54,
      radius: 115,
      label: 'Ao Cá',
      icon: '🐟',
      onTrigger: () => {
        if (isVisiting && visitingFriend) {
          soundService.playWater();
          setShowFriendPondModal(true);
        } else {
          onOpenPond();
        }
      },
    },
    {
      id: 'livestockPen',
      x: WORLD_LANDMARKS.livestockPen.x - 42,
      y: WORLD_LANDMARKS.livestockPen.y + 20,
      promptY: WORLD_LANDMARKS.livestockPen.y - 68,
      radius: 122,
      label: 'Chuồng Trại',
      icon: '🐄',
      onTrigger: () => {
        if (isVisiting && visitingFriend) {
          soundService.playClick();
          setShowFriendBarnModal(true);
        } else {
          onOpenAnimals();
        }
      },
    },
    ...(!isVisiting
      ? [
          {
            id: 'seedShop',
            x: WORLD_LANDMARKS.seedShop.x,
            y: WORLD_LANDMARKS.seedShop.y + 26,
            promptY: WORLD_LANDMARKS.seedShop.y - 96,
            radius: 112,
            label: 'Mở Shop',
            icon: '🌱',
            onTrigger: () => onOpenShop?.('seeds'),
          },
          {
            id: 'fashionShop',
            x: WORLD_LANDMARKS.fashionShop.x,
            y: WORLD_LANDMARKS.fashionShop.y + 26,
            promptY: WORLD_LANDMARKS.fashionShop.y - 82,
            radius: 112,
            label: 'Shop Thời Trang',
            icon: '👗',
            onTrigger: () => onOpenShop?.('fashion'),
          },
          {
            id: 'processingMill',
            x: WORLD_LANDMARKS.processingMill.x,
            y: WORLD_LANDMARKS.processingMill.y + 38,
            promptY: WORLD_LANDMARKS.processingMill.y - 110,
            radius: 118,
            label: 'Vào Nhà Máy',
            icon: '🏭',
            onTrigger: () => onOpenMill(),
          },
          {
            id: 'orderBoard',
            x: WORLD_LANDMARKS.orderBoard.x,
            y: WORLD_LANDMARKS.orderBoard.y + 18,
            promptY: WORLD_LANDMARKS.orderBoard.y - 68,
            radius: 100,
            label: 'Bảng Đơn Hàng',
            icon: '📋',
            onTrigger: () => onOpenOrders?.(),
          },
          {
            id: 'contestBoard',
            x: WORLD_LANDMARKS.contestBoard.x,
            y: WORLD_LANDMARKS.contestBoard.y + 16,
            promptY: WORLD_LANDMARKS.contestBoard.y - 72,
            radius: 96,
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
            label: 'Câu cá',
            icon: '🎣',
            onTrigger: () => onOpenPond(),
          },
          {
            id: 'englishSchool',
            x: WORLD_LANDMARKS.englishSchool.x,
            y: WORLD_LANDMARKS.englishSchool.y + 42,
            promptY: WORLD_LANDMARKS.englishSchool.y - 108,
            radius: 118,
            label: 'Lớp Học Tiếng Anh',
            icon: '📚',
            onTrigger: () => setShowEnglishModal(true),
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

  let activePrompt: (typeof proximityCandidates)[number] | null = null;
  let bestDist = Infinity;
  for (const c of proximityCandidates) {
    const d = Math.hypot(farmerPos.x - c.x, farmerPos.y - c.y);
    if (d <= c.radius && d < bestDist) {
      bestDist = d;
      activePrompt = c;
    }
  }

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

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none transition-[background] duration-700 ${
        isShaking ? 'animate-screen-shake' : ''
      } ${!isActive ? 'area-paused' : ''}`}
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

      {/* Random Mini-Event: Butterfly & Rainbow overlay */}
      {activeMiniEvent?.type === 'butterfly_rainbow' && Date.now() < activeMiniEvent.endsAt && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
          <div
            className="absolute left-1/2 -translate-x-1/2 -top-24 w-[76vw] max-w-[680px] h-[340px] rounded-full opacity-45"
            style={{
              border: '22px solid transparent',
              boxShadow:
                'inset 0 0 0 6px #f43f5e, inset 0 0 0 12px #fb923c, inset 0 0 0 18px #facc15, inset 0 0 0 24px #4ade80, inset 0 0 0 30px #38bdf8, inset 0 0 0 36px #a78bfa',
            }}
          />
          {['🦋', '✨', '🦋', '🌼', '🦋', '✨'].map((sym, i) => (
            <span
              key={`bfly-${i}`}
              className="absolute text-xl animate-bounce"
              style={{
                left: `${12 + i * 15}%`,
                top: `${18 + (i % 3) * 14}%`,
                animationDuration: `${2.2 + (i % 3) * 0.6}s`,
                animationDelay: `${i * 0.25}s`,
              }}
            >
              {sym}
            </span>
          ))}
        </div>
      )}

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

      {/* Compact 2-Column Quick Action Toolbar - Upper Left (leaves top-right free for Minimap) */}
      <div className="hud-quickbar absolute top-12 left-2 sm:top-13 sm:left-3 z-30 grid grid-cols-2 gap-1.5 justify-items-start">
        {!isVisiting && (
          <>
            {/* Harvest All Button */}
            <button
              type="button"
              title="Thu hoạch tất cả cây chín"
              onClick={(e) => {
                e.stopPropagation();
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
                readyPlotsCount > 0
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-amber-900 text-amber-950 shadow-[0_2px_0_#451a03] hover:brightness-110'
                  : 'bg-amber-100/90 backdrop-blur-sm border-amber-800/60 text-amber-700/75 shadow-[0_2px_0_#78350f]'
              }`}
            >
              <Wheat className="w-4 h-4" strokeWidth={2.5} />
              {readyPlotsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-rose-500 text-white text-[8px] font-black border border-white flex items-center justify-center shadow">
                  {readyPlotsCount}
                </span>
              )}
            </button>

            {/* Plant All Quick Button */}
            {onPlantAll && (
              <button
                type="button"
                title="Gieo tất cả ô đất trống"
                onClick={(e) => {
                  e.stopPropagation();
                  soundService.playClick();
                  if (emptyPlotsCount === 0) {
                    onShowToast('Không có ô đất trống nào để gieo!', 'info');
                    return;
                  }
                  if (seedInventory.length === 0) {
                    onShowToast('Túi đồ hết hạt giống rồi, hãy vào Cửa hàng mua thêm nhé!', 'error');
                    return;
                  }
                  setShowPlantAllModal(true);
                }}
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center transition active:translate-y-0.5 hover:brightness-110 ${
                  emptyPlotsCount > 0 && seedInventory.length > 0
                    ? 'bg-gradient-to-b from-lime-300 to-emerald-500 border-emerald-950 text-white shadow-[0_2px_0_#064e3b]'
                    : 'bg-emerald-100/90 backdrop-blur-sm border-amber-800/60 text-emerald-700/75 shadow-[0_2px_0_#78350f]'
                }`}
              >
                <Sprout className="w-4 h-4" strokeWidth={2.5} />
                {emptyPlotsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-emerald-600 text-white text-[8px] font-black border border-white flex items-center justify-center shadow">
                    {emptyPlotsCount}
                  </span>
                )}
              </button>
            )}

            {/* Care All Button (Free with 15s cooldown) */}
            <button
              type="button"
              title="Chăm sóc tất cả (tưới, nhổ cỏ, bắt sâu)"
              onClick={(e) => {
                e.stopPropagation();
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
                careCooldownSec > 0
                  ? 'bg-slate-200 border-slate-500 text-slate-600 shadow-[0_2px_0_#475569] cursor-not-allowed'
                  : carePlotsCount > 0
                  ? 'bg-gradient-to-b from-sky-300 to-sky-500 border-amber-900 text-white shadow-[0_2px_0_#451a03] hover:brightness-110'
                  : 'bg-sky-100/90 backdrop-blur-sm border-amber-800/60 text-sky-700/75 shadow-[0_2px_0_#78350f]'
              }`}
            >
              {careCooldownSec > 0 ? (
                <span className="text-[9px] font-black">{careCooldownSec}s</span>
              ) : (
                <Droplets className="w-4 h-4" strokeWidth={2.5} />
              )}
              {careCooldownSec === 0 && carePlotsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-emerald-500 text-white text-[8px] font-black border border-white flex items-center justify-center shadow">
                  {carePlotsCount}
                </span>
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
                  isWeekend || activeMiniEvent
                    ? 'bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 border-amber-950 text-white shadow-[0_2px_0_#7c2d12] animate-pulse'
                    : 'bg-gradient-to-b from-amber-50 to-orange-100 border-amber-800/70 text-orange-800 shadow-[0_2px_0_#78350f]'
                }`}
              >
                <CalendarHeart className="w-4 h-4" strokeWidth={2.5} />
                {(isWeekend || activeMiniEvent) && (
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
          isPanning ? 'cursor-grabbing' : 'cursor-grab'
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
            onClickSeedShop={() => {
              soundService.playClick();
              moveFarmerWorldTo(WORLD_LANDMARKS.seedShop.x, WORLD_LANDMARKS.seedShop.y + 42, 'wave', '🌱', () => onOpenShop?.('seeds'));
            }}
            onClickFashionShop={() => {
              soundService.playClick();
              moveFarmerWorldTo(WORLD_LANDMARKS.fashionShop.x, WORLD_LANDMARKS.fashionShop.y + 42, 'wave', '👗', () => onOpenShop?.('fashion'));
            }}
            onClickContestBoard={() => {
              soundService.playClick();
              moveFarmerWorldTo(WORLD_LANDMARKS.contestBoard.x, WORLD_LANDMARKS.contestBoard.y + 28, 'wave', '🏆', () => onOpenLeaderboard?.());
            }}
            onClickBeachPier={() => {
              soundService.playClick();
              moveFarmerWorldTo(WORLD_LANDMARKS.beachPier.x, WORLD_LANDMARKS.beachPier.y + 10, 'wave', '🎣', () => onOpenPond());
            }}
            onClickEnglishSchool={() => {
              soundService.playClick();
              moveFarmerWorldTo(WORLD_LANDMARKS.englishSchool.x, WORLD_LANDMARKS.englishSchool.y + 58, 'wave', '📚', () => setShowEnglishModal(true));
            }}
            onClickForage={handleForageClick}
          />

          {/* Processing Mill & Daily Order Board placed inside East Village Plaza */}
          <ProcessingMill
            job={isVisiting ? null : processingJob}
            factoryLevel={factoryLevel}
            factoryQueue={isVisiting ? [] : factoryQueue}
            x={WORLD_LANDMARKS.processingMill.x}
            y={WORLD_LANDMARKS.processingMill.y}
            readOnly={isVisiting}
            isNight={isNight}
            isWinter={isWinter}
            onClick={() => {
              if (isVisiting && visitingFriend) {
                onShowToast(`Xưởng chế biến của ${visitingFriend.name}.`, 'info');
              } else {
                soundService.playClick();
                moveFarmerWorldTo(
                  WORLD_LANDMARKS.processingMill.x,
                  WORLD_LANDMARKS.processingMill.y + 52,
                  'wave',
                  '🏭',
                  onOpenMill
                );
              }
            }}
          />
          <OrderBoardProp
            x={WORLD_LANDMARKS.orderBoard.x}
            y={WORLD_LANDMARKS.orderBoard.y}
            readyCount={readyOrdersCount}
            isWinter={isWinter}
            readOnly={isVisiting}
            onClick={() => {
              if (isVisiting && visitingFriend) {
                onShowToast(`Bảng đơn hàng nhà ${visitingFriend.name}.`, 'info');
              } else {
                soundService.playClick();
                moveFarmerWorldTo(
                  WORLD_LANDMARKS.orderBoard.x,
                  WORLD_LANDMARKS.orderBoard.y + 30,
                  'wave',
                  '📋',
                  () => onOpenOrders?.()
                );
              }
            }}
          />

          {/* Interactive Random Mini-Event: Mystery Merchant at Farm Gate */}
          {!isVisiting && activeMiniEvent?.type === 'mystery_merchant' && Date.now() < activeMiniEvent.endsAt && (
            <g
              transform="translate(1030, 1005)"
              className="iso-prop-group cursor-pointer"
              role="button"
              aria-label="Gặp Thương Lái Bí Ẩn"
              onClick={e => {
                e.stopPropagation();
                soundService.playClick();
                moveFarmerWorldTo(1030, 1035, 'wave', '🧳', () => onOpenMerchant?.());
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

          {/* Interactive Random Mini-Event: Sparkling Gift Box on Meadow/Forest */}
          {!isVisiting &&
            activeMiniEvent?.type === 'gift_box' &&
            !activeMiniEvent.giftClaimed &&
            Date.now() < activeMiniEvent.endsAt && (
              <g
                transform={`translate(${activeMiniEvent.giftX ?? 1095}, ${activeMiniEvent.giftY ?? 1015})`}
                className="iso-prop-group cursor-pointer"
                role="button"
                aria-label="Nhặt Hộp Quà Rơi"
                onClick={e => {
                  e.stopPropagation();
                  soundService.playCoin();
                  moveFarmerWorldTo(
                    activeMiniEvent.giftX ?? 1095,
                    (activeMiniEvent.giftY ?? 1015) + 20,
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
            <g transform="translate(800, 910)" pointerEvents="none">
              <ellipse cx="0" cy="0" rx="58" ry="24" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="8 6" opacity="0.9" />
              <rect x="-52" y="-36" width="104" height="20" rx="10" fill="rgba(2,132,199,0.94)" stroke="#fde047" strokeWidth="1.8" />
              <text x="0" y="-23" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fef08a">
                🐋 Cá Thần +50% hiếm!
              </text>
            </g>
          )}

          {/* === CENTRAL FARM ZONE (all 20 soil plots, House, Pet House, Livestock, Fish Pond) === */}
          <g transform={`translate(${FARM_OX}, ${FARM_OY})`}>

          {/* Soft Meadow Yard Pad (grounded seamlessly on the meadow) */}
          <polygon
            points={`${yardTop.x},${yardTop.y} ${yardRight.x},${yardRight.y} ${yardBottom.x},${yardBottom.y} ${yardLeft.x},${yardLeft.y}`}
            fill="url(#meadowYardGrad)"
            stroke="#3d9129"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Winding Golden Dirt & Cobblestone Paths linking Crop Gate -> Dog House -> Order Board -> Livestock Pen & Pond */}
          <g opacity="0.95" pointerEvents="none">
            {/* Soft dark grass border beneath path */}
            <path
              d="M 436 390 Q 486 416 558 408 T 712 374 Q 774 358 838 350"
              fill="none"
              stroke={isNight ? 'rgba(20,42,26,0.6)' : 'rgba(66,120,38,0.45)'}
              strokeWidth="40"
              strokeLinecap="round"
            />
            <path
              d="M 438 394 Q 368 426 300 412 T 218 400"
              fill="none"
              stroke={isNight ? 'rgba(20,42,26,0.6)' : 'rgba(66,120,38,0.45)'}
              strokeWidth="34"
              strokeLinecap="round"
            />
            {/* Main golden dirt road (Gate -> Dog -> Order Board -> Livestock Pen) */}
            <path
              d="M 436 390 Q 486 416 558 408 T 712 374 Q 774 358 838 350"
              fill="none"
              stroke="url(#dirtPathGrad)"
              strokeWidth="31"
              strokeLinecap="round"
            />
            {/* Branching golden dirt trail (Gate -> Fish Pond) */}
            <path
              d="M 438 394 Q 368 426 300 412 T 218 400"
              fill="none"
              stroke="url(#dirtPathGrad)"
              strokeWidth="25"
              strokeLinecap="round"
            />
            {/* Soft cobblestone stepping stones laid naturally along both curves */}
            {[
              { x: 432, y: 394, rx: 14, ry: 6.5 },
              { x: 472, y: 406, rx: 13, ry: 6 },
              { x: 516, y: 412, rx: 14, ry: 6 },
              { x: 618, y: 396, rx: 13, ry: 5.8 },
              { x: 668, y: 382, rx: 14, ry: 6 },
              { x: 720, y: 369, rx: 13, ry: 5.8 },
              { x: 774, y: 356, rx: 13, ry: 5.6 },
              { x: 822, y: 348, rx: 12, ry: 5.4 },
              // Pond branch stones
              { x: 390, y: 408, rx: 12, ry: 5.4 },
              { x: 344, y: 414, rx: 13, ry: 5.6 },
              { x: 294, y: 410, rx: 12, ry: 5.4 },
              { x: 248, y: 402, rx: 11, ry: 5 },
            ].map((s, i) => (
              <ellipse
                key={i}
                cx={s.x}
                cy={s.y}
                rx={s.rx}
                ry={s.ry}
                fill={i % 2 === 0 ? '#e7e2d3' : '#d8d3c4'}
                stroke="#9c927d"
                strokeWidth="1.2"
              />
            ))}
          </g>

          {/* Props Grounded Outside the Back Fence */}
          <ShadeTree x={92} y={186} scale={0.86} tint="bright" isWinter={isWinter} isSpring={isSpring} />
          <CartoonBarn
            x={188}
            y={164}
            isNight={isNight}
            isWinter={isWinter}
            roofStyle={activeDecor.roofStyle}
            onClick={
              isVisiting
                ? undefined
                : () => {
                    soundService.playClick();
                    moveFarmerTo(188, 198, 'wave', '🏠', () => onOpenHouse?.(), 420);
                  }
            }
          />
          {isWinter && <MiniChristmasTree x={136} y={222} scale={0.85} />}
          <Scarecrow x={476} y={136} isWinter={isWinter} />
          <ShadeTree x={588} y={152} scale={0.94} tint="warm" isWinter={isWinter} isSpring={isSpring} />
          <ShadeTree x={752} y={196} scale={0.92} tint="bright" isWinter={isWinter} isSpring={isSpring} />
          <HayWheelbarrow x={808} y={266} />
          <ShadeTree x={1044} y={222} scale={0.98} tint="warm" isWinter={isWinter} isSpring={isSpring} />
          <WishingWell x={56} y={274} isWinter={isWinter} />

          {/* Back Customizable Fence */}
          <FenceSegment c1={-0.72} r1={3.88} c2={-0.72} r2={-0.72} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
          <FenceSegment c1={-0.72} r1={-0.72} c2={4.78} r2={-0.72} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
          <FenceSegment c1={-0.72} r1={3.88} c2={0.95} r2={3.88} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
          <FenceSegment c1={4.78} r1={-0.72} c2={4.78} r2={1.15} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />

          {fenceBackPosts.map(([c, r], idx) => (
            <FencePost key={idx} c={c} r={r} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
          ))}
          <FencePost c={0.95} r={3.88} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />
          <FencePost c={4.78} r={1.15} isWinter={isWinter} fenceStyle={activeDecor.fenceStyle} />

          {/* Surprise Visitor (Stray Cat / Little Bird perched on the back fence!) */}
          {!isVisiting && surpriseVisitor && Date.now() < surpriseVisitor.expiresAt && (() => {
            const p = iso(2.05, -0.72);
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

          {isSpring && (
            <>
              <RedLantern x={gateLeft.x + 12} y={gateLeft.y - 34} delay="0s" />
              <RedLantern x={gateRight.x - 12} y={gateRight.y - 34} delay="-1.4s" />
            </>
          )}

          {/* Soft Grass Tufts & Wildflowers bridging bare patches organically */}
          <SoftGrassTuft x={338} y={376} scale={0.9} />
          <SoftGrassTuft x={640} y={268} scale={1.05} />
          <SoftGrassTuft x={720} y={292} scale={0.95} />
          <SoftGrassTuft x={762} y={422} scale={1.05} />
          <SoftGrassTuft x={222} y={336} scale={0.85} />
          <SoftGrassTuft x={1020} y={418} scale={0.95} />
          <FlowerTuft x={102} y={272} color="#fef08a" />
          <FlowerTuft x={422} y={134} color="#fbcfe8" />
          <FlowerTuft x={690} y={222} color="#fef08a" />
          <FlowerTuft x={824} y={248} color="#fde68a" />
          <FlowerTuft x={294} y={382} color="#bae6fd" />
          <FlowerTuft x={630} y={356} color="#fbcfe8" />
          <FlowerTuft x={718} y={418} color="#fef08a" />
          <FlowerTuft x={1044} y={390} color="#fbcfe8" />

          {/* Cozy Wooden Garden Bench overlooking the meadow path */}
          <GardenBench x={736} y={416} isWinter={isWinter} />

          {/* 3 Wooden Garden Lanterns along the paths (warm golden radial glow at Night!) */}
          <GardenLantern x={256} y={388} isNight={isNight} isSunset={isSunset} />
          <GardenLantern x={496} y={374} isNight={isNight} isSunset={isSunset} />
          <GardenLantern x={768} y={338} isNight={isNight} isSunset={isSunset} />

          {/* Order Board is now hosted in the East Village Plaza */}

          {/* Guard Dog House right next to front gate */}
          <GuardDogHouse
            guardDog={displayDog}
            x={566}
            y={398}
            isFriend={isVisiting}
            isNight={isNight}
            isWinter={isWinter}
            onClick={() => {
              if (isVisiting && visitingFriend) {
                const chance = Math.round((visitingFriend.guardDogChance ?? 0.35) * 100);
                moveFarmerTo(532, 412, 'wave', '♥');
                onShowToast(`🛡️ ${displayDog.name} đang canh gác nhà ${visitingFriend.name} (${chance}% cản trộm)!`, 'info');
              } else {
                moveFarmerTo(532, 412, 'wave', '♥', onOpenDog, 360);
              }
            }}
          />

          {/* Isometric Fish Pond in lower-left grassy corner */}
          <FishPond
            fish={displayFish}
            ownerLevel={displayOwnerLevel}
            centerX={152}
            centerY={392}
            readOnly={isVisiting}
            onOpenPond={() => {
              if (isVisiting && visitingFriend) {
                moveFarmerTo(240, 398, 'wave', '🐟', () => setShowFriendPondModal(true), 260);
              } else {
                moveFarmerTo(240, 398, 'wave', '🐟', onOpenPond, 380);
              }
            }}
          />

          {/* Soft CSS-animated fireflies around the Fish Pond at night */}
          {isNight && (
            <g pointerEvents="none">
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

          {/* Isometric Livestock Pen directly on the right meadow clearing */}
          <LivestockPen
            animals={displayAnimals}
            centerX={936}
            centerY={318}
            onOpenAnimals={() => {
              if (isVisiting && visitingFriend) {
                moveFarmerTo(848, 352, 'wave', '🐾');
                onShowToast(`Chuồng trại của ${visitingFriend.name} (${visitingFriend.animals.length} vật nuôi).`, 'info');
              } else {
                moveFarmerTo(848, 352, 'wave', '🐾', onOpenAnimals, 400);
              }
            }}
          />

          {/* 20 True 3D Extruded Isometric Soil Plots (#1 - #20, 4x5 grid) */}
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

            const plotImg = !plot.isUnlocked
              ? PLOT_IMG_URLS.locked
              : isDry
              ? PLOT_IMG_URLS.dry
              : plot.watered
              ? PLOT_IMG_URLS.wet
              : PLOT_IMG_URLS.dry;

            const tier: SoilTier = plot.soilTier ?? 'normal';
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
              : isDry ? '#8d6840' : plot.watered ? '#4a290f' : '#73421a';

            const sideRightFill = !plot.isUnlocked
              ? '#525b4a'
              : tier === 'red'
              ? isDry ? '#783222' : plot.watered ? '#3b1007' : '#5c1a0e'
              : tier === 'black'
              ? isDry ? '#303036' : plot.watered ? '#09090b' : '#18181b'
              : isDry ? '#6f5030' : plot.watered ? '#361c09' : '#593112';

            const topStroke = !plot.isUnlocked
              ? '#444c3c'
              : tier === 'red'
              ? '#4c1309'
              : tier === 'black'
              ? '#f59e0b'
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
                            : plot.watered && !isDry
                            ? '#291406'
                            : '#5e3413'
                        }
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    ))}
                    {/* Subtle fertile golden humus flecks on Đất Đen */}
                    {tier === 'black' && (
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

                {/* Tiny Plot Coordinate Number tucked at front bottom */}
                <text
                  x={x}
                  y={y + TH + 11}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="800"
                  fill="rgba(255,250,235,0.86)"
                >
                  #{plot.id}
                </text>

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

                    {/* Crop Artwork */}
                    <g transform="scale(0.84)">
                      <g className={isBouncing ? 'animate-care-pop' : isReady ? 'animate-crop-bounce' : 'animate-sway'}>
                        <CropArtwork
                          cropId={plot.cropId}
                          stage={plot.growthStage}
                          imgUrl={cropConfig.imageUrl || cropConfig.imgUrl}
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

                {/* Empty Unlocked Soil subtle planting cue on hover (own farm only) */}
                {!isVisiting && plot.isUnlocked && !plot.cropId && (
                  <g transform={`translate(${x}, ${y})`} className="iso-plot-empty-cue">
                    <circle cx="0" cy="0" r="8.5" fill="rgba(255,248,220,0.35)" stroke="#fef3c7" strokeWidth="1.6" strokeDasharray="3 2" />
                    <path d="M-3.8 0 H3.8 M0 -3.8 V3.8" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
                  </g>
                )}
              </g>
            );
          })}

          {/* Warm night lantern wash softly illuminating nearby plots (especially dark/black soil) & paths */}
          {isNight && (
            <g pointerEvents="none" opacity="0.5">
              <ellipse cx="264" cy="382" rx="92" ry="44" fill="url(#lanternGroundGlow)" />
              <ellipse cx="486" cy="356" rx="145" ry="68" fill="url(#lanternGroundGlow)" />
              <ellipse cx="772" cy="336" rx="115" ry="52" fill="url(#lanternGroundGlow)" />
            </g>
          )}

          {/* Foreground accent shade tree outside bottom-right of livestock pen */}
          <ShadeTree x={1102} y={404} scale={0.84} tint="warm" isWinter={isWinter} isSpring={isSpring} />
          </g>
          {/* END CENTRAL FARM ZONE */}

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
              transform: 'translate(-50%, -100%)',
            }}
            className="absolute z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fffaf0]/98 hover:bg-amber-100 text-amber-950 text-xs font-black border-2 border-amber-800 shadow-[0_3px_0_#78350f] active:translate-y-0.5 transition animate-bounce whitespace-nowrap cursor-pointer"
          >
            <span className="text-sm leading-none">{activePrompt.icon}</span>
            <span>{activePrompt.label}</span>
            <span className="hidden sm:inline-block px-1 py-0.2 rounded bg-amber-200 text-amber-900 text-[9px] font-black border border-amber-500">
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

      {/* Seed Selection Modal (with Soil Tier badge & quick Upgrade button) */}
      {showSeedModal && selectedPlot && (() => {
        const curTier: SoilTier = selectedPlot.soilTier ?? 'normal';
        const curTierCfg = SOIL_TIERS_CONFIG[curTier];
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
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/30 shrink-0"
                    style={{ backgroundColor: curTierCfg.badgeColor }}
                  />
                  <div className="truncate">
                    <span className="text-xs font-black text-amber-950">{curTierCfg.name}</span>
                    <span className="block text-[10px] font-bold text-amber-700 truncate">{curTierCfg.description}</span>
                  </div>
                </div>
                {curTier !== 'black' && (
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
                  const effTime = cropConfig ? getEffectiveGrowthTime(cropConfig.growthTime, curTier) : 0;
                  return (
                    <button
                      key={seed.id}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const success = onPlant(selectedPlot.id, seed.itemId);
                        if (success) {
                          soundService.playPlant();
                          const anchor = getPlotAnchor(selectedPlot.id);
                          moveFarmerTo(anchor.x, anchor.y, 'plant', '🌱');
                          onShowToast(`Đã trồng ${seed.name}!`, 'success');
                          addFloatingText('🌱 Đã gieo', rect.left + rect.width / 2, rect.top, '#bbf7d0');
                        } else {
                          onShowToast('Không thể trồng hạt giống này!', 'error');
                        }
                        setShowSeedModal(false);
                      }}
                      className="bg-white hover:bg-amber-100 border-2 border-amber-500 rounded-2xl p-3 flex flex-col items-center transition transform active:translate-y-0.5 shadow-[0_4px_0_#b45309]"
                    >
                      <SeedThumb
                        imgUrl={cropConfig?.imageUrl || cropConfig?.imgUrl}
                        icon={seed.icon}
                        alt={seed.name}
                      />
                      <span className="font-black text-sm text-amber-900">{seed.name}</span>
                      <span className="text-xs text-gray-600 mt-0.5">Còn: {seed.quantity}</span>
                      {cropConfig && (
                        <span className={`text-[10px] mt-1 flex items-center gap-0.5 font-bold ${curTier !== 'normal' ? 'text-emerald-700' : 'text-amber-700'}`}>
                          <Clock size={10} /> {effTime}s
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
                  const willPlant = Math.min(seed.quantity, emptyPlotsCount);
                  return (
                    <button
                      key={seed.id}
                      type="button"
                      disabled={willPlant <= 0}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const res = onPlantAll(seed.itemId);
                        if (res.plantedCount > 0) {
                          soundService.playPlant();
                          onShowToast(`Đã gieo nhanh ${res.plantedCount} ô ${res.cropName}!`, 'success');
                          addFloatingText(`🌱 +${res.plantedCount} ô`, rect.left + rect.width / 2, rect.top, '#bbf7d0');
                        } else {
                          onShowToast('Không thể gieo thêm hạt giống này!', 'info');
                        }
                        setShowPlantAllModal(false);
                      }}
                      className="bg-white hover:bg-emerald-50 border-2 border-amber-500 hover:border-emerald-600 rounded-2xl p-3 flex flex-col items-center transition active:translate-y-0.5 shadow-[0_3px_0_#b45309] disabled:opacity-50"
                    >
                      <SeedThumb
                        imgUrl={cropConfig?.imageUrl || cropConfig?.imgUrl}
                        icon={seed.icon}
                        alt={seed.name}
                      />
                      <span className="font-black text-xs sm:text-sm text-amber-950 text-center leading-tight">
                        {seed.name}
                      </span>
                      <span className="text-[11px] font-bold text-stone-600 mt-0.5">
                        Còn: {seed.quantity} hạt
                      </span>
                      <span className="mt-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-emerald-800 text-[10px] font-black">
                        Sẽ gieo: {willPlant} ô
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Plot Info & Soil Tier Upgrade Modal */}
      {infoPlot && (() => {
        const curTier: SoilTier = infoPlot.soilTier ?? 'normal';
        const curCfg = SOIL_TIERS_CONFIG[curTier];
        const nextTier: SoilTier | null = curTier === 'normal' ? 'red' : curTier === 'red' ? 'black' : null;
        const nextCfg = nextTier ? SOIL_TIERS_CONFIG[nextTier] : null;
        const cropCfg = infoPlot.cropId ? CROPS_CONFIG.find(c => c.id === infoPlot.cropId) : null;
        const effTime = cropCfg ? getEffectiveGrowthTime(cropCfg.growthTime, curTier) : 0;
        const remainSec = cropCfg ? Math.max(0, Math.ceil(effTime - (infoPlot.growthElapsed ?? 0))) : 0;
        const progPct = cropCfg ? Math.min(100, Math.round(((infoPlot.growthElapsed ?? 0) / effTime) * 100)) : 0;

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
                  <span className="text-3xl">{cropCfg.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs font-black text-amber-950">
                      <span>{cropCfg.name}</span>
                      <span className="text-emerald-700">Còn {remainSec}s</span>
                    </div>
                    <div className="mt-1.5 h-2.5 bg-amber-100 rounded-full overflow-hidden border border-amber-300">
                      <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progPct}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Current Soil Tier */}
              <div className="bg-white border-2 border-amber-300 rounded-2xl p-3.5 mb-3">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="w-4 h-4 rounded-full border-2 border-black/30"
                    style={{ backgroundColor: curCfg.badgeColor }}
                  />
                  <span className="text-sm font-black text-amber-950">Hiện tại: {curCfg.name}</span>
                </div>
                <p className="text-xs font-bold text-amber-800">{curCfg.description}</p>
              </div>

              {/* Upgrade Section */}
              {nextCfg ? (
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-3.5">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-4 h-4 rounded-full border-2 border-black/30"
                      style={{ backgroundColor: nextCfg.badgeColor }}
                    />
                    <span className="text-sm font-black text-emerald-950">Nâng lên: {nextCfg.name}</span>
                  </div>
                  <p className="text-xs font-bold text-emerald-800 mb-3">{nextCfg.description}</p>
                  <div className="grid grid-cols-2 gap-2">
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
                <div className="bg-slate-900 text-amber-300 rounded-2xl p-3 text-center text-xs font-black border-2 border-amber-500">
                  ✨ Ô đất đã đạt cấp tối đa (Đất Đen)!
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
    </div>
  );
};
