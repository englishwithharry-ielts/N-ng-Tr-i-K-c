import React, { useState } from 'react';
import { ActiveTab, FarmLogEntry, Friend, MailItem } from '../types/game';
import { soundService } from '../services/sound';
import { isFriendAcceptedMail, normalizeMailStatus, normalizeMailType } from '../services/cloudSync';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import { Mail, Inbox, UserPlus, ScrollText, Send, Check, X, Trash2, Gift, Sparkles, RefreshCw } from 'lucide-react';

interface MailboxModalProps {
  currentUserId: string;
  mailbox: MailItem[];
  farmLogs: FarmLogEntry[];
  friends: Friend[];
  onMarkRead: (mailId: string) => void;
  onDeleteMail: (mailId: string) => void;
  onSendMessage: (
    toId: string,
    toName: string,
    title: string,
    content: string
  ) => { ok: boolean; reason?: string };
  onAcceptFriendRequest: (mailId: string) => { ok: boolean; friendName?: string };
  onDeclineFriendRequest: (mailId: string) => boolean;
  onAcceptQuestInvite: (
    mailId: string
  ) => { ok: boolean; targetTab?: ActiveTab | 'orders' | 'events'; bonusCoins?: number; bonusXp?: number; joinedTeamName?: string };
  onNavigateTarget: (tab?: ActiveTab | 'orders' | 'events') => void;
  onSyncCloud: () => Promise<void>;
  onClaimGift?: (mailId: string) => { ok: boolean; coins?: number; reason?: string };
  remainingGiftClaims?: number;
  onVisitFriend?: (friendUid: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

type MailTab = 'inbox' | 'requests' | 'logs';

function formatRelativeTime(ts: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  const d = new Date(ts);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export const MailboxModal: React.FC<MailboxModalProps> = ({
  currentUserId,
  mailbox,
  farmLogs,
  friends,
  onMarkRead,
  onDeleteMail,
  onSendMessage,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  onAcceptQuestInvite,
  onNavigateTarget,
  onSyncCloud,
  onClaimGift,
  remainingGiftClaims = 2,
  onVisitFriend,
  onShowToast,
  onClose,
}) => {
  const [tab, setTab] = useState<MailTab>('inbox');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [toSelect, setToSelect] = useState<string>(friends[0] ? friends[0].userId || friends[0].uid : '');
  const [toCustom, setToCustom] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [syncing, setSyncing] = useState(false);

  const inboxItems = mailbox.filter(m => {
    const t = normalizeMailType(m.type);
    return t === 'message' || t === 'system' || t === 'friend_accepted' || isFriendAcceptedMail(m);
  });
  const requestItems = mailbox.filter(m => {
    const t = normalizeMailType(m.type);
    const s = normalizeMailStatus(m.status);
    return (t === 'friend_request' || t === 'quest_invite') && s !== 'declined';
  });

  const unreadInbox = inboxItems.filter(m => normalizeMailStatus(m.status) === 'unread').length;
  const pendingRequests = requestItems.filter(m => {
    const s = normalizeMailStatus(m.status);
    return s !== 'accepted' && s !== 'declined';
  }).length;

  const handleAcceptFriend = (mail: MailItem) => {
    const res = onAcceptFriendRequest(mail.id);
    if (res.ok) {
      soundService.playLevelUp();
      onShowToast(`Đã kết bạn với ${res.friendName || mail.fromName}!`, 'success');
    } else {
      onShowToast('Không thể đồng ý lời mời kết bạn lúc này, vui lòng làm mới Hòm thư!', 'error');
    }
  };

  const handleDeclineFriend = (mail: MailItem) => {
    soundService.playClick();
    if (onDeclineFriendRequest(mail.id)) {
      onShowToast('Đã từ chối lời mời kết bạn.', 'info');
    } else {
      onShowToast('Không tìm thấy lời mời cần từ chối.', 'error');
    }
  };

  const handleSync = async () => {
    soundService.playClick();
    setSyncing(true);
    await onSyncCloud();
    setSyncing(false);
    onShowToast('Đã đồng bộ Hòm thư mới nhất!', 'info');
  };

  const handleSend = () => {
    const targetId = toCustom.trim() || toSelect.trim();
    const matched = friends.find(f => (f.userId || f.uid) === targetId);
    const res = onSendMessage(targetId, matched?.name || targetId, title, content);
    if (res.ok) {
      soundService.playCoin();
      onShowToast(`Đã gửi thư tới ${matched?.name || targetId}!`, 'success');
      setComposing(false);
      setTitle('');
      setContent('');
      setToCustom('');
    } else {
      onShowToast(res.reason ?? 'Không thể gửi thư!', 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4 pointer-events-auto">
      <div className="relative z-10 bg-[#f8efe0] rounded-3xl max-w-2xl w-full shadow-[0_14px_38px_rgba(0,0,0,0.45)] border-4 border-[#70431d] overflow-hidden flex flex-col max-h-[88vh] pointer-events-auto">
        {/* Header */}
        <div className="shrink-0 glossy-bar bg-gradient-to-b from-[#b8763e] to-[#8a5122] px-4 sm:px-5 py-3 border-b-4 border-[#5e3415] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 bg-[#fff8e7] border-2 border-[#5e3415] rounded-2xl flex items-center justify-center shadow-[0_3px_0_#5e3415] shrink-0">
              <Mail className="text-[#8a5122]" size={22} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-[#fffbeb] drop-shadow-[0_2px_0_rgba(62,32,11,0.55)] truncate">
                Hòm Thư &amp; Nhật Ký
              </h2>
              <p className="text-[11px] font-bold text-amber-100 truncate">
                Mã hòm thư: {currentUserId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleSync()}
              title="Làm mới Hòm thư"
              className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-[#5e3415] flex items-center justify-center"
            >
              <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="w-8 h-8 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-full border-2 border-rose-950 flex items-center justify-center"
              aria-label="Đóng hòm thư"
            >
              <X size={16} strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* 3 Tabs */}
        <div className="shrink-0 grid grid-cols-3 gap-1.5 px-3 sm:px-4 pt-3 pb-2 bg-[#ebd7b8] border-b-2 border-[#70431d]/20">
          {[
            { id: 'inbox' as MailTab, label: 'Thư cá nhân', icon: Inbox, badge: unreadInbox },
            { id: 'requests' as MailTab, label: 'Lời mời', icon: UserPlus, badge: pendingRequests },
            { id: 'logs' as MailTab, label: 'Nhật ký', icon: ScrollText, badge: 0 },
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
                  setComposing(false);
                }}
                className={`relative py-2 px-2 rounded-xl text-xs font-black border-2 flex items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-950 shadow-[0_2px_0_#064e3b]'
                    : 'bg-[#fffaf0] text-[#5e3415] border-[#b0895c] hover:bg-amber-100'
                }`}
              >
                <Icon size={14} />
                <span className="truncate">{item.label}</span>
                {item.badge > 0 && (
                  <span className="min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black border border-white flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {/* TAB 1: THƯ CÁ NHÂN (INBOX) */}
          {tab === 'inbox' && (
            <>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-black text-[#5e3415]">
                  {inboxItems.length} thư trong hộp thư đến
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setComposing(v => !v);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black border-2 border-emerald-950 shadow-[0_2px_0_#064e3b] flex items-center gap-1 active:translate-y-0.5 transition"
                >
                  <Send size={13} />
                  {composing ? 'Đóng soạn thư' : 'Soạn thư mới'}
                </button>
              </div>

              {composing && (
                <div className="bg-white border-2 border-emerald-500 rounded-2xl p-3.5 space-y-2.5 shadow-sm animate-fade-in">
                  <div className="text-xs font-black text-emerald-900">✉️ Soạn thư gửi bạn bè</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={toSelect}
                      onChange={e => {
                        setToSelect(e.target.value);
                        setToCustom('');
                      }}
                      className="bg-amber-50 border-2 border-amber-300 rounded-xl px-2.5 py-1.5 text-xs font-bold"
                    >
                      <option value="">-- Chọn bạn bè --</option>
                      {friends.map(f => {
                        const fid = f.userId || f.uid;
                        return (
                          <option key={fid} value={fid}>
                            {f.name} ({fid})
                          </option>
                        );
                      })}
                    </select>
                    <input
                      type="text"
                      value={toCustom}
                      onChange={e => setToCustom(e.target.value)}
                      placeholder="Hoặc nhập ID (VD: 10A1_TenBan)"
                      className="bg-amber-50 border-2 border-amber-300 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Tiêu đề ngắn..."
                    className="w-full bg-amber-50/70 border-2 border-amber-300 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-emerald-600"
                  />
                  <textarea
                    rows={3}
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    placeholder="Nhập lời nhắn của bạn..."
                    className="w-full bg-amber-50/70 border-2 border-amber-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600 resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setComposing(false)}
                      className="px-3 py-1.5 rounded-xl bg-stone-200 text-stone-800 text-xs font-black border border-stone-400"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleSend}
                      className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black border-2 border-emerald-950 flex items-center gap-1"
                    >
                      <Send size={13} /> Gửi thư
                    </button>
                  </div>
                </div>
              )}

              {inboxItems.length === 0 ? (
                <div className="text-center py-10 bg-white/70 rounded-2xl border-2 border-dashed border-[#b0895c] text-xs font-bold text-[#70431d]">
                  Hòm thư cá nhân đang trống.
                </div>
              ) : (
                inboxItems.map(mail => {
                  const isOpen = expandedId === mail.id;
                  const isUnread = mail.status === 'unread';
                  return (
                    <div
                      key={mail.id}
                      onClick={() => {
                        soundService.playClick();
                        setExpandedId(isOpen ? null : mail.id);
                        if (isUnread) onMarkRead(mail.id);
                      }}
                      className={`bg-white rounded-2xl p-3 border-2 cursor-pointer transition ${
                        isUnread
                          ? 'border-rose-400 shadow-[0_3px_0_rgba(244,63,94,0.2)]'
                          : 'border-[#c4a478]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-amber-100 border border-amber-500 overflow-hidden flex items-center justify-center shrink-0">
                            {mail.fromAvatarConfig ? (
                              <FarmerAvatarSvg config={mail.fromAvatarConfig} headOnly className="w-full h-full" />
                            ) : (
                              <span className="text-lg">{mail.fromAvatar || (mail.type === 'system' ? '🏡' : '✉️')}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {isUnread && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
                              <span className="text-xs sm:text-sm font-black text-amber-950 truncate">
                                {mail.title}
                              </span>
                              {normalizeMailType(mail.type) === 'system' && (
                                <span className="text-[9px] font-black bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded-full border border-sky-300">
                                  Hệ thống
                                </span>
                              )}
                              {(normalizeMailType(mail.type) === 'friend_accepted' || isFriendAcceptedMail(mail)) && (
                                <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full border border-emerald-300">
                                  🤝 Đã kết bạn
                                </span>
                              )}
                              {mail.payload?.coinsGift ? (
                                <span className="text-[9px] font-black bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                                  <Gift size={10} /> +{mail.payload.coinsGift} 🪙
                                </span>
                              ) : null}
                            </div>
                            <div className="text-[11px] font-bold text-amber-700 truncate">
                              Từ: {mail.fromName} · {formatRelativeTime(mail.createdAt)}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            soundService.playClick();
                            onDeleteMail(mail.id);
                          }}
                          className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg"
                          title="Xóa thư"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <p
                        className={`mt-2 text-xs font-medium text-stone-700 leading-relaxed pl-12 ${
                          isOpen ? '' : 'line-clamp-2'
                        }`}
                      >
                        {mail.content}
                      </p>
                      {mail.payload?.coinsGift && mail.payload.coinsGift > 0 && onClaimGift && (
                        <div className="mt-2 pl-12 flex items-center gap-2 flex-wrap">
                          {normalizeMailStatus(mail.status) === 'accepted' ? (
                            <span className="text-[10.5px] font-black text-emerald-700 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-xl">
                              ✓ Đã nhận quà
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                soundService.playClick();
                                const res = onClaimGift(mail.id);
                                if (res.ok) {
                                  soundService.playCoin();
                                  onShowToast(`Đã nhận quà +${res.coins} 🪙!`, 'success');
                                } else {
                                  onShowToast(res.reason ?? 'Chưa thể nhận quà!', 'error');
                                }
                              }}
                              className="text-[10.5px] font-black bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded-xl shadow flex items-center gap-1"
                            >
                              <Gift size={12} /> Nhận quà +{Math.min(200, mail.payload.coinsGift)} 🪙
                            </button>
                          )}
                          <span className="text-[10px] font-bold text-amber-700">
                            (Còn {remainingGiftClaims}/2 lượt nhận/ngày)
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* TAB 2: LỜI MỜI (FRIEND REQUESTS + QUEST INVITES) */}
          {tab === 'requests' && (
            <>
              {requestItems.length === 0 ? (
                <div className="text-center py-10 bg-white/70 rounded-2xl border-2 border-dashed border-[#b0895c] text-xs font-bold text-[#70431d]">
                  Hiện chưa có lời mời kết bạn hoặc hợp tác nào.
                </div>
              ) : (
                requestItems.map(mail => {
                  const normalizedType = normalizeMailType(mail.type);
                  const normalizedStatus = normalizeMailStatus(mail.status);
                  const done = normalizedStatus === 'accepted';
                  const isFriendRequest = normalizedType === 'friend_request';
                  return (
                    <div
                      key={mail.id}
                      className={`bg-white rounded-2xl p-3.5 border-2 shadow-sm pointer-events-auto ${
                        done
                          ? 'border-emerald-300 bg-emerald-50/40'
                          : isFriendRequest
                          ? 'border-pink-400'
                          : 'border-amber-500'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-amber-700 overflow-hidden flex items-center justify-center shrink-0">
                          {mail.fromAvatarConfig ? (
                            <FarmerAvatarSvg config={mail.fromAvatarConfig} headOnly className="w-full h-full" />
                          ) : (
                            <span className="text-2xl">{mail.fromAvatar || '🧑‍🌾'}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[9.5px] font-black px-2 py-0.5 rounded-full border ${
                                isFriendRequest
                                  ? 'bg-pink-100 text-pink-800 border-pink-300'
                                  : 'bg-amber-100 text-amber-900 border-amber-400'
                              }`}
                            >
                              {isFriendRequest
                                ? '💌 Kết bạn'
                                : mail.payload?.kind === 'team_invite'
                                ? '🤝 Mời vào nhóm HTX'
                                : '📣 Mời hợp tác'}
                            </span>
                            <span className="text-xs font-black text-amber-950 truncate">{mail.fromName}</span>
                            <span className="text-[10px] font-bold text-emerald-700">
                              ID: {mail.fromId} · Lv.{mail.fromLevel}
                            </span>
                          </div>
                          <div className="text-xs font-black text-[#5e3415] mt-1">{mail.title}</div>
                          <p className="text-xs font-medium text-stone-700 mt-0.5">{mail.content}</p>
                          {mail.payload?.rewardHint && (
                            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] font-black">
                              <Sparkles size={11} /> Thưởng: {mail.payload.rewardHint}
                            </div>
                          )}

                          <div
                            className="mt-2.5 flex items-center gap-2 flex-wrap relative z-10 pointer-events-auto"
                            onClick={e => e.stopPropagation()}
                          >
                            {isFriendRequest ? (
                              done ? (
                                <span className="text-xs font-black text-emerald-700 flex items-center gap-1">
                                  <Check size={14} strokeWidth={3} /> Đã đồng ý kết bạn
                                </span>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={e => {
                                      e.stopPropagation();
                                      handleAcceptFriend(mail);
                                    }}
                                    className="cursor-pointer relative z-10 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:translate-y-0.5 text-white text-xs font-black border-2 border-emerald-950 shadow-[0_2px_0_#064e3b] flex items-center gap-1 transition"
                                  >
                                    <Check size={13} strokeWidth={3} /> Đồng ý
                                  </button>
                                  <button
                                    type="button"
                                    onClick={e => {
                                      e.stopPropagation();
                                      handleDeclineFriend(mail);
                                    }}
                                    className="cursor-pointer relative z-10 px-3 py-1.5 rounded-xl bg-stone-200 hover:bg-stone-300 active:translate-y-0.5 text-stone-800 text-xs font-black border-2 border-stone-400 flex items-center gap-1 transition"
                                  >
                                    <X size={13} strokeWidth={3} /> Từ chối
                                  </button>
                                </>
                              )
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onAcceptQuestInvite(mail.id);
                                  if (res.ok) {
                                    soundService.playCoin();
                                    if (res.joinedTeamName) {
                                      onShowToast(
                                        `Đã gia nhập nhóm "${res.joinedTeamName}"! Thưởng +${res.bonusCoins ?? 0} 🪙, +${res.bonusXp ?? 0} XP!`,
                                        'success'
                                      );
                                    } else if ((res.bonusCoins ?? 0) > 0) {
                                      onShowToast(
                                        `Đã nhận lời mời! Thưởng hợp tác +${res.bonusCoins} 🪙, +${res.bonusXp} XP!`,
                                        'success'
                                      );
                                    }
                                    onNavigateTarget(res.targetTab);
                                  }
                                }}
                                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black border-2 border-amber-900 shadow-[0_2px_0_#78350f]"
                              >
                                {done ? 'Mở mục này' : 'Tham gia / Giúp ngay'}
                              </button>
                            )}
                            <span className="text-[10px] font-bold text-stone-400 ml-auto">
                              {formatRelativeTime(mail.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* TAB 3: NHẬT KÝ (FARM LOG) */}
          {tab === 'logs' && (
            <div className="space-y-2">
              {farmLogs.length === 0 ? (
                <div className="text-center py-10 bg-white/70 rounded-2xl border-2 border-dashed border-[#b0895c] text-xs font-bold text-[#70431d]">
                  Chưa có hoạt động nào được ghi lại.
                </div>
              ) : (
                farmLogs.map(log => {
                  const matchedFriend = onVisitFriend
                    ? friends.find(
                        f =>
                          f.name &&
                          log.text.toLowerCase().includes(f.name.toLowerCase())
                      )
                    : undefined;
                  return (
                    <div
                      key={log.id}
                      className="bg-white rounded-2xl px-3.5 py-2.5 border border-[#c4a478] flex items-center gap-3"
                    >
                      <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-center text-base shrink-0">
                        {log.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#5e3415] leading-snug">{log.text}</p>
                        <span className="text-[10px] font-bold text-amber-700/80">
                          {formatRelativeTime(log.createdAt)}
                        </span>
                      </div>
                      {matchedFriend && onVisitFriend && (
                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            onClose();
                            onVisitFriend(matchedFriend.uid);
                          }}
                          className="shrink-0 px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black border border-emerald-800 shadow-[0_2px_0_#065f46] active:translate-y-0.5 transition cursor-pointer"
                        >
                          Ghé đáp lễ
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
