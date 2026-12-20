import React, { useState, useMemo } from 'react';
import {
  AvatarConfig,
  EquippedOutfitState,
  FarmerActionPose,
  FashionCategory,
  FashionItemConfig,
} from '../types/game';
import {
  FASHION_CATEGORIES,
  FASHION_RARITY_META,
  getFashionItem,
  getFashionItemsByCategory,
} from '../data/fashionConfig';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import { soundService } from '../services/sound';
import { Check, Shirt, ShoppingBag, X } from 'lucide-react';

interface WardrobeModalProps {
  avatarConfig: AvatarConfig;
  ownedOutfits: string[];
  equippedOutfit: EquippedOutfitState;
  playerName: string;
  onEquipItem: (itemId: string) => boolean;
  onUnequipSlot: (category: FashionCategory) => boolean;
  onOpenFashionShop: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

const POSES: Array<{ id: FarmerActionPose; label: string }> = [
  { id: 'idle', label: 'Đứng' },
  { id: 'walk', label: 'Chạy' },
  { id: 'water', label: 'Tưới' },
  { id: 'harvest', label: 'Gặt' },
  { id: 'wave', label: 'Chào' },
];

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  avatarConfig,
  ownedOutfits,
  equippedOutfit,
  playerName,
  onEquipItem,
  onUnequipSlot,
  onOpenFashionShop,
  onShowToast,
  onClose,
}) => {
  const [category, setCategory] = useState<FashionCategory>('hat');
  const [pose, setPose] = useState<FarmerActionPose>('idle');

  const ownedSet = useMemo(() => new Set(ownedOutfits), [ownedOutfits]);
  const catMeta = FASHION_CATEGORIES.find(c => c.id === category) ?? FASHION_CATEGORIES[0];

  const ownedItemsInCat: FashionItemConfig[] = useMemo(
    () => getFashionItemsByCategory(category).filter(item => ownedSet.has(item.id)),
    [category, ownedSet]
  );

  const equippedId = equippedOutfit[category];

  return (
    <div
      className="z-[999] fixed inset-0 flex items-center justify-center bg-black/55 backdrop-blur-sm p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden rounded-3xl bg-[#fffdf5] border-4 border-[#6c4732] shadow-[0_18px_46px_rgba(32,20,12,0.48)] animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-gradient-to-b from-pink-500 to-rose-600 border-b-4 border-rose-950 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-pink-100 text-rose-700 border-2 border-rose-950 flex items-center justify-center shadow-[0_2px_0_#4c0519] shrink-0">
              <Shirt size={20} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black drop-shadow-[0_2px_0_rgba(0,0,0,0.3)] truncate">
                Tủ Đồ &amp; Phối Đồ
              </h2>
              <p className="text-[11px] font-bold text-pink-100 truncate">
                {playerName} · Đã sở hữu {ownedOutfits.length}/240 món thời trang
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenFashionShop();
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 text-xs font-black border-2 border-amber-900 shadow-[0_2px_0_#78350f] active:translate-y-0.5 flex items-center gap-1.5 whitespace-nowrap"
            >
              <ShoppingBag size={14} /> Mua thêm
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-rose-700 hover:bg-rose-800 text-white border-2 border-rose-950 flex items-center justify-center"
              aria-label="Đóng tủ đồ"
            >
              <X size={16} strokeWidth={2.8} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Left: Live Full-Body Fitting Stage */}
          <div className="shrink-0 md:w-[270px] bg-gradient-to-b from-[#e0f2fe] via-[#fff1f2] to-[#fde68a]/60 border-b-2 md:border-b-0 md:border-r-2 border-[#d8c4ad] p-4 flex flex-col items-center justify-between gap-3">
            <div className="text-center">
              <div className="text-xs font-black text-[#5c3f2e]">Xem trước trực tiếp</div>
              <div className="text-[10px] font-bold text-[#8a6a52]">Đồng bộ TopBar &amp; Bản đồ nông trại</div>
            </div>

            <div className="relative w-40 h-48 sm:w-44 sm:h-52 flex items-end justify-center">
              <div className="absolute bottom-2 w-28 h-7 rounded-[50%] bg-rose-900/15" />
              <FarmerAvatarSvg
                config={avatarConfig}
                equippedOutfit={equippedOutfit}
                pose={pose}
                showShadow
                className="relative z-10 w-40 h-48 sm:w-44 sm:h-52 drop-shadow-[0_6px_10px_rgba(60,30,30,0.2)]"
              />
            </div>

            <div className="w-full grid grid-cols-5 gap-1 pb-3 shrink-0">
              {POSES.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setPose(p.id);
                  }}
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-black border leading-tight whitespace-nowrap transition ${
                    pose === p.id
                      ? 'bg-rose-500 text-white border-rose-900 shadow-sm'
                      : 'bg-white/85 text-[#5c3f2e] border-[#c9b095] hover:border-rose-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Compact active slots readout */}
            <div className="w-full bg-white/80 rounded-2xl border border-[#d8c4ad] p-2 grid grid-cols-4 gap-1 text-[9.5px] font-bold text-[#5c3f2e]">
              {FASHION_CATEGORIES.map(c => {
                const eq = getFashionItem(equippedOutfit[c.id]);
                return (
                  <div
                    key={c.id}
                    className={`rounded-lg px-1 py-1 text-center truncate border ${
                      eq ? 'bg-pink-50 border-pink-300' : 'bg-stone-50 border-stone-200 opacity-60'
                    }`}
                    title={eq ? `${c.label}: ${eq.name}` : `${c.label}: Chưa mặc`}
                  >
                    <div>{c.icon}</div>
                    <div className="truncate">{eq ? 'Đã mặc' : 'Trống'}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Owned Clothes by 8 Categories */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#fffaf0]">
            {/* 8 Category Tabs */}
            <div className="shrink-0 flex gap-1.5 px-3 pt-3 pb-2.5 bg-[#f4e8d4] border-b border-[#dcc4a8] overflow-x-auto">
              {FASHION_CATEGORIES.map(cat => {
                const count = getFashionItemsByCategory(cat.id).filter(i => ownedSet.has(i.id)).length;
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setCategory(cat.id);
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 whitespace-nowrap flex items-center gap-1 transition ${
                      active
                        ? 'bg-rose-500 text-white border-rose-900 shadow-[0_2px_0_#4c0519]'
                        : 'bg-white text-[#5c3f2e] border-[#c9b095] hover:border-rose-400'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.shortLabel}</span>
                    <span className={`text-[9.5px] px-1 rounded-full ${active ? 'bg-white/25' : 'bg-stone-100'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Owned Items Grid */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3.5">
              {catMeta.removable && equippedId && (
                <div className="mb-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onUnequipSlot(category);
                      onShowToast(`Đã tháo ${catMeta.label}!`, 'info');
                    }}
                    className="px-3 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 text-[11px] font-black"
                  >
                    Tháo {catMeta.label} đang mặc
                  </button>
                </div>
              )}

              {ownedItemsInCat.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="text-4xl">{catMeta.icon}</div>
                  <div className="text-sm font-black text-[#5c3f2e]">
                    Chưa có món {catMeta.label.toLowerCase()} nào trong tủ đồ
                  </div>
                  <p className="text-xs font-bold text-[#8a6a52]">
                    Cửa Hàng Thời Trang có đủ 30 mẫu {catMeta.label.toLowerCase()} siêu xinh đang chờ bạn!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onOpenFashionShop();
                    }}
                    className="px-4 py-2 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-black text-xs border-2 border-amber-900 shadow-[0_3px_0_#78350f]"
                  >
                    Đến Cửa Hàng Thời Trang
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ownedItemsInCat.map(item => {
                    const isEquipped = equippedId === item.id;
                    const badge = FASHION_RARITY_META[item.rarity];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          if (isEquipped && catMeta.removable) {
                            onUnequipSlot(category);
                            onShowToast(`Đã tháo ${item.name}!`, 'info');
                          } else {
                            onEquipItem(item.id);
                            onShowToast(`Đã mặc ${item.name}!`, 'success');
                          }
                        }}
                        className={`rounded-2xl p-2.5 border-2 flex flex-col items-center gap-1.5 transition text-center ${
                          isEquipped
                            ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300 shadow-sm'
                            : 'bg-white border-[#dfc9b2] hover:border-rose-400'
                        }`}
                      >
                        <div className="w-16 h-16 rounded-xl bg-amber-50/70 border border-[#e6d5bf] flex items-center justify-center overflow-hidden">
                          <FarmerAvatarSvg
                            config={avatarConfig}
                            equippedOutfit={{ ...equippedOutfit, [item.category]: item.id }}
                            headOnly={item.category === 'hat'}
                            showShadow={false}
                            className="w-14 h-16"
                          />
                        </div>
                        <div className="text-[11px] font-black text-[#4e3424] leading-tight line-clamp-2 min-h-[28px]">
                          {item.name}
                        </div>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${badge.badgeClass}`}>
                          {badge.label}
                        </span>
                        <span
                          className={`mt-0.5 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                            isEquipped ? 'bg-emerald-600 text-white' : 'bg-[#f4e8d4] text-[#5c3f2e]'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check size={10} strokeWidth={3} /> Đang mặc
                            </>
                          ) : (
                            'Mặc ngay'
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
