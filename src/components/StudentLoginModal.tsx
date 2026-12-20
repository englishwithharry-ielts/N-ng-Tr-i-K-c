import React, { useState } from 'react';
import { Sprout, User, IdCard, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { soundService } from '../services/sound';

interface StudentLoginModalProps {
  muted: boolean;
  isLoading?: boolean;
  onToggleMute: () => void;
  onLogin: (userId: string, name: string) => void;
  onPlayGuest: () => void;
}

export const StudentLoginModal: React.FC<StudentLoginModalProps> = ({
  muted,
  isLoading = false,
  onToggleMute,
  onLogin,
  onPlayGuest,
}) => {
  const [userId, setUserId] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = userId.trim();
    const trimmedName = name.trim();
    if (!trimmedId) {
      setError('Vui lòng nhập Mã học sinh để lưu tiến độ!');
      return;
    }
    setError('');
    soundService.playClick();
    onLogin(trimmedId, trimmedName || trimmedId);
  };

  return (
    <div
      className="relative w-full h-screen flex flex-col items-center justify-center p-4 overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(180deg, #52b8ea 0%, #8ed8f8 34%, #d9f3ff 46%, #6ccf52 46.5%, #55ba3d 74%, #3f992c 100%)',
      }}
    >
      {/* Sound toggle */}
      <button
        type="button"
        onClick={onToggleMute}
        className="absolute top-4 right-4 z-20 bg-white/90 hover:bg-white p-2.5 rounded-full shadow-lg border-2 border-amber-800 text-amber-900 transition active:translate-y-0.5"
        title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
      >
        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>

      {/* Subtle Clouds */}
      <div className="absolute top-[10%] left-0 animate-cloud-slow pointer-events-none">
        <svg width="130" height="48" viewBox="0 0 130 48">
          <path d="M22 40 H108 C122 40 124 22 108 20 C106 8 88 2 76 12 C66 -2 40 2 36 18 C16 14 8 40 22 40 Z" fill="rgba(255,255,255,0.9)" />
        </svg>
      </div>
      <div className="absolute top-[22%] left-0 animate-cloud-med pointer-events-none" style={{ animationDelay: '-18s' }}>
        <svg width="102" height="38" viewBox="0 0 130 48">
          <path d="M22 40 H108 C122 40 124 22 108 20 C106 8 88 2 76 12 C66 -2 40 2 36 18 C16 14 8 40 22 40 Z" fill="rgba(255,255,255,0.78)" />
        </svg>
      </div>

      {/* Compact Student Entry Card */}
      <div className="relative z-10 bg-amber-50/98 border-4 border-amber-800 rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-[0_8px_0_rgba(69,26,3,0.45)] animate-fade-in">
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-16 h-16 bg-emerald-500 border-4 border-amber-800 rounded-2xl flex items-center justify-center text-white shadow-[0_4px_0_#065f46] mb-3">
            <Sprout size={34} />
          </div>
          <h1 className="text-2xl font-black text-amber-950 tracking-wide">
            NÔNG TRẠI KÝ ỨC
          </h1>
          <p className="text-xs font-bold text-amber-800 mt-1">
            Nhập mã học sinh để tải & lưu nông trại tự động
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-black text-amber-950 mb-1 flex items-center gap-1.5">
              <IdCard size={14} className="text-amber-700" /> Mã học sinh <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ví dụ: HS001 hoặc 10A1_An"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-amber-600 focus:border-emerald-600 focus:outline-none text-sm font-bold text-amber-950 placeholder:text-amber-400"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-black text-amber-950 mb-1 flex items-center gap-1.5">
              <User size={14} className="text-amber-700" /> Tên học sinh
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Minh An"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-amber-600 focus:border-emerald-600 focus:outline-none text-sm font-bold text-amber-950 placeholder:text-amber-400"
            />
          </div>

          {error && (
            <div className="text-xs font-bold text-rose-700 bg-rose-100 border border-rose-300 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 disabled:opacity-60 text-white font-black text-base py-3 rounded-2xl border-3 border-emerald-900 shadow-[0_4px_0_#064e3b] active:translate-y-0.5 flex items-center justify-center gap-2 transition"
          >
            {isLoading ? (
              <>
                <Sparkles size={18} className="animate-spin" /> Đang tải dữ liệu...
              </>
            ) : (
              <>
                <Play size={18} fill="currentColor" /> Bắt đầu chơi
              </>
            )}
          </button>
        </form>

        <div className="mt-3.5 pt-3 border-t-2 border-amber-200 flex justify-center">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              soundService.playClick();
              onPlayGuest();
            }}
            className="text-xs font-black text-amber-800 hover:text-amber-950 underline underline-offset-2 py-1 px-2 rounded-lg transition"
          >
            Chơi thử (chỉ lưu trên máy này)
          </button>
        </div>
      </div>
    </div>
  );
};
