import React, { useState, useEffect, useMemo } from 'react';
import {
  GuardDogState,
  PetItemConfig,
  FeedTypeId,
  PetMiniGameId,
  HouseDecorState,
} from '../types/game';
import {
  DOG_BREEDS,
  PET_ITEMS_CONFIG,
  RARITY_BADGES,
  FEEDS_CONFIG,
} from '../data/gameConfig';
import { createDefaultHouseDecorState } from '../data/houseDecorConfig';
import { soundService } from '../services/sound';
import { ambientMusic, resolveCurrentTimeOfDay, MusicTimeOfDay } from '../services/ambientMusic';
import { PetSpriteArt, PetMood } from './PetSpriteArt';
import { PetMiniGamesModal } from './PetMiniGamesModal';
import { QuickFeedShopModal } from './QuickFeedShopModal';
import {
  Heart,
  ShieldCheck,
  Clock,
  Sparkles,
  Coins,
  Gem,
  ArrowLeft,
  Utensils,
  Gamepad2,
  Music,
  VolumeX,
} from 'lucide-react';

interface GuardDogModalProps {
  guardDog: GuardDogState;
  houseDecor?: HouseDecorState;
  feedInventory?: Record<string, number>;
  playerCoins: number;
  playerGems?: number;
  playerLevel: number;
  effectiveBiteChance: number;
  petMiniGameRemaining?: Record<PetMiniGameId, number>;
  onFeedDog: () => boolean;
  onFeedPetFromStock?: (
    foodId: 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate'
  ) => { ok: boolean; reason?: string; guardHours?: number; xpBonus?: number; name?: string };
  onBuyFeed?: (
    feedId: FeedTypeId | string,
    payWith: 'coins' | 'gems'
  ) => { ok: boolean; added: number; name?: string; reason?: string };
  onBuyPetItem: (itemId: string) => { ok: boolean; reason?: string; item?: PetItemConfig };
  onToggleAccessory: (itemId: string) => boolean;
  onCompleteMiniGame?: (gameId: PetMiniGameId) => {
    rewarded: boolean;
    coins: number;
    xp: number;
    friendlinessGain: number;
    remaining: number;
  };
  onUpgradeDog: (breedId: string) => boolean;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

type PetDrawer = 'none' | 'food' | 'accessories' | 'breeds';

function formatGuardTime(ms: number): string {
  if (ms <= 0) return 'Hết giờ gác';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}g ${m}p`;
  return `${m}p ${s}s`;
}

/** Dedicated 1-Room Cozy Pet House (separated from Player's Multi-Room House) */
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
  onCompleteMiniGame,
  onUpgradeDog,
  onShowToast,
  onClose,
}) => {
  const [drawer, setDrawer] = useState<PetDrawer>('none');
  const [showMiniGames, setShowMiniGames] = useState(false);
  const [missingFeedId, setMissingFeedId] = useState<FeedTypeId | null>(null);
  const [petMood, setPetMood] = useState<PetMood>('normal');
  const [heartFx, setHeartFx] = useState<number[]>([]);
  const [musicState, setMusicState] = useState({
    enabled: ambientMusic.isEnabled(),
    volume: ambientMusic.getVolume(),
  });
  const [timeOfDay, setTimeOfDay] = useState<MusicTimeOfDay>(() => resolveCurrentTimeOfDay());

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

  const isNight = timeOfDay === 'night';
  const safeHouse = useMemo(
    () => houseDecor ?? createDefaultHouseDecorState(),
    [houseDecor]
  );
  const wallTint = safeHouse.rooms?.living?.wallColor || '#f9eedf';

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

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#f5e9d9]">
      {/* Cozy Single-Room Pet House SVG Backdrop */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <svg
          viewBox="0 0 1200 760"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          aria-label="Nhà thú cưng ấm cúng"
        >
          <defs>
            <linearGradient id="petFloorGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e5caa2" />
              <stop offset="100%" stopColor="#cba371" />
            </linearGradient>
            <linearGradient id="petWindowSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#3d5070' : '#a9dbf5'} />
              <stop offset="100%" stopColor={isNight ? '#607491' : '#e6f5fc'} />
            </linearGradient>
          </defs>

          {/* Soft pastel cream wall */}
          <rect x="0" y="0" width="1200" height="470" fill={wallTint} />
          {/* Subtle wood wainscoting */}
          <rect x="0" y="390" width="1200" height="80" fill="#e6cfa9" />
          <line x1="0" y1="390" x2="1200" y2="390" stroke="#9e744e" strokeWidth="4" />
          {/* Warm wood plank floor */}
          <rect x="0" y="470" width="1200" height="290" fill="url(#petFloorGrad)" />
          {[520, 580, 640, 700].map(y => (
            <line key={y} x1="0" y1={y} x2="1200" y2={y} stroke="#b08454" strokeWidth="2" opacity="0.45" />
          ))}

          {/* Arched sunlit window looking out to garden */}
          <g transform="translate(465, 95)">
            <path
              d="M0 190 V80 A135 80 0 0 1 270 80 V190 Z"
              fill="url(#petWindowSky)"
              stroke="#8c6340"
              strokeWidth="12"
            />
            {isNight ? (
              <circle cx="195" cy="70" r="22" fill="#fff4bd" />
            ) : (
              <g fill="#ffffff" opacity="0.88">
                <ellipse cx="82" cy="74" rx="28" ry="14" />
                <ellipse cx="105" cy="68" rx="22" ry="12" />
                <ellipse cx="198" cy="96" rx="24" ry="11" />
              </g>
            )}
            {/* Window mullions */}
            <line x1="135" y1="4" x2="135" y2="190" stroke="#8c6340" strokeWidth="6" />
            <line x1="0" y1="120" x2="270" y2="120" stroke="#8c6340" strokeWidth="6" />
            <rect x="-18" y="186" width="306" height="18" rx="7" fill="#c99b6b" stroke="#7d5634" strokeWidth="3" />
          </g>

          {/* Cute paw-print garland on wall */}
          <path d="M120 130 Q300 205 460 155" stroke="#a67c52" strokeWidth="2.5" fill="none" />
          <path d="M740 155 Q900 205 1080 130" stroke="#a67c52" strokeWidth="2.5" fill="none" />
          {[190, 270, 350, 850, 930, 1010].map((px, i) => (
            <polygon
              key={px}
              points={`${px},${158 + (i % 2) * 14} ${px - 14},${158 + (i % 2) * 14} ${px - 7},${184 + (i % 2) * 14}`}
              fill={['#f4b6bc', '#bfe0bc', '#f8dfa4'][i % 3]}
              stroke="#7d5d43"
              strokeWidth="1.8"
            />
          ))}

          {/* Left cozy wooden toy shelf & potted plant */}
          <g transform="translate(105, 340)">
            <rect x="0" y="75" width="160" height="18" rx="6" fill="#c99d6e" stroke="#755032" strokeWidth="3" />
            <ellipse cx="42" cy="60" rx="22" ry="16" fill="#9bc28f" stroke="#53754a" strokeWidth="2.5" />
            <rect x="26" y="60" width="32" height="18" rx="4" fill="#d99a74" stroke="#755032" strokeWidth="2.5" />
            <circle cx="115" cy="60" r="16" fill="#f2b2b8" stroke="#755032" strokeWidth="2.5" />
          </g>

          {/* Right cozy pet food/water bowl station & scratching post */}
          <g transform="translate(880, 495)">
            <ellipse cx="70" cy="40" rx="95" ry="22" fill="#d4b38c" stroke="#8a6340" strokeWidth="2.5" />
            {/* Food bowl */}
            <path d="M12 22 L20 44 H62 L70 22 Z" fill="#e88d93" stroke="#6b4432" strokeWidth="2.5" />
            <ellipse cx="41" cy="22" rx="29" ry="9" fill="#9e6238" stroke="#6b4432" strokeWidth="2" />
            {/* Water bowl */}
            <path d="M78 24 L86 44 H122 L130 24 Z" fill="#89c4d9" stroke="#6b4432" strokeWidth="2.5" />
            <ellipse cx="104" cy="24" rx="26" ry="8" fill="#bce6f5" stroke="#6b4432" strokeWidth="2" />
          </g>

          {/* Round soft woven pet rug centered under pet */}
          <ellipse cx="600" cy="600" rx="250" ry="72" fill="#fbf2e3" stroke="#cfa97c" strokeWidth="4" />
          <ellipse cx="600" cy="600" rx="205" ry="56" fill="#f2dede" stroke="#d49aa0" strokeWidth="2.5" strokeDasharray="10 7" />

          {/* Plush pet cushion bed */}
          <ellipse cx="600" cy="585" rx="150" ry="44" fill="#f3d4b8" stroke="#8a5f3c" strokeWidth="3.5" />
          <ellipse cx="600" cy="576" rx="112" ry="30" fill="#fff7ee" stroke="#c89e78" strokeWidth="2.5" />
        </svg>

        {/* Big Interactive Pet Center Stage */}
        <button
          type="button"
          onClick={() => triggerPetLove(true)}
          className="cursor-pointer absolute left-1/2 bottom-[14%] sm:bottom-[15%] -translate-x-1/2 w-52 h-48 sm:w-64 sm:h-60 flex items-end justify-center focus:outline-none active:scale-[0.97] transition-transform"
          aria-label={`Vuốt ve ${guardDog.name}`}
          title={`Bấm để vuốt ve ${guardDog.name}`}
        >
          <PetSpriteArt
            breed={currentBreed}
            equippedIds={equippedIds}
            mood={petMood}
            className="w-full h-full drop-shadow-[0_10px_14px_rgba(92,64,45,0.22)]"
          />
          {heartFx.map(id => (
            <span
              key={id}
              className="pointer-events-none absolute top-[14%] left-1/2 text-4xl animate-zone-heart"
            >
              💗
            </span>
          ))}
        </button>

        {/* Top Bar (Simple & Clean — NO Multi-room tabs) */}
        <div className="absolute top-2 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none z-20">
          <div className="pointer-events-auto flex items-center gap-2 bg-[#fffaf3]/94 backdrop-blur-md pl-1.5 pr-3 py-1 rounded-full border-2 border-[#c2a082] shadow-[0_3px_10px_rgba(122,84,62,0.18)]">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-[#f0dec6] hover:bg-[#e7d0b2] border border-[#b08d6c] flex items-center justify-center text-[#5c402d] transition"
              aria-label="Về nông trại"
            >
              <ArrowLeft size={16} strokeWidth={2.5} />
            </button>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xs sm:text-sm text-[#5c402d] whitespace-nowrap">
                  🐾 {currentBreed.name}
                </span>
                <span className="text-[11px] font-black text-[#9b555a] whitespace-nowrap">
                  <Heart size={10} className="inline fill-[#d97b82] text-[#d97b82] mr-0.5" />
                  {friendliness}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#8a6a52]">
                <span className="flex items-center gap-0.5 whitespace-nowrap">
                  <ShieldCheck size={10} className="text-[#699964]" /> Đuổi trộm {Math.round(effectiveBiteChance * 100)}%
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-0.5 whitespace-nowrap">
                  <Clock size={10} /> {isGuardingActive ? formatGuardTime(remainingMs) : 'Đang đói'}
                </span>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                ambientMusic.unlock();
                ambientMusic.setEnabled(!musicState.enabled);
              }}
              className={`h-8 px-2.5 rounded-full border flex items-center gap-1 text-[11px] font-black shadow-sm transition whitespace-nowrap ${
                musicState.enabled
                  ? 'bg-[#e8f4e5]/92 border-[#93b98c] text-[#456e3f]'
                  : 'bg-[#f4ebe0]/92 border-[#c2a082] text-[#8c6b53]'
              }`}
              title={musicState.enabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            >
              {musicState.enabled ? <Music size={13} /> : <VolumeX size={13} />}
              <span className="hidden sm:inline">{musicState.enabled ? 'Nhạc bật' : 'Tắt nhạc'}</span>
            </button>
            <div className="bg-[#fff7e6]/94 backdrop-blur-md border border-[#cfa97c] rounded-full px-2.5 py-1 flex items-center gap-1 text-xs font-black text-[#6b4928] tabular-nums h-8">
              <Coins size={12} className="text-amber-600" />
              {playerCoins.toLocaleString()}
            </div>
            <div className="hidden sm:flex bg-[#eef6fa]/94 backdrop-blur-md border border-[#9ebecf] rounded-full px-2.5 py-1 items-center gap-1 text-xs font-black text-[#3b5d70] tabular-nums h-8">
              <Gem size={12} className="text-sky-600" />
              {playerGems.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Dedicated Pet Bottom Dock */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-[#fff9f0]/95 backdrop-blur-md p-1.5 rounded-2xl border-2 border-[#c2a082] shadow-[0_8px_22px_rgba(122,84,62,0.25)] max-w-[96vw] overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowMiniGames(true);
            }}
            className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#f4a8aa] to-[#e4868b] hover:brightness-105 text-white border-2 border-[#9b555a] font-black text-xs shadow-[0_2px_0_#9b555a] active:translate-y-0.5 transition whitespace-nowrap"
          >
            <Gamepad2 size={15} /> Chơi cùng
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setDrawer(prev => (prev === 'food' ? 'none' : 'food'));
            }}
            className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
              drawer === 'food'
                ? 'bg-[#e6c496] border-[#8a6139] text-[#53381f]'
                : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
            }`}
          >
            <Utensils size={14} /> Cho ăn
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setDrawer(prev => (prev === 'accessories' ? 'none' : 'accessories'));
            }}
            className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
              drawer === 'accessories'
                ? 'bg-[#f2ced2] border-[#9b666c] text-[#64383d]'
                : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
            }`}
          >
            🎀 Phụ kiện
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setDrawer(prev => (prev === 'breeds' ? 'none' : 'breeds'));
            }}
            className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 font-black text-xs transition whitespace-nowrap ${
              drawer === 'breeds'
                ? 'bg-[#d0e1ea] border-[#5d8296] text-[#2e4f61]'
                : 'bg-[#f8eee0] hover:bg-[#f0e0ca] border-[#c6a584] text-[#6a4c36]'
            }`}
          >
            🐾 Nhận nuôi (8)
          </button>
        </div>

        {/* Slide-Up Pet Care Drawer */}
        {drawer !== 'none' && (
          <div className="absolute bottom-[68px] left-1/2 -translate-x-1/2 z-40 w-[95vw] max-w-2xl max-h-[56vh] bg-[#fffaf2]/97 backdrop-blur-md rounded-3xl border-2 border-[#b59376] shadow-[0_14px_34px_rgba(92,64,45,0.28)] flex flex-col overflow-hidden animate-fade-in">
            <div className="shrink-0 px-4 py-2.5 bg-[#f3e5d2] border-b border-[#d9bfa3] flex items-center justify-between gap-2">
              <span className="font-black text-xs sm:text-sm text-[#5c402d] truncate">
                {drawer === 'food' && '🍖 Chọn đồ ăn cho thú cưng'}
                {drawer === 'accessories' && '🎀 Phụ kiện mặc cho thú cưng'}
                {drawer === 'breeds' && '🐾 Chọn bé thú cưng (8 loài Adorable Home)'}
              </span>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="shrink-0 w-7 h-7 rounded-full bg-[#e6d0b4] hover:bg-[#d7be9d] text-[#5c402d] font-black text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3">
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
