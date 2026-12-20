import React from 'react';
import { Friend } from '../types/game';
import { soundService } from '../services/sound';
import { Users, Droplet, Sparkles, UserPlus } from 'lucide-react';

interface FriendsModalProps {
  friends: Friend[];
  onHelpFriend: (friendUid: string) => void;
  onVisitFriend: (friendUid: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const FriendsModal: React.FC<FriendsModalProps> = ({
  friends,
  onHelpFriend,
  onVisitFriend,
  onShowToast,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl border-4 border-emerald-600 animate-fade-in flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b">
          <div className="flex items-center gap-2">
            <Users className="text-emerald-700" size={28} />
            <h2 className="text-xl font-black text-emerald-900">Danh Sách Bạn Bè</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-black text-lg p-1">
            ✕
          </button>
        </div>

        {/* Add Friend Bar */}
        <div className="my-4 flex gap-2">
          <input
            type="text"
            placeholder="Nhập tên hoặc mã ID bạn bè..."
            className="flex-1 bg-gray-50 border border-gray-300 rounded-2xl px-4 py-2 text-sm font-medium focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={() => {
              soundService.playClick();
              onShowToast('Đã gửi lời mời kết bạn!', 'success');
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-2xl shadow flex items-center gap-1"
          >
            <UserPlus size={16} /> Kết bạn
          </button>
        </div>

        {/* Friends List */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
          {friends.map(friend => (
            <div
              key={friend.uid}
              className="bg-gray-50 border-2 border-emerald-100 rounded-2xl p-4 flex items-center justify-between shadow-sm hover:border-emerald-300 transition"
            >
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 bg-emerald-200 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white">
                  {friend.avatar}
                  {friend.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-emerald-900 flex items-center gap-2">
                    {friend.name}
                    <span className="text-[10px] bg-amber-100 text-amber-800 font-black px-1.5 py-0.5 rounded-full">
                      Cấp {friend.level}
                    </span>
                  </h4>
                  <p className="text-xs text-gray-500">{friend.lastActive}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    soundService.playClick();
                    onVisitFriend(friend.uid);
                  }}
                  className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold px-3 py-2 rounded-xl shadow transition"
                >
                  Ghé thăm
                </button>

                {!friend.helpedToday ? (
                  <button
                    onClick={() => {
                      onHelpFriend(friend.uid);
                      soundService.playWater();
                      onShowToast(`Đã giúp ${friend.name} chăm sóc nông trại (+20 🪙)!`, 'success');
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl shadow flex items-center gap-1 transition"
                  >
                    <Droplet size={14} /> Giúp đỡ
                  </button>
                ) : (
                  <span className="text-xs font-bold text-gray-400 px-3 py-2 bg-gray-200 rounded-xl">
                    Đã giúp
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
