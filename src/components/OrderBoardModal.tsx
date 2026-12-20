import React, { useEffect, useState } from 'react';
import { DailyOrder, Friend, MailItemPayload, OrderItemRequirement } from '../types/game';
import { soundService } from '../services/sound';
import { InviteFriendPicker } from './InviteFriendPicker';
import { ClipboardList, Coins, Gem, Sparkles, RefreshCw, CheckCircle2, Clock, X, Mail } from 'lucide-react';

interface OrderBoardModalProps {
  orders: DailyOrder[];
  batchExpiresAt?: number | null;
  canRefreshFree: boolean;
  getItemCount: (req: OrderItemRequirement) => number;
  onDeliver: (orderId: string) => {
    ok: boolean;
    customerName?: string;
    rewardCoins: number;
    rewardXp: number;
    rewardGems?: number;
    batchRefreshed?: boolean;
    hasPremiumBonus?: boolean;
    reason?: string;
  };
  onRefreshFree: () => boolean;
  friends?: Friend[];
  onSendQuestInvite?: (
    toId: string,
    toName: string,
    title: string,
    content: string,
    payload: MailItemPayload
  ) => { ok: boolean; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onCelebrate: () => void;
  onClose: () => void;
}

export const OrderBoardModal: React.FC<OrderBoardModalProps> = ({
  orders,
  batchExpiresAt,
  canRefreshFree,
  getItemCount,
  onDeliver,
  onRefreshFree,
  friends = [],
  onSendQuestInvite,
  onShowToast,
  onCelebrate,
  onClose,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = batchExpiresAt ?? orders[0]?.expiresAt ?? null;
  const remainSec = targetMs ? Math.max(0, Math.floor((targetMs - nowMs) / 1000)) : 0;
  const mins = String(Math.floor(remainSec / 60)).padStart(2, '0');
  const secs = String(remainSec % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4">
      <div className="bg-[#f8efe0] rounded-3xl max-w-2xl w-full shadow-[0_14px_38px_rgba(0,0,0,0.45)] border-4 border-[#70431d] overflow-hidden flex flex-col max-h-[86vh]">
        {/* Cozy Wooden Header */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-[#b8763e] to-[#8a5122] px-5 py-3.5 border-b-4 border-[#5e3415] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-[#fff8e7] border-2 border-[#5e3415] rounded-2xl flex items-center justify-center shadow-[0_3px_0_#5e3415]">
              <ClipboardList className="text-[#8a5122]" size={22} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-[#fffbeb] drop-shadow-[0_2px_0_rgba(62,32,11,0.55)] leading-tight truncate">
                Đơn Hàng Định Kỳ (30 phút)
              </h2>
              <p className="text-[11px] font-bold text-amber-100 truncate">
                Hoàn thành sớm nhận Vàng (+35%), XP &amp; Kim cương!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="shrink-0 w-9 h-9 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-full border-2 border-rose-950 shadow-[0_3px_0_#881337] active:translate-y-0.5 transition flex items-center justify-center"
            aria-label="Đóng bảng đơn hàng"
          >
            <X size={18} strokeWidth={3} />
          </button>
        </div>

        {/* Sub-bar with 30-min Countdown & Free Daily Refresh */}
        <div className="shrink-0 px-4 py-2.5 bg-[#ebd7b8] border-b-2 border-[#70431d]/20 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {targetMs && (
              <span
                className={`text-xs font-black px-2.5 py-1 rounded-xl border flex items-center gap-1 tabular-nums ${
                  remainSec <= 180
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : 'bg-amber-50 text-amber-900 border-amber-300'
                }`}
              >
                <Clock size={13} /> Đợt mới sau: {mins}:{secs}
              </span>
            )}
            <span className="text-[11px] font-bold text-[#5e3415] flex items-center gap-1">
              <Sparkles size={13} className="text-amber-600" />
              Còn {orders.length} đơn trong đợt
            </span>
          </div>
          <button
            type="button"
            disabled={!canRefreshFree}
            onClick={() => {
              soundService.playClick();
              const ok = onRefreshFree();
              if (ok) {
                onShowToast('Đã làm mới 4 đơn hàng định kỳ miễn phí!', 'success');
              } else {
                onShowToast('Hôm nay bạn đã dùng lượt đổi đơn miễn phí rồi!', 'info');
              }
            }}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black flex items-center gap-1.5 transition active:translate-y-0.5 ${
              canRefreshFree
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-amber-900 shadow-[0_2px_0_#78350f] hover:brightness-105'
                : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
            }`}
          >
            <RefreshCw size={13} strokeWidth={2.6} />
            {canRefreshFree ? 'Đổi đợt mới (Miễn phí 1/ngày)' : 'Đã đổi đơn hôm nay'}
          </button>
          {onSendQuestInvite && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowInvite(true);
              }}
              className="px-3 py-1.5 rounded-xl border-2 border-emerald-900 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center gap-1 shadow-[0_2px_0_#064e3b] active:translate-y-0.5 transition"
            >
              <Mail size={13} /> Mời bạn qua Hòm thư
            </button>
          )}
        </div>

        {/* Pinned Timed Order Cards (2x2 clean layout) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
          {orders.map((order, idx) => {
            const statuses = order.items.map(req => {
              const have = getItemCount(req);
              return { req, have, enough: have >= req.quantity };
            });
            const canDeliver = statuses.every(s => s.enough);

            return (
              <div
                key={order.id}
                className={`relative rounded-2xl p-3.5 border-2 flex flex-col justify-between transition ${
                  canDeliver
                    ? 'bg-[#fffef8] border-emerald-600 shadow-[0_5px_0_rgba(5,150,105,0.28)] ring-2 ring-emerald-300/70'
                    : 'bg-[#fffaf0] border-[#b0895c] shadow-[0_4px_0_rgba(112,67,29,0.2)]'
                }`}
              >
                {/* Decorative push-pin */}
                <span
                  className={`absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow ${
                    idx === 0 ? 'bg-rose-500' : idx === 1 ? 'bg-sky-500' : 'bg-amber-500'
                  }`}
                />

                <div>
                  {/* Customer Header */}
                  <div className="flex items-center gap-2 pb-2.5 mb-2.5 border-b border-dashed border-[#c4a478]">
                    <span className="w-9 h-9 rounded-full bg-amber-100 border border-amber-400 flex items-center justify-center text-xl shrink-0">
                      {order.customerEmoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <div className="text-xs font-black text-[#5e3415] truncate">{order.customerName}</div>
                        {order.isFactoryOrder && (
                          <span className="shrink-0 text-[9px] font-black bg-orange-100 text-orange-800 border border-orange-300 px-1.5 py-0.5 rounded-md">
                            🏭 Nhà Máy
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-bold text-amber-700">
                        Đơn #{idx + 1} · Thưởng {order.isFactoryOrder ? '+35%' : '+25%'}
                      </div>
                    </div>
                  </div>

                  {/* Required Items */}
                  <div className="space-y-2 mb-3">
                    {statuses.map(({ req, have, enough }) => (
                      <div
                        key={`${order.id}_${req.itemType}_${req.itemId}`}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border ${
                          enough
                            ? 'bg-emerald-50 border-emerald-400/70 text-emerald-950'
                            : 'bg-amber-50/70 border-amber-300/70 text-amber-950'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-lg leading-none shrink-0">{req.icon}</span>
                          <span className="text-xs font-black truncate">{req.name}</span>
                        </div>
                        <span
                          className={`text-[11px] font-black shrink-0 flex items-center gap-0.5 tabular-nums ${
                            enough ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {enough && <CheckCircle2 size={12} />}
                          {have}/{req.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reward Box & Deliver CTA */}
                <div className="pt-2.5 border-t border-dashed border-[#c4a478]">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap mb-2.5 bg-amber-100/80 px-2.5 py-1.5 rounded-xl border border-amber-300">
                    <span className="text-xs font-black text-amber-950 flex items-center gap-1 tabular-nums">
                      <Coins size={13} className="text-amber-600" />
                      +{order.rewardCoins.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-black text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full border border-sky-300 tabular-nums">
                        +{order.rewardXp} XP
                      </span>
                      {(order.rewardGems ?? 0) > 0 && (
                        <span className="text-[11px] font-black text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded-full border border-indigo-300 flex items-center gap-0.5 tabular-nums">
                          <Gem size={11} className="text-sky-500" />
                          +{order.rewardGems}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canDeliver}
                    onClick={() => {
                      const res = onDeliver(order.id);
                      if (res.ok) {
                        soundService.playCoin();
                        soundService.playLevelUp();
                        onCelebrate();
                        const gemPart = (res.rewardGems ?? 0) > 0 ? `, +${res.rewardGems} 💎` : '';
                        const premiumPart = res.hasPremiumBonus ? ' · 👑 Thượng Hạng +20% Vàng & XP!' : '';
                        const batchPart = res.batchRefreshed ? ' (Đã mở đợt đơn mới!)' : '';
                        onShowToast(
                          `Giao cho ${res.customerName ?? 'khách'}: +${res.rewardCoins.toLocaleString()} Vàng, +${res.rewardXp} XP${gemPart}${premiumPart}${batchPart}`,
                          'success'
                        );
                      } else {
                        onShowToast(res.reason ?? 'Chưa đủ nông sản trong túi đồ!', 'error');
                      }
                    }}
                    className={`w-full py-2.5 rounded-xl border-2 text-xs font-black transition active:translate-y-0.5 ${
                      canDeliver
                        ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 text-white border-emerald-900 shadow-[0_3px_0_#064e3b]'
                        : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
                    }`}
                  >
                    {canDeliver ? '🚚 Giao hàng ngay' : 'Chưa đủ hàng'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {showInvite && onSendQuestInvite && (
        <InviteFriendPicker
          title="Mời bạn hợp tác: Bảng Đơn Hàng"
          defaultMessage="Vào cùng mình chạy đợt đơn hàng mới để nhận thưởng Vàng & XP nhé!"
          payload={{
            kind: 'order_help',
            rewardHint: '+30 Vàng & +25 XP hợp tác',
            targetTab: 'orders',
          }}
          friends={friends}
          onSendInvite={onSendQuestInvite}
          onShowToast={onShowToast}
          onClose={() => setShowInvite(false)}
        />
      )}
    </div>
  );
};
