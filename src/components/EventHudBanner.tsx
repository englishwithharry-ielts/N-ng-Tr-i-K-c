import React, { useEffect, useState } from 'react';
import { ActiveMiniEvent } from '../types/game';
import { formatCountdownMMSS } from '../data/eventsConfig';
import { soundService } from '../services/sound';
import { Clock, Coins, Sparkles, X } from 'lucide-react';

interface EventHudBannerProps {
  activeMiniEvent: ActiveMiniEvent | null;
  isWeekend: boolean;
  onOpenEvents: () => void;
  onOpenMerchant: () => void;
}

export const EventHudBanner: React.FC<EventHudBannerProps> = ({
  activeMiniEvent,
  isWeekend,
  onOpenEvents,
  onOpenMerchant,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!activeMiniEvent) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeMiniEvent]);

  const miniValid = activeMiniEvent && activeMiniEvent.endsAt > nowMs;
  const countdown = miniValid ? formatCountdownMMSS(activeMiniEvent.endsAt - nowMs) : null;

  return (
    <div className="fixed top-[54px] sm:top-[60px] left-2 sm:left-3 z-30 flex flex-col items-start gap-1.5 pointer-events-none max-w-[78vw] sm:max-w-[340px]">
      {miniValid && (
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            if (activeMiniEvent.type === 'mystery_merchant') {
              onOpenMerchant();
            } else {
              onOpenEvents();
            }
          }}
          className="pointer-events-auto group flex items-center gap-2 bg-gradient-to-r from-amber-50/95 via-white/95 to-sky-50/95 backdrop-blur-md border-2 border-amber-500 rounded-2xl px-2.5 py-1.5 shadow-[0_4px_14px_rgba(0,0,0,0.2)] hover:brightness-105 active:translate-y-0.5 transition text-left cursor-pointer"
        >
          <span className="text-xl leading-none shrink-0 animate-bounce">{activeMiniEvent.icon}</span>
          <div className="min-w-0 leading-tight">
            <div className="text-[11px] font-black text-amber-950 truncate">{activeMiniEvent.title}</div>
            <div className="text-[9.5px] font-bold text-emerald-700 truncate">{activeMiniEvent.buffText}</div>
          </div>
          {countdown && (
            <span className="shrink-0 bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full tabular-nums flex items-center gap-0.5">
              <Clock size={10} /> {countdown}
            </span>
          )}
        </button>
      )}

      {!miniValid && isWeekend && (
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onOpenEvents();
          }}
          className="pointer-events-auto flex items-center gap-1.5 bg-gradient-to-r from-amber-400/95 to-rose-500/95 text-white border-2 border-white/80 rounded-full px-2.5 py-1 shadow-md text-[10.5px] font-black animate-pulse hover:brightness-110"
        >
          <Sparkles size={12} /> Lễ Hội Cuối Tuần đang mở!
        </button>
      )}
    </div>
  );
};

interface MysteryMerchantModalProps {
  miniEvent: ActiveMiniEvent;
  ownedQty: number;
  unitBasePrice: number;
  onSell: (qty: number) => {
    ok: boolean;
    coins: number;
    soldQty: number;
    cropName?: string;
    mult?: number;
    reason?: string;
  };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const MysteryMerchantModal: React.FC<MysteryMerchantModalProps> = ({
  miniEvent,
  ownedQty,
  unitBasePrice,
  onSell,
  onShowToast,
  onClose,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const mult = miniEvent.merchantMult ?? 1.5;
  const offerPrice = Math.round(unitBasePrice * mult);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleSell = (qty: number) => {
    const res = onSell(qty);
    if (res.ok) {
      soundService.playCoin();
      onShowToast(
        `Đã bán x${res.soldQty} ${res.cropName} cho Thương Lái (x${res.mult}): +${res.coins.toLocaleString()} 🪙!`,
        'success'
      );
      if (qty >= ownedQty) onClose();
    } else {
      onShowToast(res.reason ?? 'Chưa thể bán!', 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1050] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-[#fffaf0] rounded-3xl border-4 border-purple-800 shadow-2xl overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-3 text-white flex items-center justify-between border-b-2 border-purple-950">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧳</span>
            <div>
              <h3 className="text-sm font-black leading-tight">Thương Lái Bí Ẩn</h3>
              <p className="text-[10px] font-bold text-purple-100">
                Rời đi sau: {formatCountdownMMSS(miniEvent.endsAt - nowMs)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white text-purple-900 border border-purple-950 flex items-center justify-center"
          >
            <X size={14} strokeWidth={3} />
          </button>
        </div>

        <div className="p-4 text-center space-y-3">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-purple-50 border-2 border-purple-300 flex items-center justify-center text-5xl">
            {miniEvent.merchantCropIcon ?? '🌾'}
          </div>
          <div>
            <div className="inline-block bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full mb-1">
              THU MUA GIÁ x{mult}
            </div>
            <h4 className="text-base font-black text-purple-950">{miniEvent.merchantCropName}</h4>
            <p className="text-xs font-bold text-stone-700 mt-1">
              Giá thương lái: <strong className="text-emerald-700">{offerPrice.toLocaleString()} 🪙 / cái</strong> (Gốc: {unitBasePrice})
            </p>
            <p className="text-[11px] font-bold text-purple-700 mt-0.5">
              Trong túi bạn đang có: <strong>{ownedQty}</strong>
            </p>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              disabled={ownedQty <= 0}
              onClick={() => handleSell(1)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black border-2 flex items-center justify-center gap-1 ${
                ownedQty > 0
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-950 shadow-[0_2px_0_#064e3b]'
                  : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
              }`}
            >
              <Coins size={14} /> Bán x1
            </button>
            <button
              type="button"
              disabled={ownedQty <= 0}
              onClick={() => handleSell(ownedQty)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black border-2 flex items-center justify-center gap-1 ${
                ownedQty > 0
                  ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-950 shadow-[0_2px_0_#78350f]'
                  : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
              }`}
            >
              <Coins size={14} /> Bán hết ({ownedQty})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
