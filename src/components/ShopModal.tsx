import React, { useState } from 'react';
import { CROPS_CONFIG, ANIMALS_CONFIG, FISH_CONFIG, POND_UNLOCK_LEVEL, PET_ITEMS_CONFIG, PET_DECOR_CONFIG, RARITY_BADGES, FEEDS_CONFIG, groupItemsByTier, getSoilTierByLevel } from '../data/gameConfig';
import { getCropSprite } from '../utils/sprites';
import {
  AvatarConfig,
  EquippedOutfitState,
  FashionCategory,
  FashionItemConfig,
  FashionRarity,
  FishWaterCategory,
  PetItemConfig,
  PetDecorItemConfig,
  PetRoomDecorState,
  FeedTypeId,
} from '../types/game';
import {
  FASHION_CATEGORIES,
  FASHION_RARITY_META,
  getFashionItemsByCategory,
} from '../data/fashionConfig';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import { ProgressionFilterBar, TierSectionHeader, UnlockFilterMode } from './ProgressionFilterBar';
import { soundService } from '../services/sound';
import { Store, Coins, Clock, Check, Sparkles, Gem, Shirt } from 'lucide-react';

interface ShopModalProps {
  playerCoins: number;
  playerGems?: number;
  playerLevel: number;
  pondFishCount?: number;
  pondCapacity?: number;
  ownedPetAccessoryIds?: string[];
  petRoomDecor?: PetRoomDecorState;
  feedInventory?: Record<string, number>;
  avatarConfig?: AvatarConfig;
  ownedOutfits?: string[];
  equippedOutfit?: EquippedOutfitState;
  initialTab?: ShopTab;
  onBuySeed: (cropId: string, quantity: number) => boolean;
  onBuyAnimal: (animalId: string) => boolean;
  onBuyFish?: (fishId: string) => boolean;
  onBuyPetItem?: (itemId: string) => { ok: boolean; reason?: string; item?: PetItemConfig };
  onBuyDecor?: (decorId: string) => { ok: boolean; reason?: string; item?: PetDecorItemConfig };
  onToggleDecor?: (decorId: string) => boolean;
  onBuyFeed?: (feedId: FeedTypeId | string, payWith: 'coins' | 'gems') => { ok: boolean; added: number; name?: string; reason?: string };
  onBuyFashion?: (itemId: string, payWith: 'coins' | 'gems') => { ok: boolean; reason?: string; item?: FashionItemConfig };
  onEquipFashion?: (itemId: string) => boolean;
  onOpenWardrobe?: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export type ShopTab = 'seeds' | 'animals' | 'fish' | 'feeds' | 'pets' | 'decor' | 'fashion';

function formatShortTime(sec: number): string {
  if (sec >= 3600) {
    const h = Math.floor(sec / 3600);
    const m = Math.round((sec % 3600) / 60);
    return m > 0 ? `${h}g${m}p` : `${h}g`;
  }
  if (sec >= 60) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s > 0 ? `${m}p${s}s` : `${m}p`;
  }
  return `${sec}s`;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  playerCoins,
  playerGems = 0,
  playerLevel,
  pondFishCount = 0,
  pondCapacity = 6,
  ownedPetAccessoryIds = [],
  petRoomDecor,
  feedInventory = {},
  avatarConfig,
  ownedOutfits = [],
  equippedOutfit,
  initialTab = 'seeds',
  onBuySeed,
  onBuyAnimal,
  onBuyFish,
  onBuyPetItem,
  onBuyDecor,
  onToggleDecor,
  onBuyFeed,
  onBuyFashion,
  onEquipFashion,
  onOpenWardrobe,
  onShowToast,
  onClose,
}) => {
  const [shopTab, setShopTab] = useState<ShopTab>(initialTab);
  const [buyQty, setBuyQty] = useState<number>(5);
  const [unlockMode, setUnlockMode] = useState<UnlockFilterMode>('unlocked');
  const [fishWaterFilter, setFishWaterFilter] = useState<'all' | FishWaterCategory>('all');
  const [fashionCat, setFashionCat] = useState<FashionCategory>('hat');
  const [fashionRarity, setFashionRarity] = useState<'all' | FashionRarity>('all');

  const pondUnlocked = playerLevel >= POND_UNLOCK_LEVEL;
  const pondFull = pondFishCount >= pondCapacity;
  const decorOwned = petRoomDecor?.ownedIds ?? ['dec_pink_cushion'];
  const decorEquipped = petRoomDecor?.equippedBySlot ?? { bed: 'dec_pink_cushion' };

  const fashionItems = getFashionItemsByCategory(fashionCat).filter(item =>
    fashionRarity === 'all' ? true : item.rarity === fashionRarity
  );

  const tabs: Array<{ id: ShopTab; label: string }> = [
    { id: 'seeds', label: '🌱 Hạt giống' },
    { id: 'fashion', label: '👗 Thời trang (240)' },
    { id: 'animals', label: '🐮 Vật nuôi' },
    { id: 'fish', label: '🐟 Cá giống' },
    { id: 'feeds', label: '🌾 Thức ăn' },
    { id: 'pets', label: '🐾 Thú cưng & Item' },
    { id: 'decor', label: '🛋️ Nội thất & Decor' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4">
      <div className="bg-[#fffdf5] rounded-3xl max-w-2xl w-full shadow-[0_14px_38px_rgba(0,0,0,0.42)] border-4 border-amber-900 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Glossy 2.5D Header Bar */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-emerald-500 to-emerald-700 px-5 py-3.5 border-b-4 border-amber-900 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-amber-100 border-2 border-amber-900 rounded-2xl flex items-center justify-center shadow-[0_3px_0_#78350f]">
              <Store className="text-emerald-800" size={22} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.35)] leading-tight truncate">
                Cửa Hàng Nông Trại
              </h2>
              <p className="text-[11px] font-bold text-emerald-100 truncate">Hạt giống · Vật nuôi · Cá · Thức ăn · Phụ kiện</p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            <div className="bg-amber-100 text-amber-950 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-1 border-2 border-amber-900 shadow-[0_2px_0_#78350f] tabular-nums">
              <Coins size={14} className="text-amber-600" />
              {playerCoins.toLocaleString()}
            </div>
            <div className="hidden sm:flex bg-sky-100 text-sky-950 px-2.5 py-1.5 rounded-2xl font-black text-xs sm:text-sm items-center gap-1 border-2 border-sky-900 shadow-[0_2px_0_#0c4a6e] tabular-nums">
              <Gem size={14} className="text-sky-600" />
              {playerGems.toLocaleString()}
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 bg-rose-500 hover:bg-rose-600 text-white font-black text-base rounded-full border-2 border-rose-950 shadow-[0_3px_0_#881337] active:translate-y-0.5 transition flex items-center justify-center"
              aria-label="Đóng cửa hàng"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 4 Raised 3D Tabs - shrink-0 ensures full height never clips */}
        <div className="shrink-0 px-4 pt-3 pb-3.5 bg-[#f5ebd4] border-b-2 border-amber-900/20 flex items-center gap-2 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => {
                soundService.playClick();
                setShopTab(t.id);
              }}
              className={`shrink-0 px-3.5 py-2 rounded-2xl font-black text-xs whitespace-nowrap border-2 transition active:translate-y-0.5 leading-normal ${
                shopTab === t.id
                  ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 border-amber-900 shadow-[0_3px_0_#78350f]'
                  : 'bg-[#fffdf5] text-amber-900 border-amber-800/40 hover:border-amber-800 shadow-[0_2px_0_rgba(120,53,15,0.25)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Sub-bar: Quick Quantity (Seeds) or Pond Status (Fish) */}
        {shopTab === 'seeds' && (
          <div className="shrink-0 mx-4 mt-3 mb-1 space-y-2">
            <div className="flex items-center justify-between gap-2 bg-emerald-50 px-3.5 py-2 rounded-2xl border-2 border-emerald-700/30">
              <span className="text-xs font-black text-emerald-950">Số lượng mua nhanh:</span>
              <div className="flex gap-1.5">
                {[1, 5, 10].map(qty => (
                  <button
                    key={qty}
                    onClick={() => {
                      soundService.playClick();
                      setBuyQty(qty);
                    }}
                    className={`px-3 py-1 rounded-xl font-black text-xs border-2 transition active:translate-y-0.5 ${
                      buyQty === qty
                        ? 'bg-emerald-600 text-white border-emerald-900 shadow-[0_2px_0_#064e3b]'
                        : 'bg-white text-emerald-900 border-emerald-400 hover:bg-emerald-100'
                    }`}
                  >
                    {qty} hạt
                  </button>
                ))}
              </div>
            </div>
            <ProgressionFilterBar
              mode={unlockMode}
              onModeChange={setUnlockMode}
              playerLevel={playerLevel}
              unlockedCount={CROPS_CONFIG.filter(c => playerLevel >= c.requiredLevel).length}
              totalCount={CROPS_CONFIG.length}
              compact
            />
          </div>
        )}

        {shopTab === 'animals' && (
          <div className="shrink-0 mx-4 mt-3 mb-1">
            <ProgressionFilterBar
              mode={unlockMode}
              onModeChange={setUnlockMode}
              playerLevel={playerLevel}
              unlockedCount={ANIMALS_CONFIG.filter(a => playerLevel >= a.requiredLevel).length}
              totalCount={ANIMALS_CONFIG.length}
              compact
            />
          </div>
        )}

        {shopTab === 'fish' && (() => {
          const catFish = FISH_CONFIG.filter(f =>
            !f.exclusiveBadge && (fishWaterFilter === 'all' ? true : (f.waterCategory ?? 'freshwater') === fishWaterFilter)
          );
          return (
            <div className="shrink-0 mx-4 mt-3 mb-1 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap bg-sky-50 px-3.5 py-2 rounded-2xl border-2 border-sky-700/30 text-xs font-black text-sky-950">
                <span>
                  {pondUnlocked
                    ? `Ao cá hiện có: ${pondFishCount}/${pondCapacity} con`
                    : `🔒 Ao cá mở khóa ở Cấp ${POND_UNLOCK_LEVEL} (Bạn đang Cấp ${playerLevel})`}
                </span>
                <div className="flex items-center gap-1">
                  {([
                    { id: 'all', label: 'Tất cả' },
                    { id: 'freshwater', label: '🐟 Nước ngọt' },
                    { id: 'seafood', label: '🦐 Hải sản' },
                  ] as const).map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setFishWaterFilter(f.id);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10.5px] font-black border transition ${
                        fishWaterFilter === f.id
                          ? 'bg-sky-600 text-white border-sky-900'
                          : 'bg-white text-sky-900 border-sky-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <ProgressionFilterBar
                mode={unlockMode}
                onModeChange={setUnlockMode}
                playerLevel={playerLevel}
                unlockedCount={catFish.filter(f => playerLevel >= f.requiredLevel).length}
                totalCount={catFish.length}
                compact
                tone="pond"
              />
            </div>
          );
        })()}

        {shopTab === 'feeds' && (
          <div className="shrink-0 mx-4 mt-3 mb-1 flex items-center justify-between gap-2 flex-wrap bg-amber-50 px-3.5 py-2 rounded-2xl border-2 border-amber-700/30 text-xs font-black text-amber-950">
            <span>🌾 Thức ăn chăn nuôi (lưu kho dùng chung cho Chuồng trại, Ao cá & Thú cưng)</span>
            <span className="text-sky-700 flex items-center gap-1">
              <Gem size={13} /> {playerGems.toLocaleString()}
            </span>
          </div>
        )}

        {shopTab === 'pets' && (
          <div className="shrink-0 mx-4 mt-3 mb-1 flex items-center justify-between bg-amber-50 px-3.5 py-2 rounded-2xl border-2 border-amber-700/30 text-xs font-black text-amber-950">
            <span className="flex items-center gap-1">
              <Sparkles size={14} className="text-amber-600 shrink-0" /> Thức ăn kéo dài giờ gác · Phụ kiện hiển thị trực tiếp trên thú cưng!
            </span>
          </div>
        )}

        {shopTab === 'decor' && (
          <div className="shrink-0 mx-4 mt-3 mb-1 flex items-center justify-between bg-[#fbf2e4] px-3.5 py-2 rounded-2xl border-2 border-[#d4b79a] text-xs font-black text-[#5c402d]">
            <span>🛋️ Nội thất phong cách Nhật Bản (Adorable Home) bài trí trong phòng thú cưng</span>
          </div>
        )}

        {shopTab === 'fashion' && (
          <div className="shrink-0 px-4 pt-2.5 pb-1 space-y-2">
            {/* 8 Fashion Category Pills (30 items each) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {FASHION_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setFashionCat(cat.id);
                  }}
                  className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-black border-2 transition whitespace-nowrap ${
                    fashionCat === cat.id
                      ? 'bg-rose-500 text-white border-rose-900 shadow-[0_2px_0_#4c0519]'
                      : 'bg-white text-amber-950 border-amber-800/30 hover:border-rose-400'
                  }`}
                >
                  {cat.icon} {cat.shortLabel} (30)
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1">
                {(['all', 'common', 'rare', 'special'] as const).map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setFashionRarity(r);
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition ${
                      fashionRarity === r
                        ? 'bg-amber-900 text-white border-amber-950'
                        : 'bg-amber-50 text-amber-900 border-amber-300'
                    }`}
                  >
                    {r === 'all' ? 'Tất cả' : FASHION_RARITY_META[r].label}
                  </button>
                ))}
              </div>
              {onOpenWardrobe && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onOpenWardrobe();
                  }}
                  className="px-2.5 py-1 rounded-xl bg-pink-100 hover:bg-pink-200 text-rose-900 border border-rose-400 text-[10.5px] font-black flex items-center gap-1"
                >
                  <Shirt size={12} /> Mở Tủ Đồ ({ownedOutfits.length})
                </button>
              )}
            </div>
          </div>
        )}

        {/* Item Grid - ONLY this area scrolls */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
          {shopTab === 'seeds' &&
            (() => {
              const filteredCrops =
                unlockMode === 'unlocked'
                  ? CROPS_CONFIG.filter(c => playerLevel >= c.requiredLevel)
                  : CROPS_CONFIG;
              const groups = groupItemsByTier(filteredCrops, c => c.requiredLevel);
              return (
                <div className="col-span-full space-y-4">
                  {groups.map(({ tier, items }) => (
                    <div key={tier.id} className="space-y-2.5">
                      <TierSectionHeader tier={tier} playerLevel={playerLevel} count={items.length} />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {items.map(crop => {
                          const totalCost = crop.seedPrice * buyQty;
                          const isLocked = playerLevel < crop.requiredLevel;
                          const badge = RARITY_BADGES[crop.rarity ?? 'common'];
                          const reqSoilLv = crop.requiredSoilLevel ?? 1;
                          const reqSoil = getSoilTierByLevel(reqSoilLv);
                          const cropSprite = getCropSprite(crop.id) || crop.imageUrl || crop.imgUrl;

                          return (
                            <div
                              key={crop.id}
                              className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(120,53,15,0.14)] transition ${
                                isLocked
                                  ? 'bg-slate-100 border-slate-300 opacity-65'
                                  : 'bg-white border-amber-800/30 hover:border-emerald-600'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <span className="text-3xl bg-amber-50 w-13 h-13 p-1 rounded-2xl border-2 border-amber-800/25 shadow-inner flex items-center justify-center shrink-0 overflow-hidden">
                                  {cropSprite ? (
                                    <img
                                      src={cropSprite}
                                      alt={crop.name}
                                      className="w-full h-full object-contain scale-105"
                                    />
                                  ) : (
                                    crop.icon
                                  )}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h4 className="font-black text-amber-950 text-sm">{crop.name}</h4>
                                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.className}`}>
                                      {badge.label}
                                    </span>
                                    <span
                                      className="text-[9px] font-black px-1.5 py-0.5 rounded-md text-white inline-flex items-center gap-1 shadow-sm"
                                      style={{ backgroundColor: reqSoil.badgeColor }}
                                      title={`Yêu cầu ${reqSoil.name} (Cấp ${reqSoilLv})`}
                                    >
                                      Đất Cấp {reqSoilLv}+
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">{crop.description}</p>
                                  <div className="flex items-center gap-2.5 mt-1.5 text-[11px] font-extrabold text-amber-900/80 flex-wrap">
                                    <span className="flex items-center gap-0.5">
                                      <Clock size={11} /> {formatShortTime(crop.growthTime)}
                                    </span>
                                    <span className="text-emerald-700">Bán {crop.sellPrice.toLocaleString()} 🪙</span>
                                    <span className="text-sky-700">+{crop.xpReward} XP</span>
                                  </div>
                                </div>
                              </div>

                              <div className="mt-3 pt-2.5 border-t border-amber-900/15 flex items-center justify-between gap-2">
                                <span className="font-black text-amber-800 text-xs">
                                  {totalCost.toLocaleString()} 🪙 <span className="text-[10px] text-slate-500 font-bold">({buyQty} hạt)</span>
                                </span>

                                {isLocked ? (
                                  <span className="text-[11px] font-black text-rose-700 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                                    🔒 Mở ở Lv.{crop.requiredLevel}
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => {
                                      const ok = onBuySeed(crop.id, buyQty);
                                      if (ok) {
                                        soundService.playCoin();
                                        onShowToast(`Đã mua ${buyQty} hạt giống ${crop.name}!`, 'success');
                                      } else {
                                        onShowToast('Không đủ vàng để mua!', 'error');
                                      }
                                    }}
                                    className="bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-black text-xs px-4 py-1.5 rounded-xl border-2 border-emerald-900 shadow-[0_3px_0_#064e3b] active:translate-y-0.5 transition"
                                  >
                                    Mua
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

          {shopTab === 'animals' &&
            (() => {
              const filteredAnimals =
                unlockMode === 'unlocked'
                  ? ANIMALS_CONFIG.filter(a => playerLevel >= a.requiredLevel)
                  : ANIMALS_CONFIG;
              const groups = groupItemsByTier(filteredAnimals, a => a.requiredLevel);
              return (
                <div className="col-span-full space-y-4">
                  {groups.map(({ tier, items }) => (
                    <div key={tier.id} className="space-y-2.5">
                      <TierSectionHeader tier={tier} playerLevel={playerLevel} count={items.length} />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {items.map(animal => {
                          const isLocked = playerLevel < animal.requiredLevel;
                          const badge = RARITY_BADGES[animal.rarity ?? 'common'];

                          return (
                            <div
                              key={animal.id}
                              className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(120,53,15,0.14)] transition ${
                                isLocked
                                  ? 'bg-slate-100 border-slate-300 opacity-65'
                                  : 'bg-white border-amber-800/30 hover:border-amber-600'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <span className="text-3xl bg-amber-50 p-2 rounded-2xl border-2 border-amber-800/25 shadow-inner shrink-0">
                                  {animal.icon}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h4 className="font-black text-amber-950 text-sm">{animal.name}</h4>
                                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.className}`}>
                                      {badge.label}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">{animal.description}</p>
                                  <div className="flex items-center gap-2 mt-1.5 text-[11px] font-extrabold text-amber-900/80 flex-wrap">
                                    <span>{animal.produceIcon} {animal.produceName}</span>
                                    <span className="text-emerald-700">+{animal.produceSellPrice} 🪙</span>
                                    <span className="text-sky-700"><Clock size={10} className="inline" /> {formatShortTime(animal.productionTime)}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="mt-3 pt-2.5 border-t border-amber-900/15 flex items-center justify-between gap-2">
                                <span className="font-black text-amber-800 text-sm">{animal.buyPrice.toLocaleString()} 🪙</span>

                                {isLocked ? (
                                  <span className="text-[11px] font-black text-rose-700 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                                    🔒 Mở ở Lv.{animal.requiredLevel}
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => {
                                      const ok = onBuyAnimal(animal.id);
                                      if (ok) {
                                        soundService.playCoin();
                                        onShowToast(`Đã mua ${animal.name} thành công!`, 'success');
                                      } else {
                                        onShowToast('Không đủ vàng để mua vật nuôi!', 'error');
                                      }
                                    }}
                                    className="bg-gradient-to-b from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-xs px-4 py-1.5 rounded-xl border-2 border-amber-950 shadow-[0_3px_0_#78350f] active:translate-y-0.5 transition"
                                  >
                                    Mua nuôi
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

          {shopTab === 'fish' &&
            (() => {
              const catFish = FISH_CONFIG.filter(f =>
                !f.exclusiveBadge && (fishWaterFilter === 'all' ? true : (f.waterCategory ?? 'freshwater') === fishWaterFilter)
              );
              const filteredFish =
                unlockMode === 'unlocked'
                  ? catFish.filter(f => playerLevel >= f.requiredLevel)
                  : catFish;
              const groups = groupItemsByTier(filteredFish, f => f.requiredLevel);

              return (
                <div className="col-span-full space-y-4">
                  {groups.length === 0 ? (
                    <div className="text-center py-8 bg-sky-50 rounded-2xl border-2 border-dashed border-sky-300 text-xs font-bold text-sky-900">
                      Chưa có loài nào mở khóa ở nhóm này. Bấm &quot;Tất cả&quot; để xem trước mốc cấp mở khóa!
                    </div>
                  ) : (
                    groups.map(({ tier, items }) => (
                      <div key={tier.id} className="space-y-2.5">
                        <TierSectionHeader tier={tier} playerLevel={playerLevel} count={items.length} />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {items.map(cfg => {
                            const meetsLevel = playerLevel >= cfg.requiredLevel;
                            const badge = RARITY_BADGES[cfg.rarity ?? 'common'];
                            const isSeafood = cfg.waterCategory === 'seafood';
                            const canBuy = pondUnlocked && meetsLevel && !pondFull && playerCoins >= cfg.buyPrice && Boolean(onBuyFish);

                            return (
                              <div
                                key={cfg.id}
                                className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(120,53,15,0.14)] transition ${
                                  meetsLevel && pondUnlocked
                                    ? 'bg-white border-sky-700/30 hover:border-sky-500'
                                    : 'bg-slate-100 border-slate-300 opacity-65'
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <span
                                    className="text-3xl p-2 rounded-2xl border-2 border-sky-800/25 shadow-inner shrink-0"
                                    style={{ backgroundColor: `${cfg.finColor}55` }}
                                  >
                                    {cfg.icon}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1 flex-wrap">
                                      <h4 className="font-black text-sky-950 text-sm">{cfg.name}</h4>
                                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.className}`}>
                                        {badge.label}
                                      </span>
                                      <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-md ${isSeafood ? 'bg-sky-100 text-sky-800' : 'bg-teal-100 text-teal-800'}`}>
                                        {isSeafood ? 'Hải sản' : 'Nước ngọt'}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">{cfg.description}</p>
                                    <div className="flex items-center gap-2 mt-1.5 text-[11px] font-extrabold text-sky-900 flex-wrap">
                                      <span className="flex items-center gap-0.5">
                                        <Clock size={11} /> {formatShortTime(cfg.growTime)}
                                      </span>
                                      <span className="text-emerald-700">Bán {cfg.sellPrice.toLocaleString()} 🪙</span>
                                      <span className="text-amber-700">+{cfg.xpReward} XP</span>
                                      {cfg.gemReward ? (
                                        <span className="bg-cyan-100 text-cyan-900 px-1.5 py-0.2 rounded border border-cyan-400">
                                          +{cfg.gemReward} 💎
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-3 pt-2.5 border-t border-sky-900/10 flex items-center justify-between gap-2">
                                  <span className="font-black text-amber-800 text-sm">{cfg.buyPrice.toLocaleString()} 🪙</span>

                                  {!pondUnlocked ? (
                                    <span className="text-[11px] font-black text-rose-700 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                                      🔒 Ao mở Lv.{POND_UNLOCK_LEVEL}
                                    </span>
                                  ) : !meetsLevel ? (
                                    <span className="text-[11px] font-black text-rose-700 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                                      🔒 Mở ở Lv.{cfg.requiredLevel}
                                    </span>
                                  ) : pondFull ? (
                                    <span className="text-[11px] font-black text-slate-600 bg-slate-200 px-2 py-1 rounded-lg">
                                      Ao đã đầy
                                    </span>
                                  ) : (
                                    <button
                                      disabled={!canBuy}
                                      onClick={() => {
                                        if (!onBuyFish) return;
                                        const ok = onBuyFish(cfg.id);
                                        if (ok) {
                                          soundService.playWater();
                                          onShowToast(`Đã thả ${cfg.name} xuống ao!`, 'success');
                                        } else {
                                          onShowToast('Không đủ vàng để mua cá!', 'error');
                                        }
                                      }}
                                      className={`font-black text-xs px-4 py-1.5 rounded-xl border-2 transition active:translate-y-0.5 ${
                                        canBuy
                                          ? 'bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-500 hover:to-sky-700 text-white border-sky-950 shadow-[0_3px_0_#0c4a6e]'
                                          : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                                      }`}
                                    >
                                      Thả vào ao
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              );
            })()}

          {shopTab === 'feeds' &&
            FEEDS_CONFIG.filter(feed => !feed.craftOnly).map(feed => {
              const badge = RARITY_BADGES[feed.rarity];
              const stock = feedInventory[feed.id] ?? 0;
              const canCoins = playerCoins >= feed.priceCoins && Boolean(onBuyFeed);
              const canGems = playerGems >= feed.priceGems && Boolean(onBuyFeed);
              const catStyle =
                feed.category === 'fish'
                  ? 'bg-sky-50 border-sky-700/30 hover:border-sky-500'
                  : feed.category === 'pet'
                  ? 'bg-orange-50/70 border-orange-700/30 hover:border-orange-500'
                  : 'bg-white border-amber-800/30 hover:border-emerald-600';

              return (
                <div
                  key={feed.id}
                  className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(120,53,15,0.14)] transition ${catStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl bg-amber-50 p-2 rounded-2xl border-2 border-amber-800/20 shadow-inner shrink-0">
                      {feed.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-black text-amber-950 text-sm">{feed.name}</h4>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.className}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-[11px] font-extrabold text-amber-800/85 mt-0.5">
                        Dùng cho: {feed.targetLabel}
                      </p>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5 leading-snug">
                        {feed.description}
                      </p>
                      <div className="mt-1.5 inline-flex items-center gap-1 bg-amber-100/90 text-amber-950 border border-amber-400/70 px-2 py-0.5 rounded-full text-[10px] font-black">
                        Đang có trong kho: {stock}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-amber-900/15 grid grid-cols-2 gap-2">
                    <button
                      disabled={!canCoins}
                      onClick={() => {
                        if (!onBuyFeed) return;
                        const res = onBuyFeed(feed.id, 'coins');
                        if (res.ok) {
                          soundService.playCoin();
                          onShowToast(`Đã mua +${res.added} ${feed.shortName}!`, 'success');
                        } else {
                          onShowToast(res.reason ?? 'Không đủ Vàng!', 'error');
                        }
                      }}
                      className={`font-black text-[11px] px-2.5 py-2 rounded-xl border-2 transition active:translate-y-0.5 flex flex-col items-center leading-tight ${
                        canCoins
                          ? 'bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 border-amber-900 shadow-[0_3px_0_#78350f]'
                          : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>+{feed.packSize} phần</span>
                      <span className="text-[10px] flex items-center gap-0.5 mt-0.5">
                        {feed.priceCoins.toLocaleString()} 🪙
                      </span>
                    </button>

                    <button
                      disabled={!canGems}
                      onClick={() => {
                        if (!onBuyFeed) return;
                        const res = onBuyFeed(feed.id, 'gems');
                        if (res.ok) {
                          soundService.playCoin();
                          onShowToast(`Đã mua sỉ +${res.added} ${feed.shortName}!`, 'success');
                        } else {
                          onShowToast(res.reason ?? 'Không đủ Kim cương!', 'error');
                        }
                      }}
                      className={`font-black text-[11px] px-2.5 py-2 rounded-xl border-2 transition active:translate-y-0.5 flex flex-col items-center leading-tight ${
                        canGems
                          ? 'bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-500 hover:to-sky-700 text-white border-sky-950 shadow-[0_3px_0_#0c4a6e]'
                          : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>+{feed.gemPackSize} phần</span>
                      <span className="text-[10px] flex items-center gap-0.5 mt-0.5">
                        {feed.priceGems} 💎
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}

          {shopTab === 'pets' &&
            PET_ITEMS_CONFIG.map(item => {
              const isOwnedAcc = item.kind === 'accessory' && ownedPetAccessoryIds.includes(item.id);
              const isLocked = playerLevel < item.requiredLevel;
              const badge = RARITY_BADGES[item.rarity];
              const canBuy = !isLocked && !isOwnedAcc && playerCoins >= item.buyPrice && Boolean(onBuyPetItem);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(120,53,15,0.14)] transition ${
                    isOwnedAcc
                      ? 'bg-emerald-50 border-emerald-500'
                      : isLocked
                      ? 'bg-slate-100 border-slate-300 opacity-75'
                      : 'bg-white border-amber-800/30 hover:border-amber-600'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl bg-amber-50 p-2 rounded-2xl border-2 border-amber-800/25 shadow-inner shrink-0">
                      {item.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-black text-amber-950 text-sm">{item.name}</h4>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.className}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{item.description}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap text-[10px] font-black">
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                          {item.kind === 'food' ? 'Đồ ăn' : 'Phụ kiện'}
                        </span>
                        {item.guardHours ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">+{item.guardHours}g gác</span>
                        ) : null}
                        {item.xpBonus ? (
                          <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">+{item.xpBonus} XP</span>
                        ) : null}
                        {item.biteChanceBonus ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">+{Math.round(item.biteChanceBonus * 100)}% cản trộm</span>
                        ) : null}
                        {item.friendlinessBonus ? (
                          <span className="px-1.5 py-0.5 rounded bg-pink-100 text-pink-800">+{item.friendlinessBonus} thân thiện</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-amber-900/15 flex items-center justify-between gap-2">
                    <span className="font-black text-amber-800 text-sm">{item.buyPrice.toLocaleString()} 🪙</span>

                    {isOwnedAcc ? (
                      <span className="text-[11px] font-black text-emerald-800 bg-emerald-200 px-3 py-1 rounded-xl flex items-center gap-1">
                        <Check size={13} /> Đã sở hữu
                      </span>
                    ) : isLocked ? (
                      <span className="text-[11px] font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                        Cần Lv.{item.requiredLevel}
                      </span>
                    ) : (
                      <button
                        disabled={!canBuy}
                        onClick={() => {
                          if (!onBuyPetItem) return;
                          const res = onBuyPetItem(item.id);
                          if (res.ok) {
                            soundService.playCoin();
                            if (item.kind === 'food') {
                              soundService.playBark();
                              onShowToast(
                                `Đã cho thú cưng ăn ${item.name}! (+${item.guardHours}g gác${item.xpBonus ? `, +${item.xpBonus} XP` : ''})`,
                                'success'
                              );
                            } else {
                              onShowToast(`Đã mua & trang bị ${item.name}!`, 'success');
                            }
                          } else {
                            onShowToast(res.reason ?? 'Không thể mua vật phẩm!', 'error');
                          }
                        }}
                        className={`font-black text-xs px-4 py-1.5 rounded-xl border-2 transition active:translate-y-0.5 ${
                          canBuy
                            ? 'bg-gradient-to-b from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white border-amber-950 shadow-[0_3px_0_#7c2d12]'
                            : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {item.kind === 'food' ? 'Cho ăn ngay' : 'Mua & Đeo'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

          {shopTab === 'decor' &&
            PET_DECOR_CONFIG.map(dec => {
              const isOwned = decorOwned.includes(dec.id);
              const isEquipped = decorEquipped[dec.slot] === dec.id;
              const isLocked = playerLevel < dec.requiredLevel;
              const badge = RARITY_BADGES[dec.rarity];
              const canBuy = !isLocked && !isOwned && playerCoins >= dec.buyPrice && Boolean(onBuyDecor);

              return (
                <div
                  key={dec.id}
                  className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(120,53,15,0.14)] transition ${
                    isEquipped
                      ? 'bg-[#edf7ea] border-[#8cb582]'
                      : isOwned
                      ? 'bg-[#fbf6ee] border-[#cfa97c]'
                      : isLocked
                      ? 'bg-slate-100 border-slate-300 opacity-75'
                      : 'bg-white border-amber-800/30 hover:border-[#b59376]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl bg-[#fbf3e7] p-2 rounded-2xl border-2 border-[#dfc3a4] shadow-inner shrink-0">
                      {dec.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-black text-[#5c402d] text-sm">{dec.name}</h4>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.className}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{dec.description}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap text-[10px] font-black">
                        <span className="px-1.5 py-0.5 rounded bg-[#f4e6d2] text-[#7a543e] border border-[#d6ba9a]">
                          {dec.slotLabel}
                        </span>
                        {dec.friendlinessBonus ? (
                          <span className="px-1.5 py-0.5 rounded bg-pink-100 text-pink-800">
                            +{dec.friendlinessBonus} thân thiện
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-amber-900/15 flex items-center justify-between gap-2">
                    <span className="font-black text-amber-800 text-sm">
                      {dec.buyPrice === 0 ? 'Mặc định' : `${dec.buyPrice.toLocaleString()} 🪙`}
                    </span>

                    {isOwned ? (
                      <button
                        type="button"
                        onClick={() => onToggleDecor?.(dec.id)}
                        className={`text-[11px] font-black px-3 py-1.5 rounded-xl border-2 flex items-center gap-1 transition ${
                          isEquipped
                            ? 'bg-[#8cb582] text-white border-[#4f7348]'
                            : 'bg-[#f4ece0] text-[#5c402d] border-[#c2a082] hover:bg-[#ebd9c1]'
                        }`}
                      >
                        {isEquipped ? (
                          <>
                            <Check size={13} /> Đang bày
                          </>
                        ) : (
                          'Bày vào phòng'
                        )}
                      </button>
                    ) : isLocked ? (
                      <span className="text-[11px] font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                        Cần Lv.{dec.requiredLevel}
                      </span>
                    ) : (
                      <button
                        disabled={!canBuy}
                        onClick={() => {
                          if (!onBuyDecor) return;
                          const res = onBuyDecor(dec.id);
                          if (res.ok) {
                            soundService.playCoin();
                            onShowToast(`Đã mua & bày ${dec.name} trong phòng thú cưng!`, 'success');
                          } else {
                            onShowToast(res.reason ?? 'Không đủ vàng!', 'error');
                          }
                        }}
                        className={`font-black text-xs px-4 py-1.5 rounded-xl border-2 transition active:translate-y-0.5 ${
                          canBuy
                            ? 'bg-gradient-to-b from-[#d9a46c] to-[#bd8146] hover:brightness-105 text-white border-[#7a4f25] shadow-[0_3px_0_#7a4f25]'
                            : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Mua & Bày
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

          {shopTab === 'fashion' &&
            fashionItems.map(item => {
              const isOwned = ownedOutfits.includes(item.id);
              const isEquipped = equippedOutfit?.[item.category] === item.id;
              const isLocked = playerLevel < item.requiredLevel && !isOwned;
              const badge = FASHION_RARITY_META[item.rarity];
              const canCoins = !isLocked && !isOwned && playerCoins >= item.priceCoins && Boolean(onBuyFashion);
              const canGems =
                !isLocked && !isOwned && Boolean(item.priceGems) && playerGems >= (item.priceGems ?? 0) && Boolean(onBuyFashion);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-3 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(120,53,15,0.12)] transition ${
                    isEquipped
                      ? 'bg-emerald-50 border-emerald-600'
                      : isOwned
                      ? 'bg-pink-50/70 border-pink-400'
                      : isLocked
                      ? 'bg-slate-100 border-slate-300 opacity-80'
                      : 'bg-white border-amber-800/30 hover:border-rose-400'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-16 h-16 rounded-2xl bg-amber-50/80 border-2 border-amber-800/20 flex items-center justify-center shrink-0 overflow-hidden">
                      {avatarConfig ? (
                        <FarmerAvatarSvg
                          config={avatarConfig}
                          equippedOutfit={{ ...(equippedOutfit ?? {}), [item.category]: item.id }}
                          headOnly={item.category === 'hat'}
                          showShadow={false}
                          className="w-14 h-16"
                        />
                      ) : (
                        <span className="text-2xl">👕</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 flex-wrap">
                        <h4 className="font-black text-amber-950 text-xs sm:text-sm leading-tight">{item.name}</h4>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.badgeClass}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 line-clamp-2 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-amber-950/30 inline-block"
                          style={{ backgroundColor: item.primaryColor }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-amber-950/30 inline-block"
                          style={{ backgroundColor: item.secondaryColor }}
                        />
                        <span className="text-amber-800">Lv.{item.requiredLevel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-amber-900/15 flex items-center justify-between gap-1.5 flex-wrap">
                    {isOwned ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          onEquipFashion?.(item.id);
                          onShowToast(
                            isEquipped ? `Đang mặc ${item.name}!` : `Đã mặc ${item.name}!`,
                            'success'
                          );
                        }}
                        className={`w-full text-[11px] font-black px-3 py-1.5 rounded-xl border-2 flex items-center justify-center gap-1 transition ${
                          isEquipped
                            ? 'bg-emerald-600 text-white border-emerald-900'
                            : 'bg-pink-100 hover:bg-pink-200 text-rose-900 border-rose-400'
                        }`}
                      >
                        {isEquipped ? (
                          <>
                            <Check size={13} strokeWidth={3} /> Đang mặc
                          </>
                        ) : (
                          'Mặc vào nhân vật'
                        )}
                      </button>
                    ) : isLocked ? (
                      <span className="w-full text-center text-[11px] font-black text-rose-700 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                        Mở khóa ở Cấp {item.requiredLevel}
                      </span>
                    ) : (
                      <div className="w-full flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!canCoins}
                          onClick={() => {
                            if (!onBuyFashion) return;
                            const res = onBuyFashion(item.id, 'coins');
                            if (res.ok) {
                              soundService.playCoin();
                              onShowToast(`Đã mua & mặc ${item.name}!`, 'success');
                            } else {
                              onShowToast(res.reason ?? 'Không đủ Vàng!', 'error');
                            }
                          }}
                          className={`flex-1 font-black text-[11px] px-2 py-1.5 rounded-xl border-2 transition tabular-nums whitespace-nowrap ${
                            canCoins
                              ? 'bg-gradient-to-b from-amber-400 to-amber-500 hover:brightness-105 text-amber-950 border-amber-900 shadow-[0_2px_0_#78350f]'
                              : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                          }`}
                        >
                          {item.priceCoins.toLocaleString()} 🪙
                        </button>
                        {item.priceGems ? (
                          <button
                            type="button"
                            disabled={!canGems}
                            onClick={() => {
                              if (!onBuyFashion) return;
                              const res = onBuyFashion(item.id, 'gems');
                              if (res.ok) {
                                soundService.playCoin();
                                onShowToast(`Đã mua & mặc ${item.name}!`, 'success');
                              } else {
                                onShowToast(res.reason ?? 'Không đủ Kim cương!', 'error');
                              }
                            }}
                            className={`shrink-0 font-black text-[11px] px-2.5 py-1.5 rounded-xl border-2 transition tabular-nums whitespace-nowrap ${
                              canGems
                                ? 'bg-gradient-to-b from-sky-400 to-sky-600 hover:brightness-105 text-white border-sky-950 shadow-[0_2px_0_#0c4a6e]'
                                : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                            }`}
                          >
                            {item.priceGems} 💎
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
