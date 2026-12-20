import React, { useState } from 'react';
import { AvatarConfig, Friend } from '../types/game';
import { PlayerLookupResult, SAMPLE_PLAYERS_DIRECTORY } from '../data/socialConfig';
import { lookupPlayerById } from '../services/cloudSync';
import { soundService } from '../services/sound';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import { Users, Droplet, UserPlus, Copy, Check, Search, Gift, Trash2, Loader2, X, Mail } from 'lucide-react';

interface FriendsModalProps {
  currentUserId: string;
  playerCoins: number;
  friends: Friend[];
  sentFriendRequestIds: string[];
  onHelpFriend: (friendUid: string) => void;
  onVisitFriend: (friendUid: string) => void;
  onSendFriendRequest: (target: {
    userId: string;
    name: string;
    level: number;
    avatar?: string;
    avatarConfig?: AvatarConfig;
  }) => { ok: boolean; reason?: string };
  onRemoveFriend: (friendUid: string) => boolean;
  onSendGift: (friendUid: string, coinsAmount: number, note?: string) => { ok: boolean; reason?: string };
  onOpenMailbox: () => void;
  unreadMailCount: number;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const FriendsModal: React.FC<FriendsModalProps> = ({
  currentUserId,
  playerCoins,
  friends,
  sentFriendRequestIds,
  onHelpFriend,
  onVisitFriend,
  onSendFriendRequest,
  onRemoveFriend,
  onSendGift,
  onOpenMailbox,
  unreadMailCount,
  onShowToast,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [searching, setSearching] = useState(false);
  const [preview, setPreview] = useState<PlayerLookupResult | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [giftTarget, setGiftTarget] = useState<Friend | null>(null);
  const [giftCoins, setGiftCoins] = useState<number>(50);
  const [giftNote, setGiftNote] = useState<string>('');
  const [confirmRemove, setConfirmRemove] = useState<Friend | null>(null);

  const handleCopyId = async () => {
    soundService.playClick();
    try {
      await navigator.clipboard.writeText(currentUserId);
      setCopied(true);
      onShowToast(`Đã sao chép ID: ${currentUserId}`, 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = currentUserId;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      onShowToast(`Đã sao chép ID: ${currentUserId}`, 'success');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSearch = async () => {
    soundService.playClick();
    const clean = searchId.trim();
    setPreview(null);
    setSearchError(null);
    if (!clean) {
      setSearchError('Vui lòng nhập ID bạn bè (VD: 10C8_MinhAnh).');
      return;
    }
    if (clean.toLowerCase() === currentUserId.toLowerCase()) {
      setSearchError('Bạn không thể tự nhập ID của chính mình!');
      return;
    }
    const alreadyFriend = friends.some(
      f => (f.userId || f.uid).toLowerCase() === clean.toLowerCase()
    );
    if (alreadyFriend) {
      setSearchError('Người chơi này đã có trong danh sách bạn bè của bạn.');
      return;
    }

    setSearching(true);
    const res = await lookupPlayerById(clean);
    setSearching(false);

    if (res.found) {
      setPreview(res);
      return;
    }

    // Fallback to offline sample classmate directory for easy local testing
    const sampleMatch = SAMPLE_PLAYERS_DIRECTORY.find(
      p => p.userId.toLowerCase() === clean.toLowerCase()
    );
    if (sampleMatch) {
      setPreview({
        found: true,
        online: res.online,
        isSample: true,
        userId: sampleMatch.userId,
        name: sampleMatch.name,
        level: sampleMatch.level,
        avatar: sampleMatch.avatar,
        avatarConfig: sampleMatch.avatarConfig,
      });
      return;
    }

    setSearchError('Không tìm thấy người chơi có ID này!');
    onShowToast('Không tìm thấy người chơi có ID này!', 'error');
  };

  const isRequestSent = (id: string) =>
    sentFriendRequestIds.some(s => s.toLowerCase() === id.toLowerCase());

  const handleSendReq = (target: PlayerLookupResult) => {
    if (!target.found) return;
    soundService.playClick();
    const res = onSendFriendRequest({
      userId: target.userId,
      name: target.name || target.userId,
      level: target.level ?? 1,
      avatar: target.avatar,
      avatarConfig: target.avatarConfig,
    });
    if (res.ok) {
      soundService.playCoin();
      onShowToast(`Đã gửi lời mời kết bạn tới ${target.name || target.userId}!`, 'success');
    } else {
      onShowToast(res.reason ?? 'Không thể gửi lời mời!', 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4">
      <div className="bg-[#fffaf0] rounded-3xl p-4 sm:p-5 max-w-2xl w-full shadow-2xl border-4 border-emerald-700 animate-fade-in flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-emerald-200">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 border-2 border-emerald-700 flex items-center justify-center shrink-0">
              <Users className="text-emerald-800" size={22} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-emerald-950 truncate">Danh Sách Bạn Bè</h2>
              <p className="text-[11px] font-bold text-emerald-700 truncate">
                Kết bạn 2 chiều qua ID &amp; Hòm thư học sinh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onOpenMailbox();
              }}
              className="relative px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-700 text-amber-950 text-xs font-black flex items-center gap-1 transition"
            >
              <Mail size={14} />
              <span className="hidden sm:inline">Hòm thư</span>
              {unreadMailCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black border border-white flex items-center justify-center">
                  {unreadMailCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-900 flex items-center justify-center font-black"
              aria-label="Đóng"
            >
              <X size={16} strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* My ID Banner with Copy Button */}
        <div className="mt-3 bg-emerald-50 border-2 border-emerald-400 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-bold text-emerald-800">ID của tôi:</span>
            <code className="px-2 py-0.5 rounded-lg bg-white border border-emerald-500 text-emerald-950 text-xs sm:text-sm font-black tracking-wide truncate max-w-[190px] sm:max-w-xs">
              {currentUserId}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopyId}
            className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 flex items-center gap-1 transition active:translate-y-0.5 ${
              copied
                ? 'bg-emerald-600 text-white border-emerald-900'
                : 'bg-white hover:bg-emerald-100 text-emerald-900 border-emerald-600'
            }`}
          >
            {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} />}
            {copied ? 'Đã sao chép' : 'Sao chép ID'}
          </button>
        </div>

        {/* Search & Add Friend by ID Bar */}
        <div className="mt-3 bg-white border-2 border-amber-300 rounded-2xl p-3">
          <div className="text-[11px] font-black text-amber-950 mb-1.5 flex items-center gap-1">
            <Search size={13} className="text-emerald-700" /> Kết bạn qua ID
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={searchId}
              onChange={e => {
                setSearchId(e.target.value);
                if (searchError) setSearchError(null);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') void handleSearch();
              }}
              placeholder="Nhập ID bạn bè (VD: 10C8_MinhAnh)"
              className="flex-1 min-w-0 bg-amber-50/70 border-2 border-amber-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:border-emerald-600"
            />
            <button
              type="button"
              disabled={searching}
              onClick={() => void handleSearch()}
              className="shrink-0 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-xs px-3.5 py-2 rounded-xl border-2 border-emerald-950 shadow-[0_2px_0_#064e3b] flex items-center gap-1 active:translate-y-0.5 transition"
            >
              {searching ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
              <span>Tìm &amp; Gửi lời mời</span>
            </button>
          </div>

          {/* Quick Sample IDs helper chip strip for offline testing */}
          <div className="mt-2 flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold text-amber-800">Thử nhanh:</span>
            {SAMPLE_PLAYERS_DIRECTORY.slice(0, 3).map(s => (
              <button
                key={s.userId}
                type="button"
                onClick={() => {
                  setSearchId(s.userId);
                  setSearchError(null);
                }}
                className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-400 transition"
              >
                {s.userId}
              </button>
            ))}
          </div>

          {searchError && (
            <p className="mt-2 text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
              {searchError}
            </p>
          )}

          {preview && (
            <div className="mt-2.5 bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-2.5 flex items-center justify-between gap-2 flex-wrap animate-fade-in">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 border-2 border-emerald-700 overflow-hidden flex items-center justify-center shrink-0">
                  {preview.avatarConfig ? (
                    <FarmerAvatarSvg config={preview.avatarConfig} headOnly className="w-full h-full" />
                  ) : (
                    <span className="text-2xl">{preview.avatar || '🧑‍🌾'}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black text-emerald-950 truncate flex items-center gap-1.5">
                    {preview.name}
                    <span className="text-[10px] bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded-full font-black">
                      Lv.{preview.level ?? 1}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-emerald-700 truncate">
                    ID: {preview.userId} {preview.isSample ? '· (Bạn mẫu offline)' : '· (Google Sheets)'}
                  </div>
                </div>
              </div>

              {isRequestSent(preview.userId) ? (
                <span className="px-3 py-1.5 rounded-xl bg-amber-200 text-amber-950 text-xs font-black border border-amber-500">
                  Đã gửi lời mời
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSendReq(preview)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black border-2 border-emerald-950 shadow-[0_2px_0_#064e3b] flex items-center gap-1 active:translate-y-0.5 transition"
                >
                  <UserPlus size={14} /> Gửi lời mời kết bạn
                </button>
              )}
            </div>
          )}
        </div>

        {/* Friends List */}
        <div className="mt-3 flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-2.5">
          {friends.length === 0 ? (
            <div className="text-center py-8 text-amber-900/70 font-bold text-sm bg-white rounded-2xl border-2 border-dashed border-amber-300">
              Chưa có bạn bè nào. Hãy nhập ID bạn cùng lớp để gửi lời mời nhé!
            </div>
          ) : (
            friends.map(friend => {
              const fid = friend.userId || friend.uid;
              return (
                <div
                  key={fid}
                  className="bg-white border-2 border-emerald-200 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-sm hover:border-emerald-400 transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center shadow-inner border-2 border-emerald-600 overflow-hidden shrink-0">
                      {friend.avatarConfig ? (
                        <FarmerAvatarSvg config={friend.avatarConfig} headOnly className="w-full h-full" />
                      ) : (
                        <span className="text-2xl">{friend.avatar}</span>
                      )}
                      {friend.isOnline && (
                        <div className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-black text-emerald-950 text-sm flex items-center gap-1.5 flex-wrap">
                        <span className="truncate">{friend.name}</span>
                        <span className="text-[10px] bg-amber-100 text-amber-900 font-black px-1.5 py-0.5 rounded-full border border-amber-300">
                          Lv.{friend.level}
                        </span>
                      </h4>
                      <p className="text-[11px] font-bold text-emerald-700 truncate">
                        ID: {fid} · <span className="text-stone-500 font-medium">{friend.lastActive}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onVisitFriend(friend.uid);
                      }}
                      className="bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl shadow transition"
                    >
                      Thăm nhà
                    </button>

                    {!friend.helpedToday ? (
                      <button
                        type="button"
                        onClick={() => {
                          onHelpFriend(friend.uid);
                          soundService.playWater();
                          onShowToast(`Đã tưới giúp ${friend.name} (+20 🪙)!`, 'success');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl shadow flex items-center gap-1 transition"
                      >
                        <Droplet size={12} /> Tưới giúp
                      </button>
                    ) : (
                      <span className="text-[11px] font-black text-stone-500 px-2.5 py-1.5 bg-stone-200 rounded-xl">
                        Đã giúp
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setGiftTarget(friend);
                        setGiftCoins(50);
                        setGiftNote('');
                      }}
                      className="bg-amber-400 hover:bg-amber-500 text-amber-950 text-[11px] font-black px-2.5 py-1.5 rounded-xl border border-amber-800 flex items-center gap-1 transition"
                    >
                      <Gift size={12} /> Tặng quà
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setConfirmRemove(friend);
                      }}
                      title="Xóa bạn"
                      className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-1.5 rounded-xl border border-rose-300 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Gift / Trade Dialog */}
      {giftTarget && (
        <div
          className="fixed inset-0 bg-black/55 flex items-center justify-center z-[1100] p-4"
          onClick={() => setGiftTarget(null)}
        >
          <div
            className="bg-[#fffaf0] rounded-3xl p-5 max-w-sm w-full border-4 border-amber-800 shadow-2xl animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-amber-950 mb-1 flex items-center gap-1.5">
              <Gift size={18} className="text-rose-500" /> Tặng quà cho {giftTarget.name}
            </h3>
            <p className="text-xs font-bold text-amber-800 mb-3">
              Số vàng hiện có: <span className="text-amber-950 font-black">{playerCoins.toLocaleString()} 🪙</span>
            </p>
            <div className="flex gap-2 mb-3">
              {[0, 50, 100, 200].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setGiftCoins(amt)}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-black border-2 transition ${
                    giftCoins === amt
                      ? 'bg-amber-400 border-amber-900 text-amber-950'
                      : 'bg-white border-amber-300 text-amber-900'
                  }`}
                >
                  {amt === 0 ? 'Lời chúc' : `${amt}g`}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={giftNote}
              onChange={e => setGiftNote(e.target.value)}
              placeholder="Viết lời nhắn gửi bạn..."
              className="w-full bg-white border-2 border-amber-300 rounded-xl px-3 py-2 text-xs font-medium mb-3 focus:outline-none focus:border-emerald-600 resize-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGiftTarget(null)}
                className="flex-1 py-2 rounded-xl bg-stone-200 text-stone-800 text-xs font-black border-2 border-stone-400"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = onSendGift(giftTarget.uid, giftCoins, giftNote);
                  if (res.ok) {
                    soundService.playCoin();
                    onShowToast(`Đã gửi quà vào Hòm thư của ${giftTarget.name}!`, 'success');
                    setGiftTarget(null);
                  } else {
                    onShowToast(res.reason ?? 'Không thể gửi quà!', 'error');
                  }
                }}
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black border-2 border-emerald-950"
              >
                Gửi qua Hòm thư
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Friend Confirmation Modal */}
      {confirmRemove && (
        <div
          className="fixed inset-0 bg-black/55 flex items-center justify-center z-[1100] p-4"
          onClick={() => setConfirmRemove(null)}
        >
          <div
            className="bg-[#fffaf0] rounded-3xl p-5 max-w-xs w-full border-4 border-rose-700 shadow-2xl text-center animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-100 border-2 border-rose-600 flex items-center justify-center mb-2">
              <Trash2 className="text-rose-600" size={22} />
            </div>
            <h3 className="text-base font-black text-rose-950 mb-1">Xóa bạn bè?</h3>
            <p className="text-xs font-bold text-stone-700 mb-4">
              Bạn có chắc muốn xóa <span className="font-black text-rose-700">{confirmRemove.name}</span> khỏi danh sách?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemove(null)}
                className="flex-1 py-2 rounded-xl bg-stone-200 text-stone-800 text-xs font-black border-2 border-stone-400"
              >
                Giữ lại
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoveFriend(confirmRemove.uid);
                  onShowToast(`Đã xóa ${confirmRemove.name} khỏi danh sách bạn.`, 'info');
                  setConfirmRemove(null);
                }}
                className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-black border-2 border-rose-900"
              >
                Xóa bạn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
