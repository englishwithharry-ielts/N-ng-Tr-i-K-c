import React, { useState } from 'react';
import {
  Mission,
  DailyQuestsState,
  Achievement,
  Friend,
  MailItemPayload,
} from '../types/game';
import {
  DAILY_CHEST_REWARD,
  DAILY_QUEST_CATEGORY_META,
  DAILY_QUEST_DIFFICULTY_META,
  MAX_DAILY_COINS_CAP,
  MAX_DAILY_GEMS_CAP,
  getNextMidnightTimestamp,
} from '../services/dailyQuestGenerator';
import { useSharedClock } from '../services/uiClock';
import { soundService } from '../services/sound';
import { InviteFriendPicker } from './InviteFriendPicker';
import { Target, Trophy, Gift, Mail, Crown, Sparkles, Clock } from 'lucide-react';

interface MissionsModalProps {
  missions?: Mission[];
  dailyQuests: DailyQuestsState;
  achievements: Achievement[];
  onClaimMission?: (id: string) => boolean;
  onClaimDailyQuest: (id: string) => {
    ok: boolean;
    coins: number;
    xp: number;
    gems: number;
    allCompleted?: boolean;
    reason?: string;
  };
  clockTampered?: boolean;
  onClaimDailyChest: () => {
    ok: boolean;
    coins: number;
    xp: number;
    gems: number;
    reason?: string;
  };
  onClaimAchievement: (id: string) => boolean;
  onCelebrate?: () => void;
  friends?: Friend[];
  onSendQuestInvite?: (
    toId: string,
    toName: string,
    title: string,
    content: string,
    payload: MailItemPayload
  ) => { ok: boolean; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  dailyQuests,
  achievements,
  onClaimDailyQuest,
  onClaimDailyChest,
  clockTampered = false,
  onClaimAchievement,
  onCelebrate,
  friends = [],
  onSendQuestInvite,
  onShowToast,
  onClose,
}) => {
  const [tab, setTab] = useState<'missions' | 'exclusive' | 'achievements'>('missions');
  const [showInvite, setShowInvite] = useState(false);

  const nowMs = useSharedClock(tab === 'missions');
  const msToMidnight = Math.max(0, getNextMidnightTimestamp(nowMs) - nowMs);

  const quests = dailyQuests?.quests ?? [];
  const completedCount = quests.filter(q => q.progress >= q.target).length;
  const totalQuests = quests.length || 4;
  const allCompleted = totalQuests > 0 && completedCount >= totalQuests;
  const chestReady = allCompleted && !dailyQuests.bonusClaimed;

  const claimableDailyCount =
    quests.filter(q => q.progress >= q.target && !q.claimed).length + (chestReady ? 1 : 0);

  const exclusiveAchievements = achievements.filter(a => a.category === 'exclusive');
  const generalAchievements = achievements.filter(a => a.category !== 'exclusive');
  const claimableExclusive = exclusiveAchievements.filter(a => a.progress >= a.target && !a.claimed).length;

  const renderAchCard = (ach: Achievement, isExclusive: boolean) => {
    const isReady = ach.progress >= ach.target && !ach.claimed;
    const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));
    return (
      <div
        key={ach.id}
        className={`border-2 rounded-2xl p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 shadow-sm ${
          ach.claimed
            ? 'bg-gray-50 border-gray-200 opacity-75'
            : isExclusive
            ? 'bg-gradient-to-r from-amber-50 via-yellow-50 to-purple-50 border-purple-400'
            : 'bg-amber-50/50 border-amber-200'
        }`}
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <span
            className={`text-3xl sm:text-4xl p-2 rounded-2xl shadow-sm border shrink-0 ${
              isExclusive
                ? 'bg-gradient-to-br from-amber-100 to-purple-100 border-purple-300'
                : 'bg-white border-amber-200'
            }`}
          >
            {ach.icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className={`font-black text-sm ${isExclusive ? 'text-purple-950' : 'text-amber-900'}`}>
                {ach.title}
              </h4>
              {isExclusive && (
                <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-purple-600 text-white uppercase tracking-wide">
                  {ach.exclusiveLabel ?? 'Độc Quyền'}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-700 mt-0.5">{ach.description}</p>
            {ach.rewardSummary && (
              <div className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-black text-purple-900 bg-purple-100/90 border border-purple-300 rounded-lg px-2 py-0.5">
                <Sparkles size={11} className="text-amber-600 shrink-0" />
                <span>{ach.rewardSummary}</span>
              </div>
            )}
            <div className="mt-2 flex items-center gap-2">
              <div className="w-28 sm:w-36 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    isExclusive ? 'bg-gradient-to-r from-amber-400 to-purple-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-[10px] font-black text-gray-600 tabular-nums">
                {ach.progress} / {ach.target}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="text-xs font-black text-cyan-700">+{ach.rewardGems} 💎</span>
          {ach.claimed ? (
            <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300">
              ✓ Đã nhận
            </span>
          ) : isReady ? (
            <button
              onClick={() => {
                const success = onClaimAchievement(ach.id);
                if (success) {
                  soundService.playLevelUp();
                  onCelebrate?.();
                  onShowToast(
                    ach.rewardSummary
                      ? `Chúc mừng! Đã nhận ${ach.rewardSummary}`
                      : 'Nhận thưởng thành tựu thành công!',
                    'success'
                  );
                }
              }}
              className="bg-gradient-to-b from-amber-400 to-purple-600 hover:brightness-105 text-white font-black text-xs px-3.5 py-2 rounded-xl shadow animate-bounce flex items-center gap-1"
            >
              <Trophy size={14} /> Nhận quà
            </button>
          ) : (
            <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2.5 py-1.5 rounded-xl">
              Chưa đạt
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-3xl p-4 sm:p-6 max-w-2xl w-full shadow-2xl border-4 border-emerald-600 animate-fade-in flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Target className="text-emerald-700 shrink-0" size={26} />
            <h2 className="text-lg sm:text-xl font-black text-emerald-900 truncate">
              Nhiệm Vụ &amp; Thành Tựu
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onSendQuestInvite && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowInvite(true);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-600 text-amber-950 text-[11px] font-black flex items-center gap-1"
              >
                <Mail size={13} /> Mời bạn
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-black text-lg p-1">
              ✕
            </button>
          </div>
        </div>

        {/* 3 Sub-tabs */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 my-3">
          <button
            onClick={() => setTab('missions')}
            className={`relative py-2 px-1.5 rounded-xl font-black text-xs transition ${
              tab === 'missions' ? 'bg-emerald-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📋 Hằng ngày
            {claimableDailyCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center border border-white">
                {claimableDailyCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('exclusive')}
            className={`relative py-2 px-1.5 rounded-xl font-black text-xs transition flex items-center justify-center gap-1 ${
              tab === 'exclusive'
                ? 'bg-gradient-to-r from-amber-500 to-purple-600 text-white shadow'
                : 'bg-purple-50 text-purple-900 border border-purple-200 hover:bg-purple-100'
            }`}
          >
            <Crown size={13} /> Độc Quyền
            {claimableExclusive > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center border border-white">
                {claimableExclusive}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('achievements')}
            className={`py-2 px-1.5 rounded-xl font-black text-xs transition ${
              tab === 'achievements' ? 'bg-amber-500 text-amber-950 shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🏆 Thành tựu
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
          {tab === 'missions' ? (
            <>
              {clockTampered && (
                <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 px-3.5 py-2 text-xs font-bold text-rose-800 text-center">
                  ⏰ Vui lòng đồng bộ lại đúng ngày giờ thiết bị để nhận thưởng.
                </div>
              )}
              {/* Countdown + Cap Banner */}
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs font-black text-emerald-900">
                  <Clock size={14} className="text-emerald-700 shrink-0" />
                  <span>Làm mới 00:00:</span>
                  <span className="font-mono bg-emerald-700 text-white px-2 py-0.5 rounded-lg text-[11px] tabular-nums">
                    {formatCountdown(msToMidnight)}
                  </span>
                </div>
                <span className="text-[10.5px] font-bold text-emerald-800">
                  Trần thưởng/ngày: ≤ {MAX_DAILY_COINS_CAP.toLocaleString('vi-VN')}🪙 · {MAX_DAILY_GEMS_CAP}💎
                </span>
              </div>

              {/* Daily Completion Bonus Chest (4/4) */}
              <div
                className={`rounded-2xl p-3.5 border-2 flex items-center justify-between gap-3 shadow-sm ${
                  dailyQuests.bonusClaimed
                    ? 'bg-gray-50 border-gray-200 opacity-75'
                    : chestReady
                    ? 'bg-gradient-to-r from-amber-100 via-yellow-100 to-orange-100 border-amber-500 shadow-amber-200/70'
                    : 'bg-gradient-to-r from-amber-50/70 to-yellow-50/60 border-amber-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border-2 shrink-0 ${
                      chestReady
                        ? 'bg-amber-200 border-amber-500 animate-bounce'
                        : 'bg-white border-amber-200'
                    }`}
                  >
                    {dailyQuests.bonusClaimed ? '📭' : '🎁'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-black text-amber-950 text-sm">
                      Rương Hoàn Thành Cả Ngày ({completedCount}/{totalQuests})
                    </h4>
                    <div className="text-[11px] font-black text-amber-800 flex items-center gap-2 flex-wrap mt-0.5">
                      <span>+{DAILY_CHEST_REWARD.coins} 🪙</span>
                      <span>+{DAILY_CHEST_REWARD.xp} XP</span>
                      <span className="text-sky-700">+{DAILY_CHEST_REWARD.gems} 💎</span>
                    </div>
                    <div className="mt-1.5 w-full max-w-[200px] bg-amber-200/70 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, (completedCount / totalQuests) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="shrink-0">
                  {dailyQuests.bonusClaimed ? (
                    <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300 whitespace-nowrap">
                      ✓ Đã mở
                    </span>
                  ) : chestReady ? (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onClaimDailyChest();
                        if (res.ok) {
                          soundService.playLevelUp();
                          onCelebrate?.();
                          onShowToast(
                            `Mở Rương thành công! +${res.coins}🪙, +${res.xp} XP, +${res.gems}💎`,
                            'success'
                          );
                        } else {
                          onShowToast(res.reason ?? 'Chưa thể mở rương!', 'error');
                        }
                      }}
                      className="bg-gradient-to-b from-amber-400 to-orange-500 hover:brightness-105 text-white font-black text-xs px-3.5 py-2 rounded-xl shadow animate-pulse flex items-center gap-1 whitespace-nowrap"
                    >
                      <Gift size={14} /> Mở Rương
                    </button>
                  ) : (
                    <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-1.5 rounded-xl border border-amber-200 whitespace-nowrap">
                      Còn {totalQuests - completedCount} việc
                    </span>
                  )}
                </div>
              </div>

              {/* 4 Procedural Daily Quests */}
              {quests.map(quest => {
                const isReady = quest.progress >= quest.target && !quest.claimed;
                const diffMeta = DAILY_QUEST_DIFFICULTY_META[quest.difficulty];
                const catMeta = DAILY_QUEST_CATEGORY_META[quest.category];
                const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));

                return (
                  <div
                    key={quest.id}
                    className={`border-2 rounded-2xl p-3 sm:p-3.5 flex items-start sm:items-center justify-between gap-2.5 shadow-sm transition ${
                      quest.claimed
                        ? 'bg-gray-50 border-gray-200 opacity-70'
                        : isReady
                        ? 'bg-gradient-to-r from-emerald-50 to-amber-50 border-emerald-500 shadow-emerald-200/70'
                        : diffMeta.cardClass
                    }`}
                  >
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center text-2xl shrink-0">
                        {quest.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md ${diffMeta.badgeClass}`}>
                            {diffMeta.label}
                          </span>
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${catMeta.badgeClass}`}>
                            {catMeta.icon} {catMeta.label}
                          </span>
                        </div>
                        <h4 className="font-black text-emerald-950 text-xs sm:text-sm leading-snug">
                          {quest.title}
                        </h4>
                        <p className="text-[11px] text-gray-600 leading-snug mt-0.5">
                          {quest.description}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="w-28 sm:w-36 bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isReady ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10.5px] font-black text-gray-700 tabular-nums">
                            {quest.progress}/{quest.target}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <div className="text-[10.5px] font-black text-amber-800 flex flex-col items-end leading-tight tabular-nums">
                        <span>+{quest.rewardCoins} 🪙</span>
                        <span className="text-emerald-700">+{quest.rewardXp} XP</span>
                        {quest.rewardGems > 0 && (
                          <span className="text-sky-700">+{quest.rewardGems} 💎</span>
                        )}
                      </div>
                      {quest.claimed ? (
                        <span className="text-[10.5px] font-black text-gray-400 bg-gray-200 px-2.5 py-1.5 rounded-xl whitespace-nowrap">
                          ✓ Đã nhận
                        </span>
                      ) : isReady ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onClaimDailyQuest(quest.id);
                            if (res.ok) {
                              soundService.playLevelUp();
                              if (res.allCompleted) onCelebrate?.();
                              onShowToast(
                                res.gems > 0
                                  ? `Nhận +${res.coins}🪙, +${res.xp} XP, +${res.gems}💎!`
                                  : `Nhận +${res.coins}🪙, +${res.xp} XP!`,
                                'success'
                              );
                            } else if (res.reason) {
                              onShowToast(res.reason, 'error');
                            }
                          }}
                          className="bg-amber-500 hover:bg-amber-600 text-white font-black text-[11px] px-3 py-1.5 rounded-xl shadow animate-bounce flex items-center gap-1 whitespace-nowrap"
                        >
                          <Gift size={13} /> Nhận thưởng
                        </button>
                      ) : (
                        <span className="text-[10.5px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1.5 rounded-xl whitespace-nowrap">
                          Đang làm
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          ) : tab === 'exclusive' ? (
            <>
              <div className="rounded-2xl bg-gradient-to-r from-amber-100 via-pink-50 to-purple-100 border border-purple-300 px-3.5 py-2.5 text-xs font-bold text-purple-950">
                ✨ <strong>Vật phẩm &amp; thú cưng Độc Quyền</strong> không thể mua bằng Vàng trong cửa hàng — chỉ mở khóa qua các mốc Thành Tựu Dài Hạn và Chuỗi Điểm Danh 14 ngày! Tiến độ tự động lưu lên Google Sheets.
              </div>
              {exclusiveAchievements.map(ach => renderAchCard(ach, true))}
            </>
          ) : (
            generalAchievements.map(ach => renderAchCard(ach, false))
          )}
        </div>
      </div>
      {showInvite && onSendQuestInvite && (
        <InviteFriendPicker
          title="Mời bạn tham gia: Nhiệm Vụ Đội"
          defaultMessage="Cùng mình làm nhiệm vụ nông trại hôm nay để rinh quà Vàng & XP nha!"
          payload={{
            kind: 'mission_coop',
            rewardHint: '+30 Vàng & +25 XP hợp tác',
            targetTab: 'missions',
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
