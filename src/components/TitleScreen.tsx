import React from 'react';
import { Sprout, Volume2, VolumeX, Sparkles, Trophy } from 'lucide-react';
import { soundService } from '../services/sound';

interface TitleScreenProps {
  onStart: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart, muted, onToggleMute }) => {
  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-sky-400 via-emerald-300 to-amber-200 flex flex-col items-center justify-center p-4 overflow-hidden select-none">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]"></div>

      {/* Floating Clouds */}
      <div className="absolute top-12 left-10 text-5xl animate-pulse">☁️</div>
      <div className="absolute top-20 right-16 text-6xl animate-bounce">☁️</div>
      <div className="absolute bottom-16 left-1/4 text-4xl">🌻</div>
      <div className="absolute bottom-20 right-1/4 text-5xl">🌷</div>

      {/* Top Controls */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={onToggleMute}
          className="bg-white/80 hover:bg-white p-3 rounded-full shadow-lg transition transform hover:scale-105 text-emerald-700 flex items-center justify-center"
          title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          {muted ? <VolumeX size={24} /> : <Volume2 size={24} />}
        </button>
      </div>

      {/* Main Title Card */}
      <div className="relative z-10 bg-white/90 backdrop-blur-md border-4 border-emerald-600 rounded-3xl p-8 max-w-lg w-full shadow-2xl text-center transform transition animate-fade-in">
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-emerald-600 text-white p-4 rounded-full shadow-xl border-4 border-white">
          <Sprout size={48} className="animate-spin-slow" />
        </div>

        <div className="mt-6 mb-2">
          <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Trò chơi nông trại trực tuyến
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-black text-emerald-800 tracking-wide drop-shadow-sm font-sans mb-2">
          NÔNG TRẠI KÝ ỨC
        </h1>
        <p className="text-gray-600 text-sm md:text-base mb-6 font-medium">
          Trải nghiệm không gian đồng quê thanh bình, trồng cây, nuôi thú và kết bạn bốn phương thời Zing Me.
        </p>

        {/* Features Highlights */}
        <div className="grid grid-cols-3 gap-2 mb-8 text-xs font-bold text-gray-700">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex flex-col items-center">
            <span className="text-2xl mb-1">🌾</span>
            <span>Trồng trọt phong phú</span>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-col items-center">
            <span className="text-2xl mb-1">🐮</span>
            <span>Nuôi thú lấy sữa</span>
          </div>
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 flex flex-col items-center">
            <span className="text-2xl mb-1">🤝</span>
            <span>Chợ phiên giao lưu</span>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={() => {
            soundService.playClick();
            onStart();
          }}
          className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-black text-xl py-4 px-8 rounded-2xl shadow-xl transform active:scale-95 transition flex items-center justify-center gap-3 border-b-4 border-emerald-800"
        >
          <Sparkles className="animate-pulse" />
          VÀO NÔNG TRẠI NGAY
        </button>

        <div className="mt-4 text-xs text-gray-400">
          Phiên bản 1.0.0 · Tự động lưu tiến độ game
        </div>
      </div>
    </div>
  );
};
