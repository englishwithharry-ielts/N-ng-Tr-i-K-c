import React from 'react';
import { PondFish } from '../types/game';
import { FISH_CONFIG, POND_UNLOCK_LEVEL } from '../data/gameConfig';
import { soundService } from '../services/sound';

interface FishPondProps {
  fish: PondFish[];
  ownerLevel: number;
  pondCapacity?: number;
  centerX?: number;
  centerY?: number;
  readOnly?: boolean;
  onOpenPond: () => void;
}

const SWIM_SLOTS: Array<{ x: number; y: number; scale: number; dir: 1 | -1; delay: string; dur: string }> = [
  { x: -54, y: -12, scale: 1.04, dir: 1, delay: '0s', dur: '5.4s' },
  { x: 34, y: -16, scale: 0.98, dir: -1, delay: '-1.8s', dur: '6.2s' },
  { x: -12, y: 26, scale: 0.96, dir: 1, delay: '-3.1s', dur: '4.9s' },
  { x: 52, y: 18, scale: 0.94, dir: -1, delay: '-0.9s', dur: '6.6s' },
  { x: -72, y: 16, scale: 0.92, dir: 1, delay: '-2.4s', dur: '5.8s' },
  { x: 4, y: -32, scale: 0.92, dir: -1, delay: '-4.0s', dur: '6.0s' },
];
const FISH_SPRITES = import.meta.glob('../assets/fish/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const FISH_SPRITE_FILES: Record<string, string> = {
  carp: 'ca-chep-vang.png',
  tilapia: 'ca-ro-phi.png',
  guppy: 'ca-bay-mau.png',
  snakehead: 'ca-loc.png',
  catfish: 'ca-tre.png',
  giant_prawn: 'tom-cang-xanh.png',
  koi: 'ca-koi.png',
  field_crab: 'cua-dong.png',
  squid: 'muc-ong.png',
  scallop: 'so-diep.png',
  salmon: 'ca-hoi.png',
  tuna: 'ca-ngu.png',
  crayfish: 'tom-hum-dat.png',
  mini_octopus: 'bach-tuoc-mini.png',
  king_crab: 'cua-hoang-de.png',
  dragon_carp: 'ca-rong-kim-long.png',
  golden_turtle: 'rua-vang-may-man.png',
  deep_pearl: 'ngoc-trai-bien-sau.png',
  mini_whale: 'ca-voi-mini-canh.png',
  // Map tạm cho các loài/biến thể dùng chung hoặc chưa có file riêng
  golden_koi: 'ca-koi.png',
  veil_goldfish: 'ca-chep-vang.png',
  clownfish: 'ca-he.png',
  starfish_seahorse: 'ca-ngua-anh-sao.png',
};
const FISH_SCALE: Record<string, number> = {
  guppy: 0.78,
  sweet_snail: 0.78,
  scallop: 0.82,
  deep_pearl: 0.85,
  field_crab: 0.88,
  tilapia: 0.9,
  carp: 0.95,
  veil_goldfish: 0.95,
  catfish: 0.98,
  snakehead: 1.0,
  giant_prawn: 1.0,
  mini_octopus: 0.96,
  squid: 1.0,
  crayfish: 1.02,
  koi: 1.08,
  golden_koi: 1.15,
  salmon: 1.05,
  tuna: 1.1,
  king_crab: 1.12,
  golden_turtle: 1.06,
  dragon_carp: 1.2,
  mini_whale: 1.24,
};

function resolveLocalFishSprite(fishId: string): string | undefined {
  const file = FISH_SPRITE_FILES[fishId];
  if (file && FISH_SPRITES[`../assets/fish/${file}`]) {
    return FISH_SPRITES[`../assets/fish/${file}`];
  }
  const normalized = (fishId || '').toLowerCase().replace(/_/g, '-');
  const found = Object.entries(FISH_SPRITES).find(([p]) =>
    p.toLowerCase().includes(normalized)
  );
  return found ? found[1] : undefined;
}
export const FishPond: React.FC<FishPondProps> = ({
  fish,
  ownerLevel,
  pondCapacity = 6,
  centerX = 152,
  centerY = 392,
  readOnly = false,
  onOpenPond,
}) => {
  const isUnlocked = ownerLevel >= POND_UNLOCK_LEVEL;
  const displayCap = Math.max(pondCapacity, fish.length);
  const labelText = `Ao Cá (${fish.length}/${displayCap})`;
  const labelWidth = labelText.length >= 13 ? 82 : 74;
  const readyCount = fish.filter(f => f.readyToCollect).length;
  // Isometric 2.5D rounded-diamond pond tailored to fit inside the sunken basin on world-map.png
  const PW = 152;
  const PH = 76;

  const roundedIsoDiamond = (hw: number, hh: number, cr: number) => {
    const cx = cr;
    const cy = cr * (hh / hw);
    return [
      `M ${-cx},${-hh + cy}`,
      `Q 0,${-hh} ${cx},${-hh + cy}`,
      `L ${hw - cx},${-cy}`,
      `Q ${hw},0 ${hw - cx},${cy}`,
      `L ${cx},${hh - cy}`,
      `Q 0,${hh} ${-cx},${hh - cy}`,
      `L ${-hw + cx},${cy}`,
      `Q ${-hw},0 ${-hw + cx},${-cy}`,
      'Z',
    ].join(' ');
  };

  const rimPath = roundedIsoDiamond(PW, PH, 28);
  const bankPath = roundedIsoDiamond(PW - 7, PH - 4, 24);
  const waterPath = roundedIsoDiamond(PW - 14, PH - 8, 22);

  return (
    <g
      transform={`translate(${centerX}, ${centerY})`}
      className="iso-pond-group"
      role="button"
      aria-label="Mở Hồ Nuôi Cá"
      onClick={(e) => {
        e.stopPropagation();
        soundService.playClick();
        onOpenPond();
      }}
    >
      <g className="iso-pond-inner">
        {/* Stable invisible hit area covering pond + wooden dock */}
        <ellipse cx="6" cy="2" rx={PW + 16} ry={PH + 12} fill="transparent" />
        <defs>
          <radialGradient id="pondWaterGrad" cx="46%" cy="42%" r="62%">
            <stop offset="0%" stopColor={isUnlocked ? '#67e8f9' : '#bae6fd'} />
            <stop offset="45%" stopColor={isUnlocked ? '#14b8a6' : '#7dd3fc'} />
            <stop offset="82%" stopColor={isUnlocked ? '#0d9488' : '#38bdf8'} />
            <stop offset="100%" stopColor={isUnlocked ? '#0f766e' : '#0284c7'} />
          </radialGradient>
          <linearGradient id="pondRimGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8f724d" />
            <stop offset="100%" stopColor="#6f5536" />
          </linearGradient>
          <linearGradient id="pondBankGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b89668" />
            <stop offset="100%" stopColor="#8a6c44" />
          </linearGradient>
          <clipPath id="pondWaterClip">
            <path d={waterPath} />
          </clipPath>
          <radialGradient id="fpTurtleShell" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="52%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#a16207" />
          </radialGradient>
          <linearGradient id="fpTurtleSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id="fpKoiPearl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#fef2f2" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="fpDragonGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="48%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="fpDragonFin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#fb923c" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.82" />
          </linearGradient>
          <radialGradient id="fpCrabGrad" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="62%" stopColor="#c2410c" />
            <stop offset="100%" stopColor="#7c2d12" />
          </radialGradient>
          <radialGradient id="fpKingCrabGrad" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
          <linearGradient id="fpPrawnGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="fpLobsterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="55%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <radialGradient id="fpOctoGrad" cx="40%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#f3e8ff" />
            <stop offset="50%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" />
          </radialGradient>
          <linearGradient id="fpSquidGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fce7f3" />
            <stop offset="55%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>
          <radialGradient id="fpPearlGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="58%" stopColor="#e0e7ff" />
            <stop offset="100%" stopColor="#818cf8" />
          </radialGradient>
          <linearGradient id="fpWhaleGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="52%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <radialGradient id="fpSnailGrad" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="58%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </radialGradient>
          <linearGradient id="fpWaterSheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Hover glow hugging isometric basin */}
        <path
          className="iso-pond-hover-glow"
          d={rimPath}
          fill="rgba(125,211,252,0.18)"
          stroke="#bae6fd"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Subtle recessed earth rim matching the sunken pond walls on world-map.png */}
        <path
          d={rimPath}
          fill="url(#pondRimGrad)"
          stroke="#5c462b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Warm sandy inner bank edge */}
        <path
          d={bankPath}
          fill="url(#pondBankGrad)"
          stroke="#6e5332"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Deep jade-turquoise isometric water surface */}
        <path
          d={waterPath}
          fill="url(#pondWaterGrad)"
          stroke="#0f766e"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Animated water caustics, ripples & graceful swimming fish */}
        <g clipPath="url(#pondWaterClip)">
          <ellipse cx="-42" cy="-22" rx="46" ry="13" fill="rgba(255,255,255,0.22)" />
          <ellipse cx="44" cy="24" rx="38" ry="10" fill="rgba(153,246,228,0.22)" />

          {/* Ripples */}
          <ellipse
            cx="-24"
            cy="-6"
            rx="24"
            ry="10"
            fill="none"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.5"
            className="animate-water-ripple"
          />
          <ellipse
            cx="32"
            cy="14"
            rx="22"
            ry="9"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.4"
            className="animate-water-ripple"
            style={{ animationDelay: '-1.6s' }}
          />

          {/* Animated Swimming Fish (2.5D gradients, translucent fins, water sheen) */}
          {isUnlocked && fish.slice(0, 6).map((f, idx) => {
            const cfg = FISH_CONFIG.find(c => c.id === f.fishId);
            const slot = SWIM_SLOTS[idx % SWIM_SLOTS.length];
            const bodyColor = cfg?.bodyColor ?? '#f59e0b';
            const finColor = cfg?.finColor ?? '#fde68a';
            const fishGradId = `fpFish_${idx}_${f.fishId.replace(/[^a-zA-Z0-9]/g, '')}`;
      const spriteUrl = resolveLocalFishSprite(f.fishId) ?? cfg?.imageUrl;
            const s = FISH_SCALE[f.fishId] ?? 1;
            return (
              <g key={f.id} transform={`translate(${slot.x}, ${slot.y}) scale(${slot.scale})`}>
                <defs>
                  <linearGradient id={fishGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={finColor} />
                    <stop offset="48%" stopColor={bodyColor} />
                    <stop offset="100%" stopColor={bodyColor} stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                <g
                  className="animate-fish-swim"
                  style={{ animationDelay: slot.delay, animationDuration: slot.dur }}
                >
                  {spriteUrl ? (
                    <g transform={`scale(${slot.dir}, 1)`}>
                      <ellipse cx="0" cy="8" rx={17 * s} ry={5.2 * s} fill="rgba(10,58,62,0.28)" />
                      <image
                        href={spriteUrl}
                        x={-29 * s}
                        y={-24 * s}
                        width={58 * s}
                        height={44 * s}
                        preserveAspectRatio="xMidYMid meet"
                      />
                    </g>
                  ) : f.fishId === 'golden_turtle' ? (
                    <g>
                      <ellipse cx="0" cy="4.8" rx="9.5" ry="4.2" fill="rgba(10,58,62,0.3)" />
                      <ellipse cx="-6" cy="-4.5" rx="3.5" ry="2" fill="url(#fpTurtleSkin)" stroke="#15803d" strokeWidth="0.8" transform="rotate(-25 -6 -4.5)" />
                      <ellipse cx="-6" cy="4.5" rx="3.5" ry="2" fill="url(#fpTurtleSkin)" stroke="#15803d" strokeWidth="0.8" transform="rotate(25 -6 4.5)" />
                      <ellipse cx="4.5" cy="-5" rx="4.2" ry="2.2" fill="url(#fpTurtleSkin)" stroke="#15803d" strokeWidth="0.8" transform="rotate(20 4.5 -5)" />
                      <ellipse cx="4.5" cy="5" rx="4.2" ry="2.2" fill="url(#fpTurtleSkin)" stroke="#15803d" strokeWidth="0.8" transform="rotate(-20 4.5 5)" />
                      <circle cx="10.2" cy="0" r="3.4" fill="url(#fpTurtleSkin)" stroke="#15803d" strokeWidth="0.85" />
                      <circle cx="11.2" cy="-1.2" r="0.85" fill="#1e293b" />
                      <circle cx="11.5" cy="-1.45" r="0.3" fill="#fff" />
                      <ellipse cx="0" cy="0" rx="8.4" ry="6.3" fill="url(#fpTurtleShell)" stroke="#a16207" strokeWidth="1" />
                      <path d="M-4 -2.2 L0 -4 L4 -2.2 L4 2.2 L0 4 L-4 2.2 Z" fill="none" stroke="#fef9c3" strokeWidth="0.85" opacity="0.85" />
                      <ellipse cx="-2" cy="-2.2" rx="3.4" ry="1.4" fill="url(#fpWaterSheen)" />
                    </g>
                  ) : f.fishId === 'koi' ? (
                    <g>
                      <ellipse cx="0" cy="4.2" rx="9" ry="3.2" fill="rgba(10,58,62,0.26)" />
                      <g className="animate-fish-tail">
                        <path d="M-7,0 Q-13,-5.8 -16,-3.2 Q-13.5,0 -16,3.2 Q-13,5.8 -7,0 Z" fill="#fef2f2" stroke="#cbd5e1" strokeWidth="0.6" opacity="0.86" />
                      </g>
                      <ellipse cx="0.5" cy="3.8" rx="3.8" ry="1.8" fill="#fef2f2" opacity="0.82" transform="rotate(24 0.5 3.8)" />
                      <ellipse cx="0.5" cy="-3.8" rx="3.4" ry="1.5" fill="#fef2f2" opacity="0.72" transform="rotate(-24 0.5 -3.8)" />
                      <ellipse cx="0" cy="0" rx="9.5" ry="5" fill="url(#fpKoiPearl)" stroke="#94a3b8" strokeWidth="0.75" />
                      <ellipse cx="-2.5" cy="-1.2" rx="3.1" ry="2.2" fill="#ef4444" opacity="0.92" />
                      <ellipse cx="3.8" cy="-0.8" rx="2.6" ry="1.9" fill="#dc2626" opacity="0.9" />
                      <ellipse cx="-0.2" cy="1.8" rx="1.6" ry="1.1" fill="#1e293b" opacity="0.85" />
                      <ellipse cx="2" cy="-2.1" rx="4.5" ry="1.3" fill="url(#fpWaterSheen)" />
                      <circle cx="6.2" cy="-0.8" r="1.2" fill="#0f172a" />
                      <circle cx="6.55" cy="-1.15" r="0.38" fill="#fff" />
                    </g>
                  ) : f.fishId === 'dragon_carp' ? (
                    <g>
                      <ellipse cx="0" cy="4.4" rx="10.5" ry="3.2" fill="rgba(10,58,62,0.28)" />
                      <g className="animate-fish-tail">
                        <path d="M-8,0 C-13,-5.5 -17,-5.2 -16.5,0 C-17,5.2 -13,5.5 -8,0 Z" fill="url(#fpDragonFin)" stroke="#b45309" strokeWidth="0.6" opacity="0.88" />
                      </g>
                      <path d="M-5,-3.6 Q0,-6.8 5,-3.2" fill="url(#fpDragonFin)" opacity="0.85" />
                      <path d="M-9,0 Q-2,-5 6,-3.8 Q11,-2.2 12,0 Q11,2.6 5.5,3.8 Q-2,4.6 -9,0 Z" fill="url(#fpDragonGold)" stroke="#92400e" strokeWidth="0.75" />
                      <path d="M-4,-0.8 L-1,-2.2 L2,-0.8 M0,0.8 L3,-0.6 L6,0.8" fill="none" stroke="#fef9c3" strokeWidth="0.65" opacity="0.7" />
                      <ellipse cx="2.5" cy="-1.8" rx="4.8" ry="1.1" fill="url(#fpWaterSheen)" />
                      <circle cx="7.8" cy="-0.6" r="1.15" fill="#1e293b" />
                      <circle cx="8.15" cy="-0.95" r="0.38" fill="#fff" />
                    </g>
                  ) : f.fishId === 'field_crab' || f.fishId === 'king_crab' ? (
                    <g>
                      <ellipse cx="0" cy="4.2" rx="7.5" ry="3" fill="rgba(10,58,62,0.26)" />
                      <g stroke={f.fishId === 'king_crab' ? '#7f1d1d' : '#7c2d12'} strokeWidth="1" fill="none" strokeLinecap="round">
                        <path d="M-4,-1 L-9,-3.5 L-11,-1.5 M-4,1 L-9,1.5 L-10.5,4 M4,-1 L9,-3.5 L11,-1.5 M4,1 L9,1.5 L10.5,4" />
                      </g>
                      <ellipse cx="0" cy="0" rx="6.2" ry="4.4" fill={f.fishId === 'king_crab' ? 'url(#fpKingCrabGrad)' : 'url(#fpCrabGrad)'} stroke={f.fishId === 'king_crab' ? '#7f1d1d' : '#7c2d12'} strokeWidth="0.8" />
                      <ellipse cx="-1.5" cy="-1.6" rx="2.5" ry="1" fill="url(#fpWaterSheen)" />
                      <circle cx="-2.2" cy="-3.4" r="0.95" fill="#1e293b" />
                      <circle cx="2.2" cy="-3.4" r="0.95" fill="#1e293b" />
                    </g>
                  ) : f.fishId === 'giant_prawn' || f.fishId === 'crayfish' ? (
                    <g>
                      <ellipse cx="0" cy="3.8" rx="8.5" ry="2.8" fill="rgba(10,58,62,0.24)" />
                      <g className="animate-fish-tail">
                        <path d="M-7,0 L-12,-3 L-11,0 L-12,3 Z" fill={f.fishId === 'crayfish' ? 'url(#fpLobsterGrad)' : 'url(#fpPrawnGrad)'} opacity="0.86" />
                      </g>
                      <path d="M-7,0 Q-2,-3.6 4,-2.6 Q8,-1.5 9.2,0 Q8,2.2 4,2.8 Q-2,3.2 -7,0 Z" fill={f.fishId === 'crayfish' ? 'url(#fpLobsterGrad)' : 'url(#fpPrawnGrad)'} stroke={f.fishId === 'crayfish' ? '#991b1b' : '#0369a1'} strokeWidth="0.7" />
                      <path d="M7,-1 L13,-4.2 M7,1 L13,4.2" stroke={f.fishId === 'crayfish' ? '#991b1b' : '#0369a1'} strokeWidth="0.65" fill="none" strokeLinecap="round" />
                      <ellipse cx="2" cy="-1.2" rx="3.8" ry="0.9" fill="url(#fpWaterSheen)" />
                      <circle cx="6.2" cy="-0.6" r="0.9" fill="#0f172a" />
                    </g>
                  ) : f.fishId === 'mini_octopus' ? (
                    <g>
                      <ellipse cx="0" cy="4.8" rx="6.5" ry="2.4" fill="rgba(10,58,62,0.24)" />
                      <g className="animate-fish-tail" stroke="#9333ea" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.88">
                        <path d="M-3.5,2 Q-6,5.5 -4,6.8 M0,2.5 Q-1,6 1,6.8 M3.5,2 Q5.5,5.5 4.2,6.5" />
                      </g>
                      <ellipse cx="0" cy="-0.8" rx="5.5" ry="4.5" fill="url(#fpOctoGrad)" stroke="#6b21a8" strokeWidth="0.75" />
                      <ellipse cx="-1.6" cy="-2.4" rx="2.2" ry="1" fill="url(#fpWaterSheen)" />
                      <circle cx="-1.8" cy="-0.2" r="0.9" fill="#0f172a" />
                      <circle cx="1.8" cy="-0.2" r="0.9" fill="#0f172a" />
                    </g>
                  ) : f.fishId === 'squid' ? (
                    <g>
                      <ellipse cx="0" cy="4" rx="7.5" ry="2.4" fill="rgba(10,58,62,0.24)" />
                      <g className="animate-fish-tail" stroke="#ec4899" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.86">
                        <path d="M-4,-1.5 Q-9,-3.5 -12,-2 M-4,0 Q-9,0 -13,0 M-4,1.5 Q-9,3.5 -12,2" />
                      </g>
                      <path d="M-4,0 Q-1,-4.2 6.5,-2.6 Q10.5,-1 11.2,0 Q10.5,1 6.5,2.6 Q-1,4.2 -4,0 Z" fill="url(#fpSquidGrad)" stroke="#be185d" strokeWidth="0.7" />
                      <ellipse cx="3" cy="-1.2" rx="3.5" ry="0.9" fill="url(#fpWaterSheen)" />
                      <circle cx="-1" cy="-1.2" r="0.85" fill="#0f172a" />
                    </g>
                  ) : f.fishId === 'scallop' || f.fishId === 'deep_pearl' ? (
                    <g>
                      <ellipse cx="0" cy="4.4" rx="6.2" ry="2.3" fill="rgba(10,58,62,0.24)" />
                      <path d="M-6,1 Q-6.5,-5 0,-5.5 Q6.5,-5 6,1 Q3,4.2 0,4.2 Q-3,4.2 -6,1 Z" fill={f.fishId === 'deep_pearl' ? 'url(#fpPearlGrad)' : '#fde68a'} stroke={f.fishId === 'deep_pearl' ? '#4f46e5' : '#b45309'} strokeWidth="0.75" />
                      {f.fishId === 'deep_pearl' && <circle cx="0" cy="0" r="2.6" fill="#ffffff" opacity="0.9" />}
                    </g>
                  ) : f.fishId === 'mini_whale' ? (
                    <g>
                      <ellipse cx="0" cy="4.8" rx="10" ry="3.4" fill="rgba(10,58,62,0.28)" />
                      <g className="animate-fish-tail">
                        <path d="M-8,0 C-12,-4 -15,-4.5 -14,0 C-15,4.5 -12,4 -8,0 Z" fill="url(#fpWhaleGrad)" opacity="0.88" />
                      </g>
                      <ellipse cx="1" cy="0" rx="10" ry="5.6" fill="url(#fpWhaleGrad)" stroke="#0c4a6e" strokeWidth="0.8" />
                      <ellipse cx="2.5" cy="2.6" rx="6.2" ry="1.8" fill="#e0f2fe" opacity="0.85" />
                      <ellipse cx="2" cy="-2.5" rx="4.6" ry="1.4" fill="url(#fpWaterSheen)" />
                      <circle cx="6.8" cy="-0.6" r="1.15" fill="#0f172a" />
                      <circle cx="7.15" cy="-0.95" r="0.38" fill="#fff" />
                    </g>
                  ) : f.fishId === 'sweet_snail' ? (
                    <g>
                      <ellipse cx="0" cy="4.2" rx="6.5" ry="2.4" fill="rgba(10,58,62,0.24)" />
                      <ellipse cx="0" cy="0" rx="5.8" ry="4.5" fill="url(#fpSnailGrad)" stroke="#92400e" strokeWidth="0.75" />
                      <path d="M-1,-0.4 Q1,-2.6 2.6,-1 Q3.4,1 1.6,2.2 Q-1,3 -2.6,1" fill="none" stroke="#fef3c7" strokeWidth="0.9" strokeLinecap="round" />
                      <circle cx="5.8" cy="1" r="0.7" fill="#0f172a" />
                    </g>
                  ) : (
                    <>
                      <ellipse cx="0" cy="4" rx="8.8" ry="3.1" fill="rgba(10,58,62,0.27)" />
                      {/* Translucent flowing tail fin with swim wag */}
                      <g className="animate-fish-tail">
                        <path
                          d="M-7,0 Q-13,-5.8 -16.2,-3.6 Q-13.5,0 -16.2,3.6 Q-13,5.8 -7,0 Z"
                          fill={finColor}
                          stroke={bodyColor}
                          strokeWidth="0.55"
                          opacity="0.85"
                        />
                      </g>
                      {/* Translucent pectoral & dorsal fins */}
                      <ellipse cx="0" cy="3.8" rx="3.8" ry="1.8" fill={finColor} opacity="0.8" transform="rotate(24 0 3.8)" />
                      <path d="M-3,-3.6 Q1,-6.6 4.5,-3.6" fill={finColor} opacity="0.78" />
                      {/* Iridescent gradient body */}
                      <ellipse cx="0" cy="0" rx="9.2" ry="5" fill={`url(#${fishGradId})`} stroke="rgba(15,50,60,0.32)" strokeWidth="0.75" />
                      {/* Delicate scale arcs */}
                      <path d="M-3.5,-1.5 Q-1.8,0 -3.5,1.5 M0,-1.8 Q1.8,0 0,1.8" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="0.6" strokeLinecap="round" />
                      {/* Dorsal water refraction sheen */}
                      <ellipse cx="2" cy="-2.1" rx="4.6" ry="1.4" fill="url(#fpWaterSheen)" />
                      {/* Clear catchlight eye */}
                      <circle cx="5.4" cy="-0.8" r="1.25" fill="#1e293b" />
                      <circle cx="5.8" cy="-1.2" r="0.42" fill="#fff" />
                      <circle cx="5.1" cy="-0.45" r="0.22" fill="#fff" opacity="0.75" />
                    </>
                  )}
                  {f.readyToCollect && (
                    <g className="animate-ready-shimmer" transform="translate(0, -21)">
                      <circle cx="0" cy="0" r="3.8" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.9" />
                      <path d="M0,-2.3 L0.7,-0.7 L2.3,0 L0.7,0.7 L0,2.3 L-0.7,0.7 L-2.3,0 L-0.7,-0.7 Z" fill="#fff" />
                    </g>
                  )}
                </g>
              </g>
            );
          })}
        </g>

        {/* Compact Wooden Fishing Dock seated snugly on the east bank edge (clear of water center & label) */}
        <g transform="translate(116, -6)">
          <rect x="0" y="5" width="46" height="24" rx="3.5" fill="rgba(15,48,54,0.22)" />
          <rect x="6" y="18" width="6" height="14" rx="2" fill="#5c3515" stroke="#2e1808" strokeWidth="1.2" />
          <rect x="34" y="18" width="6" height="14" rx="2" fill="#5c3515" stroke="#2e1808" strokeWidth="1.2" />
          <rect x="0" y="0" width="46" height="23" rx="3" fill="#c48a47" stroke="#5c3515" strokeWidth="1.8" />
          {[9, 18, 27, 36].map((px) => (
            <line key={px} x1={px} y1="1.5" x2={px} y2="21.5" stroke="#854d1e" strokeWidth="1.4" opacity="0.85" />
          ))}
          <rect x="1" y="-5" width="6" height="10" rx="1.8" fill="#8f5b2d" stroke="#451a03" strokeWidth="1.2" />
          <rect x="1" y="17" width="6" height="10" rx="1.8" fill="#8f5b2d" stroke="#451a03" strokeWidth="1.2" />
          <rect x="39" y="-4" width="5.5" height="9" rx="1.6" fill="#8f5b2d" stroke="#451a03" strokeWidth="1.1" />
          <rect x="39" y="17" width="5.5" height="9" rx="1.6" fill="#8f5b2d" stroke="#451a03" strokeWidth="1.1" />
          <rect x="13" y="6" width="8" height="8" rx="2" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.1" />
        </g>

        {/* Smooth mossy shoreline pebbles tucked neatly along the earthen rim */}
        <g>
          <ellipse cx="-102" cy="-30" rx="12" ry="7.5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
          <ellipse cx="-88" cy="-40" rx="8.5" ry="5.5" fill="#94a3b8" stroke="#64748b" strokeWidth="1.1" />
          <ellipse cx="92" cy="-38" rx="10" ry="6.2" fill="#94a3b8" stroke="#64748b" strokeWidth="1.2" />
          <ellipse cx="66" cy="52" rx="10" ry="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
          <ellipse cx="-58" cy="54" rx="9.5" ry="5.8" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.1" />
        </g>

        {/* Veined Lotus Pads & Multi-Petal Pink Lotus Blossoms */}
        <g transform="translate(-58, 16)">
          <path d="M0 0 L10 -5 A14 8 0 1 0 12 3 Z" fill="#22c55e" stroke="#1b7a3e" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M0 0 L-7 -2 M0 0 L-5 5" stroke="#86efac" strokeWidth="0.8" opacity="0.7" />
        </g>
        <g transform="translate(52, -22)">
          <path d="M0 0 L-8 4 A14 8 0 1 0 -10 -3 Z" fill="#4ade80" stroke="#1f8a48" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M-2 -2 C-5 -10 -1 -13 3 -8 C1 -14 8 -14 7 -8 C11 -13 14 -9 9 -2 Z" fill="#f9a8d4" stroke="#be4b82" strokeWidth="1" strokeLinejoin="round" />
          <path d="M1 -2 C0 -8 5 -11 6 -2 Z" fill="#fbcfe8" />
          <circle cx="4" cy="-3.5" r="2.2" fill="#fde047" />
        </g>
        <g transform="translate(-18, 36)">
          <ellipse cx="0" cy="0" rx="10" ry="5.5" fill="#22c55e" stroke="#1b7a3e" strokeWidth="1.1" />
          <circle cx="2" cy="-2" r="2.5" fill="#fbcfe8" stroke="#be4b82" strokeWidth="0.8" />
        </g>
        <g transform="translate(46, 30)">
          <ellipse cx="0" cy="0" rx="9" ry="5" fill="#4ade80" stroke="#1f8a48" strokeWidth="1" />
        </g>

        {/* Reeds & cattails framing left & back banks */}
        <g transform="translate(-122, 16)" stroke="#2d7a4a" strokeWidth="2" strokeLinecap="round">
          <path d="M0 0 Q-4 -18 -7 -28" fill="none" />
          <path d="M6 2 Q5 -16 9 -25" fill="none" />
          <path d="M12 4 Q14 -12 16 -20" fill="none" />
          <ellipse cx="-7" cy="-28" rx="2.6" ry="5.6" fill="#925e2e" stroke="#6b421f" strokeWidth="1" />
          <ellipse cx="9" cy="-25" rx="2.2" ry="4.8" fill="#925e2e" stroke="#6b421f" strokeWidth="0.9" />
        </g>
        <g transform="translate(-52, -56)" stroke="#2d7a4a" strokeWidth="1.8" strokeLinecap="round">
          <path d="M0 0 Q-3 -14 -5 -22" fill="none" />
          <path d="M6 1 Q7 -12 10 -19" fill="none" />
          <ellipse cx="-5" cy="-22" rx="2.3" ry="4.8" fill="#925e2e" stroke="#6b421f" strokeWidth="0.9" />
        </g>

        {/* Locked Sign */}
        {!isUnlocked && (
          <g transform="translate(0, -10)">
            <rect x="-3" y="4" width="6" height="22" rx="1.5" fill="#a67238" stroke="#6d431e" strokeWidth="1.4" />
            <rect x="-46" y="-20" width="92" height="26" rx="7" fill="#d9973b" stroke="#8c5a18" strokeWidth="1.8" />
            <rect x="-42" y="-16" width="84" height="18" rx="4" fill="#fffbeb" stroke="#d4a054" strokeWidth="1" />
            <text x="0" y="-4" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#78350f">
              🔒 Mở khóa Lv.{POND_UNLOCK_LEVEL}
            </text>
          </g>
        )}

        {/* Unlocked Label & Ready Badge */}
        {isUnlocked && (
          <g transform="translate(0, -88)" pointerEvents="none">
            <rect
              x={-labelWidth / 2}
              y="-10"
              width={labelWidth}
              height="18"
              rx="9"
              fill="rgba(15,118,110,0.94)"
              stroke="#99f6e4"
              strokeWidth="1.6"
            />
            <text x="0" y="2.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#f0fdfa">
              {labelText}
            </text>
            {!readOnly && readyCount > 0 && (
              <g transform={`translate(${labelWidth / 2 - 2}, -7)`}>
                <circle cx="0" cy="0" r="8.5" fill="#e11d48" stroke="#ffffff" strokeWidth="1.6" />
                <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">
                  {readyCount}
                </text>
              </g>
            )}
          </g>
        )}
      </g>
    </g>
  );
};
