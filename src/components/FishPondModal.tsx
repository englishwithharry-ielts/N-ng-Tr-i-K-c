import React, { useEffect, useRef, useState } from 'react';
import {
  FeedTypeId,
  FishBreedJob,
  FishingCatchResult,
  FishingShadowKind,
  FishingStats,
  FishWaterCategory,
  PondDecorId,
  PondDecorState,
  PondFish,
  PondIntruderState,
  PondThemeId,
  PondTreasureBubble,
} from '../types/game';
import {
  FISH_BREED_DURATION_MIN,
  FISH_BREED_FEE_COINS,
  FISH_CONFIG,
  FISH_VARIANTS_CONFIG,
  getFishVariant,
  getFishVariantRarityMeta,
  getPondThemeConfig,
  POND_CAPACITY_TIERS,
  POND_DECOR_CONFIG,
  POND_THEMES_CONFIG,
  POND_UNLOCK_LEVEL,
  RARITY_BADGES,
  groupItemsByTier,
} from '../data/gameConfig';
import { soundService } from '../services/sound';
import { useSharedClock } from '../services/uiClock';
import { resolveCurrentTimeOfDay } from '../services/ambientMusic';
import { QuickFeedShopModal } from './QuickFeedShopModal';
import { ProgressionFilterBar, TierSectionHeader, UnlockFilterMode } from './ProgressionFilterBar';
import {
  ArrowLeft,
  Coins,
  Gem,
  Plus,
  Sparkles,
  Gift,
  Lock,
  Clock,
  X,
  Droplets,
  AlertCircle,
  ArrowUpCircle,
  Check,
  Fish,
  Palette,
} from 'lucide-react';

interface FishPondModalProps {
  fishPond: PondFish[];
  pondAlgae?: number;
  pondCapacity?: number;
  pondDecor?: PondDecorState;
  fishingStats?: FishingStats;
  feedInventory: Record<string, number>;
  playerLevel: number;
  playerCoins: number;
  playerGems?: number;
  onBuyFish: (fishId: string) => boolean;
  onCollectFish: (
    fishInstanceId: string,
    mode?: 'sell' | 'store'
  ) => { fishName: string; icon: string; coins: number; xp: number; gems?: number; stored?: boolean } | null;
  onFeedPond: () => { ok: boolean; reason?: string; boostedCount: number; xpGained?: number; xpRemainingToday?: number };
  onCleanPond?: () => { ok: boolean; cleaned: number; xpBonus: number };
  onUpgradePond?: () => { ok: boolean; newCapacity?: number; reason?: string };
  onBuyPondDecor?: (decorId: PondDecorId) => { ok: boolean; reason?: string; name?: string };
  onTogglePondDecor?: (decorId: PondDecorId) => boolean;
  onConsumeBait?: (baitType: 'normal' | 'premium') => { ok: boolean; reason?: string };
  onClaimFishingCatch?: (baitType: 'normal' | 'premium', isCrit: boolean, forcedShadow?: FishingShadowKind) => FishingCatchResult;
  onTapWater?: () => { rewarded: boolean; coins?: number; xp?: number; remainingToday: number };
  onBuyFeed: (
    feedId: FeedTypeId | string,
    payWith: 'coins' | 'gems'
  ) => { ok: boolean; added: number; name?: string; reason?: string };
  goldenFishBuffUntil?: number | null;
  onUseGoldenFishFeed?: () => { ok: boolean; reason?: string; boostedCount: number; xpGained: number; buffUntil?: number };
  onOpenFeedMill?: () => void;
  pondTheme?: PondThemeId;
  ownedPondThemes?: PondThemeId[];
  onBuyOrSelectPondTheme?: (themeId: PondThemeId) => { ok: boolean; bought?: boolean; name?: string; reason?: string };
  pondTreasureBubbles?: PondTreasureBubble[];
  onEnsureTreasureBubbles?: () => void;
  onCollectTreasureBubble?: (bubbleId: string) => { ok: boolean; rewardKind?: PondTreasureBubble['rewardKind']; amount?: number; label?: string; x?: number; y?: number };
  unlockedFishVariants?: string[];
  fishBreedJobs?: FishBreedJob[];
  remainingFishBreedsToday?: number;
  onStartFishBreeding?: (params: { parentAId: string; parentBId: string }) => { ok: boolean; remainingToday?: number; reason?: string };
  onClaimFishBreedJob?: (jobId: string) => { ok: boolean; fish?: PondFish; isNewVariant?: boolean; reason?: string };
  pondIntruder?: PondIntruderState | null;
  onMaybeSpawnIntruder?: () => void;
  onHitIntruder?: () => { ok: boolean; defeated: boolean; hpLeft: number; coins?: number; xp?: number; name?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

const SWIM_PATHS = [
  { left: 26, top: 44, moveAnim: 'animate-zone-fish-move-lr', flipAnim: 'animate-zone-fish-flip-lr', delay: '0s' },
  { left: 66, top: 52, moveAnim: 'animate-zone-fish-move-rl', flipAnim: 'animate-zone-fish-flip-rl', delay: '-2.5s' },
  { left: 38, top: 66, moveAnim: 'animate-zone-fish-move-lr', flipAnim: 'animate-zone-fish-flip-lr', delay: '-5.2s' },
  { left: 62, top: 34, moveAnim: 'animate-zone-fish-move-rl', flipAnim: 'animate-zone-fish-flip-rl', delay: '-1.8s' },
  { left: 22, top: 60, moveAnim: 'animate-zone-fish-move-lr', flipAnim: 'animate-zone-fish-flip-lr', delay: '-7.0s' },
  { left: 52, top: 50, moveAnim: 'animate-zone-fish-move-rl', flipAnim: 'animate-zone-fish-flip-rl', delay: '-4.2s' },
  { left: 34, top: 36, moveAnim: 'animate-zone-fish-move-lr', flipAnim: 'animate-zone-fish-flip-lr', delay: '-3.1s' },
  { left: 74, top: 62, moveAnim: 'animate-zone-fish-move-rl', flipAnim: 'animate-zone-fish-flip-rl', delay: '-6.0s' },
  { left: 46, top: 72, moveAnim: 'animate-zone-fish-move-lr', flipAnim: 'animate-zone-fish-flip-lr', delay: '-1.1s' },
  { left: 56, top: 28, moveAnim: 'animate-zone-fish-move-rl', flipAnim: 'animate-zone-fish-flip-rl', delay: '-4.8s' },
  { left: 28, top: 52, moveAnim: 'animate-zone-fish-move-lr', flipAnim: 'animate-zone-fish-flip-lr', delay: '-2.2s' },
  { left: 70, top: 40, moveAnim: 'animate-zone-fish-move-rl', flipAnim: 'animate-zone-fish-flip-rl', delay: '-5.6s' },
];

type FishingPhase = 'idle' | 'choose_bait' | 'casting' | 'luring' | 'bite' | 'reeling' | 'result';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

interface FloatingReward {
  id: number;
  x: number;
  y: number;
  text: string;
}

interface FoodPellet {
  id: number;
  x: number;
  y: number;
}

/** Tự động nạp toàn bộ ảnh .png trong src/assets/pond/ (an toàn cho Vite + GitHub Pages) */
const POND_SPRITES = import.meta.glob('../assets/pond/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const FISH_ID_TO_FILE: Record<string, string> = {
  // Tấm 1: Cá nước ngọt cơ bản
  carp: 'ca-chep-vang',
  veil_goldfish: 'ca-chep-vang',
  tilapia: 'ca-ro-phi',
  guppy: 'ca-bay-mau',
  snakehead: 'ca-loc',
  catfish: 'ca-tre',
  giant_prawn: 'tom-cang-xanh',

  // Tấm 2: Hải sản & Đặc sản
  field_crab: 'cua-dong',
  squid: 'muc-ong',
  scallop: 'so-diep',
  salmon: 'ca-hoi',
  tuna: 'ca-ngu',
  crayfish: 'tom-hum-dat',

  // Tấm 3: Loài hiếm & Huyền thoại
  mini_octopus: 'bach-tuoc-mini',
  king_crab: 'cua-hoang-de',
  dragon_carp: 'ca-rong-kim-long',
  golden_turtle: 'rua-vang-may-man',
  deep_pearl: 'ngoc-trai-bien-sau',
  mini_whale: 'ca-voi-mini-canh',

  // Tấm 4: Bổ sung
  koi: 'ca-koi',
  clownfish: 'ca-he',
  starlight_seahorse: 'ca-ngua-anh-sao',
};

const getPondSpriteUrl = (fishId: string, fallbackUrl?: string): string | undefined => {
  const fileName = FISH_ID_TO_FILE[fishId];
  if (fileName) {
    const matched = POND_SPRITES[`../assets/pond/${fileName}.png`];
    if (matched) return matched;
  }
  return fallbackUrl;
};

/** Distinct animated 2.5D illustrated SVG artwork (fallback nếu thiếu file PNG) */
const DetailedFishSVG: React.FC<{ fishId: string; bodyColor: string; finColor: string }> = ({
  fishId,
  bodyColor,
  finColor,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = (name: string) => `fish_${uid}_${name}`;

  if (fishId === 'golden_turtle') {
    return (
      <g>
        <defs>
          <radialGradient id={g('shell')} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fff7a8" />
            <stop offset="48%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#9b6a14" />
          </radialGradient>
          <linearGradient id={g('skin')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="55%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#2f8545" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="20" rx="35" ry="13.5" fill="rgba(8,76,94,0.28)" />
        <ellipse cx="-21" cy="-18" rx="14" ry="7.5" fill={`url(#${g('skin')})`} stroke="#2c733a" strokeWidth="1.4" transform="rotate(-28 -21 -18)" />
        <ellipse cx="-21" cy="17" rx="14" ry="7.5" fill={`url(#${g('skin')})`} stroke="#2c733a" strokeWidth="1.4" transform="rotate(28 -21 17)" />
        <ellipse cx="18" cy="-20" rx="16.5" ry="8.8" fill={`url(#${g('skin')})`} stroke="#2c733a" strokeWidth="1.4" transform="rotate(24 18 -20)" />
        <ellipse cx="18" cy="19" rx="16.5" ry="8.8" fill={`url(#${g('skin')})`} stroke="#2c733a" strokeWidth="1.4" transform="rotate(-24 18 19)" />
        <path d="M-31 0 Q-40 -5 -44 0 Q-40 5 -31 0 Z" fill={`url(#${g('skin')})`} stroke="#2c733a" strokeWidth="1.2" className="animate-fish-tail" />
        <ellipse cx="38" cy="0" rx="13.8" ry="11" fill={`url(#${g('skin')})`} stroke="#2c733a" strokeWidth="1.5" />
        <circle cx="42.5" cy="-4" r="3.2" fill="#fff" opacity="0.92" />
        <circle cx="43.1" cy="-4" r="1.9" fill="#1e2f23" />
        <circle cx="43.8" cy="-4.8" r="0.85" fill="#fff" />
        <circle cx="42.5" cy="-3.3" r="0.45" fill="#fff" opacity="0.7" />
        <path d="M45 3.5 Q41 6 37 3.5" stroke="#235c2e" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <ellipse cx="0" cy="0" rx="31.5" ry="23.5" fill={`url(#${g('shell')})`} stroke="#9b6a14" strokeWidth="1.7" />
        <path d="M-15 -10 L0 -17 L15 -10 L15 10 L0 17 L-15 10 Z" fill="none" stroke="#fff29b" strokeWidth="2" opacity="0.85" />
        <path d="M-28 0 H28 M0 -21 V21 M-15 -10 L-26 -14 M15 -10 L26 -14 M-15 10 L-26 14 M15 10 L26 14" stroke="#fff5b8" strokeWidth="1.3" opacity="0.55" />
        <ellipse cx="-9" cy="-8.5" rx="14" ry="5.6" fill="#ffffff" opacity="0.46" />
        <ellipse cx="-14" cy="-12" rx="5.5" ry="2.2" fill="#ffffff" opacity="0.58" />
      </g>
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={finColor} />
          <stop offset="48%" stopColor={bodyColor} />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={g('fin')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="55%" stopColor={finColor} stopOpacity="0.86" />
          <stop offset="100%" stopColor={bodyColor} stopOpacity="0.82" />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="21" rx="32.5" ry="10.2" fill="rgba(8,76,94,0.24)" />
      <g className="animate-fish-tail">
        <path
          d="M-24 0 C-40 -14 -52 -20 -51 -2 C-47 0 -47 0 -51 2 C-52 20 -40 14 -24 0 Z"
          fill={`url(#${g('fin')})`}
          stroke={bodyColor}
          strokeWidth="1.3"
          strokeLinejoin="round"
          opacity="0.86"
        />
      </g>
      <path d="M-2 -14 C-6 -28 8 -30 10 -15 Z" fill={`url(#${g('fin')})`} stroke={bodyColor} strokeWidth="1.1" opacity="0.85" />
      <path d="M-2 14 C-6 28 8 30 10 15 Z" fill={`url(#${g('fin')})`} stroke={bodyColor} strokeWidth="1.1" opacity="0.85" />
      <ellipse cx="3" cy="0" rx="33" ry="18.5" fill={`url(#${g('body')})`} stroke={bodyColor} strokeWidth="1.6" />
      <ellipse cx="5" cy="-9" rx="18.5" ry="4.6" fill="#ffffff" opacity="0.5" />
      <circle cx="24" cy="-4.5" r="4.5" fill="#ffffff" opacity="0.96" />
      <circle cx="25.2" cy="-4.5" r="2.4" fill="#1e2d38" />
      <circle cx="26.1" cy="-5.6" r="1" fill="#ffffff" />
      <circle cx="24.6" cy="-3.6" r="0.48" fill="#ffffff" opacity="0.72" />
    </g>
  );
};

const FishVisual: React.FC<{
  fishId: string;
  imageUrl?: string;
  bodyColor: string;
  finColor: string;
  className?: string;
}> = ({ fishId, imageUrl, bodyColor, finColor, className }) => {
  const resolvedUrl = getPondSpriteUrl(fishId, imageUrl);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl]);

  if (resolvedUrl && !imgFailed) {
    return (
      <div className={`relative flex items-center justify-center ${className ?? ''}`}>
        <div className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[72%] h-[18%] rounded-full bg-[#063240]/35 blur-[2px]" />
        <img
          src={resolvedUrl}
          alt={fishId}
          draggable={false}
          className="relative w-full h-full object-contain select-none pointer-events-none"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <svg viewBox="-64 -38 128 76" className={className}>
      <DetailedFishSVG fishId={fishId} bodyColor={bodyColor} finColor={finColor} />
    </svg>
  );
};
