import React from 'react';
import { HeartPulse, Zap } from 'lucide-react';
import { RestaurantStaffMember, RestaurantStaffRole } from './restaurantTypes';
import { getStaffMoodEmoji } from './restaurantEngine';

export interface RestaurantStaffDockProps {
  staff: RestaurantStaffMember[];
  onChangeRole: (staffId: string, role: RestaurantStaffRole) => void;
  onFeedStaff: (staffId: string) => void;
  onFeedAll: () => void;
}

const ROLE_BUTTONS: Array<{ id: RestaurantStaffRole; label: string; icon: string }> = [
  { id: 'chef', label: 'Bếp', icon: '👨‍🍳' },
  { id: 'waiter', label: 'P.vụ', icon: '🍽️' },
  { id: 'cleaner', label: 'Dọn', icon: '🧹' },
];

function getMoodTextColor(energy: number): string {
  if (energy <= 0) return 'text-rose-700';
  if (energy < 25) return 'text-orange-700';
  if (energy < 60) return 'text-amber-700';
  return 'text-emerald-700';
}

function getEnergyBarColor(energy: number): string {
  if (energy <= 0) return 'bg-rose-500';
  if (energy < 25) return 'bg-orange-400';
  if (energy < 60) return 'bg-amber-400';
  return 'bg-emerald-500';
}

/**
 * Slim Restaurant City Bottom Dock flush to the bottom edge (~78-88px tall).
 */
export const RestaurantStaffDock: React.FC<RestaurantStaffDockProps> = ({
  staff,
  onChangeRole,
  onFeedStaff,
  onFeedAll,
}) => {
  const anyTired = staff.some((s) => s.energy < 100);

  return (
    <div className="shrink-0 w-full bg-[#fcefd8]/96 backdrop-blur-sm border-t-[2.5px] border-[#6c4732] px-2 py-1.5 shadow-[0_-2px_10px_rgba(108,71,50,0.16)]">
      <div className="flex items-stretch gap-1.5 overflow-x-auto restaurant-scroll">
        {staff.map((s) => {
          const pct = Math.max(0, Math.min(100, Math.round(s.energy)));
          const mood = getStaffMoodEmoji(s.energy);
          return (
            <div
              key={s.id}
              className={`min-w-[218px] flex-1 px-2 py-1 rounded-xl border-[1.5px] flex flex-col justify-center gap-1 transition ${
                s.isSleeping
                  ? 'bg-rose-50 border-rose-500'
                  : 'bg-[#fffaf0] border-[#6c4732]/35'
              }`}
            >
              {/* Row 1: Mood + Name + Energy% + Feed */}
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={`text-sm leading-none shrink-0 ${getMoodTextColor(s.energy)}`} title={s.isSleeping ? 'Đang ngủ gật (0%)' : `${pct}%`}>
                  {mood}
                </span>
                <span className="text-[11px] font-black text-[#6c4732] truncate min-w-0">
                  {s.name}
                </span>
                <div className="flex-1 min-w-[34px] h-1.5 rounded-full bg-[#e6d5b8] overflow-hidden border border-[#6c4732]/20">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getEnergyBarColor(s.energy)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className={`text-[10px] font-black tabular-nums w-7 text-right shrink-0 ${getMoodTextColor(s.energy)}`}>
                  {pct}%
                </span>
                <button
                  type="button"
                  onClick={() => onFeedStaff(s.id)}
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border text-[10px] font-black cursor-pointer shrink-0 whitespace-nowrap transition ${
                    s.isSleeping
                      ? 'bg-rose-500 hover:bg-rose-600 text-white border-[#6c4732] animate-pulse'
                      : 'bg-[#fdf4e3] hover:bg-amber-100 text-[#6c4732] border-[#6c4732]/60'
                  }`}
                >
                  <Zap className={`w-2.5 h-2.5 ${s.isSleeping ? 'text-amber-200' : 'text-amber-500'}`} />
                  <span>{s.isSleeping ? 'Hồi' : 'Cho ăn'}</span>
                </button>
              </div>

              {/* Row 2: Compact 1-line role switcher */}
              <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-lg bg-[#efe1c6]">
                {ROLE_BUTTONS.map((r) => {
                  const selected = s.role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onChangeRole(s.id, r.id)}
                      className={`py-0.5 px-1 rounded-md text-[10px] leading-tight font-black cursor-pointer transition whitespace-nowrap ${
                        selected
                          ? 'bg-[#fffaf0] text-[#6c4732] shadow-sm border border-[#6c4732]/35'
                          : 'text-[#8c6248] hover:text-[#6c4732]'
                      }`}
                    >
                      {r.icon} {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Slim Heal Whole Team Button */}
        <button
          type="button"
          onClick={onFeedAll}
          disabled={!anyTired}
          className={`min-w-[78px] shrink-0 px-2 py-1 rounded-xl border-[1.5px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black leading-tight transition ${
            anyTired
              ? 'bg-emerald-100 hover:bg-emerald-200 border-[#6c4732] text-emerald-900 cursor-pointer'
              : 'bg-[#efe8da] border-[#c4a890] text-[#9b7a64] cursor-default'
          }`}
        >
          <HeartPulse className="w-4 h-4" />
          <span className="text-center whitespace-nowrap">Hồi cả đội</span>
        </button>
      </div>
    </div>
  );
};
