import React, { useState } from 'react';
import { InventoryItem } from '../types/game';
import { CROPS_CONFIG, ANIMALS_CONFIG, RARITY_BADGES, FEEDS_CONFIG } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { Backpack, Coins, ShoppingBag, Trash2 } from 'lucide-react';

interface InventoryModalProps {
  inventory: InventoryItem[];
  feedInventory?: Record<string, number>;
  getUnitPrice: (item: InventoryItem) => number;
  onSellItem: (itemId: string, quantity: number) => number;
  onSellAllByType: (type: 'crop' | 'product') => { totalCoins: number; totalUnits: number; typesCount: number };
  onListMarket: (itemId: string, quantity: number, pricePerUnit: number) => boolean;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  inventory,
  feedInventory = {},
  getUnitPrice,
  onSellItem,
  onSellAllByType,
  onListMarket,
  onShowToast,
  onClose,
}) => {
  const [filter, setFilter] = useState<'all' | 'seed' | 'crop' | 'product' | 'feed'>('all');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [sellQty, setSellQty] = useState<number>(1);
  const [marketPrice] = useState<number>(50);
  const [confirmBulkType, setConfirmBulkType] = useState<'crop' | 'product' | null>(null);

  const filteredItems = filter === 'feed' ? [] : inventory.filter(i => filter === 'all' || i.type === filter);
  const feedItems = FEEDS_CONFIG.map(cfg => ({
    ...cfg,
    quantity: Math.max(0, Math.floor(feedInventory[cfg.id] ?? 0)),
  })).filter(f => f.quantity > 0);

  const getItemRarity = (item: InventoryItem) => {
    if (item.type === 'seed' || item.type === 'crop') {
      const c = CROPS_CONFIG.find(x => x.id === item.itemId);
      return c?.rarity;
    }
    if (item.type === 'product') {
      const a = ANIMALS_CONFIG.find(x => x.produceName === item.itemId || x.produceName === item.name);
      return a?.rarity;
    }
    return undefined;
  };

  const getBulkSummary = (type: 'crop' | 'product') => {
    const items = inventory.filter(i => i.type === type && i.quantity > 0);
    const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
    const totalCoins = items.reduce((s, i) => s + getUnitPrice(i) * i.quantity, 0);
    return { items, totalUnits, totalCoins, typesCount: items.length };
  };

  const activeBulkType: 'crop' | 'product' | null =
    filter === 'crop' ? 'crop' : filter === 'product' ? 'product' : null;
  const activeBulkSummary = activeBulkType ? getBulkSummary(activeBulkType) : null;
  const confirmBulkSummary = confirmBulkType ? getBulkSummary(confirmBulkType) : null;
  const selectedUnitPrice = selectedItem ? getUnitPrice(selectedItem) : 0;
  const selectedTotalCoins = selectedUnitPrice * sellQty;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-[#fffdf5] rounded-3xl max-w-2xl w-full shadow-[0_14px_38px_rgba(0,0,0,0.42)] border-4 border-amber-900 overflow-hidden flex flex-col max-h-[88vh]">
        {/* Glossy Header */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-amber-500 to-orange-600 px-5 py-3 border-b-4 border-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-amber-100 border-2 border-amber-900 rounded-2xl flex items-center justify-center shadow-[0_3px_0_#78350f]">
              <Backpack className="text-amber-800" size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.35)] leading-tight">
                Túi Đồ Nông Trại
              </h2>
              <p className="text-[11px] font-bold text-amber-100">Đang chứa {inventory.length} loại vật phẩm</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 bg-rose-500 hover:bg-rose-600 text-white font-black text-base rounded-full border-2 border-rose-950 shadow-[0_3px_0_#881337] active:translate-y-0.5 transition flex items-center justify-center"
            aria-label="Đóng túi đồ"
          >
            ✕
          </button>
        </div>

        {/* Filter Tabs + Contextual Bulk Sell Button */}
        <div className="shrink-0 px-4 pt-2.5 pb-2.5 bg-[#f5ebd4] border-b-2 border-amber-900/20 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1.5 overflow-x-auto min-w-0 max-w-full pb-0.5">
            {[
              { id: 'all', label: '📦 Tất cả' },
              { id: 'seed', label: '🌱 Hạt giống' },
              { id: 'crop', label: '🌾 Nông sản' },
              { id: 'product', label: '🥚 Sản phẩm thú' },
              { id: 'feed', label: '🥣 Thức ăn' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  soundService.playClick();
                  setFilter(tab.id as 'all' | 'seed' | 'crop' | 'product' | 'feed');
                  setSelectedItem(null);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-2xl font-black text-xs whitespace-nowrap border-2 transition active:translate-y-0.5 ${
                  filter === tab.id
                    ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 text-white border-emerald-950 shadow-[0_2px_0_#064e3b]'
                    : 'bg-[#fffdf5] text-amber-900 border-amber-800/35 hover:border-amber-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeBulkType && activeBulkSummary && activeBulkSummary.totalUnits > 0 && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setConfirmBulkType(activeBulkType);
              }}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-b from-rose-500 to-orange-600 hover:brightness-105 text-white text-xs font-black border-2 border-rose-950 shadow-[0_2px_0_#7c2d12] active:translate-y-0.5 flex items-center gap-1.5 whitespace-nowrap ml-auto"
            >
              <Coins size={13} />
              {activeBulkType === 'crop' ? 'Bán tất cả nông sản' : 'Bán hết sản phẩm thú'}
              <span className="tabular-nums text-amber-200">
                (+{activeBulkSummary.totalCoins.toLocaleString()})
              </span>
            </button>
          )}
        </div>

        {/* Item Grid (generous bottom padding prevents bottom sell bar from crowding final SL: badges) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-3.5 pb-6 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
          {filter === 'feed' ? (
            feedItems.length === 0 ? (
              <div className="col-span-full text-center py-12 text-amber-900/60 font-bold text-sm bg-amber-50/70 rounded-2xl border-2 border-dashed border-amber-800/30">
                Kho thức ăn đang trống. Ghé Cửa Hàng mục &quot;Thức ăn&quot; để mua thêm nhé!
              </div>
            ) : (
              feedItems.map(feed => {
                const badge = RARITY_BADGES[feed.rarity];
                return (
                  <div
                    key={feed.id}
                    className="rounded-2xl p-3 flex flex-col items-center justify-between border-2 bg-white border-amber-800/30 shadow-[0_3px_0_rgba(120,53,15,0.14)]"
                  >
                    <span className={`self-end text-[9px] font-black px-1.5 py-0.5 rounded border ${badge.className}`}>
                      {badge.label}
                    </span>
                    <span className="text-4xl my-1">{feed.icon}</span>
                    <span className="font-black text-xs text-amber-950 text-center leading-snug">{feed.shortName}</span>
                    <span className="text-[10px] font-bold text-amber-800/75 text-center mt-0.5 line-clamp-1">
                      {feed.targetLabel}
                    </span>
                    <span className="bg-emerald-100 text-emerald-900 border border-emerald-400/70 text-[11px] font-black px-2.5 py-0.5 rounded-full mt-2 tabular-nums">
                      SL: {feed.quantity}
                    </span>
                  </div>
                );
              })
            )
          ) : filteredItems.length === 0 ? (
            <div className="col-span-full text-center py-12 text-amber-900/60 font-bold text-sm bg-amber-50/70 rounded-2xl border-2 border-dashed border-amber-800/30">
              Túi đồ trống. Hãy thu hoạch nông sản hoặc mua thêm hạt giống nhé!
            </div>
          ) : (
            filteredItems.map(item => {
              const rarity = getItemRarity(item);
              const badge = rarity ? RARITY_BADGES[rarity] : null;
              const isSelected = selectedItem?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedItem(item);
                    setSellQty(1);
                  }}
                  className={`rounded-2xl p-3 flex flex-col items-center justify-between border-2 transition active:translate-y-0.5 shadow-[0_3px_0_rgba(120,53,15,0.14)] min-h-[132px] ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-400'
                      : 'bg-white border-amber-800/30 hover:border-amber-700'
                  }`}
                >
                  <div className="w-full flex items-center justify-end min-h-[18px]">
                    {badge && (
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border leading-none ${badge.className}`}>
                        {badge.label}
                      </span>
                    )}
                  </div>
                  <span className="text-4xl my-0.5">{item.icon}</span>
                  <span className="font-black text-xs text-amber-950 text-center leading-snug">{item.name}</span>
                  <span className="bg-amber-100 text-amber-900 border border-amber-500/60 text-[11px] font-black px-2.5 py-0.5 rounded-full mt-2 tabular-nums">
                    SL: {item.quantity}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Action Panel for Selected Item (docked cleanly below scroll area) */}
        {selectedItem && (
          <div className="shrink-0 bg-amber-50 px-4 py-3 border-t-2 border-amber-800/35 shadow-[0_-6px_16px_rgba(120,53,15,0.08)]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-2xl bg-white p-1.5 rounded-xl border border-amber-300 shrink-0">
                  {selectedItem.icon}
                </span>
                <div className="min-w-0">
                  <h4 className="font-black text-sm text-amber-950 truncate">{selectedItem.name}</h4>
                  <span className="text-xs font-bold text-amber-800 tabular-nums">
                    Có sẵn: {selectedItem.quantity} · Đơn giá: {selectedUnitPrice.toLocaleString()} 🪙
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="shrink-0 text-amber-800 hover:text-amber-950 text-xs font-black px-2.5 py-1 rounded-lg bg-amber-200/80"
              >
                Đóng
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-amber-950 whitespace-nowrap">Số lượng:</span>
                <input
                  type="number"
                  min={1}
                  max={selectedItem.quantity}
                  value={sellQty}
                  onChange={e =>
                    setSellQty(Math.max(1, Math.min(selectedItem.quantity, parseInt(e.target.value, 10) || 1)))
                  }
                  className="w-20 bg-white border-2 border-amber-700/40 rounded-xl px-2 py-1 text-center font-black text-sm text-amber-950 tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSellQty(selectedItem.quantity);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 border-2 border-amber-700/50 text-[11px] font-black whitespace-nowrap active:translate-y-0.5 transition"
                >
                  Tối đa (Max)
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const earned = onSellItem(selectedItem.id, sellQty);
                    if (earned > 0) {
                      soundService.playCoin();
                      onShowToast(
                        `Đã bán ${sellQty} ${selectedItem.name} được ${earned.toLocaleString()} 🪙!`,
                        'success'
                      );
                      setSelectedItem(null);
                    }
                  }}
                  className="flex-1 sm:flex-none bg-gradient-to-b from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-black px-3.5 py-2 rounded-xl border-2 border-amber-950 shadow-[0_3px_0_#7c2d12] active:translate-y-0.5 flex items-center justify-center gap-1 transition whitespace-nowrap"
                >
                  <Coins size={14} /> Bán ngay
                  <span className="tabular-nums text-amber-100">
                    (+{selectedTotalCoins.toLocaleString()})
                  </span>
                </button>

                {selectedItem.type !== 'seed' && (
                  <button
                    onClick={() => {
                      const ok = onListMarket(selectedItem.id, sellQty, marketPrice);
                      if (ok) {
                        soundService.playClick();
                        onShowToast('Đã đăng bán lên Chợ phiên thành công!', 'success');
                        setSelectedItem(null);
                      } else {
                        onShowToast('Không thể đăng bán!', 'error');
                      }
                    }}
                    className="flex-1 sm:flex-none bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-xs font-black px-3.5 py-2 rounded-xl border-2 border-emerald-950 shadow-[0_3px_0_#064e3b] active:translate-y-0.5 flex items-center justify-center gap-1 transition whitespace-nowrap"
                  >
                    <ShoppingBag size={14} /> Đăng chợ
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Sell Confirmation Modal */}
      {confirmBulkType && confirmBulkSummary && (
        <div
          className="z-[999] fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setConfirmBulkType(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#fffdf5] border-4 border-amber-900 shadow-[0_14px_38px_rgba(0,0,0,0.45)] overflow-hidden animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-gradient-to-b from-rose-500 to-orange-600 border-b-4 border-amber-900 text-white flex items-center gap-2.5">
              <Trash2 size={20} />
              <h3 className="text-base font-black">
                {confirmBulkType === 'crop' ? 'Xác nhận bán hết nông sản?' : 'Xác nhận bán hết sản phẩm thú?'}
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <div className="max-h-40 overflow-y-auto bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-2.5 space-y-1.5">
                {confirmBulkSummary.items.map(it => (
                  <div key={it.id} className="flex items-center justify-between text-xs font-bold text-amber-950">
                    <span className="flex items-center gap-1.5 truncate">
                      <span className="text-base">{it.icon}</span>
                      <span className="truncate">{it.name}</span>
                      <span className="text-amber-700 tabular-nums">x{it.quantity}</span>
                    </span>
                    <span className="tabular-nums font-black text-amber-800 shrink-0">
                      +{(getUnitPrice(it) * it.quantity).toLocaleString()} 🪙
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-3 flex items-center justify-between">
                <span className="text-xs font-black text-emerald-950">
                  Tổng ({confirmBulkSummary.totalUnits} món):
                </span>
                <span className="text-base font-black text-emerald-700 tabular-nums">
                  +{confirmBulkSummary.totalCoins.toLocaleString()} 🪙
                </span>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmBulkType(null)}
                  className="flex-1 py-2.5 rounded-2xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-black text-xs border-2 border-stone-500 active:translate-y-0.5"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = onSellAllByType(confirmBulkType);
                    if (res.totalCoins > 0) {
                      soundService.playCoin();
                      onShowToast(
                        `Đã dọn kho ${res.totalUnits} món, nhận ${res.totalCoins.toLocaleString()} 🪙!`,
                        'success'
                      );
                    }
                    setSelectedItem(null);
                    setConfirmBulkType(null);
                  }}
                  className="flex-1 py-2.5 rounded-2xl bg-gradient-to-b from-amber-500 to-orange-600 hover:brightness-105 text-white font-black text-xs border-2 border-amber-950 shadow-[0_3px_0_#7c2d12] active:translate-y-0.5"
                >
                  Xác nhận bán
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
