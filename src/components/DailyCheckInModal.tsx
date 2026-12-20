import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Check, Gift, Sparkles, X } from 'lucide-react';
import { DAILY_CHECKIN_REWARDS, DailyRewardConfig, LUCKY_WHEEL_PRIZES } from '../data/gameConfig';
import { LuckyWheelPrize } from '../types/game';
import { soundService } from '../services/sound';

interface DailyCheckInModalProps {
  checkInStreak: number;
  canCheckIn: boolean;
  canSpinWheel?: boolean;
  initialTab?: 'checkin' | 'wheel';
  onClaim: () => DailyRewardConfig | null;
  onSpinWheel?: () => {
    ok: boolean;
    prizeIndex: number;
    prize: LuckyWheelPrize;
    grantedSeedName?: string;
    grantedSeedIcon?: string;
    reason?: string;
  };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onCelebrate: () => void;
  onClose: () => void;
}

const SLICE_COUNT = LUCKY_WHEEL_PRIZES.length;
const SLICE_ANGLE = 360 / SLICE_COUNT; // 60deg per slice

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  checkInStreak,
  canCheckIn,
  canSpinWheel = false,
  initialTab = 'checkin',
  onClaim,
  onSpinWheel,
  onShowToast,
  onCelebrate,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'checkin' | 'wheel'>(initialTab);
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<{
    prize: LuckyWheelPrize;
    grantedSeedName?: string;
    grantedSeedIcon?: string;
  } | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  const claimedCount = canCheckIn
    ? checkInStreak >= 7
      ? 0
      : checkInStreak
    : Math.max(1, checkInStreak);
  const nextClaimDay = canCheckIn ? claimedCount + 1 : null;

  const handleSpin = () => {
    if (isSpinning || !onSpinWheel) return;
    if (!canSpinWheel) {
      onShowToast('Hôm nay bạn đã hết lượt quay miễn phí rồi!', 'info');
      return;
    }

    soundService.playClick();
    const res = onSpinWheel();
    if (!res.ok) {
      onShowToast(res.reason ?? 'Hôm nay bạn đã quay rồi!', 'info');
      return;
    }

    setLastResult(null);
    setIsSpinning(true);

    // Slice `prizeIndex` has center at (prizeIndex * SLICE_ANGLE + SLICE_ANGLE / 2) degrees clockwise from 12 o'clock.
    // To land that slice under the fixed pointer at 12 o'clock (0deg), rotate clockwise by (360 - centerAngle).
    const centerAngle = res.prizeIndex * SLICE_ANGLE + SLICE_ANGLE / 2;
    const jitter = (Math.random() - 0.5) * 14; // small natural landing offset inside the slice
    const targetMod = (360 - centerAngle + jitter + 360) % 360;
    const nextRotation = rotation + 360 * 5 + ((targetMod - (rotation % 360) + 360) % 360);
    setRotation(nextRotation);

    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setLastResult({
        prize: res.prize,
        grantedSeedName: res.grantedSeedName,
        grantedSeedIcon: res.grantedSeedIcon,
      });
      soundService.playLevelUp();
      onCelebrate();
      const seedSuffix = res.grantedSeedName ? ` (${res.grantedSeedName})` : '';
      onShowToast(`Chúc mừng! Bạn quay trúng ${res.prize.label}${seedSuffix}!`, 'success');
    }, 4100);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-[#fffaf0] rounded-3xl max-w-md w-full shadow-[0_14px_38px_rgba(0,0,0,0.42)] border-4 border-amber-900 overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-rose-400 to-rose-600 px-5 py-3 border-b-4 border-amber-900 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-9 h-9 rounded-2xl bg-amber-50 border-2 border-rose-950 flex items-center justify-center text-rose-600 shadow-[0_3px_0_#881337]">
              <Gift size={20} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.3)] leading-tight truncate">
                Quà Hàng Ngày
              </h3>
              <p className="text-[11px] font-bold text-rose-100 truncate flex items-center gap-1">
                <Calendar size={11} /> Chuỗi: {checkInStreak}/7 ngày · Quay miễn phí 1/ngày
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="shrink-0 bg-amber-100 hover:bg-amber-200 disabled:opacity-50 text-amber-950 w-8 h-8 rounded-full border-2 border-amber-900 flex items-center justify-center transition"
          >
            <X size={16} strokeWidth={3} />
          </button>
        </div>

        {/* Raised 3D Tabs */}
        <div className="shrink-0 px-4 pt-3 pb-2.5 bg-[#f5ebd4] border-b-2 border-amber-900/20 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => {
              soundService.playClick();
              setActiveTab('checkin');
            }}
            className={`relative py-2 px-3 rounded-2xl font-black text-xs border-2 transition active:translate-y-0.5 flex items-center justify-center gap-1.5 ${
              activeTab === 'checkin'
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-amber-900 shadow-[0_3px_0_#78350f]'
                : 'bg-white text-amber-900 border-amber-800/35 hover:border-amber-800'
            }`}
          >
            🎁 Điểm Danh 7 Ngày
            {canCheckIn && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-500 border-2 border-white" />
            )}
          </button>

          <button
            type="button"
            disabled={isSpinning}
            onClick={() => {
              soundService.playClick();
              setActiveTab('wheel');
            }}
            className={`relative py-2 px-3 rounded-2xl font-black text-xs border-2 transition active:translate-y-0.5 flex items-center justify-center gap-1.5 ${
              activeTab === 'wheel'
                ? 'bg-gradient-to-b from-sky-300 to-sky-500 text-sky-950 border-sky-950 shadow-[0_3px_0_#0c4a6e]'
                : 'bg-white text-amber-900 border-amber-800/35 hover:border-amber-800'
            }`}
          >
            🎡 Vòng Quay May Mắn
            {canSpinWheel && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white animate-pulse" />
            )}
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {activeTab === 'checkin' ? (
            <>
              {/* 7-Day Reward Grid */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                {DAILY_CHECKIN_REWARDS.map(reward => {
                  const isClaimed = reward.day <= claimedCount;
                  const isToday = nextClaimDay === reward.day;
                  const isGrandPrize = reward.day === 7;

                  return (
                    <div
                      key={reward.day}
                      className={`relative rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center text-center transition ${
                        isGrandPrize ? 'col-span-2 py-3' : ''
                      } ${
                        isClaimed
                          ? 'bg-emerald-100/90 border-emerald-600 text-emerald-950'
                          : isToday
                          ? 'bg-gradient-to-b from-amber-200 to-yellow-300 border-amber-700 ring-2 ring-rose-400 shadow-[0_4px_0_#b45309] scale-[1.03]'
                          : 'bg-white/90 border-amber-300 text-amber-900 opacity-85'
                      }`}
                    >
                      {isClaimed && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-600 text-white border-2 border-white flex items-center justify-center shadow">
                          <Check size={11} strokeWidth={3.5} />
                        </span>
                      )}
                      {isToday && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black border border-white whitespace-nowrap shadow">
                          Hôm nay
                        </span>
                      )}

                      <span className={`text-[10px] font-black uppercase tracking-wide ${isClaimed ? 'text-emerald-800' : 'text-amber-700'}`}>
                        Ngày {reward.day}
                      </span>
                      <span className={`my-1 ${isGrandPrize ? 'text-3xl' : 'text-2xl'} leading-none`}>
                        {reward.icon}
                      </span>
                      <span className={`text-[10px] font-black leading-tight ${isGrandPrize ? 'text-xs' : ''}`}>
                        {reward.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!canCheckIn}
                onClick={() => {
                  soundService.playClick();
                  const claimed = onClaim();
                  if (claimed) {
                    soundService.playLevelUp();
                    onCelebrate();
                    onShowToast(`Điểm danh Ngày ${claimed.day}: nhận ${claimed.label}!`, 'success');
                  } else {
                    onShowToast('Hôm nay bạn đã điểm danh rồi!', 'info');
                  }
                }}
                className={`w-full py-3 rounded-2xl border-2 font-black text-base flex items-center justify-center gap-2 transition active:translate-y-0.5 ${
                  canCheckIn
                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 text-white border-emerald-900 shadow-[0_4px_0_#064e3b]'
                    : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
                }`}
              >
                {canCheckIn && nextClaimDay ? (
                  <>
                    <Sparkles size={18} /> Nhận quà Ngày {nextClaimDay}
                  </>
                ) : (
                  <>
                    <Check size={18} strokeWidth={3} /> Đã điểm danh hôm nay
                  </>
                )}
              </button>

              <p className="text-[11px] font-bold text-amber-800 text-center mt-2.5">
                Đừng quên sang tab <strong>Vòng Quay May Mắn</strong> để quay miễn phí mỗi ngày nhé!
              </p>
            </>
          ) : (
            <div className="flex flex-col items-center">
              {/* Wheel Container with fixed 12-o'clock pointer */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-1">
                {/* Pointer Arrow */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_3px_3px_rgba(0,0,0,0.35)]">
                  <svg width="34" height="34" viewBox="0 0 34 34">
                    <path
                      d="M17 32 L5 8 Q17 2 29 8 Z"
                      fill="#e11d48"
                      stroke="#fffdf5"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="17" cy="11" r="3" fill="#fef08a" />
                  </svg>
                </div>

                {/* Outer decorative wood-gold ring */}
                <div className="w-full h-full rounded-full p-2.5 bg-gradient-to-b from-amber-400 via-amber-600 to-amber-800 border-4 border-amber-950 shadow-[0_8px_18px_rgba(69,26,3,0.35)] relative">
                  <div
                    className="w-full h-full rounded-full overflow-hidden"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      transition: isSpinning ? 'transform 4s cubic-bezier(0.12, 0.72, 0.14, 1)' : 'none',
                    }}
                  >
                    <svg viewBox="0 0 240 240" className="w-full h-full">
                      {LUCKY_WHEEL_PRIZES.map((prize, i) => {
                        const start = i * SLICE_ANGLE;
                        const end = start + SLICE_ANGLE;
                        const mid = start + SLICE_ANGLE / 2;
                        const iconPos = polarToCartesian(120, 120, 78, mid);
                        const labelPos = polarToCartesian(120, 120, 50, mid);
                        return (
                          <g key={prize.id}>
                            <path
                              d={slicePath(120, 120, 118, start, end)}
                              fill={prize.color}
                              stroke="#fffbeb"
                              strokeWidth="2.5"
                            />
                            <text
                              x={iconPos.x}
                              y={iconPos.y}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="24"
                              transform={`rotate(${mid}, ${iconPos.x}, ${iconPos.y})`}
                            >
                              {prize.icon}
                            </text>
                            <text
                              x={labelPos.x}
                              y={labelPos.y}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="9.5"
                              fontWeight="900"
                              fill={prize.textColor}
                              transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                            >
                              {prize.shortLabel}
                            </text>
                          </g>
                        );
                      })}
                      <circle cx="120" cy="120" r="118" fill="none" stroke="#fffbeb" strokeWidth="3" opacity="0.55" />
                    </svg>
                  </div>

                  {/* Fixed Center Hub */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-b from-amber-100 to-amber-300 border-3 border-amber-900 shadow-[0_3px_6px_rgba(0,0,0,0.3)] flex items-center justify-center text-lg font-black text-amber-950 pointer-events-none">
                    ⭐
                  </div>
                </div>
              </div>

              {/* Reward Celebration Banner */}
              {lastResult && !isSpinning && (
                <div className="w-full mt-3 mb-1 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-100 via-yellow-100 to-emerald-100 border-2 border-emerald-600 text-center shadow-sm animate-fade-in">
                  <div className="text-[11px] font-black uppercase text-emerald-800">Phần thưởng vừa nhận</div>
                  <div className="text-base font-black text-amber-950 flex items-center justify-center gap-1.5 mt-0.5">
                    <span className="text-xl">{lastResult.grantedSeedIcon ?? lastResult.prize.icon}</span>
                    <span>
                      {lastResult.prize.label}
                      {lastResult.grantedSeedName ? ` (${lastResult.grantedSeedName})` : ''}
                    </span>
                  </div>
                </div>
              )}

              {/* Spin Button */}
              <button
                type="button"
                disabled={isSpinning || !canSpinWheel}
                onClick={handleSpin}
                className={`w-full mt-3 py-3 rounded-2xl border-2 font-black text-base flex items-center justify-center gap-2 transition active:translate-y-0.5 ${
                  isSpinning
                    ? 'bg-amber-300 text-amber-950 border-amber-800 cursor-wait'
                    : canSpinWheel
                    ? 'bg-gradient-to-b from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-amber-950 border-amber-950 shadow-[0_4px_0_#7c2d12]'
                    : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
                }`}
              >
                {isSpinning ? (
                  <>
                    <Sparkles size={18} className="animate-spin" /> Đang quay...
                  </>
                ) : canSpinWheel ? (
                  <>
                    <Sparkles size={18} /> Quay Ngay (Miễn phí)
                  </>
                ) : (
                  <>
                    <Check size={18} strokeWidth={3} /> Hết lượt quay hôm nay
                  </>
                )}
              </button>

              <p className="text-[11px] font-bold text-amber-800 text-center mt-2">
                Mỗi ngày được 1 lượt quay miễn phí · Tự động lưu lên Google Sheets!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
