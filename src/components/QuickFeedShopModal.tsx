import React from 'react';
import { FEEDS_CONFIG, RARITY_BADGES } from '../data/gameConfig';
import { FeedTypeId } from '../types/game';
import { soundService } from '../services/sound';
import { Coins, Gem, ShoppingBag, X } from 'lucide-react';

interface QuickFeedShopModalProps {
  feedInventory: Record<string, number>;
  playerCoins: number;
  playerGems: number;
  focusFeedId?: FeedTypeId | string | null;
  categoryFilter?: 'all' | 'animal' | 'fish' | 'pet';
  onBuyFeed: (
    feedId: FeedTypeId | string,
    payWith: 'coins' | 'gems'
  ) => { ok: boolean; added: number; name?: string; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const QuickFeedShopModal: React.FC<QuickFeedShopModalProps> = ({
  feedInventory,
  playerCoins,
  playerGems,
  focusFeedId = null,
  categoryFilter = 'all',
  onBuyFeed,
  onShowToast,
  onClose,
}) => {
  const items = FEEDS_CONFIG.filter(f =>
    !f.craftOnly && (categoryFilter === 'all' ? true : f.category === categoryFilter)
  ).sort((a, b) => {
    if (focusFeedId) {
      if (a.id === focusFeedId) return -1;
      if (b.id === focusFeedId) return 1;
    }
    return 0;
  });

  return (
    <div
      className="fixed inset-0 z-[999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#fffaf0] rounded-3xl max-w-lg w-full max-h-[82vh] flex flex-col overflow-hidden border-[3px] border-[#8c5a32] shadow-[0_18px_40px_rgba(45,24,10,0.42)] animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Soft glossy wooden-emerald header */}
        <div className="shrink-0 bg-gradient-to-b from-[#6db95b] to-[#4f9a3e] px-4 py-3 border-b-2 border-[#3f7a31] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-[#fff8e7] border border-[#c89d66] flex items-center justify-center shadow-inner shrink-0">
              <ShoppingBag size={18} className="text-[#4f9a3e]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-white leading-tight truncate drop-shadow-sm">
                Cửa Hàng Thức Ăn Nhanh
              </h3>
              <p className="text-[11px] font-semibold text-emerald-50 truncate">
                Mua nhanh bằng Vàng hoặc Kim cương
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1.5">
            <span className="bg-[#fff7df] text-[#6d4019] px-2.5 py-1 rounded-xl border border-[#cfa15c] text-xs font-extrabold flex items-center gap-1 tabular-nums">
              <Coins size={13} className="text-amber-500" />
              {playerCoins.toLocaleString()}
            </span>
            <span className="bg-[#eef8ff] text-[#115a87] px-2 py-1 rounded-xl border border-[#7dc3ea] text-xs font-extrabold flex items-center gap-1 tabular-nums">
              <Gem size={12} className="text-sky-500" />
              {playerGems}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white border border-rose-800/40 flex items-center justify-center shadow-sm transition active:scale-95"
              aria-label="Đóng"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Scrollable feed list */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-2.5">
          {items.map(item => {
            const stock = feedInventory[item.id] ?? 0;
            const isFocused = item.id === focusFeedId;
            const badge = RARITY_BADGES[item.rarity];
            const canCoins = playerCoins >= item.priceCoins;
            const canGems = playerGems >= item.priceGems;

            return (
              <div
                key={item.id}
                className={`rounded-2xl p-3 border transition shadow-sm ${
                  isFocused
                    ? 'bg-[#fff7e2] border-[#e09132] ring-2 ring-[#f5b95e]/60'
                    : 'bg-white border-[#e2cfad]'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-3xl w-12 h-12 rounded-2xl bg-[#fbf2dc] border border-[#e3c99a] flex items-center justify-center shrink-0 shadow-inner">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-extrabold text-sm text-[#5b3416]">{item.name}</h4>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badge.className}`}>
                          {badge.label}
                        </span>
                        {isFocused && (
                          <span className="text-[10px] font-extrabold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                            Cần dùng ngay
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-semibold text-[#7a5a3a] mt-0.5 leading-snug">
                        {item.targetLabel} · {item.description}
                      </p>
                      <div className="text-[11px] font-extrabold mt-1 text-[#4f9a3e]">
                        Trong túi: <span className={stock === 0 ? 'text-rose-600' : 'text-[#397c2b]'}>{stock} phần</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#efe2c8] flex items-center gap-2 justify-end flex-wrap">
                  <button
                    type="button"
                    disabled={!canCoins}
                    onClick={() => {
                      const res = onBuyFeed(item.id, 'coins');
                      if (res.ok) {
                        soundService.playCoin();
                        onShowToast(`Đã mua +${res.added} ${res.name}!`, 'success');
                      } else {
                        onShowToast(res.reason ?? 'Không đủ Vàng!', 'error');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1 transition active:translate-y-0.5 ${
                      canCoins
                        ? 'bg-gradient-to-b from-[#ffd56b] to-[#efa935] text-[#5c320d] border-[#b7741a] shadow-[0_2px_0_#b7741a] hover:brightness-105'
                        : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
                    }`}
                  >
                    <Coins size={13} /> +{item.packSize} · {item.priceCoins}
                  </button>
                  <button
                    type="button"
                    disabled={!canGems}
                    onClick={() => {
                      const res = onBuyFeed(item.id, 'gems');
                      if (res.ok) {
                        soundService.playCoin();
                        onShowToast(`Đã mua gói lớn +${res.added} ${res.name}!`, 'success');
                      } else {
                        onShowToast(res.reason ?? 'Không đủ Kim cương!', 'error');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1 transition active:translate-y-0.5 ${
                      canGems
                        ? 'bg-gradient-to-b from-[#72d5ff] to-[#32a2e3] text-white border-[#1b6fa3] shadow-[0_2px_0_#1b6fa3] hover:brightness-105'
                        : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
                    }`}
                  >
                    <Gem size={12} /> +{item.gemPackSize} · {item.priceGems}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
