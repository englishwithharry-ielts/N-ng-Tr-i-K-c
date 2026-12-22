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

// Tọa độ nội bộ đã co gọn theo lòng hồ iso (PW=152, PH=76), chừa mép nâu & cầu gỗ bên phải
const SWIM_SLOTS: Array<{
  x: number;
  y: number;
  scale: number;
  dir: 1 | -1;
  delay: string;
  dur: string;
}> = [
  { x: -34, y: -14, scale: 0.92, dir: 1, delay: '0s', dur: '5.4s' },
  { x: 24, y: -18, scale: 0.88, dir: -1, delay: '-1.8s', dur: '6.2s' },
  { x: -6, y: 16, scale: 0.86, dir: 1, delay: '-3.1s', dur: '4.9s' },
  { x: 46, y: 8, scale: 0.85, dir: -1, delay: '-0.9s', dur: '6.6s' },
  { x: -58, y: -2, scale: 0.84, dir: 1, delay: '-2.4s', dur: '5.8s' },
  { x: 6, y: -32, scale: 0.84, dir: -1, delay: '-4.0s', dur: '6.0s' },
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
  koi: 1.05,
  golden_koi: 1.08,
  salmon: 1.02,
  tuna: 1.05,
  king_crab: 1.06,
  golden_turtle: 1.02,
  dragon_carp: 1.12,
  mini_whale: 1.15,
};

// Hệ số co sprite PNG để khớp tỉ lệ giống khung xem trong modal ao cá
const SPRITE_FIT = 0.56;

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
  const readyCount = fish.filter((f) => f.readyToCollect).length;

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
  // Vùng bơi an toàn nhỏ hơn mặt nước để cá không chạm viền nâu
  const safeSwimPath = roundedIsoDiamond(PW - 34, PH - 20, 18);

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
          <clipPath id="pondSafeFishClip">
            <path d={safeSwimPath} />
          </clipPath>
          <linearGradient id="fpWaterSheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        <path
          className="iso-pond-hover-glow"
          d={rimPath}
          fill="rgba(125,211,252,0.18)"
          stroke="#bae6fd"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d={rimPath} fill="url(#pondRimGrad)" stroke="#5c462b" strokeWidth="1.8" strokeLinejoin="round" />
        <path d={bankPath} fill="url(#pondBankGrad)" stroke="#6e5332" strokeWidth="1.4" strokeLinejoin="round" />
        <path d={waterPath} fill="url(#pondWaterGrad)" stroke="#0f766e" strokeWidth="1.6" strokeLinejoin="round" />

        <g clipPath="url(#pondWaterClip)">
          <ellipse cx="-42" cy="-22" rx="46" ry="13" fill="rgba(255,255,255,0.22)" />
          <ellipse cx="44" cy="24" rx="38" ry="10" fill="rgba(153,246,228,0.22)" />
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
        </g>

        {/* Lớp cá bơi được khóa trong vùng an toàn & đồng bộ tỉ lệ sprite */}
        <g clipPath="url(#pondSafeFishClip)">
          {isUnlocked &&
            fish.slice(0, 6).map((f, idx) => {
              const cfg = FISH_CONFIG.find((c) => c.id === f.fishId);
              const slot = SWIM_SLOTS[idx % SWIM_SLOTS.length];
              const spriteUrl = resolveLocalFishSprite(f.fishId) ?? cfg?.imageUrl;
              const s = (FISH_SCALE[f.fishId] ?? 1) * SPRITE_FIT;
              const bodyColor = cfg?.bodyColor ?? '#f59e0b';
              const finColor = cfg?.finColor ?? '#fde68a';

              return (
                <g
                  key={f.id}
                  transform={`translate(${slot.x}, ${slot.y}) scale(${slot.scale})`}
                >
                  <g
                    className="animate-fish-swim"
                    style={{
                      animationDelay: slot.delay,
                      animationDuration: slot.dur,
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                    }}
                  >
                    {spriteUrl ? (
                      <g transform={`scale(${slot.dir}, 1)`}>
                        <ellipse
                          cx="0"
                          cy={10 * s}
                          rx={18 * s}
                          ry={5 * s}
                          fill="rgba(10,58,62,0.25)"
                        />
                        <image
                          href={spriteUrl}
                          x={-26 * s}
                          y={-22 * s}
                          width={52 * s}
                          height={40 * s}
                          preserveAspectRatio="xMidYMid meet"
                        />
                      </g>
                    ) : (
                      <g transform={`scale(${slot.dir}, 1)`}>
                        <ellipse cx="0" cy="4" rx="7" ry="2.6" fill="rgba(10,58,62,0.25)" />
                        <ellipse
                          cx="0"
                          cy="0"
                          rx="7.5"
                          ry="4"
                          fill={bodyColor}
                          stroke={finColor}
                          strokeWidth="0.9"
                        />
                      </g>
                    )}

                    {f.readyToCollect && (
                      <g className="animate-ready-shimmer" transform="translate(0, -16)">
                        <circle cx="0" cy="0" r="3.4" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.9" />
                        <path
                          d="M0,-2 L0.6,-0.6 L2,0 L0.6,0.6 L0,2 L-0.6,0.6 L-2,0 L-0.6,-0.6 Z"
                          fill="#fff"
                        />
                      </g>
                    )}
                  </g>
                </g>
              );
            })}
        </g>

        {/* Cầu gỗ */}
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

        {/* Sỏi & sen (giữ nguyên như bản cũ) */}
        <g>
          <ellipse cx="-102" cy="-30" rx="12" ry="7.5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
          <ellipse cx="-88" cy="-40" rx="8.5" ry="5.5" fill="#94a3b8" stroke="#64748b" strokeWidth="1.1" />
          <ellipse cx="92" cy="-38" rx="10" ry="6.2" fill="#94a3b8" stroke="#64748b" strokeWidth="1.2" />
          <ellipse cx="66" cy="52" rx="10" ry="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
          <ellipse cx="-58" cy="54" rx="9.5" ry="5.8" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.1" />
        </g>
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
