import React, { useState } from 'react';
import { Friend, MailItemPayload } from '../types/game';
import { soundService } from '../services/sound';
import { Mail, Send, X } from 'lucide-react';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';

interface InviteFriendPickerProps {
  title: string;
  defaultMessage: string;
  payload: MailItemPayload;
  friends: Friend[];
  onSendInvite: (
    toId: string,
    toName: string,
    title: string,
    content: string,
    payload: MailItemPayload
  ) => { ok: boolean; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const InviteFriendPicker: React.FC<InviteFriendPickerProps> = ({
  title,
  defaultMessage,
  payload,
  friends,
  onSendInvite,
  onShowToast,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    friends[0] ? friends[0].userId || friends[0].uid : ''
  );
  const [customId, setCustomId] = useState<string>('');
  const [note, setNote] = useState<string>(defaultMessage);

  const handleSend = () => {
    const targetId = customId.trim() || selectedId.trim();
    const matched = friends.find(f => (f.userId || f.uid) === targetId);
    const targetName = matched?.name || targetId;
    const res = onSendInvite(targetId, targetName, title, note.trim() || defaultMessage, payload);
    if (res.ok) {
      soundService.playCoin();
      onShowToast(`Đã gửi lời mời vào Hòm thư của ${targetName}!`, 'success');
      onClose();
    } else {
      onShowToast(res.reason ?? 'Không thể gửi lời mời!', 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-[1100] p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#fffaf0] rounded-3xl max-w-md w-full border-4 border-amber-900 shadow-2xl overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="bg-gradient-to-b from-emerald-500 to-emerald-700 px-4 py-3 border-b-2 border-amber-900 flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
            <Mail size={18} /> Mời bạn qua Hòm thư
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-rose-500 text-white border border-rose-900 flex items-center justify-center font-black"
          >
            <X size={15} />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-2.5">
            <div className="text-xs font-black text-amber-950">{title}</div>
            {payload.rewardHint && (
              <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
                🎁 Phần thưởng dự kiến: {payload.rewardHint}
              </div>
            )}
          </div>

          {friends.length > 0 && (
            <div>
              <label className="text-[11px] font-black text-amber-900 block mb-1.5">
                Chọn bạn trong danh sách:
              </label>
              <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
                {friends.map(f => {
                  const fid = f.userId || f.uid;
                  const active = !customId.trim() && selectedId === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => {
                        setCustomId('');
                        setSelectedId(fid);
                      }}
                      className={`flex items-center gap-2 p-2 rounded-xl border-2 text-left transition ${
                        active
                          ? 'bg-emerald-100 border-emerald-600'
                          : 'bg-white border-amber-200 hover:bg-amber-50'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-500 overflow-hidden flex items-center justify-center shrink-0">
                        {f.avatarConfig ? (
                          <FarmerAvatarSvg config={f.avatarConfig} headOnly className="w-full h-full" />
                        ) : (
                          <span className="text-base">{f.avatar}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black text-amber-950 truncate">{f.name}</div>
                        <div className="text-[10px] font-bold text-amber-700 truncate">
                          ID: {fid} · Cấp {f.level}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-black text-amber-900 block mb-1">
              Hoặc nhập ID bạn bè khác:
            </label>
            <input
              type="text"
              value={customId}
              onChange={e => setCustomId(e.target.value)}
              placeholder="VD: 10C8_MinhAnh"
              className="w-full bg-white border-2 border-amber-300 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-black text-amber-900 block mb-1">
              Lời nhắn kèm theo:
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={e => setNote(e.target.value)}
              className="w-full bg-white border-2 border-amber-300 rounded-xl px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-emerald-500 resize-none"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl bg-stone-200 text-stone-800 text-xs font-black border-2 border-stone-400"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSend}
              className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black border-2 border-emerald-950 shadow-[0_2px_0_#064e3b] flex items-center justify-center gap-1"
            >
              <Send size={13} /> Gửi lời mời
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
