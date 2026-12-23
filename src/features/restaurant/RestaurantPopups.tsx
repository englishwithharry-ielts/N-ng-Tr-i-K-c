import React from 'react';
import { Check, Clock, Flame, Maximize2, Sparkles, X } from 'lucide-react';
import {
  RestaurantGridSize,
  RestaurantMenuDish,
  RestaurantOfflineSummary,
} from './restaurantTypes';
import {
  MAX_ACTIVE_DISHES,
  MAX_DISH_LEVEL,
  RESTAURANT_GRID_TIERS,
  RESTAURANT_ROLES,
  getDishEffectivePrice,
  getDishEffectiveXp,
  getDishXpForNextLevel,
  getNextGridTier,
} from './restaurantEngine';
import { formatAwayDurationVi } from '../../data/restaurantConfig';

/* -------------------------------- Menu Modal ------------------------------- */
export interface MenuPopupProps {
  menu: RestaurantMenuDish[];
  onToggleDish: (dish: RestaurantMenuDish) => void;
  onUpgradeWithIngredients: (dishId: string) => void;
  onClose: () => void;
}

export const RestaurantMenuPopup: React.FC<MenuPopupProps> = ({
  menu,
  onToggleDish,
  onUpgradeWithIngredients,
  onClose,
}) => {
  const activeCount = menu.filter((d) => d.isActive).length;
  return (
    <div
      className="fixed inset-0 z-[65] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Thực đơn nhà hàng"
    >
      <div
        className="w-full max-w-lg bg-[#fffaf0] rounded-3xl border-[3px] border-[#6c4732] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 bg-[#fcefd8] border-b-2 border-[#6c4732]/25">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#f97316]" />
            <div>
              <h3 className="text-base font-black text-[#6c4732] leading-tight">
                Thực đơn (1–3 món)
              </h3>
              <p className="text-[11px] font-bold text-[#8c6248]">
                Đang bán: {activeCount}/{MAX_ACTIVE_DISHES} · Lên cấp +10% Vàng & XP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#fffaf0] hover:bg-[#fdecc8] border-2 border-[#6c4732] flex items-center justify-center cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 overflow-y-auto restaurant-scroll grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {menu.map((dish) => {
            const price = getDishEffectivePrice(dish.baseGold, dish.level);
            const xpReward = getDishEffectiveXp(dish.baseXp, dish.level);
            const isMax = dish.level >= MAX_DISH_LEVEL;
            const needXp = getDishXpForNextLevel(dish.level);
            const xpPct = isMax ? 100 : needXp > 0 ? Math.min(100, Math.round((dish.xp / needXp) * 100)) : 0;

            return (
              <div
                key={dish.id}
                className={`p-2.5 rounded-2xl border-2 flex flex-col gap-2 transition ${
                  dish.isActive
                    ? 'bg-[#fdecc8] border-[#6c4732] shadow-sm'
                    : 'bg-[#fdf7ec] border-[#6c4732]/25'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleDish(dish)}
                  className="w-full text-left flex items-center gap-2.5 cursor-pointer"
                >
                  <div className="relative w-10 h-10 rounded-xl bg-[#fffaf0] border-2 border-[#6c4732]/30 flex items-center justify-center text-xl shrink-0">
                    {dish.emoji}
                    {dish.isActive && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 border border-[#fffaf0] flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-[#6c4732] truncate">{dish.name}</span>
                      <span className="text-[11px] font-black text-amber-800 shrink-0 tabular-nums">+{price}🪙</span>
                    </div>
                    <div className="text-[10px] font-bold text-[#8c6248] tabular-nums">
                      Lv.{dish.level} · +{xpReward} XP · {dish.cookSec}s
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <div className="flex-1 h-2 rounded-full bg-[#e6d5b8] border border-[#6c4732]/25 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isMax ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${xpPct}%` }}
                        />
                      </div>
                      <span className="text-[9.5px] font-black text-[#7d5a42] tabular-nums shrink-0">
                        {isMax ? 'MAX' : `${dish.xp}/${needXp}`}
                      </span>
                    </div>
                  </div>
                </button>

                {/* Ready-to-wire Farm Ingredient Upgrade Hook */}
                <button
                  type="button"
                  onClick={() => onUpgradeWithIngredients(dish.id)}
                  disabled={isMax}
                  className={`w-full py-1 px-2 rounded-xl border text-[10px] font-black flex items-center justify-center gap-1 transition ${
                    isMax
                      ? 'bg-[#efe6d5] border-[#c4a890] text-[#9b7a64] cursor-default'
                      : 'bg-[#fffaf0] hover:bg-emerald-50 border-[#6c4732]/30 text-emerald-800 cursor-pointer'
                  }`}
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {isMax
                      ? 'Đã đạt cấp tối đa'
                      : `Nâng cấp (${dish.ingredientsRequired.map((r) => `${r.qty} ${r.label}`).join(' + ')})`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------- Expand Modal ------------------------------ */
export interface ExpandPopupProps {
  gridSize: RestaurantGridSize;
  playerLevel: number;
  playerCoins: number;
  onExpand: (size: RestaurantGridSize) => void;
  onClose: () => void;
}

export const RestaurantExpandPopup: React.FC<ExpandPopupProps> = ({
  gridSize,
  playerLevel,
  playerCoins,
  onExpand,
  onClose,
}) => {
  const nextTier = getNextGridTier(gridSize);
  return (
    <div
      className="fixed inset-0 z-[65] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mở rộng diện tích nhà hàng"
    >
      <div
        className="w-full max-w-md bg-[#fffaf0] rounded-3xl border-[3px] border-[#6c4732] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 bg-[#fcefd8] border-b-2 border-[#6c4732]/25">
          <div className="flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-emerald-700" />
            <div>
              <h3 className="text-base font-black text-[#6c4732] leading-tight">
                Mở rộng sàn quán
              </h3>
              <p className="text-[11px] font-bold text-[#8c6248]">
                Hiện tại: <b>{gridSize} × {gridSize}</b> · Cấp {playerLevel} · {playerCoins.toLocaleString('vi-VN')} 🪙
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#fffaf0] hover:bg-[#fdecc8] border-2 border-[#6c4732] flex items-center justify-center cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 space-y-2.5 overflow-y-auto restaurant-scroll">
          {RESTAURANT_GRID_TIERS.map((tier) => {
            const isCurrent = tier.size === gridSize;
            const isOwned = tier.size < gridSize;
            const isNext = nextTier?.size === tier.size;
            const levelOk = playerLevel >= tier.requiredLevel;
            const canBuy = isNext && levelOk && playerCoins >= tier.costCoins;

            return (
              <div
                key={tier.size}
                className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-2.5 ${
                  isCurrent
                    ? 'bg-emerald-50 border-emerald-500'
                    : isOwned
                      ? 'bg-[#f5eee0] border-[#6c4732]/20 opacity-80'
                      : 'bg-[#fdf7ec] border-[#6c4732]/30'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-black text-[#6c4732]">{tier.label}</span>
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-[#fffaf0] border border-[#6c4732]/25 text-[#8c6248]">
                      Lv.{tier.requiredLevel}+
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-[#8c6248] mt-0.5">{tier.desc}</p>
                </div>

                {isCurrent ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-black whitespace-nowrap">Đang dùng</span>
                ) : isOwned ? (
                  <span className="px-2.5 py-1 rounded-full bg-[#e6dac3] text-[#6c4732] text-[11px] font-black whitespace-nowrap">Đã mở</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onExpand(tier.size)}
                    disabled={!isNext}
                    className={`px-3 py-1.5 rounded-full border-2 text-[11px] font-black whitespace-nowrap transition ${
                      canBuy
                        ? 'bg-[#d96b52] hover:bg-[#c55a42] text-[#fffaf0] border-[#6c4732] cursor-pointer'
                        : isNext
                          ? 'bg-[#efe4d0] text-[#8c6248] border-[#c4a890] cursor-pointer'
                          : 'bg-[#f0e9db] text-[#a08875] border-[#d3c1ae] cursor-not-allowed'
                    }`}
                  >
                    {!isNext ? `Mở ${tier.size - 2}×${tier.size - 2} trước` : !levelOk ? `Cần Lv.${tier.requiredLevel}` : `${tier.costCoins.toLocaleString('vi-VN')} 🪙`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* --------------------------- Offline Earnings Modal ------------------------ */
export interface OfflineReportPopupProps {
  report: RestaurantOfflineSummary;
  onClaim: (restAll: boolean) => void;
}

export const RestaurantOfflinePopup: React.FC<OfflineReportPopupProps> = ({
  report,
  onClaim,
}) => (
  <div
    className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="offline-report-title"
  >
    <div className="w-full max-w-md bg-[#fffaf0] rounded-3xl border-[3px] border-[#6c4732] p-5 shadow-2xl text-[#6c4732]">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="w-10 h-10 rounded-2xl bg-[#fdecc8] border-2 border-[#6c4732] flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5 text-[#d96b52]" />
        </div>
        <div>
          <h3 id="offline-report-title" className="text-base sm:text-lg font-black leading-tight">
            Doanh thu khi vắng mặt
          </h3>
          <p className="text-xs font-bold text-[#8c6248]">
            Bạn đã rời quán {formatAwayDurationVi(report.awaySeconds)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 my-4">
        <div className="p-3 rounded-2xl bg-[#fdf4e3] border-2 border-[#6c4732]/25">
          <div className="text-[11px] font-bold text-[#8c6248]">Vàng kiếm được</div>
          <div className="text-lg font-black text-amber-700 tabular-nums mt-0.5">
            +{report.coinsEarned.toLocaleString('vi-VN')} 🪙
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-[#fdf4e3] border-2 border-[#6c4732]/25">
          <div className="text-[11px] font-bold text-[#8c6248]">XP quán tích lũy</div>
          <div className="text-lg font-black text-emerald-700 tabular-nums mt-0.5">
            +{report.xpEarned.toLocaleString('vi-VN')} XP
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-[#fdf4e3] border-2 border-[#6c4732]/25">
          <div className="text-[11px] font-bold text-[#8c6248]">Món đã bán</div>
          <div className="text-base font-black tabular-nums mt-0.5">{report.dishesServed} phần</div>
        </div>
        <div className="p-3 rounded-2xl bg-[#fdf4e3] border-2 border-[#6c4732]/25">
          <div className="text-[11px] font-bold text-[#8c6248]">Độ nổi tiếng</div>
          <div className={`text-base font-black tabular-nums mt-0.5 ${report.popularityDelta >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {report.popularityDelta >= 0 ? '+' : ''}
            {report.popularityDelta.toFixed(1)} 👍
          </div>
        </div>
      </div>

      {report.stoppedByEnergy && (
        <div className="mb-3 px-3 py-2 rounded-2xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-800">
          😴 Nhân viên hết năng lượng giữa chừng nên quán tạm ngừng sớm.
        </div>
      )}

      <div className="space-y-1 mb-4">
        {report.energyRemainingByStaff.map((st) => (
          <div key={st.name} className="flex items-center justify-between text-xs font-bold text-[#7d5a42] tabular-nums">
            <span>{st.name} · {RESTAURANT_ROLES[st.role].label}</span>
            <span className={st.energy <= 0 ? 'text-rose-600 font-black' : ''}>
              {st.energy <= 0 ? '0% (😴)' : `${st.energy}%`}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        {report.stoppedByEnergy && (
          <button
            type="button"
            onClick={() => onClaim(true)}
            className="flex-1 py-2.5 px-3 rounded-2xl bg-emerald-100 hover:bg-emerald-200 border-2 border-[#6c4732] text-xs font-black text-emerald-900 cursor-pointer whitespace-nowrap"
          >
            {report.coinsEarned > 0 ? 'Nhận & Hồi đội' : 'Hồi cả đội'}
          </button>
        )}
        <button
          type="button"
          onClick={() => onClaim(false)}
          className="flex-1 py-2.5 px-4 rounded-2xl bg-[#d96b52] hover:bg-[#c55a42] border-2 border-[#6c4732] text-xs font-black text-[#fffaf0] cursor-pointer whitespace-nowrap"
        >
          {report.coinsEarned > 0 || report.xpEarned > 0 ? 'Nhận tiền' : 'Tiếp tục'}
        </button>
      </div>
    </div>
  </div>
);
