import React, { useState } from 'react';
import { X, Zap, Gem, UtensilsCrossed, Sparkles } from 'lucide-react';
import { InventoryItem } from '../types/game';
import {
  ENERGY_REFILL_GEMS,
  MAX_DAILY_SNACK_ENERGY,
  SNACK_ENERGY_BONUS,
  SNACK_ENERGY_UNLOCK_LEVEL,
} from '../data/gameConfig';
import { soundService } from '../services/sound';
import { getCropSprite } from '../utils/sprites';

interface EnergyModalProps {
  playerLevel: number;
  playerGems: number;
  energy: number;
  maxEnergy: number;
  nextRegenSec: number;
  snackUsedToday: number;
  snackItems: InventoryItem[];
  onBuyFullEnergy: () => { ok: boolean; reason?: string; energy?: number; maxEnergy?: number };
  onEatSnack: (inventoryItemId: string) => {
    ok: boolean;
    reason?: string;
    gained?: number;
    itemName?: string;
    itemIcon?: string;
    usedToday?: number;
  };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

const formatMMSS = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
};

export const EnergyModal: React.FC<EnergyModalProps> = ({
  playerLevel,
  playerGems,
  energy,
  maxEnergy,
  nextRegenSec,
  snackUsedToday,
  snackItems,
  onBuyFullEnergy,
  onEatSnack,
  onShowToast,
  onClose,
}) => {
  const [showSnackPicker, setShowSnackPicker] = useState(false);
  const isFull = energy >= maxEnergy;
  const pct = maxEnergy > 0 ? Math.min(100, Math.round((energy / maxEnergy) * 100)) : 0;
  const snackUnlocked = playerLevel >= SNACK_ENERGY_UNLOCK_LEVEL;
  const snackRemaining = Math.max(0, MAX_DAILY_SNACK_ENERGY - snackUsedToday);

  const handleBuyFull = () => {
    soundService.playClick();
    const res = onBuyFullEnergy();
    if (res.ok) {
      soundService.playLevelUp();
      onShowToast(`Đã hồi đầy năng lượng (${res.maxEnergy}/${res.maxEnergy} ⚡)!`, 'success');
    } else {
      onShowToast(res.reason ?? 'Chưa thể mua năng lượng lúc này.', 'error');
    }
  };

  const handlePickSnack = (item: InventoryItem) => {
    soundService.playClick();
    const res = onEatSnack(item.id);
    if (res.ok) {
      soundService.playCoin();
      onShowToast(
        `Đã ăn nhẹ ${res.itemIcon ?? ''} ${res.itemName}: +${res.gained} ⚡ (${res.usedToday}/${MAX_DAILY_SNACK_ENERGY} hôm nay)!`,
        'success'
      );
      if ((res.usedToday ?? 0) >= MAX_DAILY_SNACK_ENERGY) {
        setShowSnackPicker(false);
      }
    } else {
      onShowToast(res.reason ?? 'Không thể ăn nhẹ lúc này.', 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1050] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#fffaf0] rounded-3xl border-4 border-[#6c4732] shadow-2xl overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-b from-amber-300 to-amber-500 px-5 py-3.5 border-b-4 border-[#6c4732] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-full bg-[#fffaf0] border-2 border-[#6c4732] flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-500 fill-amber-400" />
            </span>
            <div>
              <h3 className="text-base font-black text-[#451a03] leading-tight">Năng Lượng Nông Trại</h3>
              <p className="text-[11px] font-bold text-amber-950/80">Cấp {playerLevel} · Tối đa {maxEnergy} ⚡</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#fffaf0] hover:bg-amber-100 text-[#6c4732] border-2 border-[#6c4732] flex items-center justify-center"
            aria-label="Đóng"
          >
            <X size={16} strokeWidth={3} />
          </button>
        </div>

        <div className="p-4 space-y-3.5">
          {/* Energy Meter */}
          <div className="rounded-2xl bg-white border-2 border-[#d4b08c] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-black text-[#6c4732]">
              <span className="flex items-center gap-1">
                <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
                Thể lực hiện tại
              </span>
              <span className="tabular-nums text-amber-900 text-sm">
                {energy} / {maxEnergy}
              </span>
            </div>
            <div className="h-4 rounded-full bg-amber-100 border-2 border-[#6c4732]/40 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-lime-400 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-900/75">
              <span>
                {isFull ? 'Đã đầy năng lượng!' : `Hồi +1 sau: ${formatMMSS(nextRegenSec)}`}
              </span>
              <span className="flex items-center gap-1 text-emerald-700">
                <Sparkles size={12} /> Lên cấp: hồi đầy!
              </span>
            </div>
          </div>

          {/* Refill Full with Gems */}
          <button
            type="button"
            disabled={isFull}
            onClick={handleBuyFull}
            className={`w-full py-2.5 px-4 rounded-2xl border-2 text-sm font-black flex items-center justify-between transition ${
              isFull
                ? 'bg-stone-200 border-stone-400 text-stone-500 cursor-not-allowed'
                : playerGems >= ENERGY_REFILL_GEMS
                ? 'bg-gradient-to-b from-sky-400 to-sky-600 hover:brightness-105 text-white border-sky-950 shadow-[0_3px_0_#0c4a6e] active:translate-y-0.5'
                : 'bg-sky-100 border-sky-300 text-sky-900/70'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Zap size={16} className="fill-current" />
              {isFull ? 'Năng lượng đã đầy' : `Hồi đầy ngay (${maxEnergy} ⚡)`}
            </span>
            <span className="flex items-center gap-1 bg-white/25 px-2.5 py-0.5 rounded-full text-xs tabular-nums">
              <Gem size={13} /> {ENERGY_REFILL_GEMS}
            </span>
          </button>

          {/* Snack Recovery Section (Unlocked at Lv 10+) */}
          {snackUnlocked ? (
            <div className="rounded-2xl bg-emerald-50/85 border-2 border-emerald-300 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                    <UtensilsCrossed size={14} className="text-emerald-700" />
                    Ăn nhẹ hồi lực (+{SNACK_ENERGY_BONUS} ⚡)
                  </div>
                  <p className="text-[10.5px] font-bold text-emerald-800/80">
                    Đổi 1 nông sản / món ăn · Còn {snackRemaining}/{MAX_DAILY_SNACK_ENERGY} lượt hôm nay
                  </p>
                </div>
                <button
                  type="button"
                  disabled={snackRemaining <= 0 || isFull}
                  onClick={() => {
                    soundService.playClick();
                    setShowSnackPicker(prev => !prev);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-xl border-2 text-[11px] font-black transition ${
                    snackRemaining > 0 && !isFull
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-900 shadow-[0_2px_0_#064e3b] active:translate-y-0.5'
                      : 'bg-stone-200 border-stone-400 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {showSnackPicker ? 'Ẩn món' : 'Chọn món'}
                </button>
              </div>

              {showSnackPicker && snackRemaining > 0 && !isFull && (
                <div className="pt-1 border-t border-emerald-200">
                  {snackItems.length === 0 ? (
                    <p className="text-center py-2 text-[11px] font-bold text-emerald-900/70">
                      Túi đồ chưa có nông sản hay món ăn nào.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-0.5">
                      {snackItems.map(item => {
                        const sprite = item.type === 'crop' ? getCropSprite(item.itemId) : undefined;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handlePickSnack(item)}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-emerald-300 text-left transition active:scale-[0.98]"
                          >
                            {sprite ? (
                              <img src={sprite} alt={item.name} className="w-6 h-6 object-contain shrink-0" />
                            ) : (
                              <span className="text-lg leading-none shrink-0">{item.icon}</span>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-black text-amber-950 truncate">{item.name}</div>
                              <div className="text-[10px] font-bold text-emerald-700">Có x{item.quantity} · +{SNACK_ENERGY_BONUS}⚡</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-stone-100 border-2 border-dashed border-stone-300 px-3 py-2 text-[11px] font-bold text-stone-600 text-center">
              🔒 Đạt <strong>Cấp {SNACK_ENERGY_UNLOCK_LEVEL}</strong> để mở khóa nút <strong>Ăn nhẹ hồi lực</strong> (+{SNACK_ENERGY_BONUS} ⚡, 2 lần/ngày)
            </div>
          )}

          {/* Milestone Table */}
          <div className="rounded-2xl bg-amber-50/80 border border-amber-300 p-2.5">
            <div className="text-[10.5px] font-black text-amber-950 mb-1.5">📈 Mốc năng lượng tối đa (số chẵn)</div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-bold text-amber-900/85">
              <span>• Cấp 1–9: 60 → 76</span>
              <span>• Cấp 10–19: 90 → 108</span>
              <span>• Cấp 20–29: 120 → 138</span>
              <span>• Cấp 30–39: 150 → 168</span>
              <span className="col-span-2 text-emerald-800">• Cấp 40+: 200 (+2 mỗi cấp vượt 40)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
