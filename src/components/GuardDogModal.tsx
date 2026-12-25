import React, { useState, useEffect, useMemo } from 'react';
import {
  GuardDogState,
  PetMiniGameId,
  PetGrowthStage,
  PetProgressEntry,
  HouseDecorState,
  PetRoomDecorState,
  PetDecorItemConfig,
  PetRugStyle,
} from '../types/game';
import {
  PET_GROUP_META,
  PET_GROWTH_STAGE_META,
  PetItemsState,
  PetMiniGameDifficulty,
  PetMiniGameRank,
  createDefaultPetProgress,
  getPetExpForNextLevel,
  getPetSpecies,
  getScaledPetSkillLabel,
} from '../data/petsConfig';
import { PET_DECOR_CONFIG, RARITY_BADGES } from '../data/gameConfig';
import {
  MAX_PET_CUSTOM_NAME_LEN,
  MAX_ROOM_CUSTOM_NAME_LEN,
  PET_ROOM_CAPACITY,
  PetShopState,
  getOrCreatePetCustomization,
  getPetDisplayName,
  getPetRoomUnlockLevel,
  getRoomDisplayName,
  getUnlockedPetRoomCount,
  normalizePetRoomAssignments,
} from '../data/petShopConfig';
import { PetSpriteArt, PetMood } from './PetSpriteArt';
import { PetCustomLayers } from './PetShopModal';
import { PetMiniGamesModal } from './PetMiniGamesModal';
import { soundService } from '../services/sound';
import { getPetRugPalette } from '../data/decorationsConfig';

interface GuardDogModalProps {
  guardDog: GuardDogState;
  ownedPets: string[];
  petProgress?: Record<string, PetProgressEntry>;
  activePetId: string;
  mainPetId?: string | null;
  petItems: PetItemsState;
  petHappiness: number;
  houseDecor?: HouseDecorState;
  petRugStyle?: PetRugStyle;
  petFollowsOwner?: boolean;
  followingPetId?: string | null;
  guardingPetId?: string | null;
  petRoomAssignments?: Record<string, number>;
  petCustomNames?: Record<string, string>;
  roomCustomNames?: Record<number, string>;
  migrationNoticeCount?: number;
  petShop?: PetShopState;
  petRoomDecor?: PetRoomDecorState;
  playerCoins: number;
  playerGems: number;
  playerLevel: number;
  effectiveBiteChance: number;
  petMiniGameRemaining: Record<PetMiniGameId, number>;
  onAdoptOrSelectPet: (petId: string) => { ok: boolean; reason?: string; adopted?: boolean };
  onSetFollowingPet?: (petId: string | null) => { ok: boolean; reason?: string; clearedGuard?: boolean; followingPetId: string | null };
  onSetGuardingPet?: (petId: string | null) => { ok: boolean; reason?: string; clearedFollow?: boolean; guardingPetId: string | null };
  onAssignPetRoom?: (petId: string, roomNumber: number | null) => { ok: boolean; reason?: string; roomNumber: number | null };
  onSetPetCustomName?: (petId: string, rawName: string) => { ok: boolean; name: string; reset: boolean };
  onSetRoomCustomName?: (roomNumber: number, rawName: string) => { ok: boolean; name: string; reset: boolean };
  onConsumeMigrationNotice?: () => number;
  onBuyOrUseFood?: (foodId: string, mode: 'buy' | 'use') => { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; foodName?: string; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number };
  onBuyOrUseToy?: (toyId: string, mode: 'buy' | 'use') => { ok: boolean; reason?: string; isFavorite?: boolean; happinessGain?: number; friendlinessGain?: number; toyName?: string; petExpGain?: number; petLeveledUp?: boolean; petNewLevel?: number };
  onBuyOrToggleAccessory?: (accId: string, mode: 'buy' | 'toggle') => { ok: boolean; reason?: string; isFavorite?: boolean; accName?: string };
  onToggleFollowOwner?: () => boolean;
  onFeedFromTray?: () => {
    ok: boolean;
    reason?: string;
    foodName?: string;
    isFullDay?: boolean;
    happinessGain?: number;
    hungerGain?: number;
    petExpGain?: number;
    petLeveledUp?: boolean;
    petNewLevel?: number;
  };
  onBuyDecor?: (decorId: string) => { ok: boolean; reason?: string; item?: PetDecorItemConfig };
  onToggleDecor?: (decorId: string) => boolean;
  onOpenPetShop?: () => void;
  onOpenShopPets?: () => void;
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

const DECOR_SLOT_FILTERS: Array<{ id: 'all' | PetDecorItemConfig['slot']; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'bed', label: 'Sofa / Đệm' },
  { id: 'plant', label: 'Cây xanh' },
  { id: 'furniture', label: 'Nội thất' },
  { id: 'lighting', label: 'Đèn' },
  { id: 'rug', label: 'Thảm' },
  { id: 'wall', label: 'Treo tường' },
  { id: 'window', label: 'Cửa sổ' },
];

export const GuardDogModal: React.FC<GuardDogModalProps> = ({
  guardDog,
  ownedPets,
  petProgress = {},
  activePetId,
  mainPetId,
  petItems,
  petHappiness,
  petRugStyle = 'plain_cream',
  petFollowsOwner = false,
  followingPetId,
  guardingPetId,
  petRoomAssignments,
  petCustomNames,
  roomCustomNames,
  migrationNoticeCount = 0,
  petShop,
  petRoomDecor,
  playerCoins,
  playerGems,
  playerLevel,
  effectiveBiteChance,
  petMiniGameRemaining,
  onAdoptOrSelectPet,
  onSetFollowingPet,
  onSetGuardingPet,
  onAssignPetRoom,
  onSetPetCustomName,
  onSetRoomCustomName,
  onConsumeMigrationNotice,
  onToggleFollowOwner,
  onFeedFromTray,
  onBuyDecor,
  onToggleDecor,
  onOpenPetShop,
  onOpenShopPets,
  onPetTap,
  onCompleteMiniGame,
  onOpenFeedMill,
  onShowToast,
  onClose,
}) => {
  const [showDecorDrawer, setShowDecorDrawer] = useState(false);
  const [showManageDrawer, setShowManageDrawer] = useState(false);
  const [manageFilter, setManageFilter] = useState<'all' | 'in_room' | 'storage'>('all');
  const [selectedRoom, setSelectedRoom] = useState(1);
  const [decorSlotFilter, setDecorSlotFilter] = useState<'all' | PetDecorItemConfig['slot']>('all');
  const [activeMiniGame, setActiveMiniGame] = useState<PetMiniGameId | null>(null);
  const [showMiniGameMenu, setShowMiniGameMenu] = useState(false);

  // Inline rename state for rooms & pets
  const [editingRoom, setEditingRoom] = useState<number | null>(null);
  const [editingRoomDraft, setEditingRoomDraft] = useState('');
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [editingPetSource, setEditingPetSource] = useState<'header' | 'card' | null>(null);
  const [editingPetDraft, setEditingPetDraft] = useState('');

  // Room animation state for active & roaming pets
  const [petOffsets, setPetOffsets] = useState<Record<string, { x: number; y: number; facing: 'left' | 'right' }>>({});
  const [petMood, setPetMood] = useState<PetMood>('normal');
  const [heartBurst, setHeartBurst] = useState<{ id: number; petId: string; text: string }[]>([]);
  const [isJumping, setIsJumping] = useState(false);
  const [trayEating, setTrayEating] = useState(false);

  const timeOfDay = useMemo(() => getTimeOfDay(), []);
  const unlockedRooms = useMemo(() => getUnlockedPetRoomCount(playerLevel), [playerLevel]);
  const safeSelectedRoom = Math.max(1, Math.min(unlockedRooms, selectedRoom));

  const displayOwnedPets = useMemo(() => {
    const unique = Array.from(new Set(Array.isArray(ownedPets) ? ownedPets.filter(Boolean) : []));
    return unique.map(id => getPetSpecies(id));
  }, [ownedPets]);
  const hasAnyPet = displayOwnedPets.length > 0;

  const effectiveFollowingPetId =
    petFollowsOwner &&
    followingPetId &&
    displayOwnedPets.some(p => p.id === followingPetId)
      ? followingPetId
      : null;
  const effectiveGuardingPetId =
    guardingPetId && displayOwnedPets.some(p => p.id === guardingPetId)
      ? guardingPetId
      : null;

  const normalizedAssignments = useMemo(
    () =>
      normalizePetRoomAssignments(
        displayOwnedPets.map(p => p.id),
        petRoomAssignments,
        unlockedRooms
      ),
    [displayOwnedPets, petRoomAssignments, unlockedRooms]
  );

  const petsInSelectedRoom = useMemo(
    () => displayOwnedPets.filter(p => normalizedAssignments[p.id] === safeSelectedRoom),
    [displayOwnedPets, normalizedAssignments, safeSelectedRoom]
  );

  // Hide the pet currently following the owner from the room floor (prevents duplicate sprite!)
  const visiblePetsInRoom = useMemo(
    () => petsInSelectedRoom.filter(p => p.id !== effectiveFollowingPetId),
    [petsInSelectedRoom, effectiveFollowingPetId]
  );

  const roomCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const r of Object.values(normalizedAssignments)) {
      counts[r] = (counts[r] ?? 0) + 1;
    }
    return counts;
  }, [normalizedAssignments]);

  const getPetLabel = (pet: { id: string; name: string; shortName: string }, useShort = false) =>
    getPetDisplayName(pet.id, useShort ? pet.shortName : pet.name, petCustomNames);
  const getRoomLabel = (roomNum: number) => getRoomDisplayName(roomNum, roomCustomNames);

  // Notify once if a legacy save (>1 pet/room) was migrated automatically
  useEffect(() => {
    if (migrationNoticeCount > 0) {
      const consumed = onConsumeMigrationNotice ? onConsumeMigrationNotice() : migrationNoticeCount;
      if (consumed > 0) {
        onShowToast(
          `🏠 Nhà Thú Cưng đã nâng cấp 1 bé/phòng: giữ bé đầu tiên ở Phòng 1 và chuyển ${consumed} bé dư sang phòng trống hoặc Kho.`,
          'info'
        );
      }
    }
  }, [migrationNoticeCount, onConsumeMigrationNotice, onShowToast]);

  const storagePets = useMemo(
    () => displayOwnedPets.filter(p => !normalizedAssignments[p.id]),
    [displayOwnedPets, normalizedAssignments]
  );

  // Room 1 pet is always the Main Pet synced to the top info bar & follow toggle
  const room1PetId = useMemo(() => {
    for (const [pid, r] of Object.entries(normalizedAssignments)) {
      if (r === 1) return pid;
    }
    if (mainPetId && displayOwnedPets.some(p => p.id === mainPetId)) {
      return mainPetId;
    }
    return null;
  }, [normalizedAssignments, mainPetId, displayOwnedPets]);

  const followingPet = effectiveFollowingPetId ? getPetSpecies(effectiveFollowingPetId) : null;
  const guardingPet = effectiveGuardingPetId ? getPetSpecies(effectiveGuardingPetId) : null;

  const activePet = useMemo(() => getPetSpecies(activePetId || guardDog.breedId), [activePetId, guardDog.breedId]);
  const mainPet = useMemo(
    () => (room1PetId ? getPetSpecies(room1PetId) : activePet),
    [room1PetId, activePet]
  );
  const isMainPetInRoom1 = Boolean(room1PetId && mainPet.id === room1PetId);
  const isMainPetFollowing = mainPet.id === effectiveFollowingPetId;
  const mainProgress: PetProgressEntry = petProgress[mainPet.id] ?? createDefaultPetProgress();
  const mainGrowthStage: PetGrowthStage = mainProgress.growthStage ?? 'baby';
  const mainStageMeta = PET_GROWTH_STAGE_META[mainGrowthStage];
  const petExpNeeded = getPetExpForNextLevel(mainProgress.petLevel);
  const petExpPct = Math.min(100, Math.round((mainProgress.petExp / Math.max(1, petExpNeeded)) * 100));
  const scaledSkillLabel = useMemo(
    () => getScaledPetSkillLabel(mainPet, mainProgress.petLevel),
    [mainPet, mainProgress.petLevel]
  );
  const equippedIds = petItems.equippedAccessoryIds ?? guardDog.equippedAccessoryIds ?? [];

  const startRenameRoom = (roomNum: number) => {
    setEditingPetId(null);
    setEditingPetSource(null);
    setEditingRoom(roomNum);
    setEditingRoomDraft(roomCustomNames?.[roomNum] ?? '');
  };

  const commitRenameRoom = (roomNum: number) => {
    if (editingRoom !== roomNum) return;
    if (onSetRoomCustomName) {
      const res = onSetRoomCustomName(roomNum, editingRoomDraft);
      if (res.ok) {
        onShowToast(
          res.reset ? `Đã đặt lại tên mặc định: ${res.name}` : `Đã đổi tên thành "${res.name}"`,
          'success'
        );
      }
    }
    setEditingRoom(null);
  };

  const startRenamePet = (petId: string, source: 'header' | 'card') => {
    setEditingRoom(null);
    setEditingPetId(petId);
    setEditingPetSource(source);
    setEditingPetDraft(petCustomNames?.[petId] ?? '');
  };

  const commitRenamePet = (petId: string) => {
    if (editingPetId !== petId) return;
    if (onSetPetCustomName) {
      const res = onSetPetCustomName(petId, editingPetDraft);
      if (res.ok) {
        onShowToast(
          res.reset ? `Đã đặt lại tên mặc định: ${res.name}` : `Đã đặt tên bé là "${res.name}"`,
          'success'
        );
      }
    }
    setEditingPetId(null);
    setEditingPetSource(null);
  };

  const hungerPct = Math.max(0, Math.min(100, Math.round(guardDog.foodLevel ?? 0)));
  const happyPct = Math.max(0, Math.min(100, Math.round(petHappiness ?? 75)));
  const friendPct = Math.max(0, Math.min(100, Math.round(guardDog.friendliness ?? 40)));

  const totalFoodCount = useMemo(
    () => Object.values(petItems.foods ?? {}).reduce((sum, n) => sum + Math.max(0, Number(n) || 0), 0),
    [petItems.foods]
  );

  const decorOwned = petRoomDecor?.ownedIds ?? ['dec_pink_cushion'];
  const decorEquipped = petRoomDecor?.equippedBySlot ?? { bed: 'dec_pink_cushion' };

  const visibleDecorItems = useMemo(
    () =>
      decorSlotFilter === 'all'
        ? PET_DECOR_CONFIG
        : PET_DECOR_CONFIG.filter(d => d.slot === decorSlotFilter),
    [decorSlotFilter]
  );

  // Center single pet cleanly inside the active room (1 pet max per room)
  const basePositions = useMemo(() => {
    const map: Record<string, { x: number; y: number; facing: 'left' | 'right' }> = {};
    visiblePetsInRoom.forEach((p, idx) => {
      map[p.id] = {
        x: idx === 0 ? 50 : 35 + idx * 22,
        y: idx === 0 ? 19 : 22,
        facing: 'right',
      };
    });
    return map;
  }, [visiblePetsInRoom]);

  // Gentle roaming drift inside the room (only for visible pets not out following)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (activeMiniGame || visiblePetsInRoom.length === 0) return;
      setPetOffsets(prev => {
        const next: Record<string, { x: number; y: number; facing: 'left' | 'right' }> = { ...prev };
        const chosen = visiblePetsInRoom[Math.floor(Math.random() * visiblePetsInRoom.length)];
        if (!chosen) return prev;
        const base = basePositions[chosen.id] ?? { x: 45, y: 20, facing: 'right' };
        const old = prev[chosen.id] ?? base;
        const targetX = Math.max(15, Math.min(82, base.x + (Math.random() * 8 - 4)));
        const targetY = Math.max(13, Math.min(30, base.y + (Math.random() * 4 - 2)));
        next[chosen.id] = {
          x: targetX,
          y: targetY,
          facing: targetX < old.x ? 'left' : 'right',
        };
        return next;
      });
    }, 3800);
    return () => window.clearInterval(timer);
  }, [activeMiniGame, visiblePetsInRoom, basePositions]);

  const spawnBurst = (petId: string, text: string) => {
    const id = Date.now() + Math.random();
    setHeartBurst(prev => [...prev.slice(-6), { id, petId, text }]);
    window.setTimeout(() => {
      setHeartBurst(prev => prev.filter(h => h.id !== id));
    }, 950);
  };

  const handleTapPetInRoom = (petId: string) => {
    try {
      soundService.playClick();
    } catch {
      // ignore
    }
    if (petId !== activePet.id) {
      const sw = onAdoptOrSelectPet(petId);
      const clicked = getPetSpecies(petId);
      if (sw.ok) {
        spawnBurst(petId, '🐾 Xin chào!');
        onShowToast(`Đang chơi cùng ${getPetLabel(clicked)}!`, 'info');
      }
      return;
    }
    setIsJumping(true);
    setPetMood('happy');
    const res = onPetTap();
    const tappedLabel = getPetLabel(activePet, true);
    if (res.petLeveledUp && res.petNewLevel) {
      spawnBurst(petId, `🎉 Lên Lv.${res.petNewLevel}!`);
      onShowToast(`Bé ${tappedLabel} đã lên Lv.${res.petNewLevel}! Kỹ năng mạnh hơn rồi!`, 'success');
    } else if (res.petExpGain && res.petExpGain > 0) {
      spawnBurst(petId, `❤️ +1 · +${res.petExpGain} XP`);
    } else {
      spawnBurst(petId, '❤️ +1');
    }
    window.setTimeout(() => setIsJumping(false), 320);
    window.setTimeout(() => setPetMood('normal'), 1100);
  };

  const handleFeedTray = () => {
    if (!hasAnyPet) {
      soundService.playClick();
      onShowToast('Chưa có thú cưng! Hãy mua bé đầu tiên ở Shop trước nhé.', 'info');
      return;
    }
    if (!onFeedFromTray) return;
    soundService.playClick();
    const res = onFeedFromTray();
    if (!res.ok) {
      onShowToast(res.reason ?? 'Khay thức ăn đang trống!', 'error');
      return;
    }
    setTrayEating(true);
    setPetMood('happy');
    setIsJumping(true);
    const fedLabel = getPetLabel(mainPet, true);
    if (res.petLeveledUp && res.petNewLevel) {
      spawnBurst(activePet.id, `🎉 Lên Lv.${res.petNewLevel}!`);
      onShowToast(
        `Đã cho ${fedLabel} ăn ${res.foodName} và lên Lv.${res.petNewLevel}!`,
        'success'
      );
    } else {
      spawnBurst(
        activePet.id,
        res.isFullDay ? '🍽️ No cả ngày!' : `😋 +${res.hungerGain ?? 30} no`
      );
      onShowToast(
        `Đã cho ${fedLabel} ăn ${res.foodName}${res.isFullDay ? ' (no cả ngày!)' : ' (no ngắn hạn)'}${res.petExpGain ? ` · +${res.petExpGain} XP bé` : ''}!`,
        'success'
      );
    }
    window.setTimeout(() => setIsJumping(false), 350);
    window.setTimeout(() => setTrayEating(false), 1200);
    window.setTimeout(() => setPetMood('normal'), 1400);
  };

  // Lighting themes by time of day
  const windowTheme =
    timeOfDay === 'night'
      ? { skyTop: '#1e293b', skyBot: '#334155', beam: 'rgba(186,214,255,0.12)', wallTint: 'rgba(30,41,59,0.22)' }
      : timeOfDay === 'sunset'
      ? { skyTop: '#f59e0b', skyBot: '#fbcfe8', beam: 'rgba(255,198,130,0.28)', wallTint: 'rgba(251,146,60,0.08)' }
      : { skyTop: '#bae6fd', skyBot: '#e0f2fe', beam: 'rgba(255,244,196,0.34)', wallTint: 'rgba(255,255,255,0)' };

  const activeDecorBed = decorEquipped.bed ? PET_DECOR_CONFIG.find(d => d.id === decorEquipped.bed) : undefined;
  const activeDecorPlant = decorEquipped.plant ? PET_DECOR_CONFIG.find(d => d.id === decorEquipped.plant) : undefined;
  const activeDecorLight = decorEquipped.lighting ? PET_DECOR_CONFIG.find(d => d.id === decorEquipped.lighting) : undefined;
  const activeDecorWall = decorEquipped.wall ? PET_DECOR_CONFIG.find(d => d.id === decorEquipped.wall) : undefined;
  const activeDecorFurniture = decorEquipped.furniture ? PET_DECOR_CONFIG.find(d => d.id === decorEquipped.furniture) : undefined;
  const equippedDecorCount = Object.values(decorEquipped).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-[60] bg-[#f8efe3] flex flex-col overflow-hidden select-none">
      {/* ===== COMPACT TOP HUD ===== */}
      <div className="px-2.5 sm:px-4 py-2 bg-[#f5e3cc] border-b-2 border-[#d9b896] flex items-center justify-between gap-2 shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-xl bg-white border-2 border-[#c9a37d] text-[#64422a] font-black text-xs hover:bg-[#fff6eb] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ← Nông trại
          </button>
          {hasAnyPet ? (
            <div className="flex items-center gap-1.5 bg-white/90 px-2.5 py-1 rounded-xl border border-[#ddc0a0] shrink-0">
              <span className="text-base leading-none">{mainPet.icon}</span>
              <div className="flex flex-col leading-none min-w-[104px]">
                <div className="flex items-center gap-1">
                  {editingPetSource === 'header' && editingPetId === mainPet.id ? (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        commitRenamePet(mainPet.id);
                      }}
                      className="flex items-center gap-0.5"
                    >
                      <input
                        autoFocus
                        type="text"
                        maxLength={MAX_PET_CUSTOM_NAME_LEN}
                        value={editingPetDraft}
                        onChange={e => setEditingPetDraft(e.target.value)}
                        onBlur={() => commitRenamePet(mainPet.id)}
                        onKeyDown={e => {
                          if (e.key === 'Escape') {
                            setEditingPetId(null);
                            setEditingPetSource(null);
                          }
                        }}
                        placeholder={mainPet.shortName}
                        className="w-24 px-1 py-0.5 text-[10.5px] font-black text-[#5d3d26] bg-[#fffaf2] border border-[#c9a37d] rounded outline-none"
                      />
                      <button
                        type="submit"
                        onMouseDown={e => e.preventDefault()}
                        className="px-1 py-0.5 text-[9.5px] font-black bg-emerald-600 text-white rounded cursor-pointer"
                        title="Lưu tên (để trống để về mặc định)"
                      >
                        ✓
                      </button>
                    </form>
                  ) : (
                    <>
                      <span className="font-black text-[#5d3d26] text-[11px] whitespace-nowrap max-w-[125px] truncate">
                        {isMainPetInRoom1 ? '★ ' : ''}{getPetLabel(mainPet, true)} • Lv.{mainProgress.petLevel}
                      </span>
                      {onSetPetCustomName && (
                        <button
                          type="button"
                          onClick={() => startRenamePet(mainPet.id, 'header')}
                          className="text-[10px] opacity-70 hover:opacity-100 leading-none cursor-pointer px-0.5"
                          title="Đổi tên thú cưng"
                          aria-label={`Đổi tên ${getPetLabel(mainPet, true)}`}
                        >
                          ✏️
                        </button>
                      )}
                    </>
                  )}
                  <span className={`text-[8.5px] font-black px-1 py-0.5 rounded border leading-none ${mainStageMeta.badgeClass}`}>
                    {mainStageMeta.shortLabel}
                  </span>
                  {isMainPetInRoom1 && (
                    <span className="hidden md:inline text-[8.5px] font-black px-1 py-0.5 rounded bg-amber-100 border border-amber-400 text-amber-900 leading-none whitespace-nowrap">
                      Chính
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <div className="w-16 h-1.5 bg-[#ead8c2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#f48fb1] to-[#fbbf24] transition-all duration-300"
                      style={{ width: `${petExpPct}%` }}
                    />
                  </div>
                  <span className="text-[8.5px] font-bold text-[#8c6747] tabular-nums">
                    {mainProgress.petExp}/{petExpNeeded}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-white/90 px-2.5 py-1.5 rounded-xl border border-dashed border-[#c9a37d] shrink-0">
              <span className="text-sm leading-none">🐾</span>
              <span className="font-black text-[#7a543e] text-[11px] whitespace-nowrap">
                Chưa có thú cưng (0/{PET_ROOM_CAPACITY})
              </span>
            </div>
          )}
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
          {hasAnyPet && (
            <div className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-[10px] font-black text-emerald-900 whitespace-nowrap shrink-0">
              <span>{mainPet.skill.icon}</span>
              <span>{scaledSkillLabel}</span>
            </div>
          )}
        </div>

        {/* Primary Controls: Follow Toggle (or Shop Prompt if empty), Roles/Rooms, Decor, Pet Shop, Mini-games */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!hasAnyPet ? (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                if (onOpenShopPets) {
                  onOpenShopPets();
                } else {
                  onShowToast('Hãy ghé Cửa hàng → mục Thú cưng để mua bé đầu tiên nhé!', 'info');
                }
              }}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 whitespace-nowrap shrink-0 transition flex items-center gap-1.5 cursor-pointer bg-amber-400 hover:bg-amber-300 text-amber-950 border-amber-800 shadow-[0_2px_0_#78350f]"
              title="Chưa có thú cưng — Mở Shop để mua bé đầu tiên rồi xếp vào Phòng 1"
            >
              <span>🛒</span>
              <span className="hidden sm:inline">Mua thú để Theo chủ</span>
            </button>
          ) : (
            (onSetFollowingPet || onToggleFollowOwner) && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  if (!room1PetId) {
                    onShowToast('Hãy xếp 1 bé vào Phòng 1 (Pet chính) trước khi bật Theo chủ!', 'info');
                    setShowManageDrawer(true);
                    setShowDecorDrawer(false);
                    return;
                  }
                  const label = getPetLabel(mainPet, true);
                  if (onSetFollowingPet) {
                    const target = isMainPetFollowing ? null : mainPet.id;
                    const res = onSetFollowingPet(target);
                    if (!res.ok) {
                      onShowToast(res.reason ?? 'Không thể đổi trạng thái dắt đi dạo!', 'error');
                      return;
                    }
                    if (target === null) {
                      onShowToast(`🏠 Đã thu ${label} về nhà thú cưng.`, 'info');
                    } else if (res.clearedGuard) {
                      onShowToast(
                        `🐕‍🦺 ${label} chuyển sang bám theo bạn (đã tự gỡ vai trò Giữ nhà).`,
                        'info'
                      );
                    } else {
                      onShowToast(`🐕‍🦺 ${label} đang đi cùng bạn trên bản đồ!`, 'success');
                    }
                  } else if (onToggleFollowOwner) {
                    const next = onToggleFollowOwner();
                    onShowToast(
                      next
                        ? `🐾 ${label} sẽ bám theo bạn trên bản đồ nông trại!`
                        : `🏠 ${label} sẽ nghỉ ngơi trong nhà thú cưng.`,
                      'info'
                    );
                  }
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 whitespace-nowrap shrink-0 transition flex items-center gap-1.5 cursor-pointer ${
                  isMainPetFollowing
                    ? 'bg-emerald-500 text-white border-emerald-800 shadow-[0_2px_0_#065f46]'
                    : 'bg-white text-[#6c482d] border-[#c9a37d] hover:bg-[#fff6eb]'
                }`}
                title="Bật/Tắt Pet chính (Phòng 1) đi dạo / bám theo chủ trên bản đồ"
              >
                <span>{isMainPetFollowing ? '🐕‍🦺' : '🏠'}</span>
                <span className="hidden sm:inline">{isMainPetFollowing ? 'Đang đi dạo' : 'Theo chủ'}</span>
                <span className={`px-1.5 py-0.2 rounded-md text-[9.5px] font-black ${isMainPetFollowing ? 'bg-white/25 text-white' : 'bg-stone-200 text-stone-700'}`}>
                  {isMainPetFollowing ? 'BẬT' : 'TẮT'}
                </span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowManageDrawer(v => {
                const next = !v;
                if (next) setShowDecorDrawer(false);
                return next;
              });
            }}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 whitespace-nowrap shrink-0 transition cursor-pointer ${
              showManageDrawer
                ? 'bg-[#7a543e] text-white border-[#5c3d2c] shadow-[0_2px_0_#4a3022]'
                : 'bg-[#fff7e6] text-[#64422a] border-[#c9a37d] hover:bg-amber-100'
            }`}
          >
            📦 Kho & Vai trò{storagePets.length > 0 ? ` (${storagePets.length})` : ''}
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowDecorDrawer(v => {
                const next = !v;
                if (next) setShowManageDrawer(false);
                return next;
              });
            }}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 whitespace-nowrap shrink-0 transition cursor-pointer ${
              showDecorDrawer
                ? 'bg-amber-600 text-white border-amber-900 shadow-[0_2px_0_#78350f]'
                : 'bg-[#fff7e6] text-[#64422a] border-[#c9a37d] hover:bg-amber-100'
            }`}
          >
            🛋️ Trang trí ({equippedDecorCount})
          </button>

          {onOpenPetShop && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenPetShop();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-pink-400 to-rose-500 hover:brightness-105 text-white border-2 border-rose-900 font-black text-[11px] whitespace-nowrap shrink-0 shadow-[0_2px_0_#881337] active:translate-y-0.5 cursor-pointer"
            >
              🛍️ Pet Shop
            </button>
          )}

          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              soundService.playClick();
              if (!hasAnyPet) {
                onShowToast('Chưa có thú cưng! Hãy ghé Shop mua bé đầu tiên để chơi cùng nhé.', 'info');
                return;
              }
              setShowMiniGameMenu(true);
            }}
            className={`px-2.5 py-1.5 rounded-xl font-black text-[11px] whitespace-nowrap shrink-0 transition cursor-pointer ${
              hasAnyPet
                ? 'bg-[#f08b7e] hover:bg-[#e57365] text-white border-2 border-[#be584b] shadow-[0_2px_0_#be584b] active:translate-y-0.5'
                : 'bg-stone-200 text-stone-500 border-2 border-stone-300'
            }`}
          >
            🎮 Chơi cùng bé
          </button>

          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-[11px] font-black text-amber-900 whitespace-nowrap shrink-0 tabular-nums">
            <span>🪙 {playerCoins.toLocaleString('vi-VN')}</span>
            <span>·</span>
            <span>💎 {playerGems}</span>
          </div>
        </div>
      </div>

      {/* ===== FULL COZY LIVING ROOM STAGE (ALL OWNED PETS + INTERACTIVE FOOD TRAY) ===== */}
      <div className="relative flex-1 min-h-[260px] overflow-hidden">
        {/* Room Tabs & Quick Action Chips (top-left) */}
        <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1.5 max-w-[70%]">
          <div className="flex items-center gap-1 flex-wrap">
            {Array.from({ length: unlockedRooms }, (_, idx) => {
              const roomNum = idx + 1;
              const isSelected = safeSelectedRoom === roomNum;
              const occ = roomCounts[roomNum] ?? 0;
              const isEditingThisRoom = editingRoom === roomNum;
              const roomLabel = getRoomLabel(roomNum);
              return (
                <div
                  key={roomNum}
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-xl border shadow-sm transition whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#7a543e] text-white border-[#5c3d2c]'
                      : 'bg-white/92 text-[#64422a] border-[#d6b28d] hover:bg-[#fff6eb]'
                  }`}
                >
                  {isEditingThisRoom ? (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        commitRenameRoom(roomNum);
                      }}
                      className="inline-flex items-center gap-1 px-0.5 py-0.5"
                    >
                      <input
                        autoFocus
                        type="text"
                        maxLength={MAX_ROOM_CUSTOM_NAME_LEN}
                        value={editingRoomDraft}
                        onChange={e => setEditingRoomDraft(e.target.value)}
                        onBlur={() => commitRenameRoom(roomNum)}
                        onKeyDown={e => {
                          if (e.key === 'Escape') setEditingRoom(null);
                        }}
                        placeholder={`Phòng ${roomNum}`}
                        className="w-24 px-1 py-0.5 text-[10px] font-black text-[#5c3d26] bg-[#fffaf2] border border-[#c9a37d] rounded outline-none"
                      />
                      <button
                        type="submit"
                        onMouseDown={e => e.preventDefault()}
                        className="px-1 py-0.5 text-[9.5px] font-black bg-emerald-600 text-white rounded cursor-pointer"
                        title="Lưu tên phòng (để trống để về mặc định)"
                      >
                        ✓
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSelectedRoom(roomNum);
                        }}
                        className="px-1 py-0.5 text-[10.5px] font-black cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
                        title={roomNum === 1 ? 'Phòng 1 — Pet chính' : roomLabel}
                      >
                        <span>{roomNum === 1 ? '★' : '🏠'}</span>
                        <span>{roomLabel}</span>
                        <span className={`text-[9.5px] font-black px-1 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-[#f4e6d2] text-[#64422a]'}`}>
                          {occ}/{PET_ROOM_CAPACITY}
                        </span>
                      </button>
                      {onSetRoomCustomName && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            soundService.playClick();
                            startRenameRoom(roomNum);
                          }}
                          className="text-[9.5px] opacity-75 hover:opacity-100 px-0.5 cursor-pointer"
                          title={`Đổi tên ${roomLabel}`}
                          aria-label={`Đổi tên ${roomLabel}`}
                        >
                          ✏️
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onShowToast(
                  `Đạt Cấp ${getPetRoomUnlockLevel(unlockedRooms + 1)} để mở Phòng ${unlockedRooms + 1} (cứ mỗi +10 cấp mở thêm 1 phòng, tối đa 1 bé/phòng)!`,
                  'info'
                );
              }}
              className="px-2 py-1 rounded-xl text-[10px] font-black border border-dashed border-[#bfa080] bg-stone-100/90 text-stone-600 cursor-pointer whitespace-nowrap"
              title="Cứ mỗi +10 cấp mở thêm 1 phòng mới (1 bé/phòng)"
            >
              🔒 Phòng {unlockedRooms + 1} · Lv.{getPetRoomUnlockLevel(unlockedRooms + 1)}
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {followingPet && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/95 border border-emerald-800 text-[10px] font-black text-white shadow-sm whitespace-nowrap">
                {followingPet.icon} {getPetLabel(followingPet, true)}: Đang đi cùng bạn
              </span>
            )}
            {onOpenShopPets && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onOpenShopPets();
                }}
                className="px-2 py-0.5 rounded-xl bg-amber-100/95 hover:bg-amber-200 border border-amber-500 text-[10px] font-black text-amber-950 shadow-sm cursor-pointer"
              >
                🛒 Shop thú & hạt
              </button>
            )}
            {onOpenFeedMill && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onOpenFeedMill();
                }}
                className="px-2 py-0.5 rounded-xl bg-emerald-100/95 hover:bg-emerald-200 border border-emerald-500 text-[10px] font-black text-emerald-950 shadow-sm cursor-pointer"
              >
                🌾 Thức ăn cả ngày
              </button>
            )}
          </div>
        </div>

        {/* Active Guard & Role info pill (top-right) */}
        <div className="hidden sm:flex absolute top-2.5 right-2.5 z-20 items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/92 border border-[#d6b28d] text-[10.5px] font-bold text-[#64422a] shadow-sm">
          <span>🛡️</span>
          <span>
            {guardingPet
              ? `Giữ nhà: ${getPetLabel(guardingPet, true)} (${Math.round(effectiveBiteChance * 100)}%)`
              : 'Chưa có bé giữ nhà'}
          </span>
          <span className="text-[#d6b28d]">|</span>
          <span>
            {hasAnyPet
              ? `${PET_GROUP_META[mainPet.group]?.icon ?? '🐾'} ${getPetLabel(mainPet, true)}`
              : '🐾 Chưa có pet'}
          </span>
        </div>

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
            <line x1="78" y1="2" x2="78" y2="84" stroke="#e8ccb0" strokeWidth="5" />
            <line x1="0" y1="44" x2="156" y2="44" stroke="#e8ccb0" strokeWidth="5" />
            <path d="M -6 -2 Q 16 24 8 88 L -14 88 L -14 -2 Z" fill="#f7d6d8" stroke="#7a543e" strokeWidth="1.5" />
            <path d="M 162 -2 Q 140 24 148 88 L 170 88 L 170 -2 Z" fill="#f7d6d8" stroke="#7a543e" strokeWidth="1.5" />
            <rect x="-14" y="84" width="184" height="10" rx="4" fill="#ecd2b4" stroke="#7a543e" strokeWidth="1.8" />
          </g>

          {/* Angled Sunlight Beam across floor */}
          <polygon points="242,102 398,102 478,240 212,240" fill={windowTheme.beam} pointerEvents="none" />

          {/* Wall decor slot visual */}
          <g transform="translate(105, 34)">
            <rect x="0" y="0" width="52" height="58" rx="6" fill="#fffaf2" stroke="#b08968" strokeWidth="3.5" />
            {activeDecorWall ? (
              <text x="26" y="38" textAnchor="middle" fontSize="26">{activeDecorWall.icon}</text>
            ) : (
              <>
                <circle cx="26" cy="33" r="9" fill="#f4b6c2" />
                <circle cx="17" cy="21" r="4" fill="#f4b6c2" />
                <circle cx="26" cy="17" r="4" fill="#f4b6c2" />
                <circle cx="35" cy="21" r="4" fill="#f4b6c2" />
              </>
            )}
          </g>

          {/* Wall Shelf & Lighting Decor */}
          <g transform="translate(472, 54)">
            <rect x="0" y="20" width="76" height="8" rx="3" fill="#c99c72" stroke="#7a543e" strokeWidth="1.6" />
            <rect x="12" y="2" width="18" height="18" rx="4" fill="#f6c1a7" stroke="#7a543e" strokeWidth="1.4" />
            <path d="M 21 2 C 15 -10 27 -10 21 2 M 16 2 C 8 -6 16 -8 18 0" fill="#81b29a" stroke="#3d6e58" strokeWidth="1.2" />
            <rect x="44" y="-6" width="10" height="26" rx="2" fill="#a8dadc" stroke="#457b9d" strokeWidth="1.3" />
            <rect x="56" y="0" width="10" height="20" rx="2" fill="#f9dcc4" stroke="#b07d62" strokeWidth="1.3" />
            {activeDecorLight && (
              <g transform="translate(38, -22)">
                <circle cx="0" cy="0" r="16" fill="rgba(253,224,71,0.3)" />
                <text x="0" y="6" textAnchor="middle" fontSize="20">{activeDecorLight.icon}</text>
              </g>
            )}
          </g>

          {/* Plant decor (left) */}
          <g transform="translate(36, 118)">
            <ellipse cx="22" cy="40" rx="18" ry="6" fill="rgba(122,84,62,0.18)" />
            <path d="M 8 18 L 36 18 L 32 40 L 12 40 Z" fill="#e6a98a" stroke="#7a543e" strokeWidth="1.7" />
            {activeDecorPlant ? (
              <text x="22" y="14" textAnchor="middle" fontSize="34">{activeDecorPlant.icon}</text>
            ) : (
              <>
                <path d="M 22 18 C 4 -6 2 -24 22 -12 C 42 -24 40 -6 22 18 Z" fill="#7cb593" stroke="#3d6e58" strokeWidth="1.5" />
                <path d="M 22 16 C 6 10 -6 -6 10 -6 C 18 -6 20 8 22 16 Z" fill="#95c8a8" stroke="#3d6e58" strokeWidth="1.4" />
                <path d="M 22 16 C 38 10 50 -6 34 -6 C 26 -6 24 8 22 16 Z" fill="#95c8a8" stroke="#3d6e58" strokeWidth="1.4" />
              </>
            )}
          </g>

          {/* Right furniture / plant accent */}
          <g transform="translate(566, 114)">
            {activeDecorFurniture ? (
              <text x="22" y="34" textAnchor="middle" fontSize="36">{activeDecorFurniture.icon}</text>
            ) : (
              <>
                <path d="M 8 22 L 36 22 L 32 44 L 12 44 Z" fill="#f1d3b3" stroke="#7a543e" strokeWidth="1.7" />
                <ellipse cx="22" cy="6" rx="18" ry="20" fill="#88bc9c" stroke="#3d6e58" strokeWidth="1.5" />
                <ellipse cx="14" cy="-2" rx="10" ry="12" fill="#a2d2b4" stroke="#3d6e58" strokeWidth="1.2" />
              </>
            )}
          </g>

          {/* Soft Round Customizable Rug in center */}
          {(() => {
            const rug = getPetRugPalette(petRugStyle);
            return (
              <g>
                <ellipse cx="320" cy="192" rx="150" ry="34" fill={rug.outerFill} stroke={rug.outerStroke} strokeWidth="3" />
                <ellipse cx="320" cy="192" rx="116" ry="24" fill={rug.innerFill} stroke={rug.innerStroke} strokeWidth="2" strokeDasharray="8 6" />
              </g>
            );
          })()}

          {/* Bed / Sofa Decor Slot */}
          <g transform="translate(132, 166)">
            <ellipse cx="34" cy="24" rx="44" ry="14" fill="rgba(122,84,62,0.16)" />
            <ellipse
              cx="34"
              cy="16"
              rx="42"
              ry="16"
              fill={activeDecorBed?.id === 'dec_cream_sofa' ? '#f3e5cf' : activeDecorBed?.id === 'dec_biscuit_bed' ? '#e6be8a' : '#f2a6a6'}
              stroke="#7a543e"
              strokeWidth="1.8"
            />
            <ellipse cx="34" cy="14" rx="30" ry="11" fill="#fff6eb" stroke="#d99494" strokeWidth="1.3" />
            {activeDecorBed && activeDecorBed.id !== 'dec_pink_cushion' && (
              <text x="34" y="12" textAnchor="middle" fontSize="22">{activeDecorBed.icon}</text>
            )}
          </g>

          {/* Static bowl silhouette (overlay HTML button makes it prominently interactive) */}
          <g transform="translate(466, 178)">
            <path d="M -16 0 H 16 L 13 11 Q 0 14 -13 11 Z" fill="#ef7e6e" stroke="#7a543e" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="15" ry="5" fill={hungerPct > 20 || totalFoodCount > 0 ? '#9c6644' : '#e2e8f0'} stroke="#7a543e" strokeWidth="1.2" />
            <g transform="translate(36, 2)">
              <path d="M -13 0 H 13 L 10 9 Q 0 12 -10 9 Z" fill="#7cb5d9" stroke="#7a543e" strokeWidth="1.5" />
              <ellipse cx="0" cy="0" rx="12" ry="4" fill="#bae6fd" stroke="#7a543e" strokeWidth="1.1" />
            </g>
          </g>

          {/* Ambient night tint */}
          <rect x="0" y="0" width="640" height="240" fill={windowTheme.wallTint} pointerEvents="none" />
        </svg>

        {/* Interactive Food Tray Button directly inside the room */}
        <button
          type="button"
          onClick={handleFeedTray}
          style={{ left: '75%', bottom: '12%' }}
          className={`absolute -translate-x-1/2 z-30 flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl border-2 transition cursor-pointer shadow-[0_4px_12px_rgba(122,84,62,0.28)] ${
            totalFoodCount > 0
              ? 'bg-[#fff7e6]/95 border-[#c67c4e] hover:scale-105 active:scale-95 text-[#64422a]'
              : 'bg-stone-100/95 border-stone-400 text-stone-600 hover:bg-white'
          } ${trayEating ? 'scale-110 ring-4 ring-emerald-300' : ''}`}
          title="Chạm khay thức ăn để cho thú cưng ăn (ưu tiên thức ăn chế biến no cả ngày)"
        >
          <span className="text-xl leading-none">{trayEating ? '😋' : totalFoodCount > 0 ? '🍲' : '🍽️'}</span>
          <span className="text-[10px] font-black whitespace-nowrap">
            Cho ăn {totalFoodCount > 0 ? `(${totalFoodCount})` : '(Trống)'}
          </span>
        </button>

        {/* Visible pets assigned to the selected room (following pet is hidden here to avoid duplicates) */}
        {visiblePetsInRoom.map(pet => {
          const isCurrent = pet.id === activePet.id;
          const isGuardingThis = pet.id === effectiveGuardingPetId;
          const pos = petOffsets[pet.id] ?? basePositions[pet.id] ?? { x: 45, y: 20, facing: 'right' };
          const prog = petProgress[pet.id] ?? createDefaultPetProgress();
          const stage: PetGrowthStage = prog.growthStage ?? 'baby';
          const custom = getOrCreatePetCustomization(petShop, pet.id);
          const bursts = heartBurst.filter(h => h.petId === pet.id);

          return (
            <button
              key={pet.id}
              type="button"
              onClick={() => handleTapPetInRoom(pet.id)}
              style={{ left: `${pos.x}%`, bottom: `${pos.y}%`, zIndex: isCurrent ? 25 : 15 }}
              className={`absolute -translate-x-1/2 transition-all duration-[1400ms] ease-in-out cursor-pointer focus:outline-none group flex flex-col items-center ${
                isCurrent && isJumping ? '-translate-y-4' : ''
              }`}
              aria-label={`Tương tác với ${getPetLabel(pet)}`}
            >
              <div className="relative flex flex-col items-center">
                {isCurrent && (
                  <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 w-24 h-5 rounded-full bg-emerald-400/25 border-2 border-emerald-500/60" />
                )}

                <div className={`relative ${isCurrent ? 'w-[122px] h-[112px] sm:w-[144px] sm:h-[132px]' : 'w-[96px] h-[88px] sm:w-[116px] sm:h-[106px] opacity-95 group-hover:opacity-100'}`}>
                  <PetSpriteArt
                    breed={pet}
                    equippedIds={isCurrent || isGuardingThis ? equippedIds : []}
                    mood={isCurrent ? petMood : 'normal'}
                    growthStage={stage}
                    facing={pos.facing}
                    className="w-full h-full"
                  />
                  <PetCustomLayers customization={custom} />
                </div>

                {/* Compact non-overlapping name & role tag */}
                <span
                  className={`mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-black border whitespace-nowrap shadow-sm ${
                    isGuardingThis
                      ? 'bg-amber-600 text-white border-amber-900'
                      : safeSelectedRoom === 1 || isCurrent
                      ? 'bg-emerald-600 text-white border-emerald-800'
                      : 'bg-white/92 text-[#64422a] border-[#d6b28d]'
                  }`}
                >
                  {isGuardingThis ? '🛡️ ' : safeSelectedRoom === 1 ? '★ Chính · ' : isCurrent ? '★ ' : ''}
                  {getPetLabel(pet, true)} · Lv.{prog.petLevel}
                </span>

                {/* Floating bursts */}
                {bursts.map(h => (
                  <span
                    key={h.id}
                    className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs sm:text-sm font-black text-rose-500 whitespace-nowrap pointer-events-none animate-bounce drop-shadow"
                  >
                    {h.text}
                  </span>
                ))}
              </div>
            </button>
          );
        })}

        {/* Clean empty-room notice when empty or when its only pet is walking with the player */}
        {visiblePetsInRoom.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 px-4">
            <div className="px-4 py-3 rounded-2xl bg-[#fffaf2]/95 border-2 border-[#d6b28d] text-center shadow-sm max-w-xs pointer-events-auto">
              <div className="text-xl leading-none mb-1">
                {!hasAnyPet ? '🐾' : petsInSelectedRoom.length > 0 && followingPet ? '🐕‍🦺' : '🏠'}
              </div>
              <p className="text-[11.5px] font-black text-[#5c3d26]">
                {!hasAnyPet
                  ? 'Bạn chưa có thú cưng nào'
                  : petsInSelectedRoom.length > 0 && followingPet
                  ? `${getPetLabel(followingPet, true)} đang đi cùng bạn ngoài bản đồ`
                  : `${getRoomLabel(safeSelectedRoom)} đang trống (0/${PET_ROOM_CAPACITY})`}
              </p>
              <p className="text-[10px] font-bold text-[#8c6747] mt-0.5">
                {!hasAnyPet
                  ? 'Mở khóa cấp → Mua thú ở Shop → Xếp vào Phòng 1 (Pet chính) → Bật "Theo chủ".'
                  : petsInSelectedRoom.length > 0 && followingPet
                  ? 'Tắt "Đang đi dạo" để bé quay lại phòng nghỉ ngơi.'
                  : safeSelectedRoom === 1
                  ? 'Mở "Kho & Vai trò" để xếp 1 bé vào làm Pet chính.'
                  : 'Mở mục "Kho & Vai trò" để xếp 1 thú cưng vào phòng này.'}
              </p>
              {!hasAnyPet && onOpenShopPets && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onOpenShopPets();
                  }}
                  className="mt-2 px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-amber-800 text-[10.5px] font-black text-amber-950 shadow-[0_2px_0_#78350f] cursor-pointer"
                >
                  🛒 Mở Shop mua thú cưng
                </button>
              )}
            </div>
          </div>
        )}

        {/* Subtle room status caption */}
        <div className="absolute bottom-2 left-2.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#dec3a4] text-[10px] font-bold text-[#7a543e] pointer-events-none z-20">
          Chạm bé để nựng / chọn • Bé đang đi theo sẽ tạm rời khỏi phòng để tránh trùng lặp
        </div>
      </div>

      {/* ===== COLLAPSIBLE "KHO & VAI TRÒ" DRAWER (Multi-room + Exclusive Roles) ===== */}
      {showManageDrawer && (
        <div className="h-[46%] sm:h-[45%] min-h-[220px] bg-[#fffaf2] border-t-[3px] border-[#d3ae88] flex flex-col shrink-0 shadow-[0_-6px_20px_rgba(122,84,62,0.14)] z-30">
          <div className="px-3 sm:px-4 py-2 bg-[#f7ead8] border-b border-[#e2c6a8] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-black text-xs sm:text-sm text-[#5c3d26] whitespace-nowrap">
                📦 Kho thú cưng & Vai trò ({displayOwnedPets.length} bé)
              </span>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: `Tất cả (${displayOwnedPets.length})` },
                    { id: 'in_room', label: `Trong phòng (${displayOwnedPets.length - storagePets.length})` },
                    { id: 'storage', label: `Trong kho (${storagePets.length})` },
                  ] as const
                ).map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setManageFilter(tab.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border whitespace-nowrap cursor-pointer ${
                      manageFilter === tab.id
                        ? 'bg-[#7a543e] text-white border-[#5c3d2c]'
                        : 'bg-white text-[#7a543e] border-[#dcc0a0] hover:bg-[#fff4e6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowManageDrawer(false)}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#c9a37d] text-[10px] font-black text-[#64422a] hover:bg-rose-50 shrink-0 cursor-pointer"
            >
              ▼ Đóng
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
            {/* 2 Exclusive Primary Role Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-emerald-50 border-2 border-emerald-400">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg leading-none">🐕‍🦺</span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-emerald-900 uppercase tracking-wide">
                      Đi theo chủ (tối đa 1)
                    </div>
                    <div className="text-xs font-black text-emerald-950 truncate">
                      {followingPet ? `${followingPet.icon} ${getPetLabel(followingPet)}` : 'Chưa chọn bé đi theo'}
                    </div>
                  </div>
                </div>
                {followingPet && onSetFollowingPet && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onSetFollowingPet(null);
                      onShowToast(`Đã thu ${getPetLabel(followingPet, true)} về nhà thú cưng.`, 'info');
                    }}
                    className="px-2 py-1 rounded-lg bg-white border border-emerald-600 text-emerald-800 text-[10px] font-black hover:bg-emerald-100 shrink-0 cursor-pointer"
                  >
                    Thu về
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-amber-50 border-2 border-amber-400">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg leading-none">🛡️</span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-amber-900 uppercase tracking-wide">
                      Giữ nhà / Chống trộm (tối đa 1)
                    </div>
                    <div className="text-xs font-black text-amber-950 truncate">
                      {guardingPet
                        ? `${guardingPet.icon} ${getPetLabel(guardingPet)} (${Math.round(effectiveBiteChance * 100)}%)`
                        : 'Chưa chọn bé giữ nhà'}
                    </div>
                  </div>
                </div>
                {guardingPet && onSetGuardingPet && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onSetGuardingPet(null);
                      onShowToast(`Đã gỡ vai trò Giữ nhà của ${getPetLabel(guardingPet, true)}.`, 'info');
                    }}
                    className="px-2 py-1 rounded-lg bg-white border border-amber-600 text-amber-900 text-[10px] font-black hover:bg-amber-100 shrink-0 cursor-pointer"
                  >
                    Bỏ canh
                  </button>
                )}
              </div>
            </div>

            {/* Pet List with role toggles & room assignment */}
            {!hasAnyPet ? (
              <div className="flex flex-col items-center justify-center py-6 px-4 rounded-2xl bg-white border-2 border-dashed border-[#d6b28d] text-center">
                <span className="text-2xl leading-none mb-1">🐾</span>
                <p className="text-xs font-black text-[#5c3d26]">Chưa có thú cưng trong kho</p>
                <p className="text-[10.5px] font-bold text-[#8c6747] mt-0.5">
                  Đạt cấp mở khóa → Mua ở Shop → Xếp vào Phòng 1 → Bật "Theo chủ".
                </p>
                {onOpenShopPets && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onOpenShopPets();
                    }}
                    className="mt-2.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-amber-800 text-[11px] font-black text-amber-950 shadow-[0_2px_0_#78350f] cursor-pointer"
                  >
                    🛒 Ghé Shop thú cưng
                  </button>
                )}
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {displayOwnedPets
                .filter(pet => {
                  const room = normalizedAssignments[pet.id];
                  if (manageFilter === 'in_room') return Boolean(room);
                  if (manageFilter === 'storage') return !room;
                  return true;
                })
                .map(pet => {
                  const assignedRoom = normalizedAssignments[pet.id] ?? null;
                  const isMainPetCard = assignedRoom === 1;
                  const isFollow = pet.id === effectiveFollowingPetId;
                  const isGuard = pet.id === effectiveGuardingPetId;
                  const prog = petProgress[pet.id] ?? createDefaultPetProgress();
                  const petDisplayName = getPetLabel(pet);
                  const petShortLabel = getPetLabel(pet, true);
                  const isEditingCard = editingPetSource === 'card' && editingPetId === pet.id;

                  return (
                    <div
                      key={pet.id}
                      className={`rounded-2xl p-2.5 border-2 flex flex-col gap-2 ${
                        isFollow
                          ? 'bg-emerald-50/90 border-emerald-500'
                          : isGuard
                          ? 'bg-amber-50/90 border-amber-500'
                          : isMainPetCard
                          ? 'bg-amber-50/40 border-[#c9a37d]'
                          : 'bg-white border-[#e2c6a8]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl leading-none shrink-0">{pet.icon}</span>
                        <div className="min-w-0 flex-1">
                          {isEditingCard ? (
                            <form
                              onSubmit={e => {
                                e.preventDefault();
                                commitRenamePet(pet.id);
                              }}
                              className="flex items-center gap-1"
                            >
                              <input
                                autoFocus
                                type="text"
                                maxLength={MAX_PET_CUSTOM_NAME_LEN}
                                value={editingPetDraft}
                                onChange={e => setEditingPetDraft(e.target.value)}
                                onBlur={() => commitRenamePet(pet.id)}
                                onKeyDown={e => {
                                  if (e.key === 'Escape') {
                                    setEditingPetId(null);
                                    setEditingPetSource(null);
                                  }
                                }}
                                placeholder={pet.name}
                                className="flex-1 min-w-0 px-1.5 py-0.5 text-[11px] font-black text-[#5c3d26] bg-[#fffaf2] border border-[#c9a37d] rounded outline-none"
                              />
                              <button
                                type="submit"
                                onMouseDown={e => e.preventDefault()}
                                className="px-1.5 py-0.5 text-[10px] font-black bg-emerald-600 text-white rounded cursor-pointer shrink-0"
                                title="Lưu tên (để trống để về mặc định)"
                              >
                                ✓
                              </button>
                            </form>
                          ) : (
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="font-black text-[#5c3d26] text-[11.5px] truncate">
                                {petDisplayName} · Lv.{prog.petLevel}
                              </span>
                              {onSetPetCustomName && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundService.playClick();
                                    startRenamePet(pet.id, 'card');
                                  }}
                                  className="text-[10px] opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
                                  title={`Đổi tên ${petDisplayName}`}
                                  aria-label={`Đổi tên ${petDisplayName}`}
                                >
                                  ✏️
                                </button>
                              )}
                            </div>
                          )}
                          <div className="flex items-center gap-1 flex-wrap mt-0.5">
                            {isMainPetCard && (
                              <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[9px] font-black">
                                ★ Chính
                              </span>
                            )}
                            {isFollow && (
                              <span className="px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[9px] font-black">
                                Đang đi cùng bạn
                              </span>
                            )}
                            {isGuard && (
                              <span className="px-1.5 py-0.2 rounded-full bg-amber-600 text-white text-[9px] font-black">
                                🛡️ Đang giữ nhà
                              </span>
                            )}
                            <span className="px-1.5 py-0.2 rounded-full bg-[#f4e6d2] text-[#64422a] text-[9px] font-black">
                              {assignedRoom ? `🏠 ${getRoomLabel(assignedRoom)}` : '📦 Trong kho'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {onSetFollowingPet && (
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              const res = onSetFollowingPet(isFollow ? null : pet.id);
                              if (!res.ok) {
                                onShowToast(res.reason ?? 'Không thể gán đi theo!', 'error');
                              } else if (isFollow) {
                                onShowToast(`Đã thu ${petShortLabel} về nhà thú cưng.`, 'info');
                              } else if (res.clearedGuard) {
                                onShowToast(
                                  `🐕‍🦺 ${petShortLabel} chuyển sang Đi theo bạn (đã tự gỡ Giữ nhà).`,
                                  'info'
                                );
                              } else {
                                onShowToast(`🐕‍🦺 ${petShortLabel} đang đi cùng bạn!`, 'success');
                              }
                            }}
                            className={`flex-1 min-w-[72px] py-1 px-2 rounded-lg text-[10px] font-black border cursor-pointer ${
                              isFollow
                                ? 'bg-emerald-600 text-white border-emerald-800'
                                : 'bg-emerald-50 text-emerald-900 border-emerald-400 hover:bg-emerald-100'
                            }`}
                          >
                            {isFollow ? 'Thu về' : 'Đi theo'}
                          </button>
                        )}
                        {onSetGuardingPet && (
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              const res = onSetGuardingPet(isGuard ? null : pet.id);
                              if (!res.ok) {
                                onShowToast(res.reason ?? 'Không thể gán giữ nhà!', 'error');
                              } else if (isGuard) {
                                onShowToast(`Đã gỡ vai trò Giữ nhà của ${petShortLabel}.`, 'info');
                              } else if (res.clearedFollow) {
                                onShowToast(
                                  `🛡️ ${petShortLabel} chuyển sang Giữ nhà (đã tự gỡ Đi theo).`,
                                  'info'
                                );
                              } else {
                                onShowToast(`🛡️ ${petShortLabel} đang canh gác bảo vệ nông trại!`, 'success');
                              }
                            }}
                            className={`flex-1 min-w-[72px] py-1 px-2 rounded-lg text-[10px] font-black border cursor-pointer ${
                              isGuard
                                ? 'bg-amber-600 text-white border-amber-900'
                                : 'bg-amber-50 text-amber-900 border-amber-400 hover:bg-amber-100'
                            }`}
                          >
                            {isGuard ? 'Bỏ canh' : 'Giữ nhà'}
                          </button>
                        )}
                        {onAssignPetRoom && (
                          <select
                            aria-label={`Chọn phòng cho ${petDisplayName}`}
                            value={assignedRoom === null ? 'storage' : String(assignedRoom)}
                            onChange={e => {
                              const val = e.target.value;
                              const target = val === 'storage' ? null : Number(val);
                              const res = onAssignPetRoom(pet.id, target);
                              if (!res.ok) {
                                onShowToast(res.reason ?? 'Không thể chuyển phòng!', 'error');
                              } else if (target === null) {
                                onShowToast(`Đã cất ${petShortLabel} vào Kho thú cưng.`, 'info');
                              } else {
                                onShowToast(
                                  target === 1
                                    ? `Đã đưa ${petShortLabel} vào ${getRoomLabel(1)} (Pet chính)!`
                                    : `Đã chuyển ${petShortLabel} sang ${getRoomLabel(target)}!`,
                                  'success'
                                );
                                setSelectedRoom(target);
                              }
                            }}
                            className="py-1 px-1.5 rounded-lg text-[10px] font-black bg-[#fff7e6] border border-[#c9a37d] text-[#5c3d26] cursor-pointer"
                          >
                            {Array.from({ length: unlockedRooms }, (_, idx) => {
                              const rNum = idx + 1;
                              const occ = roomCounts[rNum] ?? 0;
                              const isFullByOther = assignedRoom !== rNum && occ >= PET_ROOM_CAPACITY;
                              return (
                                <option key={rNum} value={String(rNum)} disabled={isFullByOther}>
                                  {rNum === 1 ? '★ ' : ''}{getRoomLabel(rNum)} ({occ}/{PET_ROOM_CAPACITY}){isFullByOther ? ' · Đầy' : ''}
                                </option>
                              );
                            })}
                            <option value="storage">Cất kho</option>
                          </select>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
            )}
          </div>
        </div>
      )}

      {/* ===== COLLAPSIBLE "TRANG TRÍ" DRAWER (replaces old Pets/Foods/Toys/Accessories drawer) ===== */}
      {showDecorDrawer && (
        <div className="h-[42%] sm:h-[43%] min-h-[200px] bg-[#fffaf2] border-t-[3px] border-[#d3ae88] flex flex-col shrink-0 shadow-[0_-6px_20px_rgba(122,84,62,0.14)] z-30">
          <div className="px-3 sm:px-4 py-2 bg-[#f7ead8] border-b border-[#e2c6a8] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-black text-xs sm:text-sm text-[#5c3d26] whitespace-nowrap">
                🛋️ Trang trí phòng thú cưng
              </span>
              <div className="flex items-center gap-1">
                {DECOR_SLOT_FILTERS.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setDecorSlotFilter(f.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border whitespace-nowrap cursor-pointer ${
                      decorSlotFilter === f.id
                        ? 'bg-[#7a543e] text-white border-[#5c3d2c]'
                        : 'bg-white text-[#7a543e] border-[#dcc0a0] hover:bg-[#fff4e6]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDecorDrawer(false)}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#c9a37d] text-[10px] font-black text-[#64422a] hover:bg-rose-50 shrink-0 cursor-pointer"
            >
              ▼ Đóng
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 content-start">
            {visibleDecorItems.map(dec => {
              const isOwned = decorOwned.includes(dec.id);
              const isEquipped = decorEquipped[dec.slot] === dec.id;
              const isLocked = playerLevel < dec.requiredLevel;
              const badge = RARITY_BADGES[dec.rarity];
              const canBuy = !isLocked && !isOwned && playerCoins >= dec.buyPrice && Boolean(onBuyDecor);

              return (
                <div
                  key={dec.id}
                  className={`rounded-2xl p-2.5 border-2 flex flex-col justify-between gap-1.5 transition ${
                    isEquipped
                      ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                      : isOwned
                      ? 'bg-[#fbf6ee] border-[#cfa97c]'
                      : isLocked
                      ? 'bg-stone-100 border-stone-300 opacity-75'
                      : 'bg-white border-[#e2c6a8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="text-2xl leading-none">{dec.icon}</span>
                    <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded border ${badge.className}`}>
                      {dec.slotLabel}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-[#5c3d26] text-[11px] truncate">{dec.name}</div>
                    <p className="text-[9.5px] text-[#7a543e]/85 line-clamp-2 leading-snug mt-0.5">
                      {dec.description}
                    </p>
                    {dec.friendlinessBonus ? (
                      <span className="inline-block mt-1 text-[9px] font-black px-1.5 py-0.2 rounded bg-pink-100 text-pink-800">
                        +{dec.friendlinessBonus}❤️
                      </span>
                    ) : null}
                  </div>
                  {isOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        const ok = onToggleDecor?.(dec.id);
                        if (ok) {
                          onShowToast(
                            isEquipped ? `Đã cất ${dec.name}.` : `Đã bày ${dec.name} vào phòng!`,
                            'success'
                          );
                        }
                      }}
                      className={`w-full py-1.5 rounded-xl text-[10px] font-black border cursor-pointer ${
                        isEquipped
                          ? 'bg-emerald-600 text-white border-emerald-800'
                          : 'bg-[#f4e6d2] hover:bg-[#ead4b6] text-[#5c3d26] border-[#c2a082]'
                      }`}
                    >
                      {isEquipped ? '✓ Đang bày' : 'Bày vào phòng'}
                    </button>
                  ) : isLocked ? (
                    <span className="w-full py-1.5 rounded-xl text-[10px] font-black text-center bg-stone-200 text-stone-500 border border-stone-300">
                      🔒 Lv.{dec.requiredLevel}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => {
                        if (!onBuyDecor) return;
                        const res = onBuyDecor(dec.id);
                        if (res.ok) {
                          soundService.playCoin();
                          onShowToast(`Đã mua & bày ${dec.name} trong phòng!`, 'success');
                        } else {
                          onShowToast(res.reason ?? 'Không đủ Vàng!', 'error');
                        }
                      }}
                      className={`w-full py-1.5 rounded-xl text-[10px] font-black border cursor-pointer ${
                        canBuy
                          ? 'bg-[#f4a261] hover:bg-[#e88e47] text-white border-[#c26f2f]'
                          : 'bg-stone-200 text-stone-500 border-stone-300 cursor-not-allowed'
                      }`}
                    >
                      {dec.buyPrice === 0 ? 'Nhận miễn phí' : `${dec.buyPrice.toLocaleString('vi-VN')} 🪙`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Centered Mini-Game Selector Modal */}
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
                    Chơi cùng {getPetLabel(mainPet, true)}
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
          pet={mainPet}
          equippedIds={equippedIds}
          growthStage={mainGrowthStage}
          remainingPlays={petMiniGameRemaining[activeMiniGame] ?? 0}
          onComplete={onCompleteMiniGame}
          onClose={() => setActiveMiniGame(null)}
        />
      )}
    </div>
  );
};
