import React from 'react';
import { soundService } from '../services/sound';
import { Shield, Coins, Sparkles, TrendingUp, RefreshCw, Wand2, CalendarHeart } from 'lucide-react';

interface AdminModalProps {
  onAddCoins: (amount: number) => void;
  onAddGems: (amount: number) => void;
  onAddLevel: () => void;
  onCycleWeeklyEvent?: () => void;
  onTriggerMiniEvent?: () => void;
  onOpenEvents?: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  onAddCoins,
  onAddGems,
  onAddLevel,
  onCycleWeeklyEvent,
  onTriggerMiniEvent,
  onOpenEvents,
  onShowToast,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-4 border-rose-600 animate-fade-in">
        <div className="flex items-center justify-between pb-4 border-b mb-4">
          <div className="flex items-center gap-2">
            <Shield className="text-rose-600" size={28} />
            <h2 className="text-xl font-black text-rose-900">Bảng Quản Trị Hệ Thống</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-black text-lg p-1">
            ✕
          </button>
        </div>

        <p className="text-xs text-gray-600 mb-6">
          Công cụ dành cho quản trị viên kiểm thử tính năng và tài nguyên nông trại.
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => {
              onAddCoins(10000);
              soundService.playCoin();
              onShowToast('Đã thêm 10,000 vàng vào tài khoản!', 'success');
            }}
            className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm py-3 px-4 rounded-2xl shadow flex items-center justify-center gap-2 transition"
          >
            <Coins size={18} /> Cộng 10,000 Vàng 🪙
          </button>

          <button
            onClick={() => {
              onAddGems(100);
              soundService.playLevelUp();
              onShowToast('Đã thêm 100 ngọc vào tài khoản!', 'success');
            }}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm py-3 px-4 rounded-2xl shadow flex items-center justify-center gap-2 transition"
          >
            <Sparkles size={18} /> Cộng 100 Ngọc 💎
          </button>

          <button
            onClick={() => {
              onAddLevel();
              soundService.playLevelUp();
              onShowToast('Đã tăng 1 cấp độ nông trại!', 'success');
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 px-4 rounded-2xl shadow flex items-center justify-center gap-2 transition"
          >
            <TrendingUp size={18} /> Tăng 1 Cấp Độ 🌾
          </button>

          <div className="border-t pt-3 mt-1 flex flex-col gap-2.5">
            {onOpenEvents && (
              <button
                onClick={() => {
                  soundService.playClick();
                  onClose();
                  onOpenEvents();
                }}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-2.5 px-4 rounded-2xl shadow flex items-center justify-center gap-2 transition"
              >
                <CalendarHeart size={18} /> Xem thử Lễ Hội Cuối Tuần 🎪
              </button>
            )}
            {onCycleWeeklyEvent && (
              <button
                onClick={() => {
                  soundService.playClick();
                  onCycleWeeklyEvent();
                }}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm py-2.5 px-4 rounded-2xl shadow flex items-center justify-center gap-2 transition"
              >
                <RefreshCw size={18} /> Đổi sự kiện tuần thử 🔄
              </button>
            )}
            {onTriggerMiniEvent && (
              <button
                onClick={() => {
                  soundService.playLevelUp();
                  onTriggerMiniEvent();
                  onClose();
                }}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm py-2.5 px-4 rounded-2xl shadow flex items-center justify-center gap-2 transition"
              >
                <Wand2 size={18} /> Gọi sự kiện bất ngờ ngẫu nhiên ✨
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
