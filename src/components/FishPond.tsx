import React from 'react';
import { PondFish } from '../types/game';
import { FISH_CONFIG, POND_UNLOCK_LEVEL } from '../data/gameConfig';
import { soundService } from '../services/sound';

interface FishPondProps {
  fish: PondFish[];
  ownerLevel: number;
  centerX?: number;
  centerY?: number;
  readOnly?: boolean;
  onOpenPond: () => void;
}

const SWIM_SLOTS: Array<{ x: number; y: number; scale: number; delay: string; dur: string }> = [
  { x: -16, y: -5, scale: 0.92, delay: '0s', dur: '5.4s' },
  { x: 14, y: 6, scale: 0.85, delay: '-1.8s', dur: '6.2s' },
  { x: -2, y: 12, scale: 0.8, delay: '-3.1s', dur: '4.9s' },
  { x: 18, y: -8, scale: 0.78, delay: '-0.9s', dur: '6.6s' },
  { x: -20, y: 6, scale: 0.82, delay: '-2.4s', dur: '5.8s' },
  { x: 2, y: -12, scale: 0.76, delay: '-4.0s', dur: '6.0s' },
];

export const FishPond: React.FC<FishPondProps> = ({
  fish,
  ownerLevel,
  centerX = 152,
  centerY = 392,
  readOnly = false,
  onOpenPond,
}) => {
  const isUnlocked = ownerLevel >= POND_UNLOCK_LEVEL;
  const readyCount = fish.filter(f => f.readyToCollect).length;
  const PW = 88;
  const PH = 44;

  const rimPts = `0,${-PH - 6} ${PW + 10},0 0,${PH + 6} ${-PW - 10},0`;
  const bankPts = `0,${-PH} ${PW},0 0,${PH} ${-PW},0`;
  const waterPts = `0,${-PH + 6} ${PW - 9},2 0,${PH - 4} ${-PW + 9},2`;

  return (
    <g
      transform={`translate(${centerX}, ${centerY})`}
      className="iso-pond-group"
      role="button"
      aria-label="Mở Hồ Nuôi Cá"
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        soundService.playClick();
        onOpenPond();
      }}
    >
      <g className="iso-pond-inner">
        {/* Stable invisible hit area so hovering/clicking never flickers */}
        <polygon
          points={`0,${-PH - 10} ${PW + 16},0 0,${PH + 10} ${-PW - 16},0`}
          fill="transparent"
        />
        <defs>
          <radialGradient id="pondWaterGrad" cx="46%" cy="42%" r="60%">
            <stop offset="0%" stopColor={isUnlocked ? '#67e8f9' : '#bae6fd'} />
            <stop offset="45%" stopColor={isUnlocked ? '#14b8a6' : '#7dd3fc'} />
            <stop offset="82%" stopColor={isUnlocked ? '#0d9488' : '#38bdf8'} />
            <stop offset="100%" stopColor={isUnlocked ? '#0f766e' : '#0284c7'} />
          </radialGradient>
          <linearGradient id="pondRimGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id="pondBankGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c4a478" />
            <stop offset="100%" stopColor="#9c7a4f" />
          </linearGradient>
          <clipPath id="pondWaterClip">
            <polygon points={waterPts} />
          </clipPath>
        </defs>

        {/* Soft ground shadow under pond rim */}
        <polygon
          points={`0,${-PH - 2} ${PW + 14},6 0,${PH + 11} ${-PW - 14},6`}
          fill="rgba(30,52,58,0.2)"
        />

        {/* Hover glow */}
        <polygon
          className="iso-pond-hover-glow"
          points={`0,${-PH - 9} ${PW + 14},0 0,${PH + 9} ${-PW - 14},0`}
          fill="rgba(125,211,252,0.2)"
          stroke="#bae6fd"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Outer soft stone rim */}
        <polygon
          points={rimPts}
          fill="url(#pondRimGrad)"
          stroke="#64748b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Warm sandy bank edge */}
        <polygon
          points={bankPts}
          fill="url(#pondBankGrad)"
          stroke="#7c5f3a"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Deep jade-turquoise water surface */}
        <polygon
          points={waterPts}
          fill="url(#pondWaterGrad)"
          stroke="#115e59"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Animated water caustics, ripples & graceful swimming fish */}
        <g clipPath="url(#pondWaterClip)">
          <ellipse cx="-26" cy="-12" rx="30" ry="8.5" fill="rgba(255,255,255,0.24)" />
          <ellipse cx="26" cy="14" rx="24" ry="6" fill="rgba(153,246,228,0.22)" />

          {/* Ripples */}
          <ellipse
            cx="-12"
            cy="-2"
            rx="18"
            ry="8"
            fill="none"
            stroke="rgba(255,255,255,0.62)"
            strokeWidth="1.4"
            className="animate-water-ripple"
          />
          <ellipse
            cx="18"
            cy="10"
            rx="16"
            ry="7"
            fill="none"
            stroke="rgba(255,255,255,0.52)"
            strokeWidth="1.3"
            className="animate-water-ripple"
            style={{ animationDelay: '-1.6s' }}
          />

          {/* Animated Swimming Fish (soft outlines, flowing fins, no rigid whiskers) */}
          {isUnlocked && fish.slice(0, 6).map((f, idx) => {
            const cfg = FISH_CONFIG.find(c => c.id === f.fishId);
            const slot = SWIM_SLOTS[idx % SWIM_SLOTS.length];
            const bodyColor = cfg?.bodyColor ?? '#f59e0b';
            const finColor = cfg?.finColor ?? '#fde68a';
            return (
              <g key={f.id} transform={`translate(${slot.x}, ${slot.y}) scale(${slot.scale})`}>
                <g
                  className="animate-fish-swim"
                  style={{ animationDelay: slot.delay, animationDuration: slot.dur }}
                >
                  {f.fishId === 'golden_turtle' ? (
                    <g>
                      <ellipse cx="0" cy="4.5" rx="9" ry="4" fill="rgba(15,62,64,0.32)" />
                      <ellipse cx="-6" cy="-4.5" rx="3.5" ry="2" fill={finColor} stroke="#2d7a4a" strokeWidth="0.9" transform="rotate(-25 -6 -4.5)" />
                      <ellipse cx="-6" cy="4.5" rx="3.5" ry="2" fill={finColor} stroke="#2d7a4a" strokeWidth="0.9" transform="rotate(25 -6 4.5)" />
                      <ellipse cx="4.5" cy="-5" rx="4" ry="2.2" fill={finColor} stroke="#2d7a4a" strokeWidth="0.9" transform="rotate(20 4.5 -5)" />
                      <ellipse cx="4.5" cy="5" rx="4" ry="2.2" fill={finColor} stroke="#2d7a4a" strokeWidth="0.9" transform="rotate(-20 4.5 5)" />
                      <circle cx="10" cy="0" r="3.4" fill={finColor} stroke="#2d7a4a" strokeWidth="1" />
                      <circle cx="11.2" cy="-1.2" r="0.8" fill="#1f2937" />
                      <ellipse cx="0" cy="0" rx="8.2" ry="6.2" fill={bodyColor} stroke="#a66f18" strokeWidth="1.2" />
                      <path d="M-4 -2 H4 M-3 2 H3 M0 -5 V5" stroke="#fef9c3" strokeWidth="0.9" opacity="0.85" />
                      <ellipse cx="-2" cy="-2.2" rx="3.2" ry="1.4" fill="rgba(255,255,255,0.5)" />
                    </g>
                  ) : (
                    <>
                      <ellipse cx="0" cy="4" rx="8.5" ry="3" fill="rgba(15,62,64,0.28)" />
                      {/* Flowing fanned tail */}
                      <path d="M-7,0 Q-13,-5.5 -16,-3.5 Q-13.5,0 -16,3.5 Q-13,5.5 -7,0 Z" fill={finColor} opacity="0.9" />
                      {/* Side pectoral fin */}
                      <ellipse cx="0" cy="3.8" rx="3.6" ry="1.8" fill={finColor} opacity="0.8" transform="rotate(25 0 3.8)" />
                      {/* Streamlined body */}
                      <ellipse cx="0" cy="0" rx="9" ry="4.9" fill={bodyColor} stroke="rgba(15,50,60,0.35)" strokeWidth="0.9" />
                      {/* Glossy dorsal highlight */}
                      <ellipse cx="2" cy="-2" rx="4.4" ry="1.4" fill="rgba(255,255,255,0.58)" />
                      {/* Clear eye */}
                      <circle cx="5.2" cy="-0.8" r="1.2" fill="#1e293b" />
                      <circle cx="5.6" cy="-1.2" r="0.4" fill="#fff" />
                    </>
                  )}
                  {f.readyToCollect && (
                    <circle cx="0" cy="-9" r="3" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
                  )}
                </g>
              </g>
            );
          })}
        </g>

        {/* Smooth mossy corner boulders */}
        <g>
          <ellipse cx="-68" cy="-14" rx="11" ry="7" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
          <ellipse cx="-71" cy="-16.5" rx="4.5" ry="2.2" fill="#f8fafc" opacity="0.85" />
          <ellipse cx="-63" cy="-12" rx="4" ry="2.2" fill="#65a30d" opacity="0.55" />
          <ellipse cx="-56" cy="-20" rx="7" ry="5" fill="#94a3b8" stroke="#64748b" strokeWidth="1.2" />

          <ellipse cx="66" cy="-12" rx="10" ry="6.5" fill="#94a3b8" stroke="#64748b" strokeWidth="1.3" />
          <ellipse cx="75" cy="-5" rx="7" ry="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
          <ellipse cx="52" cy="24" rx="9" ry="5.5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
        </g>

        {/* Veined Lotus Pads & Multi-Petal Pink Lotus Blossom */}
        <g transform="translate(-34, 8)">
          <path d="M0 0 L8 -4 A11 6.5 0 1 0 10 2 Z" fill="#22c55e" stroke="#1b7a3e" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M0 0 L-6 -2 M0 0 L-4 4" stroke="#86efac" strokeWidth="0.7" opacity="0.7" />
        </g>
        <g transform="translate(32, -8)">
          <path d="M0 0 L-7 3 A12 7 0 1 0 -9 -2 Z" fill="#4ade80" stroke="#1f8a48" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M-2 -2 C-5 -9 -1 -12 3 -7 C1 -13 7 -13 6 -7 C10 -12 13 -8 8 -2 Z" fill="#f9a8d4" stroke="#be4b82" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M1 -2 C0 -7 4 -10 5 -2 Z" fill="#fbcfe8" />
          <circle cx="4" cy="-3.2" r="2" fill="#fde047" />
        </g>
        <g transform="translate(-10, 20)">
          <ellipse cx="0" cy="0" rx="7" ry="4" fill="#22c55e" stroke="#1b7a3e" strokeWidth="1" />
        </g>

        {/* Reeds & cattail */}
        <g transform="translate(-76, 4)" stroke="#2d7a4a" strokeWidth="1.7" strokeLinecap="round">
          <path d="M0 0 Q-3 -14 -5 -22" fill="none" />
          <path d="M5 2 Q4 -12 8 -19" fill="none" />
          <ellipse cx="-5" cy="-22" rx="2.3" ry="5" fill="#925e2e" stroke="#6b421f" strokeWidth="0.9" />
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
          <g transform="translate(0, -48)" pointerEvents="none">
            <rect
              x="-36"
              y="-10"
              width="72"
              height="18"
              rx="9"
              fill="rgba(15,118,110,0.9)"
              stroke="#99f6e4"
              strokeWidth="1.6"
            />
            <text x="0" y="2.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#f0fdfa">
              Ao Cá ({fish.length}/6)
            </text>
            {!readOnly && readyCount > 0 && (
              <g transform="translate(33, -7)">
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
