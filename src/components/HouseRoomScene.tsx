import React, { useRef, useState, useLayoutEffect } from 'react';
import {
  HouseRoomId,
  RoomDecorState,
  HouseFurnitureConfig,
  HouseItemStyleOption,
  HouseItemLayoutEntry,
} from '../types/game';
import { getRoomFurniture, FLOOR_STYLES } from '../data/houseDecorConfig';
import { MusicTimeOfDay } from '../services/ambientMusic';

interface HouseRoomSceneProps {
  roomId: HouseRoomId;
  roomState: RoomDecorState;
  timeOfDay: MusicTimeOfDay;
  layout?: Record<string, HouseItemLayoutEntry>;
  isEditMode?: boolean;
  selectedItemId?: string | null;
  onSelectItem?: (itemId: string | null) => void;
  onMoveItem?: (itemId: string, x: number, y: number) => void;
}

const OUTLINE = '#6b4f3a';

const LAYER_BASE_TIER: Record<NonNullable<HouseFurnitureConfig['layer']>, number> = {
  wall: 100,
  floor: 200,
  back: 400,
  mid: 500,
  front: 620,
  ceiling: 800,
};

/** Small tabletop/counter props automatically float above larger furniture when dragged */
const SMALL_PROP_SHAPES = new Set([
  'microwave',
  'toaster',
  'rice_cooker',
  'coffee_maker',
  'blender',
  'utensil_box',
  'teapot',
  'fruit_basket',
  'cake_stand',
  'bottle',
  'cup',
  'candle',
  'star_jar',
  'vase',
  'herb_pot',
  'teddy',
  'pillow',
  'duck_toy',
  'speaker',
  'lucky_cat',
  'ball',
  'blanket',
]);

/** Subtle cozy floor shadow drawn beneath objects */
const SoftShadow: React.FC<{ cx?: number; cy?: number; rx: number; ry: number; opacity?: number }> = ({
  cx = 0,
  cy = 0,
  rx,
  ry,
  opacity = 0.14,
}) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#4d3626" opacity={opacity} />;

/** Bespoke transparent-background Adorable Home SVG artwork for every furniture shape */
const FurnitureArt: React.FC<{
  item: HouseFurnitureConfig;
  styleOpt: HouseItemStyleOption;
  isNight: boolean;
  scaleOverride?: number;
  flipX?: boolean;
}> = ({ item, styleOpt, isNight, scaleOverride, flipX = false }) => {
  const c = styleOpt.color;
  const a = styleOpt.accent;
  const sc = scaleOverride ?? item.scale ?? 1;
  const animClass =
    item.animation === 'glow'
      ? 'animate-warm-flicker'
      : item.animation === 'breeze'
      ? 'animate-curtain-breeze'
      : item.animation === 'sway'
      ? 'animate-chime-sway'
      : '';

  const renderShape = () => {
    switch (item.shape) {
      /* ===================== LIVING & LARGE SEATING ===================== */
      case 'sofa':
        return (
          <g transform="translate(-172, -68)">
            <SoftShadow cx={172} cy={148} rx={176} ry={18} opacity={0.14} />
            <rect x="28" y="130" width="12" height="18" rx="4" fill="#9a7250" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="304" y="130" width="12" height="18" rx="4" fill="#9a7250" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="14" y="12" width="316" height="84" rx="28" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="18" y="78" width="154" height="52" rx="16" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <rect x="172" y="78" width="154" height="52" rx="16" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <path d="M 28 24 Q 172 16 316 24" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.35" />
            <rect x="0" y="48" width="32" height="86" rx="14" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="312" y="48" width="32" height="86" rx="14" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="40" y="46" width="50" height="42" rx="12" transform="rotate(-10 40 46)" fill="#f4cad0" stroke={OUTLINE} strokeWidth="1.8" />
          </g>
        );
      case 'tea_table':
        return (
          <g transform="translate(-74, -52)">
            <SoftShadow cx={74} cy={52} rx={76} ry={13} opacity={0.14} />
            <line x1="20" y1="22" x2="14" y2="50" stroke={a} strokeWidth="7" strokeLinecap="round" />
            <line x1="128" y1="22" x2="134" y2="50" stroke={a} strokeWidth="7" strokeLinecap="round" />
            <line x1="20" y1="22" x2="14" y2="50" stroke={OUTLINE} strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
            <path d="M 4 14 L 18 4 L 130 4 L 144 14 Z" fill={c} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
            <rect x="0" y="13" width="148" height="14" rx="7" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <ellipse cx="74" cy="10" rx="56" ry="3.5" fill="#fff" opacity="0.3" />
          </g>
        );
      case 'rug':
        return (
          <g>
            <ellipse cx="0" cy="0" rx="205" ry="60" fill={c} stroke={a} strokeWidth="2.4" />
            <ellipse cx="0" cy="0" rx="170" ry="48" fill="none" stroke={a} strokeWidth="1.6" strokeDasharray="8 6" opacity="0.65" />
            <ellipse cx="0" cy="0" rx="116" ry="32" fill="none" stroke={a} strokeWidth="1.4" strokeDasharray="6 5" opacity="0.55" />
          </g>
        );
      case 'rug_long':
        return (
          <g transform="translate(-110, -24)">
            <rect x="0" y="0" width="220" height="48" rx="16" fill={c} stroke={a} strokeWidth="2.2" />
            <rect x="12" y="8" width="196" height="32" rx="10" fill="none" stroke={a} strokeWidth="1.5" strokeDasharray="6 5" opacity="0.65" />
          </g>
        );
      case 'pet_bed':
        return (
          <g>
            <SoftShadow cx={0} cy={18} rx={114} ry={24} opacity={0.14} />
            <ellipse cx="0" cy="2" rx="108" ry="34" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <ellipse cx="0" cy="-2" rx="78" ry="22" fill="#fff9f2" fillOpacity="0.68" stroke={a} strokeWidth="1.6" />
          </g>
        );
      case 'tv':
        return (
          <g transform="translate(-80, -86)">
            <SoftShadow cx={80} cy={138} rx={78} ry={10} opacity={0.14} />
            <rect x="4" y="88" width="152" height="46" rx="6" fill={a} stroke={OUTLINE} strokeWidth="2.2" />
            <line x1="80" y1="88" x2="80" y2="134" stroke={OUTLINE} strokeWidth="1.8" />
            <circle cx="68" cy="112" r="2.8" fill="#fff6e8" />
            <circle cx="92" cy="112" r="2.8" fill="#fff6e8" />
            <rect x="14" y="4" width="132" height="74" rx="8" fill={c} stroke={OUTLINE} strokeWidth="2.6" />
            <rect x="22" y="12" width="116" height="58" rx="4" fill={isNight ? '#3d5870' : '#789cb3'} />
            <polygon points="24,14 68,14 42,68 24,68" fill="#fff" opacity="0.16" />
            <rect x="68" y="78" width="24" height="10" fill="#464a52" />
          </g>
        );
      case 'bookshelf':
        return (
          <g transform="translate(-68, -104)">
            <SoftShadow cx={68} cy={198} rx={68} ry={10} opacity={0.14} />
            <rect x="0" y="0" width="136" height="196" rx="7" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="10" y="14" width="116" height="50" rx="3" fill="#a8805c" opacity="0.72" />
            <rect x="10" y="76" width="116" height="50" rx="3" fill="#a8805c" opacity="0.72" />
            <rect x="10" y="138" width="116" height="46" rx="3" fill="#a8805c" opacity="0.72" />
            <rect x="16" y="24" width="14" height="40" rx="2" fill="#e5b1a8" stroke={OUTLINE} strokeWidth="1.2" />
            <rect x="32" y="28" width="12" height="36" rx="2" fill="#b8d0c1" stroke={OUTLINE} strokeWidth="1.2" />
            <rect x="46" y="21" width="15" height="43" rx="2" fill="#f4d9a6" stroke={OUTLINE} strokeWidth="1.2" />
            <rect x="84" y="48" width="24" height="16" rx="3" fill="#e8cfc1" stroke={OUTLINE} strokeWidth="1.2" />
            <ellipse cx="96" cy="44" rx="10" ry="6" fill="#89ad83" />
            {/* Curled sleeping cat */}
            <g transform="translate(18, 100)">
              <ellipse cx="22" cy="17" rx="18" ry="10" fill="#fff6ea" stroke={OUTLINE} strokeWidth="1.3" />
              <ellipse cx="28" cy="13" rx="9" ry="7" fill="#fff6ea" stroke={OUTLINE} strokeWidth="1.3" />
              <path d="M 22 8 L 23 2 L 28 7 Z M 31 7 L 35 2 L 36 9 Z" fill="#e8a66c" stroke={OUTLINE} strokeWidth="1" />
              <path d="M 25 14 Q 27 16 29 14 M 30 14 Q 32 16 34 14" stroke={OUTLINE} strokeWidth="1.2" fill="none" strokeLinecap="round" />
            </g>
            <rect x="18" y="150" width="44" height="30" rx="5" fill="#e8d3b5" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="74" y="150" width="44" height="30" rx="5" fill="#e8d3b5" stroke={OUTLINE} strokeWidth="1.4" />
          </g>
        );
      case 'floor_lamp':
        return (
          <g transform="translate(-34, -124)">
            <circle cx="34" cy="36" r="82" fill="url(#ahRoomLampGlow)" className={animClass} />
            <SoftShadow cx={34} cy={238} rx={28} ry={8} opacity={0.14} />
            <line x1="34" y1="62" x2="34" y2="232" stroke={a} strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="34" cy="234" rx="26" ry="8" fill={a} stroke={OUTLINE} strokeWidth="1.8" />
            <path d="M 10 64 L 20 14 L 48 14 L 58 64 Z" fill={c} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <ellipse cx="34" cy="64" rx="24" ry="5" fill="#ffe7a6" opacity="0.88" className={animClass} />
          </g>
        );
      case 'table_lamp':
        return (
          <g transform="translate(-26, -64)">
            <circle cx="26" cy="22" r="46" fill="url(#ahRoomLampGlow)" className={animClass} />
            <SoftShadow cx={26} cy={63} rx={20} ry={5} opacity={0.15} />
            <rect x="20" y="34" width="12" height="26" rx="4" fill={a} stroke={OUTLINE} strokeWidth="1.8" />
            <ellipse cx="26" cy="60" rx="18" ry="5.5" fill={a} stroke={OUTLINE} strokeWidth="1.6" />
            <path d="M 6 36 L 14 4 L 38 4 L 46 36 Z" fill={c} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          </g>
        );
      case 'pendant_lamp':
        return (
          <g transform="translate(-44, -82)">
            <line x1="44" y1="0" x2="44" y2="64" stroke={OUTLINE} strokeWidth="2.4" />
            <circle cx="44" cy="96" r="92" fill="url(#ahRoomLampGlow)" className={animClass} />
            <path d="M 6 92 Q 44 46 82 92 Z" fill={c} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="44" cy="95" r="9" fill="#fff2b3" className={animClass} />
          </g>
        );
      case 'ceiling_fan':
        return (
          <g transform="translate(0, 0)">
            <line x1="0" y1="-28" x2="0" y2="10" stroke={OUTLINE} strokeWidth="4" />
            <g className="animate-fan-spin-slow">
              {[0, 90, 180, 270].map(deg => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-38"
                  rx="11"
                  ry="40"
                  transform={`rotate(${deg} 0 0)`}
                  fill={c}
                  stroke={OUTLINE}
                  strokeWidth="1.8"
                />
              ))}
              <circle cx="0" cy="0" r="14" fill={a} stroke={OUTLINE} strokeWidth="2" />
            </g>
            <circle cx="0" cy="6" r="9" fill="#fff4c4" opacity="0.9" />
          </g>
        );
      case 'standing_fan':
        return (
          <g transform="translate(-32, -112)">
            <SoftShadow cx={32} cy={113} rx={26} ry={7} opacity={0.14} />
            <ellipse cx="32" cy="110" rx="26" ry="8" fill={a} stroke={OUTLINE} strokeWidth="2" />
            <rect x="28" y="48" width="8" height="62" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <circle cx="32" cy="36" r="28" fill="#fffdf9" fillOpacity="0.6" stroke={OUTLINE} strokeWidth="2.4" />
            <g transform="translate(32, 36)">
              <g className="animate-fan-spin">
                {[0, 120, 240].map(deg => (
                  <ellipse key={deg} cx="0" cy="-12" rx="6" ry="11" transform={`rotate(${deg})`} fill={c} stroke={OUTLINE} strokeWidth="1.3" />
                ))}
                <circle cx="0" cy="0" r="5" fill={a} />
              </g>
            </g>
          </g>
        );
      case 'vent_fan':
        return (
          <g transform="translate(-28, -28)">
            <SoftShadow cx={30} cy={58} rx={24} ry={5} opacity={0.12} />
            <rect x="0" y="0" width="56" height="56" rx="10" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <circle cx="28" cy="28" r="21" fill="#dce5e6" stroke={a} strokeWidth="1.8" />
            <g transform="translate(28, 28)">
              <g className="animate-fan-spin">
                {[0, 90, 180, 270].map(deg => (
                  <ellipse key={deg} cx="0" cy="-9" rx="4.2" ry="8.5" transform={`rotate(${deg})`} fill={a} />
                ))}
                <circle cx="0" cy="0" r="3.8" fill={OUTLINE} />
              </g>
            </g>
          </g>
        );
      case 'wall_clock':
        return (
          <g>
            <SoftShadow cx={2} cy={30} rx={22} ry={5} opacity={0.12} />
            <circle cx="0" cy="0" r="29" fill={c} stroke={OUTLINE} strokeWidth="3.2" />
            <circle cx="0" cy="0" r="24" fill="none" stroke={a} strokeWidth="2" opacity="0.55" />
            {[0, 90, 180, 270].map(deg => (
              <line key={deg} x1="0" y1="-21" x2="0" y2="-16" transform={`rotate(${deg})`} stroke={OUTLINE} strokeWidth="2.4" strokeLinecap="round" />
            ))}
            <line
              x1="0"
              y1="2"
              x2="0"
              y2="-14"
              stroke={OUTLINE}
              strokeWidth="2.6"
              strokeLinecap="round"
              className="animate-clock-minute"
              style={{ transformOrigin: '0px 0px' }}
            />
            <line
              x1="0"
              y1="3"
              x2="0"
              y2="-20"
              stroke="#cf645c"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="animate-clock-second"
              style={{ transformOrigin: '0px 0px' }}
            />
            <circle cx="0" cy="0" r="3" fill={a} />
          </g>
        );
      case 'art_frame':
        return (
          <g transform="translate(-70, -48)">
            <rect x="4" y="6" width="140" height="96" rx="7" fill="#5e4332" opacity="0.14" />
            <rect x="0" y="0" width="140" height="96" rx="7" fill="#fffaf3" stroke={OUTLINE} strokeWidth="3.8" />
            <rect x="9" y="9" width="122" height="78" fill={c} rx="3" />
            <circle cx="98" cy="32" r="13" fill="#f5c6b0" opacity="0.85" />
            <path d="M 20 87 L 60 34 L 78 34 L 118 87 Z" fill={a} />
            <path d="M 48 51 L 60 34 L 78 34 L 89 51 Q 79 45 69 52 Q 59 45 48 51 Z" fill="#fffdf9" />
          </g>
        );
      case 'fairy_lights':
        return (
          <g transform="translate(-500, -58)">
            <path d="M 24 28 Q 260 112 500 56 Q 740 108 976 26" fill="none" stroke="#8e7157" strokeWidth="2" />
            {[100, 180, 260, 345, 430, 515, 600, 685, 770, 855, 925].map((lx, idx) => {
              const ly = idx < 5 ? 64 + Math.sin(idx * 0.7) * 18 : 62 + Math.sin((idx - 4.5) * 0.68) * 16;
              return (
                <g key={lx} className="animate-warm-flicker" style={{ animationDelay: `${idx * 0.22}s` }}>
                  <circle cx={lx} cy={ly} r="14" fill="url(#ahRoomLampGlow)" />
                  <circle cx={lx} cy={ly} r="4.5" fill={c} stroke={a} strokeWidth="1" />
                </g>
              );
            })}
          </g>
        );
      case 'curtain':
        return (
          <g transform="translate(-100, -90)">
            <line x1="-18" y1="-4" x2="218" y2="-4" stroke={OUTLINE} strokeWidth="4.6" strokeLinecap="round" />
            <circle cx="-20" cy="-4" r="5" fill={a} stroke={OUTLINE} strokeWidth="1.4" />
            <circle cx="220" cy="-4" r="5" fill={a} stroke={OUTLINE} strokeWidth="1.4" />
            <path
              className="animate-curtain-breeze"
              d="M -10 -2 L 46 -2 C 52 54 44 114 56 176 L -12 176 C -4 118 -12 56 -10 -2 Z"
              fill={c}
              fillOpacity="0.86"
              stroke={OUTLINE}
              strokeWidth="1.5"
            />
            <path
              className="animate-curtain-breeze"
              style={{ animationDelay: '0.8s' }}
              d="M 154 -2 L 210 -2 C 208 56 216 118 208 176 L 144 176 C 156 114 150 54 154 -2 Z"
              fill={c}
              fillOpacity="0.86"
              stroke={OUTLINE}
              strokeWidth="1.5"
            />
          </g>
        );
      case 'canopy':
        return (
          <g transform="translate(-150, -90)">
            <path d="M 150 0 L 10 90 L 40 210 L 0 210 L 0 80 Z" fill={c} fillOpacity="0.62" stroke={a} strokeWidth="1.5" className="animate-curtain-breeze" />
            <path d="M 150 0 L 290 90 L 260 210 L 300 210 L 300 80 Z" fill={c} fillOpacity="0.62" stroke={a} strokeWidth="1.5" className="animate-curtain-breeze" style={{ animationDelay: '0.6s' }} />
            <circle cx="150" cy="4" r="10" fill={a} stroke={OUTLINE} strokeWidth="1.6" />
          </g>
        );
      case 'aquarium':
        return (
          <g transform="translate(-62, -92)">
            <SoftShadow cx={62} cy={93} rx={64} ry={8} opacity={0.14} />
            <rect x="0" y="64" width="124" height="28" rx="4" fill={a} stroke={OUTLINE} strokeWidth="2.2" />
            <rect x="4" y="0" width="116" height="64" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.8" />
            <rect x="10" y="48" width="104" height="12" fill="#e5d0ab" />
            <path d="M 26 50 Q 22 30 30 18 M 36 50 Q 42 32 34 22 M 92 50 Q 98 30 88 20" stroke="#6aa36c" strokeWidth="3" fill="none" strokeLinecap="round" />
            <g className="animate-mini-fish">
              <ellipse cx="62" cy="30" rx="10" ry="5.5" fill="#f58947" />
              <polygon points="52,30 44,24 44,36" fill="#f58947" />
              <circle cx="67" cy="28" r="1.3" fill="#2d2018" />
            </g>
            <g className="animate-mini-fish" style={{ animationDelay: '-2.2s' }}>
              <ellipse cx="52" cy="40" rx="7" ry="4" fill="#ffe066" />
              <polygon points="45,40 39,36 39,44" fill="#ffe066" />
            </g>
            <rect x="10" y="6" width="104" height="5" rx="2" fill="#fff" opacity="0.45" />
          </g>
        );
      case 'candle':
        return (
          <g transform="translate(-16, -40)">
            <SoftShadow cx={16} cy={40} rx={14} ry={4} opacity={0.14} />
            <circle cx="16" cy="8" r="24" fill="url(#ahRoomLampGlow)" className={animClass} />
            <rect x="4" y="16" width="24" height="24" rx="5" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <ellipse cx="16" cy="18" rx="10" ry="2.6" fill="#fff" opacity="0.5" />
            <path d="M 16 2 Q 22 11 16 15 Q 10 11 16 2 Z" fill="#ffcf66" stroke="#e0892e" strokeWidth="1" className="animate-warm-flicker" />
          </g>
        );
      case 'star_jar':
        return (
          <g transform="translate(-16, -42)">
            <SoftShadow cx={16} cy={42} rx={12} ry={3.5} opacity={0.14} />
            <circle cx="16" cy="22" r="28" fill="url(#ahRoomLampGlow)" className={animClass} />
            <rect x="4" y="10" width="24" height="32" rx="8" fill={c} fillOpacity="0.86" stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="7" y="4" width="18" height="7" rx="2" fill="#b8946e" stroke={OUTLINE} strokeWidth="1.4" />
            <path d="M 16 18 L 18 23 L 23 23 L 19 26 L 20.5 31 L 16 28 L 11.5 31 L 13 26 L 9 23 L 14 23 Z" fill="#ffe87c" className="animate-warm-flicker" />
          </g>
        );
      case 'piano':
        return (
          <g transform="translate(-74, -126)">
            <SoftShadow cx={74} cy={127} rx={76} ry={10} opacity={0.14} />
            <rect x="4" y="4" width="140" height="106" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="0" y="56" width="148" height="24" rx="4" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <rect x="12" y="60" width="124" height="16" fill="#fffdf9" stroke={OUTLINE} strokeWidth="1.2" />
            {[20, 34, 56, 70, 84, 106, 120].map(kx => (
              <rect key={kx} x={kx} y="60" width="7" height="10" fill="#2f2a27" rx="1" />
            ))}
            <rect x="44" y="108" width="60" height="18" rx="4" fill={a} stroke={OUTLINE} strokeWidth="2" />
          </g>
        );

      /* ===================== UPGRADED KITCHEN HERO PIECES ===================== */
      case 'fridge':
        // Retro rounded vintage fridge with glossy metallic handles, magnets & bottom shadow
        return (
          <g transform="translate(-52, -104)">
            <SoftShadow cx={52} cy={205} rx={56} ry={11} opacity={0.18} />
            {/* Tiny chrome feet */}
            <rect x="10" y="196" width="14" height="8" rx="4" fill="#8b7d72" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="80" y="196" width="14" height="8" rx="4" fill="#8b7d72" stroke={OUTLINE} strokeWidth="1.4" />
            {/* Main rounded body */}
            <rect x="0" y="0" width="104" height="198" rx="22" fill={c} stroke={OUTLINE} strokeWidth="2.6" />
            {/* Side shading for 2.5D depth */}
            <rect x="84" y="8" width="16" height="182" rx="10" fill="#3a281d" opacity="0.08" />
            {/* Specular highlight curve */}
            <path d="M 18 14 C 10 18 10 46 10 88" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.55" />
            <path d="M 10 108 L 10 170" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.4" />
            {/* Freezer seam */}
            <line x1="2" y1="74" x2="102" y2="74" stroke={OUTLINE} strokeWidth="2.2" />
            <line x1="4" y1="77" x2="100" y2="77" stroke="#fff" strokeWidth="1.2" opacity="0.5" />
            {/* Glossy metallic curved handles */}
            <rect x="80" y="34" width="8" height="28" rx="4" fill="#f3f5f6" stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="82" y="37" width="2.2" height="22" rx="1" fill="#fff" opacity="0.8" />
            <rect x="80" y="96" width="8" height="44" rx="4" fill="#f3f5f6" stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="82" y="100" width="2.2" height="36" rx="1" fill="#fff" opacity="0.8" />
            {/* Vintage brand badge */}
            <rect x="28" y="16" width="26" height="7" rx="3.5" fill="#e6e8ea" stroke={OUTLINE} strokeWidth="1.1" />
            {/* Cute fridge magnets & sticky note */}
            <rect x="24" y="98" width="22" height="24" rx="2" fill="#fff5cc" stroke="#b89f68" strokeWidth="1.1" transform="rotate(-6 35 110)" />
            <circle cx="34" cy="98" r="3" fill="#e87a72" stroke={OUTLINE} strokeWidth="0.9" />
            <circle cx="58" cy="112" r="4.2" fill="#f6d167" stroke={OUTLINE} strokeWidth="1" />
            <rect x="30" y="138" width="12" height="12" rx="3" fill="#b7dec9" stroke={OUTLINE} strokeWidth="1" transform="rotate(8 36 144)" />
            <path d="M 55 135 L 57 139 L 61 139 L 58 141.5 L 59 145 L 55 143 L 51 145 L 52 141.5 L 49 139 L 53 139 Z" fill="#f5a3a9" stroke={OUTLINE} strokeWidth="0.8" />
          </g>
        );
      case 'stove':
        // Built-in stove bay fitting flush onto the continuous countertop (top at local y=-56)
        return (
          <g transform="translate(-62, -56)">
            {/* Recessed lower cabinet face */}
            <rect x="0" y="18" width="124" height="86" rx="5" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            {/* Ceramic cooktop plate sitting flush on countertop */}
            <rect x="4" y="0" width="116" height="14" rx="4" fill="#4f4a48" stroke={OUTLINE} strokeWidth="1.8" />
            <ellipse cx="34" cy="4" rx="18" ry="4.5" fill="#363230" stroke="#7d746e" strokeWidth="1.4" />
            <ellipse cx="90" cy="4" rx="18" ry="4.5" fill="#363230" stroke="#7d746e" strokeWidth="1.4" />
            {/* Cute simmering soup pot on left burner */}
            <rect x="20" y="-20" width="28" height="20" rx="5" fill="#f4d89e" stroke={OUTLINE} strokeWidth="1.7" />
            <ellipse cx="34" cy="-20" rx="14" ry="3.5" fill="#e8c37c" stroke={OUTLINE} strokeWidth="1.3" />
            <circle cx="34" cy="-24" r="2.6" fill="#9c7249" />
            <path d="M 27 -29 Q 25 -36 29 -41 M 38 -28 Q 41 -35 37 -41" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6" className="animate-warm-flicker" />
            {/* Burner control knobs */}
            {[28, 48, 76, 96].map(kx => (
              <circle key={kx} cx={kx} cy="27" r="4.5" fill="#d9cfc3" stroke={OUTLINE} strokeWidth="1.4" />
            ))}
            {/* Lower oven door trim */}
            <rect x="14" y="38" width="96" height="54" rx="7" fill={a} fillOpacity="0.28" stroke={OUTLINE} strokeWidth="2" />
            <rect x="30" y="42" width="64" height="6" rx="3" fill="#fffdf9" stroke={OUTLINE} strokeWidth="1.3" />
          </g>
        );
      case 'oven':
        // Warm glowing oven door inset inside the stove bay
        return (
          <g transform="translate(-40, -28)">
            <rect x="0" y="0" width="80" height="50" rx="7" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <rect x="10" y="12" width="48" height="28" rx="4" fill="#ffb86b" fillOpacity="0.7" className={animClass} stroke={OUTLINE} strokeWidth="1.6" />
            {/* Croissant baking silhouette inside */}
            <ellipse cx="34" cy="30" rx="11" ry="6" fill="#d9873d" stroke={OUTLINE} strokeWidth="1.1" />
            <rect x="12" y="14" width="44" height="4" rx="2" fill="#fff" opacity="0.35" />
            <circle cx="67" cy="20" r="3.8" fill="#d9cfc3" stroke={OUTLINE} strokeWidth="1.2" />
            <circle cx="67" cy="33" r="3.8" fill="#d9cfc3" stroke={OUTLINE} strokeWidth="1.2" />
          </g>
        );
      case 'sink':
        // Deep porcelain apron sink + gooseneck faucet integrated into counter run
        return (
          <g transform="translate(-68, -56)">
            <rect x="0" y="18" width="136" height="86" rx="5" fill="#ebd9c3" stroke={OUTLINE} strokeWidth="2.2" />
            {/* Wood cabinet double doors */}
            <rect x="10" y="28" width="54" height="68" rx="4" fill="#f5ead9" stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="72" y="28" width="54" height="68" rx="4" fill="#f5ead9" stroke={OUTLINE} strokeWidth="1.6" />
            <circle cx="56" cy="58" r="3.5" fill="#9c7249" />
            <circle cx="80" cy="58" r="3.5" fill="#9c7249" />
            {/* Apron porcelain basin */}
            <rect x="16" y="0" width="104" height="26" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <ellipse cx="68" cy="4" rx="42" ry="6" fill="#dcebf0" stroke="#9ab0b8" strokeWidth="1.2" />
            {/* Curved gooseneck chrome faucet */}
            <path d="M 68 2 L 68 -24 Q 68 -38 82 -38 Q 94 -38 94 -24 L 94 -18" fill="none" stroke="#b9c6cc" strokeWidth="6" strokeLinecap="round" />
            <path d="M 68 2 L 68 -24 Q 68 -38 82 -38 Q 94 -38 94 -24 L 94 -18" fill="none" stroke={OUTLINE} strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
            <rect x="52" y="-6" width="10" height="6" rx="2" fill="#a8b8c0" stroke={OUTLINE} strokeWidth="1" />
          </g>
        );
      case 'dining_table':
        // Perspective depth wooden tabletop + 4 balanced legs (top surface at y=-40 relative to anchor y=454 -> y=414!)
        return (
          <g transform="translate(-112, -46)">
            <SoftShadow cx={112} cy={88} rx={116} ry={16} opacity={0.16} />
            {/* Rear legs (slightly darker) */}
            <rect x="34" y="28" width="10" height="48" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="180" y="28" width="10" height="48" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.6" />
            {/* Under-apron rail */}
            <rect x="18" y="26" width="188" height="10" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.5" />
            {/* Front legs */}
            <rect x="14" y="28" width="12" height="58" rx="3.5" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="198" y="28" width="12" height="58" rx="3.5" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            {/* Perspective tabletop plane */}
            <polygon points="18,0 206,0 224,22 0,22" fill={c} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            {/* Front bevel thickness */}
            <rect x="0" y="20" width="224" height="11" rx="4" fill={a} stroke={OUTLINE} strokeWidth="2" />
            {/* Subtle wood grain lines */}
            <line x1="28" y1="8" x2="188" y2="8" stroke="#fff" strokeWidth="1.6" opacity="0.3" strokeLinecap="round" />
            <line x1="16" y1="15" x2="148" y2="15" stroke={OUTLINE} strokeWidth="1" opacity="0.16" strokeLinecap="round" />
          </g>
        );
      case 'cupboard':
        // Glass-front vintage kitchen cupboard showing tidy ceramic plates & mugs inside
        return (
          <g transform="translate(-48, -100)">
            <SoftShadow cx={48} cy={198} rx={52} ry={10} opacity={0.16} />
            <rect x="0" y="0" width="96" height="196" rx="8" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            {/* Top cornice molding */}
            <rect x="-4" y="-4" width="104" height="10" rx="4" fill={a} stroke={OUTLINE} strokeWidth="2" />
            {/* Glass doors */}
            <rect x="8" y="14" width="38" height="84" rx="4" fill="#dfedf2" stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="50" y="14" width="38" height="84" rx="4" fill="#dfedf2" stroke={OUTLINE} strokeWidth="1.8" />
            {/* Dishes behind glass */}
            <ellipse cx="27" cy="40" rx="11" ry="4" fill="#fffaf2" stroke={OUTLINE} strokeWidth="1" />
            <ellipse cx="27" cy="35" rx="10" ry="3.5" fill="#f6d8d2" stroke={OUTLINE} strokeWidth="1" />
            <rect x="16" y="76" width="12" height="14" rx="3" fill="#fffaf2" stroke={OUTLINE} strokeWidth="1" />
            <rect x="60" y="74" width="12" height="16" rx="3" fill="#c9e2db" stroke={OUTLINE} strokeWidth="1" />
            <ellipse cx="69" cy="42" rx="11" ry="4" fill="#fffaf2" stroke={OUTLINE} strokeWidth="1" />
            {/* Glass diagonal sheen */}
            <line x1="12" y1="22" x2="36" y2="62" stroke="#fff" strokeWidth="3.5" opacity="0.45" strokeLinecap="round" />
            <line x1="54" y1="22" x2="78" y2="62" stroke="#fff" strokeWidth="3.5" opacity="0.45" strokeLinecap="round" />
            {/* Lower wooden drawers & doors */}
            <rect x="8" y="108" width="80" height="24" rx="4" fill="#f7efe3" stroke={OUTLINE} strokeWidth="1.6" />
            <circle cx="48" cy="120" r="3" fill={a} stroke={OUTLINE} strokeWidth="1" />
            <rect x="8" y="138" width="38" height="50" rx="4" fill="#f7efe3" stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="50" y="138" width="38" height="50" rx="4" fill="#f7efe3" stroke={OUTLINE} strokeWidth="1.6" />
            <circle cx="40" cy="162" r="2.8" fill={a} stroke={OUTLINE} strokeWidth="1" />
            <circle cx="56" cy="162" r="2.8" fill={a} stroke={OUTLINE} strokeWidth="1" />
          </g>
        );

      /* ===================== COUNTERTOP & TABLETOP PROPS (BASE AT Y=0!) ===================== */
      case 'microwave':
        return (
          <g transform="translate(-32, -38)">
            <SoftShadow cx={32} cy={38} rx={32} ry={4.5} opacity={0.16} />
            <rect x="0" y="0" width="64" height="36" rx="7" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <rect x="6" y="6" width="36" height="24" rx="4" fill="#4f565c" stroke={OUTLINE} strokeWidth="1.5" />
            <line x1="9" y1="10" x2="21" y2="26" stroke="#fff" strokeWidth="2.5" opacity="0.25" strokeLinecap="round" />
            <rect x="47" y="7" width="11" height="8" rx="2" fill="#9bc7b8" stroke={OUTLINE} strokeWidth="1" />
            <circle cx="52.5" cy="21" r="3.2" fill={a} stroke={OUTLINE} strokeWidth="1" />
            <circle cx="52.5" cy="29" r="2.2" fill={a} stroke={OUTLINE} strokeWidth="1" />
          </g>
        );
      case 'toaster':
        return (
          <g transform="translate(-22, -34)">
            <SoftShadow cx={22} cy={34} rx={22} ry={4} opacity={0.16} />
            {/* Cute toast slices peeking out */}
            <rect x="8" y="0" width="20" height="16" rx="6" fill="#f0c88a" stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="16" y="2" width="18" height="14" rx="5" fill="#e5b46e" stroke={OUTLINE} strokeWidth="1.5" />
            {/* Rounded body */}
            <rect x="0" y="10" width="44" height="24" rx="9" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <path d="M 8 15 L 30 15" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
            <rect x="35" y="19" width="5" height="9" rx="2" fill={a} stroke={OUTLINE} strokeWidth="1" />
          </g>
        );
      case 'rice_cooker':
        return (
          <g transform="translate(-22, -38)">
            <SoftShadow cx={22} cy={38} rx={21} ry={4.2} opacity={0.16} />
            <path d="M 4 18 Q 22 2 40 18 L 38 35 Q 22 39 6 35 Z" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <rect x="2" y="17" width="40" height="6" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.5" />
            <rect x="14" y="26" width="16" height="6" rx="2" fill="#e5ede6" stroke={OUTLINE} strokeWidth="1" />
            <circle cx="19" cy="29" r="1.4" fill="#d9776c" />
            <path d="M 15 9 Q 22 3 29 9" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'coffee_maker':
        return (
          <g transform="translate(-22, -52)">
            <SoftShadow cx={22} cy={52} rx={22} ry={4.5} opacity={0.16} />
            <rect x="2" y="0" width="40" height="50" rx="8" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <rect x="8" y="6" width="28" height="12" rx="3" fill="#2e2a28" opacity="0.2" />
            <circle cx="15" cy="12" r="3" fill={a} stroke={OUTLINE} strokeWidth="1" />
            <circle cx="29" cy="12" r="3" fill={a} stroke={OUTLINE} strokeWidth="1" />
            {/* Recessed bay + glass carafe */}
            <rect x="7" y="22" width="30" height="24" rx="4" fill="#3a322d" opacity="0.72" />
            <path d="M 12 31 L 32 31 L 34 45 L 10 45 Z" fill="#dff0f5" fillOpacity="0.85" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="12" y="38" width="20" height="7" rx="2" fill="#704427" />
            <rect x="0" y="46" width="44" height="6" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.5" />
          </g>
        );
      case 'blender':
        return (
          <g transform="translate(-16, -50)">
            <SoftShadow cx={16} cy={50} rx={15} ry={4} opacity={0.16} />
            {/* Lid */}
            <rect x="8" y="0" width="16" height="5" rx="2" fill={c} stroke={OUTLINE} strokeWidth="1.6" />
            {/* Glass pitcher with smoothie */}
            <path d="M 6 5 L 26 5 L 22 33 L 10 33 Z" fill={a} fillOpacity="0.65" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M 9 19 L 23 19 L 21 32 L 11 32 Z" fill="#f7b7a3" />
            <line x1="9" y1="8" x2="11" y2="28" stroke="#fff" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
            {/* Pastel base */}
            <rect x="5" y="32" width="22" height="18" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <circle cx="16" cy="42" r="3" fill="#fffdf9" stroke={OUTLINE} strokeWidth="1.2" />
          </g>
        );
      case 'utensil_box':
        if (item.id === 'ba_brush') {
          return (
            <g transform="translate(-14, -34)">
              <SoftShadow cx={14} cy={34} rx={12} ry={3.2} opacity={0.14} />
              <line x1="9" y1="2" x2="11" y2="22" stroke={c} strokeWidth="3.5" strokeLinecap="round" />
              <line x1="20" y1="4" x2="17" y2="22" stroke={a} strokeWidth="3.5" strokeLinecap="round" />
              <rect x="4" y="16" width="20" height="18" rx="5" fill="#faf5ee" stroke={OUTLINE} strokeWidth="1.8" />
            </g>
          );
        }
        if (item.id === 'br_jewelry') {
          return (
            <g transform="translate(-20, -26)">
              <SoftShadow cx={20} cy={26} rx={20} ry={3.8} opacity={0.14} />
              <rect x="0" y="6" width="40" height="20" rx="5" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
              <rect x="0" y="2" width="40" height="8" rx="4" fill={a} stroke={OUTLINE} strokeWidth="1.8" />
              <circle cx="20" cy="12" r="2.8" fill="#f7df8d" stroke={OUTLINE} strokeWidth="1" />
            </g>
          );
        }
        // Kitchen wooden cutting board + knife block
        return (
          <g transform="translate(-24, -44)">
            <SoftShadow cx={24} cy={44} rx={23} ry={4} opacity={0.16} />
            {/* Cutting board leaning slightly */}
            <rect x="2" y="4" width="26" height="38" rx="5" fill={c} stroke={OUTLINE} strokeWidth="1.8" transform="rotate(-6 15 24)" />
            <circle cx="14" cy="11" r="2.4" fill="#fffaf0" stroke={OUTLINE} strokeWidth="1" />
            {/* Knife handles peeking from block */}
            <rect x="28" y="4" width="4.5" height="12" rx="1.8" fill="#6b4b38" />
            <rect x="35" y="7" width="4.5" height="11" rx="1.8" fill="#6b4b38" />
            <polygon points="24,18 44,18 42,44 26,44" fill={a} stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        );
      case 'teapot':
        if (item.id === 'bc_watering_can') {
          return (
            <g transform="translate(-28, -36)">
              <SoftShadow cx={26} cy={36} rx={22} ry={5} opacity={0.15} />
              <path d="M 10 14 L 30 14 L 32 34 Q 20 38 8 34 Z" fill={c} stroke={OUTLINE} strokeWidth="2" />
              <path d="M 30 28 L 48 12" stroke={c} strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="49" cy="11" rx="5" ry="3.5" fill={a} stroke={OUTLINE} strokeWidth="1.4" />
              <path d="M 10 18 Q 0 18 0 28 Q 0 34 8 32" fill="none" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round" />
            </g>
          );
        }
        return (
          <g transform="translate(-22, -32)">
            <SoftShadow cx={22} cy={32} rx={18} ry={4} opacity={0.15} />
            <path d="M 10 14 Q 0 16 4 24 Q 7 28 11 26" fill="none" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 34 22 L 42 14 L 43 18 L 35 26" fill={c} stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
            <ellipse cx="22" cy="21" rx="14" ry="11" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <ellipse cx="22" cy="11" rx="8" ry="3.2" fill={a} stroke={OUTLINE} strokeWidth="1.4" />
            <circle cx="22" cy="7" r="2.6" fill={a} stroke={OUTLINE} strokeWidth="1.2" />
          </g>
        );
      case 'fruit_basket':
        return (
          <g transform="translate(-26, -32)">
            <SoftShadow cx={26} cy={32} rx={24} ry={4.5} opacity={0.15} />
            {/* Fruits nestled inside */}
            <circle cx="17" cy="14" r="7.5" fill="#e86f5c" stroke={OUTLINE} strokeWidth="1.4" />
            <circle cx="33" cy="14" r="7.5" fill="#f3b04c" stroke={OUTLINE} strokeWidth="1.4" />
            <path d="M 18 14 Q 26 2 36 10" fill="none" stroke="#f6dd6c" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="26" cy="12" r="6" fill="#9bc27c" stroke={OUTLINE} strokeWidth="1.3" />
            {/* Woven basket bowl */}
            <path d="M 2 16 L 50 16 L 44 31 Q 26 35 8 31 Z" fill={c} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
            <path d="M 6 22 L 46 22 M 8 27 L 44 27" stroke={OUTLINE} strokeWidth="1" opacity="0.3" />
          </g>
        );
      case 'cake_stand':
        return (
          <g transform="translate(-22, -40)">
            <SoftShadow cx={22} cy={40} rx={18} ry={4} opacity={0.15} />
            {/* Pedestal base */}
            <ellipse cx="22" cy="38" rx="13" ry="3" fill={c} stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="19" y="29" width="6" height="9" fill={c} stroke={OUTLINE} strokeWidth="1.4" />
            <ellipse cx="22" cy="29" rx="20" ry="4.5" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            {/* Strawberry / matcha cake */}
            <rect x="10" y="16" width="24" height="13" rx="4" fill="#fffaf0" stroke={OUTLINE} strokeWidth="1.6" />
            <path d="M 10 19 Q 16 24 22 19 Q 28 24 34 19" fill={a} />
            <circle cx="22" cy="13" r="4" fill={a} stroke={OUTLINE} strokeWidth="1.1" />
            {/* Glass dome cloche */}
            <path d="M 5 29 A 17 20 0 0 1 39 29 Z" fill="#e6f5fa" fillOpacity="0.28" stroke="#9db8c2" strokeWidth="1.4" />
            <circle cx="22" cy="7" r="2.2" fill="#e6f5fa" stroke="#9db8c2" strokeWidth="1.2" />
          </g>
        );
      case 'shelf_small':
        return (
          <g transform="translate(-44, -28)">
            <SoftShadow cx={44} cy={28} rx={42} ry={4.5} opacity={0.12} />
            {/* Spice / skincare jars */}
            <rect x="10" y="2" width="12" height="16" rx="3" fill="#fff7e8" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="10" y="0" width="12" height="4" rx="1.5" fill={a} />
            <rect x="28" y="4" width="12" height="14" rx="3" fill="#d9ecdf" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="28" y="2" width="12" height="4" rx="1.5" fill={a} />
            <rect x="48" y="2" width="12" height="16" rx="3" fill="#f7e3d4" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="48" y="0" width="12" height="4" rx="1.5" fill={a} />
            <rect x="66" y="5" width="11" height="13" rx="3" fill="#e3ecf2" stroke={OUTLINE} strokeWidth="1.4" />
            <rect x="66" y="3" width="11" height="4" rx="1.5" fill={a} />
            {/* Wooden shelf plank */}
            <rect x="0" y="18" width="88" height="8" rx="3" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="8" y="26" width="6" height="8" rx="1.5" fill={OUTLINE} opacity="0.6" />
            <rect x="74" y="26" width="6" height="8" rx="1.5" fill={OUTLINE} opacity="0.6" />
          </g>
        );
      case 'pan_rack':
        return (
          <g transform="translate(-58, -22)">
            {/* Horizontal iron bar */}
            <line x1="0" y1="0" x2="116" y2="0" stroke={a} strokeWidth="5" strokeLinecap="round" />
            <circle cx="0" cy="0" r="4" fill={a} stroke={OUTLINE} strokeWidth="1.2" />
            <circle cx="116" cy="0" r="4" fill={a} stroke={OUTLINE} strokeWidth="1.2" />
            {/* Small hanging skillet */}
            <line x1="26" y1="0" x2="26" y2="26" stroke={a} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="26" cy="36" r="14" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <circle cx="26" cy="36" r="9" fill="#5e4636" opacity="0.22" />
            {/* Hanging larger skillet */}
            <line x1="62" y1="0" x2="62" y2="24" stroke={a} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="62" cy="38" r="17" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <circle cx="62" cy="38" r="11" fill="#5e4636" opacity="0.22" />
            {/* Ladle */}
            <line x1="94" y1="0" x2="94" y2="34" stroke="#8a7a6d" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="94" cy="38" rx="7" ry="4.5" fill="#d9dfe2" stroke={OUTLINE} strokeWidth="1.5" />
          </g>
        );
      case 'apron':
        return (
          <g transform="translate(-20, -40)">
            {/* Wooden peg */}
            <circle cx="20" cy="4" r="4" fill="#9c7249" stroke={OUTLINE} strokeWidth="1.4" />
            {/* Neck loop */}
            <path d="M 13 18 Q 20 2 27 18" fill="none" stroke={a} strokeWidth="2.4" strokeLinecap="round" />
            {/* Waist ties */}
            <path d="M 6 38 L -2 46 M 34 38 L 42 46" stroke={a} strokeWidth="2.2" strokeLinecap="round" />
            {/* Apron / robe silhouette */}
            <path d="M 10 18 L 30 18 L 36 74 Q 20 79 4 74 Z" fill={c} stroke={OUTLINE} strokeWidth="1.9" strokeLinejoin="round" />
            <rect x="12" y="44" width="16" height="14" rx="3" fill="#fffaf3" stroke={OUTLINE} strokeWidth="1.3" opacity="0.85" />
          </g>
        );
      case 'light_strip':
        return (
          <g transform="translate(-56, -6)">
            <polygon points="8,8 104,8 124,42 -12,42" fill="url(#ahRoomLampGlow)" opacity={0.75} className={animClass} />
            <rect x="0" y="0" width="112" height="7" rx="3.5" fill={c} stroke={a} strokeWidth="1.4" />
          </g>
        );
      case 'water_disp':
        return (
          <g transform="translate(-22, -74)">
            <SoftShadow cx={22} cy={74} rx={22} ry={5.5} opacity={0.16} />
            {/* Blue water jug on top */}
            <rect x="6" y="0" width="32" height="30" rx="10" fill="#bce6f5" fillOpacity="0.85" stroke="#6d9fb0" strokeWidth="1.8" />
            <ellipse cx="14" cy="14" rx="3" ry="8" fill="#fff" opacity="0.55" />
            {/* Dispenser cabinet */}
            <rect x="2" y="26" width="40" height="48" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <rect x="10" y="34" width="24" height="16" rx="3" fill="#e5ecef" stroke={OUTLINE} strokeWidth="1.3" />
            <rect x="14" y="36" width="4" height="6" rx="1" fill="#e0746a" />
            <rect x="26" y="36" width="4" height="6" rx="1" fill="#6aaed6" />
          </g>
        );
      case 'trash_bin':
        return (
          <g transform="translate(-18, -42)">
            <SoftShadow cx={18} cy={42} rx={18} ry={4.5} opacity={0.15} />
            <rect x="2" y="6" width="32" height="36" rx="7" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <rect x="0" y="2" width="36" height="8" rx="4" fill={a} stroke={OUTLINE} strokeWidth="1.9" />
            <rect x="13" y="39" width="10" height="3" rx="1.5" fill="#70665e" />
          </g>
        );
      case 'cart':
        return (
          <g transform="translate(-40, -64)">
            <SoftShadow cx={40} cy={64} rx={38} ry={6.5} opacity={0.16} />
            {/* Wheels */}
            <circle cx="14" cy="59" r="5" fill="#4f4842" stroke={OUTLINE} strokeWidth="1.4" />
            <circle cx="66" cy="59" r="5" fill="#4f4842" stroke={OUTLINE} strokeWidth="1.4" />
            {/* Wooden frame legs */}
            <path d="M 8 10 L 14 56 M 72 10 L 66 56" stroke={a} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 2 10 Q 8 2 14 10" fill="none" stroke={OUTLINE} strokeWidth="2.8" strokeLinecap="round" />
            {/* Two trays */}
            <rect x="8" y="42" width="64" height="8" rx="3" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="6" y="18" width="68" height="8" rx="3" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            {/* Tiny cup & jar on top tray */}
            <rect x="20" y="8" width="12" height="10" rx="2.5" fill="#fffaf3" stroke={OUTLINE} strokeWidth="1.3" />
            <ellipse cx="50" cy="12" rx="10" ry="6" fill="#f7d8b5" stroke={OUTLINE} strokeWidth="1.3" />
          </g>
        );

      /* ===================== LIVING / BEDROOM / BATHROOM / BALCONY PROPS ===================== */
      case 'speaker':
        return (
          <g transform="translate(-26, -34)">
            <SoftShadow cx={26} cy={34} rx={24} ry={4.5} opacity={0.15} />
            <rect x="0" y="0" width="52" height="32" rx="7" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <circle cx="16" cy="16" r="9.5" fill={a} stroke={OUTLINE} strokeWidth="1.6" />
            <circle cx="16" cy="16" r="4" fill="#d9cfc3" />
            <line x1="32" y1="10" x2="46" y2="10" stroke={a} strokeWidth="2" strokeLinecap="round" />
            <line x1="32" y1="16" x2="46" y2="16" stroke={a} strokeWidth="2" strokeLinecap="round" />
            <circle cx="35" cy="24" r="2.6" fill="#f7df8d" stroke={OUTLINE} strokeWidth="1" />
            <circle cx="43" cy="24" r="2.6" fill="#f7df8d" stroke={OUTLINE} strokeWidth="1" />
          </g>
        );
      case 'pillow':
        if (item.id === 'ba_sponge') {
          return (
            <g transform="translate(-18, -18)">
              <SoftShadow cx={18} cy={18} rx={16} ry={3.5} opacity={0.13} />
              <rect x="2" y="2" width="32" height="16" rx="7" fill={c} stroke={OUTLINE} strokeWidth="1.7" />
              <circle cx="12" cy="9" r="2" fill={a} opacity="0.7" />
              <circle cx="24" cy="11" r="2.2" fill={a} opacity="0.7" />
            </g>
          );
        }
        return (
          <g transform="translate(-20, -20)">
            <rect x="0" y="0" width="40" height="34" rx="11" fill={c} stroke={OUTLINE} strokeWidth="1.9" transform="rotate(-6 20 17)" />
            <path d="M 12 17 Q 20 10 28 17" fill="none" stroke={a} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          </g>
        );
      case 'coat_rack':
        return (
          <g transform="translate(-22, -108)">
            <SoftShadow cx={22} cy={108} rx={22} ry={5.5} opacity={0.15} />
            <path d="M 22 92 L 6 108 M 22 92 L 38 108 M 22 92 L 22 110" stroke={a} strokeWidth="5" strokeLinecap="round" />
            <line x1="22" y1="8" x2="22" y2="96" stroke={c} strokeWidth="6" strokeLinecap="round" />
            <line x1="22" y1="24" x2="8" y2="14" stroke={a} strokeWidth="4" strokeLinecap="round" />
            <line x1="22" y1="24" x2="36" y2="14" stroke={a} strokeWidth="4" strokeLinecap="round" />
            {/* Cozy hanging sun hat */}
            <ellipse cx="11" cy="16" rx="11" ry="4" fill="#eed6a8" stroke={OUTLINE} strokeWidth="1.4" transform="rotate(-18 11 16)" />
            {/* Tote bag */}
            <rect x="28" y="34" width="16" height="20" rx="3" fill="#f7efe3" stroke={OUTLINE} strokeWidth="1.4" />
          </g>
        );
      case 'purifier':
        return (
          <g transform="translate(-22, -64)">
            <SoftShadow cx={22} cy={64} rx={21} ry={5} opacity={0.15} />
            <rect x="2" y="0" width="40" height="64" rx="12" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <ellipse cx="22" cy="8" rx="13" ry="3.5" fill={a} opacity="0.55" />
            {[28, 34, 40, 46, 52].map(ly => (
              <line key={ly} x1="12" y1={ly} x2="32" y2={ly} stroke={a} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            ))}
            <circle cx="22" cy="18" r="3" fill="#7fc9a8" />
          </g>
        );
      case 'blanket':
        return (
          <g transform="translate(-44, -18)">
            <rect x="0" y="0" width="88" height="28" rx="10" fill={c} stroke={OUTLINE} strokeWidth="1.9" />
            <path d="M 8 8 Q 44 16 80 8 M 8 18 Q 44 26 80 18" fill="none" stroke={a} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          </g>
        );
      case 'pinboard':
        return (
          <g transform="translate(-48, -32)">
            <rect x="3" y="4" width="96" height="64" rx="5" fill="#5e4332" opacity="0.12" />
            <rect x="0" y="0" width="96" height="64" rx="5" fill={c} stroke={OUTLINE} strokeWidth="3.2" />
            {/* Polaroids & sticky note */}
            <rect x="10" y="10" width="22" height="28" rx="2" fill="#fffaf3" stroke={OUTLINE} strokeWidth="1" transform="rotate(-6 21 24)" />
            <rect x="13" y="13" width="16" height="16" fill="#d9eef5" transform="rotate(-6 21 24)" />
            <rect x="38" y="14" width="22" height="22" rx="2" fill="#fff2b3" stroke="#b89f68" strokeWidth="1" transform="rotate(4 49 25)" />
            <rect x="66" y="10" width="20" height="26" rx="2" fill="#fffaf3" stroke={OUTLINE} strokeWidth="1" transform="rotate(7 76 23)" />
            <rect x="69" y="13" width="14" height="14" fill="#f7d5dc" transform="rotate(7 76 23)" />
            <circle cx="20" cy="11" r="2.6" fill="#e0746a" />
            <circle cx="49" cy="15" r="2.6" fill="#6ea88b" />
            <circle cx="75" cy="11" r="2.6" fill="#e8a45a" />
          </g>
        );
      case 'ac_unit':
        return (
          <g transform="translate(-62, -20)">
            <rect x="2" y="4" width="124" height="36" rx="8" fill="#5e4332" opacity="0.12" />
            <rect x="0" y="0" width="124" height="36" rx="8" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <line x1="12" y1="26" x2="112" y2="26" stroke={a} strokeWidth="2.4" strokeLinecap="round" />
            <rect x="94" y="10" width="16" height="6" rx="2" fill="#dcebf0" stroke={OUTLINE} strokeWidth="0.9" />
            <circle cx="86" cy="13" r="2" fill="#7fc9a8" />
          </g>
        );
      case 'bottle':
        return (
          <g transform="translate(-12, -38)">
            <SoftShadow cx={12} cy={38} rx={10} ry={3} opacity={0.14} />
            <rect x="10" y="0" width="4" height="8" rx="1.5" fill={a} />
            <path d="M 6 0 L 18 0" stroke={OUTLINE} strokeWidth="2.4" strokeLinecap="round" />
            <rect x="3" y="8" width="18" height="30" rx="6" fill={c} stroke={OUTLINE} strokeWidth="1.7" />
            <rect x="6" y="18" width="12" height="11" rx="2" fill="#fffaf3" opacity="0.82" />
          </g>
        );
      case 'cup':
        if (item.id === 'ba_hairdryer') {
          return (
            <g transform="translate(-22, -34)">
              <rect x="2" y="4" width="32" height="16" rx="7" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
              <rect x="32" y="7" width="8" height="10" rx="2" fill={a} stroke={OUTLINE} strokeWidth="1.4" />
              <rect x="10" y="18" width="10" height="16" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.6" />
            </g>
          );
        }
        return (
          <g transform="translate(-12, -26)">
            <SoftShadow cx={12} cy={26} rx={11} ry={3} opacity={0.14} />
            <path d="M 2 2 L 22 2 L 19 25 Q 12 27 5 25 Z" fill={c} stroke={OUTLINE} strokeWidth="1.7" />
            <ellipse cx="12" cy="3" rx="10" ry="2.6" fill="#fff" opacity="0.5" />
          </g>
        );
      case 'scale':
        return (
          <g transform="translate(-24, -10)">
            <SoftShadow cx={24} cy={12} rx={24} ry={4.5} opacity={0.14} />
            <rect x="0" y="0" width="48" height="12" rx="5" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="16" y="2" width="16" height="5" rx="2" fill="#3f4a50" />
            <circle cx="24" cy="4.5" r="1.2" fill="#88e0cf" />
          </g>
        );
      case 'hand_fan':
        return (
          <g transform="translate(-32, -20)">
            <path d="M 32 38 L 4 12 A 36 36 0 0 1 60 12 Z" fill={c} stroke={OUTLINE} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M 32 38 L 16 6 M 32 38 L 32 2 M 32 38 L 48 6" stroke={a} strokeWidth="1.4" opacity="0.7" />
            <circle cx="32" cy="38" r="3" fill={a} stroke={OUTLINE} strokeWidth="1.2" />
          </g>
        );

      /* ===================== REMAINING FURNITURE SHAPES ===================== */
      case 'bed':
        return (
          <g transform="translate(-140, -72)">
            <SoftShadow cx={140} cy={142} rx={150} ry={20} opacity={0.14} />
            <rect x="6" y="0" width="268" height="72" rx="14" fill="#d9b896" stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="0" y="54" width="280" height="84" rx="16" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="22" y="28" width="104" height="38" rx="14" fill="#fffdf9" stroke={OUTLINE} strokeWidth="1.9" />
            <rect x="154" y="28" width="104" height="38" rx="14" fill="#fffdf9" stroke={OUTLINE} strokeWidth="1.9" />
            <path d="M 4 72 Q 140 58 276 72 L 276 132 Q 140 144 4 132 Z" fill={a} fillOpacity="0.34" />
          </g>
        );
      case 'wardrobe':
        return (
          <g transform="translate(-60, -104)">
            <SoftShadow cx={60} cy={204} rx={62} ry={10} opacity={0.15} />
            <rect x="0" y="0" width="120" height="200" rx="8" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <line x1="60" y1="0" x2="60" y2="154" stroke={OUTLINE} strokeWidth="2" />
            <line x1="0" y1="154" x2="120" y2="154" stroke={OUTLINE} strokeWidth="2" />
            <circle cx="50" cy="84" r="4" fill={a} stroke={OUTLINE} strokeWidth="1" />
            <circle cx="70" cy="84" r="4" fill={a} stroke={OUTLINE} strokeWidth="1" />
            <rect x="42" y="170" width="36" height="6" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1" />
          </g>
        );
      case 'bathtub':
        return (
          <g transform="translate(-112, -56)">
            <SoftShadow cx={112} cy={100} rx={116} ry={18} opacity={0.15} />
            <path d="M 24 88 L 16 102 M 200 88 L 208 102" stroke={a} strokeWidth="6" strokeLinecap="round" />
            <path d="M 8 24 L 216 24 L 204 80 Q 198 94 176 94 L 48 94 Q 26 94 20 80 Z" fill={c} stroke={OUTLINE} strokeWidth="2.6" />
            <ellipse cx="112" cy="24" rx="104" ry="14" fill="#d9eef5" stroke={OUTLINE} strokeWidth="2.2" />
            <circle cx="56" cy="18" r="10" fill="#fff" opacity="0.78" />
            <circle cx="84" cy="14" r="14" fill="#fff" opacity="0.82" />
            <circle cx="152" cy="19" r="11" fill="#fff" opacity="0.75" />
          </g>
        );
      case 'washer':
        return (
          <g transform="translate(-48, -64)">
            <SoftShadow cx={48} cy={123} rx={48} ry={9} opacity={0.15} />
            <rect x="0" y="0" width="96" height="122" rx="12" fill={c} stroke={OUTLINE} strokeWidth="2.4" />
            <rect x="10" y="10" width="76" height="18" rx="4" fill={a} fillOpacity="0.3" stroke={OUTLINE} strokeWidth="1.2" />
            <circle cx="48" cy="74" r="30" fill="#fffdf9" stroke={OUTLINE} strokeWidth="2.6" />
            <g transform="translate(48, 74)">
              <g className="animate-fan-spin-slow">
                <circle cx="0" cy="0" r="22" fill={a} fillOpacity="0.55" />
                <path d="M -20 0 Q 0 -14 20 0 Q 0 18 -20 0 Z" fill="#ffffff" fillOpacity="0.65" />
              </g>
            </g>
          </g>
        );
      case 'vinyl':
        return (
          <g transform="translate(-46, -42)">
            <SoftShadow cx={46} cy={56} rx={46} ry={7} opacity={0.15} />
            <rect x="0" y="12" width="92" height="44" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <g transform="translate(40, 14)">
              <g className="animate-fan-spin-slow">
                <ellipse cx="0" cy="0" rx="28" ry="11" fill={a} stroke="#1d1c20" strokeWidth="1.8" />
                <ellipse cx="0" cy="0" rx="8" ry="3.4" fill="#e5b887" />
              </g>
            </g>
            <line x1="76" y1="6" x2="54" y2="16" stroke="#d4d8dc" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'swing':
        return (
          <g transform="translate(-62, -148)">
            <g className="animate-chime-sway">
              <line x1="34" y1="0" x2="34" y2="120" stroke={OUTLINE} strokeWidth="2.4" />
              <line x1="90" y1="0" x2="90" y2="120" stroke={OUTLINE} strokeWidth="2.4" />
              <ellipse cx="62" cy="148" rx="52" ry="62" fill={c} stroke={OUTLINE} strokeWidth="2.6" />
              <ellipse cx="62" cy="154" rx="38" ry="44" fill={a} stroke={OUTLINE} strokeWidth="1.6" />
            </g>
          </g>
        );
      case 'hammock':
        return (
          <g transform="translate(-112, -32)">
            <g className="animate-chime-sway">
              <path d="M 0 0 Q 112 96 224 0" fill="none" stroke={a} strokeWidth="3.5" />
              <path d="M 16 8 Q 112 88 208 8 Q 112 50 16 8 Z" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            </g>
          </g>
        );
      case 'wind_chime':
        return (
          <g transform="translate(-18, -32)">
            <g className="animate-chime-sway">
              <line x1="18" y1="0" x2="18" y2="14" stroke={OUTLINE} strokeWidth="2" />
              <circle cx="18" cy="28" r="14" fill={c} fillOpacity="0.86" stroke={OUTLINE} strokeWidth="1.8" />
              <line x1="18" y1="42" x2="18" y2="62" stroke={OUTLINE} strokeWidth="1.5" />
              <rect x="11" y="60" width="14" height="32" rx="2" fill={a} stroke={OUTLINE} strokeWidth="1.4" />
            </g>
          </g>
        );
      case 'vine_arch':
        return (
          <g transform="translate(-440, -28)">
            <path d="M 0 18 Q 220 58 440 20 Q 660 58 880 18" fill="none" stroke={c} strokeWidth="18" strokeLinecap="round" />
            {[60, 160, 260, 360, 480, 580, 680, 780, 840].map((vx, i) => (
              <circle key={vx} cx={vx} cy={22 + (i % 2) * 16} r="9" fill={a} stroke="#fff" strokeWidth="1.2" />
            ))}
          </g>
        );
      case 'white_fence':
        return (
          <g transform="translate(-490, -22)">
            <rect x="0" y="18" width="980" height="8" fill={c} stroke={a} strokeWidth="1.4" />
            <rect x="0" y="42" width="980" height="8" fill={c} stroke={a} strokeWidth="1.4" />
            {Array.from({ length: 24 }, (_, i) => i * 42).map(fx => (
              <rect key={fx} x={fx} y="0" width="14" height="68" rx="4" fill={c} stroke={a} strokeWidth="1.4" />
            ))}
          </g>
        );
      case 'monstera':
        return (
          <g transform="translate(-46, -138)">
            <SoftShadow cx={46} cy={140} rx={30} ry={8} opacity={0.15} />
            <path d="M 24 88 L 68 88 L 62 138 Q 46 146 30 138 Z" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <path d="M 46 88 Q 34 52 14 40 M 46 88 Q 60 50 82 36 M 46 88 Q 44 46 48 12" fill="none" stroke="#537850" strokeWidth="4" />
            <ellipse cx="14" cy="38" rx="26" ry="17" transform="rotate(-22 14 38)" fill={a} stroke="#446842" strokeWidth="1.8" />
            <ellipse cx="82" cy="34" rx="26" ry="17" transform="rotate(20 82 34)" fill={a} stroke="#446842" strokeWidth="1.8" />
            <ellipse cx="48" cy="12" rx="24" ry="16" fill={a} stroke="#446842" strokeWidth="1.8" />
          </g>
        );
      case 'snake_plant':
        return (
          <g transform="translate(-32, -108)">
            <SoftShadow cx={32} cy={108} rx={24} ry={7} opacity={0.14} />
            <path d="M 14 64 L 50 64 L 46 106 Q 32 112 18 106 Z" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <path d="M 22 64 Q 14 30 20 6 Q 28 32 28 64 Z" fill={a} stroke="#4c6b48" strokeWidth="1.5" />
            <path d="M 30 64 Q 32 18 36 -4 Q 42 24 38 64 Z" fill={a} stroke="#4c6b48" strokeWidth="1.5" />
            <path d="M 39 64 Q 48 36 46 12 Q 36 38 35 64 Z" fill={a} stroke="#4c6b48" strokeWidth="1.5" />
          </g>
        );
      case 'cactus':
        return (
          <g transform="translate(-26, -86)">
            <SoftShadow cx={26} cy={86} rx={20} ry={5} opacity={0.14} />
            <path d="M 10 52 L 42 52 L 38 86 Q 26 90 14 86 Z" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <rect x="19" y="8" width="14" height="46" rx="7" fill={a} stroke="#446842" strokeWidth="1.8" />
            <path d="M 19 32 Q 6 32 6 20 Q 6 14 12 14 Q 15 14 15 24" fill={a} stroke="#446842" strokeWidth="1.8" />
            <path d="M 33 26 Q 46 26 46 14" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" />
          </g>
        );
      case 'flower_pot':
      case 'herb_pot':
        // Base aligned to local y=0 so herb pot sits flush on countertop!
        return (
          <g transform="translate(-26, -66)">
            <SoftShadow cx={26} cy={66} rx={20} ry={4.5} opacity={0.14} />
            <path d="M 8 36 L 44 36 L 40 64 Q 26 68 12 64 Z" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <circle cx="16" cy="24" r="10" fill={a} stroke="#fff" strokeWidth="1.2" />
            <circle cx="36" cy="24" r="10" fill={a} stroke="#fff" strokeWidth="1.2" />
            <circle cx="26" cy="14" r="12" fill={a} stroke="#fff" strokeWidth="1.2" />
          </g>
        );
      case 'lucky_cat':
        return (
          <g transform="translate(-20, -56)">
            <SoftShadow cx={20} cy={56} rx={16} ry={4} opacity={0.14} />
            <ellipse cx="20" cy="40" rx="16" ry="16" fill={c} stroke={OUTLINE} strokeWidth="1.9" />
            <circle cx="20" cy="16" r="14" fill={c} stroke={OUTLINE} strokeWidth="1.9" />
            <path d="M 9 8 L 11 0 L 18 6 Z M 31 8 L 29 0 L 22 6 Z" fill={a} stroke={OUTLINE} strokeWidth="1.3" />
            <circle cx="15" cy="15" r="2" fill="#3a281d" />
            <circle cx="25" cy="15" r="2" fill="#3a281d" />
            <g className={animClass}>
              <ellipse cx="32" cy="24" rx="5" ry="9" fill={c} stroke={OUTLINE} strokeWidth="1.6" />
            </g>
          </g>
        );
      case 'duck_toy':
        return (
          <g transform="translate(-20, -24)">
            <g className={animClass}>
              <ellipse cx="20" cy="22" rx="16" ry="11" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
              <circle cx="29" cy="10" r="10" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
              <ellipse cx="40" cy="12" rx="6" ry="3.2" fill={a} stroke={OUTLINE} strokeWidth="1.2" />
              <circle cx="32" cy="8" r="1.8" fill="#3a281d" />
            </g>
          </g>
        );
      case 'pet_house':
        return (
          <g transform="translate(-44, -92)">
            <SoftShadow cx={44} cy={92} rx={42} ry={8} opacity={0.14} />
            <rect x="8" y="34" width="72" height="58" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <polygon points="-2,38 44,0 90,38" fill={a} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M 28 92 L 28 62 Q 44 46 60 62 L 60 92 Z" fill="#5e4028" />
          </g>
        );
      case 'beanbag':
        return (
          <g transform="translate(-48, -52)">
            <SoftShadow cx={48} cy={50} rx={48} ry={11} opacity={0.14} />
            <path d="M 8 36 Q 8 2 48 2 Q 88 2 88 36 Q 88 52 48 52 Q 8 52 8 36 Z" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
          </g>
        );
      case 'cabinet':
        return (
          <g transform="translate(-44, -56)">
            <SoftShadow cx={44} cy={106} rx={46} ry={8} opacity={0.14} />
            <rect x="0" y="0" width="88" height="106" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <line x1="0" y1="52" x2="88" y2="52" stroke={OUTLINE} strokeWidth="1.8" />
            <line x1="44" y1="0" x2="44" y2="106" stroke={OUTLINE} strokeWidth="1.8" />
            <circle cx="36" cy="28" r="3" fill={a} stroke={OUTLINE} strokeWidth="0.9" />
            <circle cx="52" cy="28" r="3" fill={a} stroke={OUTLINE} strokeWidth="0.9" />
          </g>
        );
      case 'umbrella':
        return (
          <g transform="translate(-96, -72)">
            <line x1="96" y1="16" x2="96" y2="190" stroke={OUTLINE} strokeWidth="6" strokeLinecap="round" />
            <path d="M 0 60 Q 96 -28 192 60 Z" fill={c} stroke={OUTLINE} strokeWidth="2.5" />
          </g>
        );
      case 'bbq':
        return (
          <g transform="translate(-32, -76)">
            <SoftShadow cx={32} cy={76} rx={30} ry={7} opacity={0.15} />
            <line x1="12" y1="42" x2="6" y2="76" stroke={OUTLINE} strokeWidth="4" />
            <line x1="52" y1="42" x2="58" y2="76" stroke={OUTLINE} strokeWidth="4" />
            <path d="M 4 22 L 60 22 Q 60 52 32 52 Q 4 52 4 22 Z" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <ellipse cx="32" cy="22" rx="28" ry="8" fill={a} opacity="0.88" className={animClass} />
          </g>
        );
      case 'telescope':
        return (
          <g transform="translate(-36, -98)">
            <SoftShadow cx={36} cy={98} rx={32} ry={6} opacity={0.14} />
            <line x1="36" y1="36" x2="10" y2="96" stroke={a} strokeWidth="4.5" strokeLinecap="round" />
            <line x1="36" y1="36" x2="62" y2="96" stroke={a} strokeWidth="4.5" strokeLinecap="round" />
            <line x1="36" y1="36" x2="36" y2="98" stroke={a} strokeWidth="4.5" strokeLinecap="round" />
            <rect x="6" y="14" width="66" height="18" rx="6" transform="rotate(-28 36 28)" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
          </g>
        );
      case 'desk':
      case 'vanity':
        return (
          <g transform="translate(-68, -82)">
            <SoftShadow cx={68} cy={82} rx={70} ry={10} opacity={0.14} />
            {item.shape === 'vanity' && (
              <ellipse cx="68" cy="-16" rx="28" ry="34" fill="#e5f2f7" stroke={OUTLINE} strokeWidth="3.6" />
            )}
            <rect x="10" y="24" width="10" height="58" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.5" />
            <rect x="116" y="24" width="10" height="58" rx="3" fill={a} stroke={OUTLINE} strokeWidth="1.5" />
            <rect x="0" y="0" width="136" height="28" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
          </g>
        );
      case 'standing_mirror':
        return (
          <g transform="translate(-34, -150)">
            <SoftShadow cx={34} cy={150} rx={30} ry={6} opacity={0.14} />
            <path d="M 4 150 L 4 40 Q 4 0 34 0 Q 64 0 64 40 L 64 150 Z" fill={a} stroke={c} strokeWidth="6.5" />
            <path d="M 4 150 L 4 40 Q 4 0 34 0 Q 64 0 64 40 L 64 150 Z" fill="none" stroke={OUTLINE} strokeWidth="1.6" />
            <line x1="16" y1="18" x2="46" y2="86" stroke="#fff" strokeWidth="5" opacity="0.45" />
          </g>
        );
      case 'chair':
      case 'bar_stool':
        return (
          <g transform="translate(-26, -66)">
            <SoftShadow cx={26} cy={66} rx={24} ry={6} opacity={0.15} />
            <line x1="12" y1="36" x2="8" y2="66" stroke={a} strokeWidth="5" strokeLinecap="round" />
            <line x1="40" y1="36" x2="44" y2="66" stroke={a} strokeWidth="5" strokeLinecap="round" />
            <rect x="4" y="26" width="44" height="14" rx="6" fill={c} stroke={OUTLINE} strokeWidth="2" />
            {item.shape === 'chair' && (
              <rect x="8" y="0" width="36" height="28" rx="8" fill={c} stroke={OUTLINE} strokeWidth="2" />
            )}
          </g>
        );
      case 'scratch_post':
        return (
          <g transform="translate(-26, -98)">
            <SoftShadow cx={26} cy={98} rx={28} ry={8} opacity={0.14} />
            <ellipse cx="26" cy="96" rx="28" ry="9" fill={a} stroke={OUTLINE} strokeWidth="2" />
            <rect x="19" y="16" width="14" height="80" rx="3" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="4" y="6" width="44" height="14" rx="6" fill={a} stroke={OUTLINE} strokeWidth="2" />
          </g>
        );
      case 'feeder':
      case 'water_bowl':
        return (
          <g transform="translate(-28, -24)">
            <SoftShadow cx={28} cy={22} rx={30} ry={8} opacity={0.14} />
            <path d="M 2 4 L 54 4 L 48 22 Q 28 28 8 22 Z" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <ellipse cx="28" cy="4" rx="26" ry="7" fill={item.shape === 'water_bowl' ? '#b8e3f2' : '#c99b6a'} stroke={OUTLINE} strokeWidth="1.5" />
          </g>
        );
      case 'ball':
        return (
          <g className={animClass}>
            <SoftShadow cx={0} cy={14} rx={12} ry={4} opacity={0.15} />
            <circle cx="0" cy="0" r="14" fill={c} stroke={OUTLINE} strokeWidth="2" />
            <path d="M -10 -7 Q 0 2 10 -7" fill="none" stroke={a} strokeWidth="2.5" />
          </g>
        );
      case 'teddy':
        return (
          <g transform="translate(-24, -56)">
            <SoftShadow cx={24} cy={56} rx={18} ry={4.5} opacity={0.14} />
            <circle cx="10" cy="8" r="8" fill={c} stroke={OUTLINE} strokeWidth="1.6" />
            <circle cx="38" cy="8" r="8" fill={c} stroke={OUTLINE} strokeWidth="1.6" />
            <ellipse cx="24" cy="40" rx="18" ry="18" fill={c} stroke={OUTLINE} strokeWidth="1.9" />
            <circle cx="24" cy="18" r="15" fill={c} stroke={OUTLINE} strokeWidth="1.9" />
            <circle cx="19" cy="16" r="2.2" fill="#3a281d" />
            <circle cx="29" cy="16" r="2.2" fill="#3a281d" />
            <ellipse cx="24" cy="23" rx="6" ry="4.5" fill="#fff5e6" />
          </g>
        );
      case 'toilet':
        return (
          <g transform="translate(-32, -88)">
            <SoftShadow cx={36} cy={88} rx={30} ry={7} opacity={0.14} />
            <rect x="4" y="0" width="38" height="44" rx="8" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <ellipse cx="42" cy="54" rx="28" ry="14" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
            <path d="M 22 56 L 26 86 Q 40 92 54 86 L 58 56 Z" fill={c} stroke={OUTLINE} strokeWidth="2.2" />
          </g>
        );
      case 'shower':
        return (
          <g transform="translate(-22, -62)">
            <path d="M 22 180 L 22 16 Q 22 0 46 0" fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="48" cy="8" rx="16" ry="6" fill={a} stroke={OUTLINE} strokeWidth="1.8" />
          </g>
        );
      case 'towel_rack':
        return (
          <g transform="translate(-34, -46)">
            <rect x="0" y="0" width="68" height="10" rx="4" fill={a} stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="8" y="10" width="24" height="62" rx="4" fill={c} stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="38" y="10" width="22" height="48" rx="4" fill={c} stroke={OUTLINE} strokeWidth="1.6" />
          </g>
        );
      case 'vase':
        return (
          <g transform="translate(-14, -44)">
            <SoftShadow cx={14} cy={44} rx={12} ry={3.2} opacity={0.15} />
            <circle cx="14" cy="6" r="8" fill={a} />
            <circle cx="6" cy="10" r="6" fill={a} opacity="0.85" />
            <circle cx="22" cy="10" r="6" fill={a} opacity="0.85" />
            <ellipse cx="14" cy="30" rx="12" ry="14" fill={c} stroke={OUTLINE} strokeWidth="1.8" />
          </g>
        );
      case 'basket':
      case 'basin':
        return (
          <g transform="translate(-26, -48)">
            <SoftShadow cx={26} cy={48} rx={24} ry={5.5} opacity={0.14} />
            <path d="M 0 10 L 52 10 L 44 46 Q 26 52 8 46 Z" fill={c} stroke={OUTLINE} strokeWidth="2.1" />
            <ellipse cx="26" cy="10" rx="26" ry="8" fill={a} fillOpacity="0.45" stroke={OUTLINE} strokeWidth="1.7" />
          </g>
        );
      default:
        // Zero rounded-square emoji boxes — render nothing if an unknown shape ever occurs
        return null;
    }
  };

  return (
    <g transform={`scale(${flipX ? -sc : sc}, ${sc})`}>
      {renderShape()}
    </g>
  );
};

interface EditableItemGroupProps {
  item: HouseFurnitureConfig;
  styleOpt: HouseItemStyleOption;
  isNight: boolean;
  x: number;
  y: number;
  scale: number;
  flipX: boolean;
  isEditMode: boolean;
  isSelected: boolean;
  isDragging: boolean;
  onItemPointerDown: (e: React.PointerEvent<SVGGElement>, itemId: string, curX: number, curY: number) => void;
}

const EditableItemGroup: React.FC<EditableItemGroupProps> = ({
  item,
  styleOpt,
  isNight,
  x,
  y,
  scale,
  flipX,
  isEditMode,
  isSelected,
  isDragging,
  onItemPointerDown,
}) => {
  const artRef = useRef<SVGGElement | null>(null);
  const [bbox, setBbox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    if (!isEditMode || !isSelected || !artRef.current) {
      return;
    }
    try {
      const rect = artRef.current.getBBox();
      if (rect.width > 0 && rect.height > 0) {
        setBbox({ x: rect.x, y: rect.y, w: rect.width, h: rect.height });
      }
    } catch {
      setBbox(null);
    }
  }, [isEditMode, isSelected, item.id, styleOpt.id, scale, flipX]);

  const pad = 8;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className={isEditMode ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : undefined}
      onPointerDown={isEditMode ? e => onItemPointerDown(e, item.id, x, y) : undefined}
      style={isEditMode ? { touchAction: 'none' } : undefined}
    >
      {/* Subtle selection backdrop in Edit Mode */}
      {isEditMode && isSelected && bbox && (
        <rect
          x={bbox.x - pad}
          y={bbox.y - pad}
          width={bbox.w + pad * 2}
          height={bbox.h + pad * 2}
          rx={10}
          fill="#4a9ea3"
          fillOpacity={0.12}
          pointerEvents="none"
        />
      )}

      <g ref={artRef}>
        <FurnitureArt
          item={item}
          styleOpt={styleOpt}
          isNight={isNight}
          scaleOverride={scale}
          flipX={flipX}
        />
      </g>

      {/* Crisp dashed selection frame & corner handles hugging actual SVG shape */}
      {isEditMode && isSelected && bbox && (
        <g pointerEvents="none">
          <rect
            x={bbox.x - pad}
            y={bbox.y - pad}
            width={bbox.w + pad * 2}
            height={bbox.h + pad * 2}
            rx={10}
            fill="none"
            stroke="#2f7d82"
            strokeWidth={2.4}
            strokeDasharray="7 5"
          />
          {[
            [bbox.x - pad, bbox.y - pad],
            [bbox.x + bbox.w + pad, bbox.y - pad],
            [bbox.x - pad, bbox.y + bbox.h + pad],
            [bbox.x + bbox.w + pad, bbox.y + bbox.h + pad],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={4.5}
              fill="#fffdf8"
              stroke="#2f7d82"
              strokeWidth={2.2}
            />
          ))}
        </g>
      )}
    </g>
  );
};

/** Continuous cozy wooden-top kitchen counter / cabinet run along the back wall */
const BuiltInKitchenCounter: React.FC = () => (
  <g>
    {/* Subtle pastel tile backsplash behind the counter (y=232..276) */}
    <rect x="156" y="232" width="676" height="46" fill="#fcf8f0" stroke="#c8b39a" strokeWidth="1.4" />
    {[248, 264].map(y => (
      <line key={y} x1="156" y1={y} x2="832" y2={y} stroke="#dfd2c0" strokeWidth="1" />
    ))}
    {[200, 244, 288, 332, 376, 420, 464, 508, 552, 596, 640, 684, 728, 772, 816].map(x => (
      <line key={x} x1={x} y1="232" x2={x} y2="278" stroke="#dfd2c0" strokeWidth="1" />
    ))}

    {/* Ground shadow beneath lower cabinets */}
    <rect x="148" y="378" width="692" height="14" rx="7" fill="#4d3626" opacity="0.14" />

    {/* Lower base cabinets (sitting solidly on floor y=382) */}
    <rect x="156" y="290" width="676" height="90" rx="5" fill="#f3e6d3" stroke={OUTLINE} strokeWidth="2.2" />
    {/* Toe-kick recessed plinth */}
    <rect x="160" y="371" width="668" height="9" fill="#c9ab89" stroke={OUTLINE} strokeWidth="1.4" />
    {/* Individual paneled cabinet doors & drawers */}
    {[172, 242, 456, 668, 738].map(dx => (
      <g key={dx}>
        <rect x={dx} y="300" width="62" height="18" rx="3" fill="#faf2e6" stroke="#b59472" strokeWidth="1.4" />
        <circle cx={dx + 31} cy="309" r="2.6" fill="#9c7249" />
        <rect x={dx} y="324" width="62" height="42" rx="3" fill="#faf2e6" stroke="#b59472" strokeWidth="1.4" />
        <circle cx={dx + 50} cy="345" r="2.6" fill="#9c7249" />
      </g>
    ))}

    {/* Continuous wooden countertop surface — top plane sits at y=276 */}
    <polygon points="158,270 830,270 842,282 146,282" fill="#e5c197" stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
    <rect x="146" y="280" width="696" height="12" rx="3.5" fill="#cfa374" stroke={OUTLINE} strokeWidth="2" />
    {/* Subtle wood grain & top highlight */}
    <line x1="172" y1="274" x2="812" y2="274" stroke="#fff7e8" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
    <line x1="210" y1="278" x2="360" y2="278" stroke={OUTLINE} strokeWidth="0.9" opacity="0.18" />
    <line x1="650" y1="278" x2="790" y2="278" stroke={OUTLINE} strokeWidth="0.9" opacity="0.18" />

    {/* Built-in subtle stove cooktop zone (x=378) so kitchen reads clearly even unfurnished */}
    <rect x="330" y="272" width="96" height="7" rx="3" fill="#5b5450" opacity="0.24" />
    <rect x="322" y="302" width="112" height="62" rx="6" fill="#dfd0be" opacity="0.45" stroke="#b59472" strokeWidth="1.3" />

    {/* Built-in subtle sink zone under window (x=580) */}
    <rect x="536" y="272" width="88" height="7" rx="3" fill="#cfe4eb" opacity="0.55" />
    <path d="M 580 272 L 580 250 Q 580 240 590 240 Q 598 240 598 249" fill="none" stroke="#b9c6cc" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
  </g>
);

export const HouseRoomScene: React.FC<HouseRoomSceneProps> = ({
  roomId,
  roomState,
  timeOfDay,
  layout,
  isEditMode = false,
  selectedItemId = null,
  onSelectItem,
  onMoveItem,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragState, setDragState] = useState<{
    itemId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const clientToSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 500, y: 300 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 500, y: 300 };
    const local = pt.matrixTransform(ctm.inverse());
    return { x: local.x, y: local.y };
  };

  const handleItemPointerDown = (
    e: React.PointerEvent<SVGGElement>,
    itemId: string,
    curX: number,
    curY: number
  ) => {
    if (!isEditMode) return;
    e.stopPropagation();
    const pt = clientToSvg(e.clientX, e.clientY);
    onSelectItem?.(itemId);
    setDragState({
      itemId,
      offsetX: pt.x - curX,
      offsetY: pt.y - curY,
    });
    try {
      svgRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isEditMode || !dragState || !onMoveItem) return;
    const pt = clientToSvg(e.clientX, e.clientY);
    const nextX = Math.max(30, Math.min(970, Math.round(pt.x - dragState.offsetX)));
    const nextY = Math.max(35, Math.min(555, Math.round(pt.y - dragState.offsetY)));
    onMoveItem(dragState.itemId, nextX, nextY);
  };

  const endDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState) return;
    setDragState(null);
    try {
      if (svgRef.current?.hasPointerCapture(e.pointerId)) {
        svgRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
  };

  const isNight = timeOfDay === 'night';
  const isSunset = timeOfDay === 'sunset';
  const isBalcony = roomId === 'balcony';
  const isKitchen = roomId === 'kitchen';

  const skyGradTop = isNight ? '#2b3656' : isSunset ? '#e79e85' : '#bce0f0';
  const skyGradBot = isNight ? '#58668f' : isSunset ? '#f8d29e' : '#e6f5fa';
  const beamColor = isNight ? '#a7b8e8' : isSunset ? '#f7b974' : '#fff7d4';
  const beamOpacity = isNight ? 0.1 : isSunset ? 0.24 : 0.3;

  const floorMeta = FLOOR_STYLES.find(f => f.id === roomState.floorId) ?? FLOOR_STYLES[0];
  const wallTint = isNight ? 'rgba(30, 32, 54, 0.28)' : isSunset ? 'rgba(220, 145, 95, 0.14)' : 'rgba(255,255,255,0)';

  // Tailored window placement per room so top tabs and tall corner furniture NEVER cover windows
  const windowRect =
    roomId === 'kitchen'
      ? { x: 495, y: 92, w: 170, h: 124 }
      : roomId === 'bedroom'
      ? { x: 196, y: 92, w: 162, h: 150 }
      : roomId === 'bathroom'
      ? { x: 320, y: 92, w: 168, h: 142 }
      : { x: 118, y: 92, w: 174, h: 168 };

  const roomItems = getRoomFurniture(roomId);
  const sortedEntries = roomItems
    .filter(item => Boolean(roomState.placedItems[item.id]))
    .map(item => {
      const styleId = roomState.placedItems[item.id];
      const styleOpt = item.styles.find(s => s.id === styleId) ?? item.styles[0];
      const override = layout?.[item.id];
      const x = override?.x ?? item.x;
      const y = override?.y ?? item.y;
      const scale = override?.scale ?? item.scale ?? 1;
      const flipX = Boolean(override?.flipX);
      const zLayer = override?.zLayer ?? 0;
      const layerName = item.layer ?? 'mid';
      const rawTier = LAYER_BASE_TIER[layerName];
      const baseTier = SMALL_PROP_SHAPES.has(item.shape) ? Math.max(rawTier, 620) : rawTier;
      const sortKey = baseTier + zLayer * 100 + y * 0.1;
      return { item, styleOpt, x, y, scale, flipX, zLayer, sortKey };
    })
    .sort((a, b) => a.sortKey - b.sortKey);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1000 580"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block select-none ${isEditMode ? 'touch-none' : ''}`}
      onPointerDown={() => {
        if (isEditMode) onSelectItem?.(null);
      }}
      onPointerMove={handleSvgPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <defs>
        <linearGradient id="ahRoomSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyGradTop} />
          <stop offset="100%" stopColor={skyGradBot} />
        </linearGradient>
        <linearGradient id="ahRoomFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={floorMeta.color} />
          <stop offset="100%" stopColor={floorMeta.accent} />
        </linearGradient>
        <linearGradient id="ahRoomBeam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={beamColor} stopOpacity={beamOpacity} />
          <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ahRoomLampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe599" stopOpacity={isNight ? '0.68' : isSunset ? '0.44' : '0.24'} />
          <stop offset="100%" stopColor="#ffe599" stopOpacity="0" />
        </radialGradient>

        {/* Wallpaper Patterns */}
        <pattern id="wpStripes" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill={roomState.wallColor} />
          <rect x="0" y="0" width="14" height="44" fill="#ffffff" fillOpacity="0.32" />
          <line x1="0" y1="0" x2="0" y2="44" stroke="#b59575" strokeWidth="0.7" opacity="0.22" />
        </pattern>
        <pattern id="wpPlaid" width="48" height="48" patternUnits="userSpaceOnUse">
          <rect width="48" height="48" fill={roomState.wallColor} />
          <rect x="0" y="0" width="16" height="48" fill="#b59575" fillOpacity="0.1" />
          <rect x="0" y="0" width="48" height="16" fill="#b59575" fillOpacity="0.1" />
          <line x1="24" y1="0" x2="24" y2="48" stroke="#fff" strokeWidth="1" opacity="0.45" />
          <line x1="0" y1="24" x2="48" y2="24" stroke="#fff" strokeWidth="1" opacity="0.45" />
        </pattern>
        <pattern id="wpFloral" width="56" height="56" patternUnits="userSpaceOnUse">
          <rect width="56" height="56" fill={roomState.wallColor} />
          <circle cx="14" cy="14" r="3" fill="#f0b6c0" opacity="0.6" />
          <circle cx="14" cy="14" r="1.2" fill="#f5d47a" />
          <circle cx="42" cy="40" r="3" fill="#f0b6c0" opacity="0.6" />
          <circle cx="42" cy="40" r="1.2" fill="#f5d47a" />
          <circle cx="42" cy="14" r="2" fill="#9bc298" opacity="0.45" />
        </pattern>
        <pattern id="wpBrick" width="64" height="32" patternUnits="userSpaceOnUse">
          <rect width="64" height="32" fill={roomState.wallColor} />
          <rect x="0" y="0" width="62" height="14" rx="2" fill="#ffffff" fillOpacity="0.45" stroke="#c8b8a8" strokeWidth="1" />
          <rect x="-16" y="16" width="46" height="14" rx="2" fill="#ffffff" fillOpacity="0.38" stroke="#c8b8a8" strokeWidth="1" />
          <rect x="32" y="16" width="46" height="14" rx="2" fill="#ffffff" fillOpacity="0.42" stroke="#c8b8a8" strokeWidth="1" />
        </pattern>

        {/* Floor Tile Pattern */}
        <pattern id="floorVintageTile" width="56" height="44" patternUnits="userSpaceOnUse">
          <rect width="56" height="44" fill={floorMeta.color} />
          <rect x="0" y="0" width="28" height="22" fill={floorMeta.accent} fillOpacity="0.24" stroke="#b5a38e" strokeWidth="0.8" />
          <rect x="28" y="22" width="28" height="22" fill={floorMeta.accent} fillOpacity="0.24" stroke="#b5a38e" strokeWidth="0.8" />
        </pattern>
      </defs>

      {/* Background Wall / Sky (Balcony is open sky!) */}
      {isBalcony ? (
        <g>
          <rect x="0" y="0" width="1000" height="366" fill="url(#ahRoomSky)" />
          {isNight ? (
            <g>
              <circle cx="830" cy="122" r="25" fill="#fef5ce" />
              <circle cx="841" cy="116" r="22" fill={skyGradTop} />
              {[140, 260, 390, 520, 640, 910].map((sx, i) => (
                <circle key={sx} cx={sx} cy={92 + (i % 3) * 34} r="2.2" fill="#fff9d6" opacity="0.85" />
              ))}
            </g>
          ) : (
            <g>
              <circle cx="830" cy="120" r="32" fill={isSunset ? '#ffd8a0' : '#fff7cf'} opacity="0.95" />
              <ellipse cx="220" cy="122" rx="68" ry="20" fill="#ffffff" opacity="0.72" />
              <ellipse cx="520" cy="144" rx="54" ry="16" fill="#ffffff" opacity="0.62" />
            </g>
          )}
          <path d="M 0 286 Q 220 220 480 278 Q 740 218 1000 282 L 1000 366 L 0 366 Z" fill={isNight ? '#3c5454' : isSunset ? '#9c9268' : '#9cc792'} />
        </g>
      ) : (
        <g>
          <rect
            x="0"
            y="0"
            width="1000"
            height="366"
            fill={
              roomState.wallPattern === 'stripes'
                ? 'url(#wpStripes)'
                : roomState.wallPattern === 'plaid'
                ? 'url(#wpPlaid)'
                : roomState.wallPattern === 'floral'
                ? 'url(#wpFloral)'
                : roomState.wallPattern === 'brick'
                ? 'url(#wpBrick)'
                : roomState.wallColor
            }
          />
          <rect x="0" y="0" width="1000" height="366" fill={wallTint} pointerEvents="none" />
          {/* Baseboard Trim */}
          <rect x="0" y="346" width="1000" height="22" fill="#e8d6c0" stroke="#b59575" strokeWidth="1.5" />
          <line x1="0" y1="352" x2="1000" y2="352" stroke="#fff7ec" strokeWidth="1.5" opacity="0.7" />
        </g>
      )}

      {/* Room Floor */}
      <rect
        x="0"
        y="366"
        width="1000"
        height="214"
        fill={roomState.floorId === 'vintage_tile' ? 'url(#floorVintageTile)' : 'url(#ahRoomFloor)'}
      />
      {(roomState.floorId === 'light_oak' || roomState.floorId === 'walnut' || roomState.floorId === 'deck_wood') && (
        <g stroke="#6b4b32" strokeWidth="1.2" opacity="0.26">
          <line x1="0" y1="408" x2="1000" y2="408" />
          <line x1="0" y1="454" x2="1000" y2="454" />
          <line x1="0" y1="506" x2="1000" y2="506" />
          <line x1="160" y1="366" x2="120" y2="408" />
          <line x1="440" y1="366" x2="430" y2="408" />
          <line x1="740" y1="366" x2="770" y2="408" />
          <line x1="290" y1="408" x2="265" y2="454" />
          <line x1="610" y1="408" x2="635" y2="454" />
          <line x1="870" y1="408" x2="915" y2="454" />
        </g>
      )}
      {roomState.floorId === 'terracotta' && (
        <g stroke="#8a5234" strokeWidth="1.2" opacity="0.24">
          {[404, 448, 496, 544].map(y => (
            <line key={y} x1="0" y1={y} x2="1000" y2={y} />
          ))}
          {[140, 280, 420, 560, 700, 840].map(x => (
            <line key={x} x1={x} y1="366" x2={x} y2="580" />
          ))}
        </g>
      )}

      {/* Room Window (tailored position clear of top bar & corner tall furniture) */}
      {!isBalcony && (
        <g transform={`translate(${windowRect.x}, ${windowRect.y})`}>
          <rect x="5" y="7" width={windowRect.w} height={windowRect.h} rx="10" fill="#8b6b4f" opacity="0.14" />
          <rect x="0" y="0" width={windowRect.w} height={windowRect.h} rx="10" fill="url(#ahRoomSky)" stroke="#9a7757" strokeWidth="6.5" />
          {isNight ? (
            <g>
              <circle cx={windowRect.w * 0.73} cy={windowRect.h * 0.28} r="15" fill="#fef5ce" />
              <circle cx={windowRect.w * 0.78} cy={windowRect.h * 0.24} r="13.5" fill={skyGradTop} />
              <circle cx={windowRect.w * 0.26} cy={windowRect.h * 0.24} r="2" fill="#fff9d6" opacity="0.85" />
              <circle cx={windowRect.w * 0.42} cy={windowRect.h * 0.4} r="1.5" fill="#fff9d6" opacity="0.7" />
            </g>
          ) : (
            <g>
              <circle cx={windowRect.w * 0.74} cy={windowRect.h * 0.26} r="18" fill="#fff6cb" opacity="0.95" />
              <ellipse cx={windowRect.w * 0.3} cy={windowRect.h * 0.38} rx="24" ry="9" fill="#ffffff" opacity="0.85" />
            </g>
          )}
          <path
            d={`M 3 ${windowRect.h - 24} Q ${windowRect.w * 0.28} ${windowRect.h - 46} ${windowRect.w * 0.56} ${windowRect.h - 30} Q ${windowRect.w * 0.8} ${windowRect.h - 48} ${windowRect.w - 3} ${windowRect.h - 28} L ${windowRect.w - 3} ${windowRect.h - 3} L 3 ${windowRect.h - 3} Z`}
            fill={isNight ? '#3c5454' : isSunset ? '#8e8a6b' : '#9cc296'}
          />
          <line x1={windowRect.w / 2} y1="0" x2={windowRect.w / 2} y2={windowRect.h} stroke="#b39170" strokeWidth="4.5" />
          <line x1="0" y1={windowRect.h * 0.52} x2={windowRect.w} y2={windowRect.h * 0.52} stroke="#b39170" strokeWidth="4.5" />
          <rect x="-10" y={windowRect.h - 4} width={windowRect.w + 20} height="13" rx="5" fill="#e6ceb0" stroke="#9a7757" strokeWidth="2.2" />
        </g>
      )}

      {/* Subtle sunlight beam matching window position */}
      {!isBalcony && (
        <polygon
          points={`${windowRect.x + 6},${windowRect.y + windowRect.h} ${windowRect.x + windowRect.w - 6},${windowRect.y + windowRect.h} ${windowRect.x + windowRect.w + 180},535 ${windowRect.x + 90},535`}
          fill="url(#ahRoomBeam)"
          pointerEvents="none"
        />
      )}

      {/* Built-in continuous kitchen counter & wood countertop */}
      {isKitchen && <BuiltInKitchenCounter />}

      {/* Subtle edit-mode hint grid overlay */}
      {isEditMode && (
        <g pointerEvents="none" opacity={0.14}>
          {[200, 400, 600, 800].map(gx => (
            <line key={`vx-${gx}`} x1={gx} y1={0} x2={gx} y2={580} stroke="#4b7b7d" strokeWidth={1} strokeDasharray="4 6" />
          ))}
          {[140, 276, 366, 450].map(gy => (
            <line key={`hy-${gy}`} x1={0} y1={gy} x2={1000} y2={gy} stroke="#4b7b7d" strokeWidth={1} strokeDasharray="4 6" />
          ))}
        </g>
      )}

      {/* Render depth-sorted furniture (auto Y-depth + small-prop boost + manual zLayer) */}
      {sortedEntries.map(e => (
        <EditableItemGroup
          key={e.item.id}
          item={e.item}
          styleOpt={e.styleOpt}
          isNight={isNight}
          x={e.x}
          y={e.y}
          scale={e.scale}
          flipX={e.flipX}
          isEditMode={isEditMode}
          isSelected={selectedItemId === e.item.id}
          isDragging={dragState?.itemId === e.item.id}
          onItemPointerDown={handleItemPointerDown}
        />
      ))}
    </svg>
  );
};
