import React, { useEffect, useState } from 'react';
import { Trophy, Award, Check, Sparkles, X } from 'lucide-react';
import { Achievement, UserProfile } from '../types/game';
import { LeaderboardEntry, fetchLeaderboardFromGoogleSheets } from '../services/cloudSync';
import { soundService } from '../services/sound';

interface LeaderboardModalProps {
  profile: UserProfile;
  achievements: Achievement[];
  onClaimAchievement: (achId: string) => boolean;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onCelebrate: () => void;
  onClose: () => void;
}

const SAMPLE_LEADERBOARD: LeaderboardEntry[] = [
  { userId: 'sample_1', name: 'Lão Nông Tri Điền', level: 15, xp: 1420, avatar: '👨‍🌾' },
  { userId: 'sample_2', name: 'Bà Xã Nông Trại', level: 12, xp: 980, avatar: '👩‍🌾' },
  { userId: 'sample_3', name: 'Minh Khoa 10A1', level: 10, xp: 640, avatar: '🧑‍🌾' },
  { userId: 'sample_4', name: 'Út Miền Tây', level: 8, xp: 810, avatar: '👧' },
  { userId: 'sample_5', name: 'Bảo Ngọc 10A2', level: 7, xp: 450, avatar: '👩' },
  { userId: 'sample_6', name: 'Gia Huy 10A1', level: 6, xp: 390, avatar: '👦' },
  { userId: 'sample_7', name: 'Cô Ba Sài Gòn', level: 5, xp: 520, avatar: '👩‍🦰' },
  { userId: 'sample_8', name: 'Khánh Vy 10A3', level: 4, xp: 310, avatar: '👧' },
  { userId: 'sample_9', name: 'Đức Anh 10A2', level: 3, xp: 240, avatar: '🧑' },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  profile,
  achievements,
  onClaimAchievement,
  onShowToast,
  onCelebrate,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'rank' | 'achievements'>('rank');
  const [entries, setEntries] = useState<LeaderboardEntry[]>(SAMPLE_LEADERBOARD);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const claimableCount = achievements.filter(a => a.progress >= a.target && !a.claimed).length;

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchLeaderboardFromGoogleSheets().then(remote => {
      if (!active) return;
      if (remote && remote.length > 0) {
        setEntries(remote);
        setIsLive(true);
      } else {
        setEntries(SAMPLE_LEADERBOARD);
        setIsLive(false);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Merge current player cleanly so their latest Level/XP always appears accurately
  const merged = (() => {
    const map = new Map<string, LeaderboardEntry>();
    entries.forEach(item => {
      map.set(item.userId, item);
    });
    map.set(profile.uid, {
      userId: profile.uid,
      name: profile.name,
      level: profile.level,
      xp: profile.xp,
      avatar: profile.avatar,
    });
    return Array.from(map.values()).sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      return b.xp - a.xp;
    });
  })();

  const top10 = merged.slice(0, 10);
  const myRank = merged.findIndex(e => e.userId === profile.uid) + 1;

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-amber-50 rounded-3xl p-5 max-w-lg w-full max-h-[86vh] flex flex-col shadow-[0_10px_0_rgba(69,26,3,0.4)] border-4 border-amber-800 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 border-b-2 border-amber-300 pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-900 flex items-center justify-center text-amber-950 shadow-[0_3px_0_#78350f]">
              <Trophy size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black text-amber-950 leading-tight">
                Bảng Xếp Hạng Nông Dân
              </h3>
              <p className="text-xs font-bold text-amber-800">
                {isLive ? 'Dữ liệu lớp trực tiếp từ Google Sheets' : `Hạng của bạn: #${myRank} · Top 10 nông dân`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="bg-amber-200 hover:bg-amber-300 text-amber-950 w-8 h-8 rounded-full border-2 border-amber-700 flex items-center justify-center transition"
          >
            <X size={16} strokeWidth={3} />
          </button>
        </div>

        {/* Sub-Tabs: Leaderboard vs Achievements */}
        <div className="grid grid-cols-2 gap-2 mb-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setActiveTab('rank');
            }}
            className={`py-2 px-3 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition ${
              activeTab === 'rank'
                ? 'bg-amber-400 border-amber-900 text-amber-950 shadow-[0_3px_0_#78350f]'
                : 'bg-white border-amber-300 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <Trophy size={16} /> Bảng Xếp Hạng
          </button>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setActiveTab('achievements');
            }}
            className={`relative py-2 px-3 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition ${
              activeTab === 'achievements'
                ? 'bg-sky-400 border-sky-900 text-sky-950 shadow-[0_3px_0_#0c4a6e]'
                : 'bg-white border-amber-300 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <Award size={16} /> Thành tựu
            {claimableCount > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black border border-white flex items-center justify-center">
                {claimableCount}
              </span>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
          {activeTab === 'rank' ? (
            <>
              {loading && (
                <div className="text-center py-4 text-xs font-bold text-amber-700 flex items-center justify-center gap-2">
                  <Sparkles size={14} className="animate-spin" /> Đang tải bảng xếp hạng...
                </div>
              )}

              {top10.map((item, idx) => {
                const rank = idx + 1;
                const isMe = item.userId === profile.uid;
                const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

                return (
                  <div
                    key={`${item.userId}_${idx}`}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl border-2 transition ${
                      isMe
                        ? 'bg-emerald-100 border-emerald-700 shadow-[0_3px_0_#065f46]'
                        : rank <= 3
                        ? 'bg-gradient-to-r from-amber-100 to-yellow-50 border-amber-500'
                        : 'bg-white border-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-8 text-center font-black shrink-0 ${rank <= 3 ? 'text-xl' : 'text-xs text-amber-800'}`}>
                        {medal}
                      </span>
                      <span className="w-9 h-9 rounded-xl bg-amber-200/80 border-2 border-amber-700/60 flex items-center justify-center text-xl shrink-0">
                        {item.avatar ?? '🧑‍🌾'}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-amber-950 truncate flex items-center gap-1.5">
                          <span className="truncate">{item.name}</span>
                          {isMe && (
                            <span className="text-[9px] font-black bg-emerald-600 text-white px-1.5 py-0.5 rounded-full shrink-0">
                              BẠN
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-amber-700">
                          XP: {item.xp.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 bg-amber-200 border-2 border-amber-700 rounded-xl px-2.5 py-1 text-xs font-black text-amber-950">
                      Lv.{item.level}
                    </div>
                  </div>
                );
              })}

              {myRank > 10 && (
                <div className="mt-2 pt-2 border-t-2 border-dashed border-amber-300">
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl border-2 bg-emerald-100 border-emerald-700">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 text-center font-black text-xs text-emerald-900">#{myRank}</span>
                      <span className="w-9 h-9 rounded-xl bg-amber-200 border-2 border-amber-700 flex items-center justify-center text-xl">
                        {profile.avatar}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-emerald-950 truncate">
                          {profile.name} <span className="text-[9px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full">BẠN</span>
                        </div>
                        <div className="text-[11px] font-bold text-emerald-800">XP: {profile.xp.toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="bg-amber-200 border-2 border-amber-700 rounded-xl px-2.5 py-1 text-xs font-black text-amber-950">
                      Lv.{profile.level}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            achievements.map(ach => {
              const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));
              const canClaim = ach.progress >= ach.target && !ach.claimed;

              return (
                <div
                  key={ach.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-2xl border-2 ${
                    ach.claimed
                      ? 'bg-emerald-50/80 border-emerald-400 opacity-85'
                      : canClaim
                      ? 'bg-gradient-to-r from-amber-100 to-yellow-100 border-amber-600 shadow-[0_3px_0_#b45309]'
                      : 'bg-white border-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-11 h-11 rounded-2xl bg-amber-100 border-2 border-amber-500 flex items-center justify-center text-2xl shrink-0">
                      {ach.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-black text-amber-950 truncate">{ach.title}</div>
                      <div className="text-[11px] font-bold text-amber-700 truncate">{ach.description}</div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="flex-1 h-2 bg-amber-200 rounded-full overflow-hidden border border-amber-400">
                          <div
                            className={`h-full transition-all duration-300 ${ach.claimed || canClaim ? 'bg-emerald-500' : 'bg-sky-500'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-black text-amber-900 tabular-nums">
                          {Math.min(ach.progress, ach.target)}/{ach.target}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {ach.claimed ? (
                      <span className="px-2.5 py-1.5 rounded-xl bg-emerald-200 text-emerald-900 text-xs font-black flex items-center gap-1 border border-emerald-500">
                        <Check size={13} strokeWidth={3} /> Đã nhận
                      </span>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          const ok = onClaimAchievement(ach.id);
                          if (ok) {
                            soundService.playLevelUp();
                            onCelebrate();
                            onShowToast(`Nhận thành tựu "${ach.title}": +${ach.rewardGems} 💎!`, 'success');
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-500 hover:to-sky-700 text-white text-xs font-black border-2 border-sky-900 shadow-[0_3px_0_#075985] active:translate-y-0.5 flex items-center gap-1 transition"
                      >
                        +{ach.rewardGems} 💎
                      </button>
                    ) : (
                      <span className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-black border border-slate-300">
                        +{ach.rewardGems} 💎
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
