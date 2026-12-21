import React, { useState } from 'react';
import { FISH_CONFIG, PROCESSING_RECIPES, RARITY_BADGES, COLLECTION_MILESTONES } from '../data/gameConfig';
import { PET_SPECIES_CONFIG, PET_RARITY_META } from '../data/petsConfig';
import { FishingStats } from '../types/game';
import { soundService } from '../services/sound';
import { BookOpen, Lock, Check, Gift, Sparkles, Crown } from 'lucide-react';

interface CollectionBookModalProps {
  collectedItems: Record<string, number>;
  claimedMilestones: number[];
  fishingStats?: FishingStats;
  playerLevel: number;
  onClaimMilestone: (percent: 25 | 50 | 75 | 100) => { ok: boolean; gems: number; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onCelebrate?: () => void;
  onClose: () => void;
}

type BookTab = 'fish' | 'pet' | 'dish3star';

interface CollectionEntry {
  key: string;
  name: string;
  icon: string;
  requiredLevel: number;
  badgeLabel?: string;
  badgeClass?: string;
  exclusive?: boolean;
  meta: string;
  unlockHint: string;
  unlocked: boolean;
  count: number;
  recordKg?: number;
}

export const CollectionBookModal: React.FC<CollectionBookModalProps> = ({
  collectedItems,
  claimedMilestones,
  fishingStats,
  playerLevel,
  onClaimMilestone,
  onShowToast,
  onCelebrate,
  onClose,
}) => {
  const [tab, setTab] = useState<BookTab>('fish');
  const map = collectedItems ?? {};
  const weightRecords = fishingStats?.fishWeightRecords ?? {};

  const fishEntries: CollectionEntry[] = FISH_CONFIG.map(f => {
    const badge = f.rarity ? RARITY_BADGES[f.rarity] : undefined;
    return {
      key: `fish:${f.id}`,
      name: f.name,
      icon: f.icon,
      requiredLevel: f.requiredLevel,
      badgeLabel: f.exclusiveBadge ? '🏆 Thành Tựu' : badge?.label,
      badgeClass: f.exclusiveBadge
        ? 'bg-gradient-to-r from-amber-200 to-purple-200 text-purple-950 border-purple-400'
        : badge?.className,
      exclusive: Boolean(f.exclusiveBadge),
      meta: f.gemReward ? `Bán ${f.sellPrice} 🪙 · +${f.gemReward} 💎` : `Bán ${f.sellPrice} 🪙`,
      unlockHint: f.exclusiveHint ?? `Thả hoặc câu ở Ao Cá (Lv.${f.requiredLevel})`,
      unlocked: map[`fish:${f.id}`] !== undefined,
      count: map[`fish:${f.id}`] ?? 0,
      recordKg: weightRecords[f.id],
    };
  });

  const petEntries: CollectionEntry[] = PET_SPECIES_CONFIG.map(p => {
    const rm = PET_RARITY_META[p.rarity];
    return {
      key: `pet:${p.id}`,
      name: p.name,
      icon: p.icon,
      requiredLevel: p.requiredLevel,
      badgeLabel: p.exclusiveBadge ? '🏆 Độc Quyền' : rm.label,
      badgeClass: p.exclusiveBadge
        ? 'bg-gradient-to-r from-amber-200 to-purple-200 text-purple-950 border-purple-400'
        : rm.badgeClass,
      exclusive: Boolean(p.exclusiveBadge),
      meta: p.skill.label,
      unlockHint: p.exclusiveHint ?? `Đón tại Nhà Thú Cưng (Lv.${p.requiredLevel})`,
      unlocked: map[`pet:${p.id}`] !== undefined,
      count: map[`pet:${p.id}`] ?? 0,
    };
  });

  const dishEntries: CollectionEntry[] = PROCESSING_RECIPES.map(r => ({
    key: `dish3star:${r.id}`,
    name: r.name,
    icon: r.icon,
    requiredLevel: r.requiredLevel,
    badgeLabel: '👑 3⭐ Thượng Hạng',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-400',
    meta: `Bán ${Math.round(r.sellPrice * 1.2)} 🪙 (+20%)`,
    unlockHint: `Chế biến đạt 3⭐ ở Nhà Máy (Lv.${r.requiredLevel})`,
    unlocked: map[`dish3star:${r.id}`] !== undefined,
    count: map[`dish3star:${r.id}`] ?? 0,
  }));

  const allEntries = [...fishEntries, ...petEntries, ...dishEntries];
  const collectedCount = allEntries.filter(e => e.unlocked).length;
  const totalCount = allEntries.length;
  const percent = totalCount > 0 ? Math.round((collectedCount / totalCount) * 100) : 0;

  const activeList =
    tab === 'fish' ? fishEntries : tab === 'pet' ? petEntries : dishEntries;

  const tabs: Array<{ id: BookTab; label: string; done: number; total: number }> = [
    { id: 'fish', label: '🐟 Cá & Hải sản', done: fishEntries.filter(e => e.unlocked).length, total: fishEntries.length },
    { id: 'pet', label: '🐾 Thú cưng', done: petEntries.filter(e => e.unlocked).length, total: petEntries.length },
    { id: 'dish3star', label: '👑 Thượng Hạng (3⭐)', done: dishEntries.filter(e => e.unlocked).length, total: dishEntries.length },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-2.5 sm:p-4">
      <div className="bg-[#fffaf0] rounded-3xl max-w-2xl w-full shadow-[0_16px_42px_rgba(0,0,0,0.45)] border-4 border-amber-900 flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-amber-600 to-amber-800 px-4 sm:px-5 py-3 border-b-4 border-amber-950 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-amber-100 border-2 border-amber-950 rounded-2xl flex items-center justify-center shadow-[0_3px_0_#451a03]">
              <BookOpen className="text-amber-800" size={22} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.35)] leading-tight truncate">
                Sổ Tay Ký Ức
              </h2>
              <p className="text-[11px] font-bold text-amber-100 truncate">
                Đã sưu tập: <span className="text-yellow-300 font-black">{collectedCount} / {totalCount}</span> ({percent}%)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-9 h-9 bg-rose-500 hover:bg-rose-600 text-white font-black text-base rounded-full border-2 border-rose-950 shadow-[0_3px_0_#881337] active:translate-y-0.5 transition flex items-center justify-center"
            aria-label="Đóng sổ tay"
          >
            ✕
          </button>
        </div>

        {/* Progress Bar & Diamond Milestones */}
        <div className="shrink-0 px-4 pt-3 pb-2.5 bg-[#f7ebd2] border-b-2 border-amber-900/20">
          <div className="h-3.5 bg-amber-950/20 rounded-full overflow-hidden border-2 border-amber-800/40 shadow-inner">
            <div
              className="progress-striped h-full bg-gradient-to-r from-emerald-500 via-lime-400 to-amber-400 transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:gap-2">
            {COLLECTION_MILESTONES.map(m => {
              const reached = percent >= m.percent;
              const claimed = claimedMilestones.includes(m.percent);
              const claimable = reached && !claimed;

              return (
                <button
                  key={m.percent}
                  type="button"
                  disabled={!claimable}
                  onClick={() => {
                    const res = onClaimMilestone(m.percent);
                    if (res.ok) {
                      soundService.playCoin();
                      soundService.playLevelUp();
                      onCelebrate?.();
                      onShowToast(`Nhận mốc ${m.percent}%: +${res.gems} Kim cương! 💎`, 'success');
                    }
                  }}
                  className={`rounded-xl px-1.5 py-1.5 border-2 text-center transition active:translate-y-0.5 flex flex-col items-center justify-center ${
                    claimed
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : claimable
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-amber-950 text-amber-950 shadow-[0_3px_0_#78350f] animate-pulse cursor-pointer'
                      : 'bg-white/70 border-amber-800/25 text-amber-900/60 cursor-default'
                  }`}
                >
                  <span className="text-[10px] font-black leading-none flex items-center gap-0.5">
                    {claimed ? <Check size={10} strokeWidth={3} /> : claimable ? <Gift size={10} /> : null}
                    {m.percent}%
                  </span>
                  <span className="text-[10px] font-black mt-0.5 whitespace-nowrap">
                    +{m.rewardGems} 💎
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Main Tabs */}
        <div className="shrink-0 px-3 sm:px-4 pt-2.5 pb-3 bg-[#efe1c2] border-b-2 border-amber-900/20 flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => {
                soundService.playClick();
                setTab(t.id);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-2xl font-black text-[11px] sm:text-xs whitespace-nowrap border-2 transition active:translate-y-0.5 ${
                tab === t.id
                  ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 text-white border-emerald-950 shadow-[0_3px_0_#064e3b]'
                  : 'bg-[#fffdf5] text-amber-900 border-amber-800/35 hover:border-amber-800'
              }`}
            >
              {t.label} <span className="opacity-85">({t.done}/{t.total})</span>
            </button>
          ))}
        </div>

        {/* Silhouette / Unlocked Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 content-start">
          {activeList.map(entry => {
            const meetsLevel = playerLevel >= entry.requiredLevel;
            return (
              <div
                key={entry.key}
                className={`rounded-2xl p-3 border-2 flex flex-col items-center text-center transition shadow-[0_3px_0_rgba(120,53,15,0.12)] ${
                  entry.unlocked
                    ? entry.exclusive
                      ? 'bg-gradient-to-b from-amber-50 to-purple-50 border-purple-400'
                      : 'bg-white border-amber-700/40'
                    : entry.exclusive
                    ? 'bg-gradient-to-b from-slate-200 to-purple-100/80 border-purple-400/70'
                    : 'bg-slate-200/80 border-slate-400/70'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1 mb-1">
                  {entry.badgeLabel ? (
                    <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded border truncate ${entry.badgeClass ?? ''}`}>
                      {entry.badgeLabel}
                    </span>
                  ) : (
                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                      Lv.{entry.requiredLevel}
                    </span>
                  )}
                  {entry.unlocked ? (
                    <span className="text-[10px] font-black text-emerald-700 flex items-center gap-0.5 shrink-0">
                      {tab === 'dish3star' ? <Crown size={11} className="text-amber-500" /> : <Sparkles size={11} />}
                    </span>
                  ) : (
                    <Lock size={12} className="text-slate-500 shrink-0" />
                  )}
                </div>

                {/* Bright Icon vs Dark Silhouette */}
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-4xl border-2 my-1 ${
                    entry.unlocked
                      ? 'bg-amber-50 border-amber-300 shadow-inner'
                      : 'bg-slate-300/90 border-slate-400'
                  }`}
                >
                  <span
                    className={entry.unlocked ? '' : 'select-none'}
                    style={entry.unlocked ? undefined : { filter: 'brightness(0) opacity(0.35)' }}
                    aria-hidden={!entry.unlocked}
                  >
                    {entry.icon}
                  </span>
                </div>

                <h4 className={`font-black text-xs mt-1 leading-snug ${entry.unlocked ? 'text-amber-950' : 'text-slate-600'}`}>
                  {entry.unlocked ? entry.name : '???'}
                </h4>

                {entry.unlocked ? (
                  <>
                    <p className="text-[10px] font-bold text-slate-600 mt-0.5 line-clamp-2">{entry.meta}</p>
                    <span className="mt-1.5 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      {tab === 'pet'
                        ? 'Đã sở hữu'
                        : tab === 'dish3star'
                        ? `Đạt 3⭐: ${entry.count} lần`
                        : `Thu hoạch: ${entry.count} lần`}
                    </span>
                    {tab === 'fish' && typeof entry.recordKg === 'number' && entry.recordKg > 0 && (
                      <span className="mt-1 text-[9.5px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        🏆 Kỷ lục: {entry.recordKg.toFixed(1)} kg
                      </span>
                    )}
                  </>
                ) : (
                  <p
                    className={`mt-1.5 text-[9.5px] font-black px-2 py-1 rounded-xl border leading-tight ${
                      entry.exclusive
                        ? 'bg-purple-100 text-purple-900 border-purple-300'
                        : meetsLevel
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-rose-100 text-rose-700 border-rose-300'
                    }`}
                  >
                    {entry.unlockHint}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
