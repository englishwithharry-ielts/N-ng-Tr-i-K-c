import React, { useEffect, useRef, useState } from 'react';
import {
  FeedTypeId,
  FishingCatchResult,
  FishingStats,
  FishWaterCategory,
  PondDecorId,
  PondDecorState,
  PondFish,
} from '../types/game';
import {
  FISH_CONFIG,
  POND_CAPACITY_TIERS,
  POND_DECOR_CONFIG,
  POND_UNLOCK_LEVEL,
  RARITY_BADGES,
  groupItemsByTier,
} from '../data/gameConfig';
import { soundService } from '../services/sound';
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
  onFeedPond: () => { ok: boolean; reason?: string; boostedCount: number };
  onCleanPond?: () => { ok: boolean; cleaned: number; xpBonus: number };
  onUpgradePond?: () => { ok: boolean; newCapacity?: number; reason?: string };
  onBuyPondDecor?: (decorId: PondDecorId) => { ok: boolean; reason?: string; name?: string };
  onTogglePondDecor?: (decorId: PondDecorId) => boolean;
  onConsumeBait?: (baitType: 'normal' | 'premium') => { ok: boolean; reason?: string };
  onClaimFishingCatch?: (baitType: 'normal' | 'premium', isCrit: boolean) => FishingCatchResult;
  onBuyFeed: (
    feedId: FeedTypeId | string,
    payWith: 'coins' | 'gems'
  ) => { ok: boolean; added: number; name?: string; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

const SWIM_PATHS = [
  { left: 26, top: 44, anim: 'animate-zone-fish-lr', delay: '0s' },
  { left: 66, top: 52, anim: 'animate-zone-fish-rl', delay: '-2.5s' },
  { left: 38, top: 66, anim: 'animate-zone-fish-lr', delay: '-5.2s' },
  { left: 62, top: 34, anim: 'animate-zone-fish-rl', delay: '-1.8s' },
  { left: 22, top: 60, anim: 'animate-zone-fish-lr', delay: '-7.0s' },
  { left: 52, top: 50, anim: 'animate-zone-fish-rl', delay: '-4.2s' },
  { left: 34, top: 36, anim: 'animate-zone-fish-lr', delay: '-3.1s' },
  { left: 74, top: 62, anim: 'animate-zone-fish-rl', delay: '-6.0s' },
  { left: 46, top: 72, anim: 'animate-zone-fish-lr', delay: '-1.1s' },
  { left: 56, top: 28, anim: 'animate-zone-fish-rl', delay: '-4.8s' },
  { left: 28, top: 52, anim: 'animate-zone-fish-lr', delay: '-2.2s' },
  { left: 70, top: 40, anim: 'animate-zone-fish-rl', delay: '-5.6s' },
];

type FishingPhase = 'idle' | 'choose_bait' | 'casting' | 'waiting' | 'bite' | 'result';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

interface FoodPellet {
  id: number;
  x: number;
  y: number;
}

/** Distinct animated SVG artwork for all 7 aquatic species */
const DetailedFishSVG: React.FC<{ fishId: string; bodyColor: string; finColor: string }> = ({
  fishId,
  bodyColor,
  finColor,
}) => {
  const gradId = `fishBody_${fishId}`;
  const finGradId = `fishFin_${fishId}`;

  if (fishId === 'golden_turtle') {
    return (
      <g>
        <defs>
          <radialGradient id="turtleShellGrad" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fff18a" />
            <stop offset="52%" stopColor="#e8b82d" />
            <stop offset="100%" stopColor="#b07b16" />
          </radialGradient>
          <linearGradient id="turtleSkinGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#72d17d" />
            <stop offset="100%" stopColor="#358f49" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="19" rx="34" ry="13" fill="rgba(8,76,94,0.28)" />
        <ellipse cx="-21" cy="-18" rx="14" ry="7.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(-28 -21 -18)" />
        <ellipse cx="-21" cy="17" rx="14" ry="7.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(28 -21 17)" />
        <ellipse cx="18" cy="-20" rx="16" ry="8.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(24 18 -20)" />
        <ellipse cx="18" cy="19" rx="16" ry="8.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(-24 18 19)" />
        <path d="M-31 0 Q-40 -5 -44 0 Q-40 5 -31 0 Z" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.4" className="animate-fish-tail" />
        <ellipse cx="38" cy="0" rx="13.5" ry="10.8" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.7" />
        <circle cx="42.5" cy="-4" r="2.8" fill="#1e2f23" />
        <circle cx="43.5" cy="-5" r="1.1" fill="#fff" />
        <path d="M45 3.5 Q41 6 37 3.5" stroke="#235c2e" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <ellipse cx="0" cy="0" rx="31" ry="23" fill="url(#turtleShellGrad)" stroke="#9b6a14" strokeWidth="2" />
        <path d="M-15 -10 L0 -17 L15 -10 L15 10 L0 17 L-15 10 Z" fill="none" stroke="#fff29b" strokeWidth="2.1" opacity="0.85" />
        <path d="M-28 0 H28 M0 -21 V21" stroke="#fff5b8" strokeWidth="1.6" opacity="0.55" />
        <ellipse cx="-9" cy="-8" rx="13" ry="5.5" fill="#ffffff" opacity="0.45" />
      </g>
    );
  }

  if (fishId === 'veil_goldfish') {
    return (
      <g>
        <defs>
          <radialGradient id="veilBody" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffdd94" />
            <stop offset="55%" stopColor="#ff7b29" />
            <stop offset="100%" stopColor="#d9480f" />
          </radialGradient>
          <linearGradient id="veilTail" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffe5d9" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#ff9f43" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <ellipse cx="-4" cy="22" rx="30" ry="9" fill="rgba(8,76,94,0.2)" />
        {/* Huge silky flowing double-veil tail */}
        <g className="animate-fish-tail">
          <path d="M-12 -2 C-34 -24 -56 -32 -54 -6 C-46 -2 -44 0 -54 8 C-56 32 -32 24 -12 4 Z" fill="url(#veilTail)" stroke="#e8590c" strokeWidth="1.3" opacity="0.92" />
          <path d="M-14 0 C-30 -16 -46 -18 -46 -2 C-38 2 -46 16 -46 14 C-32 14 -20 6 -14 0 Z" fill="#fff4e6" opacity="0.55" />
        </g>
        {/* Silky flowing side fins */}
        <path d="M6 -14 C-4 -32 12 -30 15 -14 Z" fill="url(#veilTail)" stroke="#e8590c" strokeWidth="1.2" opacity="0.88" />
        <path d="M4 13 C-8 32 10 34 14 14 Z" fill="url(#veilTail)" stroke="#e8590c" strokeWidth="1.2" opacity="0.88" />
        {/* Cute round plump body */}
        <ellipse cx="10" cy="0" rx="25" ry="19.5" fill="url(#veilBody)" stroke="#c2410c" strokeWidth="1.8" />
        <ellipse cx="12" cy="-9" rx="14" ry="5" fill="#fff" opacity="0.45" />
        <circle cx="25" cy="-4.5" r="4.8" fill="#fff" />
        <circle cx="26.3" cy="-4.5" r="2.6" fill="#1e293b" />
        <circle cx="27.2" cy="-5.7" r="1.1" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'koi') {
    return (
      <g>
        <defs>
          <linearGradient id="koiPearl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#fef2f2" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="21" rx="34" ry="10" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail">
          <path d="M-24 0 C-42 -16 -54 -22 -52 -2 C-48 0 -48 0 -52 2 C-54 22 -42 16 -24 0 Z" fill="#fff5f5" stroke="#cbd5e1" strokeWidth="1.4" />
          <path d="M-32 -5 C-40 -12 -46 -12 -45 -4 Z" fill="#ef4444" opacity="0.85" />
        </g>
        <path d="M2 -14 C-4 -29 10 -31 14 -14 Z" fill="#fff5f5" stroke="#cbd5e1" strokeWidth="1.3" />
        <path d="M2 14 C-4 29 10 31 14 14 Z" fill="#fff5f5" stroke="#cbd5e1" strokeWidth="1.3" />
        <ellipse cx="3" cy="0" rx="34" ry="17.5" fill="url(#koiPearl)" stroke="#94a3b8" strokeWidth="1.7" />
        {/* Classic Japanese tricolor Kohaku/Sanke markings */}
        <ellipse cx="-10" cy="-5" rx="11" ry="8.5" fill="#dc2626" opacity="0.92" />
        <ellipse cx="16" cy="-4" rx="10" ry="7" fill="#ef4444" opacity="0.92" />
        <ellipse cx="2" cy="7" rx="7" ry="4.5" fill="#ef4444" opacity="0.86" />
        <ellipse cx="-2" cy="-7" rx="5.5" ry="4.2" fill="#1e293b" opacity="0.9" />
        <ellipse cx="9" cy="5" rx="4.2" ry="3" fill="#1e293b" opacity="0.88" />
        <ellipse cx="-18" cy="4" rx="4.6" ry="3.4" fill="#1e293b" opacity="0.85" />
        <ellipse cx="6" cy="-9" rx="18" ry="4" fill="#fff" opacity="0.48" />
        <circle cx="25" cy="-4.5" r="4.2" fill="#fff" stroke="#cbd5e1" strokeWidth="0.9" />
        <circle cx="26" cy="-4.5" r="2.2" fill="#0f172a" />
        <circle cx="26.8" cy="-5.5" r="0.9" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'dragon_carp') {
    return (
      <g>
        <defs>
          <linearGradient id="dragonGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="dragonFin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="60%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="20" rx="38" ry="9.5" fill="rgba(8,76,94,0.26)" />
        {/* Regal fan tail */}
        <g className="animate-fish-tail">
          <path d="M-28 0 C-44 -18 -58 -18 -56 0 C-58 18 -44 18 -28 0 Z" fill="url(#dragonFin)" stroke="#92400e" strokeWidth="1.4" />
          <path d="M-30 -2 L-50 -8 M-30 2 L-50 8" stroke="#fef08a" strokeWidth="1.3" opacity="0.7" />
        </g>
        {/* Sleek elongated Arowana-style body */}
        <path d="M-29 0 Q-10 -17 18 -13 Q38 -9 43 0 Q38 11 16 14 Q-10 16 -29 0 Z" fill="url(#dragonGold)" stroke="#92400e" strokeWidth="1.8" />
        {/* Shimmering diamond dragon scales */}
        <g fill="none" stroke="#fef9c3" strokeWidth="1.2" opacity="0.65">
          <path d="M-16 -4 L-9 -8 L-2 -4 L-9 0 Z" />
          <path d="M-2 -4 L5 -8 L12 -4 L5 0 Z" />
          <path d="M-9 2 L-2 -2 L5 2 L-2 6 Z" />
          <path d="M5 2 L12 -2 L19 2 L12 6 Z" />
        </g>
        {/* Golden dorsal ridge fin */}
        <path d="M-22 -9 Q-8 -22 10 -14 Q16 -12 20 -11" fill="url(#dragonFin)" stroke="#92400e" strokeWidth="1.1" />
        {/* Long lower pectoral fin */}
        <path d="M12 10 C2 28 -10 28 -4 11 Z" fill="url(#dragonFin)" stroke="#92400e" strokeWidth="1.2" />
        {/* Short curved barbels (graceful, not stiff!) */}
        <path d="M40 3 Q47 9 43 13" stroke="#fef08a" strokeWidth="1.9" fill="none" strokeLinecap="round" />
        <ellipse cx="10" cy="-7" rx="18" ry="3.2" fill="#fff" opacity="0.46" />
        <circle cx="31" cy="-2.5" r="4.1" fill="#fef9c3" stroke="#92400e" strokeWidth="1" />
        <circle cx="32.1" cy="-2.5" r="2.2" fill="#1e293b" />
        <circle cx="32.9" cy="-3.4" r="0.9" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'tilapia') {
    return (
      <g>
        <defs>
          <linearGradient id="tilapiaBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="48%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="21" rx="31" ry="9.5" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail">
          <path d="M-22 0 L-46 -15 L-42 0 L-46 15 Z" fill="#93c5fd" stroke="#334155" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
        {/* Spiky rounded dorsal fin */}
        <path d="M-16 -13 L-10 -24 L-2 -18 L6 -25 L14 -16 Z" fill="#64748b" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
        <ellipse cx="3" cy="0" rx="31" ry="18.5" fill="url(#tilapiaBody)" stroke="#334155" strokeWidth="1.7" />
        {/* Soft vertical tilapia stripes */}
        <g stroke="#334155" strokeWidth="3.2" opacity="0.22" strokeLinecap="round">
          <line x1="-12" y1="-12" x2="-12" y2="12" />
          <line x1="-2" y1="-14" x2="-2" y2="14" />
          <line x1="8" y1="-13" x2="8" y2="13" />
        </g>
        <ellipse cx="4" cy="-9" rx="16" ry="4" fill="#fff" opacity="0.45" />
        <circle cx="24" cy="-4.5" r="4.2" fill="#fff" />
        <circle cx="25.1" cy="-4.5" r="2.2" fill="#0f172a" />
        <circle cx="25.9" cy="-5.5" r="0.9" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'snakehead') {
    return (
      <g>
        <defs>
          <linearGradient id="snakeBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="45%" stopColor="#059669" />
            <stop offset="100%" stopColor="#065f46" />
          </linearGradient>
        </defs>
        <ellipse cx="0" cy="19" rx="36" ry="9" fill="rgba(8,76,94,0.24)" />
        <g className="animate-fish-tail">
          <path d="M-28 0 C-42 -12 -52 -12 -52 0 C-52 12 -42 12 -28 0 Z" fill="#10b981" stroke="#064e3b" strokeWidth="1.4" />
        </g>
        <path d="M-20 -11 Q-2 -20 18 -11" fill="#047857" stroke="#064e3b" strokeWidth="1.2" />
        <ellipse cx="2" cy="0" rx="35" ry="13.5" fill="url(#snakeBody)" stroke="#064e3b" strokeWidth="1.7" />
        {/* Mottled spots */}
        <g fill="#064e3b" opacity="0.38">
          <ellipse cx="-14" cy="-2" rx="4.5" ry="3.5" />
          <ellipse cx="-2" cy="3" rx="5" ry="3.2" />
          <ellipse cx="10" cy="-3" rx="4.2" ry="3" />
          <ellipse cx="20" cy="2" rx="3.4" ry="2.5" />
        </g>
        <ellipse cx="4" cy="-6" rx="18" ry="3" fill="#fff" opacity="0.32" />
        <circle cx="28" cy="-3" r="3.9" fill="#fef3c7" stroke="#064e3b" strokeWidth="0.9" />
        <circle cx="29" cy="-3" r="2.1" fill="#0f172a" />
        <circle cx="29.7" cy="-3.9" r="0.85" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'guppy') {
    return (
      <g>
        <ellipse cx="0" cy="18" rx="22" ry="7" fill="rgba(8,76,94,0.18)" />
        <g className="animate-fish-tail">
          <path d="M-10 0 C-26 -18 -46 -24 -44 -2 C-38 0 -38 2 -44 6 C-46 24 -26 18 -10 2 Z" fill="#f472b6" stroke="#9d174d" strokeWidth="1.3" />
          <path d="M-16 -4 C-28 -14 -38 -14 -36 -2 Z" fill="#38bdf8" opacity="0.85" />
          <path d="M-16 4 C-28 14 -38 14 -36 2 Z" fill="#facc15" opacity="0.85" />
        </g>
        <ellipse cx="8" cy="0" rx="20" ry="11.5" fill="#fbcfe8" stroke="#be185d" strokeWidth="1.6" />
        <ellipse cx="10" cy="-4" rx="11" ry="4" fill="#fff" opacity="0.5" />
        <circle cx="19" cy="-2.5" r="3.4" fill="#fff" />
        <circle cx="20" cy="-2.5" r="1.9" fill="#0f172a" />
      </g>
    );
  }

  if (fishId === 'catfish') {
    return (
      <g>
        <ellipse cx="0" cy="19" rx="33" ry="8.5" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail">
          <path d="M-26 0 C-40 -10 -50 -10 -48 0 C-50 10 -40 10 -26 0 Z" fill="#64748b" stroke="#1e293b" strokeWidth="1.3" />
        </g>
        <ellipse cx="2" cy="0" rx="32" ry="13" fill="#475569" stroke="#1e293b" strokeWidth="1.7" />
        <ellipse cx="4" cy="5" rx="22" ry="5" fill="#cbd5e1" opacity="0.55" />
        <path d="M30 2 Q42 8 38 16 M28 4 Q45 1 48 6 M28 -1 Q40 -8 45 -5" stroke="#1e293b" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="-3.5" r="3.4" fill="#fef08a" />
        <circle cx="25" cy="-3.5" r="1.8" fill="#0f172a" />
      </g>
    );
  }

  if (fishId === 'giant_prawn' || fishId === 'crayfish') {
    const isLobster = fishId === 'crayfish';
    const c1 = isLobster ? '#ef4444' : '#38bdf8';
    const c2 = isLobster ? '#991b1b' : '#0369a1';
    return (
      <g>
        <ellipse cx="0" cy="18" rx="32" ry="9" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail">
          <path d="M-26 0 L-44 -10 L-40 0 L-44 10 Z" fill={c1} stroke={c2} strokeWidth="1.4" />
        </g>
        <path d="M-26 0 Q-14 -12 4 -10 Q22 -8 28 0 Q20 10 2 10 Q-16 10 -26 0 Z" fill={c1} stroke={c2} strokeWidth="1.7" />
        <path d="M-12 -9 Q-8 0 -12 9 M-2 -9 Q2 0 -2 9 M8 -8 Q12 0 8 8" stroke={c2} strokeWidth="1.2" opacity="0.55" />
        {/* Claws & whiskers */}
        <path d="M22 -5 Q38 -18 46 -12 Q40 -4 26 -2" fill={c1} stroke={c2} strokeWidth="1.6" />
        <path d="M22 5 Q38 18 46 12 Q40 4 26 2" fill={c1} stroke={c2} strokeWidth="1.6" />
        <path d="M26 -3 Q42 -22 50 -20 M26 3 Q42 22 50 20" stroke={c2} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <circle cx="22" cy="-3.5" r="2.6" fill="#0f172a" />
        <circle cx="23" cy="-4.3" r="0.9" fill="#fff" />
      </g>
    );
  }

  if (fishId === 'sweet_snail') {
    return (
      <g>
        <ellipse cx="0" cy="18" rx="26" ry="8" fill="rgba(8,76,94,0.22)" />
        <path d="M-22 10 Q0 18 28 10 Q24 2 8 6 L-18 6 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
        <ellipse cx="-2" cy="-1" rx="24" ry="18" fill="#d97706" stroke="#78350f" strokeWidth="1.8" />
        <path d="M-6 -2 Q-2 -10 6 -6 Q12 0 6 8 Q-4 14 -14 6 Q-20 -6 -8 -14" fill="none" stroke="#fef3c7" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="24" cy="4" r="2.2" fill="#0f172a" />
        <path d="M24 4 L29 -4 M21 6 L24 -3" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    );
  }

  if (fishId === 'field_crab' || fishId === 'king_crab') {
    const isKing = fishId === 'king_crab';
    const body = isKing ? '#dc2626' : '#b45309';
    const stroke = isKing ? '#7f1d1d' : '#78350f';
    return (
      <g>
        <ellipse cx="0" cy="19" rx="30" ry="9" fill="rgba(8,76,94,0.24)" />
        {/* Legs */}
        <g stroke={stroke} strokeWidth={isKing ? 3.2 : 2.6} fill="none" strokeLinecap="round">
          <path d="M-16 -2 L-36 -16 L-44 -8" />
          <path d="M-18 5 L-38 2 L-46 12" />
          <path d="M16 -2 L36 -16 L44 -8" />
          <path d="M18 5 L38 2 L46 12" />
        </g>
        {/* Pincers */}
        <path d="M-14 -12 Q-28 -26 -18 -30 Q-10 -26 -12 -14" fill={body} stroke={stroke} strokeWidth="1.8" />
        <path d="M14 -12 Q28 -26 18 -30 Q10 -26 12 -14" fill={body} stroke={stroke} strokeWidth="1.8" />
        <ellipse cx="0" cy="2" rx={isKing ? 26 : 22} ry={isKing ? 18 : 16} fill={body} stroke={stroke} strokeWidth="2" />
        <ellipse cx="-6" cy="-5" rx="9" ry="4" fill="#fff" opacity="0.25" />
        <circle cx="-8" cy="-12" r="3.4" fill="#fff" />
        <circle cx="-8" cy="-12" r="1.8" fill="#0f172a" />
        <circle cx="8" cy="-12" r="3.4" fill="#fff" />
        <circle cx="8" cy="-12" r="1.8" fill="#0f172a" />
      </g>
    );
  }

  if (fishId === 'squid') {
    return (
      <g>
        <ellipse cx="0" cy="20" rx="28" ry="8" fill="rgba(8,76,94,0.2)" />
        <g className="animate-fish-tail" stroke="#db2777" strokeWidth="3.2" fill="none" strokeLinecap="round">
          <path d="M-14 -6 Q-32 -14 -44 -8" />
          <path d="M-16 0 Q-34 -2 -46 0" />
          <path d="M-14 6 Q-32 14 -44 10" />
        </g>
        <path d="M-14 0 Q-6 -16 26 -10 Q42 -4 44 0 Q42 4 26 10 Q-6 16 -14 0 Z" fill="#f9a8d4" stroke="#be185d" strokeWidth="1.8" />
        <path d="M22 -11 L36 -20 L38 -6 Z M22 11 L36 20 L38 6 Z" fill="#f472b6" stroke="#be185d" strokeWidth="1.4" />
        <circle cx="-4" cy="-5" r="4" fill="#fff" />
        <circle cx="-3" cy="-5" r="2.2" fill="#0f172a" />
        <circle cx="-4" cy="5" r="4" fill="#fff" />
        <circle cx="-3" cy="5" r="2.2" fill="#0f172a" />
      </g>
    );
  }

  if (fishId === 'scallop' || fishId === 'deep_pearl') {
    const isPearl = fishId === 'deep_pearl';
    return (
      <g>
        <ellipse cx="0" cy="20" rx="26" ry="8" fill="rgba(8,76,94,0.22)" />
        <path d="M-26 6 Q-28 -22 0 -24 Q28 -22 26 6 Q14 20 0 20 Q-14 20 -26 6 Z" fill={isPearl ? '#c7d2fe' : '#fde68a'} stroke={isPearl ? '#4338ca' : '#b45309'} strokeWidth="2" />
        <path d="M0 16 L-18 -12 M0 16 L-9 -18 M0 16 L0 -20 M0 16 L9 -18 M0 16 L18 -12" stroke={isPearl ? '#818cf8' : '#d97706'} strokeWidth="1.6" opacity="0.65" />
        {isPearl && (
          <>
            <circle cx="0" cy="2" r="10" fill="url(#lanternGlowGrad)" opacity="0.7" />
            <circle cx="0" cy="2" r="8" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.6" />
            <circle cx="-2.5" cy="-1" r="2.5" fill="#e0e7ff" />
          </>
        )}
      </g>
    );
  }

  if (fishId === 'salmon' || fishId === 'tuna') {
    const isTuna = fishId === 'tuna';
    return (
      <g>
        <ellipse cx="0" cy="20" rx="35" ry="9" fill="rgba(8,76,94,0.24)" />
        <g className="animate-fish-tail">
          <path d="M-26 0 L-50 -16 L-42 0 L-50 16 Z" fill={isTuna ? '#60a5fa' : '#fdba74'} stroke={isTuna ? '#1e3a8a' : '#c2410c'} strokeWidth="1.4" strokeLinejoin="round" />
        </g>
        <ellipse cx="3" cy="0" rx="35" ry="15.5" fill={isTuna ? '#2563eb' : '#fb923c'} stroke={isTuna ? '#1e3a8a' : '#9a3412'} strokeWidth="1.8" />
        <ellipse cx="5" cy="7" rx="26" ry="5.5" fill={isTuna ? '#dbeafe' : '#ffedd5'} opacity="0.75" />
        <path d="M-12 -13 L-4 -23 L8 -13 Z" fill={isTuna ? '#1d4ed8' : '#f97316'} />
        <ellipse cx="6" cy="-7" rx="18" ry="3.5" fill="#fff" opacity="0.38" />
        <circle cx="26" cy="-3.5" r="4" fill="#fff" />
        <circle cx="27" cy="-3.5" r="2.2" fill="#0f172a" />
      </g>
    );
  }

  if (fishId === 'mini_octopus') {
    return (
      <g>
        <ellipse cx="0" cy="21" rx="26" ry="8" fill="rgba(8,76,94,0.22)" />
        <g className="animate-fish-tail" fill="none" stroke="#9333ea" strokeWidth="4.6" strokeLinecap="round">
          <path d="M-16 8 Q-28 20 -20 26" />
          <path d="M-6 12 Q-10 24 -2 26" />
          <path d="M6 12 Q10 24 18 24" />
          <path d="M16 8 Q28 18 24 24" />
        </g>
        <ellipse cx="0" cy="-4" rx="24" ry="20" fill="#c084fc" stroke="#6b21a8" strokeWidth="2" />
        <ellipse cx="-8" cy="-12" rx="8" ry="4" fill="#f3e8ff" opacity="0.6" />
        <circle cx="-8" cy="-1" r="4.2" fill="#fff" />
        <circle cx="-7" cy="-1" r="2.2" fill="#0f172a" />
        <circle cx="8" cy="-1" r="4.2" fill="#fff" />
        <circle cx="9" cy="-1" r="2.2" fill="#0f172a" />
        <circle cx="-13" cy="4" r="3" fill="#f9a8d4" opacity="0.65" />
        <circle cx="13" cy="4" r="3" fill="#f9a8d4" opacity="0.65" />
      </g>
    );
  }

  if (fishId === 'mini_whale') {
    return (
      <g>
        <ellipse cx="0" cy="22" rx="40" ry="10" fill="rgba(8,76,94,0.26)" />
        <g className="animate-fish-tail">
          <path d="M-30 2 C-46 -12 -56 -16 -52 -2 C-44 0 -44 4 -52 6 C-56 18 -46 16 -30 4 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.6" />
        </g>
        <path d="M-32 4 Q-24 -20 14 -18 Q44 -14 44 6 Q40 20 8 18 Q-20 16 -32 4 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" />
        <path d="M-12 10 Q16 20 40 10 Q38 4 12 8 Q-4 8 -12 10 Z" fill="#e0f2fe" />
        {/* Cute water spout */}
        <path d="M10 -18 Q4 -32 -4 -28 M10 -18 Q16 -32 24 -28" stroke="#e0f2fe" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <circle cx="28" cy="-2" r="4.2" fill="#fff" />
        <circle cx="29.5" cy="-2" r="2.3" fill="#0f172a" />
        <circle cx="22" cy="5" r="3.2" fill="#f9a8d4" opacity="0.55" />
      </g>
    );
  }

  // Default: Cá chép vàng (carp)
  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={finColor} />
          <stop offset="45%" stopColor={bodyColor} />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={finGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="55%" stopColor={finColor} stopOpacity="0.92" />
          <stop offset="100%" stopColor={bodyColor} stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="21" rx="32" ry="10" fill="rgba(8,76,94,0.24)" />
      <g className="animate-fish-tail">
        <path
          d="M-24 0 C-40 -14 -52 -20 -51 -2 C-47 0 -47 0 -51 2 C-52 20 -40 14 -24 0 Z"
          fill={`url(#${finGradId})`}
          stroke={bodyColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
      <path d="M-2 -14 C-6 -28 8 -30 10 -15 Z" fill={`url(#${finGradId})`} stroke={bodyColor} strokeWidth="1.3" />
      <path d="M-2 14 C-6 28 8 30 10 15 Z" fill={`url(#${finGradId})`} stroke={bodyColor} strokeWidth="1.3" />
      <ellipse cx="3" cy="0" rx="33" ry="18.5" fill={`url(#${gradId})`} stroke={bodyColor} strokeWidth="1.8" />
      <g fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.45" strokeLinecap="round">
        <path d="M-12 -5 Q-7 0 -12 5" />
        <path d="M-3 -7 Q2 -1 -3 5" />
        <path d="M5 -6 Q10 0 5 6" />
      </g>
      <ellipse cx="5" cy="-9" rx="18" ry="4.6" fill="#ffffff" opacity="0.48" />
      <path d="M16 -8.5 Q11 0 16 8.5" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.45" />
      <circle cx="24" cy="-4.5" r="4.4" fill="#ffffff" opacity="0.95" />
      <circle cx="25.2" cy="-4.5" r="2.4" fill="#1e2d38" />
      <circle cx="26.1" cy="-5.6" r="0.95" fill="#ffffff" />
    </g>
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
  onBuyFeed,
  onShowToast,
  onClose,
}) => {
  const [, setTick] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showBuyDrawer, setShowBuyDrawer] = useState(false);
  const [buyUnlockMode, setBuyUnlockMode] = useState<UnlockFilterMode>('unlocked');
  const [buyWaterFilter, setBuyWaterFilter] = useState<'all' | FishWaterCategory>('all');
  const [showDecorDrawer, setShowDecorDrawer] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [feedShopFocus, setFeedShopFocus] = useState<FeedTypeId | null>(null);
  const [clickRipples, setClickRipples] = useState<ClickRipple[]>([]);
  const [foodPellets, setFoodPellets] = useState<FoodPellet[]>([]);
  const [feedingTarget, setFeedingTarget] = useState<{ x: number; y: number } | null>(null);
  const [sparkles, setSparkles] = useState<Array<{ id: number; left: string; top: string }>>([]);

  // Fishing Mini-Game State
  const [fishingPhase, setFishingPhase] = useState<FishingPhase>('idle');
  const [selectedBait, setSelectedBait] = useState<'normal' | 'premium'>('normal');
  const [bobberPos, setBobberPos] = useState({ x: 52, y: 48 });
  const [needlePos, setNeedlePos] = useState(0);
  const [sweetSpot, setSweetSpot] = useState({ start: 34, width: 28, critStart: 44, critWidth: 8 });
  const [catchResult, setCatchResult] = useState<FishingCatchResult | null>(null);
  const needleRef = useRef(0);
  const needleDirRef = useRef(1);
  const fishingTimerRef = useRef<number | null>(null);

  const isNight = resolveCurrentTimeOfDay() === 'night';
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setTick(t => t + 1), 1000);
    return () => {
      window.clearInterval(id);
      if (fishingTimerRef.current) window.clearTimeout(fishingTimerRef.current);
    };
  }, []);

  // Oscillating Timing Bar needle loop during 'bite' phase
  useEffect(() => {
    if (fishingPhase !== 'bite') return;
    let rafId = 0;
    let lastTs = performance.now();
    const speed = selectedBait === 'premium' ? 112 : 98; // % per second

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      let next = needleRef.current + needleDirRef.current * speed * dt;
      if (next >= 100) {
        next = 100;
        needleDirRef.current = -1;
      } else if (next <= 0) {
        next = 0;
        needleDirRef.current = 1;
      }
      needleRef.current = next;
      setNeedlePos(next);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [fishingPhase, selectedBait]);

  // Allow Spacebar to pull fishing rod during 'bite'
  useEffect(() => {
    if (fishingPhase !== 'bite') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handlePullFishingRod();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const isUnlocked = playerLevel >= POND_UNLOCK_LEVEL;
  const maxFish = pondCapacity ?? 6;
  const isFull = fishPond.length >= maxFish;
  const nextCapTier = POND_CAPACITY_TIERS.find(t => t.capacity > maxFish) ?? null;
  const now = Date.now();
  const readyCount = fishPond.filter(f => f.readyToCollect || f.readyAt <= now).length;
  const pelletStock = feedInventory.fish_pellet ?? 0;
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

  const handleWaterClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (fishingPhase !== 'idle') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    soundService.playWater();
    addRippleAt(relX, relY);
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
      onShowToast('Hết thức ăn cá viên! Mua thêm để cá lớn nhanh nhé.', 'error');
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
      window.setTimeout(() => {
        setFoodPellets([]);
        setFeedingTarget(null);
      }, 3600);
      onShowToast(`Đã rắc cám cho ${res.boostedCount} cá! Đàn cá đang bơi lại đớp mồi (+5 XP) 🫧`, 'success');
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

  // --- Fishing Mini-Game Handlers ---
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

    soundService.playWater();
    setSelectedBait(bait);
    const bx = 38 + Math.random() * 26;
    const by = 40 + Math.random() * 18;
    setBobberPos({ x: bx, y: by });
    setFishingPhase('casting');

    if (fishingTimerRef.current) window.clearTimeout(fishingTimerRef.current);
    fishingTimerRef.current = window.setTimeout(() => {
      addRippleAt(bx, by);
      setFishingPhase('waiting');
      const waitMs = 1500 + Math.random() * 1900;
      fishingTimerRef.current = window.setTimeout(() => {
        soundService.playWater();
        addRippleAt(bx, by);
        const width = bait === 'premium' ? 30 : 25;
        const start = 18 + Math.random() * (64 - width);
        const critWidth = bait === 'premium' ? 10 : 7;
        setSweetSpot({
          start,
          width,
          critStart: start + (width - critWidth) / 2,
          critWidth,
        });
        needleRef.current = 0;
        needleDirRef.current = 1;
        setNeedlePos(0);
        setFishingPhase('bite');
      }, waitMs);
    }, 380);
  };

  const handlePullFishingRod = () => {
    if (fishingPhase !== 'bite') return;
    if (fishingTimerRef.current) window.clearTimeout(fishingTimerRef.current);
    const pos = needleRef.current;
    const hitGreen = pos >= sweetSpot.start && pos <= sweetSpot.start + sweetSpot.width;
    const hitCrit = pos >= sweetSpot.critStart && pos <= sweetSpot.critStart + sweetSpot.critWidth;

    if (!hitGreen) {
      soundService.playClick();
      addRippleAt(bobberPos.x, bobberPos.y);
      onShowToast('Ôi! Cá tuột mất rồi, thử canh đúng vùng xanh lá nhé!', 'error');
      setFishingPhase('idle');
      return;
    }

    soundService.playLevelUp();
    spawnSparkles();
    addRippleAt(bobberPos.x, bobberPos.y);
    if (onClaimFishingCatch) {
      const result = onClaimFishingCatch(selectedBait, hitCrit);
      setCatchResult(result);
      setFishingPhase('result');
    } else {
      setFishingPhase('idle');
    }
  };

  const closeFishing = () => {
    if (fishingTimerRef.current) window.clearTimeout(fishingTimerRef.current);
    setFishingPhase('idle');
    setCatchResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden select-none bg-[#1c899e]">
      <div
        ref={stageRef}
        onClick={handleWaterClick}
        className="relative flex-1 min-h-0 w-full overflow-hidden cursor-pointer"
      >
        {/* Soft Digital Cartoon 2.5D Jade-Turquoise Pond Backdrop */}
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id="pondJadeGrad" cx="50%" cy="48%" r="62%">
              <stop offset="0%" stopColor={isNight ? '#2c7e8c' : '#6be6dd'} />
              <stop offset="35%" stopColor={isNight ? '#1b5f70' : '#26b8c4'} />
              <stop offset="72%" stopColor={isNight ? '#114454' : '#14869e'} />
              <stop offset="100%" stopColor={isNight ? '#0a2d3a' : '#0f5f75'} />
            </radialGradient>
            <linearGradient id="pondBankGrass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#446b3b' : '#8ed965'} />
              <stop offset="55%" stopColor={isNight ? '#33522c' : '#69b84a'} />
              <stop offset="100%" stopColor={isNight ? '#253d20' : '#4f9538'} />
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
              <stop offset="0%" stopColor="#fde047" stopOpacity={isNight ? '0.8' : '0.45'} />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft lush meadow bank */}
          <rect width="1200" height="720" fill="url(#pondBankGrass)" />
          <ellipse cx="600" cy="370" rx="548" ry="302" fill="#779084" opacity="0.65" />
          <ellipse cx="600" cy="370" rx="526" ry="282" fill="#e6cfa0" stroke="#b99c6d" strokeWidth="2.5" />
          <ellipse cx="600" cy="370" rx="504" ry="260" fill="url(#pondJadeGrad)" stroke="#1b7485" strokeWidth="2.5" />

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
            <ellipse cx="420" cy="285" rx="185" ry="56" fill="#d9fffc" opacity={isNight ? '0.1' : '0.22'} />
            <ellipse cx="760" cy="435" rx="200" ry="62" fill="#aef7f0" opacity={isNight ? '0.09' : '0.18'} />
          </g>

          {/* Gentle rising water bubbles */}
          {[
            { cx: 340, cy: 360, r: 5 },
            { cx: 790, cy: 380, r: 5.5 },
            { cx: 560, cy: 295, r: 4.5 },
            { cx: 610, cy: 520, r: 4 },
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

        {/* Swimming Distinct Fish Species (smoothly gather toward pellets when feeding!) */}
        {isUnlocked &&
          fishPond.map((fish, idx) => {
            const cfg = FISH_CONFIG.find(c => c.id === fish.fishId);
            if (!cfg) return null;
            const path = SWIM_PATHS[idx % SWIM_PATHS.length];
            const ready = fish.readyToCollect || fish.readyAt <= now;
            const isSelected = selectedId === fish.id;

            const isGathering = Boolean(feedingTarget);
            const targetLeft = isGathering
              ? feedingTarget!.x + Math.cos(idx * 1.4) * (5 + (idx % 3) * 3)
              : path.left;
            const targetTop = isGathering
              ? feedingTarget!.y + Math.sin(idx * 1.4) * (4 + (idx % 2) * 3)
              : path.top;
            const flipTowardFood = isGathering && targetLeft < path.left;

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
                  className={`${isGathering ? '' : path.anim} group relative cursor-pointer focus:outline-none`}
                  style={{
                    animationDelay: path.delay,
                    transform: flipTowardFood ? 'scaleX(-1)' : undefined,
                  }}
                  aria-label={fish.name}
                >
                  {isSelected && (
                    <div className="absolute inset-0 -m-3 rounded-full border-3 border-[#ffe675] bg-[#fff4a8]/22 shadow-[0_0_20px_rgba(255,232,120,0.85)]" />
                  )}

                  <svg
                    viewBox="-64 -38 128 76"
                    className="w-24 h-16 sm:w-32 sm:h-22 overflow-visible drop-shadow-[0_6px_10px_rgba(8,66,82,0.34)] transition-transform group-hover:scale-110"
                  >
                    <DetailedFishSVG fishId={fish.fishId} bodyColor={cfg.bodyColor} finColor={cfg.finColor} />
                  </svg>

                  {/* Tiny bubble pop when eating */}
                  {isGathering && (
                    <span className="pointer-events-none absolute -top-2 right-0 text-sm animate-bounce">
                      🫧
                    </span>
                  )}

                  {!isGathering && ready ? (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#3fa34d] shadow-md flex items-center justify-center animate-bounce">
                      <span className="text-sm leading-none">{cfg.gemReward ? '💎' : '🪙'}</span>
                    </div>
                  ) : !isGathering && pondDirty ? (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-lime-700/95 border border-lime-200 text-[9px] font-black text-lime-50 whitespace-nowrap shadow">
                      🌿 Rêu
                    </div>
                  ) : !isGathering && (!fish.fedUntil || now > fish.fedUntil) ? (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-amber-600/95 border border-amber-200 text-[9px] font-black text-amber-50 whitespace-nowrap shadow">
                      🍽️ Đói
                    </div>
                  ) : null}
                </button>
              </div>
            );
          })}

        {/* Floating Fishing Bobber on Pond Surface */}
        {(fishingPhase === 'casting' || fishingPhase === 'waiting' || fishingPhase === 'bite') && (
          <div className="pointer-events-none absolute inset-0 z-30">
            {/* Fishing line from left dock to bobber */}
            <svg className="absolute inset-0 w-full h-full">
              <line
                x1="12%"
                y1="42%"
                x2={`${bobberPos.x}%`}
                y2={`${bobberPos.y}%`}
                stroke="rgba(255,255,255,0.8)"
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
            </svg>
            <div
              className={`absolute ${fishingPhase === 'bite' ? 'animate-bobber-bite' : 'animate-bobber-idle'}`}
              style={{ left: `${bobberPos.x}%`, top: `${bobberPos.y}%` }}
            >
              <div className="relative flex flex-col items-center">
                {fishingPhase === 'bite' && (
                  <div className="mb-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 border-2 border-amber-900 text-xs font-black whitespace-nowrap shadow-lg animate-bounce">
                    ⚡ Cắn câu rồi!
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
          const isHungry = !ready && (!selectedFish.fedUntil || now > selectedFish.fedUntil);
          const isPaused = !ready && (pondDirty || isHungry);
          const fedRemainMin = selectedFish.fedUntil ? Math.max(0, Math.ceil((selectedFish.fedUntil - now) / 60000)) : 0;

          return (
            <div className="absolute top-16 right-3 sm:right-4 z-40 w-68 bg-[#fffaf0]/96 backdrop-blur border-2 border-[#82b6bf] rounded-3xl p-3.5 shadow-[0_12px_28px_rgba(8,52,64,0.3)] animate-fade-in">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-12 h-10 rounded-xl border border-[#8fd1db] bg-cyan-50 flex items-center justify-center shrink-0 overflow-hidden">
                    <svg viewBox="-64 -38 128 76" className="w-12 h-9">
                      <DetailedFishSVG fishId={selectedFish.fishId} bodyColor={selectedCfg.bodyColor} finColor={selectedCfg.finColor} />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-[#125366] text-sm truncate">{selectedFish.name}</h4>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badge.className}`}>
                      {badge.label}
                    </span>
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
              </div>

              <div className="mt-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#125366] mb-1">
                  <span className="flex items-center gap-1">
                    {ready ? 'Trưởng thành!' : pondDirty ? <span className="text-lime-700">⏸ Cần dọn rêu</span> : isHungry ? <span className="text-amber-700">⏸ Cần cho ăn</span> : <><Clock size={12} /> Đang lớn (no {fedRemainMin}p)</>}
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
                        <Droplets size={14} /> Rắc cám (-10% giờ · còn {pelletStock})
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

        {/* === FISHING MINI-GAME: TIMING BAR === */}
        {fishingPhase === 'bite' && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md bg-[#fffaf0]/97 backdrop-blur-md rounded-3xl border-4 border-[#6c4732] p-4 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <span className="font-black text-sm text-[#5c3f2e]">🎯 Canh đúng vùng xanh lá để kéo cần!</span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                {selectedBait === 'premium' ? '🦐 Mồi cao cấp' : '🪱 Mồi thường'}
              </span>
            </div>
            <div className="relative h-8 rounded-2xl bg-slate-200 border-2 border-[#6c4732] overflow-hidden shadow-inner">
              {/* Green sweet spot */}
              <div
                className="absolute top-0 bottom-0 bg-emerald-400/90 border-x-2 border-emerald-700"
                style={{ left: `${sweetSpot.start}%`, width: `${sweetSpot.width}%` }}
              />
              {/* Golden narrow crit zone */}
              <div
                className="absolute top-0 bottom-0 bg-amber-300 border-x border-amber-700"
                style={{ left: `${sweetSpot.critStart}%`, width: `${sweetSpot.critWidth}%` }}
              />
              {/* Moving needle */}
              <div
                className="absolute top-0 bottom-0 w-2 -ml-1 bg-rose-600 border border-white shadow-[0_0_8px_rgba(225,29,72,0.8)] rounded-full"
                style={{ left: `${needlePos}%` }}
              />
            </div>
            <button
              type="button"
              onClick={handlePullFishingRod}
              className="mt-3 w-full py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:brightness-105 text-white font-black text-sm border-2 border-emerald-950 shadow-[0_3px_0_#064e3b] active:translate-y-0.5"
            >
              🎣 KÉO CẦN NGAY! (hoặc phím Space)
            </button>
          </div>
        )}

        {/* Waiting Status Pill */}
        {(fishingPhase === 'casting' || fishingPhase === 'waiting') && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-[#0e4e5e]/92 backdrop-blur-md text-cyan-50 px-5 py-2.5 rounded-full border-2 border-cyan-200/70 shadow-xl">
            <span className="text-sm font-black animate-pulse">
              {fishingPhase === 'casting' ? '🎣 Đang thả phao...' : '⏳ Chờ cá cắn câu nhé...'}
            </span>
            <button
              type="button"
              onClick={closeFishing}
              className="text-xs font-black px-2.5 py-1 rounded-full bg-rose-500/90 hover:bg-rose-600 text-white"
            >
              Hủy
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

        {/* Fishing Result Card */}
        {fishingPhase === 'result' && catchResult && (
          <div className="z-[999] fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3" onClick={closeFishing}>
            <div
              className="w-full max-w-sm bg-[#fffaf0] rounded-3xl border-4 border-[#6c4732] p-5 text-center shadow-2xl animate-fade-in"
              onClick={e => e.stopPropagation()}
            >
              {catchResult.isCrit && (
                <div className="inline-block mb-2 px-3 py-0.5 rounded-full bg-amber-300 text-amber-950 text-[11px] font-black border border-amber-700">
                  ⭐ KÉO CHUẨN HOÀN HẢO!
                </div>
              )}
              {catchResult.kind === 'fish' && (
                <>
                  <div className="w-28 h-20 mx-auto my-2 flex items-center justify-center">
                    <svg viewBox="-64 -38 128 76" className="w-28 h-20">
                      <DetailedFishSVG
                        fishId={catchResult.fishId}
                        bodyColor={FISH_CONFIG.find(f => f.id === catchResult.fishId)?.bodyColor ?? '#f59e0b'}
                        finColor={FISH_CONFIG.find(f => f.id === catchResult.fishId)?.finColor ?? '#fde68a'}
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-black text-[#125366]">Câu trúng {catchResult.fishName}!</h3>
                  <p className="text-xs font-bold text-[#547178] mt-1">
                    {catchResult.placedInPond ? 'Đã thả thẳng vào ao cá của bạn!' : 'Ao đang đầy — đã cất vào túi đồ chế biến!'} · +{catchResult.xp} XP
                  </p>
                </>
              )}
              {catchResult.kind === 'treasure' && (
                <>
                  <div className="text-6xl my-2">🧰</div>
                  <h3 className="text-lg font-black text-amber-900">Vớt được Rương Kho Báu!</h3>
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
                  onClick={() => setFishingPhase('choose_bait')}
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
            </div>
          </div>
        )}

        {/* Quick Buy Fish Slide-Up Drawer with Tier + Freshwater/Seafood Filters */}
        {showBuyDrawer && (() => {
          const categoryFiltered = FISH_CONFIG.filter(f =>
            buyWaterFilter === 'all' ? true : (f.waterCategory ?? 'freshwater') === buyWaterFilter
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
                                <svg viewBox="-64 -38 128 76" className="w-11 h-8">
                                  <DetailedFishSVG fishId={cfg.id} bodyColor={cfg.bodyColor} finColor={cfg.finColor} />
                                </svg>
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

        {/* Pond Decor Drawer ("Trang trí hồ") */}
        {showDecorDrawer && (
          <div className="absolute bottom-20 left-3 right-3 sm:left-auto sm:right-4 sm:w-[400px] max-h-[55vh] z-40 bg-[#fffaf0] border-2 border-[#75afb8] rounded-3xl shadow-[0_14px_34px_rgba(8,52,64,0.4)] flex flex-col overflow-hidden animate-fade-in">
            <div className="shrink-0 bg-gradient-to-b from-pink-400 to-rose-500 px-4 py-2.5 border-b border-rose-700 flex items-center justify-between">
              <span className="font-extrabold text-white text-sm">🪷 Trang trí Ao Cá</span>
              <button onClick={() => setShowDecorDrawer(false)} className="w-7 h-7 bg-rose-700 text-white font-bold text-xs rounded-full flex items-center justify-center">
                ✕
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
              {POND_DECOR_CONFIG.map(d => {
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
              })}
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
