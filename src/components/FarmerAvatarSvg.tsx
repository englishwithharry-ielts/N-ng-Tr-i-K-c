import React from 'react';
import {
  AvatarConfig,
  EquippedOutfitState,
  FarmerActionPose,
  FashionItemConfig,
} from '../types/game';
import {
  getEyeColorOption,
  getHairColorOption,
  getSkinOption,
} from '../data/avatarConfig';
import {
  DEFAULT_EQUIPPED_OUTFIT,
  getFashionItem,
} from '../data/fashionConfig';

interface FarmerAvatarSvgProps {
  config: AvatarConfig;
  equippedOutfit?: Partial<EquippedOutfitState> | null;
  pose?: FarmerActionPose;
  headOnly?: boolean;
  className?: string;
  showShadow?: boolean;
}

const OUTLINE = '#4a3123';

/** Subtle decorative pattern overlay rendered inside a garment clip/box */
const GarmentPattern: React.FC<{
  item: FashionItemConfig;
  x: number;
  y: number;
  w: number;
  h: number;
}> = ({ item, x, y, w, h }) => {
  const cx = x + w / 2;
  const cy = y + h / 2;
  switch (item.pattern) {
    case 'stripe':
      return (
        <g opacity="0.88">
          <rect x={x} y={y + h * 0.22} width={w} height={Math.max(2, h * 0.11)} fill={item.secondaryColor} />
          <rect x={x} y={y + h * 0.5} width={w} height={Math.max(2, h * 0.11)} fill={item.secondaryColor} />
          <rect x={x} y={y + h * 0.76} width={w} height={Math.max(1.8, h * 0.09)} fill={item.accentColor} />
        </g>
      );
    case 'plaid':
      return (
        <g opacity="0.55">
          <line x1={x} y1={y + h * 0.32} x2={x + w} y2={y + h * 0.32} stroke={item.secondaryColor} strokeWidth="2.4" />
          <line x1={x} y1={y + h * 0.68} x2={x + w} y2={y + h * 0.68} stroke={item.secondaryColor} strokeWidth="2.4" />
          <line x1={x + w * 0.3} y1={y} x2={x + w * 0.3} y2={y + h} stroke={item.secondaryColor} strokeWidth="2.2" />
          <line x1={x + w * 0.7} y1={y} x2={x + w * 0.7} y2={y + h} stroke={item.secondaryColor} strokeWidth="2.2" />
          <line x1={x + w * 0.5} y1={y} x2={x + w * 0.5} y2={y + h} stroke={item.accentColor} strokeWidth="1" />
        </g>
      );
    case 'check':
      return (
        <g opacity="0.45">
          {[0.25, 0.5, 0.75].map(t => (
            <React.Fragment key={t}>
              <rect x={x} y={y + h * t - 2} width={w} height="3.5" fill={item.secondaryColor} />
              <rect x={x + w * t - 2} y={y} width="3.5" height={h} fill={item.secondaryColor} />
            </React.Fragment>
          ))}
        </g>
      );
    case 'dots':
      return (
        <g fill={item.secondaryColor} opacity="0.85">
          <circle cx={x + w * 0.28} cy={y + h * 0.3} r="1.9" />
          <circle cx={x + w * 0.72} cy={y + h * 0.3} r="1.9" />
          <circle cx={x + w * 0.5} cy={y + h * 0.55} r="1.9" />
          <circle cx={x + w * 0.3} cy={y + h * 0.78} r="1.7" />
          <circle cx={x + w * 0.72} cy={y + h * 0.78} r="1.7" />
        </g>
      );
    case 'floral':
    case 'hawaii':
      return (
        <g>
          {[
            [x + w * 0.3, y + h * 0.34, item.secondaryColor],
            [x + w * 0.7, y + h * 0.42, item.accentColor],
            [x + w * 0.48, y + h * 0.72, item.secondaryColor],
          ].map(([fx, fy, col], i) => (
            <g key={i} transform={`translate(${fx},${fy})`}>
              <circle cx="0" cy="-2.2" r="1.6" fill={col as string} />
              <circle cx="2.1" cy="0" r="1.6" fill={col as string} />
              <circle cx="0" cy="2.2" r="1.6" fill={col as string} />
              <circle cx="-2.1" cy="0" r="1.6" fill={col as string} />
              <circle cx="0" cy="0" r="1.2" fill="#fde047" />
            </g>
          ))}
        </g>
      );
    case 'tie_dye':
      return (
        <g opacity="0.65">
          <ellipse cx={cx - 5} cy={cy - 2} rx={w * 0.26} ry={h * 0.28} fill={item.secondaryColor} />
          <ellipse cx={cx + 6} cy={cy + 3} rx={w * 0.25} ry={h * 0.26} fill={item.accentColor} />
        </g>
      );
    case 'cow':
      return (
        <g fill={item.secondaryColor} opacity="0.88">
          <ellipse cx={x + w * 0.32} cy={y + h * 0.36} rx="4.2" ry="3" />
          <ellipse cx={x + w * 0.7} cy={y + h * 0.62} rx="4.6" ry="3.4" />
          <circle cx={x + w * 0.45} cy={y + h * 0.78} r="2.2" />
        </g>
      );
    case 'strawberry':
      return (
        <g transform={`translate(${cx},${cy + 1})`}>
          <path d="M-4 -2 Q0 -4 4 -2 Q4 4 0 6 Q-4 4 -4 -2 Z" fill="#f43f5e" />
          <path d="M-3 -3 L0 -1 L3 -3 L0 -5 Z" fill="#22c55e" />
          <circle cx="-1.3" cy="1" r="0.6" fill="#fef08a" />
          <circle cx="1.3" cy="1.5" r="0.6" fill="#fef08a" />
        </g>
      );
    case 'watermelon':
      return (
        <g transform={`translate(${cx},${cy + 1})`}>
          <path d="M-5 -1 A5 5 0 0 0 5 -1 Z" fill="#ef4444" stroke="#16a34a" strokeWidth="1.5" />
          <circle cx="-1.6" cy="1" r="0.6" fill="#171717" />
          <circle cx="1.6" cy="1" r="0.6" fill="#171717" />
        </g>
      );
    case 'chicken':
      return (
        <g transform={`translate(${cx},${cy + 1})`}>
          <circle cx="0" cy="0" r="4.8" fill="#facc15" stroke={OUTLINE} strokeWidth="0.9" />
          <polygon points="4,0 7,1.2 4,2.4" fill="#ea580c" />
          <circle cx="1.8" cy="-1.2" r="0.8" fill="#1f2937" />
        </g>
      );
    case 'carrot':
      return (
        <g transform={`translate(${cx},${cy + 1}) rotate(-20)`}>
          <path d="M-2 -3 H2 L0 6 Z" fill="#f97316" stroke={OUTLINE} strokeWidth="0.7" />
          <path d="M-2 -3 L-3 -6 M0 -3 V-6.5 M2 -3 L3 -6" stroke="#16a34a" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'cat':
      return (
        <g transform={`translate(${cx},${cy + 1})`}>
          <polygon points="-4,-2 -3,-6 -1,-3" fill={item.secondaryColor} stroke={OUTLINE} strokeWidth="0.8" />
          <polygon points="4,-2 3,-6 1,-3" fill={item.secondaryColor} stroke={OUTLINE} strokeWidth="0.8" />
          <circle cx="0" cy="0.5" r="4.2" fill={item.secondaryColor} stroke={OUTLINE} strokeWidth="0.8" />
          <circle cx="-1.5" cy="0" r="0.7" fill={OUTLINE} />
          <circle cx="1.5" cy="0" r="0.7" fill={OUTLINE} />
          <circle cx="0" cy="1.8" r="0.9" fill="#fb7185" />
        </g>
      );
    case 'leaf':
      return (
        <g transform={`translate(${cx},${cy + 1})`}>
          <path d="M0 5 Q-6 0 0 -6 Q6 0 0 5 Z" fill="#16a34a" stroke="#14532d" strokeWidth="0.9" />
          <line x1="0" y1="4" x2="0" y2="-4" stroke="#86efac" strokeWidth="1" />
        </g>
      );
    case 'heart':
      return (
        <path
          transform={`translate(${cx},${cy})`}
          d="M0 4.5 C-6 0.2 -6 -4.5 0 -1.5 C6 -4.5 6 0.2 0 4.5 Z"
          fill={item.secondaryColor}
          stroke={OUTLINE}
          strokeWidth="0.8"
        />
      );
    case 'star':
      return (
        <path
          transform={`translate(${cx},${cy + 1})`}
          d="M0 -5 L1.5 -1.6 L5 -1.2 L2.3 1.2 L3.1 4.8 L0 3 L-3.1 4.8 L-2.3 1.2 L-5 -1.2 L-1.5 -1.6 Z"
          fill={item.secondaryColor}
          stroke={OUTLINE}
          strokeWidth="0.7"
        />
      );
    case 'sport':
      return (
        <g>
          <rect x={x + 2} y={y + h * 0.26} width={w - 4} height="3" rx="1" fill={item.secondaryColor} opacity="0.9" />
          <text
            x={cx}
            y={cy + 5}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="900"
            fill={item.accentColor}
          >
            10
          </text>
        </g>
      );
    case 'fishnet':
      return (
        <g stroke={item.secondaryColor} strokeWidth="0.8" opacity="0.65">
          <line x1={x} y1={y} x2={x + w} y2={y + h} />
          <line x1={x + w} y1={y} x2={x} y2={y + h} />
          <line x1={x} y1={cy} x2={cx} y2={y + h} />
          <line x1={cx} y1={y} x2={x + w} y2={cy} />
        </g>
      );
    case 'knit':
      return (
        <g stroke={item.secondaryColor} strokeWidth="1" opacity="0.55">
          <line x1={x + 4} y1={y + 3} x2={x + 4} y2={y + h - 3} strokeDasharray="3 2" />
          <line x1={x + w - 4} y1={y + 3} x2={x + w - 4} y2={y + h - 3} strokeDasharray="3 2" />
          <line x1={cx} y1={y + 3} x2={cx} y2={y + h - 3} strokeDasharray="2 2" />
        </g>
      );
    case 'denim':
      return (
        <g stroke={item.accentColor} strokeWidth="0.9" strokeDasharray="2.5 2" opacity="0.8">
          <line x1={x + 3} y1={y + 3} x2={x + 3} y2={y + h - 3} />
          <line x1={x + w - 3} y1={y + 3} x2={x + w - 3} y2={y + h - 3} />
        </g>
      );
    default:
      return null;
  }
};

export const FarmerAvatarSvg: React.FC<FarmerAvatarSvgProps> = ({
  config,
  equippedOutfit,
  pose = 'idle',
  headOnly = false,
  className = '',
  showShadow = true,
}) => {
  const skin = getSkinOption(config.skin);
  const hair = getHairColorOption(config.hairColor);
  const eyeColor = getEyeColorOption(config.eyeColor);
  const showBlush = config.blush !== false;
  const showFreckles = Boolean(config.freckles);

  const resolvedOutfit: EquippedOutfitState = {
    ...DEFAULT_EQUIPPED_OUTFIT,
    ...(equippedOutfit ?? {}),
  };

  const hatItem = getFashionItem(resolvedOutfit.hat);
  const teeItem = getFashionItem(resolvedOutfit.tshirt) ?? getFashionItem('tshirt_01')!;
  const shirtItem = getFashionItem(resolvedOutfit.shirt);
  const jacketItem = getFashionItem(resolvedOutfit.jacket);
  const pantsItem = getFashionItem(resolvedOutfit.pants) ?? getFashionItem('pants_01')!;
  const socksItem = getFashionItem(resolvedOutfit.socks);
  const shoesItem = getFashionItem(resolvedOutfit.shoes) ?? getFashionItem('shoes_01')!;
  const accItem = getFashionItem(resolvedOutfit.accessory);

  // Determine arm sleeve color from topmost torso layer
  const sleeveColor = jacketItem
    ? jacketItem.style === 'vest'
      ? shirtItem?.primaryColor ?? teeItem.primaryColor
      : jacketItem.primaryColor
    : shirtItem
    ? shirtItem.primaryColor
    : teeItem.pattern === 'raglan'
    ? teeItem.secondaryColor
    : teeItem.primaryColor;

  const bodyAnimClass =
    pose === 'walk'
      ? 'animate-farmer-walk'
      : pose === 'plant'
      ? 'animate-farmer-plant'
      : pose === 'water'
      ? 'animate-farmer-water'
      : pose === 'harvest'
      ? 'animate-farmer-harvest'
      : pose === 'wave'
      ? 'animate-farmer-wave'
      : pose === 'care'
      ? 'animate-farmer-plant'
      : 'animate-farmer-idle';

  const legLClass = pose === 'walk' ? 'animate-farmer-leg-l' : '';
  const legRClass = pose === 'walk' ? 'animate-farmer-leg-r' : '';

  /* ===================== HAIR BACK (10 STYLES) ===================== */
  const renderHairBack = () => {
    switch (config.hairStyle) {
      case 'long':
        return (
          <g>
            <path d="M26 36 C20 56 17 77 22 90 C26 95 38 92 40 84 L38 48 Z" fill={hair.shade} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M74 36 C80 56 83 77 78 90 C74 95 62 92 60 84 L62 48 Z" fill={hair.shade} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M28 44 Q50 56 72 44 L75 85 Q50 94 25 85 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          </g>
        );
      case 'layered':
        return (
          <g>
            <path d="M24 44 C19 58 22 72 28 76 L24 83 C32 82 37 78 40 72 H60 C63 78 68 82 76 83 L72 76 C78 72 81 58 76 44 C72 24 28 24 24 44 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M26 68 Q33 74 39 67 M74 68 Q67 74 61 67" stroke={hair.shade} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'ponytail':
        return (
          <g className={pose === 'walk' ? 'animate-farmer-ponytail' : ''}>
            <path d="M65 32 C84 26 92 44 85 68 C82 74 74 72 74 64 C76 51 71 42 63 39 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <circle cx="67" cy="36" r="4.6" fill="#f43f5e" stroke={OUTLINE} strokeWidth="1.7" />
          </g>
        );
      case 'bun':
        return (
          <g>
            <circle cx="50" cy="18" r="10.5" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" />
            <path d="M44 15 Q50 11 56 15" stroke={hair.highlight} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.7" />
            <path d="M40 26 Q50 29 60 26" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'twintails':
        return (
          <g>
            <path d="M29 36 C12 36 8 56 15 74 C19 80 27 74 26 64 C24 53 27 46 33 44 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M71 36 C88 36 92 56 85 74 C81 80 73 74 74 64 C76 53 73 46 67 44 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <circle cx="29" cy="40" r="4.1" fill="#facc15" stroke={OUTLINE} strokeWidth="1.6" />
            <circle cx="71" cy="40" r="4.1" fill="#facc15" stroke={OUTLINE} strokeWidth="1.6" />
          </g>
        );
      case 'bob':
        return (
          <path d="M23 44 C19 62 24 72 34 72 L66 72 C76 72 81 62 77 44 C73 24 27 24 23 44 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
        );
      case 'curly':
        return (
          <g fill={hair.base} stroke={OUTLINE} strokeWidth="2.1">
            <circle cx="25" cy="46" r="10.5" />
            <circle cx="75" cy="46" r="10.5" />
            <circle cx="27" cy="60" r="9.5" />
            <circle cx="73" cy="60" r="9.5" />
            <circle cx="50" cy="34" r="18" />
          </g>
        );
      case 'spiky':
        return (
          <path d="M23 44 L14 34 L26 32 L21 20 L35 25 L43 13 L51 23 L63 14 L65 26 L80 22 L74 34 L86 38 L75 46 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
        );
      default:
        return (
          <path d="M26 42 C24 24 76 24 74 42 L73 56 C65 62 35 62 27 56 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
        );
    }
  };

  /* ===================== HAIR FRONT (10 STYLES) ===================== */
  const renderHairFront = () => {
    const highlightArc = (
      <path d="M36 28 Q50 21 63 29" fill="none" stroke={hair.highlight} strokeWidth="3.4" strokeLinecap="round" opacity="0.72" />
    );
    switch (config.hairStyle) {
      case 'side_bangs':
        return (
          <g>
            <path d="M26 46 C23 21 44 15 56 18 C72 21 76 36 74 47 C68 38 61 36 53 41 C45 33 34 38 26 46 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M30 40 C37 45 48 45 56 36" fill="none" stroke={hair.shade} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
            {highlightArc}
          </g>
        );
      case 'layered':
        return (
          <g>
            <path d="M24 48 C22 20 78 20 76 48 C71 39 65 37 59 42 C54 35 46 35 41 42 C35 37 29 39 24 48 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M25 46 L23 61 C26 60 29 55 29 48 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="1.6" />
            <path d="M75 46 L77 61 C74 60 71 55 71 48 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="1.6" />
            {highlightArc}
          </g>
        );
      case 'bun':
        return (
          <g>
            <path d="M26 44 C25 22 75 22 74 44 C68 36 60 39 50 37 C40 39 32 36 26 44 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            {highlightArc}
          </g>
        );
      case 'curly':
        return (
          <g>
            <path d="M24 44 C21 21 40 16 50 18 C64 16 79 22 76 44 C70 35 62 38 56 33 C49 41 41 33 35 39 C31 35 27 38 24 44 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="34" cy="24" r="5" fill={hair.highlight} opacity="0.45" />
            <circle cx="52" cy="21" r="6" fill={hair.highlight} opacity="0.4" />
            <circle cx="67" cy="26" r="4.5" fill={hair.highlight} opacity="0.35" />
          </g>
        );
      case 'spiky':
        return (
          <g>
            <path d="M25 44 L22 28 L33 34 L38 18 L48 30 L57 17 L64 31 L77 26 L74 44 C66 36 59 42 52 34 C46 42 38 35 32 41 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            {highlightArc}
          </g>
        );
      case 'bob':
        return (
          <g>
            <path d="M25 45 C24 19 76 19 75 45 C68 38 58 40 50 39 C42 40 32 38 25 45 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            {highlightArc}
          </g>
        );
      case 'short':
      case 'long':
      case 'ponytail':
      case 'twintails':
      default:
        return (
          <g>
            <path d="M26 45 C24 19 76 19 74 45 C69 36 62 39 56 34 C50 40 44 34 38 40 C33 36 29 39 26 45 Z" fill={hair.base} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            {highlightArc}
          </g>
        );
    }
  };

  /* ===================== EYES (8 STYLES x 8 COLORS) ===================== */
  const renderEyes = () => {
    switch (config.eyes) {
      case 'happy':
        return (
          <g stroke={OUTLINE} strokeWidth="2.6" fill="none" strokeLinecap="round">
            <path d="M36 51 Q41 44 46 51" />
            <path d="M54 51 Q59 44 64 51" />
          </g>
        );
      case 'monolid':
        return (
          <g>
            <path d="M35.5 48.2 Q41 46.2 46.2 48.4" stroke={OUTLINE} strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M53.8 48.4 Q59 46.2 64.5 48.2" stroke={OUTLINE} strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <ellipse cx="41" cy="51.4" rx="4.2" ry="3.2" fill={eyeColor.shade} />
            <ellipse cx="59" cy="51.4" rx="4.2" ry="3.2" fill={eyeColor.shade} />
            <ellipse cx="41" cy="52.2" rx="2.8" ry="1.8" fill={eyeColor.base} />
            <ellipse cx="59" cy="52.2" rx="2.8" ry="1.8" fill={eyeColor.base} />
            <circle cx="39.6" cy="50.4" r="1.2" fill="#fff" />
            <circle cx="57.6" cy="50.4" r="1.2" fill="#fff" />
          </g>
        );
      case 'sleepy':
        return (
          <g>
            <path d="M35.5 49 H46.2" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M53.8 49 H64.5" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M37 49 A4 4.2 0 0 0 45 49 Z" fill={eyeColor.base} />
            <path d="M55 49 A4 4.2 0 0 0 63 49 Z" fill={eyeColor.base} />
            <circle cx="39.6" cy="50.6" r="1.1" fill="#fff" opacity="0.9" />
            <circle cx="57.6" cy="50.6" r="1.1" fill="#fff" opacity="0.9" />
          </g>
        );
      case 'cool':
        return (
          <g>
            <path d="M35 46 L46 48" stroke={OUTLINE} strokeWidth="2.3" strokeLinecap="round" />
            <path d="M65 46 L54 48" stroke={OUTLINE} strokeWidth="2.3" strokeLinecap="round" />
            <rect x="37" y="48.5" width="7.2" height="5.8" rx="2.6" fill={eyeColor.shade} />
            <rect x="55.8" y="48.5" width="7.2" height="5.8" rx="2.6" fill={eyeColor.shade} />
            <rect x="38.2" y="50.5" width="4.8" height="2.6" rx="1.2" fill={eyeColor.base} />
            <rect x="57" y="50.5" width="4.8" height="2.6" rx="1.2" fill={eyeColor.base} />
            <circle cx="39.3" cy="50.4" r="1.2" fill="#fff" />
            <circle cx="58.1" cy="50.4" r="1.2" fill="#fff" />
          </g>
        );
      case 'gentle':
        return (
          <g>
            <ellipse cx="41" cy="51.2" rx="4.2" ry="4.8" fill={eyeColor.shade} />
            <ellipse cx="59" cy="51.2" rx="4.2" ry="4.8" fill={eyeColor.shade} />
            <ellipse cx="41" cy="52.6" rx="2.8" ry="2.2" fill={eyeColor.highlight} opacity="0.7" />
            <ellipse cx="59" cy="52.6" rx="2.8" ry="2.2" fill={eyeColor.highlight} opacity="0.7" />
            <circle cx="39.6" cy="49.5" r="1.6" fill="#fff" />
            <circle cx="57.6" cy="49.5" r="1.6" fill="#fff" />
            <path d="M36.5 46.2 Q41 44.2 44.5 46.2" stroke={OUTLINE} strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M55.5 46.2 Q59 44.2 63.5 46.2" stroke={OUTLINE} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'wink':
        return (
          <g>
            <ellipse cx="41" cy="50.6" rx="4.6" ry="5.5" fill={eyeColor.shade} />
            <ellipse cx="41" cy="52.5" rx="3" ry="2.2" fill={eyeColor.base} />
            <circle cx="39.3" cy="48.5" r="1.9" fill="#fff" />
            <circle cx="42.6" cy="52.6" r="1.1" fill="#fff" opacity="0.85" />
            <path d="M54.5 51 Q59 45.5 63.5 51" stroke={OUTLINE} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'star':
        return (
          <g>
            <ellipse cx="41" cy="50.6" rx="4.9" ry="5.6" fill={eyeColor.shade} />
            <ellipse cx="59" cy="50.6" rx="4.9" ry="5.6" fill={eyeColor.shade} />
            <path d="M41 47 L42.1 49.4 L44.5 50 L42.1 50.8 L41 53.2 L39.9 50.8 L37.5 50 L39.9 49.4 Z" fill="#fde047" />
            <path d="M59 47 L60.1 49.4 L62.5 50 L60.1 50.8 L59 53.2 L57.9 50.8 L55.5 50 L57.9 49.4 Z" fill="#fde047" />
          </g>
        );
      case 'sparkle':
      default:
        return (
          <g>
            <ellipse cx="40.8" cy="50.6" rx="4.8" ry="5.6" fill={eyeColor.shade} />
            <ellipse cx="59.2" cy="50.6" rx="4.8" ry="5.6" fill={eyeColor.shade} />
            <ellipse cx="40.8" cy="53" rx="3.1" ry="2.2" fill={eyeColor.base} />
            <ellipse cx="59.2" cy="53" rx="3.1" ry="2.2" fill={eyeColor.base} />
            <circle cx="39.2" cy="48.3" r="2.0" fill="#fff" />
            <circle cx="57.6" cy="48.3" r="2.0" fill="#fff" />
            <circle cx="42.5" cy="52.4" r="1.1" fill="#fff" opacity="0.88" />
            <circle cx="60.9" cy="52.4" r="1.1" fill="#fff" opacity="0.88" />
          </g>
        );
    }
  };

  /* ===================== NOSE (6 STYLES) ===================== */
  const renderNose = () => {
    switch (config.nose ?? 'soft') {
      case 'dot':
        return <circle cx="50" cy="55.2" r="1.1" fill={skin.shade} />;
      case 'button':
        return <ellipse cx="50" cy="55.2" rx="1.8" ry="1.3" fill={skin.shade} opacity="0.85" />;
      case 'line':
        return <path d="M50 53.2 V55.8" stroke={skin.shade} strokeWidth="1.5" strokeLinecap="round" />;
      case 'tiny_v':
        return <path d="M48.8 54.6 L50 56 L51.2 54.6" fill="none" stroke={skin.shade} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />;
      case 'round':
        return <ellipse cx="50" cy="55.2" rx="2.1" ry="1.5" fill={skin.blush} opacity="0.72" />;
      case 'soft':
      default:
        return <path d="M48.8 54.8 Q50 56.2 51.2 54.8" stroke={skin.shade} strokeWidth="1.5" fill="none" strokeLinecap="round" />;
    }
  };

  /* ===================== MOUTH (8 STYLES) ===================== */
  const renderMouth = () => {
    switch (config.mouth) {
      case 'soft_smile':
        return <path d="M46.5 59.8 Q50 62.6 53.5 59.8" fill="none" stroke={OUTLINE} strokeWidth="1.9" strokeLinecap="round" />;
      case 'pout':
        return (
          <g>
            <path d="M47 60.2 Q50 58.6 53 60.2 Q50 62.6 47 60.2 Z" fill="#e88a99" stroke={OUTLINE} strokeWidth="1.4" />
          </g>
        );
      case 'smirk':
        return <path d="M46 60.8 Q51 61.5 55.2 58.8" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />;
      case 'cat':
        return <path d="M44.5 59.5 Q47.2 63 50 59.8 Q52.8 63 55.5 59.5" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />;
      case 'grin':
        return (
          <g>
            <path d="M43 59 Q50 66.5 57 59 Z" fill="#e16a78" stroke={OUTLINE} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M44.8 59.6 H55.2" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        );
      case 'calm':
        return <path d="M46.5 60.5 Q50 61.5 53.5 60.5" fill="none" stroke={OUTLINE} strokeWidth="1.9" strokeLinecap="round" />;
      case 'oh':
        return <ellipse cx="50" cy="60.6" rx="2.9" ry="3.4" fill="#e16a78" stroke={OUTLINE} strokeWidth="1.8" />;
      case 'smile':
      default:
        return <path d="M45 59.2 Q50 64.2 55 59.2" fill="none" stroke={OUTLINE} strokeWidth="2.1" strokeLinecap="round" />;
    }
  };

  /* ===================== HATS (ALL 30 ITEMS) ===================== */
  const renderHat = () => {
    if (!hatItem) return null;
    const { primaryColor: c1, secondaryColor: c2, accentColor: ac } = hatItem;
    switch (hatItem.style) {
      case 'straw':
        return (
          <g>
            <ellipse cx="50" cy="27" rx="33" ry="8.5" fill={c1} stroke={OUTLINE} strokeWidth="2.2" />
            <ellipse cx="50" cy="26" rx="27" ry="6" fill={c2} opacity="0.55" />
            <path d="M30 25 C31 9 69 9 70 25 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M30.5 22 Q50 27 69.5 22 L69 26 Q50 31 31 26 Z" fill={ac} stroke={OUTLINE} strokeWidth="1.5" />
          </g>
        );
      case 'conical':
        return (
          <g>
            <path d="M12 31 L50 6 L88 31 Q50 37 12 31 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M22 25 L78 25 M32 18 L68 18" stroke={c2} strokeWidth="1.4" opacity="0.7" />
            <path d="M18 30 Q50 35 82 30" stroke={ac} strokeWidth="1.8" fill="none" />
            {hatItem.pattern === 'floral' && (
              <g>
                <circle cx="38" cy="24" r="3.4" fill={ac} />
                <circle cx="38" cy="24" r="1.4" fill="#fde047" />
                <circle cx="62" cy="24" r="3.2" fill={ac} />
                <circle cx="62" cy="24" r="1.3" fill="#fde047" />
              </g>
            )}
          </g>
        );
      case 'cap':
        return (
          <g>
            <path d="M27 31 C27 11 73 11 73 31 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M39 29 C39 16 61 16 61 29 Z" fill={c2} stroke={OUTLINE} strokeWidth="1.5" />
            <circle cx="50" cy="23" r="3" fill={ac} />
            <path d="M24 30 Q50 22 76 30 Q50 37 24 30 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          </g>
        );
      case 'beanie':
      case 'beanie_pom':
        return (
          <g>
            <path d="M26 32 C25 10 75 10 74 32 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <GarmentPattern item={hatItem} x={30} y={14} w={40} h={16} />
            <rect x="25" y="26" width="50" height="8" rx="4" fill={c2} stroke={OUTLINE} strokeWidth="2" />
            {hatItem.style === 'beanie_pom' && (
              <circle cx="50" cy="11" r="6.5" fill={ac} stroke={OUTLINE} strokeWidth="1.8" />
            )}
          </g>
        );
      case 'beret':
        return (
          <g>
            <ellipse cx="49" cy="21" rx="25" ry="11" transform="rotate(-7 49 21)" fill={c1} stroke={OUTLINE} strokeWidth="2.1" />
            <GarmentPattern item={hatItem} x={30} y={14} w={38} h={13} />
            <line x1="48" y1="9" x2="50" y2="14" stroke={OUTLINE} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'bucket':
        return (
          <g>
            <path d="M29 28 L33 13 H67 L71 28 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <GarmentPattern item={hatItem} x={32} y={14} w={36} h={13} />
            <path d="M20 31 L29 25 H71 L80 31 Q50 37 20 31 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
          </g>
        );
      case 'bunny':
        return (
          <g>
            <ellipse cx="36" cy="9" rx="6" ry="15" transform="rotate(-12 36 9)" fill={c1} stroke={OUTLINE} strokeWidth="2" />
            <ellipse cx="36" cy="10" rx="2.8" ry="10" transform="rotate(-12 36 10)" fill={c2} />
            <ellipse cx="64" cy="9" rx="6" ry="15" transform="rotate(12 64 9)" fill={c1} stroke={OUTLINE} strokeWidth="2" />
            <ellipse cx="64" cy="10" rx="2.8" ry="10" transform="rotate(12 64 10)" fill={c2} />
            <path d="M26 31 C26 14 74 14 74 31 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" />
            <circle cx="50" cy="24" r="3" fill={ac} />
          </g>
        );
      case 'bear':
        return (
          <g>
            <circle cx="31" cy="15" r="7.5" fill={c1} stroke={OUTLINE} strokeWidth="2" />
            <circle cx="31" cy="15" r="4" fill={c2} />
            <circle cx="69" cy="15" r="7.5" fill={c1} stroke={OUTLINE} strokeWidth="2" />
            <circle cx="69" cy="15" r="4" fill={c2} />
            <path d="M26 31 C26 13 74 13 74 31 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" />
          </g>
        );
      case 'cowboy':
        return (
          <g>
            <ellipse cx="50" cy="27" rx="34" ry="8" fill={c1} stroke={OUTLINE} strokeWidth="2.1" />
            <path d="M31 25 L35 11 Q50 16 65 11 L69 25 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <rect x="31" y="21" width="38" height="4.5" fill={ac} stroke={OUTLINE} strokeWidth="1.2" />
          </g>
        );
      case 'witch':
        return (
          <g>
            <ellipse cx="50" cy="28" rx="33" ry="8" fill={c1} stroke={OUTLINE} strokeWidth="2.1" />
            <path d="M31 26 L46 4 Q51 2 53 7 L69 26 Z" fill={c1} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M33 23 Q50 27 67 23 L66 27 Q50 30 34 27 Z" fill={ac} />
            <circle cx="52" cy="16" r="2.1" fill={ac} />
          </g>
        );
      case 'crown':
        return (
          <g>
            <path d="M31 26 L28 11 L40 19 L50 7 L60 19 L72 11 L69 26 Z" fill={c1} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="50" cy="20" r="2.6" fill={ac} />
            <circle cx="38" cy="22" r="1.9" fill="#38bdf8" />
            <circle cx="62" cy="22" r="1.9" fill="#38bdf8" />
          </g>
        );
      case 'headband':
        return (
          <g>
            <path d="M26 29 Q50 22 74 29 L73 35 Q50 28 27 35 Z" fill={c1} stroke={OUTLINE} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M27 31.5 Q50 25 73 31.5" stroke={c2} strokeWidth="2.2" fill="none" />
          </g>
        );
      case 'aviator':
        return (
          <g>
            <path d="M25 32 C25 11 75 11 75 32 L78 44 L69 40 L67 28 H33 L31 40 L22 44 Z" fill={c1} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="40" cy="23" r="6" fill={ac} stroke={c2} strokeWidth="2.4" />
            <circle cx="60" cy="23" r="6" fill={ac} stroke={c2} strokeWidth="2.4" />
          </g>
        );
      case 'chef':
        return (
          <g>
            <circle cx="38" cy="14" r="9" fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <circle cx="50" cy="11" r="10.5" fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <circle cx="62" cy="14" r="9" fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <rect x="31" y="18" width="38" height="11" rx="3" fill={c1} stroke={OUTLINE} strokeWidth="2" />
            <line x1="32" y1="25" x2="68" y2="25" stroke={ac} strokeWidth="1.5" />
          </g>
        );
      default:
        return null;
    }
  };

  /* ===================== SOCKS (30 ITEMS) ===================== */
  const renderSockLeg = (x: number, y: number) => {
    if (!socksItem) return null;
    const h = socksItem.style === 'ankle' ? 6 : 12;
    const sy = y + (16 - h);
    return (
      <g>
        <rect x={x + 0.5} y={sy} width="10" height={h} rx="2" fill={socksItem.primaryColor} stroke={OUTLINE} strokeWidth="1.4" />
        <GarmentPattern item={socksItem} x={x + 1} y={sy} w={9} h={h} />
      </g>
    );
  };

  /* ===================== SHOES (30 ITEMS) ===================== */
  const renderShoe = (x: number, isRight: boolean) => {
    const { primaryColor: c1, secondaryColor: c2, accentColor: ac } = shoesItem;
    const sx = isRight ? x - 1 : x - 3;
    switch (shoesItem.style) {
      case 'boots':
        return (
          <g>
            <rect x={x} y="106" width="11" height="11" rx="2.5" fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <path d={`M${sx} 111 H${sx + 15} C${sx + 17} 111 ${sx + 17} 118 ${sx + 13} 118 H${sx + 1} C${sx - 2} 118 ${sx - 2} 111 ${sx} 111 Z`} fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <rect x={x} y="105" width="11" height="2.6" rx="1" fill={ac} />
          </g>
        );
      case 'ankle_boots':
        return (
          <g>
            <rect x={x} y="108" width="11" height="9" rx="2" fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <path d={`M${sx} 111 H${sx + 15} C${sx + 17} 111 ${sx + 17} 118 ${sx + 13} 118 H${sx + 1} C${sx - 2} 118 ${sx - 2} 111 ${sx} 111 Z`} fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <rect x={sx} y="116" width="15" height="2.2" rx="1" fill={c2} />
          </g>
        );
      case 'slipper':
      case 'sandal':
        return (
          <g>
            <rect x={x + 0.5} y="110" width="10" height="5" fill={skin.base} />
            <path d={`M${sx} 112.5 H${sx + 15} C${sx + 17} 112.5 ${sx + 17} 118 ${sx + 13} 118 H${sx + 1} C${sx - 2} 118 ${sx - 2} 112.5 ${sx} 112.5 Z`} fill={c1} stroke={OUTLINE} strokeWidth="1.8" />
            <line x1={sx + 3} y1="113" x2={sx + 12} y2="113" stroke={c2} strokeWidth="2.2" />
          </g>
        );
      case 'sneaker':
        return (
          <g>
            <path d={`M${sx} 110.5 H${sx + 15} C${sx + 17} 110.5 ${sx + 17} 117 ${sx + 13} 117 H${sx + 1} C${sx - 2} 117 ${sx - 2} 110.5 ${sx} 110.5 Z`} fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <rect x={sx} y="115.2" width="15.5" height="3" rx="1.4" fill="#ffffff" stroke={OUTLINE} strokeWidth="1.4" />
            <line x1={sx + 4} y1="112" x2={sx + 11} y2="114.2" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'skate':
        return (
          <g>
            <path d={`M${sx} 109.5 H${sx + 15} C${sx + 17} 109.5 ${sx + 17} 115.5 ${sx + 13} 115.5 H${sx + 1} C${sx - 2} 115.5 ${sx - 2} 109.5 ${sx} 109.5 Z`} fill={c1} stroke={OUTLINE} strokeWidth="1.8" />
            <circle cx={sx + 3.5} cy="117.6" r="2.2" fill={ac} stroke={OUTLINE} strokeWidth="1.2" />
            <circle cx={sx + 12} cy="117.6" r="2.2" fill={ac} stroke={OUTLINE} strokeWidth="1.2" />
          </g>
        );
      case 'maryjane':
      case 'loafer':
        return (
          <g>
            <path d={`M${sx} 111 H${sx + 15} C${sx + 17} 111 ${sx + 17} 118 ${sx + 13} 118 H${sx + 1} C${sx - 2} 118 ${sx - 2} 111 ${sx} 111 Z`} fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <rect x={sx + 5} y="111.5" width="5" height="2" rx="1" fill={ac} />
          </g>
        );
      case 'bata':
      default:
        return (
          <g>
            <path d={`M${sx} 111 H${sx + 15} C${sx + 17} 111 ${sx + 17} 117.5 ${sx + 13} 117.5 H${sx + 1} C${sx - 2} 117.5 ${sx - 2} 111 ${sx} 111 Z`} fill={c1} stroke={OUTLINE} strokeWidth="1.9" />
            <rect x={sx + 0.5} y="115.8" width="14.5" height="2.2" rx="1" fill={ac} />
          </g>
        );
    }
  };

  /* ===================== PANTS / SKIRTS (30 ITEMS) ===================== */
  const renderLegBottom = (x: number) => {
    const isShort = pantsItem.style === 'shorts' || pantsItem.style === 'skirt' || pantsItem.style === 'overall_skirt';
    const isCapri = pantsItem.style === 'capri';
    if (isShort) {
      return (
        <g>
          <rect x={x} y="96" width="11" height="16" rx="4" fill={skin.base} stroke={OUTLINE} strokeWidth="1.7" />
          {renderSockLeg(x, 96)}
          {pantsItem.style === 'shorts' && (
            <rect x={x - 0.5} y="94" width="12" height="9" rx="2.5" fill={pantsItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" />
          )}
        </g>
      );
    }
    if (isCapri) {
      return (
        <g>
          <rect x={x} y="96" width="11" height="16" rx="4" fill={skin.base} stroke={OUTLINE} strokeWidth="1.7" />
          {renderSockLeg(x, 96)}
          <rect x={x - 0.5} y="95" width="12" height="12" rx="3" fill={pantsItem.primaryColor} stroke={OUTLINE} strokeWidth="1.9" />
        </g>
      );
    }
    return (
      <g>
        <rect x={x} y="95" width="11" height="17" rx="4.2" fill={pantsItem.primaryColor} stroke={OUTLINE} strokeWidth="2" />
        {pantsItem.style === 'jogger' && (
          <rect x={x + 0.5} y="109" width="10" height="3.2" rx="1.5" fill={pantsItem.secondaryColor} />
        )}
        {pantsItem.pattern === 'stripe' && (
          <line x1={x + 2.5} y1="96" x2={x + 2.5} y2="111" stroke={pantsItem.secondaryColor} strokeWidth="2" />
        )}
        {renderSockLeg(x, 96)}
      </g>
    );
  };

  const renderPantsBody = () => {
    const isSkirt = pantsItem.style === 'skirt' || pantsItem.style === 'overall_skirt';
    const isOveralls = pantsItem.style === 'overalls' || pantsItem.style === 'overall_skirt';
    return (
      <g>
        {isSkirt ? (
          <g>
            <path d="M32 90 H68 L74 106 Q50 110 26 106 Z" fill={pantsItem.primaryColor} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
            <GarmentPattern item={pantsItem} x={30} y={92} w={40} h={14} />
            <path d="M40 91 L38 106 M50 91 V107 M60 91 L62 106" stroke={OUTLINE} strokeWidth="1.2" opacity="0.35" />
          </g>
        ) : (
          <g>
            <rect x="33" y="90" width="34" height="10" rx="3" fill={pantsItem.primaryColor} stroke={OUTLINE} strokeWidth="2" />
            <GarmentPattern item={pantsItem} x={34} y={90} w={32} h={10} />
          </g>
        )}
        {isOveralls && (
          <g>
            <path
              d="M36 72 H42 V81 H58 V72 H64 L65 92 H35 Z"
              fill={pantsItem.primaryColor}
              stroke={OUTLINE}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x="43.5" y="84" width="13" height="6.5" rx="2" fill={pantsItem.secondaryColor} stroke={OUTLINE} strokeWidth="1.3" />
            <circle cx="39.5" cy="81" r="2" fill={pantsItem.accentColor} stroke={OUTLINE} strokeWidth="1" />
            <circle cx="60.5" cy="81" r="2" fill={pantsItem.accentColor} stroke={OUTLINE} strokeWidth="1" />
          </g>
        )}
      </g>
    );
  };

  /* ===================== TORSO: TSHIRT -> SHIRT -> JACKET ===================== */
  const renderTshirt = () => {
    const h = teeItem.style === 'croptop' ? 18 : 26;
    return (
      <g>
        <path
          d={`M32 72 H68 L70 ${72 + h} Q50 ${76 + h} 30 ${72 + h} Z`}
          fill={teeItem.primaryColor}
          stroke={OUTLINE}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <GarmentPattern item={teeItem} x={32} y={73} w={36} h={h - 2} />
        <path d="M43 72 Q50 77 57 72" fill="none" stroke={OUTLINE} strokeWidth="1.5" />
      </g>
    );
  };

  const renderShirtLayer = () => {
    if (!shirtItem) return null;
    return (
      <g>
        <path d="M31 72 H69 L71 96 Q50 100 29 96 Z" fill={shirtItem.primaryColor} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
        <GarmentPattern item={shirtItem} x={32} y={73} w={36} h={22} />
        {/* Center placket & buttons */}
        <line x1="50" y1="74" x2="50" y2="96" stroke={OUTLINE} strokeWidth="1.3" opacity="0.5" />
        <circle cx="50" cy="81" r="1.2" fill={shirtItem.accentColor} />
        <circle cx="50" cy="89" r="1.2" fill={shirtItem.accentColor} />
        {/* Collar */}
        {shirtItem.style === 'mandarin' ? (
          <rect x="43" y="70" width="14" height="4.5" rx="2" fill={shirtItem.primaryColor} stroke={OUTLINE} strokeWidth="1.4" />
        ) : (
          <g>
            <polygon points="41,71 50,77 44,79" fill="#fffaf0" stroke={OUTLINE} strokeWidth="1.3" />
            <polygon points="59,71 50,77 56,79" fill="#fffaf0" stroke={OUTLINE} strokeWidth="1.3" />
          </g>
        )}
      </g>
    );
  };

  const renderJacketLayer = () => {
    if (!jacketItem) return null;
    const isOpen = jacketItem.style === 'cardigan' || jacketItem.style === 'denim' || jacketItem.style === 'blazer' || jacketItem.style === 'vest';
    if (isOpen) {
      return (
        <g>
          {/* Left panel */}
          <path d="M30 72 H45 L44 98 Q36 100 29 96 Z" fill={jacketItem.primaryColor} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          {/* Right panel */}
          <path d="M55 72 H70 L71 96 Q64 100 56 98 Z" fill={jacketItem.primaryColor} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <GarmentPattern item={jacketItem} x={30} y={73} w={40} h={22} />
          <circle cx="43.5" cy="85" r="1.3" fill={jacketItem.accentColor} />
          <circle cx="43.5" cy="92" r="1.3" fill={jacketItem.accentColor} />
          {jacketItem.style === 'blazer' && (
            <path d="M41 72 L45 81 M59 72 L55 81" stroke={jacketItem.secondaryColor} strokeWidth="2.2" />
          )}
        </g>
      );
    }
    return (
      <g>
        <path d="M30 72 Q50 67 70 72 L72 99 Q50 104 28 99 Z" fill={jacketItem.primaryColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
        <GarmentPattern item={jacketItem} x={31} y={74} w={38} h={22} />
        {jacketItem.style === 'hoodie' && (
          <g>
            <path d="M40 86 H60 L62 95 H38 Z" fill="rgba(0,0,0,0.14)" stroke={OUTLINE} strokeWidth="1.3" strokeLinejoin="round" />
            <line x1="45" y1="73" x2="45" y2="82" stroke={jacketItem.accentColor} strokeWidth="1.9" strokeLinecap="round" />
            <line x1="55" y1="73" x2="55" y2="82" stroke={jacketItem.accentColor} strokeWidth="1.9" strokeLinecap="round" />
          </g>
        )}
        {(jacketItem.style === 'bomber' || jacketItem.style === 'windbreaker' || jacketItem.style === 'puffer' || jacketItem.style === 'raincoat') && (
          <line x1="50" y1="72" x2="50" y2="99" stroke={jacketItem.secondaryColor} strokeWidth="2" />
        )}
      </g>
    );
  };

  /* ===================== ACCESSORIES (30 ITEMS) ===================== */
  const renderBackAccessory = () => {
    if (!accItem) return null;
    if (accItem.style === 'wings') {
      return (
        <g>
          <path d="M34 78 Q8 60 6 82 Q16 98 34 90 Z" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" opacity="0.95" />
          <path d="M66 78 Q92 60 94 82 Q84 98 66 90 Z" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" opacity="0.95" />
        </g>
      );
    }
    if (accItem.style === 'backpack') {
      return (
        <g>
          <rect x="24" y="72" width="12" height="24" rx="5" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" />
          <rect x="64" y="72" width="12" height="24" rx="5" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" />
        </g>
      );
    }
    if (accItem.style === 'balloon') {
      return (
        <g>
          <line x1="80" y1="88" x2="88" y2="26" stroke="#78350f" strokeWidth="1.3" />
          <ellipse cx="88" cy="18" rx="9" ry="11" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.6" />
          <circle cx="85" cy="14" r="2.2" fill="#fff" opacity="0.6" />
        </g>
      );
    }
    return null;
  };

  const renderBodyAccessory = () => {
    if (!accItem) return null;
    switch (accItem.style) {
      case 'scarf':
        return (
          <g>
            <path d="M33 68 Q50 76 67 68 Q68 75 50 79 Q32 75 33 68 Z" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M54 74 L61 89 L53 91 L49 77 Z" fill={accItem.secondaryColor} stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        );
      case 'satchel':
      case 'basket':
        return (
          <g>
            <path d="M35 72 L66 95" stroke={accItem.secondaryColor} strokeWidth="3.4" strokeLinecap="round" />
            <rect x="61" y="88" width="14" height="12" rx="3.5" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.9" />
            <circle cx="68" cy="94" r="2" fill={accItem.accentColor} />
          </g>
        );
      case 'backpack':
        return (
          <g stroke={accItem.secondaryColor} strokeWidth="3.2" strokeLinecap="round">
            <line x1="36" y1="72" x2="35" y2="91" />
            <line x1="64" y1="72" x2="65" y2="91" />
          </g>
        );
      case 'necklace':
        return (
          <g>
            <path d="M40 72 Q50 82 60 72" fill="none" stroke={accItem.primaryColor} strokeWidth="2.1" strokeDasharray="2.5 1.5" />
            <circle cx="50" cy="79" r="3" fill={accItem.secondaryColor} stroke={OUTLINE} strokeWidth="1" />
          </g>
        );
      case 'watch':
        return (
          <g transform="translate(22, 87)">
            <rect x="-3" y="-2.5" width="6" height="5" rx="1.5" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1" />
            <circle cx="0" cy="0" r="2" fill={accItem.secondaryColor} />
          </g>
        );
      default:
        return null;
    }
  };

  const renderFaceAccessory = () => {
    if (!accItem) return null;
    switch (accItem.style) {
      case 'glasses_round':
        return (
          <g fill="rgba(224,242,254,0.35)" stroke={accItem.primaryColor} strokeWidth="2.1">
            <circle cx="40.5" cy="50.6" r="7" />
            <circle cx="59.5" cy="50.6" r="7" />
            <line x1="47.5" y1="50.6" x2="52.5" y2="50.6" />
          </g>
        );
      case 'sunglasses':
        return (
          <g>
            <rect x="33" y="45.8" width="14" height="9" rx="3.5" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.6" />
            <rect x="53" y="45.8" width="14" height="9" rx="3.5" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.6" />
            <line x1="47" y1="49" x2="53" y2="49" stroke={accItem.primaryColor} strokeWidth="2.4" />
            <line x1="36" y1="48" x2="41" y2="52" stroke="#fff" strokeWidth="1.4" opacity="0.45" strokeLinecap="round" />
            <line x1="56" y1="48" x2="61" y2="52" stroke="#fff" strokeWidth="1.4" opacity="0.45" strokeLinecap="round" />
          </g>
        );
      case 'sunglasses_heart':
        return (
          <g fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.3">
            <path d="M40.5 55 C33 50 33 44 40.5 47.5 C48 44 48 50 40.5 55 Z" />
            <path d="M59.5 55 C52 50 52 44 59.5 47.5 C67 44 67 50 59.5 55 Z" />
            <line x1="47" y1="49" x2="53" y2="49" stroke={accItem.primaryColor} strokeWidth="2" />
          </g>
        );
      case 'headphones':
        return (
          <g>
            <path d="M24 46 C22 18 78 18 76 46" fill="none" stroke={accItem.primaryColor} strokeWidth="4.8" strokeLinecap="round" />
            <rect x="20" y="42" width="8.5" height="15" rx="4" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" />
            <rect x="71.5" y="42" width="8.5" height="15" rx="4" fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.8" />
            {accItem.pattern === 'cat' && (
              <g fill={accItem.primaryColor} stroke={OUTLINE} strokeWidth="1.4">
                <polygon points="31,24 35,14 41,21" />
                <polygon points="69,24 65,14 59,21" />
              </g>
            )}
          </g>
        );
      case 'hairpin':
        return (
          <g transform="translate(31, 36)">
            <circle cx="0" cy="-2.4" r="2.2" fill={accItem.primaryColor} />
            <circle cx="2.3" cy="0" r="2.2" fill={accItem.primaryColor} />
            <circle cx="0" cy="2.4" r="2.2" fill={accItem.primaryColor} />
            <circle cx="-2.3" cy="0" r="2.2" fill={accItem.primaryColor} />
            <circle cx="0" cy="0" r="1.4" fill={accItem.secondaryColor} />
          </g>
        );
      default:
        return null;
    }
  };

  const renderFaceDetails = () => (
    <>
      {showBlush && (
        <>
          <ellipse cx="34" cy="56.5" rx="4.6" ry="2.6" fill={skin.blush} opacity="0.58" />
          <ellipse cx="66" cy="56.5" rx="4.6" ry="2.6" fill={skin.blush} opacity="0.58" />
        </>
      )}
      {showFreckles && (
        <g fill="#9e6240" opacity="0.65">
          <circle cx="33" cy="55.2" r="0.9" />
          <circle cx="36" cy="56.2" r="0.9" />
          <circle cx="34.2" cy="57.6" r="0.85" />
          <circle cx="67" cy="55.2" r="0.9" />
          <circle cx="64" cy="56.2" r="0.9" />
          <circle cx="65.8" cy="57.6" r="0.85" />
        </g>
      )}
      {renderEyes()}
      {renderNose()}
      {renderMouth()}
      {renderFaceAccessory()}
    </>
  );

  const renderActionProp = () => {
    if (pose === 'water') {
      return (
        <g transform="translate(79, 91) rotate(12)">
          {/* Handle gripped by right hand */}
          <path d="M-2 -5 C-7 -5 -7 3 -2 3" fill="none" stroke="#0369a1" strokeWidth="2.4" strokeLinecap="round" />
          {/* Spout pointing forward-down */}
          <path d="M10 -1 L22 -6" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="22.5" cy="-6.2" rx="1.8" ry="2.8" transform="rotate(-22 22.5 -6.2)" fill="#075985" />
          {/* Watering can body */}
          <rect x="-2" y="-6" width="13.5" height="12" rx="3.2" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1.8" />
          <path d="M1 -2 H8" stroke="#bae6fd" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
          <g className="animate-farmer-drops">
            <circle cx="26" cy="-2" r="2" fill="#7dd3fc" />
            <circle cx="29" cy="4" r="2.3" fill="#38bdf8" />
            <circle cx="25" cy="9" r="1.8" fill="#bae6fd" />
          </g>
        </g>
      );
    }
    if (pose === 'harvest') {
      return (
        <g transform="translate(79, 91) rotate(-10)">
          {/* Wooden handle held in fist */}
          <path d="M-1 6 L5 -10" stroke="#854d27" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="2" cy="-2" r="1.1" fill="#fde68a" />
          {/* Curved sickle blade */}
          <path d="M4 -9 C14 -16 21 -6 12 1" fill="none" stroke="#e2e8f0" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M4 -9 C14 -16 21 -6 12 1" fill="none" stroke="#64748b" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M15 -16 L16.4 -13 L19.4 -11.6 L16.4 -10.2 L15 -7.2 L13.6 -10.2 L10.6 -11.6 L13.6 -13 Z" fill="#fde047" />
        </g>
      );
    }
    if (pose === 'plant' || pose === 'care') {
      return (
        <g transform="translate(79, 91)">
          {/* Small sprout & scattering seeds directly at hand */}
          <path d="M0 -2 Q-4 -9 0 -13 Q4 -9 0 -2 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.2" />
          <path d="M0 -2 Q6 -8 9 -10 Q8 -3 0 -2 Z" fill="#86efac" stroke="#166534" strokeWidth="1.2" />
          <g className="animate-farmer-drops">
            <circle cx="5" cy="5" r="1.6" fill="#d97706" />
            <circle cx="9" cy="9" r="1.4" fill="#b45309" />
            <circle cx="2" cy="11" r="1.5" fill="#f59e0b" />
          </g>
        </g>
      );
    }
    if (pose === 'wave') {
      return (
        <g transform="translate(83, 48)" className="animate-farmer-drops">
          <path d="M0 0 C-4.5 -5.5 -9.5 1 -4.5 5.5 L0 10 L4.5 5.5 C9.5 1 4.5 -5.5 0 0 Z" fill="#fb7185" stroke={OUTLINE} strokeWidth="1.1" />
        </g>
      );
    }
    return null;
  };

  if (headOnly) {
    return (
      <svg viewBox="14 6 72 70" className={className} aria-label="Ảnh đại diện nông dân">
        {renderHairBack()}
        <circle cx="27" cy="50" r="6" fill={skin.shade} stroke={OUTLINE} strokeWidth="2" />
        <circle cx="73" cy="50" r="6" fill={skin.shade} stroke={OUTLINE} strokeWidth="2" />
        <ellipse cx="50" cy="48" rx="23.5" ry="22" fill={skin.base} stroke={OUTLINE} strokeWidth="2.3" />
        {renderFaceDetails()}
        {renderHairFront()}
        {renderHat()}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 100 128" className={className} aria-label="Nhân vật nông dân">
      {showShadow && (
        <ellipse cx="50" cy="118" rx="24" ry="7.2" fill="rgba(26, 36, 18, 0.28)" />
      )}

      <g className={bodyAnimClass}>
        {renderBackAccessory()}

        {/* Legs, Socks & Shoes */}
        <g className={legLClass}>
          {renderLegBottom(36)}
          {renderShoe(36, false)}
        </g>
        <g className={legRClass}>
          {renderLegBottom(53)}
          {renderShoe(53, true)}
        </g>

        {/* Left Arm */}
        <g className={pose === 'walk' ? 'animate-farmer-leg-r' : ''}>
          <path d="M33 75 L22 90" stroke={OUTLINE} strokeWidth="11.5" strokeLinecap="round" />
          <path d="M33 75 L22 90" stroke={sleeveColor} strokeWidth="8.5" strokeLinecap="round" />
          <circle cx="21" cy="91" r="4.9" fill={skin.base} stroke={OUTLINE} strokeWidth="1.9" />
        </g>

        {/* Layered Torso: T-shirt -> Shirt -> Jacket -> Pants/Overalls -> Body Accessory */}
        {renderTshirt()}
        {renderShirtLayer()}
        {renderJacketLayer()}
        {renderPantsBody()}
        {renderBodyAccessory()}

        {/* Right Arm (tool lives directly inside so it swings glued to the hand from shoulder pivot) */}
        <g
          className={
            pose === 'wave'
              ? 'animate-farmer-arm-wave'
              : pose === 'water'
              ? 'animate-farmer-arm-water'
              : pose === 'harvest'
              ? 'animate-farmer-arm-harvest'
              : pose === 'plant' || pose === 'care'
              ? 'animate-farmer-arm-plant'
              : pose === 'walk'
              ? 'animate-farmer-leg-l'
              : ''
          }
        >
          <path
            d={pose === 'wave' ? 'M67 74 L80 62' : 'M67 75 L78 90'}
            stroke={OUTLINE}
            strokeWidth="11.5"
            strokeLinecap="round"
          />
          <path
            d={pose === 'wave' ? 'M67 74 L80 62' : 'M67 75 L78 90'}
            stroke={sleeveColor}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <circle
            cx={pose === 'wave' ? 81 : 79}
            cy={pose === 'wave' ? 61 : 91}
            r="4.9"
            fill={skin.base}
            stroke={OUTLINE}
            strokeWidth="1.9"
          />
          {renderActionProp()}
        </g>

        {/* Neck */}
        <rect x="44" y="64" width="12" height="10" rx="4" fill={skin.shade} stroke={OUTLINE} strokeWidth="1.8" />

        {/* Head, Hair & Hat */}
        {renderHairBack()}
        <circle cx="27" cy="50" r="6" fill={skin.shade} stroke={OUTLINE} strokeWidth="2" />
        <circle cx="73" cy="50" r="6" fill={skin.shade} stroke={OUTLINE} strokeWidth="2" />
        <ellipse cx="50" cy="48" rx="23.5" ry="22" fill={skin.base} stroke={OUTLINE} strokeWidth="2.3" />
        {renderFaceDetails()}
        {renderHairFront()}
        {renderHat()}
      </g>
    </svg>
  );
};
