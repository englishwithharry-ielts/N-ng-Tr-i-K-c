import React from 'react';
import { getProgressionTierForLevel } from '../data/gameConfig';
import { ProgressionTierConfig } from '../types/game';
import { soundService } from '../services/sound';
import { Lock, Unlock } from 'lucide-react';

export type UnlockFilterMode = 'unlocked' | 'all';

interface ProgressionFilterBarProps {
  mode: UnlockFilterMode;
  onModeChange: (mode: UnlockFilterMode) => void;
  playerLevel: number;
  unlockedCount: number;
  totalCount: number;
  compact?: boolean;
  tone?: 'warm' | 'pond' | 'mill';
}

export const ProgressionFilterBar: React.FC<ProgressionFilterBarProps> = ({
  mode,
  onModeChange,
  playerLevel,
  unlockedCount,
  totalCount,
  compact = false,
  tone = 'warm',
}) => {
  const currentTier = getProgressionTierForLevel(playerLevel);

  const shellClass =
    tone === 'pond'
      ? 'bg-cyan-50/90 border-cyan-300 text-cyan-950'
      : tone === 'mill'
      ? 'bg-orange-100/80 border-orange-300 text-orange-950'
      : 'bg-[#f5ebd4] border-amber-800/25 text-amber-950';

  const activeBtnClass =
    tone === 'pond'
      ? 'bg-[#1a8296] text-white border-[#0e4e5e] shadow-[0_2px_0_#0e4e5e]'
      : tone === 'mill'
      ? 'bg-orange-500 text-white border-orange-900 shadow-[0_2px_0_#7c2d12]'
      : 'bg-emerald-600 text-white border-emerald-950 shadow-[0_2px_0_#064e3b]';

  return (
    <div
      className={`flex items-center justify-between gap-2 flex-wrap border-2 rounded-2xl ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
      } ${shellClass}`}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <span className={`shrink-0 px-2 py-0.5 rounded-lg border text-[10px] font-black ${currentTier.badgeColor}`}>
          {currentTier.icon} {currentTier.shortTitle} · Lv.{playerLevel}
        </span>
        {!compact && (
          <span className="hidden sm:inline text-[11px] font-bold opacity-80 truncate">
            {currentTier.rangeLabel}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onModeChange('unlocked');
          }}
          className={`px-2.5 py-1 rounded-xl font-black text-[10.5px] border transition flex items-center gap-1 whitespace-nowrap ${
            mode === 'unlocked'
              ? activeBtnClass
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <Unlock size={11} /> Đã mở ({unlockedCount})
        </button>
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onModeChange('all');
          }}
          className={`px-2.5 py-1 rounded-xl font-black text-[10.5px] border transition flex items-center gap-1 whitespace-nowrap ${
            mode === 'all'
              ? activeBtnClass
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <Lock size={11} /> Tất cả ({totalCount})
        </button>
      </div>
    </div>
  );
};

interface TierSectionHeaderProps {
  tier: ProgressionTierConfig;
  playerLevel: number;
  count: number;
  compact?: boolean;
}

export const TierSectionHeader: React.FC<TierSectionHeaderProps> = ({
  tier,
  playerLevel,
  count,
  compact = false,
}) => {
  const isLockedTier = playerLevel < tier.minLevel;

  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-xl border ${
        compact ? 'px-2.5 py-1 text-[10.5px]' : 'px-3 py-1.5 text-xs'
      } font-black ${isLockedTier ? 'bg-slate-100 border-slate-300 text-slate-600' : tier.headerBg}`}
    >
      <span className="flex items-center gap-1.5 min-w-0 truncate">
        <span className="shrink-0">{tier.icon}</span>
        <span className="truncate">{tier.title}</span>
        <span className="shrink-0 opacity-75">({tier.rangeLabel})</span>
      </span>
      <span className="shrink-0 flex items-center gap-1 text-[10px]">
        {isLockedTier && (
          <span className="bg-rose-100 text-rose-700 border border-rose-300 px-1.5 py-0.5 rounded-md">
            🔒 Mở ở Lv.{tier.minLevel}
          </span>
        )}
        <span className="bg-white/80 px-1.5 py-0.5 rounded-md border border-black/10 tabular-nums">
          {count} món
        </span>
      </span>
    </div>
  );
};
