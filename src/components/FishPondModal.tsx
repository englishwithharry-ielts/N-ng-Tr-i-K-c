import React, { useEffect, useState } from 'react';
import { FeedTypeId, PondFish } from '../types/game';
import { FISH_CONFIG, POND_UNLOCK_LEVEL, RARITY_BADGES } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { QuickFeedShopModal } from './QuickFeedShopModal';
import { ArrowLeft, Coins, Gem, Plus, Sparkles, Gift, Lock, Clock, X, Droplets, AlertCircle } from 'lucide-react';

interface FishPondModalProps {
  fishPond: PondFish[];
  feedInventory: Record<string, number>;
  playerLevel: number;
  playerCoins: number;
  playerGems?: number;
  onBuyFish: (fishId: string) => boolean;
  onCollectFish: (fishInstanceId: string) => { fishName: string; icon: string; coins: number; xp: number; gems?: number } | null;
  onFeedPond: () => { ok: boolean; reason?: string; boostedCount: number };
  onBuyFeed: (
    feedId: FeedTypeId | string,
    payWith: 'coins' | 'gems'
  ) => { ok: boolean; added: number; name?: string; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

const MAX_FISH = 6;

const SWIM_PATHS = [
  { left: '26%', top: '44%', anim: 'animate-zone-fish-lr', delay: '0s' },
  { left: '66%', top: '52%', anim: 'animate-zone-fish-rl', delay: '-2.5s' },
  { left: '38%', top: '66%', anim: 'animate-zone-fish-lr', delay: '-5.2s' },
  { left: '62%', top: '34%', anim: 'animate-zone-fish-rl', delay: '-1.8s' },
  { left: '22%', top: '60%', anim: 'animate-zone-fish-lr', delay: '-7.0s' },
  { left: '52%', top: '50%', anim: 'animate-zone-fish-rl', delay: '-4.2s' },
];

// Soft Digital Cartoon 2.5D Fish & Turtle Sprites (colored outlines, glossy scales, flowing fins, NO stiff whiskers)
const DetailedFishSVG: React.FC<{ fishId: string; bodyColor: string; finColor: string }> = ({
  fishId,
  bodyColor,
  finColor,
}) => {
  const gradId = `fishBody_${fishId}`;
  const finGradId = `fishFin_${fishId}`;

  if (fishId === 'golden_turtle') {
    return (
      <g>
        <defs>
          <radialGradient id="turtleShellGrad" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fff18a" />
            <stop offset="52%" stopColor="#e8b82d" />
            <stop offset="100%" stopColor="#b07b16" />
          </radialGradient>
          <linearGradient id="turtleSkinGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#72d17d" />
            <stop offset="100%" stopColor="#358f49" />
          </linearGradient>
        </defs>
        {/* Soft underwater shadow */}
        <ellipse cx="0" cy="19" rx="34" ry="13" fill="rgba(8,76,94,0.28)" />
        {/* Smooth rounded flippers */}
        <ellipse cx="-21" cy="-18" rx="14" ry="7.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(-28 -21 -18)" />
        <ellipse cx="-21" cy="17" rx="14" ry="7.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(28 -21 17)" />
        <ellipse cx="18" cy="-20" rx="16" ry="8.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(24 18 -20)" />
        <ellipse cx="18" cy="19" rx="16" ry="8.5" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.6" transform="rotate(-24 18 19)" />
        {/* Little rounded tail */}
        <path d="M-31 0 Q-40 -5 -44 0 Q-40 5 -31 0 Z" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.4" />
        {/* Gentle head */}
        <ellipse cx="38" cy="0" rx="13.5" ry="10.8" fill="url(#turtleSkinGrad)" stroke="#2c733a" strokeWidth="1.7" />
        <circle cx="42.5" cy="-4" r="2.8" fill="#1e2f23" />
        <circle cx="43.5" cy="-5" r="1.1" fill="#fff" />
        <path d="M45 3.5 Q41 6 37 3.5" stroke="#235c2e" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        {/* Glossy Golden Shell */}
        <ellipse cx="0" cy="0" rx="31" ry="23" fill="url(#turtleShellGrad)" stroke="#9b6a14" strokeWidth="2" />
        <path d="M-15 -10 L0 -17 L15 -10 L15 10 L0 17 L-15 10 Z" fill="none" stroke="#fff29b" strokeWidth="2.1" opacity="0.85" />
        <path d="M-28 0 H28 M0 -21 V21" stroke="#fff5b8" strokeWidth="1.6" opacity="0.55" />
        <ellipse cx="-9" cy="-8" rx="13" ry="5.5" fill="#ffffff" opacity="0.45" />
      </g>
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={finColor} />
          <stop offset="45%" stopColor={bodyColor} />
          <stop offset="100%" stopColor={bodyColor} stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={finGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="55%" stopColor={finColor} stopOpacity="0.92" />
          <stop offset="100%" stopColor={bodyColor} stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {/* Soft underwater shadow */}
      <ellipse cx="0" cy="21" rx="32" ry="10" fill="rgba(8,76,94,0.24)" />

      {/* Flowing curved tail fin */}
      <path
        d="M-24 0 C-40 -14 -52 -20 -51 -2 C-47 0 -47 0 -51 2 C-52 20 -40 14 -24 0 Z"
        fill={`url(#${finGradId})`}
        stroke={bodyColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
        opacity="0.94"
      />
      {/* Graceful curved pectoral fins */}
      <path
        d="M-2 -14 C-6 -28 8 -30 10 -15 Z"
        fill={`url(#${finGradId})`}
        stroke={bodyColor}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M-2 14 C-6 28 8 30 10 15 Z"
        fill={`url(#${finGradId})`}
        stroke={bodyColor}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* Rounded streamlined fish body */}
      <ellipse cx="3" cy="0" rx="33" ry="18.5" fill={`url(#${gradId})`} stroke={bodyColor} strokeWidth="1.8" />

      {/* Subtle Koi calico markings */}
      {fishId === 'koi' && (
        <>
          <ellipse cx="-8" cy="-4" rx="12" ry="8" fill="#fffaf7" opacity="0.92" />
          <ellipse cx="14" cy="4" rx="9" ry="5.8" fill="#ff7383" opacity="0.8" />
          <ellipse cx="-18" cy="5" rx="6" ry="4" fill="#3a4556" opacity="0.55" />
        </>
      )}

      {/* Subtle golden ridge crest for dragon_carp (soft curves, no long stiff whiskers!) */}
      {fishId === 'dragon_carp' && (
        <path
          d="M-16 -7 Q0 -14 16 -7 M-12 7 Q2 13 15 6"
          stroke="#fff39b"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          opacity="0.88"
        />
      )}

      {/* Glossy scale shimmer arcs */}
      <g fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.42" strokeLinecap="round">
        <path d="M-12 -5 Q-7 0 -12 5" />
        <path d="M-3 -7 Q2 -1 -3 5" />
        <path d="M5 -6 Q10 0 5 6" />
      </g>

      {/* Top-down specular highlight */}
      <ellipse cx="5" cy="-9" rx="18" ry="4.6" fill="#ffffff" opacity="0.48" />

      {/* Soft curved gill line */}
      <path d="M16 -8.5 Q11 0 16 8.5" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.45" />

      {/* Adorable glossy rounded eye */}
      <circle cx="24" cy="-4.5" r="4.4" fill="#ffffff" opacity="0.95" />
      <circle cx="25.2" cy="-4.5" r="2.4" fill="#1e2d38" />
      <circle cx="26.1" cy="-5.6" r="0.95" fill="#ffffff" />
    </g>
  );
};

export const FishPondModal: React.FC<FishPondModalProps> = ({
  fishPond,
  feedInventory,
  playerLevel,
  playerCoins,
  playerGems = 0,
  onBuyFish,
  onCollectFish,
  onFeedPond,
  onBuyFeed,
  onShowToast,
  onClose,
}) => {
  const [, setTick] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showBuyDrawer, setShowBuyDrawer] = useState(false);
  const [showFeedShop, setShowFeedShop] = useState(false);
  const [ripples, setRipples] = useState<Array<{ id: number; left: string; top: string }>>([]);
  const [sparkles, setSparkles] = useState<Array<{ id: number; left: string; top: string }>>([]);

  useEffect(() => {
    const id = window.setInterval(() => setTick(t => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isUnlocked = playerLevel >= POND_UNLOCK_LEVEL;
  const isFull = fishPond.length >= MAX_FISH;
  const now = Date.now();
  const readyCount = fishPond.filter(f => f.readyToCollect || f.readyAt <= now).length;
  const pelletStock = feedInventory.fish_pellet ?? 0;
  const selectedFish = fishPond.find(f => f.id === selectedId) ?? null;
  const selectedCfg = selectedFish ? FISH_CONFIG.find(c => c.id === selectedFish.fishId) ?? null : null;

  const formatTime = (sec: number) => {
    if (sec >= 60) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return s > 0 ? `${m}p ${s}s` : `${m}p`;
    }
    return `${sec}s`;
  };

  const spawnRipples = () => {
    const burst = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      left: `${22 + (i * 13) % 58}%`,
      top: `${36 + (i % 3) * 15}%`,
    }));
    setRipples(burst);
    window.setTimeout(() => setRipples([]), 1900);
  };

  const spawnSparkles = () => {
    const burst = Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      left: `${20 + (i * 9) % 62}%`,
      top: `${40 + (i % 3) * 14}%`,
    }));
    setSparkles(burst);
    window.setTimeout(() => setSparkles([]), 1400);
  };

  const handleFeedFish = () => {
    if (pelletStock <= 0) {
      soundService.playClick();
      onShowToast('Hết thức ăn cá viên! Mua thêm để cá lớn nhanh nhé.', 'error');
      setShowFeedShop(true);
      return;
    }
    const res = onFeedPond();
    if (res.ok) {
      soundService.playWater();
      spawnRipples();
      onShowToast(`Đã rắc cám cho ${res.boostedCount} cá! Giảm 25% thời gian chờ (+5 XP) 🫧`, 'success');
    } else if (res.reason === 'no_feed') {
      setShowFeedShop(true);
    } else {
      onShowToast(res.reason ?? 'Chưa thể cho cá ăn lúc này.', 'info');
    }
  };

  const handleCollectAll = () => {
    let count = 0;
    let totalCoins = 0;
    let totalGems = 0;
    let totalXp = 0;
    fishPond.forEach(f => {
      if (f.readyToCollect || f.readyAt <= now) {
        const res = onCollectFish(f.id);
        if (res) {
          count += 1;
          totalCoins += res.coins;
          totalXp += res.xp;
          totalGems += res.gems ?? 0;
        }
      }
    });
    if (count > 0) {
      soundService.playCoin();
      soundService.playHarvest();
      spawnSparkles();
      const gemTxt = totalGems > 0 ? `, +${totalGems} 💎` : '';
      onShowToast(`Thu hoạch ${count} loài: +${totalCoins.toLocaleString()} 🪙, +${totalXp} XP${gemTxt}!`, 'success');
    } else {
      onShowToast('Chưa có cá nào lớn đủ để thu hoạch.', 'info');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden select-none bg-[#1c899e]">
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        {/* Soft Digital Cartoon 2.5D Jade-Turquoise Pond Backdrop */}
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id="pondJadeGrad" cx="50%" cy="48%" r="62%">
              <stop offset="0%" stopColor="#6be6dd" />
              <stop offset="35%" stopColor="#26b8c4" />
              <stop offset="72%" stopColor="#14869e" />
              <stop offset="100%" stopColor="#0f5f75" />
            </radialGradient>
            <linearGradient id="pondBankGrass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8ed965" />
              <stop offset="55%" stopColor="#69b84a" />
              <stop offset="100%" stopColor="#4f9538" />
            </linearGradient>
            <linearGradient id="mossRockGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cbd6d0" />
              <stop offset="100%" stopColor="#7b8f88" />
            </linearGradient>
            <linearGradient id="bambooPlank" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ddb074" />
              <stop offset="100%" stopColor="#a87641" />
            </linearGradient>
            <radialGradient id="lotusPadGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#6fe07c" />
              <stop offset="100%" stopColor="#2e9444" />
            </radialGradient>
          </defs>

          {/* Soft lush meadow bank */}
          <rect width="1200" height="720" fill="url(#pondBankGrass)" />

          {/* Outer mossy stone contour */}
          <ellipse cx="600" cy="370" rx="548" ry="302" fill="#779084" opacity="0.65" />
          {/* Warm cream-sand bank rim */}
          <ellipse cx="600" cy="370" rx="526" ry="282" fill="#e6cfa0" stroke="#b99c6d" strokeWidth="2.5" />
          {/* Deep translucent jade-turquoise water */}
          <ellipse cx="600" cy="370" rx="504" ry="260" fill="url(#pondJadeGrad)" stroke="#1b7485" strokeWidth="2.5" />

          {/* Soft sunlit water caustics & shimmering patches */}
          <g className="animate-zone-caustic">
            <ellipse cx="420" cy="285" rx="185" ry="56" fill="#d9fffc" opacity="0.22" />
            <ellipse cx="760" cy="435" rx="200" ry="62" fill="#aef7f0" opacity="0.18" />
          </g>
          <g className="animate-zone-caustic" style={{ animationDelay: '-2.8s' }}>
            <ellipse cx="660" cy="255" rx="150" ry="44" fill="#ffffff" opacity="0.16" />
            <ellipse cx="370" cy="465" rx="165" ry="48" fill="#9df2eb" opacity="0.2" />
          </g>

          {/* Gentle rising water bubbles */}
          {[
            { cx: 340, cy: 360, r: 5 },
            { cx: 362, cy: 332, r: 3.5 },
            { cx: 790, cy: 380, r: 5.5 },
            { cx: 814, cy: 356, r: 3.2 },
            { cx: 560, cy: 295, r: 4.5 },
            { cx: 610, cy: 520, r: 4 },
          ].map((b, i) => (
            <circle
              key={i}
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              fill="rgba(255,255,255,0.42)"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="1.2"
              className="animate-water-bob"
              style={{ animationDelay: `${-(i * 0.45)}s` }}
            />
          ))}

          {/* Wooden Pier / Bamboo Dock on Left Bank */}
          <g transform="translate(26, 294)">
            <rect x="0" y="20" width="152" height="90" rx="10" fill="rgba(12,72,82,0.28)" />
            {[0, 26, 52, 78, 104, 130].map(bx => (
              <rect key={bx} x={bx} y="0" width="22" height="84" rx="5" fill="url(#bambooPlank)" stroke="#8b6032" strokeWidth="1.6" />
            ))}
            <rect x="122" y="-12" width="18" height="26" rx="5" fill="#9e6d39" stroke="#6f4924" strokeWidth="1.6" />
            <rect x="122" y="68" width="18" height="26" rx="5" fill="#9e6d39" stroke="#6f4924" strokeWidth="1.6" />
          </g>

          {/* Rounded Mossy Boulders */}
          {[
            { x: 185, y: 148, rx: 48, ry: 26 },
            { x: 1012, y: 152, rx: 52, ry: 28 },
            { x: 1068, y: 184, rx: 34, ry: 20 },
            { x: 1022, y: 576, rx: 48, ry: 24 },
            { x: 196, y: 584, rx: 44, ry: 22 },
          ].map((r, i) => (
            <g key={i}>
              <ellipse cx={r.x + 2} cy={r.y + 8} rx={r.rx} ry={r.ry * 0.6} fill="rgba(28,55,32,0.22)" />
              <ellipse cx={r.x} cy={r.y} rx={r.rx} ry={r.ry} fill="url(#mossRockGrad)" stroke="#63756e" strokeWidth="1.8" />
              {/* Soft moss cap */}
              <ellipse cx={r.x - r.rx * 0.25} cy={r.y - r.ry * 0.42} rx={r.rx * 0.42} ry={r.ry * 0.3} fill="#76c456" opacity="0.72" />
              <ellipse cx={r.x - r.rx * 0.3} cy={r.y - r.ry * 0.35} rx={r.rx * 0.22} ry={r.ry * 0.14} fill="#eef7f3" opacity="0.65" />
            </g>
          ))}

          {/* Swaying Tall Reeds & Cattails */}
          {[
            { x: 132, y: 205 },
            { x: 1086, y: 515 },
            { x: 242, y: 618 },
          ].map((t, i) => (
            <g key={i} transform={`translate(${t.x}, ${t.y})`}>
              <path d="M-8 0 Q-16 -46 -22 -74 M2 2 Q4 -54 12 -82 M12 4 Q24 -42 32 -66" stroke="#398a3c" strokeWidth="4.2" strokeLinecap="round" fill="none" />
              <ellipse cx="-22" cy="-70" rx="5" ry="12" fill="#8f5b34" />
              <ellipse cx="12" cy="-78" rx="4.8" ry="11" fill="#8f5b34" />
            </g>
          ))}

          {/* Detailed Veined Lotus Pads & Multi-Petal Pink Lotus Flowers */}
          <g transform="translate(262, 238)">
            <path d="M0 0 L38 -18 A48 28 0 1 0 46 14 Z" fill="url(#lotusPadGrad)" stroke="#2b7a3c" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-28 -6 L0 0 M-18 14 L0 0 M0 -22 L0 0" stroke="#9bf2a4" strokeWidth="1.5" opacity="0.55" />
          </g>
          <g transform="translate(910, 265)">
            <path d="M0 0 L-36 16 A52 30 0 1 0 -46 -12 Z" fill="url(#lotusPadGrad)" stroke="#2b7a3c" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M12 -4 L34 10 M12 -4 L26 -18" stroke="#9bf2a4" strokeWidth="1.5" opacity="0.55" />
            {/* Multi-petal Lotus Blossom */}
            <g transform="translate(10, -4)">
              <path d="M-16 0 C-30 -24 -12 -36 0 -14 C12 -36 30 -24 16 0 Z" fill="#f789b6" stroke="#c95d8c" strokeWidth="1.4" />
              <path d="M-10 0 C-18 -34 -2 -44 0 -18 C2 -44 18 -34 10 0 Z" fill="#ffc2db" stroke="#c95d8c" strokeWidth="1.2" />
              <ellipse cx="0" cy="-6" rx="8" ry="4.5" fill="#ffe266" />
            </g>
          </g>
          <g transform="translate(860, 505)">
            <path d="M0 0 L30 -16 A40 24 0 1 0 36 10 Z" fill="url(#lotusPadGrad)" stroke="#2b7a3c" strokeWidth="1.6" strokeLinejoin="round" />
          </g>

          {/* Subtle Pond Ripples */}
          <ellipse cx="480" cy="360" rx="52" ry="22" fill="none" stroke="rgba(255,255,255,0.52)" strokeWidth="2.2" className="animate-water-ripple" />
          <ellipse cx="740" cy="400" rx="56" ry="24" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="2" className="animate-water-ripple" style={{ animationDelay: '-1.5s' }} />
        </svg>

        {/* Locked Overlay */}
        {!isUnlocked && (
          <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none p-4">
            <div className="bg-[#fffaf0]/95 border-2 border-[#b98b55] rounded-3xl p-6 text-center shadow-2xl max-w-sm">
              <div className="mx-auto w-14 h-14 bg-[#fff3d1] border-2 border-[#e0a743] rounded-2xl flex items-center justify-center mb-3">
                <Lock className="text-[#a87018]" size={28} />
              </div>
              <h3 className="text-xl font-extrabold text-[#115a6e] mb-1">Ao cá mở khóa ở Cấp {POND_UNLOCK_LEVEL}!</h3>
              <p className="text-sm font-semibold text-[#556f75]">
                Bạn đang ở <span className="text-[#b87b1b] font-extrabold">Cấp {playerLevel}</span>. Hãy chăm cây và thu hoạch thêm nhé!
              </p>
            </div>
          </div>
        )}

        {isUnlocked && fishPond.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            <div className="bg-[#0e4e5e]/75 backdrop-blur-sm text-cyan-50 font-extrabold text-sm px-5 py-3 rounded-2xl border border-cyan-200/50 shadow-lg">
              Hồ ngọc trong vắt còn trống — bấm “Thả thêm cá” ở bên dưới nhé!
            </div>
          </div>
        )}

        {/* Swimming Soft 2.5D Fish / Golden Turtle */}
        {isUnlocked &&
          fishPond.map((fish, idx) => {
            const cfg = FISH_CONFIG.find(c => c.id === fish.fishId);
            if (!cfg) return null;
            const path = SWIM_PATHS[idx % SWIM_PATHS.length];
            const ready = fish.readyToCollect || fish.readyAt <= now;
            const isSelected = selectedId === fish.id;

            return (
              <div
                key={fish.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                style={{ left: path.left, top: path.top }}
              >
                <button
                  type="button"
                  onClick={() => {
                    soundService.playWater();
                    setSelectedId(isSelected ? null : fish.id);
                  }}
                  className={`${path.anim} group relative cursor-pointer focus:outline-none`}
                  style={{ animationDelay: path.delay }}
                  aria-label={fish.name}
                >
                  {isSelected && (
                    <div className="absolute inset-0 -m-3 rounded-full border-3 border-[#ffe675] bg-[#fff4a8]/22 shadow-[0_0_20px_rgba(255,232,120,0.85)]" />
                  )}

                  <svg
                    viewBox="-62 -38 124 76"
                    className="w-28 h-18 sm:w-36 sm:h-24 overflow-visible drop-shadow-[0_6px_10px_rgba(8,66,82,0.34)] transition-transform group-hover:scale-110"
                  >
                    <DetailedFishSVG fishId={fish.fishId} bodyColor={cfg.bodyColor} finColor={cfg.finColor} />
                  </svg>

                  {/* Compact Harvest Icon Bubble */}
                  {ready && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#3fa34d] shadow-md flex items-center justify-center animate-bounce">
                      <span className="text-sm leading-none">{cfg.gemReward ? '💎' : '🪙'}</span>
                    </div>
                  )}
                </button>
              </div>
            );
          })}

        {ripples.map(r => (
          <div
            key={r.id}
            className="animate-zone-ripple-big absolute w-16 h-8 rounded-full border-2 border-white/85 pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2"
            style={{ left: r.left, top: r.top }}
          />
        ))}
        {sparkles.map(s => (
          <div
            key={s.id}
            className="animate-zone-heart absolute text-3xl pointer-events-none z-40"
            style={{ left: s.left, top: s.top }}
          >
            ✨
          </div>
        ))}

        {/* Top Bar */}
        <div className="absolute top-3 left-3 right-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="pointer-events-auto bg-gradient-to-b from-[#fff3ce] to-[#f4ca76] hover:brightness-105 text-[#643814] font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-2xl border-2 border-[#9f6b2c] shadow-[0_3px_0_#8a561e] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <ArrowLeft size={16} strokeWidth={2.6} /> <span className="hidden sm:inline">Quay lại nông trại</span><span className="sm:hidden">Về trại</span>
          </button>

          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <div className="bg-[#0e4e5e]/82 text-cyan-50 px-3 py-1.5 rounded-2xl border border-cyan-200/60 text-xs font-extrabold hidden sm:flex items-center gap-1.5">
              🐟 Ao Cá ({fishPond.length}/{MAX_FISH})
            </div>
            <div className="bg-[#fff7df] text-[#643814] px-3 py-1.5 rounded-2xl border-2 border-[#b98643] font-extrabold text-xs sm:text-sm flex items-center gap-1 tabular-nums">
              <Coins size={15} className="text-amber-500" />
              {playerCoins.toLocaleString()}
            </div>
            <div className="bg-[#eef8ff] text-[#115a87] px-2.5 py-1.5 rounded-2xl border-2 border-[#6ab6e3] font-extrabold text-xs sm:text-sm flex items-center gap-1 tabular-nums">
              <Gem size={14} className="text-sky-500" />
              {playerGems}
            </div>
          </div>
        </div>

        {/* Selected Fish Corner Card */}
        {selectedFish && selectedCfg && (() => {
          const remainSec = Math.max(0, Math.ceil((selectedFish.readyAt - now) / 1000));
          const ready = selectedFish.readyToCollect || remainSec === 0;
          const pct = Math.min(100, Math.max(0, ((now - selectedFish.releasedAt) / (selectedCfg.growTime * 1000)) * 100));
          const badge = RARITY_BADGES[selectedCfg.rarity ?? 'common'];

          return (
            <div className="absolute top-16 right-3 sm:right-4 z-40 w-68 bg-[#fffaf0]/96 backdrop-blur border-2 border-[#82b6bf] rounded-3xl p-3.5 shadow-[0_12px_28px_rgba(8,52,64,0.3)] animate-fade-in">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="text-3xl p-1.5 rounded-2xl border border-[#8fd1db] shrink-0"
                    style={{ backgroundColor: `${selectedCfg.finColor}44` }}
                  >
                    {selectedCfg.icon}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-[#125366] text-sm truncate">{selectedFish.name}</h4>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-[#1a687c] hover:text-[#125366] p-1 rounded-full bg-cyan-50"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-2.5 text-xs font-bold text-[#3f5e66]">
                Giá bán: {selectedCfg.sellPrice.toLocaleString()} 🪙 · +{selectedCfg.xpReward} XP
                {selectedCfg.gemReward ? <span className="ml-1 text-[#0f7690]">· +{selectedCfg.gemReward} 💎</span> : null}
              </div>

              <div className="mt-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#125366] mb-1">
                  <span className="flex items-center gap-1">
                    {ready ? 'Trưởng thành!' : <><Clock size={12} /> Đang lớn</>}
                  </span>
                  <span className="tabular-nums">{ready ? '100%' : formatTime(remainSec)}</span>
                </div>
                <div className="h-2.5 bg-[#e3f5f8] rounded-full overflow-hidden border border-[#92ced8]">
                  <div
                    className={`progress-striped h-full transition-all duration-500 ${ready ? 'bg-[#4ab358]' : 'bg-[#28b1c4]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3">
                {ready ? (
                  <button
                    onClick={() => {
                      const res = onCollectFish(selectedFish.id);
                      if (res) {
                        soundService.playCoin();
                        soundService.playHarvest();
                        spawnSparkles();
                        const gemTxt = res.gems && res.gems > 0 ? `, +${res.gems} 💎` : '';
                        onShowToast(`Thu hoạch ${res.fishName}: +${res.coins.toLocaleString()} 🪙, +${res.xp} XP${gemTxt}!`, 'success');
                        setSelectedId(null);
                      }
                    }}
                    className="w-full bg-gradient-to-b from-[#63c158] to-[#439c3a] text-white font-extrabold text-xs py-2 rounded-xl border border-[#2f7527] shadow-[0_3px_0_#266020] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                  >
                    <Gift size={14} /> Thu hoạch ngay
                  </button>
                ) : pelletStock > 0 ? (
                  <button
                    onClick={handleFeedFish}
                    className="w-full bg-gradient-to-b from-[#45c9d4] to-[#2099ab] text-white font-extrabold text-xs py-2 rounded-xl border border-[#166d7a] shadow-[0_3px_0_#135d69] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                  >
                    <Droplets size={14} /> Rắc cám (-25% giờ · còn {pelletStock})
                  </button>
                ) : (
                  <button
                    onClick={() => setShowFeedShop(true)}
                    className="w-full bg-gradient-to-b from-[#ff7a7a] to-[#d94141] text-white font-extrabold text-xs py-2 rounded-xl border border-[#9b2424] shadow-[0_3px_0_#7d1c1c] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                  >
                    <AlertCircle size={14} /> Hết thức ăn! Mua ngay
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* Quick Buy Fish Slide-Up Drawer */}
        {showBuyDrawer && (
          <div className="absolute bottom-20 left-3 right-3 sm:left-auto sm:right-4 sm:w-[430px] max-h-[55vh] z-40 bg-[#fffaf0] border-2 border-[#75afb8] rounded-3xl shadow-[0_14px_34px_rgba(8,52,64,0.4)] flex flex-col overflow-hidden animate-fade-in">
            <div className="shrink-0 bg-gradient-to-b from-[#34b4c4] to-[#1a8296] px-4 py-2.5 border-b border-[#136070] flex items-center justify-between">
              <span className="font-extrabold text-white text-sm">🐟 Giống cá thả ao ({fishPond.length}/{MAX_FISH})</span>
              <button onClick={() => setShowBuyDrawer(false)} className="w-7 h-7 bg-rose-500 text-white font-bold text-xs rounded-full border border-rose-800/40 flex items-center justify-center">
                ✕
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-1 gap-2">
              {FISH_CONFIG.map(cfg => {
                const meetsLevel = playerLevel >= cfg.requiredLevel;
                const canBuy = isUnlocked && meetsLevel && !isFull && playerCoins >= cfg.buyPrice;
                const badge = RARITY_BADGES[cfg.rarity ?? 'common'];
                return (
                  <div key={cfg.id} className="bg-white border border-[#cce5ea] rounded-2xl p-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="text-3xl p-1.5 rounded-xl border border-[#b4dee6] shrink-0"
                        style={{ backgroundColor: `${cfg.finColor}44` }}
                      >
                        {cfg.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h5 className="font-extrabold text-xs text-[#125366] truncate">{cfg.name}</h5>
                          <span className={`text-[9px] font-bold px-1 rounded border ${badge.className}`}>{badge.label}</span>
                        </div>
                        <p className="text-[10px] font-semibold text-[#547178]">
                          {formatTime(cfg.growTime)} · Bán {cfg.sellPrice.toLocaleString()} 🪙
                          {cfg.gemReward ? ` · +${cfg.gemReward} 💎` : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      disabled={!canBuy}
                      onClick={() => {
                        if (onBuyFish(cfg.id)) {
                          soundService.playWater();
                          spawnRipples();
                          onShowToast(`Đã thả ${cfg.name} xuống ao!`, 'success');
                        } else if (isFull) {
                          onShowToast(`Ao đã đầy (${MAX_FISH}/${MAX_FISH})!`, 'error');
                        } else if (!meetsLevel) {
                          onShowToast(`Cần đạt Cấp ${cfg.requiredLevel}!`, 'error');
                        } else {
                          onShowToast('Không đủ vàng!', 'error');
                        }
                      }}
                      className={`shrink-0 text-[11px] font-extrabold px-3 py-1.5 rounded-xl border transition active:translate-y-0.5 ${
                        canBuy
                          ? 'bg-gradient-to-b from-[#45c9d4] to-[#2099ab] text-white border-[#166d7a] shadow-[0_2px_0_#135d69]'
                          : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
                      }`}
                    >
                      {!isUnlocked ? `Lv.${POND_UNLOCK_LEVEL}` : !meetsLevel ? `Lv.${cfg.requiredLevel}` : isFull ? 'Đầy' : `${cfg.buyPrice} 🪙`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Pond Toolbar */}
      <div className="shrink-0 bg-gradient-to-b from-[#165e70] to-[#0e3e4d] border-t-2 border-[#6cd4df] px-2.5 sm:px-4 py-2.5 flex items-center justify-center gap-1.5 sm:gap-2.5 flex-wrap z-40">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setShowBuyDrawer(v => !v);
          }}
          className="bg-gradient-to-b from-[#ffd468] to-[#e6a130] hover:brightness-105 text-[#5b310d] font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#a56a1a] shadow-[0_2px_0_#855312] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Plus size={14} strokeWidth={2.8} /> Thả thêm cá
        </button>

        {pelletStock > 0 ? (
          <button
            type="button"
            onClick={handleFeedFish}
            className="bg-gradient-to-b from-[#4ad2de] to-[#1f98ab] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#146a78] shadow-[0_2px_0_#115864] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <Droplets size={14} /> Cho cá ăn · 🫧 {pelletStock}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowFeedShop(true);
            }}
            className="bg-gradient-to-b from-[#ff7a7a] to-[#d94141] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#9b2424] shadow-[0_2px_0_#7d1c1c] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <AlertCircle size={14} /> Hết thức ăn!
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            soundService.playWater();
            spawnSparkles();
            onShowToast('Mặt hồ đã trong xanh sạch rêu! ✨', 'info');
          }}
          className="bg-gradient-to-b from-[#55d6b8] to-[#23a188] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#176e5c] shadow-[0_2px_0_#12594a] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Sparkles size={14} /> Dọn rêu hồ
        </button>

        <button
          type="button"
          onClick={handleCollectAll}
          className="bg-gradient-to-b from-[#63c158] to-[#439c3a] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#2e7026] shadow-[0_2px_0_#245a1e] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Gift size={14} /> Thu hoạch ({readyCount})
        </button>
      </div>

      {showFeedShop && (
        <QuickFeedShopModal
          feedInventory={feedInventory}
          playerCoins={playerCoins}
          playerGems={playerGems}
          focusFeedId="fish_pellet"
          categoryFilter="fish"
          onBuyFeed={onBuyFeed}
          onShowToast={onShowToast}
          onClose={() => setShowFeedShop(false)}
        />
      )}
    </div>
  );
};
