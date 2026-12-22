import React, { useState } from 'react';
import { DailyOrder, Friend, MailItemPayload, OrderItemRequirement } from '../types/game';
import { MAX_NORMAL_ORDERS } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { useSharedClock } from '../services/uiClock';
import { InviteFriendPicker } from './InviteFriendPicker';
import { ClipboardList, Coins, Gem, Sparkles, RefreshCw, CheckCircle2, Clock, X, Mail, Crown, Award } from 'lucide-react';

interface OrderBoardModalProps {
  orders: DailyOrder[];
  batchExpiresAt?: number | null;
  normalOrderCooldownUntil?: number | null;
  badgeShards?: number;
  canRefreshFree: boolean;
  getItemCount: (req: OrderItemRequirement) => number;
  onDeliver: (orderId: string) => {
    ok: boolean;
    customerName?: string;
    rewardCoins: number;
    rewardXp: number;
    rewardGems?: number;
    rewardShards?: number;
    batchRefreshed?: boolean;
    hasPremiumBonus?: boolean;
    isVip?: boolean;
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

function formatHMS(remainSec: number): string {
  const s = Math.max(0, Math.floor(remainSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export const OrderBoardModal: React.FC<OrderBoardModalProps> = ({
  orders,
  batchExpiresAt,
  normalOrderCooldownUntil,
  badgeShards = 0,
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
  const nowMs = useSharedClock(true);
  const [showInvite, setShowInvite] = useState(false);

  const vipOrders = orders.filter(o => o.isVip);
  const normalOrders = orders.filter(o => !o.isVip);

  const vipRemainSec = batchExpiresAt ? Math.max(0, Math.floor((batchExpiresAt - nowMs) / 1000)) : 0;
  const normalRemainSec =
    normalOrders.length < MAX_NORMAL_ORDERS && normalOrderCooldownUntil
      ? Math.max(0, Math.floor((normalOrderCooldownUntil - nowMs) / 1000))
      : 0;

  const renderOrderCard = (order: DailyOrder, idx: number, isVip: boolean) => {
    const statuses = order.items.map(req => {
      const have = getItemCount(req);
      return { req, have, enough: have >= req.quantity };
    });
    const canDeliver = statuses.every(s => s.enough);

    return (
      <div
        key={order.id}
        className={`relative rounded-2xl p-3.5 border-2 flex flex-col justify-between transition ${
          isVip
            ? canDeliver
              ? 'bg-gradient-to-br from-amber-50 via-yellow-50 to-purple-50 border-amber-500 shadow-[0_6px_0_rgba(180,83,9,0.28)] ring-2 ring-amber-300'
              : 'bg-gradient-to-br from-[#fff9e6] via-[#fffdf2] to-[#f7efff] border-amber-400 shadow-[0_4px_0_rgba(180,83,9,0.18)]'
            : canDeliver
            ? 'bg-[#fffef8] border-emerald-600 shadow-[0_5px_0_rgba(5,150,105,0.28)] ring-2 ring-emerald-300/70'
            : 'bg-[#fffaf0] border-[#b0895c] shadow-[0_4px_0_rgba(112,67,29,0.2)]'
        }`}
      >
        <span
          className={`absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow ${
            isVip ? 'bg-gradient-to-br from-amber-400 to-purple-500' : idx === 0 ? 'bg-rose-500' : idx === 1 ? 'bg-sky-500' : 'bg-amber-500'
          }`}
        />

        <div>
          <div className="flex items-center gap-2 pb-2.5 mb-2.5 border-b border-dashed border-[#c4a478]">
            <span
              className={`w-9 h-9 rounded-full border flex items-center justify-center text-xl shrink-0 ${
                isVip ? 'bg-gradient-to-br from-amber-200 to-yellow-300 border-amber-600' : 'bg-amber-100 border-amber-400'
              }`}
            >
              {order.customerEmoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <div className={`text-xs font-black truncate ${isVip ? 'text-amber-900' : 'text-[#5e3415]'}`}>
                  {order.customerName}
                </div>
                {isVip ? (
                  <span className="shrink-0 text-[9px] font-black bg-gradient-to-r from-amber-500 to-purple-600 text-white px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                    <Crown size={9} /> VIP
                  </span>
                ) : order.isFactoryOrder ? (
                  <span className="shrink-0 text-[9px] font-black bg-orange-100 text-orange-800 border border-orange-300 px-1.5 py-0.5 rounded-md">
                    🏭 Nhà Máy
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-1 flex-wrap mt-0.5">
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded-full border ${
                    isVip
                      ? 'bg-purple-100 text-purple-900 border-purple-300'
                      : 'bg-sky-50 text-sky-900 border-sky-200'
                  }`}
                >
                  {isVip ? '🏛️ NPC · Khách hàng VIP' : `🏡 ${order.customerRole || 'Khách hàng thị trấn'}`}
                </span>
                <span className="text-[10px] font-bold text-amber-700">
                  {isVip
                    ? '07:00 & 19:00'
                    : `Thưởng ${order.isFactoryOrder ? '+45%' : '+35%'}`}
                </span>
              </div>
            </div>
          </div>

          {order.customerDialogue && (
            <div
              className={`mb-2.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold italic leading-snug ${
                isVip
                  ? 'bg-amber-100/70 border-amber-300/80 text-amber-950'
                  : 'bg-white/85 border-amber-200 text-[#6c3e1b]'
              }`}
            >
              “{order.customerDialogue}”
            </div>
          )}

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

        <div className="pt-2.5 border-t border-dashed border-[#c4a478]">
          <div className="flex items-center justify-between gap-1.5 flex-wrap mb-2.5 bg-amber-100/80 px-2.5 py-1.5 rounded-xl border border-amber-300">
            <span className="text-xs font-black text-amber-950 flex items-center gap-1 tabular-nums">
              <Coins size={13} className="text-amber-600" />
              +{order.rewardCoins.toLocaleString()}
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[11px] font-black text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full border border-sky-300 tabular-nums">
                +{order.rewardXp} XP
              </span>
              {(order.rewardGems ?? 0) > 0 && (
                <span className="text-[11px] font-black text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded-full border border-indigo-300 flex items-center gap-0.5 tabular-nums">
                  <Gem size={11} className="text-sky-500" />
                  +{order.rewardGems}
                </span>
              )}
              {(order.rewardShards ?? 0) > 0 && (
                <span className="text-[10px] font-black text-purple-900 bg-purple-100 px-1.5 py-0.5 rounded-full border border-purple-300 flex items-center gap-0.5 tabular-nums">
                  <Award size={10} />+{order.rewardShards} Mảnh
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
                const shardPart = (res.rewardShards ?? 0) > 0 ? `, +${res.rewardShards} Mảnh Huy Hiệu Hiếm!` : '';
                const premiumPart = res.hasPremiumBonus ? ' · 👑 Thượng Hạng +20%!' : '';
                onShowToast(
                  `${res.isVip ? '👑 Giao VIP' : 'Giao hàng'} (${res.customerName ?? 'khách'}): +${res.rewardCoins.toLocaleString()}🪙, +${res.rewardXp} XP${gemPart}${shardPart}${premiumPart}`,
                  'success'
                );
              } else {
                onShowToast(res.reason ?? 'Chưa đủ nông sản trong túi đồ!', 'error');
              }
            }}
            className={`w-full py-2.5 rounded-xl border-2 text-xs font-black transition active:translate-y-0.5 ${
              canDeliver
                ? isVip
                  ? 'bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-500 hover:to-amber-700 text-amber-950 border-amber-950 shadow-[0_3px_0_#78350f]'
                  : 'bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 text-white border-emerald-900 shadow-[0_3px_0_#064e3b]'
                : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
            }`}
          >
            {canDeliver ? (isVip ? '👑 Giao Đơn VIP' : '🚚 Giao hàng ngay') : 'Chưa đủ hàng'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4">
      <div className="bg-[#f8efe0] rounded-3xl max-w-2xl w-full shadow-[0_14px_38px_rgba(0,0,0,0.45)] border-4 border-[#70431d] overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-[#b8763e] to-[#8a5122] px-5 py-3.5 border-b-4 border-[#5e3415] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-[#fff8e7] border-2 border-[#5e3415] rounded-2xl flex items-center justify-center shadow-[0_3px_0_#5e3415]">
              <ClipboardList className="text-[#8a5122]" size={22} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-[#fffbeb] drop-shadow-[0_2px_0_rgba(62,32,11,0.55)] leading-tight truncate">
                Bảng Đơn Hàng &amp; Đơn VIP
              </h2>
              <p className="text-[11px] font-bold text-amber-100 truncate">
                Khách hàng thị trấn (NPC) đặt hàng · Thường 2h/đơn (max 3) · VIP 07:00 &amp; 19:00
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

        {/* Sub-bar */}
        <div className="shrink-0 px-4 py-2.5 bg-[#ebd7b8] border-b-2 border-[#70431d]/20 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-black px-2.5 py-1 rounded-xl border bg-amber-100 text-amber-950 border-amber-400 flex items-center gap-1 tabular-nums">
              <Crown size={12} className="text-amber-600" /> VIP mới: {formatHMS(vipRemainSec)}
            </span>
            {normalOrders.length < MAX_NORMAL_ORDERS && normalRemainSec > 0 ? (
              <span className="text-[11px] font-black px-2.5 py-1 rounded-xl border bg-sky-50 text-sky-900 border-sky-300 flex items-center gap-1 tabular-nums">
                <Clock size={12} /> Đơn thường kế: {formatHMS(normalRemainSec)}
              </span>
            ) : (
              <span className="text-[11px] font-bold text-[#5e3415] flex items-center gap-1 px-1">
                <Sparkles size={12} className="text-amber-600" />
                Đơn thường: {normalOrders.length}/{MAX_NORMAL_ORDERS}
              </span>
            )}
            <span className="text-[11px] font-black px-2 py-1 rounded-xl border bg-purple-100 text-purple-900 border-purple-300 flex items-center gap-1 tabular-nums">
              <Award size={12} /> Mảnh Huy Hiệu: {badgeShards}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              disabled={!canRefreshFree}
              onClick={() => {
                soundService.playClick();
                const ok = onRefreshFree();
                if (ok) {
                  onShowToast('Đã làm mới 3 đơn hàng thường miễn phí!', 'success');
                } else {
                  onShowToast('Hôm nay bạn đã dùng lượt đổi đơn miễn phí rồi!', 'info');
                }
              }}
              className={`px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-black flex items-center gap-1 transition active:translate-y-0.5 ${
                canRefreshFree
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-amber-900 shadow-[0_2px_0_#78350f] hover:brightness-105'
                  : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
              }`}
            >
              <RefreshCw size={12} strokeWidth={2.6} />
              {canRefreshFree ? 'Đổi đơn (1/ngày)' : 'Đã đổi hôm nay'}
            </button>
            {onSendQuestInvite && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowInvite(true);
                }}
                className="px-2.5 py-1.5 rounded-xl border-2 border-emerald-900 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black flex items-center gap-1 shadow-[0_2px_0_#064e3b] active:translate-y-0.5 transition"
              >
                <Mail size={12} /> Mời bạn
              </button>
            )}
          </div>
        </div>

        {/* Orders List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          {/* VIP Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-black uppercase tracking-wide text-amber-900 flex items-center gap-1.5">
                <Crown size={14} className="text-amber-500" /> Đơn Hàng Vàng / VIP ({vipOrders.length})
              </h3>
              <span className="text-[10px] font-bold text-purple-800 bg-purple-100 border border-purple-300 px-2 py-0.5 rounded-full">
                x2 Vàng · x2 XP · Rớt Mảnh Huy Hiệu
              </span>
            </div>
            {vipOrders.length === 0 ? (
              <div className="bg-amber-50/70 border-2 border-dashed border-amber-400 rounded-2xl p-4 text-center text-xs font-bold text-amber-800">
                Bạn đã hoàn thành hết Đơn VIP khung giờ này! Quay lại lúc <strong>07:00</strong> hoặc <strong>19:00</strong> ({formatHMS(vipRemainSec)} nữa).
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {vipOrders.map((order, idx) => renderOrderCard(order, idx, true))}
              </div>
            )}
          </div>

          {/* Normal Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-black uppercase tracking-wide text-[#5e3415] flex items-center gap-1.5">
                <ClipboardList size={14} className="text-[#8a5122]" /> Đơn Hàng Thường ({normalOrders.length}/{MAX_NORMAL_ORDERS})
              </h3>
              {normalOrders.length < MAX_NORMAL_ORDERS && normalRemainSec > 0 && (
                <span className="text-[10px] font-black text-sky-800 bg-sky-100 border border-sky-300 px-2 py-0.5 rounded-full tabular-nums">
                  +1 đơn sau {formatHMS(normalRemainSec)}
                </span>
              )}
            </div>
            {normalOrders.length === 0 ? (
              <div className="bg-white/70 border-2 border-dashed border-[#b0895c] rounded-2xl p-4 text-center text-xs font-bold text-[#70431d]">
                Đơn hàng thường tiếp theo đang trên đường tới sau <strong>{formatHMS(normalRemainSec)}</strong>!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {normalOrders.map((order, idx) => renderOrderCard(order, idx, false))}
              </div>
            )}
          </div>
        </div>
      </div>
      {showInvite && onSendQuestInvite && (
        <InviteFriendPicker
          title="Mời bạn hợp tác: Bảng Đơn Hàng"
          defaultMessage="Vào cùng mình chạy Đơn VIP kiếm Mảnh Huy Hiệu nhé!"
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
