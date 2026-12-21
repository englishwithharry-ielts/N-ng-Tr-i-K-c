import React, { useState, useEffect, useMemo } from 'react';
import { GuardDogState, PetMiniGameId, PetGrowthStage, PetProgressEntry, HouseDecorState } from '../types/game';
import {
  PET_SPECIES_CONFIG,
  PET_FOODS_CONFIG,
  PET_TOYS_CONFIG,
  PET_ACCESSORIES_CONFIG,
  PET_RARITY_META,
  PET_GROUP_META,
  PET_SLOT_LABEL,
  PET_GROWTH_STAGE_META,
  PetGroup,
  PetItemsState,
  PetMiniGameDifficulty,
  PetMiniGameRank,
  createDefaultPetProgress,
  getPetExpForNextLevel,
  getPetSpecies,
  getPetToy,
  getScaledPetSkillLabel,
  isFoodFavoriteForPet,
  isFoodCompatibleWithPet,
  isToyFavoriteForPet,
  isToyCompatibleWithPet,
  isAccessoryFavoriteForPet,
  isAccessoryCompatibleWithPet,
} from '../data/petsConfig';
import { PetSpriteArt, PetMood } from './PetSpriteArt';
import { PetMiniGamesModal } from './PetMiniGamesModal';
import { soundService } from '../services/sound';
import { PetRugStyle } from '../types/game';
import { getPetRugPalette } from '../data/decorationsConfig';

type DrawerTab = 'pets' | 'foods' | 'toys' | 'accessories';
type OwnershipFilter = 'all' | 'owned' | 'compatible';

interface GuardDogModalProps {
  guardDog: GuardDogState;
  ownedPets: string[];
  petProgress?: Record<string, PetProgressEntry>;
  activePetId: string;
  petItems: PetItemsState;
  petHappiness: number;
  houseDecor?: HouseDecorState;
  petRugStyle?: PetRugStyle;
  playerCoins: number;
  playerGems: number;
  playerLevel: number;
  effectiveBiteChance: number;
  petMiniGameRemaining: Record<PetMiniGameId, number>;
  onAdoptOrSelectPet: (petId: string) => { ok: boolean; reason?: string; adopted?: boolean };
  onBuyOrUseFood: (foodId: string, mode: 'buy' | 'use') => { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; foodName?: string; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number };
  onBuyOrUseToy: (toyId: string, mode: 'buy' | 'use') => { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; toyName?: string; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number };
  onBuyOrToggleAccessory: (accId: string, mode: 'buy' | 'toggle') => { ok: boolean; reason?: string; isFavorite?: boolean; accName?: string };
  onPetTap: () => { happinessGain: number; friendlinessGain: number; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number };
  onCompleteMiniGame: (
    gameId: PetMiniGameId,
    difficulty: PetMiniGameDifficulty,
    rank: PetMiniGameRank
  ) => { rewarded: boolean; failed?: boolean; coins: number; xp: number; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number; friendlinessGain: number; happinessGain: number; remaining: number };
  onOpenFeedMill?: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

function getTimeOfDay(): 'day' | 'sunset' | 'night' {
  const h = new Date().getHours();
  if (h >= 19 || h < 6) return 'night';
  if (h >= 16 && h < 19) return 'sunset';
  return 'day';
}

export const GuardDogModal: React.FC<GuardDogModalProps> = ({
  guardDog,
  ownedPets,
  petProgress = {},
  activePetId,
  petItems,
  petHappiness,
  petRugStyle = 'plain_cream',
  playerCoins,
  playerGems,
  playerLevel,
  effectiveBiteChance,
  petMiniGameRemaining,
  onAdoptOrSelectPet,
  onBuyOrUseFood,
  onBuyOrUseToy,
  onBuyOrToggleAccessory,
  onPetTap,
  onCompleteMiniGame,
  onOpenFeedMill,
  onShowToast,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>('pets');
  const [filterMode, setFilterMode] = useState<OwnershipFilter>('all');
  const [petGroupFilter, setPetGroupFilter] = useState<PetGroup | 'all'>('all');
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const [activeMiniGame, setActiveMiniGame] = useState<PetMiniGameId | null>(null);
  const [showMiniGameMenu, setShowMiniGameMenu] = useState(false);

  // Room animation state
  const [petX, setPetX] = useState(50);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [petMood, setPetMood] = useState<PetMood>('normal');
  const [heartBurst, setHeartBurst] = useState<{ id: number; text: string }[]>([]);
  const [isJumping, setIsJumping] = useState(false);

  const timeOfDay = useMemo(() => getTimeOfDay(), []);
  const activePet = useMemo(() => getPetSpecies(activePetId || guardDog.breedId), [activePetId, guardDog.breedId]);
  const activeProgress: PetProgressEntry = petProgress[activePet.id] ?? createDefaultPetProgress();
  const activeGrowthStage: PetGrowthStage = activeProgress.growthStage ?? 'baby';
  const activeStageMeta = PET_GROWTH_STAGE_META[activeGrowthStage];
  const petExpNeeded = getPetExpForNextLevel(activeProgress.petLevel);
  const petExpPct = Math.min(100, Math.round((activeProgress.petExp / Math.max(1, petExpNeeded)) * 100));
  const scaledSkillLabel = useMemo(
    () => getScaledPetSkillLabel(activePet, activeProgress.petLevel),
    [activePet, activeProgress.petLevel]
  );
  const equippedIds = petItems.equippedAccessoryIds ?? guardDog.equippedAccessoryIds ?? [];
  const activeToy = petItems.lastToyId ? getPetToy(petItems.lastToyId) : undefined;

  const hungerPct = Math.max(0, Math.min(100, Math.round(guardDog.foodLevel ?? 0)));
  const happyPct = Math.max(0, Math.min(100, Math.round(petHappiness ?? 75)));
  const friendPct = Math.max(0, Math.min(100, Math.round(guardDog.friendliness ?? 40)));

  // Gentle natural roaming inside the cozy room
  useEffect(() => {
    const spots = [28, 42, 50, 58, 71];
    const timer = window.setInterval(() => {
      if (activeMiniGame) return;
      const roll = Math.random();
      if (roll < 0.22) {
        setPetMood('sleepy');
        window.setTimeout(() => setPetMood('normal'), 2600);
        return;
      }
      setPetX(prev => {
        const next = spots[Math.floor(Math.random() * spots.length)];
        if (next < prev) setFacing('left');
        else if (next > prev) setFacing('right');
        return next;
      });
    }, 4600);
    return () => window.clearInterval(timer);
  }, [activeMiniGame]);

  const spawnBurst = (text: string) => {
    const id = Date.now() + Math.random();
    setHeartBurst(prev => [...prev.slice(-4), { id, text }]);
    window.setTimeout(() => {
      setHeartBurst(prev => prev.filter(h => h.id !== id));
    }, 850);
  };

  const handleTapPet = () => {
    try {
      soundService.playClick();
    } catch {
      // ignore
    }
    setIsJumping(true);
    setPetMood('happy');
    const res = onPetTap();
    if (res.petLeveledUp && res.petNewLevel) {
      spawnBurst(`🎉 Lên Lv.${res.petNewLevel}!`);
      onShowToast(`Bé ${activePet.shortName} đã lên Lv.${res.petNewLevel}! Kỹ năng mạnh hơn rồi!`, 'success');
    } else if (res.petExpGain && res.petExpGain > 0) {
      spawnBurst(`❤️ +1 · +${res.petExpGain} XP`);
    } else {
      spawnBurst('❤️ +1');
    }
    window.setTimeout(() => setIsJumping(false), 320);
    window.setTimeout(() => setPetMood('normal'), 1100);
  };

  const filteredPets = useMemo(() => {
    return PET_SPECIES_CONFIG.filter(p => {
      if (filterMode === 'owned' && !ownedPets.includes(p.id)) return false;
      if (petGroupFilter !== 'all' && p.group !== petGroupFilter) return false;
      return true;
    });
  }, [filterMode, ownedPets, petGroupFilter]);

  const filteredFoods = useMemo(() => {
    return PET_FOODS_CONFIG.filter(f => {
      const qty = petItems.foods[f.id] ?? 0;
      if (filterMode === 'owned' && qty <= 0) return false;
      if (filterMode === 'compatible' && !isFoodCompatibleWithPet(f, activePet)) return false;
      return true;
    });
  }, [filterMode, petItems.foods, activePet]);

  const filteredToys = useMemo(() => {
    return PET_TOYS_CONFIG.filter(t => {
      const qty = petItems.toys[t.id] ?? 0;
      if (filterMode === 'owned' && qty <= 0) return false;
      if (filterMode === 'compatible' && !isToyCompatibleWithPet(t, activePet)) return false;
      return true;
    });
  }, [filterMode, petItems.toys, activePet]);

  const filteredAccessories = useMemo(() => {
    return PET_ACCESSORIES_CONFIG.filter(a => {
      const isOwned = petItems.ownedAccessoryIds.includes(a.id);
      if (filterMode === 'owned' && !isOwned) return false;
      if (filterMode === 'compatible' && !isAccessoryCompatibleWithPet(a, activePet)) return false;
      return true;
    });
  }, [filterMode, petItems.ownedAccessoryIds, activePet]);

  // Lighting themes by time of day
  const windowTheme =
    timeOfDay === 'night'
      ? { skyTop: '#1e293b', skyBot: '#334155', beam: 'rgba(186,214,255,0.12)', wallTint: 'rgba(30,41,59,0.22)' }
      : timeOfDay === 'sunset'
      ? { skyTop: '#f59e0b', skyBot: '#fbcfe8', beam: 'rgba(255,198,130,0.28)', wallTint: 'rgba(251,146,60,0.08)' }
      : { skyTop: '#bae6fd', skyBot: '#e0f2fe', beam: 'rgba(255,244,196,0.34)', wallTint: 'rgba(255,255,255,0)' };

  const renderRoomToyVisual = () => {
    if (!activeToy?.roomVisual) return null;
    switch (activeToy.roomVisual) {
      case 'bamboo':
        return (
          <g transform="translate(88, 128)">
            <rect x="8" y="34" width="38" height="8" rx="4" fill="#d9c3a3" stroke="#7a543e" strokeWidth="1.6" />
            <rect x="16" y="-8" width="8" height="44" rx="4" fill="#7cb342" stroke="#476b22" strokeWidth="1.6" />
            <rect x="30" y="6" width="8" height="30" rx="4" fill="#8bc34a" stroke="#476b22" strokeWidth="1.6" />
            <rect x="10" y="-12" width="22" height="7" rx="3" fill="#e6cfa8" stroke="#7a543e" strokeWidth="1.4" />
            <path d="M 16 -8 L 4 -18 M 34 6 L 44 -4" stroke="#558b2f" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'cattree':
        return (
          <g transform="translate(82, 122)">
            <rect x="10" y="36" width="44" height="10" rx="4" fill="#f3d5c1" stroke="#7a543e" strokeWidth="1.6" />
            <rect x="26" y="-6" width="12" height="44" fill="#d9b99b" stroke="#7a543e" strokeWidth="1.5" />
            <rect x="12" y="-12" width="40" height="9" rx="4" fill="#f8d6dc" stroke="#7a543e" strokeWidth="1.6" />
            <circle cx="32" cy="-16" r="6" fill="#fffaf2" stroke="#7a543e" strokeWidth="1.3" />
          </g>
        );
      case 'bathtub':
        return (
          <g transform="translate(92, 146)">
            <ellipse cx="26" cy="14" rx="28" ry="11" fill="#a7d8f0" stroke="#7a543e" strokeWidth="1.8" />
            <path d="M 0 14 Q 0 32 26 32 Q 52 32 52 14 Z" fill="#c9966b" stroke="#7a543e" strokeWidth="1.8" />
            <circle cx="18" cy="12" r="4" fill="#f59e0b" stroke="#92400e" strokeWidth="1" />
            <circle cx="32" cy="9" r="3.5" fill="rgba(255,255,255,0.85)" />
          </g>
        );
      case 'yarn':
        return (
          <g transform="translate(500, 174)">
            <circle cx="0" cy="0" r="10" fill="#f48fb1" stroke="#7a543e" strokeWidth="1.5" />
            <path d="M -7 -3 Q 0 6 7 -3 M -5 5 Q 2 -5 6 4" fill="none" stroke="#fce4ec" strokeWidth="1.5" />
          </g>
        );
      case 'ball':
        return (
          <g transform="translate(500, 174)">
            <circle cx="0" cy="0" r="9.5" fill="#bef264" stroke="#4d7c0f" strokeWidth="1.5" />
            <path d="M -7 -2 Q 0 4 7 -2" fill="none" stroke="#ffffff" strokeWidth="1.7" />
          </g>
        );
      case 'box':
        return (
          <g transform="translate(476, 152)">
            <rect x="0" y="6" width="38" height="24" rx="2" fill="#e5be93" stroke="#7a543e" strokeWidth="1.6" />
            <path d="M 0 6 L -8 -2 L 30 -2 L 38 6 Z" fill="#f0cfa8" stroke="#7a543e" strokeWidth="1.4" />
          </g>
        );
      case 'star':
        return (
          <g transform="translate(495, 118)">
            <circle cx="0" cy="0" r="22" fill="rgba(253,224,71,0.28)" />
            <path d="M 0 -14 L 4 -4 L 15 -4 L 6 3 L 9 13 L 0 7 L -9 13 L -6 3 L -15 -4 L -4 -4 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
          </g>
        );
      default:
        return (
          <g transform="translate(498, 172)">
            <text x="0" y="6" textAnchor="middle" fontSize="22">{activeToy.icon}</text>
          </g>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#f8efe3] flex flex-col overflow-hidden select-none">
      {/* ===== COMPACT TOP HUD ===== */}
      <div className="px-2.5 sm:px-4 py-2 bg-[#f5e3cc] border-b-2 border-[#d9b896] flex items-center justify-between gap-2 shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-xl bg-white border-2 border-[#c9a37d] text-[#64422a] font-black text-xs hover:bg-[#fff6eb] whitespace-nowrap shrink-0"
          >
            ← Nông trại
          </button>
          <div className="flex items-center gap-1.5 bg-white/88 px-2.5 py-1 rounded-xl border border-[#ddc0a0] shrink-0">
            <span className="text-base leading-none">{activePet.icon}</span>
            <div className="flex flex-col leading-none min-w-[92px]">
              <div className="flex items-center gap-1">
                <span className="font-black text-[#5d3d26] text-[11px] whitespace-nowrap">
                  {activePet.shortName} • Lv.{activeProgress.petLevel}
                </span>
                <span className={`text-[8.5px] font-black px-1 py-0.5 rounded border leading-none ${activeStageMeta.badgeClass}`}>
                  {activeStageMeta.shortLabel}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1">
                <div className="w-16 h-1.5 bg-[#ead8c2] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#f48fb1] to-[#fbbf24] transition-all duration-300"
                    style={{ width: `${petExpPct}%` }}
                  />
                </div>
                <span className="text-[8.5px] font-bold text-[#8c6747] tabular-nums">
                  {activeProgress.petExp}/{petExpNeeded}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stat pills */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-white border border-[#e0c3a5] text-[11px] font-black text-[#64422a] whitespace-nowrap shrink-0 tabular-nums">
            <span>🍖</span>
            <span>{hungerPct}%</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-white border border-[#e0c3a5] text-[11px] font-black text-[#64422a] whitespace-nowrap shrink-0 tabular-nums">
            <span>😊</span>
            <span>{happyPct}%</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-white border border-[#e0c3a5] text-[11px] font-black text-pink-700 whitespace-nowrap shrink-0 tabular-nums">
            <span>❤️</span>
            <span>{friendPct}</span>
          </div>
          <div
            className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-[10px] font-black text-emerald-900 whitespace-nowrap shrink-0"
            title={`Kỹ năng nội tại tăng theo cấp thú cưng (Chặn trộm: ${Math.round(effectiveBiteChance * 100)}%)`}
          >
            <span>{activePet.skill.icon}</span>
            <span>{scaledSkillLabel}</span>
          </div>
        </div>

        {/* Actions + wallet */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              soundService.playClick();
              setShowMiniGameMenu(true);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[#f08b7e] hover:bg-[#e57365] text-white border-2 border-[#be584b] font-black text-xs whitespace-nowrap shrink-0 shadow-[0_2px_0_#be584b] active:translate-y-0.5 transition cursor-pointer"
          >
            🎮 Chơi cùng bé
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-[11px] font-black text-amber-900 whitespace-nowrap shrink-0 tabular-nums">
            <span>🪙 {playerCoins.toLocaleString('vi-VN')}</span>
            <span>·</span>
            <span>💎 {playerGems}</span>
          </div>
        </div>
      </div>

      {/* ===== SINGLE COZY LIVING ROOM STAGE (ADORABLE HOME PASTEL) ===== */}
      <div
        className={`relative flex-1 min-h-[210px] overflow-hidden transition-all duration-300 ${
          drawerCollapsed ? 'h-full' : ''
        }`}
      >
        {/* Active skill pill for small screens */}
        <div className="md:hidden absolute top-2 left-2 z-10 px-2.5 py-1 rounded-xl bg-emerald-50/95 border border-emerald-300 text-[10px] font-black text-emerald-900 shadow-sm max-w-[75%] truncate">
          {activePet.skill.icon} {scaledSkillLabel}
        </div>

        {/* Toggle room fullscreen button */}
        <button
          type="button"
          onClick={() => setDrawerCollapsed(c => !c)}
          className="absolute top-2 right-2 z-10 px-2.5 py-1 rounded-xl bg-white/90 border border-[#d6b28d] text-[10px] font-black text-[#64422a] shadow-sm hover:bg-white whitespace-nowrap"
        >
          {drawerCollapsed ? '▲ Mở tủ đồ' : '▼ Xem full phòng'}
        </button>

        {/* Full-bleed cozy room SVG */}
        <svg viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="petWallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fdf6eb" />
              <stop offset="100%" stopColor="#f5e7d3" />
            </linearGradient>
            <linearGradient id="petFloorGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e3c099" />
              <stop offset="100%" stopColor="#cfa275" />
            </linearGradient>
            <linearGradient id="winSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={windowTheme.skyTop} />
              <stop offset="100%" stopColor={windowTheme.skyBot} />
            </linearGradient>
          </defs>

          {/* Back cream wall */}
          <rect x="0" y="0" width="640" height="148" fill="url(#petWallGrad)" />
          {/* Wainscoting wood trim */}
          <rect x="0" y="108" width="640" height="40" fill="#efe0c9" />
          <line x1="0" y1="108" x2="640" y2="108" stroke="#d9bc98" strokeWidth="2.5" />
          {[0, 64, 128, 192, 256, 320, 384, 448, 512, 576].map(x => (
            <line key={x} x1={x} y1="108" x2={x} y2="148" stroke="#e2caa8" strokeWidth="1.2" />
          ))}

          {/* Wood plank floor */}
          <rect x="0" y="148" width="640" height="92" fill="url(#petFloorGrad)" />
          <line x1="0" y1="148" x2="640" y2="148" stroke="#a67c52" strokeWidth="2.2" />
          {[168, 188, 210, 232].map(y => (
            <line key={y} x1="0" y1={y} x2="640" y2={y} stroke="#bc8f61" strokeWidth="1.1" opacity="0.65" />
          ))}

          {/* Sunlit window with day/sunset/night sky */}
          <g transform="translate(242, 18)">
            <rect x="-8" y="-6" width="172" height="98" rx="10" fill="#d9b48d" stroke="#7a543e" strokeWidth="2" />
            <rect x="0" y="2" width="156" height="82" rx="6" fill="url(#winSkyGrad)" stroke="#7a543e" strokeWidth="1.6" />
            {timeOfDay === 'night' && (
              <g>
                <circle cx="122" cy="24" r="10" fill="#fef3c7" />
                <circle cx="32" cy="22" r="2" fill="#ffffff" />
                <circle cx="56" cy="36" r="1.6" fill="#fef9c3" />
                <circle cx="94" cy="18" r="1.8" fill="#ffffff" />
              </g>
            )}
            {timeOfDay !== 'night' && (
              <g>
                <circle cx="124" cy="26" r="11" fill={timeOfDay === 'sunset' ? '#fef08a' : '#fde047'} opacity="0.9" />
                <ellipse cx="42" cy="34" rx="18" ry="8" fill="#ffffff" opacity="0.82" />
                <ellipse cx="56" cy="31" rx="12" ry="7" fill="#ffffff" opacity="0.82" />
              </g>
            )}
            {/* Window pane crossbars */}
            <line x1="78" y1="2" x2="78" y2="84" stroke="#e8ccb0" strokeWidth="5" />
            <line x1="0" y1="44" x2="156" y2="44" stroke="#e8ccb0" strokeWidth="5" />
            {/* Pastel curtains */}
            <path d="M -6 -2 Q 16 24 8 88 L -14 88 L -14 -2 Z" fill="#f7d6d8" stroke="#7a543e" strokeWidth="1.5" />
            <path d="M 162 -2 Q 140 24 148 88 L 170 88 L 170 -2 Z" fill="#f7d6d8" stroke="#7a543e" strokeWidth="1.5" />
            {/* Sill */}
            <rect x="-14" y="84" width="184" height="10" rx="4" fill="#ecd2b4" stroke="#7a543e" strokeWidth="1.8" />
          </g>

          {/* Angled Sunlight Beam across floor */}
          <polygon points="242,102 398,102 478,240 212,240" fill={windowTheme.beam} pointerEvents="none" />

          {/* Framed Cute Paw Art on left wall */}
          <g transform="translate(105, 34)">
            <rect x="0" y="0" width="52" height="58" rx="6" fill="#fffaf2" stroke="#b08968" strokeWidth="3.5" />
            <circle cx="26" cy="33" r="9" fill="#f4b6c2" />
            <circle cx="17" cy="21" r="4" fill="#f4b6c2" />
            <circle cx="26" cy="17" r="4" fill="#f4b6c2" />
            <circle cx="35" cy="21" r="4" fill="#f4b6c2" />
          </g>

          {/* Cute Wall Shelf + mini succulent on right wall */}
          <g transform="translate(472, 54)">
            <rect x="0" y="20" width="76" height="8" rx="3" fill="#c99c72" stroke="#7a543e" strokeWidth="1.6" />
            <rect x="12" y="2" width="18" height="18" rx="4" fill="#f6c1a7" stroke="#7a543e" strokeWidth="1.4" />
            <path d="M 21 2 C 15 -10 27 -10 21 2 M 16 2 C 8 -6 16 -8 18 0" fill="#81b29a" stroke="#3d6e58" strokeWidth="1.2" />
            <rect x="44" y="-6" width="10" height="26" rx="2" fill="#a8dadc" stroke="#457b9d" strokeWidth="1.3" />
            <rect x="56" y="0" width="10" height="20" rx="2" fill="#f9dcc4" stroke="#b07d62" strokeWidth="1.3" />
          </g>

          {/* Large cozy plants */}
          <g transform="translate(36, 118)">
            <ellipse cx="22" cy="40" rx="18" ry="6" fill="rgba(122,84,62,0.18)" />
            <path d="M 8 18 L 36 18 L 32 40 L 12 40 Z" fill="#e6a98a" stroke="#7a543e" strokeWidth="1.7" />
            <path d="M 22 18 C 4 -6 2 -24 22 -12 C 42 -24 40 -6 22 18 Z" fill="#7cb593" stroke="#3d6e58" strokeWidth="1.5" />
            <path d="M 22 16 C 6 10 -6 -6 10 -6 C 18 -6 20 8 22 16 Z" fill="#95c8a8" stroke="#3d6e58" strokeWidth="1.4" />
            <path d="M 22 16 C 38 10 50 -6 34 -6 C 26 -6 24 8 22 16 Z" fill="#95c8a8" stroke="#3d6e58" strokeWidth="1.4" />
          </g>

          <g transform="translate(566, 114)">
            <path d="M 8 22 L 36 22 L 32 44 L 12 44 Z" fill="#f1d3b3" stroke="#7a543e" strokeWidth="1.7" />
            <ellipse cx="22" cy="6" rx="18" ry="20" fill="#88bc9c" stroke="#3d6e58" strokeWidth="1.5" />
            <ellipse cx="14" cy="-2" rx="10" ry="12" fill="#a2d2b4" stroke="#3d6e58" strokeWidth="1.2" />
          </g>

          {/* Soft Round Customizable Rug in center */}
          {(() => {
            const rug = getPetRugPalette(petRugStyle);
            return (
              <g>
                <ellipse cx="320" cy="192" rx="126" ry="30" fill={rug.outerFill} stroke={rug.outerStroke} strokeWidth="3" />
                <ellipse cx="320" cy="192" rx="98" ry="21" fill={rug.innerFill} stroke={rug.innerStroke} strokeWidth="2" strokeDasharray="8 6" />
                {rug.pattern === 'check' && (
                  <g stroke="#e3aeb5" strokeWidth="1.5" opacity="0.65" pointerEvents="none">
                    <line x1="258" y1="184" x2="382" y2="184" />
                    <line x1="252" y1="196" x2="388" y2="196" />
                    <line x1="286" y1="176" x2="286" y2="208" />
                    <line x1="320" y1="173" x2="320" y2="211" />
                    <line x1="354" y1="176" x2="354" y2="208" />
                  </g>
                )}
                {rug.pattern === 'grass' && (
                  <g stroke="#4f8554" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" pointerEvents="none">
                    <path d="M276 190 l-3 -6 M276 190 l3 -5" />
                    <path d="M312 184 l-3 -6 M312 184 l3 -5" />
                    <path d="M352 195 l-3 -6 M352 195 l3 -5" />
                    <path d="M294 201 l-2 -5 M294 201 l3 -4" />
                    <path d="M336 202 l-2 -5 M336 202 l3 -4" />
                  </g>
                )}
              </g>
            );
          })()}

          {/* Plush Cushion Bed (left-center) */}
          <g transform="translate(154, 166)">
            <ellipse cx="34" cy="24" rx="40" ry="14" fill="rgba(122,84,62,0.16)" />
            <ellipse cx="34" cy="16" rx="38" ry="16" fill="#f2a6a6" stroke="#7a543e" strokeWidth="1.8" />
            <ellipse cx="34" cy="14" rx="28" ry="11" fill="#fff6eb" stroke="#d99494" strokeWidth="1.3" />
          </g>

          {/* Food & Water Bowls */}
          <g transform="translate(420, 178)">
            <path d="M -14 0 H 14 L 11 10 Q 0 13 -11 10 Z" fill="#ef7e6e" stroke="#7a543e" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="13" ry="4.5" fill={hungerPct > 20 ? '#9c6644' : '#e2e8f0'} stroke="#7a543e" strokeWidth="1.2" />
            <g transform="translate(34, 2)">
              <path d="M -13 0 H 13 L 10 9 Q 0 12 -10 9 Z" fill="#7cb5d9" stroke="#7a543e" strokeWidth="1.5" />
              <ellipse cx="0" cy="0" rx="12" ry="4" fill="#bae6fd" stroke="#7a543e" strokeWidth="1.1" />
            </g>
          </g>

          {/* Active Room Toy Visual */}
          {renderRoomToyVisual()}

          {/* Ambient night tint */}
          <rect x="0" y="0" width="640" height="240" fill={windowTheme.wallTint} pointerEvents="none" />
        </svg>

        {/* Roaming Interactive Pet */}
        <button
          type="button"
          onClick={handleTapPet}
          style={{ left: `${petX}%` }}
          className={`absolute bottom-[10%] sm:bottom-[12%] -translate-x-1/2 transition-all duration-[1400ms] ease-in-out cursor-pointer focus:outline-none ${
            isJumping ? '-translate-y-4' : ''
          }`}
          aria-label={`Vuốt ve ${activePet.name}`}
        >
          <PetSpriteArt
            breed={activePet}
            equippedIds={equippedIds}
            mood={petMood}
            growthStage={activeGrowthStage}
            facing={facing}
            className="w-[132px] h-[122px] sm:w-[166px] sm:h-[154px]"
          />
          {/* Floating Heart Burst */}
          {heartBurst.map(h => (
            <span
              key={h.id}
              className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs sm:text-sm font-black text-rose-500 whitespace-nowrap pointer-events-none animate-bounce drop-shadow"
            >
              {h.text}
            </span>
          ))}
        </button>

        {/* Subtle room status caption */}
        <div className="absolute bottom-2 left-2.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-[#dec3a4] text-[10px] font-bold text-[#7a543e] pointer-events-none">
          Chạm vào {activePet.shortName} để nựng • Chặn trộm: {Math.round(effectiveBiteChance * 100)}%
        </div>
      </div>

      {/* ===== BOTTOM 4-TAB DRAWER ===== */}
      {!drawerCollapsed && (
        <div className="h-[46%] sm:h-[47%] min-h-[205px] bg-[#fffaf2] border-t-[3px] border-[#d3ae88] flex flex-col shrink-0 shadow-[0_-6px_20px_rgba(122,84,62,0.12)]">
          {/* Drawer tabs + filters */}
          <div className="px-2.5 sm:px-4 py-1.5 bg-[#f7ead8] border-b border-[#e2c6a8] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0">
            <div className="flex items-center gap-1.5 shrink-0">
              {(
                [
                  { id: 'pets' as DrawerTab, label: 'Thú Cưng (30)', icon: '🐾' },
                  { id: 'foods' as DrawerTab, label: 'Đồ Ăn (20)', icon: '🍖' },
                  { id: 'toys' as DrawerTab, label: 'Đồ Chơi (20)', icon: '🧸' },
                  { id: 'accessories' as DrawerTab, label: 'Phụ Kiện (20)', icon: '🎀' },
                ]
              ).map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border-2 transition whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#f08b7e] text-white border-[#c25b4e] shadow-[0_2px_0_#c25b4e]'
                      : 'bg-white text-[#6c482d] border-[#e0c4a6] hover:bg-[#fff4e6]'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-2 py-1 rounded-lg text-[10px] font-black border whitespace-nowrap ${
                  filterMode === 'all' ? 'bg-[#7a543e] text-white border-[#5c3d2c]' : 'bg-white text-[#7a543e] border-[#dcc0a0]'
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('owned')}
                className={`px-2 py-1 rounded-lg text-[10px] font-black border whitespace-nowrap ${
                  filterMode === 'owned' ? 'bg-[#7a543e] text-white border-[#5c3d2c]' : 'bg-white text-[#7a543e] border-[#dcc0a0]'
                }`}
              >
                Đã sở hữu
              </button>
              {activeTab !== 'pets' && (
                <button
                  type="button"
                  onClick={() => setFilterMode('compatible')}
                  className={`px-2 py-1 rounded-lg text-[10px] font-black border whitespace-nowrap ${
                    filterMode === 'compatible' ? 'bg-emerald-600 text-white border-emerald-800' : 'bg-white text-emerald-800 border-emerald-300'
                  }`}
                >
                  Hợp loài
                </button>
              )}
            </div>
          </div>

          {/* Group sub-pills only on Pets tab */}
          {activeTab === 'pets' && (
            <div className="px-2.5 sm:px-4 py-1 bg-[#fdf4e8] border-b border-[#ebdcc7] flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
              <button
                type="button"
                onClick={() => setPetGroupFilter('all')}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-black border whitespace-nowrap shrink-0 ${
                  petGroupFilter === 'all'
                    ? 'bg-amber-200 text-amber-950 border-amber-500'
                    : 'bg-white text-[#7a543e] border-[#e4ccb2]'
                }`}
              >
                Tất cả (30)
              </button>
              {(Object.keys(PET_GROUP_META) as PetGroup[]).map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPetGroupFilter(g)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-black border whitespace-nowrap shrink-0 ${
                    petGroupFilter === g
                      ? 'bg-amber-200 text-amber-950 border-amber-500'
                      : 'bg-white text-[#7a543e] border-[#e4ccb2]'
                  }`}
                >
                  {PET_GROUP_META[g].icon} {PET_GROUP_META[g].label}
                </button>
              ))}
            </div>
          )}

          {/* Drawer Grid */}
          <div className="flex-1 overflow-y-auto p-2.5 sm:p-3">
            {/* TAB 1: THÚ CƯNG (30) */}
            {activeTab === 'pets' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                {filteredPets.map(p => {
                  const isOwned = ownedPets.includes(p.id);
                  const isActive = activePet.id === p.id;
                  const isExclusive = Boolean(p.exclusiveBadge);
                  const isExclusiveLocked = isExclusive && !isOwned;
                  const isLocked = !isOwned && !isExclusive && playerLevel < p.requiredLevel;
                  const rm = PET_RARITY_META[p.rarity];
                  const prog = petProgress[p.id];
                  const pLevel = prog?.petLevel ?? 1;
                  const pStage = prog?.growthStage ?? 'baby';
                  const pStageMeta = PET_GROWTH_STAGE_META[pStage];

                  return (
                    <div
                      key={p.id}
                      className={`rounded-2xl p-2 border-2 flex flex-col justify-between gap-1.5 transition ${
                        isActive
                          ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                          : isExclusive
                          ? 'bg-gradient-to-b from-purple-50 to-amber-50/70 border-purple-400 shadow-sm'
                          : isLocked
                          ? 'bg-stone-100 border-stone-300 opacity-75'
                          : `bg-white ${rm.borderClass}`
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        {isExclusive ? (
                          <span className="text-[8.5px] font-black px-1.5 py-0.5 rounded-md border bg-gradient-to-r from-purple-600 to-amber-500 text-white border-purple-700 whitespace-nowrap">
                            🏆 {p.exclusiveBadge === 'achievement' ? 'Thành Tựu' : 'Độc Quyền'}
                          </span>
                        ) : (
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${rm.badgeClass}`}>
                            {rm.label}
                          </span>
                        )}
                        {isOwned ? (
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${pStageMeta.badgeClass} tabular-nums`}>
                            Lv.{pLevel} • {pStageMeta.shortLabel}
                          </span>
                        ) : isExclusiveLocked ? (
                          <span className="text-[8.5px] font-black text-purple-700 whitespace-nowrap">
                            🔒 Độc Quyền
                          </span>
                        ) : (
                          <span className="text-[9px] font-black text-[#8c6747] tabular-nums">
                            Mở Lv.{p.requiredLevel}
                          </span>
                        )}
                      </div>

                      <div className={`h-[68px] flex items-center justify-center rounded-xl ${isExclusive ? 'bg-purple-100/50' : 'bg-[#fdf5e8]'}`}>
                        <PetSpriteArt
                          breed={p}
                          mood="normal"
                          growthStage={isOwned ? pStage : undefined}
                          width={72}
                          height={66}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="font-black text-[#5c3d26] text-[11px] truncate">{p.name}</div>
                        <div className="text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-1.5 py-0.5 mt-0.5 leading-tight line-clamp-2">
                          {p.skill.icon} {isOwned ? getScaledPetSkillLabel(p, pLevel) : p.skill.label}
                        </div>
                        {isExclusiveLocked && p.exclusiveHint && (
                          <div className="text-[8.5px] font-bold text-purple-800 bg-purple-100/80 border border-purple-200 rounded-md px-1.5 py-0.5 mt-0.5 leading-tight line-clamp-2">
                            {p.exclusiveHint}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={isActive || isLocked || isExclusiveLocked}
                        title={isExclusiveLocked ? (p.exclusiveHint ?? 'Vật phẩm độc quyền từ thành tựu') : undefined}
                        onClick={() => {
                          if (isExclusiveLocked) return;
                          const res = onAdoptOrSelectPet(p.id);
                          if (res.ok) {
                            onShowToast(
                              res.adopted ? `Đã đón ${p.name} về phòng!` : `Đã cho ${p.name} ra chơi!`,
                              'success'
                            );
                          } else {
                            onShowToast(res.reason ?? 'Chưa thể thực hiện!', 'error');
                          }
                        }}
                        className={`w-full py-1.5 rounded-xl text-[10px] font-black border transition whitespace-nowrap truncate px-1 ${
                          isActive
                            ? 'bg-emerald-600 text-white border-emerald-700 cursor-default'
                            : isOwned
                            ? 'bg-sky-500 hover:bg-sky-600 text-white border-sky-700'
                            : isExclusiveLocked
                            ? 'bg-purple-100 text-purple-700 border-purple-300 cursor-not-allowed'
                            : isLocked
                            ? 'bg-stone-200 text-stone-500 border-stone-300 cursor-not-allowed'
                            : 'bg-[#f4a261] hover:bg-[#e88e47] text-white border-[#c26f2f]'
                        }`}
                      >
                        {isActive
                          ? '✓ Đang ở phòng'
                          : isOwned
                          ? 'Cho ra phòng'
                          : isExclusiveLocked
                          ? '🔒 Nhận qua Thành Tựu'
                          : isLocked
                          ? `🔒 Cần Lv.${p.requiredLevel}`
                          : p.upgradeCostGems
                          ? `${p.upgradeCostCoins.toLocaleString('vi-VN')}🪙 + ${p.upgradeCostGems}💎`
                          : `${p.upgradeCostCoins.toLocaleString('vi-VN')} 🪙`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: ĐỒ ĂN */}
            {activeTab === 'foods' && (
              <div className="space-y-2">
                {onOpenFeedMill && (
                  <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-extrabold text-emerald-950">
                      🌾 Tự xay thức ăn tại <strong>Xưởng Thức Ăn</strong> để tiết kiệm Vàng & nhận thêm XP!
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onOpenFeedMill();
                      }}
                      className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-black border border-emerald-900 shadow-[0_2px_0_#064e3b] active:translate-y-0.5 cursor-pointer"
                    >
                      🌾 Mở Cối Xay
                    </button>
                  </div>
                )}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                {filteredFoods.map(f => {
                  const qty = petItems.foods[f.id] ?? 0;
                  const isFav = isFoodFavoriteForPet(f, activePet);
                  const isLocked = playerLevel < f.requiredLevel;
                  const rm = PET_RARITY_META[f.rarity];

                  return (
                    <div
                      key={f.id}
                      className={`rounded-2xl p-2 border-2 flex flex-col justify-between gap-1.5 ${
                        isFav ? 'bg-rose-50/70 border-rose-400' : `bg-white ${rm.borderClass}`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-2xl">{f.icon}</span>
                        <div className="flex flex-col items-end gap-0.5">
                          {isFav && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-500 text-white">
                              x1.5 ♥
                            </span>
                          )}
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#f5e6d3] text-[#64422a] tabular-nums">
                            Có: {qty}
                          </span>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-black text-[#5c3d26] text-[11px] truncate">{f.name}</div>
                        <div className="text-[9px] font-bold text-[#8c6747] mt-0.5">
                          +{f.hungerGain} no · +{Math.round(f.happinessGain * (isFav ? 1.5 : 1))} vui · +{Math.round(f.friendlinessGain * (isFav ? 1.5 : 1))}❤️
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {qty > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onBuyOrUseFood(f.id, 'use');
                              if (res.ok) {
                                if (res.petLeveledUp && res.petNewLevel) {
                                  spawnBurst(`🎉 Lên Lv.${res.petNewLevel}!`);
                                  onShowToast(
                                    `Bé ${activePet.shortName} đã lên Lv.${res.petNewLevel}! Kỹ năng đã tăng sức mạnh!`,
                                    'success'
                                  );
                                } else {
                                  spawnBurst(res.isFavorite ? '♥ x1.5!' : `😋 +${res.petExpGain ?? 0} XP bé`);
                                  onShowToast(
                                    `${res.isFavorite ? 'Món tủ x1.5! ' : ''}Đã cho ${activePet.shortName} ăn ${f.name}!${res.petExpGain ? ` (+${res.petExpGain} XP bé)` : ''}`,
                                    'success'
                                  );
                                }
                                window.setTimeout(() => setPetMood('normal'), 1200);
                              }
                            }}
                            className="flex-1 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black border border-emerald-700 whitespace-nowrap"
                          >
                            Cho ăn
                          </button>
                        )}
                        {f.craftOnly ? (
                          onOpenFeedMill ? (
                            <button
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                onOpenFeedMill();
                              }}
                              className="flex-1 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[10px] font-black border border-emerald-400 whitespace-nowrap cursor-pointer"
                            >
                              🌾 Xay ở Cối
                            </button>
                          ) : (
                            <span className="flex-1 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-[10px] font-black border border-emerald-300 text-center whitespace-nowrap">
                              🌾 Tự xay
                            </span>
                          )
                        ) : (
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => {
                            const res = onBuyOrUseFood(f.id, 'buy');
                            if (res.ok) {
                              setPetMood('happy');
                              if (res.petLeveledUp && res.petNewLevel) {
                                spawnBurst(`🎉 Lên Lv.${res.petNewLevel}!`);
                                onShowToast(
                                  `Bé ${activePet.shortName} đã lên Lv.${res.petNewLevel}! Kỹ năng đã tăng sức mạnh!`,
                                  'success'
                                );
                              } else {
                                spawnBurst(res.isFavorite ? '♥ x1.5!' : `😋 +${res.petExpGain ?? 0} XP bé`);
                                onShowToast(
                                  `Đã mua & cho ăn ${f.name}!${res.petExpGain ? ` (+${res.petExpGain} XP bé)` : ''}`,
                                  'success'
                                );
                              }
                              window.setTimeout(() => setPetMood('normal'), 1200);
                            } else {
                              onShowToast(res.reason ?? 'Chưa đủ tiền!', 'error');
                            }
                          }}
                          className={`flex-1 py-1.5 rounded-xl text-[10px] font-black border whitespace-nowrap ${
                            isLocked
                              ? 'bg-stone-200 text-stone-500 border-stone-300'
                              : 'bg-[#f4a261] hover:bg-[#e88e47] text-white border-[#c26f2f]'
                          }`}
                        >
                          {isLocked
                            ? `Lv.${f.requiredLevel}`
                            : f.buyPriceGems
                            ? `${f.buyPriceCoins}🪙+${f.buyPriceGems}💎`
                            : `${f.buyPriceCoins} 🪙`}
                        </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              </div>
            )}

            {/* TAB 3: ĐỒ CHƠI (20) */}
            {activeTab === 'toys' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                {filteredToys.map(t => {
                  const qty = petItems.toys[t.id] ?? 0;
                  const isFav = isToyFavoriteForPet(t, activePet);
                  const isLocked = playerLevel < t.requiredLevel;
                  const rm = PET_RARITY_META[t.rarity];

                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl p-2 border-2 flex flex-col justify-between gap-1.5 ${
                        isFav ? 'bg-amber-50/80 border-amber-400' : `bg-white ${rm.borderClass}`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-2xl">{t.icon}</span>
                        <div className="flex flex-col items-end gap-0.5">
                          {isFav && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-500 text-white">
                              x1.5 ♥
                            </span>
                          )}
                          {qty > 0 && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              Đã có
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-black text-[#5c3d26] text-[11px] truncate">{t.name}</div>
                        <div className="text-[9px] font-bold text-[#8c6747] mt-0.5">
                          +{Math.round(t.happinessGain * (isFav ? 1.5 : 1))} vui · +{Math.round(t.friendlinessGain * (isFav ? 1.5 : 1))}❤️
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isLocked && qty <= 0}
                        onClick={() => {
                          const mode = qty > 0 ? 'use' : 'buy';
                          const res = onBuyOrUseToy(t.id, mode);
                          if (res.ok) {
                            setIsJumping(true);
                            setPetMood('happy');
                            if (res.petLeveledUp && res.petNewLevel) {
                              spawnBurst(`🎉 Lên Lv.${res.petNewLevel}!`);
                              onShowToast(
                                `Bé ${activePet.shortName} đã lên Lv.${res.petNewLevel}!`,
                                'success'
                              );
                            } else {
                              spawnBurst(res.isFavorite ? '🎉 x1.5!' : `🎶 +${res.petExpGain ?? 0} XP bé`);
                              onShowToast(
                                mode === 'buy'
                                  ? `Đã mua & chơi ${t.name} cùng ${activePet.shortName}!`
                                  : `${activePet.shortName} đang chơi ${t.name}!`,
                                'success'
                              );
                            }
                            window.setTimeout(() => setIsJumping(false), 320);
                            window.setTimeout(() => setPetMood('normal'), 1300);
                          } else {
                            onShowToast(res.reason ?? 'Chưa thể mua!', 'error');
                          }
                        }}
                        className={`w-full py-1.5 rounded-xl text-[10px] font-black border whitespace-nowrap ${
                          qty > 0
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
                            : isLocked
                            ? 'bg-stone-200 text-stone-500 border-stone-300'
                            : 'bg-[#f4a261] hover:bg-[#e88e47] text-white border-[#c26f2f]'
                        }`}
                      >
                        {qty > 0
                          ? 'Chơi ngay'
                          : isLocked
                          ? `Lv.${t.requiredLevel}`
                          : t.buyPriceGems
                          ? `${t.buyPriceCoins}🪙+${t.buyPriceGems}💎`
                          : `${t.buyPriceCoins} 🪙`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 4: PHỤ KIỆN (20) */}
            {activeTab === 'accessories' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                {filteredAccessories.map(a => {
                  const isOwned = petItems.ownedAccessoryIds.includes(a.id);
                  const isEquipped = equippedIds.includes(a.id);
                  const isFav = isAccessoryFavoriteForPet(a, activePet);
                  const isLocked = !isOwned && playerLevel < a.requiredLevel;
                  const rm = PET_RARITY_META[a.rarity];

                  return (
                    <div
                      key={a.id}
                      className={`rounded-2xl p-2 border-2 flex flex-col justify-between gap-1.5 ${
                        isEquipped
                          ? 'bg-emerald-50 border-emerald-500'
                          : isFav
                          ? 'bg-pink-50/70 border-pink-400'
                          : `bg-white ${rm.borderClass}`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-2xl">{a.icon}</span>
                        <div className="flex flex-col items-end gap-0.5">
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#f5e6d3] text-[#7a543e]">
                            {PET_SLOT_LABEL[a.slot]}
                          </span>
                          {isFav && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-500 text-white">
                              x1.5 ♥
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-black text-[#5c3d26] text-[11px] truncate">{a.name}</div>
                        <div className="text-[9px] font-bold text-[#8c6747] mt-0.5">
                          +{a.friendlinessBonus}❤️{a.biteChanceBonus ? ` · +${Math.round(a.biteChanceBonus * 100)}% gác` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => {
                          const res = onBuyOrToggleAccessory(a.id, isOwned ? 'toggle' : 'buy');
                          if (res.ok) {
                            setPetMood('happy');
                            spawnBurst(isEquipped ? 'Đã tháo' : '✨ Xinh quá!');
                            window.setTimeout(() => setPetMood('normal'), 1000);
                            onShowToast(
                              isOwned
                                ? isEquipped
                                  ? `Đã tháo ${a.name}.`
                                  : `Đã mặc ${a.name} cho ${activePet.shortName}!`
                                : `Đã mua & mặc ${a.name}!`,
                              'success'
                            );
                          } else {
                            onShowToast(res.reason ?? 'Chưa thể mua!', 'error');
                          }
                        }}
                        className={`w-full py-1.5 rounded-xl text-[10px] font-black border whitespace-nowrap ${
                          isEquipped
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-800'
                            : isOwned
                            ? 'bg-sky-500 hover:bg-sky-600 text-white border-sky-700'
                            : isLocked
                            ? 'bg-stone-200 text-stone-500 border-stone-300'
                            : 'bg-[#f4a261] hover:bg-[#e88e47] text-white border-[#c26f2f]'
                        }`}
                      >
                        {isEquipped
                          ? '✓ Đang mặc'
                          : isOwned
                          ? 'Mặc lên'
                          : isLocked
                          ? `Lv.${a.requiredLevel}`
                          : a.buyPriceGems
                          ? `${a.buyPriceCoins}🪙+${a.buyPriceGems}💎`
                          : `${a.buyPriceCoins} 🪙`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Centered Mini-Game Selector Modal (never clipped by TopBar overflow-x-auto) */}
      {showMiniGameMenu && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
          onClick={() => setShowMiniGameMenu(false)}
        >
          <div
            className="w-full max-w-md bg-[#fffaf2] border-4 border-[#c69f7b] rounded-3xl shadow-2xl overflow-hidden animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-b from-[#fcead5] to-[#f4dec4] border-b-2 border-[#dfc2a4]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-2xl leading-none">🎮</span>
                <div className="min-w-0">
                  <h3 className="font-black text-base text-[#5c3d26] truncate">
                    Chơi cùng {activePet.shortName}
                  </h3>
                  <p className="text-[11px] font-bold text-[#8c6747]">
                    Thưởng Vàng, XP nông trại, XP thú cưng, Độ vui & Thân thiết
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMiniGameMenu(false)}
                className="w-8 h-8 rounded-full bg-white border-2 border-[#c9a37d] text-[#64422a] font-black hover:bg-rose-50 transition shrink-0"
                aria-label="Đóng bảng chọn trò chơi"
              >
                ✕
              </button>
            </div>

            <div className="p-4 flex flex-col gap-2.5">
              {(
                [
                  {
                    id: 'petting' as PetMiniGameId,
                    icon: '💖',
                    label: 'Vuốt ve & Nựng',
                    desc: 'Chạm giữ & xoa đúng vùng bé thích để tim bay — tránh khi bé lắc đầu!',
                    accent: 'from-pink-50 to-rose-50 border-pink-300 hover:border-pink-500',
                  },
                  {
                    id: 'nail_trim' as PetMiniGameId,
                    icon: '🎁',
                    label: 'Tìm Bóng Giấu Hộp',
                    desc: 'Theo dõi hộp giấu đồ chơi qua 3 vòng tráo vị trí!',
                    accent: 'from-amber-50 to-orange-50 border-amber-300 hover:border-amber-500',
                  },
                  {
                    id: 'bath' as PetMiniGameId,
                    icon: '🫧',
                    label: 'Tắm Bọt Xà Phòng',
                    desc: 'Kỳ sạch vết bùn trên người bé rồi xả nước sáng bóng!',
                    accent: 'from-sky-50 to-cyan-50 border-sky-300 hover:border-sky-500',
                  },
                ]
              ).map(g => {
                const remain = petMiniGameRemaining[g.id] ?? 0;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setShowMiniGameMenu(false);
                      setActiveMiniGame(g.id);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border-2 bg-gradient-to-r ${g.accent} shadow-sm active:translate-y-0.5 transition flex items-center gap-3`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white border border-[#e3c8ab] flex items-center justify-center text-2xl shrink-0 shadow-sm">
                      {g.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-sm text-[#5c3d26] truncate">{g.label}</span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white border border-[#dfc2a4] text-[#7a543e] tabular-nums shrink-0">
                          {remain}/3 lượt thưởng
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#7a543e] mt-0.5 leading-snug">
                        {g.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Upgraded 3 Mini-Games Modal */}
      {activeMiniGame && (
        <PetMiniGamesModal
          gameId={activeMiniGame}
          pet={activePet}
          equippedIds={equippedIds}
          growthStage={activeGrowthStage}
          remainingPlays={petMiniGameRemaining[activeMiniGame] ?? 0}
          onComplete={onCompleteMiniGame}
          onClose={() => setActiveMiniGame(null)}
        />
      )}
    </div>
  );
};
