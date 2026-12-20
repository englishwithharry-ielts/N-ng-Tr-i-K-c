import React from 'react';
import { Smartphone } from 'lucide-react';
import { soundService } from '../services/sound';

interface LandscapeGuardProps {
  onDismiss: () => void;
}

export const LandscapeGuard: React.FC<LandscapeGuardProps> = ({ onDismiss }) => {
  return (
    <div
      className="landscape-guard fixed inset-0 z-[1200] flex-col items-center justify-center p-6 text-center select-none"
      style={{
        background: 'linear-gradient(160deg, rgba(20, 83, 45, 0.96) 0%, rgba(15, 58, 34, 0.97) 55%, rgba(69, 26, 3, 0.95) 100%)',
        backdropFilter: 'blur(10px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Khuyên xoay ngang màn hình"
    >
      <div className="max-w-xs w-full bg-[#fffaf0] border-4 border-amber-800 rounded-3xl p-6 shadow-[0_8px_0_rgba(69,26,3,0.65)] animate-fade-in">
        {/* Animated Rotate Phone Icon */}
        <div className="mx-auto mb-4 w-24 h-24 rounded-2xl bg-gradient-to-b from-amber-100 to-amber-200 border-2 border-amber-600 flex items-center justify-center relative shadow-inner">
          <div className="animate-phone-rotate flex items-center justify-center text-emerald-800">
            <Smartphone size={48} strokeWidth={2.2} />
          </div>
          <span
            className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-400 border-2 border-amber-900 flex items-center justify-center text-sm shadow"
            aria-hidden="true"
          >
            🔄
          </span>
        </div>

        <h2 className="text-lg font-black text-amber-950 mb-2 leading-snug">
          Nông Trại Ký Ức
        </h2>

        <p className="text-sm font-bold text-amber-900 leading-relaxed mb-5">
          Vui lòng xoay ngang điện thoại để trải nghiệm Nông Trại Ký Ức đẹp nhất!
        </p>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onDismiss();
          }}
          className="px-4 py-2 rounded-full bg-amber-200/90 hover:bg-amber-300 text-amber-950 text-xs font-black border-2 border-amber-700 shadow-[0_2px_0_#78350f] active:translate-y-0.5 transition cursor-pointer"
        >
          Vẫn chơi dọc
        </button>
      </div>
    </div>
  );
};
