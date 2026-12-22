import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Trophy, Award, Check, Sparkles, RefreshCw, X } from 'lucide-react';
import { Achievement, Friend, UserProfile } from '../types/game';
import {
  LeaderboardEntry,
  fetchLeaderboardFromGoogleSheets,
  lookupPlayerById,
} from '../services/cloudSync';
import { soundService } from '../services/sound';

const LEGACY_BOT_IDS = new Set([
  'f_1',
  'f_2',
  'f_3',
  'f_4',
  '10c8_minhanh',
  '10c8_giabao',
  '10c8_khanhlinh',
  '10c8_ducanh',
  '10c8_ngocha',
  'sample_minh_anh',
  'sample_gia_huy',
]);

function normalizeKey(raw?: string | null): string {
  return String(raw ?? '').trim().toLowerCase();
}

function isLegacyBotId(raw?: string | null): boolean {
  const id = normalizeKey(raw);
  if (!id) return false;
  return LEGACY_BOT_IDS.has(id) || id.startsWith('sample_');
}

interface LeaderboardModalProps {
  profile: UserProfile;
  achievements: Achievement[];
  friends?: Friend[];
  onBeforeFetch?: () => Promise<void> | void;
  onClaimAchievement: (achId: string) => boolean;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onCelebrate: () => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  profile,
  achievements,
  friends = [],
  onBeforeFetch,
  onClaimAchievement,
  onShowToast,
  onCelebrate,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'rank' | 'achievements'>('rank');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const requestSeqRef = useRef<number>(0);
  const friendsRef = useRef<Friend[]>(friends);
  const onBeforeFetchRef = useRef(onBeforeFetch);
  const myUidKey = normalizeKey(profile.uid);

  friendsRef.current = friends;
  onBeforeFetchRef.current = onBeforeFetch;

  const claimableCount = achievements.filter(a => a.progress >= a.target && !a.claimed).length;

  const loadLeaderboard = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoading(true);

    // Push current user's latest level/XP/name/avatar promptly before reading shared Sheet
    try {
      const beforePromise = onBeforeFetchRef.current?.();
      if (beforePromise && typeof (beforePromise as Promise<void>).then === 'function') {
        await Promise.race([
          beforePromise,
          new Promise<void>(resolve => {
            window.setTimeout(resolve, 1800);
          }),
        ]);
      }
    } catch {
      // Never block leaderboard load if sync fails
    }

    const remote = await fetchLeaderboardFromGoogleSheets();
    if (requestSeqRef.current !== seq) return;

    const remoteList = remote && remote.length > 0 ? remote : [];
    const seenKeys = new Set<string>();
    const combined: LeaderboardEntry[] = [];

    for (const item of remoteList) {
      if (isLegacyBotId(item.userId)) continue;
      const key = normalizeKey(item.userId) || normalizeKey(item.name);
      if (!key) continue;
      seenKeys.add(key);
      combined.push(item);
    }

    // Also pull latest real data for accepted real friends missing from the leaderboard response
    const realFriends = (friendsRef.current ?? []).filter(f => {
      const fid = String(f.userId || f.uid || '').trim();
      const key = normalizeKey(fid);
      if (!key || isLegacyBotId(fid)) return false;
      if (myUidKey && key === myUidKey) return false;
      return true;
    });

    const missingFriends = realFriends
      .filter(f => !seenKeys.has(normalizeKey(f.userId || f.uid)))
      .slice(0, 20);

    let gotLiveFriendData = false;
    if (missingFriends.length > 0) {
      const lookups = await Promise.allSettled(
        missingFriends.map(f => lookupPlayerById(String(f.userId || f.uid).trim()))
      );
      if (requestSeqRef.current !== seq) return;

      missingFriends.forEach((f, idx) => {
        const fid = String(f.userId || f.uid).trim();
        const result = lookups[idx];
        if (result.status === 'fulfilled' && result.value.found) {
          gotLiveFriendData = true;
          combined.push({
            userId: result.value.userId || fid,
            name: result.value.name || f.name || fid,
            level: Math.max(1, Math.floor(result.value.level ?? f.level ?? 1)),
            xp: Math.max(0, Math.floor(result.value.xp ?? 0)),
            avatar: result.value.avatar || f.avatar || '🧑‍🌾',
          });
        } else {
          // Keep accepted real friend so they still show up even if a single lookup timed out
          combined.push({
            userId: fid,
            name: f.name || fid,
            level: Math.max(1, Math.floor(f.level ?? 1)),
            xp: 0,
            avatar: f.avatar || '🧑‍🌾',
          });
        }
      });
    }

    setEntries(combined);
    setIsLive(remoteList.length > 0 || gotLiveFriendData);
    setLoading(false);
  }, [myUidKey]);

  useEffect(() => {
    void loadLeaderboard();
    return () => {
      requestSeqRef.current += 1;
    };
  }, [loadLeaderboard]);

  // Merge all real players + current player with case-insensitive deduplication
  const merged = useMemo(() => {
    const map = new Map<string, LeaderboardEntry>();

    const upsert = (candidate: LeaderboardEntry) => {
      const key = normalizeKey(candidate.userId) || normalizeKey(candidate.name);
      if (!key) return;
      const existing = map.get(key);
      if (
        !existing ||
        candidate.level > existing.level ||
        (candidate.level === existing.level && candidate.xp > existing.xp)
      ) {
        map.set(key, {
          ...candidate,
          avatar: candidate.avatar ?? existing?.avatar,
        });
      }
    };

    entries.forEach(upsert);

    const selfEntry: LeaderboardEntry = {
      userId: profile.uid,
      name: profile.name,
      level: Math.max(1, Math.floor(profile.level || 1)),
      xp: Math.max(0, Math.floor(profile.xp || 0)),
      avatar: profile.avatar,
    };

    if (myUidKey) {
      map.set(myUidKey, selfEntry);
    } else {
      upsert(selfEntry);
    }

    return Array.from(map.values()).sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      if (b.xp !== a.xp) return b.xp - a.xp;
      return a.name.localeCompare(b.name, 'vi');
    });
  }, [entries, myUidKey, profile.avatar, profile.level, profile.name, profile.uid, profile.xp]);

  const isCurrentUser = (entry: LeaderboardEntry): boolean => {
    if (!myUidKey) return false;
    return normalizeKey(entry.userId) === myUidKey;
  };

  const otherPlayersCount = merged.filter(e => !isCurrentUser(e)).length;
  const displayLimit = 20;
  const visibleList = merged.slice(0, displayLimit);
  const myRank = merged.findIndex(isCurrentUser) + 1;

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-amber-50 rounded-3xl p-5 max-w-lg w-full max-h-[86vh] flex flex-col shadow-[0_10px_0_rgba(69,26,3,0.4)] border-4 border-amber-800 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-3 border-b-2 border-amber-300 pb-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-900 flex items-center justify-center text-amber-950 shadow-[0_3px_0_#78350f] shrink-0">
              <Trophy size={22} />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-black text-amber-950 leading-tight truncate">
                Bảng Xếp Hạng Nông Dân
              </h3>
              <p className="text-xs font-bold text-amber-800 truncate">
                {loading
                  ? 'Đang đồng bộ bảng xếp hạng...'
                  : otherPlayersCount > 0 && isLive
                  ? `Dữ liệu thật từ Google Sheets · ${merged.length} người chơi · Hạng #${myRank}`
                  : otherPlayersCount > 0
                  ? `${merged.length} người chơi thật (gồm bạn bè) · Hạng #${myRank}`
                  : 'Chỉ hiển thị người chơi thật trên hệ thống'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                soundService.playClick();
                void loadLeaderboard();
              }}
              title="Làm mới bảng xếp hạng"
              className="bg-amber-200 hover:bg-amber-300 disabled:opacity-60 text-amber-950 w-8 h-8 rounded-full border-2 border-amber-700 flex items-center justify-center transition"
            >
              <RefreshCw size={14} strokeWidth={2.8} className={loading ? 'animate-spin' : ''} />
            </button>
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

              {visibleList.map((item, idx) => {
                const rank = idx + 1;
                const isMe = isCurrentUser(item);
                const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

                return (
                  <div
                    key={`${normalizeKey(item.userId)}_${idx}`}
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
                          XP: {item.xp.toLocaleString('vi-VN')}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 bg-amber-200 border-2 border-amber-700 rounded-xl px-2.5 py-1 text-xs font-black text-amber-950">
                      Lv.{item.level}
                    </div>
                  </div>
                );
              })}

              {!loading && otherPlayersCount === 0 && (
                <div className="bg-white/80 border-2 border-dashed border-amber-300 rounded-2xl p-4 text-center text-xs font-bold text-amber-900/75">
                  Chưa có người chơi nào khác trên bảng xếp hạng — hãy mời bạn cùng lớp tham gia nhé!
                </div>
              )}

              {myRank > displayLimit && (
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
                        <div className="text-[11px] font-bold text-emerald-800">XP: {profile.xp.toLocaleString('vi-VN')}</div>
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
