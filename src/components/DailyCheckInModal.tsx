import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Check, Gift, Sparkles, X, Flame } from 'lucide-react';
import { DAILY_CHECKIN_REWARDS, DailyRewardConfig, LUCKY_WHEEL_PRIZES } from '../data/gameConfig';
import { LuckyWheelPrize } from '../types/game';
import { soundService } from '../services/sound';

interface DailyCheckInModalProps {
  checkInStreak: number;
  canCheckIn: boolean;
  canSpinWheel?: boolean;
  clockTampered?: boolean;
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
const SLICE_ANGLE = 360 / SLICE_COUNT;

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

function splitSliceLabel(prize: LuckyWheelPrize): [string, string] {
  switch (prize.id) {
    case 'coins_150':
      return ['150', 'Vàng'];
    case 'gems_5':
      return ['5 Kim', 'cương'];
    case 'poultry_3':
      return ['3', 'Thóc'];
    case 'grass_3':
      return ['3 Cỏ', 'tươi'];
    case 'fish_2':
      return ['2 Cám', 'cá'];
    case 'rare_seed_1':
      return ['1 Hạt', 'hiếm'];
    default: {
      const parts = prize.shortLabel.trim().split(/\s+/);
      if (parts.length <= 1) return [prize.shortLabel, ''];
      if (parts.length === 2) return [parts[0], parts[1]];
      return [`${parts[0]} ${parts[1]}`, parts.slice(2).join(' ')];
    }
  }
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  checkInStreak,
  canCheckIn,
  canSpinWheel = false,
  clockTampered = false,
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
    ? checkInStreak >= 14
      ? 0
      : checkInStreak
    : Math.max(1, checkInStreak);
  const nextClaimDay = canCheckIn ? claimedCount + 1 : null;

  const week1 = DAILY_CHECKIN_REWARDS.filter(r => r.day <= 7);
  const week2 = DAILY_CHECKIN_REWARDS.filter(r => r.day >= 8);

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

    const centerAngle = res.prizeIndex * SLICE_ANGLE + SLICE_ANGLE / 2;
    const jitter = (Math.random() - 0.5) * 18; // ±9° safely inside 60° slice
    const targetMod = (360 - centerAngle + jitter + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaToTarget = (targetMod - currentMod + 360) % 360;
    const nextRotation = rotation + 360 * 5 + deltaToTarget;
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

  const renderRewardGrid = (items: DailyRewardConfig[]) => (
    <div className="grid grid-cols-4 gap-2">
      {items.map(reward => {
        const isClaimed = reward.day <= claimedCount;
        const isToday = nextClaimDay === reward.day;
        const isDay7 = reward.day === 7;
        const isDay14 = reward.day === 14;
        const isGrand = isDay7 || isDay14;

        return (
          <div
            key={reward.day}
            className={`relative rounded-2xl border-2 p-2 flex flex-col items-center justify-center text-center transition ${
              isGrand ? 'col-span-2 py-2.5' : ''
            } ${
              isClaimed
                ? 'bg-emerald-100/90 border-emerald-600 text-emerald-950'
                : isToday
                ? 'bg-gradient-to-b from-amber-200 to-yellow-300 border-amber-700 ring-2 ring-rose-400 shadow-[0_4px_0_#b45309] scale-[1.02]'
                : isDay14
                ? 'bg-gradient-to-br from-purple-100 via-pink-100 to-amber-100 border-purple-500 text-purple-950'
                : isDay7
                ? 'bg-gradient-to-br from-amber-100 to-orange-100 border-amber-500 text-amber-950'
                : 'bg-white/90 border-amber-300 text-amber-900 opacity-90'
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
            {isDay14 && !isClaimed && (
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-purple-600 text-white text-[8px] font-black border border-white whitespace-nowrap shadow">
                Độc Quyền
              </span>
            )}

            <span className={`text-[9.5px] font-black uppercase tracking-wide ${isClaimed ? 'text-emerald-800' : isDay14 ? 'text-purple-800' : 'text-amber-700'}`}>
              Ngày {reward.day}
            </span>
            <span className={`my-0.5 ${isGrand ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'} leading-none`}>
              {reward.icon}
            </span>
            <span className={`font-black leading-tight ${isGrand ? 'text-[10px]' : 'text-[9.5px]'}`}>
              {reward.label}
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-[#fffaf0] rounded-3xl max-w-lg w-full shadow-[0_14px_38px_rgba(0,0,0,0.42)] border-4 border-amber-900 overflow-hidden flex flex-col max-h-[89vh]">
        {/* Header */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-rose-400 to-rose-600 px-5 py-3 border-b-4 border-amber-900 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-9 h-9 rounded-2xl bg-amber-50 border-2 border-rose-950 flex items-center justify-center text-rose-600 shadow-[0_3px_0_#881337]">
              <Gift size={20} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.3)] leading-tight truncate">
                Điểm Danh 14 Ngày &amp; Vòng Quay
              </h3>
              <p className="text-[11px] font-bold text-rose-100 truncate flex items-center gap-1.5">
                <span className="inline-flex items-center gap-0.5 bg-amber-300 text-amber-950 px-1.5 py-0.2 rounded-full font-black">
                  <Flame size={11} className="text-orange-600" /> Chuỗi {checkInStreak} ngày
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Calendar size={11} /> Mốc 14 nhận Kỳ Lân Mini
                </span>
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

        {/* Tabs */}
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
            🎁 Chuỗi 14 Ngày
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

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {activeTab === 'checkin' ? (
            <div className="space-y-3.5">
              {/* Prominent Streak Banner */}
              <div className="bg-gradient-to-r from-orange-100 via-amber-100 to-purple-100 border-2 border-amber-400 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl leading-none">🔥</span>
                  <div>
                    <div className="text-xs font-black text-amber-950">
                      Chuỗi {checkInStreak} ngày liên tiếp
                    </div>
                    <div className="text-[10px] font-bold text-amber-800">
                      {checkInStreak < 7
                        ? `Còn ${7 - checkInStreak} ngày đến Rương Quà Hiếm (Ngày 7)!`
                        : checkInStreak < 14
                        ? `Còn ${14 - checkInStreak} ngày nhận Kỳ Lân Mini Độc Quyền!`
                        : 'Chúc mừng bạn đã hoàn tất chuỗi 14 ngày!'}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-black bg-white/90 text-amber-900 px-2.5 py-1 rounded-full border border-amber-300 tabular-nums">
                  {Math.min(14, claimedCount)}/14
                </span>
              </div>

              <div>
                <div className="text-[10.5px] font-black uppercase text-amber-800 mb-1.5 flex items-center justify-between">
                  <span>Tuần 1 (Ngày 1 – 7)</span>
                  <span className="text-amber-600">👑 Ngày 7: Rương Quà Hiếm</span>
                </div>
                {renderRewardGrid(week1)}
              </div>

              <div>
                <div className="text-[10.5px] font-black uppercase text-purple-800 mb-1.5 flex items-center justify-between">
                  <span>Tuần 2 (Ngày 8 – 14)</span>
                  <span className="text-purple-700">🦄 Ngày 14: Kỳ Lân Mini Độc Quyền</span>
                </div>
                {renderRewardGrid(week2)}
              </div>

              {clockTampered && (
                <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 px-3.5 py-2 text-xs font-bold text-rose-800 text-center">
                  ⏰ Vui lòng đồng bộ lại đúng ngày giờ thiết bị để nhận thưởng.
                </div>
              )}

              <button
                type="button"
                disabled={!canCheckIn || clockTampered}
                onClick={() => {
                  soundService.playClick();
                  if (clockTampered) {
                    onShowToast('Vui lòng đồng bộ lại đúng ngày giờ thiết bị để nhận thưởng.', 'error');
                    return;
                  }
                  const claimed = onClaim();
                  if (claimed) {
                    soundService.playLevelUp();
                    onCelebrate();
                    const petMsg = claimed.exclusivePetId ? ' · Mở khóa thú cưng ĐỘC QUYỀN Kỳ Lân Mini! 🦄' : '';
                    onShowToast(`Điểm danh Ngày ${claimed.day}: nhận ${claimed.label}!${petMsg}`, 'success');
                  } else {
                    onShowToast('Hôm nay bạn đã điểm danh rồi!', 'info');
                  }
                }}
                className={`w-full py-3 rounded-2xl border-2 font-black text-base flex items-center justify-center gap-2 transition active:translate-y-0.5 ${
                  canCheckIn && !clockTampered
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
                    <Check size={18} strokeWidth={3} /> Đã điểm danh hôm nay (🔥 Chuỗi {checkInStreak} ngày)
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-1">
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
                        const [line1, line2] = splitSliceLabel(prize);
                        return (
                          <g key={prize.id}>
                            <path
                              d={slicePath(120, 120, 118, start, end)}
                              fill={prize.color}
                              stroke="#fffbeb"
                              strokeWidth="2.5"
                            />
                            <g transform={`rotate(${mid}, 120, 120)`}>
                              <text
                                x={120}
                                y={34}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize="21"
                              >
                                {prize.icon}
                              </text>
                              <text
                                x={120}
                                y={line2 ? 58 : 63}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize="9.2"
                                fontWeight="900"
                                fill={prize.textColor}
                              >
                                {line1}
                              </text>
                              {line2 && (
                                <text
                                  x={120}
                                  y={69.5}
                                  textAnchor="middle"
                                  dominantBaseline="central"
                                  fontSize="8.4"
                                  fontWeight="900"
                                  fill={prize.textColor}
                                >
                                  {line2}
                                </text>
                              )}
                            </g>
                          </g>
                        );
                      })}
                      <circle cx="120" cy="120" r="118" fill="none" stroke="#fffbeb" strokeWidth="3" opacity="0.55" />
                    </svg>
                  </div>

                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-b from-amber-100 to-amber-300 border-3 border-amber-900 shadow-[0_3px_6px_rgba(0,0,0,0.3)] flex items-center justify-center text-lg font-black text-amber-950 pointer-events-none">
                    ⭐
                  </div>
                </div>
              </div>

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
