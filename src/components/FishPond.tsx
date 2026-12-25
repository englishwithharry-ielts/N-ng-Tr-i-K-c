import React, { useState } from 'react';
import { PondFish } from '../types/game';
import { FISH_CONFIG, POND_UNLOCK_LEVEL } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { getMapSprite } from './OpenWorldScenery';
import { MapProximityLabel } from './MapProximityLabel';

interface FishPondProps {
  fish: PondFish[];
  ownerLevel: number;
  pondCapacity?: number;
  centerX?: number;
  centerY?: number;
  readOnly?: boolean;
  zoom?: number;
  hideLabel?: boolean;
  editorActive?: boolean;
  onOpenPond: () => void;
}

const POND_FISH_SLOTS: Array<{
  x: number;
  y: number;
  scale: number;
  dir: 1 | -1;
  delay: string;
  dur: string;
}> = [
  { x: -56, y: -14, scale: 0.92, dir: 1, delay: '0s', dur: '5.5s' },
  { x: 26, y: -18, scale: 0.88, dir: -1, delay: '-1.6s', dur: '6.2s' },
  { x: -16, y: 18, scale: 0.9, dir: 1, delay: '-2.8s', dur: '5.1s' },
  { x: 48, y: 12, scale: 0.86, dir: -1, delay: '-0.8s', dur: '6.5s' },
  { x: -72, y: 8, scale: 0.84, dir: 1, delay: '-3.4s', dur: '5.9s' },
  { x: 4, y: -28, scale: 0.84, dir: -1, delay: '-4.2s', dur: '6.1s' },
];

// ĐÚNG THƯ MỤC GIỐNG FishPondModal.tsx: ../assets/pond/*.png
const POND_SPRITES = import.meta.glob('../assets/pond/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const FISH_ID_TO_FILE: Record<string, string> = {
  carp: 'ca-chep-vang',
  veil_goldfish: 'ca-chep-vang',
  tilapia: 'ca-ro-phi',
  guppy: 'ca-bay-mau',
  snakehead: 'ca-loc',
  catfish: 'ca-tre',
  giant_prawn: 'tom-cang-xanh',
  field_crab: 'cua-dong',
  squid: 'muc-ong',
  scallop: 'so-diep',
  salmon: 'ca-hoi',
  tuna: 'ca-ngu',
  crayfish: 'tom-hum-dat',
  mini_octopus: 'bach-tuoc-mini',
  king_crab: 'cua-hoang-de',
  dragon_carp: 'ca-rong-kim-long',
  golden_turtle: 'rua-vang-may-man',
  deep_pearl: 'ngoc-trai-bien-sau',
  mini_whale: 'ca-voi-mini-canh',
  koi: 'ca-koi',
  golden_koi: 'ca-koi',
  clownfish: 'ca-he',
  starlight_seahorse: 'ca-ngua-anh-sao',
  starfish_seahorse: 'ca-ngua-anh-sao',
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

function resolveLocalFishSprite(fishId: string, fallbackUrl?: string): string | undefined {
  const fileName = FISH_ID_TO_FILE[fishId];
  if (fileName) {
    const matched = POND_SPRITES[`../assets/pond/${fileName}.png`];
    if (matched) return matched;
  }
  return fallbackUrl;
}

export const FishPond: React.FC<FishPondProps> = ({
  fish,
  ownerLevel,
  pondCapacity = 6,
  centerX = 152,
  centerY = 392,
  readOnly = false,
  zoom = 1,
  hideLabel = false,
  editorActive = false,
  onOpenPond,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const isUnlocked = ownerLevel >= POND_UNLOCK_LEVEL;
  const displayCap = Math.max(pondCapacity, fish.length);
  const labelText = `🐟 Ao Cá (${fish.length}/${displayCap})`;
  const readyCount = fish.filter((f) => f.readyToCollect).length;

  const pondSprite = getMapSprite('pond');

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
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        soundService.playClick();
        onOpenPond();
      }}
    >
      <g className="iso-pond-inner">
        <ellipse cx="6" cy="2" rx={PW + 16} ry={PH + 12} fill="transparent" />

        {pondSprite ? (
          <g>
            {/* Hover glow behind sprite */}
            <ellipse
              className="iso-pond-hover-glow"
              cx="0"
              cy="4"
              rx={PW + 6}
              ry={PH + 4}
              fill="rgba(125,211,252,0.18)"
              stroke="#bae6fd"
              strokeWidth="4"
            />
            <image
              href={pondSprite}
              x={-172}
              y={-104}
              width={344}
              height={212}
              preserveAspectRatio="xMidYMid meet"
              style={{
                filter: isUnlocked ? undefined : 'brightness(0.95) saturate(0.8)',
              }}
            />
          </g>
        ) : (
          /* Fallback SVG cũ nếu chưa có file pond.png */
          <>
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

            {/* Recessed earth rim */}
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

            {/* Jade-turquoise water surface */}
            <path
              d={waterPath}
              fill="url(#pondWaterGrad)"
              stroke="#0f766e"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Water caustics & ripples */}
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

            {/* Veined Lotus Pads & Pink Lotus Blossoms */}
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

            {/* Compact Wooden Fishing Dock seated snugly on the east bank edge */}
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

            {/* Smooth mossy shoreline pebbles */}
            <g>
              <ellipse cx="-102" cy="-30" rx="12" ry="7.5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
              <ellipse cx="-88" cy="-40" rx="8.5" ry="5.5" fill="#94a3b8" stroke="#64748b" strokeWidth="1.1" />
              <ellipse cx="92" cy="-38" rx="10" ry="6.2" fill="#94a3b8" stroke="#64748b" strokeWidth="1.2" />
              <ellipse cx="66" cy="52" rx="10" ry="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
              <ellipse cx="-58" cy="54" rx="9.5" ry="5.8" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.1" />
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
          </>
        )}

        {/* Lớp cá hiển thị PNG giống hệt bên trong FishPondModal */}
        {isUnlocked &&
          fish.slice(0, 6).map((f, idx) => {
            const cfg = FISH_CONFIG.find((c) => c.id === f.fishId);
            const slot = POND_FISH_SLOTS[idx % POND_FISH_SLOTS.length];
            const spriteUrl = resolveLocalFishSprite(f.fishId, cfg?.imageUrl);
            const s = (FISH_SCALE[f.fishId] ?? 1) * slot.scale;

            return (
              <g key={f.id} transform={`translate(${slot.x}, ${slot.y})`}>
                <g
                  className="animate-fish-swim"
                  style={{
                    animationDelay: slot.delay,
                    animationDuration: slot.dur,
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                  }}
                >
                  {/* Bóng mềm dưới nước */}
                  <ellipse
                    cx="0"
                    cy={11 * s}
                    rx={15 * s}
                    ry={4.5 * s}
                    fill="rgba(15, 23, 42, 0.22)"
                  />

                  {/* Sprite cá PNG rõ nét, lật theo hướng bơi */}
                  <g transform={`scale(${slot.dir * s}, ${s})`}>
                    {spriteUrl ? (
                      <image
                        href={spriteUrl}
                        x={-28}
                        y={-24}
                        width={56}
                        height={48}
                        preserveAspectRatio="xMidYMid meet"
                      />
                    ) : (
                      <ellipse
                        cx="0"
                        cy="0"
                        rx="12"
                        ry="7"
                        fill={cfg?.bodyColor ?? '#38bdf8'}
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                    )}
                  </g>

                  {/* Bong bóng trạng thái khi sẵn sàng thu hoạch */}
                  {f.readyToCollect && (
                    <g transform={`translate(0, ${-26 * s})`}>
                      <circle cx="0" cy="0" r="9" fill="#ffffff" stroke="#f59e0b" strokeWidth="2" />
                      <circle cx="0" cy="0" r="4" fill="#fbbf24" />
                    </g>
                  )}
                </g>
              </g>
            );
          })}

        {/* Locked Sign */}
        {!isUnlocked && (
          <g transform="translate(0, -10)" pointerEvents="none">
            <rect x="-3" y="4" width="6" height="22" rx="1.5" fill="#a67238" stroke="#6d431e" strokeWidth="1.4" />
            <rect x="-46" y="-20" width="92" height="26" rx="13" fill="#fffaf0" stroke="#6c4732" strokeWidth="2" />
            <text x="0" y="-3" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#7c2d12">
              {`🔒 Cấp ${POND_UNLOCK_LEVEL}`}
            </text>
          </g>
        )}

        {/* Unlocked Label (hover only / faint in editor) & Always-on Compact Ready Badge */}
        {(isUnlocked || editorActive) && (
          <MapProximityLabel
            text={labelText}
            y={-88}
            zoom={zoom}
            isHovered={isUnlocked && isHovered && !hideLabel}
            editorActive={editorActive}
          />
        )}
        {isUnlocked && !readOnly && readyCount > 0 && (
          <g transform="translate(86, -68)" pointerEvents="none">
            <circle cx="0" cy="0" r="10" fill="#e11d48" stroke="#ffffff" strokeWidth="2" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">
              {readyCount}
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
