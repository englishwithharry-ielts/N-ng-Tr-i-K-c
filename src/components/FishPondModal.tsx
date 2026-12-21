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

/** Distinct animated 2.5D illustrated SVG artwork for all 21 aquatic species */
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

  if (fishId === 'veil_goldfish') {
    return (
      <g>
        <defs>
          <radialGradient id={g('body')} cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffe8a3" />
            <stop offset="52%" stopColor="#ff7b29" />
            <stop offset="100%" stopColor="#c2410c" />
          </radialGradient>
          <linearGradient id={g('tail')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fff1e6" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#fdba74" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <ellipse cx="-4" cy="22" rx="31" ry="9.5" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail">
          <path d="M-12 -2 C-34 -24 -56 -32 -54 -6 C-46 -2 -44 0 -54 8 C-56 32 -32 24 -12 4 Z" fill={`url(#${g('tail')})`} stroke="#d9581a" strokeWidth="1.2" opacity="0.86" />
          <path d="M-14 0 C-30 -16 -46 -18 -46 -2 C-38 2 -46 16 -46 14 C-32 14 -20 6 -14 0 Z" fill="#fff4e6" opacity="0.58" />
          <path d="M-16 -4 C-30 -14 -44 -18 -48 -14 M-16 4 C-30 14 -44 18 -48 14" stroke="#ffffff" strokeWidth="1.1" opacity="0.5" fill="none" />
        </g>
        <path d="M6 -14 C-4 -32 12 -30 15 -14 Z" fill={`url(#${g('tail')})`} stroke="#d9581a" strokeWidth="1.1" opacity="0.85" />
        <path d="M4 13 C-8 32 10 34 14 14 Z" fill={`url(#${g('tail')})`} stroke="#d9581a" strokeWidth="1.1" opacity="0.85" />
        <ellipse cx="10" cy="0" rx="25" ry="19.5" fill={`url(#${g('body')})`} stroke="#b83e12" strokeWidth="1.6" />
        <g fill="none" stroke="#fff7ed" strokeWidth="1.1" opacity="0.38" strokeLinecap="round">
          <path d="M-4 -4 Q0 0 -4 4 M3 -6 Q7 0 3 6" />
        </g>
        <ellipse cx="12" cy="-9.5" rx="14.5" ry="5" fill="#fff" opacity="0.48" />
        <circle cx="25" cy="-4.5" r="4.9" fill="#fff" stroke="#fed7aa" strokeWidth="0.7" />
        <circle cx="26.3" cy="-4.5" r="2.6" fill="#1e293b" />
        <circle cx="27.2" cy="-5.7" r="1.1" fill="#fff" />
        <circle cx="25.6" cy="-3.5" r="0.55" fill="#fff" opacity="0.72" />
      </g>
    );
  }

  if (fishId === 'koi') {
    return (
      <g>
        <defs>
          <linearGradient id={g('pearl')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#fef2f2" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id={g('fin')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.78" />
          </linearGradient>
          <radialGradient id={g('red')} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="65%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#b91c1c" />
          </radialGradient>
        </defs>
        <ellipse cx="0" cy="21" rx="35" ry="10.2" fill="rgba(8,76,94,0.24)" />
        <g className="animate-fish-tail">
          <path d="M-24 0 C-42 -16 -54 -22 -52 -2 C-48 0 -48 0 -52 2 C-54 22 -42 16 -24 0 Z" fill={`url(#${g('fin')})`} stroke="#94a3b8" strokeWidth="1.2" opacity="0.86" />
          <path d="M-32 -5 C-40 -12 -46 -12 -45 -4 Z" fill="#ef4444" opacity="0.82" />
        </g>
        <path d="M2 -14 C-4 -30 10 -32 14 -14 Z" fill={`url(#${g('fin')})`} stroke="#94a3b8" strokeWidth="1.1" opacity="0.85" />
        <path d="M2 14 C-4 30 10 32 14 14 Z" fill={`url(#${g('fin')})`} stroke="#94a3b8" strokeWidth="1.1" opacity="0.85" />
        <ellipse cx="3" cy="0" rx="34.5" ry="17.8" fill={`url(#${g('pearl')})`} stroke="#94a3b8" strokeWidth="1.5" />
        <ellipse cx="-10" cy="-5" rx="11" ry="8.5" fill={`url(#${g('red')})`} opacity="0.94" />
        <ellipse cx="16" cy="-4" rx="10" ry="7" fill={`url(#${g('red')})`} opacity="0.94" />
        <ellipse cx="2" cy="7" rx="7" ry="4.5" fill={`url(#${g('red')})`} opacity="0.88" />
        <ellipse cx="-2" cy="-7" rx="5.5" ry="4.2" fill="#1e293b" opacity="0.9" />
        <ellipse cx="9" cy="5" rx="4.2" ry="3" fill="#1e293b" opacity="0.86" />
        <ellipse cx="-18" cy="4" rx="4.6" ry="3.4" fill="#1e293b" opacity="0.84" />
        <g fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.4" strokeLinecap="round">
          <path d="M-12 -3 Q-8 0 -12 3 M4 -4 Q8 0 4 4 M16 -2 Q20 1 16 4" />
        </g>
        <ellipse cx="6" cy="-9" rx="19" ry="4.2" fill="#fff" opacity="0.52" />
        <circle cx="25" cy="-4.5" r="4.3" fill="#fff" stroke="#cbd5e1" strokeWidth="0.8" />
        <circle cx="26" cy="-4.5" r="2.2" fill="#0f172a" />
        <circle cx="26.8" cy="-5.5" r="0.95" fill="#fff" />
        <circle cx="25.4" cy="-3.6" r="0.48" fill="#fff" opacity="0.72" />
      </g>
    );
  }

  if (fishId === 'dragon_carp') {
    return (
      <g>
        <defs>
          <linearGradient id={g('gold')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id={g('fin')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#fb923c" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0.84" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="20" rx="39" ry="9.8" fill="rgba(8,76,94,0.28)" />
        <g className="animate-fish-tail">
          <path d="M-28 0 C-44 -19 -58 -19 -56 0 C-58 19 -44 19 -28 0 Z" fill={`url(#${g('fin')})`} stroke="#92400e" strokeWidth="1.2" opacity="0.88" />
          <path d="M-30 -2 L-50 -9 M-30 2 L-50 9 M-32 0 L-52 0" stroke="#fef08a" strokeWidth="1.2" opacity="0.72" />
        </g>
        <path d="M-29 0 Q-10 -17 18 -13 Q38 -9 43 0 Q38 11 16 14 Q-10 16 -29 0 Z" fill={`url(#${g('gold')})`} stroke="#92400e" strokeWidth="1.6" />
        <g fill="none" stroke="#fef9c3" strokeWidth="1.2" opacity="0.7">
          <path d="M-16 -4 L-9 -8 L-2 -4 L-9 0 Z" />
          <path d="M-2 -4 L5 -8 L12 -4 L5 0 Z" />
          <path d="M-9 2 L-2 -2 L5 2 L-2 6 Z" />
          <path d="M5 2 L12 -2 L19 2 L12 6 Z" />
        </g>
        <path d="M-22 -9 Q-8 -23 10 -14 Q16 -12 20 -11" fill={`url(#${g('fin')})`} stroke="#92400e" strokeWidth="1" opacity="0.85" />
        <path d="M12 10 C2 29 -10 29 -4 11 Z" fill={`url(#${g('fin')})`} stroke="#92400e" strokeWidth="1.1" opacity="0.86" />
        <path d="M40 3 Q47 9 43 13" stroke="#fef08a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="10" cy="-7" rx="19" ry="3.4" fill="#fff" opacity="0.48" />
        <circle cx="31" cy="-2.5" r="4.2" fill="#fef9c3" stroke="#92400e" strokeWidth="0.9" />
        <circle cx="32.1" cy="-2.5" r="2.2" fill="#1e293b" />
        <circle cx="32.9" cy="-3.4" r="0.95" fill="#fff" />
        <circle cx="31.5" cy="-1.7" r="0.45" fill="#fff" opacity="0.72" />
      </g>
    );
  }

  if (fishId === 'tilapia') {
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="48%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
          <linearGradient id={g('fin')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#bfdbfe" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#64748b" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="21" rx="31" ry="9.5" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail">
          <path d="M-22 0 L-46 -15 L-42 0 L-46 15 Z" fill={`url(#${g('fin')})`} stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" opacity="0.86" />
        </g>
        <path d="M-16 -13 L-10 -24 L-2 -18 L6 -25 L14 -16 Z" fill={`url(#${g('fin')})`} stroke="#475569" strokeWidth="1.1" strokeLinejoin="round" opacity="0.85" />
        <ellipse cx="3" cy="0" rx="31" ry="18.5" fill={`url(#${g('body')})`} stroke="#475569" strokeWidth="1.5" />
        <g stroke="#334155" strokeWidth="3.2" opacity="0.2" strokeLinecap="round">
          <line x1="-12" y1="-12" x2="-12" y2="12" />
          <line x1="-2" y1="-14" x2="-2" y2="14" />
          <line x1="8" y1="-13" x2="8" y2="13" />
        </g>
        <ellipse cx="4" cy="-9" rx="16.5" ry="4" fill="#fff" opacity="0.48" />
        <circle cx="24" cy="-4.5" r="4.3" fill="#fff" />
        <circle cx="25.1" cy="-4.5" r="2.2" fill="#0f172a" />
        <circle cx="25.9" cy="-5.5" r="0.95" fill="#fff" />
        <circle cx="24.6" cy="-3.6" r="0.48" fill="#fff" opacity="0.7" />
      </g>
    );
  }

  if (fishId === 'snakehead') {
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="46%" stopColor="#059669" />
            <stop offset="100%" stopColor="#065f46" />
          </linearGradient>
          <linearGradient id={g('fin')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#047857" stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="19" rx="36" ry="9" fill="rgba(8,76,94,0.25)" />
        <g className="animate-fish-tail">
          <path d="M-28 0 C-42 -12 -52 -12 -52 0 C-52 12 -42 12 -28 0 Z" fill={`url(#${g('fin')})`} stroke="#065f46" strokeWidth="1.2" opacity="0.86" />
        </g>
        <path d="M-20 -11 Q-2 -21 18 -11" fill={`url(#${g('fin')})`} stroke="#065f46" strokeWidth="1.1" opacity="0.84" />
        <ellipse cx="2" cy="0" rx="35" ry="13.5" fill={`url(#${g('body')})`} stroke="#065f46" strokeWidth="1.5" />
        <g fill="#064e3b" opacity="0.34">
          <ellipse cx="-14" cy="-2" rx="4.5" ry="3.5" />
          <ellipse cx="-2" cy="3" rx="5" ry="3.2" />
          <ellipse cx="10" cy="-3" rx="4.2" ry="3" />
          <ellipse cx="20" cy="2" rx="3.4" ry="2.5" />
        </g>
        <ellipse cx="4" cy="-6" rx="18" ry="3.2" fill="#fff" opacity="0.36" />
        <circle cx="28" cy="-3" r="4" fill="#fef3c7" stroke="#065f46" strokeWidth="0.8" />
        <circle cx="29" cy="-3" r="2.1" fill="#0f172a" />
        <circle cx="29.7" cy="-3.9" r="0.9" fill="#fff" />
        <circle cx="28.4" cy="-2.2" r="0.42" fill="#fff" opacity="0.72" />
      </g>
    );
  }

  if (fishId === 'guppy') {
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdf2f8" />
            <stop offset="55%" stopColor="#f9a8d4" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id={g('tail')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.86" />
            <stop offset="48%" stopColor="#f472b6" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#facc15" stopOpacity="0.86" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="18" rx="22" ry="7" fill="rgba(8,76,94,0.2)" />
        <g className="animate-fish-tail">
          <path d="M-10 0 C-26 -20 -48 -24 -45 -2 C-39 0 -39 2 -45 6 C-48 24 -26 20 -10 2 Z" fill={`url(#${g('tail')})`} stroke="#be185d" strokeWidth="1.1" opacity="0.88" />
          <path d="M-14 -3 L-40 -12 M-14 3 L-40 12 M-14 0 L-42 0" stroke="#ffffff" strokeWidth="1" opacity="0.55" />
        </g>
        <path d="M2 -10 C-4 -22 8 -22 10 -10 Z" fill={`url(#${g('tail')})`} opacity="0.82" />
        <ellipse cx="8" cy="0" rx="20.5" ry="11.5" fill={`url(#${g('body')})`} stroke="#be185d" strokeWidth="1.4" />
        <ellipse cx="10" cy="-4.5" rx="11.5" ry="3.8" fill="#fff" opacity="0.56" />
        <circle cx="19" cy="-2.5" r="3.6" fill="#fff" />
        <circle cx="20" cy="-2.5" r="1.95" fill="#0f172a" />
        <circle cx="20.6" cy="-3.3" r="0.8" fill="#fff" />
        <circle cx="19.5" cy="-1.9" r="0.38" fill="#fff" opacity="0.72" />
      </g>
    );
  }

  if (fishId === 'catfish') {
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="52%" stopColor="#475569" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id={g('fin')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#475569" stopOpacity="0.86" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="19" rx="33" ry="8.8" fill="rgba(8,76,94,0.24)" />
        <g className="animate-fish-tail">
          <path d="M-26 0 C-40 -10 -50 -10 -48 0 C-50 10 -40 10 -26 0 Z" fill={`url(#${g('fin')})`} stroke="#334155" strokeWidth="1.2" opacity="0.85" />
        </g>
        <path d="M-4 -12 Q4 -20 12 -11" fill={`url(#${g('fin')})`} opacity="0.84" />
        <ellipse cx="2" cy="0" rx="32" ry="13.2" fill={`url(#${g('body')})`} stroke="#334155" strokeWidth="1.5" />
        <ellipse cx="4" cy="5.2" rx="22.5" ry="5.2" fill="#e2e8f0" opacity="0.58" />
        <ellipse cx="5" cy="-6" rx="16" ry="2.8" fill="#ffffff" opacity="0.34" />
        <path d="M30 2 Q42 8 38 16 M28 4 Q45 1 48 6 M28 -1 Q40 -8 45 -5" stroke="#334155" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="-3.5" r="3.6" fill="#fef08a" stroke="#475569" strokeWidth="0.7" />
        <circle cx="25" cy="-3.5" r="1.85" fill="#0f172a" />
        <circle cx="25.6" cy="-4.3" r="0.75" fill="#fff" />
        <circle cx="24.5" cy="-2.8" r="0.38" fill="#fff" opacity="0.72" />
      </g>
    );
  }

  if (fishId === 'giant_prawn' || fishId === 'crayfish') {
    const isLobster = fishId === 'crayfish';
    const strokeCol = isLobster ? '#991b1b' : '#0369a1';
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isLobster ? '#fca5a5' : '#bae6fd'} />
            <stop offset="50%" stopColor={isLobster ? '#ef4444' : '#38bdf8'} />
            <stop offset="100%" stopColor={isLobster ? '#b91c1c' : '#0284c7'} />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="18" rx="33" ry="9" fill="rgba(8,76,94,0.24)" />
        <g className="animate-fish-tail">
          <path d="M-26 0 L-44 -11 L-40 0 L-44 11 Z" fill={`url(#${g('body')})`} stroke={strokeCol} strokeWidth="1.2" opacity="0.88" />
        </g>
        <path d="M-26 0 Q-14 -12 4 -10 Q22 -8 28 0 Q20 10 2 10 Q-16 10 -26 0 Z" fill={`url(#${g('body')})`} stroke={strokeCol} strokeWidth="1.5" />
        <path d="M-12 -9 Q-8 0 -12 9 M-2 -9 Q2 0 -2 9 M8 -8 Q12 0 8 8" stroke={strokeCol} strokeWidth="1.15" opacity="0.52" />
        <ellipse cx="2" cy="-4.5" rx="16" ry="2.6" fill="#fff" opacity="0.42" />
        <path d="M22 -5 Q38 -18 46 -12 Q40 -4 26 -2" fill={`url(#${g('body')})`} stroke={strokeCol} strokeWidth="1.4" />
        <path d="M22 5 Q38 18 46 12 Q40 4 26 2" fill={`url(#${g('body')})`} stroke={strokeCol} strokeWidth="1.4" />
        <path d="M26 -3 Q42 -22 50 -20 M26 3 Q42 22 50 20" stroke={strokeCol} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.85" />
        <circle cx="22" cy="-3.5" r="2.8" fill="#0f172a" />
        <circle cx="22.9" cy="-4.4" r="1" fill="#fff" />
        <circle cx="21.6" cy="-2.8" r="0.45" fill="#fff" opacity="0.7" />
      </g>
    );
  }

  if (fishId === 'sweet_snail') {
    return (
      <g>
        <defs>
          <radialGradient id={g('shell')} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="52%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </radialGradient>
          <linearGradient id={g('foot')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fcd34d" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="18" rx="27" ry="8.5" fill="rgba(8,76,94,0.22)" />
        <path d="M-22 10 Q0 18 28 10 Q24 2 8 6 L-18 6 Z" fill={`url(#${g('foot')})`} stroke="#b45309" strokeWidth="1.4" />
        <ellipse cx="-2" cy="-1" rx="24.5" ry="18.2" fill={`url(#${g('shell')})`} stroke="#92400e" strokeWidth="1.6" />
        <path d="M-6 -2 Q-2 -10 6 -6 Q12 0 6 8 Q-4 14 -14 6 Q-20 -6 -8 -14" fill="none" stroke="#fef3c7" strokeWidth="3.1" strokeLinecap="round" opacity="0.9" />
        <ellipse cx="-8" cy="-8" rx="8" ry="3.2" fill="#fff" opacity="0.45" />
        <path d="M24 4 L29 -4 M21 6 L24 -3" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="24" cy="4" r="2.5" fill="#0f172a" />
        <circle cx="24.7" cy="3.2" r="0.85" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'field_crab' || fishId === 'king_crab') {
    const isKing = fishId === 'king_crab';
    const strokeCol = isKing ? '#7f1d1d' : '#78350f';
    return (
      <g>
        <defs>
          <radialGradient id={g('shell')} cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor={isKing ? '#fca5a5' : '#fdba74'} />
            <stop offset="50%" stopColor={isKing ? '#ef4444' : '#d97706'} />
            <stop offset="100%" stopColor={isKing ? '#991b1b' : '#92400e'} />
          </radialGradient>
        </defs>
        <ellipse cx="0" cy="19" rx="31" ry="9.2" fill="rgba(8,76,94,0.26)" />
        <g stroke={strokeCol} strokeWidth={isKing ? 3.1 : 2.5} fill="none" strokeLinecap="round">
          <path d="M-16 -2 L-36 -16 L-44 -8" />
          <path d="M-18 5 L-38 2 L-46 12" />
          <path d="M16 -2 L36 -16 L44 -8" />
          <path d="M18 5 L38 2 L46 12" />
        </g>
        <path d="M-14 -12 Q-28 -26 -18 -30 Q-10 -26 -12 -14" fill={`url(#${g('shell')})`} stroke={strokeCol} strokeWidth="1.6" />
        <path d="M14 -12 Q28 -26 18 -30 Q10 -26 12 -14" fill={`url(#${g('shell')})`} stroke={strokeCol} strokeWidth="1.6" />
        <ellipse cx="0" cy="2" rx={isKing ? 26.5 : 22.5} ry={isKing ? 18.2 : 16.2} fill={`url(#${g('shell')})`} stroke={strokeCol} strokeWidth="1.8" />
        <ellipse cx="-6" cy="-5" rx="10" ry="4.2" fill="#fff" opacity="0.34" />
        <circle cx="-8" cy="-12" r="3.6" fill="#fff" stroke={strokeCol} strokeWidth="0.7" />
        <circle cx="-8" cy="-12" r="1.9" fill="#0f172a" />
        <circle cx="-7.2" cy="-12.8" r="0.75" fill="#fff" />
        <circle cx="8" cy="-12" r="3.6" fill="#fff" stroke={strokeCol} strokeWidth="0.7" />
        <circle cx="8" cy="-12" r="1.9" fill="#0f172a" />
        <circle cx="8.8" cy="-12.8" r="0.75" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'squid') {
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdf2f8" />
            <stop offset="52%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="20" rx="28" ry="8.2" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail" stroke="#db2777" strokeWidth="3.1" fill="none" strokeLinecap="round" opacity="0.86">
          <path d="M-14 -6 Q-32 -14 -44 -8" />
          <path d="M-16 0 Q-34 -2 -46 0" />
          <path d="M-14 6 Q-32 14 -44 10" />
        </g>
        <path d="M-14 0 Q-6 -16 26 -10 Q42 -4 44 0 Q42 4 26 10 Q-6 16 -14 0 Z" fill={`url(#${g('body')})`} stroke="#be185d" strokeWidth="1.6" />
        <path d="M22 -11 L36 -20 L38 -6 Z M22 11 L36 20 L38 6 Z" fill={`url(#${g('body')})`} stroke="#be185d" strokeWidth="1.2" opacity="0.85" />
        <ellipse cx="14" cy="-4.5" rx="14" ry="2.8" fill="#fff" opacity="0.48" />
        <circle cx="-4" cy="-5" r="4.1" fill="#fff" />
        <circle cx="-3" cy="-5" r="2.2" fill="#0f172a" />
        <circle cx="-2.2" cy="-5.9" r="0.85" fill="#fff" />
        <circle cx="-4" cy="5" r="4.1" fill="#fff" />
        <circle cx="-3" cy="5" r="2.2" fill="#0f172a" />
        <circle cx="-2.2" cy="4.1" r="0.85" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'scallop' || fishId === 'deep_pearl') {
    const isPearl = fishId === 'deep_pearl';
    return (
      <g>
        <defs>
          <radialGradient id={g('shell')} cx="45%" cy="32%" r="68%">
            <stop offset="0%" stopColor={isPearl ? '#eef2ff' : '#fef9c3'} />
            <stop offset="55%" stopColor={isPearl ? '#a5b4fc' : '#fbbf24'} />
            <stop offset="100%" stopColor={isPearl ? '#4f46e5' : '#b45309'} />
          </radialGradient>
          <radialGradient id={g('glow')} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#c7d2fe" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="0" cy="20" rx="27" ry="8.2" fill="rgba(8,76,94,0.24)" />
        <path d="M-26 6 Q-28 -22 0 -24 Q28 -22 26 6 Q14 20 0 20 Q-14 20 -26 6 Z" fill={`url(#${g('shell')})`} stroke={isPearl ? '#4338ca' : '#b45309'} strokeWidth="1.7" />
        <path d="M0 16 L-18 -12 M0 16 L-9 -18 M0 16 L0 -20 M0 16 L9 -18 M0 16 L18 -12" stroke={isPearl ? '#eef2ff' : '#fef3c7'} strokeWidth="1.6" opacity="0.7" />
        <ellipse cx="-8" cy="-10" rx="10" ry="3.5" fill="#fff" opacity="0.4" />
        {isPearl && (
          <>
            <circle cx="0" cy="2" r="14" fill={`url(#${g('glow')})`} />
            <circle cx="0" cy="2" r="8.2" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.5" />
            <circle cx="-2.6" cy="-1" r="2.6" fill="#e0e7ff" />
            <circle cx="-3.4" cy="-2" r="1.2" fill="#ffffff" />
          </>
        )}
      </g>
    );
  }

  if (fishId === 'salmon' || fishId === 'tuna') {
    const isTuna = fishId === 'tuna';
    const strokeCol = isTuna ? '#1e3a8a' : '#9a3412';
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isTuna ? '#60a5fa' : '#fdba74'} />
            <stop offset="48%" stopColor={isTuna ? '#2563eb' : '#f97316'} />
            <stop offset="100%" stopColor={isTuna ? '#dbeafe' : '#ffedd5'} />
          </linearGradient>
          <linearGradient id={g('fin')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={isTuna ? '#93c5fd' : '#fed7aa'} stopOpacity="0.82" />
            <stop offset="100%" stopColor={isTuna ? '#1d4ed8' : '#ea580c'} stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="20" rx="35" ry="9" fill="rgba(8,76,94,0.24)" />
        <g className="animate-fish-tail">
          <path d="M-26 0 L-50 -16 L-42 0 L-50 16 Z" fill={`url(#${g('fin')})`} stroke={strokeCol} strokeWidth="1.2" strokeLinejoin="round" opacity="0.86" />
        </g>
        <path d="M-12 -13 L-4 -23 L8 -13 Z" fill={`url(#${g('fin')})`} stroke={strokeCol} strokeWidth="1" opacity="0.85" />
        <ellipse cx="3" cy="0" rx="35" ry="15.5" fill={`url(#${g('body')})`} stroke={strokeCol} strokeWidth="1.6" />
        <g fill="none" stroke="#ffffff" strokeWidth="1.1" opacity="0.38" strokeLinecap="round">
          <path d="M-12 -4 Q-8 0 -12 4 M0 -5 Q4 0 0 5 M12 -4 Q16 0 12 4" />
        </g>
        <ellipse cx="6" cy="-7" rx="19" ry="3.6" fill="#fff" opacity="0.45" />
        <circle cx="26" cy="-3.5" r="4.1" fill="#fff" />
        <circle cx="27" cy="-3.5" r="2.2" fill="#0f172a" />
        <circle cx="27.8" cy="-4.5" r="0.9" fill="#fff" />
        <circle cx="26.4" cy="-2.7" r="0.45" fill="#fff" opacity="0.72" />
      </g>
    );
  }

  if (fishId === 'mini_octopus') {
    return (
      <g>
        <defs>
          <radialGradient id={g('body')} cx="38%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#f3e8ff" />
            <stop offset="50%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" />
          </radialGradient>
        </defs>
        <ellipse cx="0" cy="21" rx="26" ry="8" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail" fill="none" stroke="#9333ea" strokeWidth="4.4" strokeLinecap="round" opacity="0.88">
          <path d="M-16 8 Q-28 20 -20 26" />
          <path d="M-6 12 Q-10 24 -2 26" />
          <path d="M6 12 Q10 24 18 24" />
          <path d="M16 8 Q28 18 24 24" />
        </g>
        <ellipse cx="0" cy="-4" rx="24" ry="20" fill={`url(#${g('body')})`} stroke="#6b21a8" strokeWidth="1.7" />
        <ellipse cx="-8" cy="-12" rx="9" ry="4.2" fill="#fff" opacity="0.56" />
        <circle cx="-8" cy="-1" r="4.3" fill="#fff" />
        <circle cx="-7" cy="-1" r="2.2" fill="#0f172a" />
        <circle cx="-6.2" cy="-2" r="0.9" fill="#fff" />
        <circle cx="8" cy="-1" r="4.3" fill="#fff" />
        <circle cx="9" cy="-1" r="2.2" fill="#0f172a" />
        <circle cx="9.8" cy="-2" r="0.9" fill="#fff" />
        <circle cx="-13" cy="4" r="3.2" fill="#f9a8d4" opacity="0.65" />
        <circle cx="13" cy="4" r="3.2" fill="#f9a8d4" opacity="0.65" />
      </g>
    );
  }

  if (fishId === 'mini_whale') {
    return (
      <g>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="48%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="22" rx="40" ry="10.2" fill="rgba(8,76,94,0.26)" />
        <g className="animate-fish-tail">
          <path d="M-30 2 C-46 -12 -56 -16 -52 -2 C-44 0 -44 4 -52 6 C-56 18 -46 16 -30 4 Z" fill={`url(#${g('body')})`} stroke="#0c4a6e" strokeWidth="1.4" opacity="0.88" />
        </g>
        <path d="M-32 4 Q-24 -20 14 -18 Q44 -14 44 6 Q40 20 8 18 Q-20 16 -32 4 Z" fill={`url(#${g('body')})`} stroke="#0c4a6e" strokeWidth="1.7" />
        <path d="M-12 10 Q16 20 40 10 Q38 4 12 8 Q-4 8 -12 10 Z" fill="#e0f2fe" opacity="0.92" />
        <ellipse cx="8" cy="-10" rx="20" ry="4" fill="#ffffff" opacity="0.4" />
        <path d="M10 -18 Q4 -32 -4 -28 M10 -18 Q16 -32 24 -28" stroke="#e0f2fe" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.9" />
        <circle cx="28" cy="-2" r="4.3" fill="#fff" />
        <circle cx="29.5" cy="-2" r="2.3" fill="#0f172a" />
        <circle cx="30.3" cy="-3" r="0.95" fill="#fff" />
        <circle cx="28.8" cy="-1.2" r="0.45" fill="#fff" opacity="0.72" />
        <circle cx="22" cy="5" r="3.4" fill="#f9a8d4" opacity="0.58" />
      </g>
    );
  }

  // Default: Cá chép vàng (carp) & fallback species with soft iridescent shading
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
      <g fill="none" stroke="#ffffff" strokeWidth="1.35" opacity="0.46" strokeLinecap="round">
        <path d="M-12 -5 Q-7 0 -12 5" />
        <path d="M-3 -7 Q2 -1 -3 5" />
        <path d="M5 -6 Q10 0 5 6" />
      </g>
      <ellipse cx="5" cy="-9" rx="18.5" ry="4.6" fill="#ffffff" opacity="0.5" />
      <path d="M16 -8.5 Q11 0 16 8.5" stroke="#ffffff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.46" />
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
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={fishId}
        className={`${className ?? ''} object-contain select-none pointer-events-none`}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <svg viewBox="-64 -38 128 76" className={className}>
      <DetailedFishSVG fishId={fishId} bodyColor={bodyColor} finColor={finColor} />
    </svg>
  );
};

export const FishPondModal: React.FC<FishPondModalProps> = ({
  fishPond,
  pondAlgae = 0,
  pondCapacity = 6,
  pondDecor = { ownedIds: [], activeIds: [] },
  fishingStats = { totalCaught: 0, treasuresFound: 0, rareCaught: 0 },
  feedInventory,
  playerLevel,
  playerCoins,
  playerGems = 0,
  onBuyFish,
  onCollectFish,
  onFeedPond,
  onCleanPond,
  onUpgradePond,
  onBuyPondDecor,
  onTogglePondDecor,
  onConsumeBait,
  onClaimFishingCatch,
  onTapWater,
  onBuyFeed,
  goldenFishBuffUntil = null,
  onUseGoldenFishFeed,
  onOpenFeedMill,
  pondTheme = 'classic',
  ownedPondThemes = ['classic'],
  onBuyOrSelectPondTheme,
  pondTreasureBubbles = [],
  onEnsureTreasureBubbles,
  onCollectTreasureBubble,
  unlockedFishVariants = [],
  fishBreedJobs = [],
  remainingFishBreedsToday = 2,
  onStartFishBreeding,
  onClaimFishBreedJob,
  pondIntruder = null,
  onMaybeSpawnIntruder,
  onHitIntruder,
  onShowToast,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showBuyDrawer, setShowBuyDrawer] = useState(false);
  const [buyUnlockMode, setBuyUnlockMode] = useState<UnlockFilterMode>('unlocked');
  const [buyWaterFilter, setBuyWaterFilter] = useState<'all' | FishWaterCategory>('all');
  const [showDecorDrawer, setShowDecorDrawer] = useState(false);
  const [decorTab, setDecorTab] = useState<'items' | 'themes'>('items');
  const [showBreedModal, setShowBreedModal] = useState(false);
  const [breedParentA, setBreedParentA] = useState<string>('');
  const [breedParentB, setBreedParentB] = useState<string>('');
  const [showCodexModal, setShowCodexModal] = useState(false);
  const [codexTab, setCodexTab] = useState<'variants' | 'records'>('variants');
  const [intruderShake, setIntruderShake] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [feedShopFocus, setFeedShopFocus] = useState<FeedTypeId | null>(null);
  const [clickRipples, setClickRipples] = useState<ClickRipple[]>([]);
  const [floatingRewards, setFloatingRewards] = useState<FloatingReward[]>([]);
  const [foodPellets, setFoodPellets] = useState<FoodPellet[]>([]);
  const [feedingTarget, setFeedingTarget] = useState<{ x: number; y: number } | null>(null);
  const [attractTarget, setAttractTarget] = useState<{ x: number; y: number } | null>(null);
  const [sparkles, setSparkles] = useState<Array<{ id: number; left: string; top: string }>>([]);

  // 3-Stage Interactive Fishing Mini-Game State
  const [fishingPhase, setFishingPhase] = useState<FishingPhase>('idle');
  const [selectedBait, setSelectedBait] = useState<'normal' | 'premium'>('normal');
  const [shadowKind, setShadowKind] = useState<FishingShadowKind>('common');
  const [shadowProgress, setShadowProgress] = useState(0); // 0 -> 1 approaching bobber
  const [bobberNibble, setBobberNibble] = useState(false);
  const [bobberPos, setBobberPos] = useState({ x: 52, y: 48 });
  const [biteTimeLeftPct, setBiteTimeLeftPct] = useState(100);
  const [reelFishPos, setReelFishPos] = useState(50); // 0..100 balance position
  const [reelProgress, setReelProgress] = useState(25); // 0..100 catch progress
  const [reelInZone, setReelInZone] = useState(true);
  const [isHoldingReel, setIsHoldingReel] = useState(false);
  const [catchResult, setCatchResult] = useState<FishingCatchResult | null>(null);
  const [chestOpened, setChestOpened] = useState(false);

  const isHoldingReelRef = useRef(false);
  const reelFishPosRef = useRef(50);
  const reelProgressRef = useRef(25);
  const reelInZoneMsRef = useRef(0);
  const reelTotalMsRef = useRef(0);
  const reelVelOffsetRef = useRef(0);
  const reelNextDartAtRef = useRef(0);
  const reelTapImpulseRef = useRef(0);
  const fishingTimerRef = useRef<number | null>(null);
  const nibbleTimersRef = useRef<number[]>([]);
  const attractTimerRef = useRef<number | null>(null);

  const isNight = resolveCurrentTimeOfDay() === 'night';
  const stageRef = useRef<HTMLDivElement | null>(null);

  const hasGrowingFish = fishPond.some(f => !f.readyToCollect) || fishBreedJobs.length > 0;
  useSharedClock(hasGrowingFish);

  // Trigger treasure bubbles & occasional intruder event once upon entering the pond
  const initTriggeredRef = useRef(false);
  useEffect(() => {
    if (initTriggeredRef.current || playerLevel < POND_UNLOCK_LEVEL) return;
    initTriggeredRef.current = true;
    onEnsureTreasureBubbles?.();
    onMaybeSpawnIntruder?.();
  }, [playerLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  const clearFishingTimers = () => {
    if (fishingTimerRef.current) {
      window.clearTimeout(fishingTimerRef.current);
      fishingTimerRef.current = null;
    }
    nibbleTimersRef.current.forEach(t => window.clearTimeout(t));
    nibbleTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearFishingTimers();
      if (attractTimerRef.current) window.clearTimeout(attractTimerRef.current);
    };
  }, []);

  // Safe zone width scales with shadow rarity
  const reelZoneHalf = shadowKind === 'treasure' ? 14 : shadowKind === 'rare' ? 16 : 19;
  const reelZoneStart = 50 - reelZoneHalf;
  const reelZoneWidth = reelZoneHalf * 2;

  // Stage 1: Luring shadow smoothly swims toward bobber
  useEffect(() => {
    if (fishingPhase !== 'luring') return;
    let rafId = 0;
    const startTs = performance.now();
    const durationMs = 2700;
    const tick = (ts: number) => {
      const p = Math.min(1, (ts - startTs) / durationMs);
      setShadowProgress(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [fishingPhase]);

  // Stage 2: 1.8s shrinking countdown window during 'bite'
  useEffect(() => {
    if (fishingPhase !== 'bite') return;
    let rafId = 0;
    const windowMs = 1800;
    const startTs = performance.now();
    setBiteTimeLeftPct(100);

    const tick = (ts: number) => {
      const elapsed = ts - startTs;
      const pct = Math.max(0, 100 - (elapsed / windowMs) * 100);
      setBiteTimeLeftPct(pct);
      if (elapsed >= windowMs) {
        soundService.playClick();
        addRippleAt(bobberPos.x, bobberPos.y);
        onShowToast('Cá chạy mất rồi! (Giật hơi trễ — hãy bấm ngay khi thấy !)', 'error');
        setFishingPhase('idle');
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [fishingPhase, bobberPos.x, bobberPos.y]);

  // Stage 3: 4-second balance reel mini-game
  useEffect(() => {
    if (fishingPhase !== 'reeling') return;
    let rafId = 0;
    let lastTs = performance.now();
    const dartDifficulty = shadowKind === 'treasure' ? 1.45 : shadowKind === 'rare' ? 1.25 : 0.92;
    const fillRate = shadowKind === 'treasure' ? 25 : shadowKind === 'rare' ? 26 : 28; // %/sec in green zone (~3.6-4s)
    const drainRate = shadowKind === 'treasure' ? 13 : shadowKind === 'rare' ? 11 : 8; // %/sec outside green zone

    reelFishPosRef.current = 48;
    reelProgressRef.current = 20;
    reelInZoneMsRef.current = 0;
    reelTotalMsRef.current = 0;
    reelVelOffsetRef.current = -18;
    reelNextDartAtRef.current = lastTs + 550;
    reelTapImpulseRef.current = 0;
    isHoldingReelRef.current = false;
    setIsHoldingReel(false);
    setReelFishPos(48);
    setReelProgress(20);
    setReelInZone(true);

    const step = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000));
      lastTs = ts;

      if (ts >= reelNextDartAtRef.current) {
        const pullBias = -14 - Math.random() * 26;
        const randomFlip = Math.random() < 0.25 ? (Math.random() * 26) : 0;
        reelVelOffsetRef.current = (pullBias + randomFlip) * dartDifficulty;
        reelNextDartAtRef.current = ts + (shadowKind === 'common' ? 680 : 480) + Math.random() * 420;
      }

      const holdPull = isHoldingReelRef.current ? 46 * (shadowKind === 'treasure' ? 1.05 : 1) : 0;
      const tapBurst = reelTapImpulseRef.current;
      reelTapImpulseRef.current *= Math.pow(0.001, dt);

      let nextPos = reelFishPosRef.current + (reelVelOffsetRef.current + holdPull + tapBurst) * dt;
      nextPos = Math.min(96, Math.max(4, nextPos));
      reelFishPosRef.current = nextPos;

      const inZone = nextPos >= 50 - reelZoneHalf && nextPos <= 50 + reelZoneHalf;
      reelTotalMsRef.current += dt * 1000;
      if (inZone) reelInZoneMsRef.current += dt * 1000;

      let nextProg = reelProgressRef.current + (inZone ? fillRate : -drainRate) * dt;
      nextProg = Math.min(100, Math.max(0, nextProg));
      reelProgressRef.current = nextProg;

      setReelFishPos(nextPos);
      setReelProgress(nextProg);
      setReelInZone(inZone);

      if (nextProg >= 100) {
        isHoldingReelRef.current = false;
        setIsHoldingReel(false);
        const ratio = reelTotalMsRef.current > 0 ? reelInZoneMsRef.current / reelTotalMsRef.current : 1;
        const isCrit = ratio >= 0.78;
        soundService.playLevelUp();
        spawnSparkles();
        addRippleAt(bobberPos.x, bobberPos.y);
        if (onClaimFishingCatch) {
          const result = onClaimFishingCatch(selectedBait, isCrit, shadowKind);
          setCatchResult(result);
          setChestOpened(result.kind === 'fish');
          setFishingPhase('result');
        } else {
          setFishingPhase('idle');
        }
        return;
      }

      if (nextProg <= 0 && reelTotalMsRef.current > 1400) {
        isHoldingReelRef.current = false;
        setIsHoldingReel(false);
        soundService.playClick();
        addRippleAt(bobberPos.x, bobberPos.y);
        onShowToast('Ôi! Dây câu tuột mất rồi — giữ biểu tượng cá trong vùng xanh lá nhé!', 'error');
        setFishingPhase('idle');
        return;
      }

      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [fishingPhase, shadowKind, reelZoneHalf, selectedBait, bobberPos.x, bobberPos.y]);

  // Allow Spacebar for fishing stages (early miss in luring, hook in bite, hold to reel in reeling)
  useEffect(() => {
    if (fishingPhase !== 'luring' && fishingPhase !== 'bite' && fishingPhase !== 'reeling') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (fishingPhase === 'reeling') {
        if (!isHoldingReelRef.current) {
          reelTapImpulseRef.current = 40;
        }
        isHoldingReelRef.current = true;
        setIsHoldingReel(true);
      } else if (!e.repeat) {
        handleHookAction();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && fishingPhase === 'reeling') {
        isHoldingReelRef.current = false;
        setIsHoldingReel(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  });

  const isUnlocked = playerLevel >= POND_UNLOCK_LEVEL;
  const maxFish = pondCapacity ?? 6;
  const isFull = fishPond.length >= maxFish;
  const nextCapTier = POND_CAPACITY_TIERS.find(t => t.capacity > maxFish) ?? null;
  const now = Date.now();
  const readyCount = fishPond.filter(f => f.readyToCollect || f.readyAt <= now).length;
  const pelletStock = feedInventory.fish_pellet ?? 0;
  const goldenPelletStock = feedInventory.golden_fish_feed ?? 0;
  const goldenBuffActive = typeof goldenFishBuffUntil === 'number' && goldenFishBuffUntil > now;
  const premiumBaitStock = feedInventory.premium_bait ?? 0;
  const algaePct = Math.round(Math.min(100, Math.max(0, pondAlgae)));
  const cleanPct = 100 - algaePct;
  const pondDirty = algaePct >= 60;
  const selectedFish = fishPond.find(f => f.id === selectedId) ?? null;
  const selectedCfg = selectedFish ? FISH_CONFIG.find(c => c.id === selectedFish.fishId) ?? null : null;

  const hasActiveDecor = (id: PondDecorId) => pondDecor.activeIds.includes(id);

  const formatTime = (sec: number) => {
    if (sec >= 60) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return s > 0 ? `${m}p ${s}s` : `${m}p`;
    }
    return `${sec}s`;
  };

  const addRippleAt = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    setClickRipples(prev => [...prev.slice(-8), { id, x, y }]);
    window.setTimeout(() => {
      setClickRipples(prev => prev.filter(r => r.id !== id));
    }, 1200);
  };

  const addFloatingReward = (x: number, y: number, text: string) => {
    const id = Date.now() + Math.random();
    setFloatingRewards(prev => [...prev.slice(-6), { id, x, y, text }]);
    window.setTimeout(() => {
      setFloatingRewards(prev => prev.filter(r => r.id !== id));
    }, 1900);
  };

  const handleWaterClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (fishingPhase !== 'idle') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = Math.min(88, Math.max(12, ((e.clientX - rect.left) / rect.width) * 100));
    const relY = Math.min(82, Math.max(22, ((e.clientY - rect.top) / rect.height) * 100));
    soundService.playWater();
    addRippleAt(relX, relY);

    // Attract swimming fish toward tapped point
    setAttractTarget({ x: relX, y: relY });
    if (attractTimerRef.current) window.clearTimeout(attractTimerRef.current);
    attractTimerRef.current = window.setTimeout(() => {
      setAttractTarget(null);
    }, 2600);

    // Small chance to pop a reward bubble (capped at 10/day)
    if (onTapWater) {
      const res = onTapWater();
      if (res.rewarded) {
        soundService.playCoin();
        if (res.coins && res.coins > 0) {
          addFloatingReward(relX, relY - 4, `+${res.coins} 🪙`);
        } else if (res.xp && res.xp > 0) {
          addFloatingReward(relX, relY - 4, `+${res.xp} XP`);
        }
      }
    }
  };

  const spawnSparkles = () => {
    const burst = Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      left: `${20 + (i * 9) % 62}%`,
      top: `${40 + (i % 3) * 14}%`,
    }));
    setSparkles(burst);
    window.setTimeout(() => setSparkles([]), 1400);
  };

  const handleFeedFish = () => {
    if (pelletStock <= 0) {
      soundService.playClick();
      onShowToast('Hết thức ăn cá viên! Mua thêm để rắc cám ngắm cá nhé.', 'error');
      setFeedShopFocus('fish_pellet');
      return;
    }
    const res = onFeedPond();
    if (res.ok) {
      soundService.playWater();
      const centerX = 48 + Math.random() * 14;
      const centerY = 48 + Math.random() * 10;
      const pellets: FoodPellet[] = Array.from({ length: 7 }, (_, i) => ({
        id: Date.now() + i,
        x: centerX + (Math.random() - 0.5) * 14,
        y: centerY + (Math.random() - 0.5) * 9,
      }));
      setFoodPellets(pellets);
      setFeedingTarget({ x: centerX, y: centerY });
      addRippleAt(centerX, centerY);
      window.setTimeout(() => addRippleAt(centerX - 4, centerY + 3), 260);
      window.setTimeout(() => addRippleAt(centerX + 5, centerY - 2), 520);
      window.setTimeout(() => {
        setFoodPellets([]);
        setFeedingTarget(null);
      }, 3600);
      if (res.xpGained && res.xpGained > 0) {
        onShowToast(
          `Đã rắc cám cho đàn cá bơi đớp mồi! (+${res.xpGained} XP · còn ${res.xpRemainingToday ?? 0} lượt nhận XP hôm nay) 🫧`,
          'success'
        );
      } else {
        onShowToast('Đã rắc cám cho đàn cá bơi đớp mồi thư giãn! (đã nhận đủ XP hôm nay) 🫧', 'info');
      }
    } else if (res.reason === 'no_feed') {
      setFeedShopFocus('fish_pellet');
    } else {
      onShowToast(res.reason ?? 'Chưa thể cho cá ăn lúc này.', 'info');
    }
  };

  const handleCleanPond = () => {
    soundService.playWater();
    spawnSparkles();
    if (onCleanPond) {
      const res = onCleanPond();
      if (res.ok && res.cleaned >= 5) {
        const xpTxt = res.xpBonus > 0 ? ` (+${res.xpBonus} XP)` : '';
        onShowToast(`Đã dọn sạch ${res.cleaned}% rêu! Mặt hồ trong xanh trở lại${xpTxt} ✨`, 'success');
      } else {
        onShowToast('Mặt hồ vốn đã rất sạch rồi! ✨', 'info');
      }
    }
  };

  const handleCollectAll = () => {
    let count = 0;
    let totalCoins = 0;
    let totalGems = 0;
    let totalXp = 0;
    fishPond.forEach(f => {
      if (f.readyToCollect || f.readyAt <= now) {
        const res = onCollectFish(f.id, 'sell');
        if (res) {
          count += 1;
          totalCoins += res.coins;
          totalXp += res.xp;
          totalGems += res.gems ?? 0;
        }
      }
    });
    if (count > 0) {
      soundService.playCoin();
      soundService.playHarvest();
      spawnSparkles();
      const gemTxt = totalGems > 0 ? `, +${totalGems} 💎` : '';
      onShowToast(`Thu hoạch ${count} loài: +${totalCoins.toLocaleString()} 🪙, +${totalXp} XP${gemTxt}!`, 'success');
    } else {
      onShowToast('Chưa có cá nào lớn đủ để thu hoạch.', 'info');
    }
  };

  // --- 3-Stage Interactive Fishing Mini-Game Handlers ---
  const openFishing = () => {
    if (!isUnlocked) {
      onShowToast(`Ao cá mở khóa ở Cấp ${POND_UNLOCK_LEVEL}!`, 'info');
      return;
    }
    soundService.playClick();
    setShowBuyDrawer(false);
    setShowDecorDrawer(false);
    setSelectedId(null);
    setFishingPhase('choose_bait');
  };

  const rollShadowKind = (bait: 'normal' | 'premium'): FishingShadowKind => {
    const r = Math.random();
    if (bait === 'premium') {
      if (r < 0.27) return 'treasure';
      if (r < 0.75) return 'rare';
      return 'common';
    }
    if (r < 0.15) return 'treasure';
    if (r < 0.40) return 'rare';
    return 'common';
  };

  const startCasting = (bait: 'normal' | 'premium') => {
    if (bait === 'premium' && premiumBaitStock <= 0) {
      soundService.playClick();
      onShowToast('Hết mồi cao cấp! Mua thêm để tăng tỷ lệ cá hiếm & kho báu nhé.', 'info');
      setFeedShopFocus('premium_bait');
      return;
    }
    const consumeRes = onConsumeBait ? onConsumeBait(bait) : { ok: true };
    if (!consumeRes.ok) {
      setFeedShopFocus('premium_bait');
      return;
    }

    clearFishingTimers();
    soundService.playWater();
    setSelectedBait(bait);
    setCatchResult(null);
    setChestOpened(false);
    const kind = rollShadowKind(bait);
    setShadowKind(kind);
    setShadowProgress(0);
    setBobberNibble(false);
    const bx = 42 + Math.random() * 20;
    const by = 40 + Math.random() * 14;
    setBobberPos({ x: bx, y: by });
    setFishingPhase('casting');

    fishingTimerRef.current = window.setTimeout(() => {
      addRippleAt(bx, by);
      setFishingPhase('luring');

      // Schedule 1-2 playful nibbles before the real bite plunge
      const nibble1 = window.setTimeout(() => {
        setBobberNibble(true);
        addRippleAt(bx, by);
        const end1 = window.setTimeout(() => setBobberNibble(false), 320);
        nibbleTimersRef.current.push(end1);
      }, 950);
      const nibble2 = window.setTimeout(() => {
        setBobberNibble(true);
        addRippleAt(bx, by);
        const end2 = window.setTimeout(() => setBobberNibble(false), 300);
        nibbleTimersRef.current.push(end2);
      }, 1900);
      nibbleTimersRef.current.push(nibble1, nibble2);

      fishingTimerRef.current = window.setTimeout(() => {
        setBobberNibble(false);
        soundService.playWater();
        addRippleAt(bx, by);
        setFishingPhase('bite');
      }, 2750);
    }, 360);
  };

  const handleHookAction = () => {
    if (fishingPhase === 'luring') {
      clearFishingTimers();
      soundService.playClick();
      addRippleAt(bobberPos.x, bobberPos.y);
      onShowToast('Cá chạy mất rồi! (Giật quá sớm — chờ dấu ! đỏ nhé)', 'error');
      setFishingPhase('idle');
      return;
    }
    if (fishingPhase === 'bite') {
      clearFishingTimers();
      soundService.playWater();
      addRippleAt(bobberPos.x, bobberPos.y);
      setFishingPhase('reeling');
    }
  };

  const handleReelPointerDown = () => {
    if (fishingPhase !== 'reeling') return;
    if (!isHoldingReelRef.current) {
      reelTapImpulseRef.current = 42;
    }
    isHoldingReelRef.current = true;
    setIsHoldingReel(true);
  };

  const handleReelPointerUp = () => {
    isHoldingReelRef.current = false;
    setIsHoldingReel(false);
  };

  const closeFishing = () => {
    clearFishingTimers();
    isHoldingReelRef.current = false;
    setIsHoldingReel(false);
    setFishingPhase('idle');
    setCatchResult(null);
    setChestOpened(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden select-none bg-[#1c899e]">
      <div
        ref={stageRef}
        onClick={handleWaterClick}
        className="relative flex-1 min-h-0 w-full overflow-hidden cursor-pointer"
      >
        {/* Soft Digital Cartoon 2.5D Jade-Turquoise Pond Backdrop (theme-aware) */}
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id="pondJadeGrad" cx="50%" cy="48%" r="62%">
              {pondTheme === 'coral' ? (
                <>
                  <stop offset="0%" stopColor="#99fff7" />
                  <stop offset="35%" stopColor="#2dd4bf" />
                  <stop offset="72%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#0369a1" />
                </>
              ) : pondTheme === 'night_aquarium' ? (
                <>
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="40%" stopColor="#3730a3" />
                  <stop offset="75%" stopColor="#1e1b4b" />
                  <stop offset="100%" stopColor="#0f172a" />
                </>
              ) : pondTheme === 'sunken_castle' ? (
                <>
                  <stop offset="0%" stopColor="#0ea5e9" />
                  <stop offset="38%" stopColor="#0369a1" />
                  <stop offset="75%" stopColor="#0c4a6e" />
                  <stop offset="100%" stopColor="#082f49" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor={isNight ? '#2c7e8c' : '#6be6dd'} />
                  <stop offset="35%" stopColor={isNight ? '#1b5f70' : '#26b8c4'} />
                  <stop offset="72%" stopColor={isNight ? '#114454' : '#14869e'} />
                  <stop offset="100%" stopColor={isNight ? '#0a2d3a' : '#0f5f75'} />
                </>
              )}
            </radialGradient>
            <linearGradient id="pondBankGrass" x1="0" y1="0" x2="0" y2="1">
              {pondTheme === 'coral' ? (
                <>
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="55%" stopColor="#f5cb75" />
                  <stop offset="100%" stopColor="#d9a554" />
                </>
              ) : pondTheme === 'night_aquarium' ? (
                <>
                  <stop offset="0%" stopColor="#312e81" />
                  <stop offset="60%" stopColor="#1e1b4b" />
                  <stop offset="100%" stopColor="#0f172a" />
                </>
              ) : pondTheme === 'sunken_castle' ? (
                <>
                  <stop offset="0%" stopColor="#1e3a5f" />
                  <stop offset="55%" stopColor="#172554" />
                  <stop offset="100%" stopColor="#0f172a" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor={isNight ? '#446b3b' : '#8ed965'} />
                  <stop offset="55%" stopColor={isNight ? '#33522c' : '#69b84a'} />
                  <stop offset="100%" stopColor={isNight ? '#253d20' : '#4f9538'} />
                </>
              )}
            </linearGradient>
            <linearGradient id="mossRockGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cbd6d0" />
              <stop offset="100%" stopColor="#7b8f88" />
            </linearGradient>
            <linearGradient id="bambooPlank" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ddb074" />
              <stop offset="100%" stopColor="#a87641" />
            </linearGradient>
            <radialGradient id="lotusPadGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#6fe07c" />
              <stop offset="100%" stopColor="#2e9444" />
            </radialGradient>
            <radialGradient id="lanternGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity={isNight || pondTheme === 'night_aquarium' ? '0.85' : '0.45'} />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft lush meadow / themed bank */}
          <rect width="1200" height="720" fill="url(#pondBankGrass)" />
          <ellipse cx="600" cy="370" rx="548" ry="302" fill={pondTheme === 'coral' ? '#d9a458' : '#779084'} opacity="0.65" />
          <ellipse cx="600" cy="370" rx="526" ry="282" fill={pondTheme === 'coral' ? '#fef3c7' : pondTheme === 'sunken_castle' ? '#334155' : pondTheme === 'night_aquarium' ? '#4338ca' : '#e6cfa0'} stroke={pondTheme === 'night_aquarium' ? '#818cf8' : '#b99c6d'} strokeWidth="2.5" />
          <ellipse cx="600" cy="370" rx="504" ry="260" fill="url(#pondJadeGrad)" stroke={pondTheme === 'night_aquarium' ? '#a5b4fc' : '#1b7485'} strokeWidth="2.5" />

          {/* Theme-specific subtle scenery inside water */}
          {pondTheme === 'coral' && (
            <g opacity="0.88">
              <text x="260" y="545" fontSize="42">🪸</text>
              <text x="900" y="535" fontSize="44">🪸</text>
              <text x="390" y="585" fontSize="28">⭐</text>
              <text x="795" y="215" fontSize="26">⭐</text>
              <text x="580" y="590" fontSize="30">🐚</text>
            </g>
          )}
          {pondTheme === 'night_aquarium' && (
            <g>
              {[
                { x: 310, y: 245 },
                { x: 865, y: 260 },
                { x: 430, y: 550 },
                { x: 760, y: 530 },
              ].map((l, i) => (
                <g key={i} className="animate-water-bob" style={{ animationDelay: `${-i * 0.7}s` }}>
                  <circle cx={l.x} cy={l.y} r="32" fill="url(#lanternGlowGrad)" />
                  <circle cx={l.x} cy={l.y} r="6" fill="#fef08a" opacity="0.92" />
                </g>
              ))}
              {[
                { x: 240, y: 310 },
                { x: 520, y: 205 },
                { x: 930, y: 420 },
                { x: 640, y: 565 },
              ].map((f, i) => (
                <circle key={i} cx={f.x} cy={f.y} r="3" fill="#fde047" opacity="0.8" className="animate-pulse" />
              ))}
            </g>
          )}
          {pondTheme === 'sunken_castle' && (
            <g opacity="0.32">
              {/* Sunken castle silhouette */}
              <path d="M510 530 V390 H545 V345 H565 V390 H635 V345 H655 V390 H690 V530 Z" fill="#0f172a" />
              <polygon points="540,345 555,300 570,345" fill="#0f172a" />
              <polygon points="630,345 645,300 660,345" fill="#0f172a" />
              <rect x="580" y="455" width="40" height="75" rx="20" fill="#0284c7" opacity="0.45" />
            </g>
          )}

          {/* Algae tint overlay rising smoothly when pond becomes dirty */}
          {algaePct >= 30 && (
            <g opacity={Math.min(0.55, (algaePct - 25) / 110)}>
              <ellipse cx="600" cy="370" rx="500" ry="256" fill="#4f8f34" />
              <ellipse cx="380" cy="320" rx="140" ry="48" fill="#6ab544" />
              <ellipse cx="780" cy="410" rx="160" ry="54" fill="#61a83c" />
              <ellipse cx="580" cy="510" rx="120" ry="38" fill="#70b949" />
            </g>
          )}

          {/* Soft sunlit water caustics */}
          <g className="animate-zone-caustic">
            <ellipse cx="420" cy="285" rx="185" ry="56" fill="#d9fffc" opacity={isNight || pondTheme === 'night_aquarium' ? '0.09' : '0.22'} />
            <ellipse cx="760" cy="435" rx="200" ry="62" fill="#aef7f0" opacity={isNight || pondTheme === 'night_aquarium' ? '0.08' : '0.18'} />
          </g>

          {/* Gentle rising water bubbles (extra for sunken_castle) */}
          {[
            { cx: 340, cy: 360, r: 5 },
            { cx: 790, cy: 380, r: 5.5 },
            { cx: 560, cy: 295, r: 4.5 },
            { cx: 610, cy: 520, r: 4 },
            ...(pondTheme === 'sunken_castle'
              ? [
                  { cx: 485, cy: 460, r: 6 },
                  { cx: 710, cy: 470, r: 5 },
                  { cx: 595, cy: 375, r: 4.5 },
                  { cx: 410, cy: 320, r: 4 },
                ]
              : []),
          ].map((b, i) => (
            <circle
              key={i}
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              fill="rgba(255,255,255,0.42)"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="1.2"
              className="animate-water-bob"
              style={{ animationDelay: `${-(i * 0.45)}s` }}
            />
          ))}

          {/* Wooden Pier / Bamboo Dock on Left Bank */}
          <g transform="translate(26, 294)">
            <rect x="0" y="20" width="152" height="90" rx="10" fill="rgba(12,72,82,0.28)" />
            {[0, 26, 52, 78, 104, 130].map(bx => (
              <rect key={bx} x={bx} y="0" width="22" height="84" rx="5" fill="url(#bambooPlank)" stroke="#8b6032" strokeWidth="1.6" />
            ))}
            <rect x="122" y="-12" width="18" height="26" rx="5" fill="#9e6d39" stroke="#6f4924" strokeWidth="1.6" />
            <rect x="122" y="68" width="18" height="26" rx="5" fill="#9e6d39" stroke="#6f4924" strokeWidth="1.6" />
          </g>

          {/* Rounded Mossy Boulders */}
          {[
            { x: 185, y: 148, rx: 48, ry: 26 },
            { x: 1012, y: 152, rx: 52, ry: 28 },
            { x: 1022, y: 576, rx: 48, ry: 24 },
            { x: 196, y: 584, rx: 44, ry: 22 },
          ].map((r, i) => (
            <g key={i}>
              <ellipse cx={r.x + 2} cy={r.y + 8} rx={r.rx} ry={r.ry * 0.6} fill="rgba(28,55,32,0.22)" />
              <ellipse cx={r.x} cy={r.y} rx={r.rx} ry={r.ry} fill="url(#mossRockGrad)" stroke="#63756e" strokeWidth="1.8" />
              <ellipse cx={r.x - r.rx * 0.25} cy={r.y - r.ry * 0.42} rx={r.rx * 0.42} ry={r.ry * 0.3} fill="#76c456" opacity="0.72" />
            </g>
          ))}

          {/* Swaying Tall Reeds */}
          {[
            { x: 132, y: 205 },
            { x: 1086, y: 515 },
            { x: 242, y: 618 },
          ].map((t, i) => (
            <g key={i} transform={`translate(${t.x}, ${t.y})`}>
              <path d="M-8 0 Q-16 -46 -22 -74 M2 2 Q4 -54 12 -82 M12 4 Q24 -42 32 -66" stroke="#398a3c" strokeWidth="4.2" strokeLinecap="round" fill="none" />
              <ellipse cx="-22" cy="-70" rx="5" ry="12" fill="#8f5b34" />
              <ellipse cx="12" cy="-78" rx="4.8" ry="11" fill="#8f5b34" />
            </g>
          ))}

          {/* Base Lotus Pad */}
          <g transform="translate(262, 238)">
            <path d="M0 0 L38 -18 A48 28 0 1 0 46 14 Z" fill="url(#lotusPadGrad)" stroke="#2b7a3c" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-28 -6 L0 0 M-18 14 L0 0" stroke="#9bf2a4" strokeWidth="1.5" opacity="0.55" />
          </g>

          {/* === OPTIONAL POND DECOR 1: WATERFALL & ROCKERY === */}
          {hasActiveDecor('waterfall_rockery') && (
            <g transform="translate(530, 58)">
              <ellipse cx="70" cy="76" rx="126" ry="44" fill="#6b8078" stroke="#475550" strokeWidth="2.5" />
              <ellipse cx="70" cy="52" rx="92" ry="48" fill="#8ea198" stroke="#4f605a" strokeWidth="2.5" />
              <ellipse cx="32" cy="40" rx="44" ry="28" fill="#7ec262" opacity="0.82" />
              <ellipse cx="110" cy="44" rx="40" ry="24" fill="#72b858" opacity="0.78" />
              <ellipse cx="70" cy="24" rx="54" ry="30" fill="#a2b5ad" stroke="#53665f" strokeWidth="2" />
              {/* Cascading white-cyan waterfall stream */}
              <path d="M46 38 Q50 86 42 132 H98 Q90 86 94 38 Z" fill="#67e8f9" opacity="0.88" />
              <path d="M56 38 V130 M70 36 V132 M84 38 V130" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" className="animate-waterfall-flow" />
              {/* Splash foam at base */}
              <ellipse cx="70" cy="132" rx="48" ry="14" fill="#ecfeff" opacity="0.88" className="animate-water-ripple" />
              <ellipse cx="70" cy="132" rx="34" ry="9" fill="#ffffff" opacity="0.75" />
            </g>
          )}

          {/* === OPTIONAL POND DECOR 2: BLOOMING LOTUS CLUSTER === */}
          {hasActiveDecor('lotus_cluster') && (
            <g transform="translate(880, 250)">
              <path d="M0 0 L-36 16 A52 30 0 1 0 -46 -12 Z" fill="url(#lotusPadGrad)" stroke="#2b7a3c" strokeWidth="1.8" />
              <path d="M-76 28 L-48 16 A40 24 0 1 0 -44 40 Z" fill="url(#lotusPadGrad)" stroke="#2b7a3c" strokeWidth="1.6" />
              <path d="M22 44 L44 34 A36 22 0 1 0 46 56 Z" fill="url(#lotusPadGrad)" stroke="#2b7a3c" strokeWidth="1.6" />
              {[
                { x: 10, y: -4, s: 1.15 },
                { x: -72, y: 24, s: 0.9 },
                { x: 24, y: 40, s: 0.85 },
              ].map((b, i) => (
                <g key={i} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
                  <path d="M-16 0 C-30 -24 -12 -36 0 -14 C12 -36 30 -24 16 0 Z" fill="#f789b6" stroke="#c95d8c" strokeWidth="1.4" />
                  <path d="M-10 0 C-18 -34 -2 -44 0 -18 C2 -44 18 -34 10 0 Z" fill="#ffc2db" stroke="#c95d8c" strokeWidth="1.2" />
                  <ellipse cx="0" cy="-6" rx="8" ry="4.5" fill="#ffe266" />
                </g>
              ))}
            </g>
          )}

          {/* === OPTIONAL POND DECOR 3: WOODEN LANTERN BRIDGE === */}
          {hasActiveDecor('lantern_bridge') && (
            <g transform="translate(885, 360)">
              {/* Shadow on water */}
              <path d="M-10 85 Q95 25 220 85 L220 120 Q95 60 -10 120 Z" fill="rgba(8,52,64,0.3)" />
              {/* Arched wooden deck */}
              <path d="M-6 66 Q95 2 216 66 L216 94 Q95 30 -6 94 Z" fill="#c98e54" stroke="#6b4220" strokeWidth="3" strokeLinejoin="round" />
              {/* Curved railing & posts */}
              <path d="M-4 40 Q95 -24 214 40" stroke="#9e5a2b" strokeWidth="6" fill="none" strokeLinecap="round" />
              {[20, 68, 122, 174].map(px => (
                <line key={px} x1={px} y1={px < 100 ? 32 - px * 0.14 : 18 + (px - 100) * 0.16} x2={px} y2={px < 100 ? 64 - px * 0.12 : 48 + (px - 100) * 0.16} stroke="#783f1a" strokeWidth="5" strokeLinecap="round" />
              ))}
              {/* Hanging red-gold lanterns */}
              {[34, 158].map((lx, i) => (
                <g key={i} transform={`translate(${lx}, ${i === 0 ? 48 : 48})`}>
                  <circle cx="0" cy="0" r="24" fill="url(#lanternGlowGrad)" />
                  <ellipse cx="0" cy="0" rx="8" ry="10.5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />
                  <rect x="-5" y="-12" width="10" height="3" rx="1" fill="#fde047" />
                  <rect x="-4" y="9" width="8" height="3" rx="1" fill="#fde047" />
                </g>
              ))}
            </g>
          )}

          {/* === OPTIONAL POND DECOR 4: FLOATING PAPER LANTERNS === */}
          {hasActiveDecor('floating_lanterns') && (
            <g>
              {[
                { x: 350, y: 270, d: '0s' },
                { x: 495, y: 235, d: '-2s' },
                { x: 705, y: 255, d: '-3.5s' },
                { x: 315, y: 505, d: '-1.2s' },
                { x: 745, y: 515, d: '-4.2s' },
              ].map((l, i) => (
                <g key={i} className="animate-lantern-drift" style={{ animationDelay: l.d }}>
                  <g transform={`translate(${l.x}, ${l.y})`}>
                    <circle cx="0" cy="-6" r={isNight ? 36 : 24} fill="url(#lanternGlowGrad)" />
                    <ellipse cx="0" cy="4" rx="16" ry="6" fill="#fbcfe8" stroke="#be185d" strokeWidth="1.2" opacity="0.88" />
                    <rect x="-7" y="-11" width="14" height="14" rx="3" fill="#fef08a" stroke="#d97706" strokeWidth="1.4" />
                    <ellipse cx="0" cy="-4" rx="3.2" ry="4.5" fill="#f97316" />
                  </g>
                </g>
              ))}
            </g>
          )}

          {/* Subtle Pond Ripples */}
          <ellipse cx="480" cy="360" rx="52" ry="22" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" className="animate-water-ripple" />
          <ellipse cx="740" cy="400" rx="56" ry="24" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="1.8" className="animate-water-ripple" style={{ animationDelay: '-1.5s' }} />
        </svg>

        {/* Interactive Click/Tap Ripples */}
        {clickRipples.map(r => (
          <div
            key={r.id}
            className="animate-pond-click-ripple pointer-events-none absolute w-24 h-12 rounded-full border-2 border-white/90 z-15"
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
          />
        ))}

        {/* Floating Water Tap Reward Bubbles */}
        {floatingRewards.map(r => (
          <div
            key={r.id}
            className="animate-pond-float-reward pointer-events-none absolute -translate-x-1/2 px-2.5 py-1 rounded-full bg-amber-300/95 border-2 border-amber-800 text-amber-950 font-black text-xs shadow-lg z-40 whitespace-nowrap"
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
          >
            {r.text}
          </div>
        ))}

        {/* Scattered Floating Fish Food Pellets */}
        {foodPellets.map(p => (
          <div
            key={p.id}
            className="animate-pellet-bob pointer-events-none absolute w-3 h-3 rounded-full bg-amber-500 border border-amber-900 shadow-sm z-25"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          />
        ))}

        {/* Locked Overlay */}
        {!isUnlocked && (
          <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none p-4">
            <div className="bg-[#fffaf0]/95 border-2 border-[#b98b55] rounded-3xl p-6 text-center shadow-2xl max-w-sm">
              <div className="mx-auto w-14 h-14 bg-[#fff3d1] border-2 border-[#e0a743] rounded-2xl flex items-center justify-center mb-3">
                <Lock className="text-[#a87018]" size={28} />
              </div>
              <h3 className="text-xl font-extrabold text-[#115a6e] mb-1">Ao cá mở khóa ở Cấp {POND_UNLOCK_LEVEL}!</h3>
              <p className="text-sm font-semibold text-[#556f75]">
                Bạn đang ở <span className="text-[#b87b1b] font-extrabold">Cấp {playerLevel}</span>. Hãy chăm cây và thu hoạch thêm nhé!
              </p>
            </div>
          </div>
        )}

        {isUnlocked && fishPond.length === 0 && fishingPhase === 'idle' && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            <div className="bg-[#0e4e5e]/75 backdrop-blur-sm text-cyan-50 font-extrabold text-sm px-5 py-3 rounded-2xl border border-cyan-200/50 shadow-lg">
              Hồ ngọc còn trống — bấm “Thả thêm cá” hoặc “Câu cá” bên dưới nhé!
            </div>
          </div>
        )}

        {/* Swimming Distinct Fish Species — ONLY the fish visual flips; badges & crown stay strictly upright! */}
        {isUnlocked &&
          fishPond.map((fish, idx) => {
            const cfg = FISH_CONFIG.find(c => c.id === fish.fishId);
            if (!cfg) return null;
            const variant = getFishVariant(fish.variantId);
            const path = SWIM_PATHS[idx % SWIM_PATHS.length];
            const ready = fish.readyToCollect || fish.readyAt <= now;
            const isSelected = selectedId === fish.id;

            const activeTarget = feedingTarget ?? attractTarget;
            const isGathering = Boolean(activeTarget);
            const targetLeft = isGathering
              ? activeTarget!.x + Math.cos(idx * 1.4) * (5 + (idx % 3) * 3)
              : path.left;
            const targetTop = isGathering
              ? activeTarget!.y + Math.sin(idx * 1.4) * (4 + (idx % 2) * 3)
              : path.top;
            const flipTowardTarget = isGathering && targetLeft < path.left;

            return (
              <div
                key={fish.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-[1400ms] ease-in-out"
                style={{ left: `${targetLeft}%`, top: `${targetTop}%` }}
              >
                <button
                  type="button"
                  onClick={ev => {
                    ev.stopPropagation();
                    soundService.playWater();
                    setSelectedId(isSelected ? null : fish.id);
                  }}
                  className={`${isGathering ? '' : path.moveAnim} group relative cursor-pointer focus:outline-none`}
                  style={{ animationDelay: path.delay }}
                  aria-label={fish.name}
                >
                  {isSelected && (
                    <div className="absolute inset-0 -m-3 rounded-full border-3 border-[#ffe675] bg-[#fff4a8]/22 shadow-[0_0_20px_rgba(255,232,120,0.85)]" />
                  )}

                  {/* Subtle rarity aura for uncommon/rare/mythic bred fish */}
                  {variant?.auraColor && (
                    <div
                      className="pointer-events-none absolute inset-0 -m-2 rounded-full opacity-60 blur-sm"
                      style={{ background: `radial-gradient(circle, ${variant.auraColor} 0%, transparent 70%)` }}
                    />
                  )}

                  {/* Flip wrapper strictly surrounds ONLY the fish artwork */}
                  <div
                    className={isGathering ? '' : path.flipAnim}
                    style={{
                      animationDelay: path.delay,
                      transform: isGathering && flipTowardTarget ? 'scaleX(-1)' : undefined,
                      filter: variant && variant.cssFilter !== 'none' ? variant.cssFilter : undefined,
                    }}
                  >
                    <FishVisual
                      fishId={fish.fishId}
                      imageUrl={cfg.imageUrl}
                      bodyColor={cfg.bodyColor}
                      finColor={cfg.finColor}
                      className="w-24 h-16 sm:w-32 sm:h-22 overflow-visible drop-shadow-[0_6px_10px_rgba(8,66,82,0.34)] transition-transform group-hover:scale-110"
                    />
                  </div>

                  {/* Upright crown badge for Rare/Mythic fish */}
                  {variant?.crown && (
                    <span className="pointer-events-none absolute -top-2.5 right-1 text-sm drop-shadow">
                      👑
                    </span>
                  )}

                  {/* Upright bubbles when eating */}
                  {feedingTarget && (
                    <span className="pointer-events-none absolute -top-2 right-0 text-sm animate-bounce">
                      🫧
                    </span>
                  )}

                  {/* Upright status badges outside flip wrapper */}
                  {!feedingTarget && ready ? (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#3fa34d] shadow-md flex items-center justify-center animate-bounce">
                      <span className="text-sm leading-none">{cfg.gemReward ? '💎' : '🪙'}</span>
                    </div>
                  ) : !feedingTarget && pondDirty ? (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-lime-700/95 border border-lime-200 text-[9px] font-black text-lime-50 whitespace-nowrap shadow">
                      🌿 Rêu
                    </div>
                  ) : null}
                </button>
              </div>
            );
          })}

        {/* Floating Treasure Bubbles ("Nhả Báu Vật") */}
        {isUnlocked &&
          fishingPhase === 'idle' &&
          pondTreasureBubbles.map(b => {
            const icon =
              b.rewardKind === 'gem' ? '💎' : b.rewardKind === 'shard' ? '✨' : b.rewardKind === 'xp' ? '⭐' : '🪙';
            return (
              <button
                key={b.id}
                type="button"
                onClick={ev => {
                  ev.stopPropagation();
                  if (!onCollectTreasureBubble) return;
                  const res = onCollectTreasureBubble(b.id);
                  if (res.ok) {
                    soundService.playCoin();
                    spawnSparkles();
                    addRippleAt(b.x, b.y);
                    const id = Date.now() + Math.random();
                    setFloatingRewards(prev => [...prev, { id, x: b.x, y: b.y, text: res.label ?? '+Báu vật!' }]);
                    window.setTimeout(() => setFloatingRewards(prev => prev.filter(r => r.id !== id)), 1350);
                    onShowToast(`Nhặt báu vật từ ${b.fishName}: ${res.label}!`, 'success');
                  }
                }}
                title="Chạm để nhặt bong bóng báu vật!"
                className="animate-water-bob absolute -translate-x-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-gradient-to-br from-white/90 via-cyan-100/80 to-amber-200/85 border-2 border-white shadow-[0_0_18px_rgba(253,224,71,0.85)] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{ left: `${b.x}%`, top: `${b.y}%` }}
              >
                <span className="text-xl leading-none drop-shadow">{icon}</span>
              </button>
            );
          })}

        {/* Pond Intruder Event ("Đuổi Kẻ Phá Ao": Mèo Hoang / Cua Đá) */}
        {isUnlocked && fishingPhase === 'idle' && pondIntruder && (
          <button
            type="button"
            onClick={ev => {
              ev.stopPropagation();
              if (!onHitIntruder) return;
              setIntruderShake(true);
              window.setTimeout(() => setIntruderShake(false), 260);
              const res = onHitIntruder();
              if (res.defeated) {
                soundService.playHarvest();
                spawnSparkles();
                onShowToast(
                  `🎉 Đã đuổi ${res.name}! Nhận +${res.coins} 🪙 & +${res.xp} XP!`,
                  'success'
                );
              } else {
                soundService.playClick();
                onShowToast(`Chạm thêm ${res.hpLeft} lần nữa để đuổi ${res.name}!`, 'info');
              }
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-35 flex flex-col items-center cursor-pointer focus:outline-none ${
              intruderShake ? 'scale-90 rotate-6' : 'hover:scale-105'
            } transition-transform`}
            style={{ left: `${pondIntruder.x}%`, top: `${pondIntruder.y}%` }}
          >
            <div className="px-2 py-0.5 mb-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black border border-white shadow animate-pulse whitespace-nowrap">
              ⚠️ Chạm đuổi ({pondIntruder.hp}/{pondIntruder.maxHp})
            </div>
            <div className="w-14 h-14 rounded-full bg-[#fffaf0]/90 border-2 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.65)] flex items-center justify-center text-4xl">
              {pondIntruder.icon}
            </div>
          </button>
        )}

        {/* Active Fish Egg Incubation Banner */}
        {isUnlocked && fishBreedJobs.length > 0 && fishingPhase === 'idle' && (
          <div className="absolute top-16 left-3 z-35 flex flex-col gap-1.5 max-w-[230px]">
            {fishBreedJobs.map(job => {
              const remainSec = Math.max(0, Math.ceil((job.finishAt - now) / 1000));
              const readyToHatch = remainSec === 0;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={ev => {
                    ev.stopPropagation();
                    if (!readyToHatch || !onClaimFishBreedJob) return;
                    const res = onClaimFishBreedJob(job.id);
                    if (res.ok && res.fish) {
                      soundService.playLevelUp();
                      spawnSparkles();
                      onShowToast(
                        `🎉 Trứng nở ra "${res.fish.name}"${res.isNewVariant ? ' (MỚI trong Sổ Tay!)' : ''}!`,
                        'success'
                      );
                    } else if (!res.ok) {
                      onShowToast(res.reason ?? 'Chưa thể nhận cá nở.', 'error');
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl border-2 shadow-lg text-left transition ${
                    readyToHatch
                      ? 'bg-gradient-to-r from-amber-300 to-yellow-400 border-amber-800 text-amber-950 animate-pulse cursor-pointer'
                      : 'bg-[#fffaf0]/92 border-cyan-400 text-[#125366] cursor-default'
                  }`}
                >
                  <span className="text-xl leading-none">{readyToHatch ? '🐣' : '🥚'}</span>
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-black truncate">
                      {readyToHatch ? 'Nhận cá mới!' : 'Đang ấp Trứng Cá'}
                    </div>
                    <div className="text-[10px] font-bold tabular-nums opacity-85">
                      {readyToHatch ? job.resultVariantName : formatTime(remainSec)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Floating Fishing Bobber + Approaching Silhouette Shadow */}
        {(fishingPhase === 'casting' || fishingPhase === 'luring' || fishingPhase === 'bite' || fishingPhase === 'reeling') && (
          <div className="pointer-events-none absolute inset-0 z-30">
            {/* Fishing line from left dock to bobber */}
            <svg className="absolute inset-0 w-full h-full">
              <line
                x1="12%"
                y1="42%"
                x2={`${bobberPos.x}%`}
                y2={`${bobberPos.y}%`}
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
            </svg>

            {/* Stage 1 & 2 Silhouette Shadow under water near bobber */}
            {(fishingPhase === 'luring' || fishingPhase === 'bite') && (() => {
              const approachX = bobberPos.x + (1 - shadowProgress) * 18;
              const approachY = bobberPos.y + 4 + (1 - shadowProgress) * 6;
              const isTreasure = shadowKind === 'treasure';
              const isRare = shadowKind === 'rare';
              return (
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform"
                  style={{ left: `${approachX}%`, top: `${approachY}%` }}
                >
                  {isTreasure ? (
                    <div className="relative flex items-center justify-center">
                      <div className="w-12 h-9 rounded-xl bg-amber-950/60 border-2 border-amber-300/80 shadow-[0_0_20px_rgba(251,191,36,0.9)] animate-pulse" />
                      <span className="absolute text-sm -top-2 -right-2 animate-bounce">✨</span>
                      <span className="absolute text-xs -bottom-1 -left-2 animate-pulse">✨</span>
                    </div>
                  ) : (
                    <svg
                      viewBox="0 0 80 38"
                      className={`${isRare ? 'w-24 h-12 drop-shadow-[0_0_10px_rgba(125,211,252,0.75)]' : 'w-14 h-7'} opacity-65`}
                      style={{ transform: 'scaleX(-1)' }}
                    >
                      <ellipse cx="44" cy="19" rx={isRare ? 26 : 22} ry={isRare ? 12 : 9} fill="#062834" />
                      <polygon points="22,19 4,7 4,31" fill="#062834" />
                    </svg>
                  )}
                </div>
              );
            })()}

            {/* Bobber */}
            <div
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                fishingPhase === 'bite' || fishingPhase === 'reeling'
                  ? 'animate-bobber-bite'
                  : 'animate-bobber-idle'
              }`}
              style={{
                left: `${bobberPos.x}%`,
                top: `${bobberPos.y + (bobberNibble ? 2.5 : fishingPhase === 'bite' ? 3.5 : 0)}%`,
              }}
            >
              <div className="relative flex flex-col items-center">
                {fishingPhase === 'bite' && (
                  <div className="mb-1 flex items-center justify-center w-11 h-11 rounded-full bg-rose-600 text-white border-4 border-white text-2xl font-black shadow-[0_0_22px_rgba(225,29,72,0.95)] animate-bounce">
                    !
                  </div>
                )}
                {fishingPhase === 'reeling' && (
                  <div className="mb-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 border-2 border-amber-900 text-[11px] font-black whitespace-nowrap shadow-lg">
                    🎣 Đang kéo dây!
                  </div>
                )}
                <div className="w-7 h-7 rounded-full border-2 border-[#4a2b14] overflow-hidden shadow-lg bg-white">
                  <div className="h-1/2 bg-rose-500" />
                  <div className="h-1/2 bg-white" />
                </div>
                <div className="w-1.5 h-3 bg-rose-600 -mt-0.5 rounded-b-full" />
              </div>
            </div>
          </div>
        )}

        {sparkles.map(s => (
          <div
            key={s.id}
            className="animate-zone-heart absolute text-3xl pointer-events-none z-40"
            style={{ left: s.left, top: s.top }}
          >
            ✨
          </div>
        ))}

        {/* Top Bar with Capacity Upgrade button */}
        <div className="absolute top-3 left-3 right-3 z-40 flex items-center justify-between gap-2 pointer-events-none flex-wrap">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="pointer-events-auto bg-gradient-to-b from-[#fff3ce] to-[#f4ca76] hover:brightness-105 text-[#643814] font-extrabold text-xs sm:text-sm px-3 py-1.5 rounded-2xl border-2 border-[#9f6b2c] shadow-[0_3px_0_#8a561e] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <ArrowLeft size={15} strokeWidth={2.6} /> <span className="hidden sm:inline">Về trại</span>
          </button>

          <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap justify-end">
            <div className="bg-[#0e4e5e]/88 text-cyan-50 pl-3 pr-1.5 py-1 rounded-2xl border border-cyan-200/60 text-xs font-extrabold flex items-center gap-1.5">
              <span>🐟 Ao Cá ({fishPond.length}/{maxFish})</span>
              {nextCapTier && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowUpgradeModal(true);
                  }}
                  title={`Nâng cấp sức chứa lên ${nextCapTier.capacity} con`}
                  className="bg-amber-400 hover:bg-amber-300 text-amber-950 rounded-xl px-1.5 py-0.5 text-[10px] font-black flex items-center gap-0.5 transition"
                >
                  <ArrowUpCircle size={11} /> +{nextCapTier.capacity - maxFish}
                </button>
              )}
            </div>
            <div
              className={`px-2.5 py-1 rounded-2xl border text-xs font-extrabold flex items-center gap-1 tabular-nums ${
                pondDirty
                  ? 'bg-lime-900/90 text-lime-100 border-lime-300 animate-pulse'
                  : 'bg-[#0e4e5e]/82 text-emerald-100 border-emerald-200/60'
              }`}
              title="Độ sạch mặt hồ (dưới 40% cá sẽ ngừng lớn)"
            >
              🌿 {cleanPct}%
            </div>
            <div className="bg-[#fff7df] text-[#643814] px-2.5 py-1 rounded-2xl border-2 border-[#b98643] font-extrabold text-xs flex items-center gap-1 tabular-nums">
              <Coins size={13} className="text-amber-500" />
              {playerCoins.toLocaleString()}
            </div>
            <div className="hidden sm:flex bg-[#eef8ff] text-[#115a87] px-2.5 py-1 rounded-2xl border-2 border-[#6ab6e3] font-extrabold text-xs items-center gap-1 tabular-nums">
              <Gem size={12} className="text-sky-500" />
              {playerGems}
            </div>
          </div>
        </div>

        {/* Selected Fish Corner Card */}
        {selectedFish && selectedCfg && fishingPhase === 'idle' && (() => {
          const remainSec = Math.max(0, Math.ceil((selectedFish.readyAt - now) / 1000));
          const ready = selectedFish.readyToCollect || remainSec === 0;
          const pct = Math.min(100, Math.max(0, ((now - selectedFish.releasedAt) / (selectedCfg.growTime * 1000)) * 100));
          const badge = RARITY_BADGES[selectedCfg.rarity ?? 'common'];
          const isPaused = !ready && pondDirty;

          return (
            <div className="absolute top-16 right-3 sm:right-4 z-40 w-68 bg-[#fffaf0]/96 backdrop-blur border-2 border-[#82b6bf] rounded-3xl p-3.5 shadow-[0_12px_28px_rgba(8,52,64,0.3)] animate-fade-in">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-12 h-10 rounded-xl border border-[#8fd1db] bg-cyan-50 flex items-center justify-center shrink-0 overflow-hidden"
                    style={{ filter: getFishVariant(selectedFish.variantId)?.cssFilter !== 'none' ? getFishVariant(selectedFish.variantId)?.cssFilter : undefined }}
                  >
                    <FishVisual
                      fishId={selectedFish.fishId}
                      imageUrl={selectedCfg.imageUrl}
                      bodyColor={selectedCfg.bodyColor}
                      finColor={selectedCfg.finColor}
                      className="w-12 h-9"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-[#125366] text-sm truncate">{selectedFish.name}</h4>
                    <div className="flex items-center gap-1 flex-wrap mt-0.5">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badge.className}`}>
                        {badge.label}
                      </span>
                      {selectedFish.variantRarity && (
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${getFishVariantRarityMeta(selectedFish.variantRarity).badgeClass}`}>
                          {getFishVariantRarityMeta(selectedFish.variantRarity).label}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-[#1a687c] hover:text-[#125366] p-1 rounded-full bg-cyan-50"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-2.5 text-xs font-bold text-[#3f5e66]">
                Giá bán: {selectedCfg.sellPrice.toLocaleString()} 🪙 · +{selectedCfg.xpReward} XP
                {selectedCfg.gemReward ? (
                  <span className="ml-1 text-[#0f7690]">
                    · {selectedCfg.gemDropChance ? `${Math.round(selectedCfg.gemDropChance * 100)}% +${selectedCfg.gemReward} 💎` : `+${selectedCfg.gemReward} 💎`}
                  </span>
                ) : null}
                {(typeof selectedFish.weightKg === 'number' || fishingStats.fishWeightRecords?.[selectedFish.fishId]) && (
                  <div className="mt-1 flex items-center gap-1.5 flex-wrap text-[10.5px]">
                    {typeof selectedFish.weightKg === 'number' && (
                      <span className="px-1.5 py-0.5 rounded-full bg-cyan-100 text-[#0f586b] border border-cyan-300 font-black">
                        ⚖️ {selectedFish.weightKg.toFixed(1)} kg
                      </span>
                    )}
                    {typeof fishingStats.fishWeightRecords?.[selectedFish.fishId] === 'number' && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-black">
                        🏆 Kỷ lục: {fishingStats.fishWeightRecords[selectedFish.fishId].toFixed(1)} kg
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#125366] mb-1">
                  <span className="flex items-center gap-1">
                    {ready ? 'Trưởng thành!' : pondDirty ? <span className="text-lime-700">⏸ Cần dọn rêu</span> : <><Clock size={12} /> Đang lớn (giờ thực)</>}
                  </span>
                  <span className="tabular-nums">{ready ? '100%' : formatTime(remainSec)}</span>
                </div>
                <div className="h-2.5 bg-[#e3f5f8] rounded-full overflow-hidden border border-[#92ced8]">
                  <div
                    className={`progress-striped h-full transition-all duration-500 ${ready ? 'bg-[#4ab358]' : isPaused ? 'bg-amber-400' : 'bg-[#28b1c4]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 space-y-1.5">
                {ready ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        const res = onCollectFish(selectedFish.id, 'sell');
                        if (res) {
                          soundService.playCoin();
                          soundService.playHarvest();
                          spawnSparkles();
                          const gemTxt = res.gems && res.gems > 0 ? `, +${res.gems} 💎` : '';
                          onShowToast(`Bán ${res.fishName}: +${res.coins.toLocaleString()} 🪙, +${res.xp} XP${gemTxt}!`, 'success');
                          setSelectedId(null);
                        }
                      }}
                      className="bg-gradient-to-b from-[#63c158] to-[#439c3a] text-white font-extrabold text-[11px] py-2 px-1.5 rounded-xl border border-[#2f7527] shadow-[0_2px_0_#266020] active:translate-y-0.5 flex items-center justify-center gap-1"
                    >
                      <Coins size={12} /> Bán ngay
                    </button>
                    <button
                      onClick={() => {
                        const res = onCollectFish(selectedFish.id, 'store');
                        if (res) {
                          soundService.playHarvest();
                          spawnSparkles();
                          const gemTxt = res.gems && res.gems > 0 ? `, +${res.gems} 💎` : '';
                          onShowToast(`Đã cất ${res.fishName} vào kho chế biến! +${res.xp} XP${gemTxt}`, 'success');
                          setSelectedId(null);
                        }
                      }}
                      className="bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-extrabold text-[11px] py-2 px-1.5 rounded-xl border border-amber-800 shadow-[0_2px_0_#78350f] active:translate-y-0.5 flex items-center justify-center gap-1"
                    >
                      <Gift size={12} /> Giữ chế biến
                    </button>
                  </div>
                ) : (
                  <>
                    {pondDirty && (
                      <button
                        onClick={handleCleanPond}
                        className="w-full bg-gradient-to-b from-[#55d6b8] to-[#23a188] text-white font-extrabold text-xs py-1.5 rounded-xl border border-[#176e5c] shadow-[0_2px_0_#12594a] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <Sparkles size={13} /> Dọn rêu hồ để cá lớn tiếp
                      </button>
                    )}
                    {pelletStock > 0 ? (
                      <button
                        onClick={handleFeedFish}
                        className="w-full bg-gradient-to-b from-[#45c9d4] to-[#2099ab] text-white font-extrabold text-xs py-2 rounded-xl border border-[#166d7a] shadow-[0_3px_0_#135d69] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <Droplets size={14} /> Rắc cám thư giãn (còn {pelletStock})
                      </button>
                    ) : (
                      <button
                        onClick={() => setFeedShopFocus('fish_pellet')}
                        className="w-full bg-gradient-to-b from-[#ff7a7a] to-[#d94141] text-white font-extrabold text-xs py-2 rounded-xl border border-[#9b2424] shadow-[0_3px_0_#7d1c1c] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <AlertCircle size={14} /> Hết thức ăn! Mua ngay
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })()}

        {/* === FISHING STAGE 1: LURING / BÓNG CÁ & NHỬ MỒI === */}
        {(fishingPhase === 'casting' || fishingPhase === 'luring') && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-sm bg-[#0e4e5e]/94 backdrop-blur-md text-cyan-50 p-3 rounded-3xl border-2 border-cyan-200/70 shadow-2xl flex flex-col gap-2.5 animate-fade-in">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-black">
                {fishingPhase === 'casting'
                  ? '🎣 Đang thả phao xuống hồ...'
                  : shadowKind === 'treasure'
                  ? '✨ Có bóng vàng lấp lánh bơi lại gần!'
                  : shadowKind === 'rare'
                  ? '🐟 Bóng cá lớn đang rỉa mồi...'
                  : '🐟 Có bóng cá bơi lại gần phao...'}
              </span>
              <button
                type="button"
                onClick={closeFishing}
                className="shrink-0 text-[10px] font-black px-2 py-1 rounded-full bg-white/15 hover:bg-rose-500 text-white"
              >
                Hủy
              </button>
            </div>
            {fishingPhase === 'luring' && (
              <button
                type="button"
                onClick={handleHookAction}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-black text-sm border-2 border-amber-900 shadow-[0_3px_0_#78350f] active:translate-y-0.5"
              >
                GIẬT CẦN! (Chờ dấu ! đỏ)
              </button>
            )}
          </div>
        )}

        {/* === FISHING STAGE 2: BITE / GIẬT CẦN TRONG 1.8 GIÂY === */}
        {fishingPhase === 'bite' && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md bg-[#fffaf0]/97 backdrop-blur-md rounded-3xl border-4 border-rose-600 p-4 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-black text-sm text-rose-700 animate-pulse">❗ CÁ CẮN CÂU! BẤM GIẬT CẦN NGAY!</span>
              <span className="text-[11px] font-black text-rose-700 tabular-nums">
                {((biteTimeLeftPct / 100) * 1.8).toFixed(1)}s
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-rose-100 border border-rose-400 overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-600 transition-[width] duration-75"
                style={{ width: `${biteTimeLeftPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={handleHookAction}
              className="w-full py-3 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-600 hover:brightness-105 text-white font-black text-base border-2 border-rose-950 shadow-[0_4px_0_#881337] active:translate-y-0.5 animate-pulse"
            >
              🎣 GIẬT CẦN! (hoặc Space)
            </button>
          </div>
        )}

        {/* === FISHING STAGE 3: REELING / THANH CÂN BẰNG 4 GIÂY === */}
        {fishingPhase === 'reeling' && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md bg-[#fffaf0]/97 backdrop-blur-md rounded-3xl border-4 border-[#6c4732] p-4 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <span className="font-black text-xs sm:text-sm text-[#125366]">
                🎯 Giữ {shadowKind === 'treasure' ? 'Rương Báu' : 'Cá'} trong vùng xanh lá!
              </span>
              <span className={`text-[11px] font-black px-2 py-0.5 rounded-full tabular-nums ${
                reelInZone ? 'bg-emerald-100 text-emerald-800 border border-emerald-400' : 'bg-rose-100 text-rose-700 border border-rose-300'
              }`}>
                {Math.round(reelProgress)}%
              </span>
            </div>

            {/* Balance bar with centered green safe zone */}
            <div className="relative h-10 rounded-2xl bg-slate-200 border-2 border-[#6c4732] overflow-hidden shadow-inner mb-2">
              <div
                className={`absolute top-0 bottom-0 transition-colors border-x-2 ${
                  reelInZone ? 'bg-emerald-400/90 border-emerald-700' : 'bg-emerald-300/60 border-emerald-600/80'
                }`}
                style={{ left: `${reelZoneStart}%`, width: `${reelZoneWidth}%` }}
              />
              {/* Moving Fish / Chest icon */}
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#125366] shadow-md flex items-center justify-center text-lg"
                style={{ left: `${reelFishPos}%` }}
              >
                {shadowKind === 'treasure' ? '🧰' : shadowKind === 'rare' ? '🐠' : '🐟'}
              </div>
            </div>

            {/* Catch progress bar */}
            <div className="h-3 rounded-full bg-cyan-950/15 border border-[#125366]/30 overflow-hidden mb-3">
              <div
                className="progress-striped h-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-lime-400 transition-[width] duration-75"
                style={{ width: `${reelProgress}%` }}
              />
            </div>

            <button
              type="button"
              onPointerDown={e => {
                e.preventDefault();
                handleReelPointerDown();
              }}
              onPointerUp={handleReelPointerUp}
              onPointerLeave={handleReelPointerUp}
              onPointerCancel={handleReelPointerUp}
              className={`w-full py-3 rounded-2xl text-white font-black text-base border-2 border-emerald-950 select-none touch-none transition ${
                isHoldingReel
                  ? 'bg-emerald-600 translate-y-0.5 shadow-[0_1px_0_#064e3b]'
                  : 'bg-gradient-to-b from-emerald-500 to-emerald-600 shadow-[0_4px_0_#064e3b]'
              }`}
            >
              {isHoldingReel ? '⬆️ ĐANG KÉO DÂY...' : '✊ GIỮ / CHẠM ĐỂ KÉO DÂY (Space)'}
            </button>
          </div>
        )}

        {/* Bait Selection Modal */}
        {fishingPhase === 'choose_bait' && (
          <div className="z-[999] fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3" onClick={closeFishing}>
            <div
              className="w-full max-w-md bg-[#fffaf0] rounded-3xl border-4 border-[#6c4732] shadow-2xl overflow-hidden animate-fade-in"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-4 py-3 bg-gradient-to-b from-[#34b4c4] to-[#1a8296] text-white flex items-center justify-between border-b-2 border-[#136070]">
                <div>
                  <h3 className="font-black text-base">🎣 Câu Cá &amp; Vớt Báu Vật</h3>
                  <p className="text-[11px] font-bold text-cyan-100">
                    Đã câu: {fishingStats.totalCaught} · Báu vật: {fishingStats.treasuresFound} · Cá hiếm: {fishingStats.rareCaught}
                    {typeof fishingStats.bestWeightKg === 'number' && fishingStats.bestWeightKg > 0
                      ? ` · Max: ${fishingStats.bestWeightKg.toFixed(1)}kg`
                      : ''}
                  </p>
                </div>
                <button onClick={closeFishing} className="w-7 h-7 rounded-full bg-rose-500 text-white font-black text-xs">
                  ✕
                </button>
              </div>
              <div className="p-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => startCasting('normal')}
                  className="w-full p-3 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-[#c6d9dc] hover:border-emerald-500 flex items-center justify-between gap-3 text-left transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 rounded-xl bg-emerald-50">🪱</span>
                    <div>
                      <div className="font-black text-sm text-[#125366]">Mồi thường (Miễn phí)</div>
                      <div className="text-[11px] font-bold text-[#547178]">Câu cá chép, rô phi, cá lóc, có cơ hội vớt rương báu</div>
                    </div>
                  </div>
                  <span className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-500 text-white font-black text-xs">Thả câu</span>
                </button>

                <div className="w-full p-3 rounded-2xl bg-amber-50/70 border-2 border-amber-300 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-3xl p-2 rounded-xl bg-amber-100 shrink-0">🦐</span>
                    <div className="min-w-0">
                      <div className="font-black text-sm text-amber-950">Mồi cao cấp (còn {premiumBaitStock})</div>
                      <div className="text-[11px] font-bold text-amber-800/90">Tăng mạnh tỷ lệ cá hiếm, hải sản quý, rương báu &amp; Trang trí hồ!</div>
                    </div>
                  </div>
                  {premiumBaitStock > 0 ? (
                    <button
                      type="button"
                      onClick={() => startCasting('premium')}
                      className="shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-black text-xs border border-amber-800 shadow-[0_2px_0_#78350f]"
                    >
                      Thả câu
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFeedShopFocus('premium_bait')}
                      className="shrink-0 px-3 py-1.5 rounded-xl bg-rose-500 text-white font-black text-xs"
                    >
                      Mua mồi
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Fishing Result Card (+ Shaking Treasure Chest Reveal) */}
        {fishingPhase === 'result' && catchResult && (
          <div className="z-[999] fixed inset-0 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3" onClick={() => { if (chestOpened) closeFishing(); }}>
            <div
              className="w-full max-w-sm bg-[#fffaf0] rounded-3xl border-4 border-[#6c4732] p-5 text-center shadow-2xl animate-fade-in"
              onClick={e => e.stopPropagation()}
            >
              {(catchResult.kind === 'treasure' || catchResult.kind === 'decor') && !chestOpened ? (
                <>
                  <div className="text-7xl my-3 inline-block animate-pond-chest-shake">🧰</div>
                  <h3 className="text-lg font-black text-amber-900">Vớt được Rương Báu Bí Ẩn!</h3>
                  <p className="text-xs font-bold text-[#547178] mt-1">
                    Chạm nút bên dưới để mở xem bên trong có gì nhé!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playCoin();
                      soundService.playLevelUp();
                      spawnSparkles();
                      setChestOpened(true);
                    }}
                    className="mt-4 w-full py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-black text-sm border-2 border-amber-900 shadow-[0_3px_0_#78350f] active:translate-y-0.5"
                  >
                    ✨ Mở Rương Ngay!
                  </button>
                </>
              ) : (
                <>
                  {catchResult.isCrit && (
                    <div className="inline-block mb-2 px-3 py-0.5 rounded-full bg-amber-300 text-amber-950 text-[11px] font-black border border-amber-700">
                      ⭐ KÉO CHUẨN HOÀN HẢO!
                    </div>
                  )}
                  {catchResult.kind === 'fish' && (
                    <>
                      <div className="w-28 h-20 mx-auto my-2 flex items-center justify-center">
                        <FishVisual
                          fishId={catchResult.fishId}
                          imageUrl={FISH_CONFIG.find(f => f.id === catchResult.fishId)?.imageUrl}
                          bodyColor={FISH_CONFIG.find(f => f.id === catchResult.fishId)?.bodyColor ?? '#f59e0b'}
                          finColor={FISH_CONFIG.find(f => f.id === catchResult.fishId)?.finColor ?? '#fde68a'}
                          className="w-28 h-20"
                        />
                      </div>
                      <h3 className="text-lg font-black text-[#125366]">Câu trúng {catchResult.fishName}!</h3>
                      {typeof catchResult.weightKg === 'number' && (
                        <div className="mt-1.5 flex items-center justify-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-[#0f586b] border border-cyan-300 text-xs font-black">
                            ⚖️ {catchResult.weightKg.toFixed(1)} kg
                          </span>
                          {catchResult.isNewRecord && (
                            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 text-amber-950 border border-amber-700 text-[11px] font-black animate-bounce">
                              🏆 KỶ LỤC MỚI!
                            </span>
                          )}
                        </div>
                      )}
                      <p className="text-xs font-bold text-[#547178] mt-1.5">
                        {catchResult.placedInPond ? 'Đã thả thẳng vào ao cá của bạn!' : 'Ao đang đầy — đã cất vào túi đồ chế biến!'} · +{catchResult.xp} XP
                      </p>
                    </>
                  )}
                  {catchResult.kind === 'treasure' && (
                    <>
                      <div className="text-6xl my-2">💎</div>
                      <h3 className="text-lg font-black text-amber-900">Kho Báu Trong Rương!</h3>
                      <p className="text-xs font-bold text-[#547178] mt-1">
                        +{catchResult.coins.toLocaleString()} 🪙
                        {catchResult.gems > 0 ? ` · +${catchResult.gems} 💎` : ''}
                        {catchResult.feedName ? ` · +${catchResult.feedQty} ${catchResult.feedName}` : ''} · +{catchResult.xp} XP
                      </p>
                    </>
                  )}
                  {catchResult.kind === 'decor' && (
                    <>
                      <div className="text-6xl my-2">{catchResult.icon}</div>
                      <h3 className="text-lg font-black text-emerald-800">Vớt được Tiểu Cảnh Hồ!</h3>
                      <p className="text-xs font-bold text-[#547178] mt-1">
                        Đã mở khóa &amp; đặt ngay <strong>{catchResult.decorName}</strong> vào ao! · +{catchResult.xp} XP
                      </p>
                    </>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setChestOpened(false);
                        setFishingPhase('choose_bait');
                      }}
                      className="py-2 rounded-xl bg-gradient-to-b from-[#45c9d4] to-[#2099ab] text-white font-black text-xs border border-[#166d7a]"
                    >
                      Câu tiếp
                    </button>
                    <button
                      type="button"
                      onClick={closeFishing}
                      className="py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-black text-xs"
                    >
                      Đóng
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Quick Buy Fish Slide-Up Drawer with Tier + Freshwater/Seafood Filters */}
        {showBuyDrawer && (() => {
          const categoryFiltered = FISH_CONFIG.filter(f =>
            !f.exclusiveBadge && (buyWaterFilter === 'all' ? true : (f.waterCategory ?? 'freshwater') === buyWaterFilter)
          );
          const unlockedPool = categoryFiltered.filter(f => playerLevel >= f.requiredLevel);
          const visibleFish = buyUnlockMode === 'unlocked' ? unlockedPool : categoryFiltered;
          const tierGroups = groupItemsByTier(visibleFish, f => f.requiredLevel);

          return (
            <div className="absolute bottom-20 left-3 right-3 sm:left-auto sm:right-4 sm:w-[460px] max-h-[62vh] z-40 bg-[#fffaf0] border-2 border-[#75afb8] rounded-3xl shadow-[0_14px_34px_rgba(8,52,64,0.4)] flex flex-col overflow-hidden animate-fade-in">
              <div className="shrink-0 bg-gradient-to-b from-[#34b4c4] to-[#1a8296] px-4 py-2.5 border-b border-[#136070] flex items-center justify-between">
                <span className="font-extrabold text-white text-sm">🐟 Giống cá &amp; Hải sản ({fishPond.length}/{maxFish})</span>
                <button onClick={() => setShowBuyDrawer(false)} className="w-7 h-7 bg-rose-500 text-white font-bold text-xs rounded-full flex items-center justify-center">
                  ✕
                </button>
              </div>
              <div className="shrink-0 p-2.5 space-y-2 bg-cyan-50/70 border-b border-[#cce5ea]">
                <div className="flex items-center gap-1.5">
                  {([
                    { id: 'all', label: 'Tất cả' },
                    { id: 'freshwater', label: '🐟 Cá nước ngọt' },
                    { id: 'seafood', label: '🦐 Hải sản đặc biệt' },
                  ] as const).map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setBuyWaterFilter(tab.id);
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border transition whitespace-nowrap ${
                        buyWaterFilter === tab.id
                          ? 'bg-[#1a8296] text-white border-[#0e4e5e]'
                          : 'bg-white text-[#125366] border-[#9fd4de] hover:bg-cyan-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <ProgressionFilterBar
                  mode={buyUnlockMode}
                  onModeChange={setBuyUnlockMode}
                  playerLevel={playerLevel}
                  unlockedCount={unlockedPool.length}
                  totalCount={categoryFiltered.length}
                  compact
                  tone="pond"
                />
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
                {tierGroups.length === 0 ? (
                  <div className="text-center py-6 text-xs font-bold text-[#547178] bg-white rounded-2xl border border-dashed border-[#9fd4de]">
                    Chưa có loài nào mở khóa ở nhóm này. Bấm &quot;Tất cả&quot; để xem mốc cấp mở khóa nhé!
                  </div>
                ) : (
                  tierGroups.map(({ tier, items }) => (
                    <div key={tier.id} className="space-y-1.5">
                      <TierSectionHeader tier={tier} playerLevel={playerLevel} count={items.length} compact />
                      {items.map(cfg => {
                        const meetsLevel = playerLevel >= cfg.requiredLevel;
                        const canBuy = isUnlocked && meetsLevel && !isFull && playerCoins >= cfg.buyPrice;
                        const badge = RARITY_BADGES[cfg.rarity ?? 'common'];
                        const isSeafood = cfg.waterCategory === 'seafood';
                        return (
                          <div
                            key={cfg.id}
                            className={`rounded-2xl p-2.5 border flex items-center justify-between gap-2.5 transition ${
                              meetsLevel ? 'bg-white border-[#cce5ea]' : 'bg-slate-100 border-slate-300 opacity-65'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-12 h-10 rounded-xl border border-[#b4dee6] bg-cyan-50/70 flex items-center justify-center shrink-0">
                                <FishVisual
                                  fishId={cfg.id}
                                  imageUrl={cfg.imageUrl}
                                  bodyColor={cfg.bodyColor}
                                  finColor={cfg.finColor}
                                  className="w-11 h-8"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <h5 className="font-extrabold text-xs text-[#125366] truncate">{cfg.name}</h5>
                                  <span className={`text-[9px] font-bold px-1 rounded border ${badge.className}`}>{badge.label}</span>
                                  <span className={`text-[8.5px] font-bold px-1 rounded ${isSeafood ? 'bg-sky-100 text-sky-800' : 'bg-teal-100 text-teal-800'}`}>
                                    {isSeafood ? 'Hải sản' : 'Nước ngọt'}
                                  </span>
                                </div>
                                <p className="text-[10px] font-semibold text-[#547178]">
                                  {formatTime(cfg.growTime)} · Bán {cfg.sellPrice.toLocaleString()} 🪙
                                  {cfg.gemReward ? (cfg.gemDropChance ? ` · ${Math.round(cfg.gemDropChance * 100)}% +${cfg.gemReward} 💎` : ` · +${cfg.gemReward} 💎`) : ''}
                                </p>
                              </div>
                            </div>
                            <button
                              disabled={!canBuy}
                              onClick={() => {
                                if (onBuyFish(cfg.id)) {
                                  soundService.playWater();
                                  addRippleAt(45 + Math.random() * 20, 45 + Math.random() * 14);
                                  onShowToast(`Đã thả ${cfg.name} xuống ao!`, 'success');
                                } else if (isFull) {
                                  onShowToast(`Ao đã đầy (${maxFish}/${maxFish})! Nâng cấp sức chứa nhé.`, 'error');
                                } else if (!meetsLevel) {
                                  onShowToast(`Cần đạt Cấp ${cfg.requiredLevel}!`, 'error');
                                } else {
                                  onShowToast('Không đủ vàng!', 'error');
                                }
                              }}
                              className={`shrink-0 text-[10.5px] font-extrabold px-2.5 py-1.5 rounded-xl border transition active:translate-y-0.5 whitespace-nowrap ${
                                canBuy
                                  ? 'bg-gradient-to-b from-[#45c9d4] to-[#2099ab] text-white border-[#166d7a] shadow-[0_2px_0_#135d69]'
                                  : 'bg-stone-100 text-stone-500 border-stone-300 cursor-not-allowed'
                              }`}
                            >
                              {!isUnlocked ? `Ao Lv.${POND_UNLOCK_LEVEL}` : !meetsLevel ? `🔒 Mở ở Lv.${cfg.requiredLevel}` : isFull ? 'Đầy' : `${cfg.buyPrice} 🪙`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })()}

        {/* Pond Decor Drawer ("Trang trí hồ" + "Nền đáy hồ") */}
        {showDecorDrawer && (
          <div className="absolute bottom-20 left-3 right-3 sm:left-auto sm:right-4 sm:w-[410px] max-h-[58vh] z-40 bg-[#fffaf0] border-2 border-[#75afb8] rounded-3xl shadow-[0_14px_34px_rgba(8,52,64,0.4)] flex flex-col overflow-hidden animate-fade-in">
            <div className="shrink-0 bg-gradient-to-b from-pink-400 to-rose-500 px-4 py-2.5 border-b border-rose-700 flex items-center justify-between">
              <span className="font-extrabold text-white text-sm">🪷 Trang trí Ao Cá</span>
              <button onClick={() => setShowDecorDrawer(false)} className="w-7 h-7 bg-rose-700 text-white font-bold text-xs rounded-full flex items-center justify-center">
                ✕
              </button>
            </div>
            <div className="shrink-0 grid grid-cols-2 gap-1.5 p-2 bg-rose-50 border-b border-rose-200">
              <button
                type="button"
                onClick={() => setDecorTab('items')}
                className={`py-1.5 rounded-xl text-xs font-black transition ${
                  decorTab === 'items'
                    ? 'bg-rose-500 text-white shadow'
                    : 'bg-white text-rose-800 border border-rose-200'
                }`}
              >
                🏮 Vật phẩm hồ
              </button>
              <button
                type="button"
                onClick={() => setDecorTab('themes')}
                className={`py-1.5 rounded-xl text-xs font-black transition ${
                  decorTab === 'themes'
                    ? 'bg-cyan-600 text-white shadow'
                    : 'bg-white text-cyan-800 border border-cyan-200'
                }`}
              >
                🌊 Nền đáy hồ
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
              {decorTab === 'items'
                ? POND_DECOR_CONFIG.map(d => {
                    const owned = pondDecor.ownedIds.includes(d.id);
                    const active = pondDecor.activeIds.includes(d.id);
                    const locked = playerLevel < d.requiredLevel;
                    return (
                      <div key={d.id} className="bg-white border border-[#e3d2c5] rounded-2xl p-2.5 flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-3xl p-1.5 rounded-xl bg-amber-50 border border-amber-200 shrink-0">{d.icon}</span>
                          <div className="min-w-0">
                            <div className="font-extrabold text-xs text-[#4e3424] truncate">{d.name}</div>
                            <p className="text-[10px] font-semibold text-[#7a604b] line-clamp-2">{d.description}</p>
                          </div>
                        </div>
                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              onTogglePondDecor?.(d.id);
                            }}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border flex items-center gap-1 ${
                              active
                                ? 'bg-emerald-500 text-white border-emerald-700'
                                : 'bg-stone-100 text-stone-700 border-stone-300'
                            }`}
                          >
                            {active ? <><Check size={11} /> Bật</> : 'Tắt'}
                          </button>
                        ) : locked ? (
                          <span className="shrink-0 text-[10px] font-black text-rose-700">Lv.{d.requiredLevel}</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (!onBuyPondDecor) return;
                              const res = onBuyPondDecor(d.id);
                              if (res.ok) {
                                soundService.playCoin();
                                spawnSparkles();
                                onShowToast(`Đã đặt ${res.name} vào hồ! ✨`, 'success');
                              } else {
                                onShowToast(res.reason ?? 'Không đủ tài nguyên!', 'error');
                              }
                            }}
                            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 font-black text-[10px] border border-amber-800 whitespace-nowrap"
                          >
                            {d.priceCoins.toLocaleString()}🪙{d.priceGems ? ` +${d.priceGems}💎` : ''}
                          </button>
                        )}
                      </div>
                    );
                  })
                : POND_THEMES_CONFIG.map(theme => {
                    const owned = ownedPondThemes.includes(theme.id);
                    const isSelected = pondTheme === theme.id;
                    const locked = playerLevel < theme.requiredLevel;
                    return (
                      <div key={theme.id} className="bg-white border border-cyan-200 rounded-2xl p-2.5 flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-11 h-11 rounded-xl border-2 border-white shadow shrink-0 flex items-center justify-center text-2xl"
                            style={{ background: theme.previewBg }}
                          >
                            {theme.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="font-extrabold text-xs text-[#125366] truncate">{theme.name}</div>
                            <p className="text-[10px] font-semibold text-[#547178] line-clamp-2">{theme.description}</p>
                          </div>
                        </div>
                        {owned ? (
                          <button
                            type="button"
                            disabled={isSelected}
                            onClick={() => {
                              if (!onBuyOrSelectPondTheme) return;
                              const res = onBuyOrSelectPondTheme(theme.id);
                              if (res.ok) {
                                soundService.playWater();
                                onShowToast(`Đã đổi sang nền "${res.name}"!`, 'success');
                              }
                            }}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border ${
                              isSelected
                                ? 'bg-cyan-600 text-white border-cyan-800'
                                : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border-cyan-300'
                            }`}
                          >
                            {isSelected ? 'Đang dùng' : 'Áp dụng'}
                          </button>
                        ) : locked ? (
                          <span className="shrink-0 text-[10px] font-black text-rose-700">Lv.{theme.requiredLevel}</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (!onBuyOrSelectPondTheme) return;
                              const res = onBuyOrSelectPondTheme(theme.id);
                              if (res.ok) {
                                soundService.playCoin();
                                spawnSparkles();
                                onShowToast(`Đã mở khóa & áp dụng "${res.name}"! ✨`, 'success');
                              } else {
                                onShowToast(res.reason ?? 'Không đủ Vàng!', 'error');
                              }
                            }}
                            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 font-black text-[10px] border border-amber-800 whitespace-nowrap"
                          >
                            {theme.priceCoins.toLocaleString()}🪙
                          </button>
                        )}
                      </div>
                    );
                  })}
            </div>
          </div>
        )}

        {/* Fish Breeding Modal ("Lai cá") */}
        {showBreedModal && (() => {
          const matureFish = fishPond.filter(f => f.readyToCollect || f.readyAt <= now);
          const canBreed = remainingFishBreedsToday > 0 && matureFish.length >= 2 && breedParentA && breedParentB && breedParentA !== breedParentB;
          return (
            <div className="z-[999] fixed inset-0 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3" onClick={() => setShowBreedModal(false)}>
              <div className="w-full max-w-sm bg-[#fffaf0] rounded-3xl border-4 border-pink-600 p-4 shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-black text-pink-800">💕 Lai Giống Cá Hiếm</h3>
                  <button onClick={() => setShowBreedModal(false)} className="w-7 h-7 rounded-full bg-stone-200 text-stone-700 font-black text-xs">✕</button>
                </div>
                <p className="text-[11px] font-bold text-[#5a6d75]">
                  Ghép 2 con cá trưởng thành (100%) để ấp ra biến thể quý! · Lượt hôm nay:{' '}
                  <strong className="text-pink-700">{remainingFishBreedsToday}/2</strong>
                </p>
                {matureFish.length < 2 ? (
                  <div className="mt-3 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900 text-center">
                    Cần ít nhất <strong>2 con cá trưởng thành</strong> trong ao để lai giống (hoặc ghé ao bạn bè để ghép ké!).
                  </div>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    <div>
                      <label className="text-[11px] font-black text-[#125366]">Chọn cá bố / mẹ 1:</label>
                      <select
                        value={breedParentA}
                        onChange={e => setBreedParentA(e.target.value)}
                        className="mt-1 w-full rounded-xl border-2 border-cyan-300 bg-white px-2.5 py-2 text-xs font-bold text-[#125366]"
                      >
                        <option value="">-- Chọn cá 1 --</option>
                        {matureFish.map(f => (
                          <option key={f.id} value={f.id} disabled={f.id === breedParentB}>
                            {f.name}{f.variantRarity ? ` (${getFishVariantRarityMeta(f.variantRarity).label})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-black text-[#125366]">Chọn cá bố / mẹ 2:</label>
                      <select
                        value={breedParentB}
                        onChange={e => setBreedParentB(e.target.value)}
                        className="mt-1 w-full rounded-xl border-2 border-pink-300 bg-white px-2.5 py-2 text-xs font-bold text-[#125366]"
                      >
                        <option value="">-- Chọn cá 2 --</option>
                        {matureFish.map(f => (
                          <option key={f.id} value={f.id} disabled={f.id === breedParentA}>
                            {f.name}{f.variantRarity ? ` (${getFishVariantRarityMeta(f.variantRarity).label})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="p-2.5 rounded-xl bg-cyan-50 border border-cyan-200 text-[11px] font-bold text-[#125366] flex items-center justify-between">
                      <span>⏱ Thời gian ấp: {FISH_BREED_DURATION_MIN} phút</span>
                      <span>🪙 Phí: {FISH_BREED_FEE_COINS}</span>
                    </div>
                  </div>
                )}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBreedModal(false)}
                    className="py-2 rounded-xl bg-stone-200 text-stone-800 font-black text-xs"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    disabled={!canBreed || !onStartFishBreeding}
                    onClick={() => {
                      if (!onStartFishBreeding) return;
                      const res = onStartFishBreeding({ parentAId: breedParentA, parentBId: breedParentB });
                      if (res.ok) {
                        soundService.playHarvest();
                        spawnSparkles();
                        onShowToast(`Đã bắt đầu ấp Trứng Cá! Chờ ${FISH_BREED_DURATION_MIN} phút để nhận cá mới.`, 'success');
                        setShowBreedModal(false);
                        setBreedParentA('');
                        setBreedParentB('');
                      } else {
                        onShowToast(res.reason ?? 'Không thể lai cá lúc này.', 'error');
                      }
                    }}
                    className={`py-2 rounded-xl font-black text-xs border-2 ${
                      canBreed
                        ? 'bg-gradient-to-b from-pink-500 to-rose-600 text-white border-rose-900'
                        : 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                    }`}
                  >
                    Bắt đầu ấp trứng
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Aquarium Codex Modal ("Sổ tay thủy cung") */}
        {showCodexModal && (
          <div className="z-[999] fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3" onClick={() => setShowCodexModal(false)}>
            <div className="w-full max-w-md max-h-[82vh] bg-[#fffaf0] rounded-3xl border-4 border-[#136070] flex flex-col overflow-hidden shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
              <div className="shrink-0 bg-gradient-to-r from-cyan-600 to-teal-600 px-4 py-3 flex items-center justify-between text-white">
                <div>
                  <h3 className="text-base font-black">📖 Sổ Tay Thủy Cung</h3>
                  <p className="text-[11px] font-bold text-cyan-100">
                    Biến thể đã sưu tầm: {unlockedFishVariants.length}/{FISH_VARIANTS_CONFIG.length}
                  </p>
                </div>
                <button onClick={() => setShowCodexModal(false)} className="w-7 h-7 rounded-full bg-white/25 text-white font-black text-xs">✕</button>
              </div>
              <div className="shrink-0 grid grid-cols-2 gap-1.5 p-2 bg-cyan-50 border-b border-cyan-200">
                <button
                  type="button"
                  onClick={() => setCodexTab('variants')}
                  className={`py-1.5 rounded-xl text-xs font-black ${codexTab === 'variants' ? 'bg-cyan-600 text-white' : 'bg-white text-cyan-900 border border-cyan-200'}`}
                >
                  🌈 Biến thể hiếm
                </button>
                <button
                  type="button"
                  onClick={() => setCodexTab('records')}
                  className={`py-1.5 rounded-xl text-xs font-black ${codexTab === 'records' ? 'bg-amber-500 text-white' : 'bg-white text-amber-900 border border-amber-200'}`}
                >
                  🏆 Kỷ lục cân nặng
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3">
                {codexTab === 'variants' ? (
                  <div className="grid grid-cols-2 gap-2">
                    {FISH_VARIANTS_CONFIG.map(v => {
                      const base = FISH_CONFIG.find(c => c.id === v.fishId);
                      const unlocked = unlockedFishVariants.includes(v.id);
                      const rMeta = getFishVariantRarityMeta(v.rarity);
                      return (
                        <div
                          key={v.id}
                          className={`rounded-2xl border-2 p-2 flex flex-col items-center text-center ${
                            unlocked ? `bg-white ${rMeta.borderClass}` : 'bg-stone-100 border-stone-200 opacity-75'
                          }`}
                        >
                          <div
                            className="w-16 h-12 flex items-center justify-center"
                            style={{
                              filter: unlocked
                                ? v.cssFilter !== 'none'
                                  ? v.cssFilter
                                  : undefined
                                : 'brightness(0) opacity(0.28)',
                            }}
                          >
                            {base && (
                              <FishVisual
                                fishId={base.id}
                                imageUrl={base.imageUrl}
                                bodyColor={base.bodyColor}
                                finColor={base.finColor}
                                className="w-16 h-11"
                              />
                            )}
                          </div>
                          <div className="text-[11px] font-black text-[#125366] mt-0.5 line-clamp-1">
                            {unlocked ? v.name : '??? (Chưa mở)'}
                          </div>
                          <span className={`mt-0.5 text-[9px] font-black px-1.5 py-0.5 rounded border ${rMeta.badgeClass}`}>
                            {rMeta.label} · x{v.sellMultiplier}
                          </span>
                          <p className="text-[9.5px] font-semibold text-stone-500 mt-1 line-clamp-2">{v.hint}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(fishingStats.fishWeightRecords ?? {}).length === 0 ? (
                      <div className="p-6 text-center text-xs font-bold text-stone-500">
                        Chưa có kỷ lục cân nặng nào — hãy thử đi câu cá nhé! 🎣
                      </div>
                    ) : (
                      Object.entries(fishingStats.fishWeightRecords ?? {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([fishId, kg]) => {
                          const cfg = FISH_CONFIG.find(c => c.id === fishId);
                          return (
                            <div key={fishId} className="bg-white border border-amber-200 rounded-2xl p-2.5 flex items-center justify-between">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="text-2xl">{cfg?.icon ?? '🐟'}</span>
                                <span className="font-extrabold text-xs text-[#125366] truncate">{cfg?.name ?? fishId}</span>
                              </div>
                              <span className="px-2.5 py-1 rounded-full bg-amber-100 border border-amber-400 text-amber-950 text-xs font-black tabular-nums">
                                🏆 {Number(kg).toFixed(1)} kg
                              </span>
                            </div>
                          );
                        })
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Pond Capacity Upgrade Modal */}
        {showUpgradeModal && nextCapTier && (
          <div className="z-[999] fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3" onClick={() => setShowUpgradeModal(false)}>
            <div className="w-full max-w-sm bg-[#fffaf0] rounded-3xl border-4 border-[#6c4732] p-5 text-center shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
              <div className="text-4xl mb-2">🌊</div>
              <h3 className="text-lg font-black text-[#125366]">Mở Rộng Sức Chứa Ao Cá</h3>
              <p className="text-xs font-bold text-[#547178] mt-1">
                Nâng từ <strong>{maxFish} con</strong> lên <strong>{nextCapTier.capacity} con</strong> (yêu cầu Cấp {nextCapTier.requiredLevel})
              </p>
              <div className="my-4 p-3 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center gap-3 font-black text-sm text-[#125366]">
                <span>{nextCapTier.upgradeCoins.toLocaleString()} 🪙</span>
                {nextCapTier.upgradeGems > 0 && <span>+ {nextCapTier.upgradeGems} 💎</span>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="py-2 rounded-xl bg-stone-200 text-stone-800 font-black text-xs"
                >
                  Để sau
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!onUpgradePond) return;
                    const res = onUpgradePond();
                    if (res.ok) {
                      soundService.playLevelUp();
                      spawnSparkles();
                      onShowToast(`Đã nâng cấp Ao Cá lên ${res.newCapacity} con! 🎉`, 'success');
                      setShowUpgradeModal(false);
                    } else {
                      onShowToast(res.reason ?? 'Chưa đủ điều kiện nâng cấp.', 'error');
                    }
                  }}
                  className="py-2 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-600 text-white font-black text-xs border border-emerald-900"
                >
                  Nâng cấp ngay
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Pond Toolbar */}
      <div className="shrink-0 bg-gradient-to-b from-[#165e70] to-[#0e3e4d] border-t-2 border-[#6cd4df] px-2 sm:px-4 py-2 flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap z-40">
        <button
          type="button"
          onClick={openFishing}
          className="bg-gradient-to-b from-rose-400 to-rose-600 hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-rose-900 shadow-[0_2px_0_#881337] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          🎣 Câu cá
        </button>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setShowDecorDrawer(false);
            setShowBuyDrawer(v => !v);
          }}
          className="bg-gradient-to-b from-[#ffd468] to-[#e6a130] hover:brightness-105 text-[#5b310d] font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#a56a1a] shadow-[0_2px_0_#855312] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Plus size={14} strokeWidth={2.8} /> Thả cá
        </button>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setShowBuyDrawer(false);
            setShowDecorDrawer(v => !v);
          }}
          className="bg-gradient-to-b from-pink-300 to-pink-500 hover:brightness-105 text-rose-950 font-extrabold text-xs px-3 py-2 rounded-2xl border border-rose-800 shadow-[0_2px_0_#9f1239] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Palette size={13} /> Trang trí
        </button>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setShowBuyDrawer(false);
            setShowDecorDrawer(false);
            setShowBreedModal(true);
          }}
          className="bg-gradient-to-b from-fuchsia-400 to-pink-600 hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-pink-900 shadow-[0_2px_0_#831843] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          💕 Lai cá
        </button>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setShowBuyDrawer(false);
            setShowDecorDrawer(false);
            setShowCodexModal(true);
          }}
          className="bg-gradient-to-b from-indigo-400 to-blue-600 hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-indigo-900 shadow-[0_2px_0_#1e3a8a] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          📖 Sổ tay
        </button>

        {pelletStock > 0 ? (
          <button
            type="button"
            onClick={handleFeedFish}
            className="bg-gradient-to-b from-[#4ad2de] to-[#1f98ab] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#146a78] shadow-[0_2px_0_#115864] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <Droplets size={14} /> Cho ăn · 🫧 {pelletStock}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setFeedShopFocus('fish_pellet');
            }}
            className="bg-gradient-to-b from-[#ff7a7a] to-[#d94141] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#9b2424] shadow-[0_2px_0_#7d1c1c] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <AlertCircle size={14} /> Hết cám!
          </button>
        )}

        {onUseGoldenFishFeed && (goldenPelletStock > 0 || goldenBuffActive) && (
          <button
            type="button"
            disabled={goldenPelletStock <= 0}
            onClick={() => {
              const res = onUseGoldenFishFeed();
              if (res.ok) {
                soundService.playHarvest();
                onShowToast(
                  `✨ Đã rắc Cám Vàng! ${res.boostedCount > 0 ? `Tăng tốc ${res.boostedCount} cá (+20%)` : 'Kích hoạt +15% câu cá hiếm'} (+${res.xpGained} XP)`,
                  'success'
                );
              } else {
                onShowToast(res.reason ?? 'Không thể dùng Cám Vàng!', 'error');
              }
            }}
            className={`font-extrabold text-xs px-3 py-2 rounded-2xl border active:translate-y-0.5 flex items-center gap-1 transition ${
              goldenPelletStock > 0
                ? 'bg-gradient-to-b from-amber-300 to-yellow-500 text-amber-950 border-amber-800 shadow-[0_2px_0_#92400e] hover:brightness-105 cursor-pointer'
                : 'bg-amber-100/90 text-amber-900 border-amber-400 cursor-default'
            }`}
            title="Cám Vàng: cá lớn nhanh +20% và +15% tỉ lệ câu cá hiếm trong 2 giờ"
          >
            ✨ {goldenPelletStock > 0 ? `Cám Vàng (${goldenPelletStock})` : 'Buff +20%'}
          </button>
        )}

        {onOpenFeedMill && (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onOpenFeedMill();
            }}
            className="bg-gradient-to-b from-lime-500 to-emerald-600 hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-emerald-900 shadow-[0_2px_0_#064e3b] active:translate-y-0.5 flex items-center gap-1 transition cursor-pointer"
          >
            🌾 Xay cám
          </button>
        )}

        <button
          type="button"
          onClick={handleCleanPond}
          className={`bg-gradient-to-b text-white font-extrabold text-xs px-3 py-2 rounded-2xl border shadow-[0_2px_0_#12594a] active:translate-y-0.5 flex items-center gap-1 transition hover:brightness-105 ${
            pondDirty
              ? 'from-lime-500 to-emerald-600 border-lime-200 ring-2 ring-lime-300 animate-pulse'
              : 'from-[#55d6b8] to-[#23a188] border-[#176e5c]'
          }`}
        >
          <Sparkles size={14} /> Dọn rêu{algaePct >= 15 ? ` (${algaePct}%)` : ''}
        </button>

        <button
          type="button"
          onClick={handleCollectAll}
          className="bg-gradient-to-b from-[#63c158] to-[#439c3a] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#2e7026] shadow-[0_2px_0_#245a1e] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Fish size={14} /> Thu hoạch ({readyCount})
        </button>
      </div>

      {feedShopFocus && (
        <QuickFeedShopModal
          feedInventory={feedInventory}
          playerCoins={playerCoins}
          playerGems={playerGems}
          focusFeedId={feedShopFocus}
          categoryFilter="fish"
          onBuyFeed={onBuyFeed}
          onShowToast={onShowToast}
          onClose={() => setFeedShopFocus(null)}
        />
      )}
    </div>
  );
};
