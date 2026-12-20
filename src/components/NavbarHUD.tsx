import React, { useState, useEffect, useRef } from 'react';
import { AvatarConfig, EquippedOutfitState, UserProfile } from '../types/game';
import { Volume2, VolumeX, Shield, Trophy, Music, Pencil, Shirt } from 'lucide-react';
import { soundService } from '../services/sound';
import { ambientMusic } from '../services/ambientMusic';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';

interface NavbarHUDProps {
  profile: UserProfile;
  avatarConfig: AvatarConfig;
  equippedOutfit?: EquippedOutfitState;
  muted: boolean;
  claimableAchievements?: number;
  onToggleMute: () => void;
  onOpenAvatarEditor: () => void;
  onOpenWardrobe: () => void;
  onOpenLeaderboard: () => void;
  onOpenAdmin: () => void;
}

export const NavbarHUD: React.FC<NavbarHUDProps> = ({
  profile,
  avatarConfig,
  equippedOutfit,
  muted,
  claimableAchievements = 0,
  onToggleMute,
  onOpenAvatarEditor,
  onOpenWardrobe,
  onOpenLeaderboard,
  onOpenAdmin,
}) => {
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicState, setMusicState] = useState({
    enabled: ambientMusic.isEnabled(),
    volume: ambientMusic.getVolume(),
  });
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsub = ambientMusic.subscribe(setMusicState);
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setMusicOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => {
      unsub();
      document.removeEventListener('mousedown', onDocClick);
    };
  }, []);

  const xpNeeded = profile.level * 200;
  const xpPercent = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-2 sm:px-3 pt-1.5 sm:pt-2 pb-1 flex items-center justify-between gap-2 pointer-events-none">
      {/* Left Group: Avatar Pill + Compact Wardrobe Button */}
      <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 min-w-0 max-w-[56%] sm:max-w-none">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onOpenAvatarEditor();
          }}
          title="Bấm để chỉnh sửa khuôn mặt nhân vật"
          className="group flex items-center gap-1.5 sm:gap-2 bg-emerald-950/60 hover:bg-emerald-950/75 backdrop-blur-md text-white pl-1 pr-2.5 sm:pr-3 py-1 rounded-full border border-white/25 shadow-[0_3px_12px_rgba(0,0,0,0.22)] min-w-0 transition text-left cursor-pointer"
        >
          <div className="shrink-0 relative w-7 h-7 sm:w-9 sm:h-9 bg-amber-100 border border-amber-700/80 rounded-full flex items-center justify-center shadow-inner overflow-visible">
            <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
              <FarmerAvatarSvg config={avatarConfig} equippedOutfit={equippedOutfit} headOnly className="w-full h-full" />
            </div>
            <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white text-[8px] sm:text-[9px] font-black px-1 py-[1px] rounded-full border border-amber-950 leading-none">
              {profile.level}
            </span>
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-white text-emerald-800 border border-emerald-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
              <Pencil size={8} strokeWidth={3} />
            </span>
          </div>

          <div className="flex flex-col min-w-0 leading-none">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-black text-[11px] sm:text-xs tracking-wide truncate max-w-[70px] sm:max-w-[150px] drop-shadow">
                {profile.name}
              </span>
              {profile.isAdmin && (
                <span className="hidden md:inline-block bg-rose-500 text-white text-[8px] px-1.5 py-[1px] rounded-full font-mono border border-rose-800">
                  ADMIN
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-11 sm:w-24 bg-black/40 rounded-full h-1.5 sm:h-2 overflow-hidden border border-white/20">
                <div
                  className="progress-striped bg-gradient-to-r from-amber-300 to-yellow-200 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
              <span className="hidden sm:inline text-[9px] font-bold text-amber-200 tabular-nums">
                {profile.xp}/{xpNeeded}
              </span>
            </div>
          </div>
        </button>

        {/* Compact Wardrobe / Outfit Button */}
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onOpenWardrobe();
          }}
          title="Mở Tủ Đồ & Phối Đồ"
          className="shrink-0 h-7 sm:h-9 px-2 sm:px-2.5 rounded-full bg-gradient-to-b from-pink-400 to-rose-500 hover:brightness-105 text-white border border-rose-900/70 shadow-[0_2px_8px_rgba(0,0,0,0.22)] active:translate-y-0.5 transition flex items-center gap-1 text-[10px] sm:text-[11px] font-black whitespace-nowrap"
        >
          <Shirt className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.5} />
          <span className="hidden sm:inline">Tủ đồ</span>
        </button>
      </div>

      {/* Right Floating Pills: Currencies & Compact Controls */}
      <div className="pointer-events-auto shrink-0 flex items-center gap-1 sm:gap-1.5">
        {/* Coins Pill */}
        <div className="bg-amber-50/90 backdrop-blur-md border border-amber-700/45 rounded-full px-2 sm:px-2.5 py-1 flex items-center gap-1 shadow-[0_2px_8px_rgba(0,0,0,0.18)]">
          <span className="text-xs sm:text-sm leading-none">🪙</span>
          <span className="font-black text-amber-950 text-[11px] sm:text-xs tabular-nums">
            {profile.coins.toLocaleString()}
          </span>
        </div>

        {/* Gems Pill */}
        <div className="bg-sky-50/90 backdrop-blur-md border border-sky-700/40 rounded-full px-2 sm:px-2.5 py-1 flex items-center gap-1 shadow-[0_2px_8px_rgba(0,0,0,0.18)]">
          <span className="text-xs sm:text-sm leading-none">💎</span>
          <span className="font-black text-sky-950 text-[11px] sm:text-xs tabular-nums">
            {profile.gems.toLocaleString()}
          </span>
        </div>

        {/* Leaderboard Trophy */}
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onOpenLeaderboard();
          }}
          className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 text-amber-950 border border-amber-900/70 shadow-[0_2px_6px_rgba(0,0,0,0.22)] active:translate-y-0.5 transition flex items-center justify-center"
          title="Bảng Xếp Hạng & Thành tựu"
        >
          <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.5} />
          {claimableAchievements > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white animate-pulse" />
          )}
        </button>

        {/* Admin Button */}
        {profile.isAdmin && (
          <button
            onClick={() => {
              soundService.playClick();
              onOpenAdmin();
            }}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white border border-rose-900/70 shadow-[0_2px_6px_rgba(0,0,0,0.22)] active:translate-y-0.5 transition flex items-center justify-center"
            title="Quản trị viên"
          >
            <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        )}

        {/* Ambient Music Toggle + Compact Volume Slider Popover */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => {
              ambientMusic.unlock();
              setMusicOpen(v => !v);
            }}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full backdrop-blur-md border shadow-[0_2px_6px_rgba(0,0,0,0.22)] active:translate-y-0.5 transition flex items-center justify-center ${
              musicState.enabled
                ? 'bg-emerald-600/80 hover:bg-emerald-600 text-white border-emerald-200/60'
                : 'bg-slate-700/65 hover:bg-slate-700/80 text-white/75 border-white/20'
            }`}
            title="Nhạc nền môi trường"
          >
            <Music className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {musicOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#fffaf2]/96 backdrop-blur-md border-2 border-[#b59376] shadow-[0_10px_24px_rgba(92,64,45,0.28)] p-3 text-[#5c402d] animate-fade-in">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-black">Nhạc nền tự động</span>
                <button
                  type="button"
                  onClick={() => {
                    ambientMusic.unlock();
                    ambientMusic.setEnabled(!musicState.enabled);
                  }}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black border transition ${
                    musicState.enabled
                      ? 'bg-[#cfe3ca] border-[#668c5e] text-[#355230]'
                      : 'bg-[#efe6da] border-[#c2a082] text-[#7a543e]'
                  }`}
                >
                  {musicState.enabled ? 'Bật' : 'Tắt'}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold w-7">{Math.round(musicState.volume * 100)}%</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicState.volume * 100)}
                  onChange={e => {
                    ambientMusic.unlock();
                    const v = Number(e.target.value) / 100;
                    ambientMusic.setVolume(v);
                    if (v > 0 && !musicState.enabled) {
                      ambientMusic.setEnabled(true);
                    }
                  }}
                  className="flex-1 accent-[#8cb582] h-1.5 cursor-pointer"
                  aria-label="Âm lượng nhạc nền"
                />
              </div>
              <p className="text-[9.5px] font-bold text-[#8a6a52] mt-1.5 leading-snug">
                Tự đổi giai điệu theo Sáng · Hoàng hôn · Đêm · Phòng thú cưng.
              </p>
            </div>
          )}
        </div>

        {/* Sound FX Toggle */}
        <button
          onClick={onToggleMute}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-950/60 hover:bg-emerald-900/75 backdrop-blur-md text-white border border-white/25 shadow-[0_2px_6px_rgba(0,0,0,0.22)] active:translate-y-0.5 transition flex items-center justify-center"
          title={muted ? 'Bật hiệu ứng âm thanh' : 'Tắt hiệu ứng âm thanh'}
        >
          {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </button>
      </div>
    </header>
  );
};

