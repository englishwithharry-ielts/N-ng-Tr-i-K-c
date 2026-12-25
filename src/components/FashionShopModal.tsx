import React, { useState } from 'react';
import {
  AvatarConfig,
  EquippedOutfitState,
  FashionCategory,
  FashionItemConfig,
  FashionRarity,
} from '../types/game';
import {
  FASHION_CATEGORIES,
  FASHION_RARITY_META,
  getFashionItemsByCategory,
} from '../data/fashionConfig';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import { soundService } from '../services/sound';
import { Coins, Check, Gem, Shirt, Sparkles } from 'lucide-react';

export interface FashionShopModalProps {
  playerCoins: number;
  playerGems?: number;
  playerLevel: number;
  avatarConfig?: AvatarConfig;
  ownedOutfits?: string[];
  equippedOutfit?: EquippedOutfitState;
  onBuyFashion?: (itemId: string, payWith: 'coins' | 'gems') => { ok: boolean; reason?: string; item?: FashionItemConfig };
  onEquipFashion?: (itemId: string) => boolean;
  onOpenWardrobe?: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const FashionShopModal: React.FC<FashionShopModalProps> = ({
  playerCoins,
  playerGems = 0,
  playerLevel,
  avatarConfig,
  ownedOutfits = [],
  equippedOutfit,
  onBuyFashion,
  onEquipFashion,
  onOpenWardrobe,
  onShowToast,
  onClose,
}) => {
  const [fashionCat, setFashionCat] = useState<FashionCategory>('hat');
  const [fashionRarity, setFashionRarity] = useState<'all' | FashionRarity>('all');

  const fashionItems = getFashionItemsByCategory(fashionCat).filter(item =>
    fashionRarity === 'all' ? true : item.rarity === fashionRarity
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4">
      <div className="bg-[#fffdf9] rounded-3xl max-w-2xl w-full shadow-[0_14px_38px_rgba(0,0,0,0.42)] border-4 border-rose-900 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-b from-rose-400 to-rose-600 px-5 py-3.5 border-b-4 border-rose-950 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-rose-50 border-2 border-rose-950 rounded-2xl flex items-center justify-center shadow-[0_3px_0_#4c0519]">
              <Shirt className="text-rose-700" size={22} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.3)] leading-tight truncate">
                Shop Thời Trang Nhân Vật
              </h2>
              <p className="text-[11px] font-bold text-rose-100 truncate">
                Trang phục, phụ kiện & phong cách dành riêng cho nông dân
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            <div className="bg-amber-100 text-amber-950 px-2.5 sm:px-3 py-1.5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-1 border-2 border-amber-900 shadow-[0_2px_0_#78350f] tabular-nums">
              <Coins size={14} className="text-amber-600" />
              {playerCoins.toLocaleString('vi-VN')}
            </div>
            <div className="hidden sm:flex bg-sky-100 text-sky-950 px-2.5 py-1.5 rounded-2xl font-black text-xs sm:text-sm items-center gap-1 border-2 border-sky-900 shadow-[0_2px_0_#0c4a6e] tabular-nums">
              <Gem size={14} className="text-sky-600" />
              {playerGems.toLocaleString('vi-VN')}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 bg-rose-900 hover:bg-rose-950 text-white font-black text-base rounded-full border-2 border-rose-200/70 shadow-[0_3px_0_#4c0519] active:translate-y-0.5 transition flex items-center justify-center cursor-pointer"
              aria-label="Đóng Shop Thời Trang"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Category & Rarity Filters */}
        <div className="shrink-0 px-4 pt-3 pb-2 bg-[#fff1f4] border-b-2 border-rose-900/15 space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {FASHION_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setFashionCat(cat.id);
                }}
                className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 transition whitespace-nowrap cursor-pointer ${
                  fashionCat === cat.id
                    ? 'bg-rose-500 text-white border-rose-900 shadow-[0_2px_0_#4c0519]'
                    : 'bg-white text-rose-950 border-rose-800/25 hover:border-rose-400'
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
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition cursor-pointer ${
                    fashionRarity === r
                      ? 'bg-rose-900 text-white border-rose-950'
                      : 'bg-white text-rose-900 border-rose-300'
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
                className="px-2.5 py-1 rounded-xl bg-white hover:bg-rose-100 text-rose-900 border-2 border-rose-400 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
              >
                <Sparkles size={12} /> Mở Tủ Đồ ({ownedOutfits.length})
              </button>
            )}
          </div>
        </div>

        {/* Fashion Items Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
          {fashionItems.map(item => {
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
                className={`rounded-2xl p-3 border-2 flex flex-col justify-between shadow-[0_3px_0_rgba(136,19,55,0.12)] transition ${
                  isEquipped
                    ? 'bg-emerald-50 border-emerald-600'
                    : isOwned
                    ? 'bg-pink-50/70 border-pink-400'
                    : isLocked
                    ? 'bg-slate-100 border-slate-300 opacity-80'
                    : 'bg-white border-rose-800/25 hover:border-rose-400'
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

                <div className="mt-2.5 pt-2 border-t border-rose-900/15 flex items-center justify-between gap-1.5 flex-wrap">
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
                      className={`w-full text-[11px] font-black px-3 py-1.5 rounded-xl border-2 flex items-center justify-center gap-1 transition cursor-pointer ${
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
                        className={`flex-1 font-black text-[11px] px-2 py-1.5 rounded-xl border-2 transition tabular-nums whitespace-nowrap cursor-pointer ${
                          canCoins
                            ? 'bg-gradient-to-b from-amber-400 to-amber-500 hover:brightness-105 text-amber-950 border-amber-900 shadow-[0_2px_0_#78350f]'
                            : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                        }`}
                      >
                        {item.priceCoins.toLocaleString('vi-VN')} 🪙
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
                          className={`shrink-0 font-black text-[11px] px-2.5 py-1.5 rounded-xl border-2 transition tabular-nums whitespace-nowrap cursor-pointer ${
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
