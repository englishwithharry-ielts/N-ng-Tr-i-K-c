import React, { useState } from 'react';
import { useSharedClock } from '../services/uiClock';
import {
  ActiveEventBuffs,
  ActiveMiniEvent,
  EventHistoryEntry,
  Friend,
  MailItemPayload,
  MiniEventType,
  ShowcaseEntry,
  TeamMemberEntry,
  WeekendOrderGoal,
  WeekendTeamLeaderboardEntry,
  WeeklyEventConfig,
} from '../types/game';
import {
  formatCountdownDHMS,
  formatCountdownMMSS,
} from '../data/eventsConfig';
import { soundService } from '../services/sound';
import { InviteFriendPicker } from './InviteFriendPicker';
import {
  CalendarHeart,
  Users,
  Trophy,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Wand2,
  Heart,
  Send,
  LogOut,
  Clock,
  Gift,
  History,
  X,
} from 'lucide-react';

type EventsTab = 'weekly' | 'team' | 'coop';

interface EventsModalProps {
  initialTab?: EventsTab;
  weekKey: string;
  weekNumber: number;
  nextRotationMs: number;
  isWeekend: boolean;
  isAdmin: boolean;
  weeklyEvents: WeeklyEventConfig[];
  harvestTheme: { id: string; name: string; icon: string };
  activeBuffs: ActiveEventBuffs;
  activeMiniEvent: ActiveMiniEvent | null;
  nextMiniEventAt: number | null;
  eventPoints: number;
  eventHistory: EventHistoryEntry[];
  teamId: string | null;
  teamName: string | null;
  teamMembers: TeamMemberEntry[];
  weekendContribution: number;
  coopOrder: WeekendOrderGoal;
  ownedCoopQty: number;
  teamLeaderboard: WeekendTeamLeaderboardEntry[];
  showcaseEntries: ShowcaseEntry[];
  votedShowcaseIds: string[];
  friends: Friend[];
  onCreateTeam: (name: string) => { ok: boolean; teamId?: string; teamName?: string; reason?: string };
  onJoinTeam: (code: string) => { ok: boolean; teamId?: string; teamName?: string; reason?: string };
  onLeaveTeam: () => void;
  onContribute: (qty: number) => {
    ok: boolean;
    coins: number;
    xp: number;
    addedQty: number;
    completedOrder: boolean;
    reason?: string;
  };
  onVoteShowcase: (entryId: string) => { ok: boolean; coins: number; xp: number; reason?: string };
  onCycleWeeklyEvent: () => WeeklyEventConfig[];
  onTriggerMiniEvent: (forcedType?: MiniEventType) => ActiveMiniEvent;
  onSendTeamInvite: (
    toId: string,
    toName: string,
    title: string,
    content: string,
    payload: MailItemPayload
  ) => { ok: boolean; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const EventsModal: React.FC<EventsModalProps> = ({
  initialTab = 'weekly',
  weekKey,
  weekNumber,
  nextRotationMs,
  isWeekend,
  isAdmin,
  weeklyEvents,
  harvestTheme,
  activeBuffs,
  activeMiniEvent,
  nextMiniEventAt,
  eventPoints,
  eventHistory,
  teamId,
  teamName,
  teamMembers,
  weekendContribution,
  coopOrder,
  ownedCoopQty,
  teamLeaderboard,
  showcaseEntries,
  votedShowcaseIds,
  friends,
  onCreateTeam,
  onJoinTeam,
  onLeaveTeam,
  onContribute,
  onVoteShowcase,
  onCycleWeeklyEvent,
  onTriggerMiniEvent,
  onSendTeamInvite,
  onShowToast,
  onClose,
}) => {
  const [tab, setTab] = useState<EventsTab>(initialTab);
  const nowMs = useSharedClock(true);
  const [newTeamName, setNewTeamName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [showInvitePicker, setShowInvitePicker] = useState(false);

  const handleCopyCode = async () => {
    if (!teamId) return;
    try {
      await navigator.clipboard.writeText(teamId);
      setCopiedCode(true);
      soundService.playClick();
      onShowToast(`Đã sao chép mã nhóm ${teamId}!`, 'success');
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      onShowToast(`Mã nhóm của bạn: ${teamId}`, 'info');
    }
  };

  const handleCreate = () => {
    soundService.playClick();
    const res = onCreateTeam(newTeamName);
    if (res.ok) {
      soundService.playLevelUp();
      onShowToast(`Đã tạo nhóm "${res.teamName}" (Mã: ${res.teamId})!`, 'success');
      setNewTeamName('');
      setTab('coop');
    } else {
      onShowToast(res.reason ?? 'Không thể tạo nhóm!', 'error');
    }
  };

  const handleJoin = () => {
    soundService.playClick();
    const res = onJoinTeam(joinCode);
    if (res.ok) {
      soundService.playCoin();
      onShowToast(`Đã gia nhập nhóm "${res.teamName}" (${res.teamId})!`, 'success');
      setJoinCode('');
      setTab('coop');
    } else {
      onShowToast(res.reason ?? 'Không thể tham gia nhóm!', 'error');
    }
  };

  const handleContributeQty = (qty: number) => {
    soundService.playClick();
    const res = onContribute(qty);
    if (res.ok) {
      soundService.playCoin();
      if (res.completedOrder) soundService.playLevelUp();
      onShowToast(
        res.completedOrder
          ? `Hoàn thành đơn hàng nhóm! Thưởng +${res.coins} 🪙 & +${res.xp} XP!`
          : `Đóng góp x${res.addedQty} ${coopOrder.itemName}: +${res.coins} 🪙, +${res.xp} XP!`,
        'success'
      );
    } else {
      onShowToast(res.reason ?? 'Chưa thể đóng góp!', 'error');
    }
  };

  const coopPct = Math.min(100, Math.round((coopOrder.currentQty / Math.max(1, coopOrder.targetQty)) * 100));
  const nextMiniCountdown =
    nextMiniEventAt && nextMiniEventAt > nowMs ? formatCountdownMMSS(nextMiniEventAt - nowMs) : 'Sắp tới!';
  const activeMiniCountdown =
    activeMiniEvent && activeMiniEvent.endsAt > nowMs ? formatCountdownMMSS(activeMiniEvent.endsAt - nowMs) : null;
  const hasShowcase = weeklyEvents.some(e => e.id === 'home_showcase');

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/55 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-[#fffaf0] rounded-3xl border-4 border-amber-900 shadow-2xl overflow-hidden flex flex-col animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-4 sm:px-5 py-3 border-b-4 border-amber-900 flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 border-2 border-white/60 flex items-center justify-center text-2xl shrink-0">
              🎪
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-xl font-black drop-shadow leading-tight truncate">
                  Lễ Hội Hợp Tác Xã & Sự Kiện
                </h2>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                    isWeekend
                      ? 'bg-yellow-300 text-amber-950 border-white animate-pulse'
                      : 'bg-white/25 text-white border-white/50'
                  }`}
                >
                  {isWeekend ? '✨ Đang diễn ra Cuối Tuần!' : `Tuần ${weekNumber} (${weekKey})`}
                </span>
              </div>
              <p className="text-[10.5px] sm:text-xs font-bold text-amber-50 truncate">
                Điểm sự kiện: {eventPoints.toLocaleString()} · Đổi sự kiện tuần sau: {formatCountdownDHMS(nextRotationMs - nowMs)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white text-amber-950 border-2 border-amber-900 flex items-center justify-center hover:bg-amber-100 shrink-0"
            aria-label="Đóng bảng sự kiện"
          >
            <X size={17} strokeWidth={3} />
          </button>
        </div>

        {/* 3 Main Tabs */}
        <div className="shrink-0 grid grid-cols-3 gap-1.5 px-3.5 py-2 bg-amber-100 border-b-2 border-amber-300">
          {[
            { id: 'weekly' as EventsTab, label: 'Sự Kiện Tuần', icon: CalendarHeart },
            { id: 'team' as EventsTab, label: 'Tổ Đội (HTX)', icon: Users, badge: teamId ? teamMembers.length : undefined },
            { id: 'coop' as EventsTab, label: 'Nhiệm Vụ & BXH', icon: Trophy },
          ].map(item => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setTab(item.id);
                }}
                className={`py-2 px-2 rounded-2xl text-xs font-black border-2 flex items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-orange-500 text-white border-orange-950 shadow-[0_3px_0_#7c2d12]'
                    : 'bg-white text-amber-950 border-amber-300 hover:bg-amber-50'
                }`}
              >
                <Icon size={14} />
                <span className="truncate">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[9.5px] px-1.5 py-0.5 rounded-full leading-none ${
                      active ? 'bg-white/25 text-white' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3.5">
          {/* TAB 1: WEEKLY SEEDED EVENTS & MINI-EVENTS */}
          {tab === 'weekly' && (
            <>
              {/* Active Mini-Event or Next Countdown */}
              <div
                className={`rounded-2xl p-3 border-2 flex items-center justify-between gap-3 flex-wrap ${
                  activeMiniEvent
                    ? 'bg-gradient-to-r from-sky-50 via-amber-50 to-emerald-50 border-sky-400 shadow-sm'
                    : 'bg-white border-dashed border-amber-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-2xl shrink-0">{activeMiniEvent ? activeMiniEvent.icon : '⏳'}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-amber-950">
                      {activeMiniEvent ? `Đang diễn ra: ${activeMiniEvent.title}` : 'Sự kiện bất ngờ tiếp theo'}
                    </div>
                    <div className="text-[11px] font-bold text-amber-800">
                      {activeMiniEvent
                        ? activeMiniEvent.buffText
                        : `Tự động xuất hiện trên nông trại trong ${nextMiniCountdown}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {activeMiniCountdown && (
                    <span className="px-2.5 py-1 rounded-full bg-sky-600 text-white text-xs font-black tabular-nums flex items-center gap-1">
                      <Clock size={12} /> {activeMiniCountdown}
                    </span>
                  )}
                  {(isAdmin || true) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playLevelUp();
                        const mev = onTriggerMiniEvent();
                        onShowToast(`Đã gọi sự kiện bất ngờ: ${mev.icon} ${mev.title}!`, 'success');
                      }}
                      className="px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-[10.5px] font-black border border-amber-800 flex items-center gap-1"
                      title="Kích hoạt thử 1 sự kiện nhỏ trên bản đồ"
                    >
                      <Wand2 size={12} /> Thử ngẫu nhiên
                    </button>
                  )}
                </div>
              </div>

              {/* Active Weekly Seeded Event (1 synchronized theme per week) */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-500" />
                  Sự kiện chủ đề tuần này (đồng bộ cả lớp)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    const next = onCycleWeeklyEvent();
                    onShowToast(
                      `Đã đổi thử sang: ${next.map(e => `${e.icon} ${e.shortTitle}`).join(' & ')}`,
                      'info'
                    );
                  }}
                  className="px-2.5 py-1 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 text-[10.5px] font-black flex items-center gap-1"
                  title="Đổi sự kiện tuần (dành cho Admin / kiểm thử)"
                >
                  <RefreshCw size={12} /> Đổi sự kiện thử
                </button>
              </div>

              <div className={weeklyEvents.length <= 1 ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
                {weeklyEvents.map(ev => (
                  <div
                    key={ev.id}
                    className="rounded-2xl bg-white border-2 border-amber-300 shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className={`bg-gradient-to-r ${ev.accentGradient} px-3.5 py-2.5 text-white flex items-center justify-between gap-2`}>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-2xl shrink-0">{ev.icon}</span>
                        <div className="min-w-0">
                          <h4 className="font-black text-sm leading-tight truncate">{ev.title}</h4>
                          <span className="text-[10px] font-bold text-white/90">{ev.badgeText}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                      <p className="text-xs font-medium text-stone-700 leading-relaxed">{ev.summary}</p>
                      {ev.id === 'harvest_king' && (
                        <div className="bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-1.5 flex items-center gap-2 text-xs font-black text-amber-950">
                          <span className="text-xl">{harvestTheme.icon}</span>
                          <span>Chủ đề tuần: Thu hoạch {harvestTheme.name} (+25% XP & x3 điểm)</span>
                        </div>
                      )}
                      <ul className="space-y-1">
                        {ev.buffs.map((b, i) => (
                          <li key={i} className="text-[11px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1">
                            ✓ {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              {/* Active Buffs Bar */}
              <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-amber-50 border-2 border-emerald-300 p-3 space-y-2">
                <div className="text-xs font-black text-emerald-950">✨ Hiệu ứng Buff đang bật</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeBuffs.labels.length > 0 ? (
                    activeBuffs.labels.map((label, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-extrabold bg-white text-emerald-900 border border-emerald-300 rounded-full px-2.5 py-1 shadow-xs"
                      >
                        {label}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs font-bold text-stone-600">Chưa có buff đặc biệt nào đang bật.</span>
                  )}
                </div>
              </div>

              {/* Showcase Voting Section (highlighted when Home Showcase event is active, also accessible as preview) */}
              {hasShowcase && (
                <div className="space-y-2 pt-1">
                  <h3 className="text-xs font-black text-rose-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Heart size={14} className="text-rose-500 fill-rose-500" />
                    Bình chọn Nhà & Vườn Đẹp Tuần Này
                  </h3>
                  {showcaseEntries.length === 0 ? (
                    <div className="rounded-2xl bg-white/80 border-2 border-dashed border-pink-300 p-4 text-center text-xs font-bold text-rose-900/75">
                      Chưa có bài dự thi nào hôm nay — hãy trang trí nhà/vườn đẹp để cùng bạn bè chia sẻ nhé!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {showcaseEntries.map(entry => {
                        const voted = votedShowcaseIds.includes(entry.id);
                        return (
                          <div
                            key={entry.id}
                            className="rounded-2xl bg-white border-2 border-pink-200 p-3 flex items-start justify-between gap-2"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-2xl shrink-0">
                                {entry.icon}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-black text-rose-950 truncate">{entry.title}</div>
                                <div className="text-[10.5px] font-bold text-rose-700">
                                  {entry.ownerName} ({entry.ownerClass}) · {entry.roomType === 'house' ? 'Nhà' : 'Vườn'}
                                </div>
                                <p className="text-[10.5px] text-stone-600 mt-0.5 leading-snug">{entry.themeDesc}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={voted}
                              onClick={() => {
                                const res = onVoteShowcase(entry.id);
                                if (res.ok) {
                                  soundService.playCoin();
                                  onShowToast(`Cảm ơn bạn đã bình chọn! +${res.coins} 🪙 & +${res.xp} XP`, 'success');
                                } else {
                                  onShowToast(res.reason ?? 'Đã bình chọn rồi!', 'info');
                                }
                              }}
                              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 transition ${
                                voted
                                  ? 'bg-pink-100 text-pink-700 border-pink-300 cursor-default'
                                  : 'bg-rose-500 hover:bg-rose-600 text-white border-rose-900 shadow-[0_2px_0_#881337]'
                              }`}
                            >
                              {voted ? `♥ ${entry.votes}` : `♡ ${entry.votes}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Event History */}
              {eventHistory.length > 0 && (
                <div className="rounded-2xl bg-white border-2 border-amber-200 p-3 space-y-1.5">
                  <div className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                    <History size={13} /> Lịch sử thành tích sự kiện
                  </div>
                  <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                    {eventHistory.slice(0, 6).map(h => (
                      <div key={h.id} className="flex items-center justify-between text-[11px] font-bold text-stone-700 bg-amber-50/70 rounded-lg px-2 py-1">
                        <span className="truncate">{h.icon} {h.eventTitle} ({h.weekKey})</span>
                        <span className="text-amber-800 shrink-0">+{h.points} điểm</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: COOPERATIVE TEAM (3-5 MEMBERS) */}
          {tab === 'team' && (
            <>
              {!teamId ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Create Team */}
                  <div className="rounded-2xl bg-white border-2 border-emerald-400 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🌱</span>
                      <div>
                        <h3 className="text-sm font-black text-emerald-950">Tạo Nhóm Hợp Tác Xã</h3>
                        <p className="text-[11px] font-bold text-emerald-700">Mời 3–5 bạn cùng lớp tham gia</p>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={newTeamName}
                      onChange={e => setNewTeamName(e.target.value)}
                      placeholder="Nhập tên nhóm (VD: Lớp 10C8 Vô Địch)"
                      className="w-full bg-emerald-50/60 border-2 border-emerald-300 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={handleCreate}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black border-2 border-emerald-950 shadow-[0_3px_0_#064e3b] active:translate-y-0.5 transition"
                    >
                      Tạo nhóm & Nhận mã ngay
                    </button>
                  </div>

                  {/* Join Team */}
                  <div className="rounded-2xl bg-white border-2 border-amber-400 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🔑</span>
                      <div>
                        <h3 className="text-sm font-black text-amber-950">Gia Nhập Bằng Mã Nhóm</h3>
                        <p className="text-[11px] font-bold text-amber-700">Nhập mã do bạn bè cùng lớp chia sẻ</p>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={joinCode}
                      onChange={e => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="Nhập mã nhóm (VD: HTX-ABCD)"
                      className="w-full bg-amber-50/60 border-2 border-amber-300 rounded-xl px-3 py-2 text-xs font-black uppercase tracking-wider focus:outline-none focus:border-amber-600"
                    />
                    <button
                      type="button"
                      onClick={handleJoin}
                      className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black border-2 border-amber-950 shadow-[0_3px_0_#78350f] active:translate-y-0.5 transition"
                    >
                      Tham gia nhóm ngay
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Team Card */}
                  <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 border-2 border-emerald-950 shadow flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <div className="text-[10.5px] font-bold text-emerald-100 uppercase tracking-wide">
                        Hợp Tác Xã của bạn
                      </div>
                      <h3 className="text-lg font-black">{teamName}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="bg-white/20 border border-white/40 px-2.5 py-0.5 rounded-full text-xs font-black tracking-wider">
                          Mã: {teamId}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyCode()}
                          className="bg-white text-emerald-900 px-2.5 py-0.5 rounded-full text-[11px] font-black flex items-center gap-1 hover:bg-emerald-50"
                        >
                          {copiedCode ? <Check size={12} /> : <Copy size={12} />}
                          {copiedCode ? 'Đã copy' : 'Sao chép mã'}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setShowInvitePicker(true);
                        }}
                        className="px-3 py-2 rounded-xl bg-yellow-300 hover:bg-yellow-200 text-amber-950 text-xs font-black border-2 border-amber-900 shadow-[0_2px_0_#78350f] flex items-center gap-1.5"
                      >
                        <Send size={13} /> Mời bạn vào nhóm
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          onLeaveTeam();
                          onShowToast('Đã rời khỏi nhóm Hợp Tác Xã.', 'info');
                        }}
                        className="px-2.5 py-2 rounded-xl bg-rose-500/90 hover:bg-rose-600 text-white text-xs font-black border border-white/40"
                        title="Rời nhóm"
                      >
                        <LogOut size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Members List */}
                  <div className="rounded-2xl bg-white border-2 border-amber-300 p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-amber-950 uppercase">
                        Thành viên ({teamMembers.length}/5 người)
                      </h4>
                      <span className="text-[11px] font-black text-emerald-700">
                        Điểm cá nhân: {weekendContribution} đ
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {[...teamMembers]
                        .sort((a, b) => b.contribution - a.contribution)
                        .map((m, idx) => (
                          <div
                            key={m.uid}
                            className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                              m.isSelf
                                ? 'bg-emerald-50 border-emerald-400'
                                : 'bg-amber-50/50 border-amber-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-xs font-black text-amber-700 w-5">#{idx + 1}</span>
                              <span className="w-8 h-8 rounded-full bg-white border border-amber-300 flex items-center justify-center text-lg shrink-0">
                                {m.avatar}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-black text-amber-950 truncate">
                                  {m.name} {m.isSelf && <span className="text-emerald-700">(Bạn)</span>}
                                </div>
                                <div className="text-[10px] font-bold text-stone-600">Cấp {m.level}</div>
                              </div>
                            </div>
                            <span className="text-xs font-black text-orange-700 bg-orange-100 border border-orange-300 px-2.5 py-0.5 rounded-full tabular-nums">
                              {m.contribution} điểm
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 3: SHARED WEEKEND ORDER & TOP TEAMS LEADERBOARD */}
          {tab === 'coop' && (
            <div className="space-y-3.5">
              {/* Shared Big Weekend Order */}
              <div className="rounded-2xl bg-gradient-to-b from-amber-50 to-orange-50 border-2 border-orange-400 p-4 space-y-3 shadow-sm">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-white border-2 border-orange-400 flex items-center justify-center text-3xl shadow-sm shrink-0">
                      {coopOrder.itemIcon}
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase bg-orange-500 text-white px-2 py-0.5 rounded-full">
                        Đơn Hàng Chung Cuối Tuần
                      </span>
                      <h3 className="text-base font-black text-orange-950 mt-1">
                        {coopOrder.itemName} · {coopOrder.currentQty}/{coopOrder.targetQty}
                      </h3>
                      <p className="text-[11px] font-bold text-orange-800">
                        Mỗi lần đóng góp: +{coopOrder.rewardCoinsPerUnit} 🪙 & +{coopOrder.rewardXpPerUnit} XP · Đang có: <strong>{ownedCoopQty}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!teamId || ownedCoopQty <= 0 || coopOrder.currentQty >= coopOrder.targetQty}
                      onClick={() => handleContributeQty(1)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black border-2 transition active:translate-y-0.5 ${
                        teamId && ownedCoopQty > 0 && coopOrder.currentQty < coopOrder.targetQty
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-950 shadow-[0_3px_0_#064e3b]'
                          : 'bg-stone-200 text-stone-500 border-stone-400 cursor-not-allowed'
                      }`}
                    >
                      Đóng góp x1
                    </button>
                    {ownedCoopQty >= 2 && coopOrder.currentQty < coopOrder.targetQty && (
                      <button
                        type="button"
                        disabled={!teamId}
                        onClick={() => handleContributeQty(Math.min(5, ownedCoopQty))}
                        className="px-3.5 py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-white border-2 border-amber-950 shadow-[0_3px_0_#78350f] active:translate-y-0.5"
                      >
                        Đóng góp x{Math.min(5, ownedCoopQty)}
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="h-3.5 bg-white rounded-full overflow-hidden border-2 border-orange-300">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${coopPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-black text-orange-900">
                    <span>Tiến độ nhóm: {coopPct}%</span>
                    <span className="flex items-center gap-1 text-emerald-700">
                      <Gift size={12} /> Hoàn thành: +250 🪙 & +120 XP thưởng lớn
                    </span>
                  </div>
                </div>

                {!teamId && (
                  <button
                    type="button"
                    onClick={() => setTab('team')}
                    className="text-xs font-black text-emerald-800 underline hover:text-emerald-950"
                  >
                    → Tạo hoặc gia nhập nhóm ở tab &quot;Tổ Đội (HTX)&quot; để bắt đầu đóng góp nhé!
                  </button>
                )}
              </div>

              {/* Top Teams Leaderboard */}
              <div className="rounded-2xl bg-white border-2 border-amber-300 p-3.5 space-y-2">
                <h4 className="text-xs font-black text-amber-950 uppercase flex items-center gap-1.5">
                  <Trophy size={14} className="text-amber-500" /> Bảng Xếp Hạng Top Hợp Tác Xã Tuần {weekNumber}
                </h4>
                <div className="space-y-1.5">
                  {teamLeaderboard.length === 0 ? (
                    <div className="rounded-xl bg-amber-50/70 border-2 border-dashed border-amber-300 p-4 text-center text-xs font-bold text-amber-900/75">
                      Chưa có Hợp Tác Xã nào trên bảng xếp hạng tuần này — hãy tạo nhóm đầu tiên nhé!
                    </div>
                  ) : (
                    teamLeaderboard.map((t, idx) => (
                      <div
                        key={t.teamId}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                          t.isSelfTeam
                            ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-300'
                            : idx === 0
                            ? 'bg-amber-50 border-amber-400'
                            : 'bg-stone-50 border-stone-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-lg shrink-0">{t.badge}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-amber-950 truncate">
                              {t.teamName} {t.isSelfTeam && <span className="text-emerald-700">(Nhóm bạn)</span>}
                            </div>
                            <div className="text-[10px] font-bold text-stone-600">
                              Mã: {t.teamId} · {t.memberCount} thành viên
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-black text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full tabular-nums">
                          {t.score.toLocaleString()} đ
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invite Friend to Cooperative Team via Mailbox */}
      {showInvitePicker && teamId && teamName && (
        <InviteFriendPicker
          title={`Mời vào Hợp Tác Xã "${teamName}"`}
          defaultMessage={`Vào cùng nhóm "${teamName}" (Mã: ${teamId}) chạy Lễ Hội Cuối Tuần nhận thưởng Vàng & XP nhé!`}
          payload={{
            kind: 'team_invite',
            teamId,
            teamName,
            targetTab: 'events',
            rewardHint: 'Thưởng +30 Vàng & +25 XP khi gia nhập',
          }}
          friends={friends}
          onSendInvite={onSendTeamInvite}
          onShowToast={onShowToast}
          onClose={() => setShowInvitePicker(false)}
        />
      )}
    </div>
  );
};
