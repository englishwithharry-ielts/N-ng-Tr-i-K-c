import React, { useState, useEffect, useMemo } from 'react';
import {
  GuardDogState,
  PetItemConfig,
  FeedTypeId,
  PetRoomDecorState,
  PetDecorItemConfig,
  PetMiniGameId,
  HouseDecorState,
  HouseRoomId,
  WallPatternId,
  HouseFloorId,
  HouseFurnitureConfig,
  HouseLayoutState,
  HouseItemLayoutEntry,
} from '../types/game';
import {
  DOG_BREEDS,
  PET_ITEMS_CONFIG,
  RARITY_BADGES,
  FEEDS_CONFIG,
} from '../data/gameConfig';
import {
  HOUSE_ROOMS_CONFIG,
  WALL_COLORS,
  WALL_PATTERNS,
  FLOOR_STYLES,
  getRoomFurniture,
  createDefaultHouseDecorState,
} from '../data/houseDecorConfig';
import { soundService } from '../services/sound';
import { ambientMusic, resolveCurrentTimeOfDay, MusicTimeOfDay } from '../services/ambientMusic';
import { PetSpriteArt, PetMood } from './PetSpriteArt';
import { PetMiniGamesModal } from './PetMiniGamesModal';
import { QuickFeedShopModal } from './QuickFeedShopModal';
import { HouseRoomScene } from './HouseRoomScene';
import {
  Heart,
  ShieldCheck,
  Clock,
  Sparkles,
  Check,
  Coins,
  Gem,
  ArrowLeft,
  Utensils,
  Gamepad2,
  Armchair,
  Music,
  VolumeX,
  Lock,
  Paintbrush,
  Pencil,
  FlipHorizontal2,
  ArrowUp,
  ArrowDown,
  ArchiveRestore,
  RotateCcw,
  Plus,
  Minus,
} from 'lucide-react';

interface GuardDogModalProps {
  guardDog: GuardDogState;
  petRoomDecor?: PetRoomDecorState;
  houseDecor?: HouseDecorState;
  feedInventory?: Record<string, number>;
  playerCoins: number;
  playerGems?: number;
  playerLevel: number;
  effectiveBiteChance: number;
  petMiniGameRemaining?: Record<PetMiniGameId, number>;
  onFeedDog: () => boolean;
  onFeedPetFromStock?: (foodId: 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate') => { ok: boolean; reason?: string; guardHours?: number; xpBonus?: number; name?: string };
  onBuyFeed?: (feedId: FeedTypeId | string, payWith: 'coins' | 'gems') => { ok: boolean; added: number; name?: string; reason?: string };
  onBuyPetItem: (itemId: string) => { ok: boolean; reason?: string; item?: PetItemConfig };
  onToggleAccessory: (itemId: string) => boolean;
  onBuyDecor?: (decorId: string) => { ok: boolean; reason?: string; item?: PetDecorItemConfig };
  onToggleDecor?: (decorId: string) => boolean;
  onSetRoomWall?: (roomId: HouseRoomId, wallColor: string, wallPattern: WallPatternId) => boolean;
  onSetRoomFloor?: (roomId: HouseRoomId, floorId: HouseFloorId) => boolean;
  onBuyHouseFurniture?: (itemId: string, styleId: string) => { ok: boolean; reason?: string; item?: HouseFurnitureConfig; cost?: number };
  onToggleHouseFurniture?: (itemId: string, styleId: string) => boolean;
  onCompleteMiniGame?: (gameId: PetMiniGameId) => {
    rewarded: boolean;
    coins: number;
    xp: number;
    friendlinessGain: number;
    remaining: number;
  };
  onUpgradeDog: (breedId: string) => boolean;
  houseLayout?: HouseLayoutState;
  onSaveRoomLayout?: (roomId: HouseRoomId, layout: Record<string, HouseItemLayoutEntry>) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

type PetDrawer = 'none' | 'food' | 'accessories' | 'decor' | 'breeds';
type DecorSubTab = 'furniture' | 'surfaces';

function formatGuardTime(ms: number): string {
  if (ms <= 0) return 'Hết giờ gác';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}g ${m}p`;
  return `${m}p ${s}s`;
}

export const GuardDogModal: React.FC<GuardDogModalProps> = ({
  guardDog,
  houseDecor,
  feedInventory = {},
  playerCoins,
  playerGems = 0,
  playerLevel,
  effectiveBiteChance,
  petMiniGameRemaining = { petting: 3, bath: 3, nail_trim: 3 },
  onFeedPetFromStock,
  onBuyFeed,
  onBuyPetItem,
  onToggleAccessory,
  onSetRoomWall,
  onSetRoomFloor,
  onBuyHouseFurniture,
  onToggleHouseFurniture,
  onCompleteMiniGame,
  onUpgradeDog,
  houseLayout,
  onSaveRoomLayout,
  onShowToast,
  onClose,
}) => {
  const [activeRoom, setActiveRoom] = useState<HouseRoomId>('living');
  const [drawer, setDrawer] = useState<PetDrawer>('none');
  const [decorSubTab, setDecorSubTab] = useState<DecorSubTab>('furniture');
  const [furnCategory, setFurnCategory] = useState<string>('all');
  const [previewStyleByItem, setPreviewStyleByItem] = useState<Record<string, string>>({});
  const [showMiniGames, setShowMiniGames] = useState(false);
  const [missingFeedId, setMissingFeedId] = useState<FeedTypeId | null>(null);
  const [petMood, setPetMood] = useState<PetMood>('normal');
  const [heartFx, setHeartFx] = useState<number[]>([]);
  const [musicState, setMusicState] = useState({ enabled: ambientMusic.isEnabled(), volume: ambientMusic.getVolume() });
  const [timeOfDay, setTimeOfDay] = useState<MusicTimeOfDay>(() => resolveCurrentTimeOfDay());
  const [isEditMode, setIsEditMode] = useState(false);
  const [draftLayout, setDraftLayout] = useState<Record<string, HouseItemLayoutEntry>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  useEffect(() => {
    ambientMusic.setScene('pet_room');
    const unsub = ambientMusic.subscribe(setMusicState);
    const interval = window.setInterval(() => {
      setTimeOfDay(resolveCurrentTimeOfDay());
    }, 30000);
    return () => {
      ambientMusic.setScene('farm');
      unsub();
      window.clearInterval(interval);
    };
  }, []);

  const safeHouse = useMemo(
    () => houseDecor ?? createDefaultHouseDecorState(),
    [houseDecor]
  );

  const roomMeta = HOUSE_ROOMS_CONFIG.find(r => r.id === activeRoom) ?? HOUSE_ROOMS_CONFIG[0];
  const roomState = safeHouse.rooms[activeRoom] ?? createDefaultHouseDecorState().rooms[activeRoom];
  const roomFurniture = useMemo(() => getRoomFurniture(activeRoom), [activeRoom]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    roomFurniture.forEach(item => set.add(item.category));
    return Array.from(set);
  }, [roomFurniture]);

  const filteredFurniture = useMemo(() => {
    if (furnCategory === 'all') return roomFurniture;
    if (furnCategory === 'placed') return roomFurniture.filter(i => Boolean(roomState.placedItems[i.id]));
    return roomFurniture.filter(i => i.category === furnCategory);
  }, [roomFurniture, furnCategory, roomState.placedItems]);

  const currentBreed = DOG_BREEDS.find(b => b.id === guardDog.breedId) ?? DOG_BREEDS[0];
  const equippedIds = guardDog.equippedAccessoryIds ?? [];
  const ownedIds = guardDog.ownedAccessoryIds ?? [];
  const friendliness = guardDog.friendliness ?? 40;
  const remainingMs = Math.max(0, (guardDog.guardUntil ?? 0) - Date.now());
  const isGuardingActive = guardDog.isGuarding && remainingMs > 0;

  const petFeeds = FEEDS_CONFIG.filter(f => f.category === 'pet');
  const accessories = PET_ITEMS_CONFIG.filter(p => p.kind === 'accessory');

  const triggerPetLove = (sound = true) => {
    if (sound) ambientMusic.playHeart();
    setPetMood('happy');
    const id = Date.now() + Math.random();
    setHeartFx(prev => [...prev.slice(-4), id]);
    window.setTimeout(() => setPetMood('normal'), 680);
    window.setTimeout(() => {
      setHeartFx(prev => prev.filter(x => x !== id));
    }, 1300);
  };

  const placedCount = Object.keys(roomState.placedItems).length;
  const activeLayout = isEditMode ? draftLayout : (houseLayout?.[activeRoom] ?? {});

  const getEffectiveEntry = (item: HouseFurnitureConfig): HouseItemLayoutEntry => {
    const existing = activeLayout[item.id];
    return {
      id: item.id,
      x: existing?.x ?? item.x,
      y: existing?.y ?? item.y,
      scale: existing?.scale ?? item.scale ?? 1,
      flipX: Boolean(existing?.flipX),
      zLayer: existing?.zLayer ?? 0,
    };
  };

  const updateDraftItem = (itemId: string, patch: Partial<Omit<HouseItemLayoutEntry, 'id'>>) => {
    const itemMeta = roomFurniture.find(i => i.id === itemId);
    if (!itemMeta) return;
    setDraftLayout(prev => {
      const base = prev[itemId] ?? houseLayout?.[activeRoom]?.[itemId] ?? {
        id: itemId,
        x: itemMeta.x,
        y: itemMeta.y,
        scale: itemMeta.scale ?? 1,
        flipX: false,
        zLayer: 0,
      };
      return {
        ...prev,
        [itemId]: {
          ...base,
          ...patch,
          id: itemId,
        },
      };
    });
  };

  const enterEditMode = () => {
    soundService.playClick();
    setDraftLayout({ ...(houseLayout?.[activeRoom] ?? {}) });
    setSelectedItemId(null);
    setDrawer('none');
    setIsEditMode(true);
  };

  const saveAndExitEditMode = () => {
    soundService.playClick();
    onSaveRoomLayout?.(activeRoom, draftLayout);
    setSelectedItemId(null);
    setDrawer('none');
    setIsEditMode(false);
    onShowToast('Đã lưu vị trí đồ nội thất!', 'success');
  };

  const resetRoomDraft = () => {
    soundService.playClick();
    setDraftLayout({});
    setSelectedItemId(null);
    onShowToast('Đã đưa đồ vật về vị trí mặc định. Bấm “Xong / Lưu vị trí” để lưu!', 'info');
  };

  const handleRoomSwitch = (nextRoomId: HouseRoomId) => {
    if (isEditMode && nextRoomId !== activeRoom) {
      onSaveRoomLayout?.(activeRoom, draftLayout);
      setDraftLayout({ ...(houseLayout?.[nextRoomId] ?? {}) });
      setSelectedItemId(null);
    }
    setActiveRoom(nextRoomId);
    setFurnCategory('all');
  };

  const selectedItem =
    isEditMode && selectedItemId && roomState.placedItems[selectedItemId]
      ? roomFurniture.find(i => i.id === selectedItemId) ?? null
      : null;
  const selectedEntry = selectedItem ? getEffectiveEntry(selectedItem) : null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#efe4d4]">
      {/* Multi-Room Pastel Japanese House SVG Scene */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <HouseRoomScene
          roomId={activeRoom}
          roomState={roomState}
          timeOfDay={timeOfDay}
          layout={activeLayout}
          isEditMode={isEditMode}
          selectedItemId={selectedItemId}
          onSelectItem={setSelectedItemId}
          onMoveItem={(id, x, y) => updateDraftItem(id, { x, y })}
        />

        {/* Interactive Pet ONLY shown in Phòng Khách / Thú Cưng */}
        {activeRoom === 'living' && (
          <button
            type="button"
            onClick={() => triggerPetLove(true)}
            className={`absolute left-1/2 bottom-[11%] sm:bottom-[12%] -translate-x-1/2 w-40 h-36 sm:w-52 sm:h-48 flex items-end justify-center focus:outline-none active:scale-[0.98] transition-all duration-300 ${
              isEditMode ? 'pointer-events-none opacity-45' : 'cursor-pointer'
            }`}
            aria-label={`Vuốt ve ${guardDog.name}`}
            title={`Bấm để vuốt ve ${guardDog.name}`}
          >
            <PetSpriteArt breed={currentBreed} equippedIds={equippedIds} mood={petMood} className="w-full h-full" />
            {heartFx.map(id => (
              <span
                key={id}
                className="pointer-events-none absolute top-[18%] left-1/2 text-3xl animate-zone-heart"
              >
                💗
              </span>
            ))}
          </button>
        )}

        {/* Slim Edit Mode Hint Pill below top bar */}
        {isEditMode && (
          <div className="pointer-events-none absolute top-11 sm:top-10 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-[#2f7d82]/92 text-white text-[10px] sm:text-[11px] font-bold shadow-md whitespace-nowrap">
            Chế độ sắp xếp · Chạm &amp; kéo đồ vật để di chuyển
          </div>
        )}

        {/* Ultra-compact Single-Row Top Bar + Room Switcher (never covers windows/moon) */}
        <div className="absolute top-1.5 left-2 right-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-1.5 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-1.5 bg-[#fffaf3]/92 backdrop-blur-md pl-1 pr-2.5 py-0.5 rounded-full border border-[#c2a082] shadow-[0_2px_8px_rgba(122,84,62,0.16)] shrink-0">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="w-7 h-7 rounded-full bg-[#f0dec6] hover:bg-[#e7d0b2] border border-[#b08d6c] flex items-center justify-center text-[#5c402d] transition"
              aria-label="Về nông trại"
            >
              <ArrowLeft size={14} strokeWidth={2.5} />
            </button>
            <div className="leading-none">
              <div className="flex items-center gap-1">
                <span className="font-black text-[11px] sm:text-xs text-[#5c402d] whitespace-nowrap">{currentBreed.name}</span>
                <span className="text-[10px] font-black text-[#9b555a] whitespace-nowrap">
                  <Heart size={8} className="inline fill-[#d97b82] text-[#d97b82] mr-0.5" />
                  {friendliness}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#8a6a52] mt-0.5">
                <span className="flex items-center gap-0.5 whitespace-nowrap">
                  <ShieldCheck size={9} className="text-[#699964]" /> {Math.round(effectiveBiteChance * 100)}%
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-0.5 whitespace-nowrap">
                  <Clock size={9} /> {isGuardingActive ? formatGuardTime(remainingMs) : 'Đang đói'}
                </span>
              </div>
            </div>
          </div>

          {/* 5-Room Compact Pills (sits inline on desktop right at top edge) */}
          <div className="pointer-events-auto order-3 lg:order-2 w-full lg:w-auto flex items-center justify-center gap-1 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1 bg-[#fffaf2]/88 backdrop-blur-md px-1.5 py-0.5 rounded-full border border-[#c6a584]/90 shadow-[0_2px_8px_rgba(122,84,62,0.12)]">
              {HOUSE_ROOMS_CONFIG.map(room => {
                const isLocked = playerLevel < room.requiredLevel;
                const isActive = activeRoom === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      if (isLocked) {
                        onShowToast(`Cần đạt Cấp ${room.requiredLevel} để mở khóa ${room.name}!`, 'info');
                        return;
                      }
                      handleRoomSwitch(room.id);
                    }}
                    className={`shrink-0 px-2 sm:px-2.5 py-1 rounded-full font-black text-[11px] flex items-center gap-1 transition whitespace-nowrap ${
                      isActive
                        ? 'bg-[#e9c89d] text-[#4e3119] border border-[#9c6f44] shadow-sm'
                        : isLocked
                        ? 'text-[#9a8b7d] opacity-80 border border-transparent'
                        : 'text-[#6e5038] hover:bg-[#f4e4ce] border border-transparent'
                    }`}
                  >
                    <span className="text-xs leading-none">{room.icon}</span>
                    <span>{room.shortName}</span>
                    {isLocked && (
                      <span className="flex items-center gap-0.5 text-[9px] font-bold text-rose-700">
                        <Lock size={9} /> {room.requiredLevel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pointer-events-auto order-2 lg:order-3 flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                ambientMusic.unlock();
                ambientMusic.setEnabled(!musicState.enabled);
              }}
              className={`h-7 px-2 rounded-full border flex items-center gap-1 text-[10px] font-black shadow-sm transition whitespace-nowrap ${
                musicState.enabled
                  ? 'bg-[#e8f4e5]/92 border-[#93b98c] text-[#456e3f]'
                  : 'bg-[#f4ebe0]/92 border-[#c2a082] text-[#8c6b53]'
              }`}
              title={musicState.enabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            >
              {musicState.enabled ? <Music size={12} /> : <VolumeX size={12} />}
              <span className="hidden xl:inline">{musicState.enabled ? 'Nhạc bật' : 'Tắt nhạc'}</span>
            </button>
            <div className="bg-[#fff7e6]/92 backdrop-blur-md border border-[#cfa97c] rounded-full px-2 py-0.5 flex items-center gap-1 text-[11px] font-black text-[#6b4928] tabular-nums whitespace-nowrap h-7">
              <Coins size={11} className="text-amber-600" />
              {playerCoins.toLocaleString()}
            </div>
            <div className="hidden sm:flex bg-[#eef6fa]/92 backdrop-blur-md border border-[#9ebecf] rounded-full px-2 py-0.5 items-center gap-1 text-[11px] font-black text-[#3b5d70] tabular-nums whitespace-nowrap h-7">
              <Gem size={11} className="text-sky-600" />
              {playerGems.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Selected Furniture Quick-Edit Toolbar (only visible in Edit Mode when an item is selected) */}
        {isEditMode && selectedItem && selectedEntry && drawer === 'none' && (
          <div className="absolute bottom-[70px] left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-[#fffaf2]/97 backdrop-blur-md px-2.5 sm:px-3.5 py-2 rounded-2xl border-2 border-[#2f7d82] shadow-[0_8px_22px_rgba(47,125,130,0.28)] max-w-[96vw]">
            <div className="flex items-center gap-1.5 pr-1.5 border-r border-[#dfd0bc]">
              <span className="text-base leading-none">{selectedItem.icon}</span>
              <span className="text-[11px] font-black text-[#4d3523] max-w-[110px] truncate">{selectedItem.name}</span>
            </div>

            {/* Scale controls: - button, slider (0.6x..1.6x), + button */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  updateDraftItem(selectedItem.id, {
                    scale: Math.max(0.6, Number((selectedEntry.scale - 0.1).toFixed(2))),
                  })
                }
                className="w-6 h-6 rounded-lg bg-[#f2e4d0] hover:bg-[#e5d2b7] text-[#5c402d] flex items-center justify-center border border-[#c6a584]"
                title="Thu nhỏ"
              >
                <Minus size={12} />
              </button>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.05}
                value={selectedEntry.scale}
                onChange={e =>
                  updateDraftItem(selectedItem.id, { scale: Number(e.target.value) })
                }
                className="w-20 sm:w-24 accent-[#2f7d82] cursor-pointer"
                aria-label="Kích cỡ đồ vật"
              />
              <button
                type="button"
                onClick={() =>
                  updateDraftItem(selectedItem.id, {
                    scale: Math.min(1.6, Number((selectedEntry.scale + 0.1).toFixed(2))),
                  })
                }
                className="w-6 h-6 rounded-lg bg-[#f2e4d0] hover:bg-[#e5d2b7] text-[#5c402d] flex items-center justify-center border border-[#c6a584]"
                title="Phóng to"
              >
                <Plus size={12} />
              </button>
              <span className="text-[10px] font-black text-[#2f7d82] tabular-nums w-8 text-center">
                {selectedEntry.scale.toFixed(1)}x
              </span>
            </div>

            {/* Flip horizontal */}
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                updateDraftItem(selectedItem.id, { flipX: !selectedEntry.flipX });
              }}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-black transition whitespace-nowrap ${
                selectedEntry.flipX
                  ? 'bg-[#2f7d82] text-white border-[#1e5b5f]'
                  : 'bg-[#f8eee0] hover:bg-[#efe0ca] text-[#5c402d] border-[#c6a584]'
              }`}
              title="Lật ngang"
            >
              <FlipHorizontal2 size={12} /> Lật
            </button>

            {/* Manual Z-layer adjustments */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  updateDraftItem(selectedItem.id, { zLayer: Math.min(8, selectedEntry.zLayer + 1) });
                }}
                className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-[#f8eee0] hover:bg-[#efe0ca] text-[#5c402d] border border-[#c6a584] text-[11px] font-black whitespace-nowrap"
                title="Đưa lên trước"
              >
                <ArrowUp size={12} /> Trước
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  updateDraftItem(selectedItem.id, { zLayer: Math.max(-5, selectedEntry.zLayer - 1) });
                }}
                className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-[#f8eee0] hover:bg-[#efe0ca] text-[#5c402d] border border-[#c6a584] text-[11px] font-black whitespace-nowrap"
                title="Đưa xuống sau"
              >
                <ArrowDown size={12} /> Sau
              </button>
            </div>

            {/* Store back into inventory */}
            <button
              type="button"
              onClick={() => {
                const styleId = roomState.placedItems[selectedItem.id];
                if (styleId && onToggleHouseFurniture) {
                  onToggleHouseFurniture(selectedItem.id, styleId);
                  soundService.playClick();
                  setSelectedItemId(null);
                  onShowToast(`Đã cất ${selectedItem.name} vào kho!`, 'info');
                }
              }}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-[11px] font-black whitespace-nowrap"
              title="Cất vào kho"
            >
              <ArchiveRestore size={12} /> Cất
            </button>
          </div>
        )}

        {/* Bottom Dock */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 bg-[#fff9f0]/94 backdrop-blur-md p-1.5 rounded-2xl border-2 border-[#c2a082] shadow-[0_8px_22px_rgba(122,84,62,0.25)] max-w-[96vw] overflow-x-auto">
          {isEditMode ? (
            <>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setDrawer(prev => (prev === 'decor' ? 'none' : 'decor'));
                  setDecorSubTab('furniture');
                }}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
                  drawer === 'decor'
                    ? 'bg-[#cfe3ca] border-[#668c5e] text-[#355230]'
                    : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
                }`}
              >
                <Armchair size={14} /> Thêm đồ ({placedCount})
              </button>

              <button
                type="button"
                onClick={resetRoomDraft}
                className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f8eee0] hover:bg-[#f0e0ca] border-2 border-[#c6a584] text-[#6a4c36] font-black text-xs transition whitespace-nowrap"
              >
                <RotateCcw size={14} /> Đặt lại
              </button>

              <button
                type="button"
                onClick={saveAndExitEditMode}
                className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#4da86d] to-[#3c8d58] hover:brightness-105 text-white border-2 border-[#25633a] font-black text-xs shadow-[0_2px_0_#25633a] active:translate-y-0.5 transition whitespace-nowrap"
              >
                <Check size={15} strokeWidth={3} /> Xong / Lưu vị trí
              </button>
            </>
          ) : (
            <>
              {activeRoom === 'living' && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowMiniGames(true);
                  }}
                  className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-b from-[#f4a8aa] to-[#e4868b] hover:brightness-105 text-white border-2 border-[#9b555a] font-black text-xs shadow-[0_2px_0_#9b555a] active:translate-y-0.5 transition whitespace-nowrap"
                >
                  <Gamepad2 size={15} /> Chơi cùng
                </button>
              )}

              {activeRoom === 'living' && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setDrawer(prev => (prev === 'food' ? 'none' : 'food'));
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
                    drawer === 'food'
                      ? 'bg-[#e6c496] border-[#8a6139] text-[#53381f]'
                      : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
                  }`}
                >
                  <Utensils size={14} /> Cho ăn
                </button>
              )}

              {activeRoom === 'living' && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setDrawer(prev => (prev === 'accessories' ? 'none' : 'accessories'));
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
                    drawer === 'accessories'
                      ? 'bg-[#f2ced2] border-[#9b666c] text-[#64383d]'
                      : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
                  }`}
                >
                  🎀 Phụ kiện
                </button>
              )}

              <button
                type="button"
                onClick={enterEditMode}
                className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-b from-[#4da2a8] to-[#347f85] hover:brightness-105 text-white border-2 border-[#21595e] font-black text-xs shadow-[0_2px_0_#21595e] active:translate-y-0.5 transition whitespace-nowrap"
              >
                <Pencil size={14} /> Sắp xếp phòng
              </button>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setDrawer(prev => (prev === 'decor' ? 'none' : 'decor'));
                }}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
                  drawer === 'decor'
                    ? 'bg-[#cfe3ca] border-[#668c5e] text-[#355230]'
                    : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
                }`}
              >
                <Armchair size={14} /> Nội thất &amp; Sàn ({placedCount})
              </button>

              {activeRoom === 'living' && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setDrawer(prev => (prev === 'breeds' ? 'none' : 'breeds'));
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
                    drawer === 'breeds'
                      ? 'bg-[#d0e1ea] border-[#5d8296] text-[#2e4f61]'
                      : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
                  }`}
                >
                  🐾 Nhận nuôi (8)
                </button>
              )}
            </>
          )}
        </div>

        {/* Floating Cozy Slide-Up Drawer */}
        {drawer !== 'none' && (
          <div className="absolute bottom-[68px] left-1/2 -translate-x-1/2 z-40 w-[95vw] max-w-3xl max-h-[58vh] bg-[#fffaf2]/97 backdrop-blur-md rounded-3xl border-2 border-[#b59376] shadow-[0_14px_34px_rgba(92,64,45,0.28)] flex flex-col overflow-hidden animate-fade-in">
            {/* Drawer Header */}
            <div className="shrink-0 px-4 py-2.5 bg-[#f3e5d2] border-b border-[#d9bfa3] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-black text-xs sm:text-sm text-[#5c402d] truncate">
                  {drawer === 'food' && '🍖 Chọn đồ ăn cho thú cưng'}
                  {drawer === 'accessories' && '🎀 Phụ kiện mặc cho thú cưng'}
                  {drawer === 'decor' && `${roomMeta.icon} ${roomMeta.name}`}
                  {drawer === 'breeds' && '🐾 Chọn bé thú cưng (8 loài Adorable Home)'}
                </span>

                {drawer === 'decor' && (
                  <div className="flex items-center gap-1 bg-[#e7d6c0] p-0.5 rounded-xl shrink-0">
                    <button
                      type="button"
                      onClick={() => setDecorSubTab('furniture')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition whitespace-nowrap ${
                        decorSubTab === 'furniture'
                          ? 'bg-white text-[#5c402d] shadow-sm'
                          : 'text-[#7c5d43] hover:text-[#5c402d]'
                      }`}
                    >
                      Đồ vật ({roomFurniture.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDecorSubTab('surfaces')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition flex items-center gap-1 whitespace-nowrap ${
                        decorSubTab === 'surfaces'
                          ? 'bg-white text-[#5c402d] shadow-sm'
                          : 'text-[#7c5d43] hover:text-[#5c402d]'
                      }`}
                    >
                      <Paintbrush size={11} /> Tường &amp; Sàn
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="shrink-0 w-7 h-7 rounded-full bg-[#e6d0b4] hover:bg-[#d7be9d] text-[#5c402d] font-black text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Category filter strip for Furniture */}
            {drawer === 'decor' && decorSubTab === 'furniture' && (
              <div className="shrink-0 px-3 py-2 bg-[#f9efe0] border-b border-[#e5d2b8] flex items-center gap-1.5 overflow-x-auto">
                {[
                  { id: 'all', label: `Tất cả (${roomFurniture.length})` },
                  { id: 'placed', label: `Đã đặt (${placedCount})` },
                  ...categories.map(c => ({ id: c, label: c })),
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFurnCategory(cat.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap ${
                      furnCategory === cat.id
                        ? 'bg-[#8cb582] text-white'
                        : 'bg-white text-[#6a4c36] hover:bg-[#f2e5d3]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}

            {/* Drawer Scroll Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3">
              {/* FOOD DRAWER */}
              {drawer === 'food' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {petFeeds.map(feed => {
                    const stock = feedInventory[feed.id] ?? 0;
                    const badge = RARITY_BADGES[feed.rarity];
                    return (
                      <div key={feed.id} className="rounded-2xl p-3 bg-white border border-[#e0c8ae] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl bg-[#fbf2e4] p-2 rounded-xl">{feed.icon}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-black text-[#5c402d]">
                              <span className="truncate">{feed.shortName}</span>
                              <span className="text-[10px] font-bold text-[#8a6a52]">· {badge.label}</span>
                            </div>
                            <p className="text-[10px] font-bold text-[#8a6a52] tabular-nums">
                              +{feed.guardHours ?? 1}g gác {feed.xpBonus ? `· +${feed.xpBonus} XP` : ''} · Kho: {stock}
                            </p>
                          </div>
                        </div>

                        {stock > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (!onFeedPetFromStock) return;
                              const res = onFeedPetFromStock(
                                feed.id as 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate'
                              );
                              if (res.ok) {
                                triggerPetLove(true);
                                onShowToast(
                                  `Đã cho bé ăn ${res.name}! (+${res.guardHours}g gác${res.xpBonus ? `, +${res.xpBonus} XP` : ''})`,
                                  'success'
                                );
                              } else {
                                onShowToast(res.reason ?? 'Không thể cho ăn!', 'error');
                              }
                            }}
                            className="shrink-0 px-3 py-1.5 rounded-xl bg-[#8cb582] hover:bg-[#7aa370] text-white font-black text-[11px] border-2 border-[#52754a] whitespace-nowrap"
                          >
                            Cho ăn
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setMissingFeedId(feed.id)}
                            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#f5d7a3] hover:bg-[#ecc785] text-[#6a441f] font-black text-[11px] border-2 border-[#be9150] whitespace-nowrap"
                          >
                            Mua
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ACCESSORIES DRAWER */}
              {drawer === 'accessories' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {accessories.map(item => {
                    const owned = ownedIds.includes(item.id);
                    const equipped = equippedIds.includes(item.id);
                    const locked = playerLevel < item.requiredLevel;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                          equipped ? 'bg-[#fcf0f2] border-[#dca2a8]' : 'bg-white border-[#e0c8ae]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl bg-[#fbf2e4] p-2 rounded-xl">{item.icon}</span>
                          <div className="min-w-0">
                            <span className="font-black text-xs text-[#5c402d] truncate block">{item.name}</span>
                            <p className="text-[10px] font-bold text-[#8a6a52] line-clamp-1">{item.description}</p>
                          </div>
                        </div>

                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              onToggleAccessory(item.id);
                              triggerPetLove(false);
                            }}
                            className={`shrink-0 px-3 py-1.5 rounded-xl font-black text-[11px] border-2 whitespace-nowrap ${
                              equipped
                                ? 'bg-[#e7a5ad] text-white border-[#9e6167]'
                                : 'bg-[#f4ece0] text-[#5c402d] border-[#c2a082]'
                            }`}
                          >
                            {equipped ? 'Đang đeo' : 'Đeo'}
                          </button>
                        ) : locked ? (
                          <span className="shrink-0 text-[10px] font-black text-rose-700 whitespace-nowrap">
                            Lv.{item.requiredLevel}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onBuyPetItem(item.id);
                              if (res.ok) {
                                soundService.playCoin();
                                triggerPetLove(true);
                                onShowToast(`Đã mua & đeo ${item.name}!`, 'success');
                              } else {
                                onShowToast(res.reason ?? 'Không đủ vàng!', 'error');
                              }
                            }}
                            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#f5d7a3] hover:bg-[#ecc785] text-[#6a441f] font-black text-[11px] border-2 border-[#be9150] tabular-nums whitespace-nowrap"
                          >
                            {item.buyPrice}🪙
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* MULTI-ROOM FURNITURE CATALOG (~30 items per room, 2-3 styles each) */}
              {drawer === 'decor' && decorSubTab === 'furniture' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredFurniture.length === 0 ? (
                    <div className="col-span-full text-center py-8 text-xs font-bold text-[#8a6a52]">
                      Chưa đặt món đồ nào trong nhóm này. Hãy chọn “Tất cả” để mua sắm nhé!
                    </div>
                  ) : (
                    filteredFurniture.map(item => {
                      const ownedStyles = safeHouse.ownedItems[item.id] ?? [];
                      const placedStyleId = roomState.placedItems[item.id];
                      const selectedStyleId =
                        previewStyleByItem[item.id] ?? placedStyleId ?? item.styles[0].id;
                      const selectedStyle =
                        item.styles.find(s => s.id === selectedStyleId) ?? item.styles[0];
                      const isStyleOwned = ownedStyles.includes(selectedStyle.id);
                      const isStylePlaced = placedStyleId === selectedStyle.id;
                      const locked = playerLevel < item.requiredLevel;
                      const price = Math.round(item.basePrice * (selectedStyle.priceMultiplier ?? 1));

                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl p-3 border flex flex-col gap-2 transition ${
                            placedStyleId
                              ? 'bg-[#f1f8ef] border-[#9bc294]'
                              : 'bg-white border-[#e0c8ae]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-10 h-10 rounded-xl border flex items-center justify-center text-xl shrink-0"
                                style={{
                                  backgroundColor: selectedStyle.color,
                                  borderColor: selectedStyle.accent,
                                }}
                              >
                                {item.icon}
                              </span>
                              <div className="min-w-0">
                                <div className="font-black text-xs text-[#5c402d] truncate">
                                  {item.name}
                                </div>
                                <div className="text-[10px] font-semibold text-[#8a6a52] truncate">
                                  {item.category} · {selectedStyle.label}
                                  {item.animation ? ' · Động' : ''}
                                </div>
                              </div>
                            </div>

                            {locked ? (
                              <span className="shrink-0 text-[10px] font-black text-rose-700 whitespace-nowrap pt-1">
                                Lv.{item.requiredLevel}
                              </span>
                            ) : isStyleOwned ? (
                              <button
                                type="button"
                                onClick={() => {
                                  soundService.playClick();
                                  onToggleHouseFurniture?.(item.id, selectedStyle.id);
                                }}
                                className={`shrink-0 px-2.5 py-1.5 rounded-xl font-black text-[11px] border-2 flex items-center gap-1 whitespace-nowrap ${
                                  isStylePlaced
                                    ? 'bg-[#8cb582] text-white border-[#4f7348]'
                                    : 'bg-[#f4ece0] text-[#5c402d] border-[#c2a082] hover:bg-[#eadcc9]'
                                }`}
                              >
                                {isStylePlaced ? (
                                  <>
                                    <Check size={11} /> Gỡ
                                  </>
                                ) : (
                                  'Đặt'
                                )}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  if (!onBuyHouseFurniture) return;
                                  const res = onBuyHouseFurniture(item.id, selectedStyle.id);
                                  if (res.ok) {
                                    soundService.playCoin();
                                    triggerPetLove(true);
                                    onShowToast(
                                      `Đã đặt ${item.name} (${selectedStyle.label})!`,
                                      'success'
                                    );
                                  } else {
                                    onShowToast(res.reason ?? 'Không đủ vàng!', 'error');
                                  }
                                }}
                                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#f5d7a3] hover:bg-[#ecc785] text-[#6a441f] font-black text-[11px] border-2 border-[#be9150] tabular-nums whitespace-nowrap"
                              >
                                {price === 0 ? 'Miễn phí' : `${price.toLocaleString()}🪙`}
                              </button>
                            )}
                          </div>

                          {/* 2-3 Style/Color Swatches */}
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#efe4d4]">
                            <div className="flex items-center gap-1.5">
                              {item.styles.map(st => {
                                const active = st.id === selectedStyle.id;
                                const owned = ownedStyles.includes(st.id);
                                return (
                                  <button
                                    key={st.id}
                                    type="button"
                                    onClick={() =>
                                      setPreviewStyleByItem(prev => ({ ...prev, [item.id]: st.id }))
                                    }
                                    title={`${st.label}${owned ? ' (Đã có)' : ''}`}
                                    className={`w-6 h-6 rounded-full border-2 transition ${
                                      active
                                        ? 'scale-110 ring-2 ring-[#8a6139]/40 border-[#5c402d]'
                                        : 'border-[#c2a082] opacity-80 hover:opacity-100'
                                    }`}
                                    style={{ backgroundColor: st.color }}
                                  />
                                );
                              })}
                            </div>
                            <span className="text-[10px] text-[#8a6a52] truncate">
                              {item.description}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* WALL PAINT, WALLPAPER PATTERN & FLOOR CUSTOMIZATION */}
              {drawer === 'decor' && decorSubTab === 'surfaces' && (
                <div className="space-y-4">
                  {/* Wall Paint Colors */}
                  <div>
                    <h4 className="text-xs font-black text-[#5c402d] mb-2">
                      Màu sơn tường ({roomMeta.shortName})
                    </h4>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {WALL_COLORS.map(wc => {
                        const active = roomState.wallColor === wc.color;
                        return (
                          <button
                            key={wc.id}
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              onSetRoomWall?.(activeRoom, wc.color, roomState.wallPattern);
                            }}
                            className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition ${
                              active
                                ? 'border-[#6e4a2b] bg-white shadow-sm'
                                : 'border-transparent hover:bg-white/70'
                            }`}
                          >
                            <span
                              className="w-8 h-8 rounded-full border border-[#b59575]"
                              style={{ backgroundColor: wc.color }}
                            />
                            <span className="text-[10px] font-bold text-[#6e5038] truncate max-w-full">
                              {wc.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Wallpaper Patterns */}
                  <div>
                    <h4 className="text-xs font-black text-[#5c402d] mb-2">
                      Hoa văn giấy dán tường
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {WALL_PATTERNS.map(wp => {
                        const active = roomState.wallPattern === wp.id;
                        return (
                          <button
                            key={wp.id}
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              onSetRoomWall?.(activeRoom, roomState.wallColor, wp.id);
                            }}
                            className={`px-3 py-2.5 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                              active
                                ? 'bg-[#8cb582] text-white border-[#4f7348]'
                                : 'bg-white text-[#5c402d] border-[#dfd0bc] hover:bg-[#f5ece0]'
                            }`}
                          >
                            <span>{wp.icon}</span>
                            <span>{wp.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Floor Styles */}
                  <div>
                    <h4 className="text-xs font-black text-[#5c402d] mb-2">
                      Chất liệu sàn nhà
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {FLOOR_STYLES.map(fl => {
                        const active = roomState.floorId === fl.id;
                        return (
                          <button
                            key={fl.id}
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              onSetRoomFloor?.(activeRoom, fl.id);
                            }}
                            className={`p-2.5 rounded-xl border-2 flex items-center gap-2.5 transition text-left ${
                              active
                                ? 'bg-[#f1f8ef] border-[#668c5e]'
                                : 'bg-white border-[#dfd0bc] hover:bg-[#f8f1e6]'
                            }`}
                          >
                            <span
                              className="w-9 h-9 rounded-lg border border-[#a88a68] shrink-0"
                              style={{
                                background: `linear-gradient(135deg, ${fl.color} 0%, ${fl.accent} 100%)`,
                              }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-black text-[#5c402d] truncate">{fl.label}</div>
                              <div className="text-[10px] font-bold text-[#8a6a52]">
                                {active ? 'Đang dùng' : 'Áp dụng'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 8 BREEDS ADOPTION DRAWER */}
              {drawer === 'breeds' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DOG_BREEDS.map(breed => {
                    const isCurrent = guardDog.breedId === breed.id;
                    const locked = playerLevel < breed.requiredLevel;
                    const canAfford = playerCoins >= breed.upgradeCost;
                    return (
                      <div
                        key={breed.id}
                        className={`rounded-2xl p-2.5 border flex items-center justify-between gap-2 ${
                          isCurrent ? 'bg-[#edf7ea] border-[#9ec498]' : 'bg-white border-[#e0c8ae]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="shrink-0 w-14 h-12 rounded-xl bg-[#fbf3e7] border border-[#e0c8ae] flex items-center justify-center overflow-hidden">
                            <PetSpriteArt breed={breed} className="w-12 h-11" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-black text-xs text-[#5c402d] truncate">{breed.name}</div>
                            <div className="text-[10px] font-bold text-[#8a6a52] tabular-nums">
                              Đuổi trộm {Math.round(breed.biteChance * 100)}% · Lv.{breed.requiredLevel}
                            </div>
                            <p className="text-[9.5px] text-[#9b7e68] line-clamp-1">{breed.description}</p>
                          </div>
                        </div>

                        {isCurrent ? (
                          <span className="shrink-0 px-2.5 py-1 rounded-xl bg-[#cfe3ca] text-[#355230] font-black text-[10px] flex items-center gap-0.5 whitespace-nowrap">
                            <Sparkles size={11} /> Đang nuôi
                          </span>
                        ) : locked ? (
                          <span className="shrink-0 text-[10px] font-black text-rose-700 whitespace-nowrap">
                            Lv.{breed.requiredLevel}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              const ok = onUpgradeDog(breed.id);
                              if (ok) {
                                soundService.playCoin();
                                triggerPetLove(true);
                                onShowToast(`Chào đón bé ${breed.name} về nhà mới!`, 'success');
                              } else {
                                onShowToast('Không đủ vàng để nhận nuôi!', 'error');
                              }
                            }}
                            className={`shrink-0 px-2.5 py-1.5 rounded-xl font-black text-[11px] border-2 tabular-nums whitespace-nowrap ${
                              canAfford
                                ? 'bg-[#b5d2e3] hover:bg-[#a1c4d9] text-[#28485c] border-[#648ca3]'
                                : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                            }`}
                          >
                            {breed.upgradeCost === 0 ? 'Chọn' : `${breed.upgradeCost.toLocaleString()}🪙`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3 Interactive Mini-Games Modal */}
      {showMiniGames && onCompleteMiniGame && (
        <PetMiniGamesModal
          breed={currentBreed}
          petName={guardDog.name}
          equippedIds={equippedIds}
          remainingByGame={petMiniGameRemaining}
          onComplete={onCompleteMiniGame}
          onShowToast={onShowToast}
          onClose={() => setShowMiniGames(false)}
        />
      )}

      {/* Quick Feed Purchase Modal when out of pet food */}
      {missingFeedId && onBuyFeed && (
        <QuickFeedShopModal
          feedInventory={feedInventory}
          playerCoins={playerCoins}
          playerGems={playerGems}
          focusFeedId={missingFeedId}
          categoryFilter="pet"
          onBuyFeed={onBuyFeed}
          onShowToast={onShowToast}
          onClose={() => setMissingFeedId(null)}
        />
      )}
    </div>
  );
};
