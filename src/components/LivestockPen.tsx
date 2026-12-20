import React from 'react';
import { FarmAnimal } from '../types/game';
import { soundService } from '../services/sound';

interface LivestockPenProps {
  animals: FarmAnimal[];
  centerX: number;
  centerY: number;
  onOpenAnimals: () => void;
}

const PW = 126; // isometric diamond half-width (2:1 ratio)
const PH = 63;  // isometric diamond half-height
const PEN_EXTRUDE = 12;

function penDiamond(cx: number, cy: number, hw: number, hh: number): string {
  return `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`;
}

// Soft 2.5D product icon rendered inside the compact harvest-ready bubble above an animal
const ReadyProductIcon: React.FC<{ animalId: string }> = ({ animalId }) => {
  switch (animalId) {
    case 'chicken':
      return (
        <g>
          <ellipse cx="0" cy="0" rx="5.2" ry="6.8" fill="#fffdf5" stroke="#c89f68" strokeWidth="1.2" />
          <ellipse cx="-1.6" cy="-2.2" rx="1.6" ry="2.2" fill="#ffffff" opacity="0.9" />
        </g>
      );
    case 'bantam':
      return (
        <g>
          <ellipse cx="0" cy="0" rx="4.9" ry="6.3" fill="#fde68a" stroke="#c48a2c" strokeWidth="1.2" />
          <ellipse cx="-1.4" cy="-2" rx="1.5" ry="2" fill="#fffbeb" opacity="0.85" />
        </g>
      );
    case 'duck':
      return (
        <g>
          <ellipse cx="0" cy="0" rx="5.4" ry="7" fill="#e0f2fe" stroke="#5da3c9" strokeWidth="1.2" />
          <ellipse cx="-1.6" cy="-2" rx="1.6" ry="2.2" fill="#ffffff" opacity="0.85" />
        </g>
      );
    case 'cow':
      return (
        <g>
          <rect x="-4.5" y="-5" width="9" height="10.2" rx="2.6" fill="#f8fafc" stroke="#6495c9" strokeWidth="1.2" />
          <rect x="-3" y="-7.2" width="6" height="2.8" rx="1.1" fill="#38bdf8" stroke="#3b82b6" strokeWidth="1" />
        </g>
      );
    case 'sheep':
      return (
        <g>
          <circle cx="0" cy="0" r="5.8" fill="#fffaf0" stroke="#c4a67d" strokeWidth="1.2" />
          <path d="M-3.5 -2 Q0 2 3.5 -2 M-3.5 2 Q0 -1 3.5 2" stroke="#d4b48a" strokeWidth="1.1" fill="none" />
        </g>
      );
    case 'pig':
      return (
        <g>
          <path d="M-6 1 C-6 -6 6 -6 6 1 Z" fill="#c08040" stroke="#7c4e24" strokeWidth="1.1" />
          <rect x="-2.2" y="1" width="4.4" height="4.4" rx="1.2" fill="#fde8c4" stroke="#a67c52" strokeWidth="1" />
        </g>
      );
    case 'rabbit':
      return (
        <g fill="#4ade80" stroke="#2d8a4e" strokeWidth="1">
          <circle cx="-2.8" cy="-2.2" r="2.7" />
          <circle cx="2.8" cy="-2.2" r="2.7" />
          <circle cx="-2.8" cy="2.4" r="2.7" />
          <circle cx="2.8" cy="2.4" r="2.7" />
        </g>
      );
    default:
      return <circle cx="0" cy="0" r="5" fill="#fde047" stroke="#c49421" strokeWidth="1.2" />;
  }
};

// Soft Digital Cartoon 2.5D SVG sprites for all farm animals (hue-matched soft outlines + volume highlights)
const AnimalSprite: React.FC<{ animalId: string; flip?: boolean }> = ({ animalId, flip = false }) => {
  const dir = flip ? -1 : 1;
  switch (animalId) {
    case 'chicken':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-4 -1 V-6 M4 -1 V-6" stroke="#ea7325" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M-10 -14 C-18 -18 -16 -24 -10 -19" fill="#fef3c7" stroke="#b59467" strokeWidth="1.3" strokeLinejoin="round" />
          <ellipse cx="0" cy="-12" rx="12" ry="9.5" fill="#fffdf5" stroke="#b59467" strokeWidth="1.5" />
          <ellipse cx="-2" cy="-15.5" rx="7" ry="4" fill="#ffffff" opacity="0.7" />
          <path d="M-6 -12 C-2 -16 5 -14 3 -8 C-1 -6 -5 -8 -6 -12 Z" fill="#f3e5ab" stroke="#bfa062" strokeWidth="1.2" />
          <circle cx="8" cy="-20" r="7.2" fill="#fffdf5" stroke="#b59467" strokeWidth="1.4" />
          <circle cx="6.2" cy="-22.8" r="2.6" fill="#ffffff" opacity="0.7" />
          <path d="M5 -27 C5 -31 9 -32 10 -28 C12 -31 15 -28 12 -24" fill="#ef5350" stroke="#b53430" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="14,-21 20,-19 14,-17" fill="#fb923c" stroke="#c45c1a" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="10.5" cy="-21" r="1.4" fill="#2d1e14" />
          <circle cx="11" cy="-21.4" r="0.45" fill="#ffffff" />
        </g>
      );
    case 'bantam':
      return (
        <g transform={`scale(${dir * 0.92}, 0.92)`}>
          <path d="M-3 -1 V-6 M4 -1 V-6" stroke="#cc7b29" strokeWidth="2" strokeLinecap="round" />
          <path d="M-8 -13 C-19 -20 -20 -30 -10 -24 C-14 -28 -6 -32 -4 -20" fill="#2c3e50" stroke="#1f2d3a" strokeWidth="1.3" strokeLinejoin="round" />
          <ellipse cx="0" cy="-12" rx="10.5" ry="8.5" fill="#e69138" stroke="#99561a" strokeWidth="1.5" />
          <ellipse cx="-2" cy="-15" rx="6" ry="3.2" fill="#ffd98a" opacity="0.5" />
          <path d="M-5 -12 C-1 -16 5 -14 3 -8 C-1 -6 -4 -8 -5 -12 Z" fill="#facc15" stroke="#b58316" strokeWidth="1.1" />
          <circle cx="7.5" cy="-20" r="6.8" fill="#fbbf24" stroke="#a66e14" strokeWidth="1.4" />
          <path d="M4 -26 C4 -31 8 -32 9.5 -27 C11.5 -31 14 -27 11 -23" fill="#e53935" stroke="#a82825" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="13.5,-21 19.5,-19 13.5,-17" fill="#f97316" stroke="#b84a10" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="10" cy="-21" r="1.4" fill="#2d1e14" />
          <circle cx="10.5" cy="-21.4" r="0.45" fill="#ffffff" />
        </g>
      );
    case 'duck':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-4 -1 V-5 M4 -1 V-5" stroke="#ea7325" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="-1" cy="-11" rx="13" ry="8.5" fill="#fef9c3" stroke="#c4a65a" strokeWidth="1.5" />
          <ellipse cx="-3" cy="-14.5" rx="7.5" ry="3.5" fill="#fffdf0" opacity="0.8" />
          <path d="M-7 -12 C-1 -15 6 -13 4 -8 C0 -6 -6 -8 -7 -12 Z" fill="#fde047" stroke="#c4a321" strokeWidth="1.1" />
          <circle cx="9" cy="-19" r="7" fill="#fef9c3" stroke="#c4a65a" strokeWidth="1.4" />
          <ellipse cx="17" cy="-18" rx="5.2" ry="2.8" fill="#fb923c" stroke="#c45c1a" strokeWidth="1.2" />
          <circle cx="11" cy="-20.5" r="1.4" fill="#2d1e14" />
          <circle cx="11.4" cy="-21" r="0.45" fill="#ffffff" />
        </g>
      );
    case 'rabbit':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <ellipse cx="4" cy="-31" rx="3" ry="8.5" fill="#ffffff" stroke="#b89da2" strokeWidth="1.3" transform="rotate(-12 4 -31)" />
          <ellipse cx="9" cy="-31" rx="3" ry="8.5" fill="#ffffff" stroke="#b89da2" strokeWidth="1.3" transform="rotate(8 9 -31)" />
          <ellipse cx="9" cy="-31" rx="1.4" ry="5.5" fill="#fda4af" transform="rotate(8 9 -31)" />
          <circle cx="-11" cy="-9" r="4.5" fill="#ffffff" stroke="#b89da2" strokeWidth="1.3" />
          <ellipse cx="-1" cy="-10" rx="10.5" ry="9" fill="#ffffff" stroke="#b89da2" strokeWidth="1.4" />
          <ellipse cx="-3" cy="-13" rx="6" ry="3.4" fill="#fff5f7" opacity="0.9" />
          <circle cx="7" cy="-19" r="7.5" fill="#ffffff" stroke="#b89da2" strokeWidth="1.4" />
          <circle cx="10" cy="-20" r="1.3" fill="#2d1e14" />
          <circle cx="10.4" cy="-20.4" r="0.4" fill="#ffffff" />
          <circle cx="14" cy="-17.5" r="1.5" fill="#fb7185" />
        </g>
      );
    case 'pig':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-8 -1 V-6 M-2 -1 V-6 M5 -1 V-6 M9 -1 V-6" stroke="#d46a94" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="-1" cy="-12" rx="14.5" ry="10.5" fill="#fbcfe8" stroke="#c07394" strokeWidth="1.5" />
          <ellipse cx="-3" cy="-16.5" rx="8.5" ry="4" fill="#fff0f7" opacity="0.7" />
          <circle cx="10" cy="-16" r="8.2" fill="#fbcfe8" stroke="#c07394" strokeWidth="1.4" />
          <ellipse cx="16.5" cy="-14.5" rx="4.4" ry="3.2" fill="#f472b6" stroke="#b84a7c" strokeWidth="1.2" />
          <circle cx="15.3" cy="-14.6" r="0.8" fill="#6b2144" />
          <circle cx="17.7" cy="-14.6" r="0.8" fill="#6b2144" />
          <circle cx="12" cy="-18.5" r="1.3" fill="#2d1e14" />
          <circle cx="12.4" cy="-19" r="0.4" fill="#ffffff" />
        </g>
      );
    case 'sheep':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-7 -1 V-7 M-1 -1 V-7 M5 -1 V-7 M9 -1 V-7" stroke="#6b635b" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="-7" cy="-14" r="8.5" fill="#fffdf9" stroke="#bfb4a4" strokeWidth="1.4" />
          <circle cx="2" cy="-16" r="9.5" fill="#fffdf9" stroke="#bfb4a4" strokeWidth="1.4" />
          <circle cx="0" cy="-12" r="9" fill="#fffdf9" />
          <ellipse cx="-1" cy="-19" rx="6" ry="3.2" fill="#ffffff" opacity="0.85" />
          <ellipse cx="11.5" cy="-16" rx="6.2" ry="7" fill="#5a5048" stroke="#3b332d" strokeWidth="1.3" />
          <circle cx="13.5" cy="-17.5" r="1.3" fill="#ffffff" />
          <circle cx="7" cy="-21" r="4.5" fill="#fffdf9" stroke="#bfb4a4" strokeWidth="1.2" />
        </g>
      );
    case 'cow':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-10 -1 V-8 M-3 -1 V-8 M6 -1 V-8 M11 -1 V-8" stroke="#57534e" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="0" cy="-15" rx="17" ry="11.5" fill="#ffffff" stroke="#a69f96" strokeWidth="1.5" />
          <ellipse cx="-4" cy="-20.5" rx="9" ry="3.5" fill="#ffffff" opacity="0.9" />
          <ellipse cx="-6" cy="-18" rx="5.5" ry="4" fill="#44403c" opacity="0.88" />
          <ellipse cx="3" cy="-11" rx="4.5" ry="3.2" fill="#44403c" opacity="0.88" />
          <rect x="8" y="-29" width="14" height="15" rx="5.2" fill="#ffffff" stroke="#a69f96" strokeWidth="1.4" />
          <path d="M10 -29 L7 -34 M19 -29 L22 -34" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="16.5" cy="-18" rx="5.8" ry="3.8" fill="#fbcfe8" stroke="#c07394" strokeWidth="1.2" />
          <circle cx="13" cy="-23.5" r="1.4" fill="#2d1e14" />
          <circle cx="19" cy="-23.5" r="1.4" fill="#2d1e14" />
        </g>
      );
    default:
      return <circle cx="0" cy="-12" r="10" fill="#fde047" stroke="#c49421" strokeWidth="1.5" />;
  }
};

// Soft wood-grain isometric fence helpers scoped to the livestock pen
const PenRail: React.FC<{ x1: number; y1: number; x2: number; y2: number }> = ({ x1, y1, x2, y2 }) => (
  <g>
    <line x1={x1} y1={y1 + 2} x2={x2} y2={y2 + 2} stroke="rgba(62,40,18,0.16)" strokeWidth="6" strokeLinecap="round" />
    <line x1={x1} y1={y1 - 21} x2={x2} y2={y2 - 21} stroke="#7c4e24" strokeWidth="7.4" strokeLinecap="round" />
    <line x1={x1} y1={y1 - 21} x2={x2} y2={y2 - 21} stroke="#c88d50" strokeWidth="4.8" strokeLinecap="round" />
    <line x1={x1} y1={y1 - 22.3} x2={x2} y2={y2 - 22.3} stroke="#e3b178" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
    <line x1={x1} y1={y1 - 10} x2={x2} y2={y2 - 10} stroke="#7c4e24" strokeWidth="7.4" strokeLinecap="round" />
    <line x1={x1} y1={y1 - 10} x2={x2} y2={y2 - 10} stroke="#b3743b" strokeWidth="4.8" strokeLinecap="round" />
  </g>
);

const PenPost: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <ellipse cx={x} cy={y + 1.5} rx="6.5" ry="3.2" fill="rgba(55,35,14,0.22)" />
    <rect x={x - 4.5} y={y - 29} width="9" height="30" rx="2.4" fill="#ad713c" stroke="#70431d" strokeWidth="1.4" />
    <rect x={x - 2.6} y={y - 27} width="2.4" height="25" rx="1.2" fill="#d9a067" opacity="0.75" />
    <ellipse cx={x} cy={y - 29} rx="4.5" ry="1.8" fill="#dfb07c" opacity="0.85" />
  </g>
);

// Non-overlapping anchor positions inside the isometric pen diamond
const ANIMAL_SLOTS: Array<{ dx: number; dy: number; flip?: boolean }> = [
  { dx: -26, dy: 12, flip: false },
  { dx: 20, dy: 20, flip: true },
  { dx: -2, dy: -6, flip: false },
  { dx: -56, dy: 24, flip: false },
  { dx: 48, dy: 2, flip: true },
  { dx: 12, dy: 44, flip: true },
  { dx: -24, dy: 38, flip: false },
  { dx: 52, dy: 26, flip: true },
  { dx: -46, dy: -8, flip: false },
  { dx: 28, dy: -18, flip: true },
];

export const LivestockPen: React.FC<LivestockPenProps> = ({
  animals,
  centerX,
  centerY,
  onOpenAnimals,
}) => {
  const top = { x: centerX, y: centerY - PH };
  const right = { x: centerX + PW, y: centerY };
  const bottom = { x: centerX, y: centerY + PH };
  const left = { x: centerX - PW, y: centerY };

  const readyCount = animals.filter(a => a.readyToCollect).length;

  const visibleAnimals = animals
    .slice(0, 10)
    .map((animal, idx) => {
      const slot = ANIMAL_SLOTS[idx % ANIMAL_SLOTS.length];
      return { animal, idx, x: centerX + slot.dx, y: centerY + slot.dy, flip: slot.flip };
    })
    .sort((a, b) => a.y - b.y);

  const frontLeftMid = { x: (left.x + bottom.x) * 0.5, y: (left.y + bottom.y) * 0.5 };
  const frontRightMid = { x: (right.x + bottom.x) * 0.5, y: (right.y + bottom.y) * 0.5 };

  return (
    <g
      className="iso-pen-group"
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        soundService.playClick();
        onOpenAnimals();
      }}
      role="button"
      aria-label="Mở Chuồng Trại Vật Nuôi"
    >
      <defs>
        <linearGradient id="penGroundGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4e0a1" />
          <stop offset="50%" stopColor="#e3c474" />
          <stop offset="100%" stopColor="#cca352" />
        </linearGradient>
        <linearGradient id="penCoopRoofLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7d377" />
          <stop offset="100%" stopColor="#d99f3c" />
        </linearGradient>
        <linearGradient id="penCoopRoofRight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#dfa43e" />
          <stop offset="100%" stopColor="#b57c22" />
        </linearGradient>
        <linearGradient id="penCoopWallLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d18e4f" />
          <stop offset="100%" stopColor="#a86932" />
        </linearGradient>
        <linearGradient id="penCoopWallRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a66935" />
          <stop offset="100%" stopColor="#824d23" />
        </linearGradient>
      </defs>

      {/* Soft contact shadow under pen pad */}
      <polygon
        points={penDiamond(centerX + 2, centerY + PEN_EXTRUDE + 4, PW + 6, PH + 4)}
        fill="rgba(42,32,12,0.18)"
      />

      {/* Golden hover glow border */}
      <polygon
        className="iso-pen-hover-glow"
        points={penDiamond(centerX, centerY, PW + 6, PH + 4)}
        fill="rgba(253,224,71,0.18)"
        stroke="#fde047"
        strokeWidth="4"
        strokeLinejoin="round"
        filter="url(#hoverGoldGlow)"
      />

      {/* Soft extruded earth edge */}
      <polygon
        points={`${left.x},${left.y} ${bottom.x},${bottom.y} ${bottom.x},${bottom.y + PEN_EXTRUDE} ${left.x},${left.y + PEN_EXTRUDE}`}
        fill="#a37b42"
        stroke="#6d4c24"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon
        points={`${bottom.x},${bottom.y} ${right.x},${right.y} ${right.x},${right.y + PEN_EXTRUDE} ${bottom.x},${bottom.y + PEN_EXTRUDE}`}
        fill="#846131"
        stroke="#6d4c24"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Pasture ground diamond */}
      <polygon
        points={penDiamond(centerX, centerY, PW, PH)}
        fill="url(#penGroundGrad)"
        stroke="#5f9434"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Soft mossy clover patches & straw wisps */}
      <ellipse cx={centerX - 42} cy={centerY + 8} rx="32" ry="12" fill="#8ad857" opacity="0.48" />
      <ellipse cx={centerX + 44} cy={centerY - 4} rx="28" ry="10" fill="#92df5f" opacity="0.4" />
      <path
        d={`M${centerX - 18} ${centerY + 28} l6 -2 M${centerX - 14} ${centerY + 32} l5 -3 M${centerX + 28} ${centerY + 30} l7 -1 M${centerX + 3} ${centerY + 12} l6 1`}
        stroke="#b88832"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Back wooden fence rails */}
      <PenRail x1={left.x} y1={left.y} x2={top.x} y2={top.y} />
      <PenRail x1={top.x} y1={top.y} x2={right.x} y2={right.y} />

      <PenPost x={left.x} y={left.y} />
      <PenPost x={(left.x + top.x) * 0.5} y={(left.y + top.y) * 0.5} />
      <PenPost x={top.x} y={top.y} />
      <PenPost x={(top.x + right.x) * 0.5} y={(top.y + right.y) * 0.5} />
      <PenPost x={right.x} y={right.y} />

      {/* Cozy Wooden Animal Coop / Thatched Straw Shed */}
      <g transform={`translate(${centerX - 6}, ${centerY - 46})`}>
        <ellipse cx="4" cy="24" rx="46" ry="16" fill="rgba(55,35,14,0.22)" />
        <polygon points="8,24 38,10 38,-18 8,-4" fill="url(#penCoopWallRight)" stroke="#683e1d" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="-34,10 8,24 8,-4 -34,-18" fill="url(#penCoopWallLeft)" stroke="#683e1d" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-20 14 V-1 C-20 -8 -6 -8 -6 -1 V19 Z" fill="#4f2d14" stroke="#683e1d" strokeWidth="1.4" />
        {/* Straw Roof */}
        <polygon points="-42,-14 -6,-42 46,-16 8,2" fill="url(#penCoopRoofRight)" stroke="#8c5a18" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="-42,-14 -6,-42 12,-28 8,2" fill="url(#penCoopRoofLeft)" stroke="#8c5a18" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M-26,-16 L-10,-32 M-14,-10 L2,-28 M-2,-4 L14,-22 M18,-26 L34,-14 M26,-20 L40,-12" stroke="#a66f1c" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <line x1="-6" y1="-42" x2="26" y2="-26" stroke="#996419" strokeWidth="3.6" strokeLinecap="round" />
        <line x1="-6" y1="-42.8" x2="26" y2="-26.8" stroke="#fde68a" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Feeding Trough */}
      <g transform={`translate(${centerX - 66}, ${centerY - 4})`}>
        <ellipse cx="0" cy="5.5" rx="19" ry="7.5" fill="rgba(55,35,14,0.22)" />
        <path d="M-16 -2 L0 -10 L16 -2 L16 6 L0 14 L-16 6 Z" fill="#ad713c" stroke="#6d431e" strokeWidth="1.4" strokeLinejoin="round" />
        <ellipse cx="0" cy="-2" rx="12" ry="5" fill="#facc15" stroke="#b58316" strokeWidth="1.2" />
        <path d="M-6 -3 l4 -2 M2 -2 l4 -2" stroke="#fef9c3" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Water Trough */}
      <g transform={`translate(${centerX + 68}, ${centerY + 8})`}>
        <ellipse cx="0" cy="6.5" rx="16" ry="7" fill="rgba(55,35,14,0.22)" />
        <ellipse cx="0" cy="2" rx="14" ry="7" fill="#8f5b2d" stroke="#6d431e" strokeWidth="1.4" />
        <rect x="-14" y="-5" width="28" height="7" fill="#ad713c" stroke="#6d431e" strokeWidth="1.4" />
        <ellipse cx="0" cy="-5" rx="14" ry="6.5" fill="#8f5b2d" stroke="#6d431e" strokeWidth="1.4" />
        <ellipse cx="0" cy="-5" rx="10.5" ry="4.4" fill="#38bdf8" stroke="#0c749e" strokeWidth="1.1" />
        <ellipse cx="-3" cy="-6" rx="3.5" ry="1.2" fill="#e0f2fe" opacity="0.9" />
      </g>

      {/* Live Animals */}
      {visibleAnimals.map(({ animal, idx, x, y, flip }) => (
        <g key={animal.id} transform={`translate(${x}, ${y})`}>
          <ellipse cx="0" cy="2" rx="14" ry="5.5" fill="rgba(48,32,12,0.22)" />
          <g
            className="animate-animal-idle"
            style={{
              animationDelay: `${(idx * -0.9).toFixed(1)}s`,
              animationDuration: `${3.6 + (idx % 3) * 0.7}s`,
            }}
          >
            <AnimalSprite animalId={animal.animalId} flip={flip} />

            {/* Compact floating product bubble */}
            {animal.readyToCollect && (
              <g transform="translate(0, -42)" className="animate-water-bob">
                <circle cx="0" cy="0" r="11" fill="#fffdf5" stroke="#d99726" strokeWidth="1.8" />
                <polygon points="-3.5,9.5 0,14 3.5,9.5" fill="#fffdf5" stroke="#d99726" strokeWidth="1.4" strokeLinejoin="round" />
                <g transform="translate(0, -0.4)">
                  <ReadyProductIcon animalId={animal.animalId} />
                </g>
              </g>
            )}
          </g>
        </g>
      ))}

      {/* Short front flank fence rails */}
      <PenRail x1={left.x} y1={left.y} x2={frontLeftMid.x - 16} y2={frontLeftMid.y - 8} />
      <PenPost x={frontLeftMid.x - 16} y={frontLeftMid.y - 8} />

      <PenRail x1={right.x} y1={right.y} x2={frontRightMid.x + 12} y2={frontRightMid.y - 6} />
      <PenPost x={frontRightMid.x + 12} y={frontRightMid.y - 6} />

      {/* Compact Wooden Gate Badge */}
      <g transform={`translate(${bottom.x}, ${bottom.y + 10})`}>
        <rect x="-36" y="-9.5" width="72" height="19" rx="9.5" fill="#8f5b2d" stroke="#5e3a1a" strokeWidth="1.6" />
        <rect x="-34" y="-8" width="68" height="6" rx="3" fill="#be844d" opacity="0.45" />
        <text x="0" y="3.8" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff8e6">
          Chuồng ({animals.length})
        </text>
        {readyCount > 0 && (
          <g transform="translate(34, -9)">
            <circle cx="0" cy="0" r="9" fill="#e11d48" stroke="#ffffff" strokeWidth="1.8" />
            <text x="0" y="3.4" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">
              {readyCount}
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
