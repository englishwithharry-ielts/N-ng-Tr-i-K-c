import React, { useState } from 'react';
import { FarmAnimal } from '../types/game';
import { ANIMALS_CONFIG } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { getMapSprite } from './OpenWorldScenery';
import { MapProximityLabel } from './MapProximityLabel';

interface LivestockPenProps {
  animals: FarmAnimal[];
  centerX: number;
  centerY: number;
  onOpenAnimals: () => void;
  zoom?: number;
  hideLabel?: boolean;
  editorActive?: boolean;
}

const PW = 176; // isometric diamond half-width (2:1 ratio, ~1.95x pasture area)
const PH = 88;  // isometric diamond half-height
const PEN_EXTRUDE = 14;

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

const LIVESTOCK_SPRITES = import.meta.glob('../assets/livestock/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const LIVESTOCK_SPRITE_FILES: Record<string, string> = {
  // 24 Loài cơ bản
  chicken: 'ga-mai-vang.png',
  bantam: 'ga-tre.png',
  black_chicken: 'ga-ac-den.png',
  duck: 'vit-bau.png',
  goose: 'ngong-trang.png',
  mallard_duck: 'vit-troi-xanh.png',

  rabbit: 'tho-trang.png',
  lop_rabbit: 'tho-tai-cup-xam.png',
  brown_rabbit: 'tho-nau-dong-co.png',
  dutch_rabbit: 'tho-dom-dutch.png',
  angora_rabbit: 'tho-angora.png',
  snow_rabbit: 'tho-tuyet-tai-dai.png',

  pig: 'heo-hong.png',
  mini_boar: 'heo-rung-mini.png',
  spotted_pig: 'heo-dom-khoang-den.png',
  black_pig: 'heo-moi-bung-xe.png',
  golden_pig: 'heo-vang-phu-quy.png',
  jade_pig: 'heo-bach-ngoc.png',

  sheep: 'cuu-trang.png',
  cow: 'bo-sua-ha-lan.png',
  golden_cow: 'bo-vang.png',
  valais_sheep: 'cuu-den-mat-trang.png',
  mountain_goat: 'de-nui-trang.png',
  highland_cow: 'bo-highland.png',

  // 10 Loài hiếm tự lai
  rainbow_pheasant: 'ga-loi-ngu-sac.png',
  swan_goose: 'ngong-thien-nga.png',
  phoenix_chicken: 'ga-phung-hoang-lua.png',
  strawberry_rabbit: 'tho-sua-dau.png',
  latte_rabbit: 'tho-ca-phe-kem.png',
  watermelon_pig: 'heo-soc-dua-hau.png',
  gold_black_pig: 'heo-gam-den-vang.png',
  cloud_sheep: 'cuu-may-bong.png',
  snow_goat: 'de-sua-tuyet.png',
  caramel_cow: 'bo-kem-caramel.png',

  // 4 Loài huyền thoại (lai bạn bè)
  white_peacock: 'cong-bach-ngoc.png',
  moon_rabbit: 'tho-ngoc-anh-trang.png',
  crystal_pig: 'heo-pha-le-cau-vong.png',
  starry_cow: 'bo-than-tinh-tu.png',
};

const LIVESTOCK_SCALE: Record<string, number> = {
  // Nhóm nhỏ (0.85 - 0.95)
  chicken: 0.88,
  bantam: 0.84,
  black_chicken: 0.86,
  duck: 0.9,
  rabbit: 0.88,
  lop_rabbit: 0.88,
  brown_rabbit: 0.88,
  dutch_rabbit: 0.9,
  angora_rabbit: 0.95,
  snow_rabbit: 0.94,
  strawberry_rabbit: 0.92,
  latte_rabbit: 0.92,
  // Nhóm vừa (1.0 - 1.08)
  goose: 1.04,
  mallard_duck: 0.94,
  rainbow_pheasant: 1.06,
  swan_goose: 1.08,
  phoenix_chicken: 1.08,
  pig: 1.02,
  mini_boar: 1.04,
  spotted_pig: 1.02,
  black_pig: 1.02,
  golden_pig: 1.05,
  jade_pig: 1.05,
  watermelon_pig: 1.05,
  gold_black_pig: 1.06,
  sheep: 1.06,
  valais_sheep: 1.08,
  cloud_sheep: 1.1,
  mountain_goat: 1.04,
  snow_goat: 1.06,
  // Nhóm lớn & Huyền thoại (1.14 - 1.28)
  cow: 1.18,
  golden_cow: 1.2,
  highland_cow: 1.22,
  caramel_cow: 1.22,
  white_peacock: 1.22,
  moon_rabbit: 1.12,
  crystal_pig: 1.18,
  starry_cow: 1.28,
};

function resolveLocalLivestockSprite(animalId: string): string | undefined {
  const file = LIVESTOCK_SPRITE_FILES[animalId];
  if (file && LIVESTOCK_SPRITES[`../assets/livestock/${file}`]) {
    return LIVESTOCK_SPRITES[`../assets/livestock/${file}`];
  }
  const normalized = (animalId || '').toLowerCase().replace(/_/g, '-');
  const found = Object.entries(LIVESTOCK_SPRITES).find(([p]) =>
    p.toLowerCase().includes(normalized)
  );
  return found ? found[1] : undefined;
}

// Cozy Hay-Day / Adorable-Home 2.5D SVG sprites for all 12 farm animals with gradients & visible mood states
const AnimalSprite: React.FC<{
  animalId: string;
  flip?: boolean;
  hungry?: boolean;
  ready?: boolean;
}> = ({ animalId, flip = false, hungry = false, ready = false }) => {
  const dir = flip ? -1 : 1;

  const eye = (cx: number, cy: number, r = 1.5, light = false) =>
    hungry ? (
      <path
        d={`M${cx - 1.6} ${cy + 0.4} Q${cx} ${cy - 1.2} ${cx + 1.6} ${cy + 0.4}`}
        stroke={light ? '#e2e8f0' : '#4a3529'}
        strokeWidth="1.25"
        fill="none"
        strokeLinecap="round"
      />
    ) : (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={light ? '#fef9c3' : '#2d1e14'} />
        <circle cx={cx + r * 0.35} cy={cy - r * 0.35} r={r * 0.38} fill="#ffffff" />
        <circle cx={cx - r * 0.25} cy={cy + r * 0.28} r={r * 0.18} fill="#ffffff" opacity="0.8" />
      </g>
    );

  const readyAura = ready ? (
    <g className="animate-ready-shimmer" pointerEvents="none">
      <path d="M-16 -24 L-14.6 -28 L-13.2 -24 L-9.5 -22.6 L-13.2 -21.2 L-14.6 -17.5 L-16 -21.2 L-19.5 -22.6 Z" fill="#fef08a" stroke="#d97706" strokeWidth="0.6" />
      <path d="M18 -14 L19 -17 L20 -14 L22.8 -13 L20 -12 L19 -9 L18 -12 L15.2 -13 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="0.5" />
    </g>
  ) : null;

  const imageUrl =
    resolveLocalLivestockSprite(animalId) ??
    ANIMALS_CONFIG.find(a => a.id === animalId)?.imageUrl;
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    const s = LIVESTOCK_SCALE[animalId] ?? 1;
    const w = 48 * s;
    const h = 44 * s;
    return (
      <g transform={`scale(${dir}, 1)`}>
        <image
          href={imageUrl}
          x={-w / 2}
          y={-h + 4}
          width={w}
          height={h}
          preserveAspectRatio="xMidYMax meet"
          onError={() => setImgFailed(true)}
        />
        {readyAura}
      </g>
    );
  }

  switch (animalId) {
    case 'chicken':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-4 -1 V-6 M4 -1 V-6 M-6.5 0 H-2 M2 0 H6.5" stroke="#d97706" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M-10 -14 C-19 -19 -17 -26 -10 -20 C-13 -24 -7 -26 -6 -17" fill="url(#lpCreamGrad)" stroke="#b59467" strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="0" cy="-12" rx="12.5" ry="9.8" fill="url(#lpCreamGrad)" stroke="#b59467" strokeWidth="1.4" />
          <ellipse cx="-2" cy="-15.8" rx="7.5" ry="4" fill="#ffffff" opacity="0.65" />
          {/* Layered wing */}
          <path d="M-7 -12 C-2 -17 6 -14 3.5 -7.5 C-1 -5 -6 -7.5 -7 -12 Z" fill="url(#lpGoldWingGrad)" stroke="#b5893e" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M-4 -10 Q0 -12 2 -9" stroke="#d9a653" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          <circle cx="8" cy="-20.5" r="7.4" fill="url(#lpCreamGrad)" stroke="#b59467" strokeWidth="1.35" />
          <circle cx="6" cy="-23.5" r="2.7" fill="#ffffff" opacity="0.68" />
          <path d="M5 -27 C5 -32 9 -33 10 -28.5 C12 -32 15.5 -28.5 12 -24" fill="url(#lpCombGrad)" stroke="#a8322d" strokeWidth="1.1" strokeLinejoin="round" />
          <ellipse cx="12.8" cy="-16.5" rx="1.7" ry="2.2" fill="#ef4444" stroke="#a8322d" strokeWidth="0.7" />
          <polygon points="14,-21.5 20.5,-19.2 14,-17" fill="#fb923c" stroke="#c45c1a" strokeWidth="1" strokeLinejoin="round" />
          <ellipse cx="10" cy="-18" rx="2.1" ry="1.2" fill="#fda4af" opacity="0.58" />
          {eye(10.5, -21.2, 1.5)}
          {readyAura}
        </g>
      );
    case 'bantam':
      return (
        <g transform={`scale(${dir * 0.94}, 0.94)`}>
          <path d="M-3 -1 V-6 M4 -1 V-6" stroke="#c26f1d" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M-8 -13 C-20 -21 -21 -32 -10 -24 C-15 -29 -6 -34 -3.5 -20" fill="url(#lpTealTail)" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="0" cy="-12" rx="10.8" ry="8.8" fill="url(#lpBantamGrad)" stroke="#99561a" strokeWidth="1.4" />
          <path d="M-5 -12 C-1 -16 5.5 -14 3.5 -7.5 C-1 -5.5 -4.5 -7.5 -5 -12 Z" fill="#facc15" stroke="#a87611" strokeWidth="1" />
          <circle cx="7.5" cy="-20" r="7" fill="url(#lpBantamGrad)" stroke="#99561a" strokeWidth="1.3" />
          <path d="M4 -26 C4 -32 8 -33 9.5 -27.5 C11.5 -32 14.5 -27.5 11 -23" fill="url(#lpCombGrad)" stroke="#a82825" strokeWidth="1.1" strokeLinejoin="round" />
          <polygon points="13.5,-21 20,-19 13.5,-17" fill="#f97316" stroke="#b84a10" strokeWidth="1" strokeLinejoin="round" />
          {eye(10, -21, 1.45)}
          {readyAura}
        </g>
      );
    case 'black_chicken':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-4 -1 V-6 M4 -1 V-6" stroke="#475569" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M-10 -14 C-18 -20 -18 -28 -10 -21" fill="#334155" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="0" cy="-12" rx="12" ry="9.5" fill="url(#lpSilkieGrad)" stroke="#1e293b" strokeWidth="1.4" />
          <ellipse cx="-2" cy="-16" rx="7" ry="3.2" fill="#94a3b8" opacity="0.35" />
          <path d="M-6 -12 C-2 -16 5 -14 3 -8 C-1 -6 -5 -8 -6 -12 Z" fill="#475569" stroke="#1e293b" strokeWidth="1" />
          <circle cx="8" cy="-20" r="7.2" fill="url(#lpSilkieGrad)" stroke="#1e293b" strokeWidth="1.3" />
          <path d="M5 -26 C5 -31 9 -32 10 -27 C12 -30 14 -27 12 -24" fill="#64748b" stroke="#1e293b" strokeWidth="1" />
          <polygon points="14,-21 19.5,-19 14,-17" fill="#94a3b8" stroke="#334155" strokeWidth="1" strokeLinejoin="round" />
          {eye(10.5, -21, 1.4, true)}
          {readyAura}
        </g>
      );
    case 'duck':
    case 'goose': {
      const isGoose = animalId === 'goose';
      return (
        <g transform={`scale(${dir * (isGoose ? 1.06 : 1)}, ${isGoose ? 1.06 : 1})`}>
          <path d="M-4 -1 V-5 M4 -1 V-5 M-6.5 0 H-1.5 M1.5 0 H6.5" stroke="#e57322" strokeWidth="1.9" strokeLinecap="round" />
          <ellipse cx="-1" cy="-11" rx="13.2" ry="8.8" fill={isGoose ? 'url(#lpCreamGrad)' : 'url(#lpDuckGrad)'} stroke={isGoose ? '#b8a99a' : '#b8963c'} strokeWidth="1.4" />
          <ellipse cx="-3" cy="-14.8" rx="7.5" ry="3.5" fill="#fffdf5" opacity="0.72" />
          <path d="M-7 -12 C-1 -16 6.5 -13.5 4.5 -7.5 C0 -5.5 -6 -7.5 -7 -12 Z" fill={isGoose ? '#e2e8f0' : '#fde047'} stroke={isGoose ? '#94a3b8' : '#b8921c'} strokeWidth="1.1" />
          {isGoose && <rect x="5" y="-23" width="6.5" height="12" rx="3" fill="url(#lpCreamGrad)" stroke="#b8a99a" strokeWidth="1.2" />}
          <circle cx={isGoose ? 8.5 : 9} cy={isGoose ? -23.5 : -19.5} r="7" fill={isGoose ? 'url(#lpCreamGrad)' : 'url(#lpDuckGrad)'} stroke={isGoose ? '#b8a99a' : '#b8963c'} strokeWidth="1.3" />
          <ellipse cx={isGoose ? 16.5 : 17} cy={isGoose ? -22.5 : -18} rx="5.5" ry="2.8" fill="#fb923c" stroke="#c45c1a" strokeWidth="1.1" />
          <ellipse cx="10.5" cy={isGoose ? -20.5 : -16.8} rx="2" ry="1.1" fill="#fda4af" opacity="0.55" />
          {eye(isGoose ? 10.5 : 11, isGoose ? -24.5 : -20.8, 1.45)}
          {readyAura}
        </g>
      );
    }
    case 'rabbit':
    case 'lop_rabbit': {
      const isLop = animalId === 'lop_rabbit';
      return (
        <g transform={`scale(${dir}, 1)`}>
          {isLop ? (
            <>
              <ellipse cx="3" cy="-16" rx="3.4" ry="8.5" fill="url(#lpCreamGrad)" stroke="#b89da2" strokeWidth="1.2" transform="rotate(24 3 -16)" />
              <ellipse cx="12" cy="-16" rx="3.4" ry="8.5" fill="url(#lpCreamGrad)" stroke="#b89da2" strokeWidth="1.2" transform="rotate(-22 12 -16)" />
            </>
          ) : (
            <>
              <ellipse cx="4" cy="-31" rx="3.2" ry="8.8" fill="url(#lpCreamGrad)" stroke="#b89da2" strokeWidth="1.2" transform="rotate(-12 4 -31)" />
              <ellipse cx="9" cy="-31" rx="3.2" ry="8.8" fill="url(#lpCreamGrad)" stroke="#b89da2" strokeWidth="1.2" transform="rotate(8 9 -31)" />
              <ellipse cx="9" cy="-31" rx="1.4" ry="5.5" fill="#fda4af" transform="rotate(8 9 -31)" />
            </>
          )}
          <circle cx="-11.5" cy="-9" r="4.6" fill="#fffdf9" stroke="#b89da2" strokeWidth="1.2" />
          <ellipse cx="-1" cy="-10" rx="10.8" ry="9.2" fill="url(#lpCreamGrad)" stroke="#b89da2" strokeWidth="1.35" />
          <ellipse cx="-3" cy="-13.5" rx="6" ry="3.4" fill="#ffffff" opacity="0.82" />
          <circle cx="7" cy="-19.5" r="7.8" fill="url(#lpCreamGrad)" stroke="#b89da2" strokeWidth="1.35" />
          <ellipse cx="11" cy="-16.5" rx="2.2" ry="1.2" fill="#fda4af" opacity="0.65" />
          <circle cx="14.2" cy="-17.8" r="1.5" fill="#fb7185" />
          {eye(10, -20.5, 1.4)}
          {readyAura}
        </g>
      );
    }
    case 'pig':
    case 'mini_boar': {
      const isBoar = animalId === 'mini_boar';
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-8 -1 V-6 M-2 -1 V-6 M5 -1 V-6 M9 -1 V-6" stroke={isBoar ? '#6b4c35' : '#c9628b'} strokeWidth="2.4" strokeLinecap="round" />
          {/* Curly tail */}
          <path d="M-15 -14 C-20 -18 -19 -23 -15 -21" stroke={isBoar ? '#785a43' : '#d46a94'} strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <ellipse cx="-1" cy="-12" rx="14.8" ry="10.8" fill={isBoar ? 'url(#lpBoarGrad)' : 'url(#lpPigGrad)'} stroke={isBoar ? '#63432d' : '#b86888'} strokeWidth="1.45" />
          <ellipse cx="-3" cy="-17" rx="8.5" ry="4" fill="#ffffff" opacity="0.38" />
          {/* Cute ears */}
          <ellipse cx="6.5" cy="-23.5" rx="3.2" ry="4.5" fill={isBoar ? '#7a573d' : '#f9a8d4'} stroke={isBoar ? '#63432d' : '#b86888'} strokeWidth="1" transform="rotate(-18 6.5 -23.5)" />
          <circle cx="10" cy="-16.5" r="8.5" fill={isBoar ? 'url(#lpBoarGrad)' : 'url(#lpPigGrad)'} stroke={isBoar ? '#63432d' : '#b86888'} strokeWidth="1.35" />
          {/* Glossy snout */}
          <ellipse cx="16.8" cy="-14.5" rx="4.6" ry="3.3" fill={isBoar ? '#a37b5c' : '#f472b6'} stroke={isBoar ? '#5c3c27' : '#a63e6c'} strokeWidth="1.1" />
          <ellipse cx="15.8" cy="-15.8" rx="1.5" ry="0.7" fill="#ffffff" opacity="0.55" />
          <circle cx="15.5" cy="-14.5" r="0.8" fill="#5c213a" />
          <circle cx="18" cy="-14.5" r="0.8" fill="#5c213a" />
          <ellipse cx="12.5" cy="-15" rx="2.1" ry="1.1" fill="#fb7185" opacity="0.48" />
          {eye(12.2, -18.8, 1.45)}
          {readyAura}
        </g>
      );
    }
    case 'sheep':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-7 -1 V-7 M-1 -1 V-7 M5 -1 V-7 M9 -1 V-7" stroke="#5e554e" strokeWidth="2.6" strokeLinecap="round" />
          {/* Multi-layered fluffy wool clouds */}
          <circle cx="-9" cy="-12" r="7.5" fill="url(#lpWoolGrad)" stroke="#bcb0a0" strokeWidth="1.2" />
          <circle cx="-6" cy="-18" r="8.2" fill="url(#lpWoolGrad)" stroke="#bcb0a0" strokeWidth="1.2" />
          <circle cx="3" cy="-19" r="8.8" fill="url(#lpWoolGrad)" stroke="#bcb0a0" strokeWidth="1.2" />
          <circle cx="8" cy="-12" r="7.6" fill="url(#lpWoolGrad)" stroke="#bcb0a0" strokeWidth="1.2" />
          <circle cx="0" cy="-13" r="9.8" fill="url(#lpWoolGrad)" />
          <ellipse cx="-2" cy="-21.5" rx="6.5" ry="3.2" fill="#ffffff" opacity="0.82" />
          {/* Cute dark face & ear */}
          <ellipse cx="11.8" cy="-16" rx="6.4" ry="7.2" fill="url(#lpSheepFace)" stroke="#38302b" strokeWidth="1.2" />
          <ellipse cx="7.5" cy="-18.5" rx="3.5" ry="1.8" fill="#4a413a" stroke="#38302b" strokeWidth="1" transform="rotate(-24 7.5 -18.5)" />
          <ellipse cx="13.5" cy="-13.5" rx="1.6" ry="0.9" fill="#f9a8d4" opacity="0.45" />
          {eye(13.6, -17.6, 1.35, true)}
          <circle cx="7" cy="-21.5" r="4.6" fill="url(#lpWoolGrad)" stroke="#bcb0a0" strokeWidth="1.1" />
          {readyAura}
        </g>
      );
    case 'cow':
    case 'golden_cow': {
      const isGold = animalId === 'golden_cow';
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-10 -1 V-8 M-3 -1 V-8 M6 -1 V-8 M11 -1 V-8" stroke={isGold ? '#a16207' : '#57534e'} strokeWidth="2.9" strokeLinecap="round" />
          <ellipse cx="0" cy="-15" rx="17.2" ry="11.8" fill={isGold ? 'url(#lpGoldCowGrad)' : 'url(#lpCreamGrad)'} stroke={isGold ? '#b45309' : '#9c948b'} strokeWidth="1.45" />
          <ellipse cx="-4" cy="-20.8" rx="9" ry="3.5" fill="#ffffff" opacity="0.65" />
          <ellipse cx="-6.5" cy="-18" rx="5.6" ry="4" fill={isGold ? '#d97706' : '#44403c'} opacity="0.88" />
          <ellipse cx="3" cy="-11" rx="4.6" ry="3.2" fill={isGold ? '#d97706' : '#44403c'} opacity="0.86" />
          {/* Head & glossy horns */}
          <rect x="8" y="-29" width="14.5" height="15.2" rx="5.5" fill={isGold ? 'url(#lpGoldCowGrad)' : 'url(#lpCreamGrad)'} stroke={isGold ? '#b45309' : '#9c948b'} strokeWidth="1.35" />
          <path d="M10.2 -29 L7 -34.5 M19.2 -29 L22.5 -34.5" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M10 -29 L7.4 -33.5" stroke="#fef9c3" strokeWidth="0.9" strokeLinecap="round" />
          {/* Glossy rosy muzzle */}
          <ellipse cx="16.5" cy="-18" rx="6" ry="4" fill="url(#lpPigGrad)" stroke="#b86888" strokeWidth="1.1" />
          <ellipse cx="14.8" cy="-19.5" rx="2" ry="0.9" fill="#ffffff" opacity="0.6" />
          <circle cx="14.7" cy="-17.8" r="0.75" fill="#6b2144" />
          <circle cx="18.2" cy="-17.8" r="0.75" fill="#6b2144" />
          {eye(13, -23.5, 1.45)}
          {eye(19, -23.5, 1.45)}
          {readyAura}
        </g>
      );
    }
    default:
      return <circle cx="0" cy="-12" r="10" fill="url(#lpGoldWingGrad)" stroke="#c49421" strokeWidth="1.4" />;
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

// Spacious non-overlapping anchor positions inside the expanded 176x88 pen diamond (max 10 animals rendered)
const ANIMAL_SLOTS: Array<{ dx: number; dy: number; flip?: boolean }> = [
  { dx: -46, dy: 14, flip: false },
  { dx: 36, dy: 24, flip: true },
  { dx: -4, dy: -6, flip: false },
  { dx: -92, dy: 18, flip: false },
  { dx: 82, dy: 4, flip: true },
  { dx: 12, dy: 54, flip: true },
  { dx: -38, dy: 46, flip: false },
  { dx: 76, dy: 34, flip: true },
  { dx: -68, dy: -16, flip: false },
  { dx: 52, dy: -22, flip: true },
];

export const LivestockPen: React.FC<LivestockPenProps> = ({
  animals,
  centerX,
  centerY,
  zoom = 1,
  hideLabel = false,
  editorActive = false,
  onOpenAnimals,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const top = { x: centerX, y: centerY - PH };
  const right = { x: centerX + PW, y: centerY };
  const bottom = { x: centerX, y: centerY + PH };
  const left = { x: centerX - PW, y: centerY };

  const readyCount = animals.filter(a => a.readyToCollect).length;
  const coopSprite = getMapSprite('coop');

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
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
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
        {/* Cozy Animal Gradients */}
        <radialGradient id="lpCreamGrad" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#fff7e8" />
          <stop offset="100%" stopColor="#eadbc4" />
        </radialGradient>
        <radialGradient id="lpWoolGrad" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#fdfaf3" />
          <stop offset="100%" stopColor="#e3d8c8" />
        </radialGradient>
        <radialGradient id="lpSheepFace" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#70655c" />
          <stop offset="100%" stopColor="#443c36" />
        </radialGradient>
        <linearGradient id="lpGoldWingGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#e5b85c" />
        </linearGradient>
        <linearGradient id="lpCombGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <radialGradient id="lpBantamGrad" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="60%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#c2691e" />
        </radialGradient>
        <linearGradient id="lpTealTail" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="55%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="lpSilkieGrad" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="55%" stopColor="#3f3b4a" />
          <stop offset="100%" stopColor="#26232e" />
        </radialGradient>
        <radialGradient id="lpDuckGrad" cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fffef0" />
          <stop offset="68%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#eab308" />
        </radialGradient>
        <radialGradient id="lpPigGrad" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffe4f1" />
          <stop offset="55%" stopColor="#fbcfe8" />
          <stop offset="100%" stopColor="#e89cc0" />
        </radialGradient>
        <radialGradient id="lpBoarGrad" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#c69c78" />
          <stop offset="60%" stopColor="#9c6e4b" />
          <stop offset="100%" stopColor="#6b482e" />
        </radialGradient>
        <radialGradient id="lpGoldCowGrad" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#d99f26" />
        </radialGradient>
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
      <ellipse cx={centerX - 58} cy={centerY + 12} rx="46" ry="17" fill="#8ad857" opacity="0.48" />
      <ellipse cx={centerX + 62} cy={centerY - 4} rx="42" ry="15" fill="#92df5f" opacity="0.42" />
      <path
        d={`M${centerX - 28} ${centerY + 38} l8 -3 M${centerX - 20} ${centerY + 44} l7 -3 M${centerX + 38} ${centerY + 42} l9 -2 M${centerX + 6} ${centerY + 16} l8 1`}
        stroke="#b88832"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.58"
      />

      {/* Back wooden fence rails */}
      <PenRail x1={left.x} y1={left.y} x2={top.x} y2={top.y} />
      <PenRail x1={top.x} y1={top.y} x2={right.x} y2={right.y} />

      <PenPost x={left.x} y={left.y} />
      <PenPost x={(left.x + top.x) * 0.5} y={(left.y + top.y) * 0.5} />
      <PenPost x={top.x} y={top.y} />
      <PenPost x={(top.x + right.x) * 0.5} y={(top.y + right.y) * 0.5} />
      <PenPost x={right.x} y={right.y} />

      {/* Cozy Wooden Animal Coop / Thatched Straw Shed (uses coop.png when available, SVG fallback intact) */}
      {coopSprite ? (
        <g transform={`translate(${centerX - 6}, ${centerY - 40})`}>
          <ellipse cx="4" cy="18" rx="64" ry="20" fill="rgba(55,35,14,0.22)" />
          <image
            href={coopSprite}
            x={-84}
            y={-86}
            width={168}
            height={138}
            preserveAspectRatio="xMidYMax meet"
          />
        </g>
      ) : (
        <g transform={`translate(${centerX - 6}, ${centerY - 58}) scale(1.12)`}>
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
      )}

      {/* Feeding Trough */}
      <g transform={`translate(${centerX - 102}, ${centerY - 4}) scale(1.08)`}>
        <ellipse cx="0" cy="5.5" rx="19" ry="7.5" fill="rgba(55,35,14,0.22)" />
        <path d="M-16 -2 L0 -10 L16 -2 L16 6 L0 14 L-16 6 Z" fill="#ad713c" stroke="#6d431e" strokeWidth="1.4" strokeLinejoin="round" />
        <ellipse cx="0" cy="-2" rx="12" ry="5" fill="#facc15" stroke="#b58316" strokeWidth="1.2" />
        <path d="M-6 -3 l4 -2 M2 -2 l4 -2" stroke="#fef9c3" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Water Trough */}
      <g transform={`translate(${centerX + 104}, ${centerY + 8}) scale(1.08)`}>
        <ellipse cx="0" cy="6.5" rx="16" ry="7" fill="rgba(55,35,14,0.22)" />
        <ellipse cx="0" cy="2" rx="14" ry="7" fill="#8f5b2d" stroke="#6d431e" strokeWidth="1.4" />
        <rect x="-14" y="-5" width="28" height="7" fill="#ad713c" stroke="#6d431e" strokeWidth="1.4" />
        <ellipse cx="0" cy="-5" rx="14" ry="6.5" fill="#8f5b2d" stroke="#6d431e" strokeWidth="1.4" />
        <ellipse cx="0" cy="-5" rx="10.5" ry="4.4" fill="#38bdf8" stroke="#0c749e" strokeWidth="1.1" />
        <ellipse cx="-3" cy="-6" rx="3.5" ry="1.2" fill="#e0f2fe" opacity="0.9" />
      </g>

      {/* Live Animals with visible hungry / fed / ready mood states */}
      {visibleAnimals.map(({ animal, idx, x, y, flip }) => {
        const isHungry = !animal.fed && !animal.readyToCollect;
        return (
          <g key={animal.id} transform={`translate(${x}, ${y})`}>
            <ellipse cx="0" cy="2" rx="14.5" ry="5.5" fill="rgba(48,32,12,0.24)" />
            <g
              className={isHungry ? 'animate-animal-hungry' : 'animate-animal-idle'}
              style={{
                animationDelay: `${(idx * -0.9).toFixed(1)}s`,
                animationDuration: isHungry ? '3.4s' : `${3.4 + (idx % 3) * 0.65}s`,
              }}
            >
              <AnimalSprite
                animalId={animal.animalId}
                flip={flip}
                hungry={isHungry}
                ready={animal.readyToCollect}
              />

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
        );
      })}

      {/* Short front flank fence rails leaving wide south gate */}
      <PenRail x1={left.x} y1={left.y} x2={frontLeftMid.x - 10} y2={frontLeftMid.y - 5} />
      <PenPost x={frontLeftMid.x - 10} y={frontLeftMid.y - 5} />

      <PenRail x1={right.x} y1={right.y} x2={frontRightMid.x + 10} y2={frontRightMid.y - 5} />
      <PenPost x={frontRightMid.x + 10} y={frontRightMid.y - 5} />

      {/* Hover-only Compact Label (faint in editor) + Always-on Corner Ready Badge */}
      <MapProximityLabel
        text={`🐄 Chuồng Thú (${animals.length})`}
        x={bottom.x}
        y={bottom.y + 12}
        zoom={zoom}
        isHovered={isHovered && !hideLabel}
        editorActive={editorActive}
      />
      {readyCount > 0 && (
        <g transform={`translate(${right.x - 42}, ${top.y + 16})`} pointerEvents="none">
          <circle cx="0" cy="0" r="10" fill="#e11d48" stroke="#ffffff" strokeWidth="2" />
          <text x="0" y="3.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff">
            {readyCount}
          </text>
        </g>
      )}
    </g>
  );
};
