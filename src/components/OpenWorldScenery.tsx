import React, { useState } from 'react';
import { FORAGE_SPOTS, ForageSpotConfig, WORLD_H, WORLD_LANDMARKS, WORLD_W } from '../data/openWorldConfig';
import { MapItemOverride } from '../services/cloudSync';
import { MapProximityLabel } from './MapProximityLabel';

const MAP_SPRITES = import.meta.glob('../assets/map/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const MAP_SPRITE_FILES = {
  // Nông trại & Quảng trường
  barn: 'nha-kho.png',
  treeRound: 'cay-tron.png',
  pineTree: 'cay-thong.png',
  bench: 'ghe-go.png',
  wheelbarrow: 'xe-rom.png',
  lantern: 'den-long.png',
  seedShop: 'sap-hat-giong.png',
  fashionShop: 'sap-thoi-trang.png',
  fountain: 'dai-phun-nuoc.png',
  contestBoard: 'bang-cuoc-thi.png',
  petHouse: 'nha-thu-cung.png',
  signpost: 'bien-chi-duong.png',

  // Rừng Thông & Bến Biển
  englishSchool: 'lop-hoc-tieng-anh.png',
  mushroom: 'nam-rung.png',
  berry: 'bui-dau.png',
  herb: 'thao-moc.png',
  logBench: 'ghe-go-rung.png',
  scarecrow: 'bu-nhin.png',
  palmTree: 'cay-dua.png',
  beachUmbrella: 'du-bai-bien.png',
  boat: 'thuyen-buom.png',
  well: 'gieng-nuoc.png',
  pierPost: 'cot-cau-tau.png',

  // 4 công trình vẽ lại đồng bộ màu nước
  windmill: 'windmill.png',
  restaurant: 'restaurant.png',
  coop: 'coop.png',
  pond: 'pond.png',
} as const;

export type MapSpriteKey = keyof typeof MAP_SPRITE_FILES | 'roundTree' | 'warehouse' | 'hayCart';

export const LEGACY_SPRITE_KEY_MAP: Record<string, keyof typeof MAP_SPRITE_FILES> = {
  roundTree: 'treeRound',
  warehouse: 'barn',
  hayCart: 'wheelbarrow',
};

function resolveMapSprite(key: keyof typeof MAP_SPRITE_FILES): string | undefined {
  return MAP_SPRITES[`../assets/map/${MAP_SPRITE_FILES[key]}`];
}

export function getMapSprite(key: MapSpriteKey): string | undefined {
  const mappedKey = LEGACY_SPRITE_KEY_MAP[key] ?? (key as keyof typeof MAP_SPRITE_FILES);
  return resolveMapSprite(mappedKey);
}

export const MapSprite: React.FC<{
  spriteKey: MapSpriteKey;
  x?: number;
  y?: number;
  width: number;
  height?: number;
  opacity?: number;
  filter?: string;
}> = ({ spriteKey, x, y, width, height, opacity, filter }) => {
  const src = getMapSprite(spriteKey);
  if (!src) return null;
  const h = height ?? width * 0.844;
  const rx = x ?? -width / 2;
  const ry = y ?? -h * 0.86;
  return (
    <image
      href={src}
      x={rx}
      y={ry}
      width={width}
      height={h}
      opacity={opacity}
      style={filter ? { filter } : undefined}
      preserveAspectRatio="xMidYMid meet"
    />
  );
};

export interface MapSpriteCatalogEntry {
  key: keyof typeof MAP_SPRITE_FILES;
  label: string;
  icon: string;
  category: 'Cây cối' | 'Công trình' | 'Trang trí' | 'Bến biển' | 'Thu thập';
  defaultWidth: number;
  defaultZ: number;
}

export const MAP_SPRITE_CATALOG: MapSpriteCatalogEntry[] = [
  { key: 'pineTree', label: 'Cây thông', icon: '🌲', category: 'Cây cối', defaultWidth: 96, defaultZ: 30 },
  { key: 'treeRound', label: 'Cây tròn', icon: '🌳', category: 'Cây cối', defaultWidth: 108, defaultZ: 28 },
  { key: 'palmTree', label: 'Cây dừa', icon: '🌴', category: 'Cây cối', defaultWidth: 116, defaultZ: 32 },
  { key: 'lantern', label: 'Đèn lồng', icon: '🏮', category: 'Trang trí', defaultWidth: 76, defaultZ: 24 },
  { key: 'bench', label: 'Ghế gỗ vườn', icon: '🪑', category: 'Trang trí', defaultWidth: 74, defaultZ: 22 },
  { key: 'logBench', label: 'Ghế gỗ rừng', icon: '🪵', category: 'Trang trí', defaultWidth: 76, defaultZ: 22 },
  { key: 'wheelbarrow', label: 'Xe rơm', icon: '🧺', category: 'Trang trí', defaultWidth: 82, defaultZ: 22 },
  { key: 'well', label: 'Giếng nước', icon: '🪣', category: 'Trang trí', defaultWidth: 84, defaultZ: 24 },
  { key: 'scarecrow', label: 'Bù nhìn', icon: '🧑‍🌾', category: 'Trang trí', defaultWidth: 74, defaultZ: 24 },
  { key: 'signpost', label: 'Biển chỉ đường', icon: '🪧', category: 'Trang trí', defaultWidth: 72, defaultZ: 24 },
  { key: 'beachUmbrella', label: 'Dù bãi biển', icon: '⛱️', category: 'Bến biển', defaultWidth: 96, defaultZ: 26 },
  { key: 'boat', label: 'Thuyền buồm', icon: '⛵', category: 'Bến biển', defaultWidth: 112, defaultZ: 20 },
  { key: 'pierPost', label: 'Cọc cầu tàu', icon: '🪵', category: 'Bến biển', defaultWidth: 44, defaultZ: 18 },
  { key: 'mushroom', label: 'Nấm rừng', icon: '🍄', category: 'Thu thập', defaultWidth: 52, defaultZ: 16 },
  { key: 'berry', label: 'Bụi dâu', icon: '🍓', category: 'Thu thập', defaultWidth: 52, defaultZ: 16 },
  { key: 'herb', label: 'Thảo mộc', icon: '🌿', category: 'Thu thập', defaultWidth: 52, defaultZ: 16 },
  { key: 'barn', label: 'Nhà kho / Nhà chính', icon: '🏠', category: 'Công trình', defaultWidth: 180, defaultZ: 20 },
  { key: 'petHouse', label: 'Nhà thú cưng', icon: '🐶', category: 'Công trình', defaultWidth: 96, defaultZ: 22 },
  { key: 'fountain', label: 'Đài phun nước', icon: '⛲', category: 'Công trình', defaultWidth: 164, defaultZ: 18 },
  { key: 'seedShop', label: 'Shop Hạt Giống', icon: '🌱', category: 'Công trình', defaultWidth: 172, defaultZ: 20 },
  { key: 'fashionShop', label: 'Shop Thời Trang', icon: '👗', category: 'Công trình', defaultWidth: 168, defaultZ: 20 },
  { key: 'contestBoard', label: 'Bảng Cuộc Thi', icon: '🏆', category: 'Công trình', defaultWidth: 128, defaultZ: 20 },
  { key: 'englishSchool', label: 'Lớp Tiếng Anh', icon: '📚', category: 'Công trình', defaultWidth: 196, defaultZ: 20 },
];

export interface EditableDefaultItemMeta {
  id: string;
  label: string;
  icon: string;
  category: 'Công trình' | 'Quảng trường' | 'Bến biển' | 'Rừng & Cây' | 'Trang trí';
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  zIndex: number;
  group: 'scenery' | 'farm';
}

const DEFAULT_LAMPS: Array<{ id: string; label: string; x: number; y: number }> = [
  { id: 'lamp_0', label: 'Đèn Quảng trường 1', x: 702, y: 206 },
  { id: 'lamp_1', label: 'Đèn Quảng trường 2', x: 962, y: 288 },
  { id: 'lamp_2', label: 'Đèn Quảng trường 3', x: 1098, y: 332 },
  { id: 'lamp_3', label: 'Đèn Quảng trường 4', x: 1302, y: 332 },
  { id: 'lamp_4', label: 'Đèn Quảng trường 5', x: 1438, y: 288 },
  { id: 'lamp_5', label: 'Đèn Quảng trường 6', x: 1698, y: 206 },
];

const DEFAULT_UMBRELLAS: Array<{ id: string; label: string; x: number; y: number }> = [
  { id: 'umbrella_0', label: 'Dù biển 1', x: 765, y: 1322 },
  { id: 'umbrella_1', label: 'Dù biển 2', x: 1030, y: 1298 },
  { id: 'umbrella_2', label: 'Dù biển 3', x: 1370, y: 1298 },
  { id: 'umbrella_3', label: 'Dù biển 4', x: 1635, y: 1322 },
];

const DEFAULT_PALMS: Array<{ id: string; label: string; x: number; y: number; flip: boolean }> = [
  { id: 'palm_0', label: 'Cây dừa 1', x: 165, y: 1245, flip: false },
  { id: 'palm_1', label: 'Cây dừa 2', x: 535, y: 1290, flip: true },
  { id: 'palm_2', label: 'Cây dừa 3', x: 885, y: 1305, flip: false },
  { id: 'palm_3', label: 'Cây dừa 4', x: 1515, y: 1305, flip: true },
  { id: 'palm_4', label: 'Cây dừa 5', x: 1865, y: 1290, flip: false },
  { id: 'palm_5', label: 'Cây dừa 6', x: 2235, y: 1245, flip: true },
];

const DEFAULT_SIGNPOSTS: Array<{ id: string; label: string; text: string; x: number; y: number; dir: 'right' | 'left' | 'up' | 'down' }> = [
  { id: 'signpost_0', label: 'Biển ← Ao Cá', text: '← Ao Cá', x: 665, y: 525, dir: 'left' },
  { id: 'signpost_1', label: 'Biển Chuồng Thú →', text: 'Chuồng Thú →', x: 1608, y: 745, dir: 'right' },
  { id: 'signpost_2', label: 'Biển ↓ Bến Biển', text: '↓ Bến Biển', x: 1118, y: 1088, dir: 'down' },
];

const DEFAULT_PINES: Array<{ id: string; label: string; x: number; y: number; scale: number }> = [
  { id: 'pine_0', label: 'Cây thông NW 1', x: 145, y: 165, scale: 1.08 },
  { id: 'pine_1', label: 'Cây thông NW 2', x: 245, y: 130, scale: 0.96 },
  { id: 'pine_2', label: 'Cây thông NW 3', x: 335, y: 178, scale: 1.02 },
  { id: 'pine_3', label: 'Cây thông NW 4', x: 165, y: 445, scale: 1.04 },
  { id: 'pine_4', label: 'Cây thông NW 5', x: 260, y: 472, scale: 0.94 },
  { id: 'pine_5', label: 'Cây thông NE 1', x: 2065, y: 165, scale: 1.06 },
  { id: 'pine_6', label: 'Cây thông NE 2', x: 2165, y: 128, scale: 0.98 },
  { id: 'pine_7', label: 'Cây thông NE 3', x: 2255, y: 182, scale: 1.04 },
  { id: 'pine_8', label: 'Cây thông NE 4', x: 2180, y: 448, scale: 1.02 },
  { id: 'pine_9', label: 'Cây thông NE 5', x: 2268, y: 478, scale: 0.94 },
];

const DEFAULT_BEACH_DECOR: Array<{ id: string; label: string; icon: string; x: number; y: number; fontSize: number }> = [
  { id: 'shell_0', label: 'Vỏ sò 1', icon: '🐚', x: 670, y: 1365, fontSize: 18 },
  { id: 'starfish_0', label: 'Sao biển 1', icon: '⭐', x: 940, y: 1388, fontSize: 20 },
  { id: 'crab_0', label: 'Cua biển', icon: '🦀', x: 1440, y: 1368, fontSize: 16 },
  { id: 'shell_1', label: 'Vỏ sò 2', icon: '🐚', x: 1745, y: 1365, fontSize: 18 },
  { id: 'starfish_1', label: 'Sao biển 2', icon: '⭐', x: 1950, y: 1352, fontSize: 19 },
];

const FORAGE_DISPLAY_POS: Record<string, { x: number; y: number }> = {
  forest_mushroom_1: { x: 195, y: 212 },
  forest_berry_1: { x: 320, y: 520 },
  forest_herb_1: { x: 255, y: 865 },
  forest_mushroom_2: { x: 2120, y: 212 },
  forest_berry_2: { x: 2135, y: 515 },
};

export const SCENERY_DEFAULT_ITEMS: EditableDefaultItemMeta[] = [
  { id: 'fountain', label: 'Đài phun nước', icon: '⛲', category: 'Quảng trường', x: WORLD_LANDMARKS.fountain.x, y: WORLD_LANDMARKS.fountain.y, scaleX: 1, scaleY: 1, zIndex: 10, group: 'scenery' },
  { id: 'seedShop', label: 'Shop Hạt Giống', icon: '🌱', category: 'Công trình', x: WORLD_LANDMARKS.seedShop.x, y: WORLD_LANDMARKS.seedShop.y, scaleX: 1, scaleY: 1, zIndex: 12, group: 'scenery' },
  { id: 'fashionShop', label: 'Shop Thời Trang', icon: '👗', category: 'Công trình', x: WORLD_LANDMARKS.fashionShop.x, y: WORLD_LANDMARKS.fashionShop.y, scaleX: 1, scaleY: 1, zIndex: 12, group: 'scenery' },
  { id: 'petShop', label: 'Pet Shop', icon: '🎀', category: 'Công trình', x: WORLD_LANDMARKS.petShop.x, y: WORLD_LANDMARKS.petShop.y, scaleX: 1, scaleY: 1, zIndex: 13, group: 'scenery' },
  { id: 'contestBoard', label: 'Bảng Cuộc Thi', icon: '🏆', category: 'Quảng trường', x: WORLD_LANDMARKS.contestBoard.x, y: WORLD_LANDMARKS.contestBoard.y, scaleX: 1, scaleY: 1, zIndex: 14, group: 'scenery' },
  { id: 'englishSchool', label: 'Lớp Học Tiếng Anh', icon: '📚', category: 'Công trình', x: WORLD_LANDMARKS.englishSchool.x, y: WORLD_LANDMARKS.englishSchool.y, scaleX: 1, scaleY: 1, zIndex: 12, group: 'scenery' },
  { id: 'beachPier', label: 'Cầu tàu Bến Biển', icon: '🎣', category: 'Bến biển', x: WORLD_LANDMARKS.beachPier.x, y: WORLD_LANDMARKS.beachPier.y, scaleX: 1, scaleY: 1, zIndex: 8, group: 'scenery' },
  { id: 'plazaLabel', label: 'Nhãn Quảng Trường', icon: '🏷️', category: 'Quảng trường', x: 1200, y: 92, scaleX: 1, scaleY: 1, zIndex: 18, group: 'scenery' },
  { id: 'logBench_0', label: 'Ghế gỗ rừng', icon: '🪵', category: 'Trang trí', x: 345, y: 468, scaleX: 1, scaleY: 1, zIndex: 14, group: 'scenery' },
  { id: 'boat_0', label: 'Thuyền buồm', icon: '⛵', category: 'Bến biển', x: 1675, y: 1478, scaleX: 1, scaleY: 1, zIndex: 10, group: 'scenery' },
  ...DEFAULT_LAMPS.map(l => ({ id: l.id, label: l.label, icon: '🏮', category: 'Quảng trường' as const, x: l.x, y: l.y, scaleX: 1, scaleY: 1, zIndex: 15, group: 'scenery' as const })),
  ...DEFAULT_UMBRELLAS.map(u => ({ id: u.id, label: u.label, icon: '⛱️', category: 'Bến biển' as const, x: u.x, y: u.y, scaleX: 1, scaleY: 1, zIndex: 15, group: 'scenery' as const })),
  ...DEFAULT_PALMS.map(p => ({ id: p.id, label: p.label, icon: '🌴', category: 'Bến biển' as const, x: p.x, y: p.y, scaleX: 1, scaleY: 1, zIndex: 16, group: 'scenery' as const })),
  ...DEFAULT_SIGNPOSTS.map(s => ({ id: s.id, label: s.label, icon: '🪧', category: 'Trang trí' as const, x: s.x, y: s.y, scaleX: 1, scaleY: 1, zIndex: 17, group: 'scenery' as const })),
  ...DEFAULT_PINES.map(t => ({ id: t.id, label: t.label, icon: '🌲', category: 'Rừng & Cây' as const, x: t.x, y: t.y, scaleX: t.scale, scaleY: t.scale, zIndex: 18, group: 'scenery' as const })),
  ...DEFAULT_BEACH_DECOR.map(d => ({ id: d.id, label: d.label, icon: d.icon, category: 'Bến biển' as const, x: d.x, y: d.y, scaleX: 1, scaleY: 1, zIndex: 13, group: 'scenery' as const })),
  ...FORAGE_SPOTS.map(spot => {
    const pos = FORAGE_DISPLAY_POS[spot.id] ?? { x: spot.x, y: spot.y };
    return {
      id: `forage_${spot.id}`,
      label: spot.name,
      icon: spot.icon,
      category: 'Rừng & Cây' as const,
      x: pos.x,
      y: pos.y,
      scaleX: 1,
      scaleY: 1,
      zIndex: 14,
      group: 'scenery' as const,
    };
  }),
];

interface OpenWorldSceneryProps {
  isNight: boolean;
  isSunset: boolean;
  isWinter: boolean;
  isSpring: boolean;
  isVisiting: boolean;
  claimedForageIds: string[];
  overrides?: Record<string, MapItemOverride>;
  hiddenIds?: string[];
  editorActive?: boolean;
  selectedItemId?: string | null;
  zoom?: number;
  proximityLandmarkId?: string | null;
  onEditorItemPointerDown?: (id: string, defaultX: number, defaultY: number, e: React.PointerEvent<SVGGElement>) => void;
  onClickSeedShop: () => void;
  onClickFashionShop: () => void;
  onClickPetShop?: () => void;
  onClickContestBoard: () => void;
  onClickBeachPier: () => void;
  onClickEnglishSchool: () => void;
  onClickForage: (spot: ForageSpotConfig) => void;
}

const PineTree: React.FC<{ x: number; y: number; scale?: number; isWinter?: boolean; isNight?: boolean }> = ({
  x,
  y,
  scale = 1,
  isWinter = false,
  isNight = false,
}) => {
  const sprite = resolveMapSprite('pineTree');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <ellipse cx="0" cy="4" rx="28" ry="10" fill="rgba(0,0,0,0.22)" />
        <image
          href={sprite}
          x={-48}
          y={-96}
          width={96}
          height={112}
          preserveAspectRatio="xMidYMid meet"
          style={{
            filter: isNight ? 'brightness(0.62) saturate(0.85)' : isWinter ? 'brightness(1.08)' : undefined,
          }}
        />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="3" cy="6" rx="28" ry="11" fill="rgba(0,0,0,0.22)" />
      <rect x="-7" y="-12" width="14" height="18" rx="3" fill="#6b3f1e" stroke="#3b200c" strokeWidth="2.4" />
      <polygon
        points="-34,-6 0,-48 34,-6"
        fill={isNight ? '#114232' : isWinter ? '#1e6b58' : '#1b7a43'}
        stroke="#0f3d21"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <polygon
        points="-28,-28 0,-70 28,-28"
        fill={isNight ? '#15543e' : isWinter ? '#258068' : '#249451'}
        stroke="#0f3d21"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <polygon
        points="-21,-50 0,-90 21,-50"
        fill={isNight ? '#1b694d' : isWinter ? '#34997d' : '#31ad60'}
        stroke="#0f3d21"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {isWinter ? (
        <g fill="#f8fafc" opacity="0.92">
          <polygon points="-11,-66 0,-90 11,-66 4,-71 -4,-71" />
          <path d="M-24,-30 L-10,-36 M10,-36 L24,-30 M-30,-8 L-14,-15 M14,-15 L30,-8" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : (
        <path d="M-9,-66 L-3,-80 L2,-66" fill="#6be08c" opacity="0.35" />
      )}
    </g>
  );
};

const PalmTree: React.FC<{ x: number; y: number; flip?: boolean }> = ({ x, y, flip = false }) => {
  const sprite = resolveMapSprite('palmTree');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`}>
        <ellipse cx="0" cy="4" rx="26" ry="9.5" fill="rgba(120,83,24,0.22)" />
        <image href={sprite} x={-58} y={-105} width={116} height={122} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`}>
      <ellipse cx="14" cy="6" rx="28" ry="10" fill="rgba(120,83,24,0.22)" />
      <path d="M-6 4 Q12 -40 20 -88" stroke="#4d2c11" strokeWidth="15" strokeLinecap="round" fill="none" />
      <path d="M-6 4 Q12 -40 20 -88" stroke="#b07d44" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M2 -18 L10 -14 M8 -38 L16 -34 M13 -58 L21 -54 M16 -74 L24 -70" stroke="#784a1e" strokeWidth="2.2" strokeLinecap="round" />
      <g transform="translate(20, -88)">
        <path d="M0 0 Q-30 -24 -52 6 Q-26 -4 0 0 Z" fill="#22a54b" stroke="#14532d" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M0 0 Q34 -28 56 4 Q28 -6 0 0 Z" fill="#2ec45c" stroke="#14532d" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M0 0 Q-18 -40 -42 -26 Q-18 -20 0 0 Z" fill="#34d367" stroke="#14532d" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M0 0 Q18 -42 42 -28 Q20 -18 0 0 Z" fill="#22a54b" stroke="#14532d" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M0 0 Q-6 26 -30 34 Q-8 16 0 0 Z" fill="#16a34a" stroke="#14532d" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="-5" cy="6" r="5.5" fill="#7c4a1d" stroke="#3b200c" strokeWidth="1.6" />
        <circle cx="5" cy="7" r="5.5" fill="#6b3e19" stroke="#3b200c" strokeWidth="1.6" />
      </g>
    </g>
  );
};

const PlazaLamp: React.FC<{ x: number; y: number; lit: boolean }> = ({ x, y, lit }) => {
  const sprite = resolveMapSprite('lantern');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y})`}>
        {lit && <ellipse cx="0" cy="4" rx="54" ry="26" fill="url(#lanternGroundGlow)" opacity="0.82" pointerEvents="none" />}
        <ellipse cx="0" cy="3" rx="13" ry="4.8" fill="rgba(0,0,0,0.22)" />
        <image href={sprite} x={-38} y={-81} width={76} height={94} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`}>
      {lit && <ellipse cx="0" cy="4" rx="54" ry="26" fill="url(#lanternGroundGlow)" opacity="0.82" pointerEvents="none" />}
      <ellipse cx="0" cy="4" rx="8" ry="3.5" fill="rgba(0,0,0,0.22)" />
      <rect x="-3" y="-52" width="6" height="54" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="-7" y="-8" width="14" height="10" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="1.5" />
      {lit && <circle cx="0" cy="-58" r="28" fill="url(#lanternBulbGlow)" opacity="0.85" pointerEvents="none" />}
      <circle cx="0" cy="-58" r="9" fill={lit ? '#fef08a' : '#fef3c7'} stroke="#334155" strokeWidth="2" />
      <path d="M-9 -64 L0 -71 L9 -64" fill="#1e293b" />
    </g>
  );
};

const Signpost: React.FC<{ x: number; y: number; label: string; dir: 'right' | 'left' | 'up' | 'down' }> = ({
  x,
  y,
  label,
  dir,
}) => {
  const sprite = resolveMapSprite('signpost');
  if (sprite) {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <ellipse cx="0" cy="3" rx="14" ry="5" fill="rgba(0,0,0,0.22)" />
        <image href={sprite} x={-36} y={-60} width={72} height={70} preserveAspectRatio="xMidYMid meet" />
        <rect x="-46" y="-80" width="92" height="18" rx="9" fill="#fffbeb" stroke="#92400e" strokeWidth="1.8" opacity="0.96" />
        <text x="0" y="-67.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#451a03">
          {label}
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="4" rx="14" ry="5" fill="rgba(0,0,0,0.22)" />
      <rect x="-3.5" y="-42" width="7" height="46" rx="2" fill="#8b5428" stroke="#451a03" strokeWidth="2" />
      {dir === 'right' && (
        <polygon points="-24,-38 22,-38 34,-29 22,-20 -24,-20" fill="#f6d598" stroke="#5c3515" strokeWidth="2.2" strokeLinejoin="round" />
      )}
      {dir === 'left' && (
        <polygon points="24,-38 -22,-38 -34,-29 -22,-20 24,-20" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2.2" strokeLinejoin="round" />
      )}
      {dir === 'up' && (
        <polygon points="-26,-38 26,-38 26,-20 -26,-20" fill="#d9f99d" stroke="#365314" strokeWidth="2.2" strokeLinejoin="round" />
      )}
      {dir === 'down' && (
        <polygon points="-26,-38 26,-38 26,-20 -26,-20" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2.2" strokeLinejoin="round" />
      )}
      <text x="0" y="-25.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#451a03">
        {label}
      </text>
    </g>
  );
};

export const OpenWorldScenery: React.FC<OpenWorldSceneryProps> = ({
  isNight,
  isSunset,
  isWinter,
  isSpring,
  isVisiting,
  claimedForageIds,
  overrides = {},
  hiddenIds = [],
  editorActive = false,
  selectedItemId = null,
  zoom = 1,
  proximityLandmarkId = null,
  onEditorItemPointerDown,
  onClickSeedShop,
  onClickFashionShop,
  onClickPetShop,
  onClickContestBoard,
  onClickBeachPier,
  onClickEnglishSchool,
  onClickForage,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const lit = isNight || isSunset;
  const worldMapBg = MAP_SPRITES['../assets/map/world-map.png'];
  const hiddenSet = new Set(hiddenIds);

  const logBenchSprite = resolveMapSprite('logBench');
  const englishSchoolSprite = resolveMapSprite('englishSchool');
  const fountainSprite = resolveMapSprite('fountain');
  const seedShopSprite = resolveMapSprite('seedShop');
  const fashionShopSprite = resolveMapSprite('fashionShop');
  const contestBoardSprite = resolveMapSprite('contestBoard');
  const beachUmbrellaSprite = resolveMapSprite('beachUmbrella');
  const boatSprite = resolveMapSprite('boat');

  const resolveItemTransform = (id: string, defX: number, defY: number, defScaleX = 1, defScaleY = 1, defZ = 10) => {
    const ov = overrides[id];
    const x = ov?.x ?? defX;
    const y = ov?.y ?? defY;
    const sx = ov?.scaleX ?? defScaleX;
    const sy = ov?.scaleY ?? defScaleY;
    const z = ov?.zIndex ?? defZ;
    return { x, y, sx, sy, z };
  };

  type SceneryEntry = { id: string; z: number; node: React.ReactNode };
  const items: SceneryEntry[] = [];

  const pushEditable = (
    id: string,
    label: string,
    defX: number,
    defY: number,
    defScaleX: number,
    defScaleY: number,
    defZ: number,
    renderInner: () => React.ReactNode,
    opts?: {
      onClick?: (e: React.MouseEvent<SVGGElement>) => void;
      role?: string;
      ariaLabel?: string;
      className?: string;
      bobbing?: boolean;
      highlightR?: number;
      highlightY?: number;
    }
  ) => {
    if (hiddenSet.has(id)) return;
    const { x, y, sx, sy, z } = resolveItemTransform(id, defX, defY, defScaleX, defScaleY, defZ);
    const isSelected = editorActive && selectedItemId === id;
    const hR = opts?.highlightR ?? 34;
    const hY = opts?.highlightY ?? -22;

    items.push({
      id,
      z,
      node: (
        <g
          key={id}
          data-map-item-id={id}
          transform={`translate(${x}, ${y}) scale(${sx}, ${sy})`}
          className={
            editorActive
              ? 'cursor-move'
              : opts?.className
          }
          role={opts?.role}
          aria-label={opts?.ariaLabel ?? label}
          onPointerDown={
            editorActive && onEditorItemPointerDown
              ? (e) => {
                  e.stopPropagation();
                  onEditorItemPointerDown(id, defX, defY, e);
                }
              : undefined
          }
          onMouseEnter={!editorActive && opts?.onClick ? () => setHoveredId(id) : undefined}
          onMouseLeave={!editorActive && opts?.onClick ? () => setHoveredId(prev => (prev === id ? null : prev)) : undefined}
          onClick={
            editorActive
              ? (e) => {
                  e.stopPropagation();
                }
              : opts?.onClick
          }
        >
          {opts?.bobbing ? <g className="animate-water-bob">{renderInner()}</g> : renderInner()}
          {editorActive && (
            <g>
              <circle
                cx="0"
                cy={hY}
                r={hR}
                pointerEvents="all"
                fill={isSelected ? 'rgba(251,191,36,0.18)' : 'rgba(255,255,255,0.001)'}
                stroke={isSelected ? '#f59e0b' : 'rgba(245,158,11,0.5)'}
                strokeWidth={isSelected ? 3.5 : 1.5}
                strokeDasharray={isSelected ? '7 4' : '4 4'}
              />
              {isSelected && (
                <g transform={`translate(0, ${hY - hR - 10})`} pointerEvents="none">
                  <rect x="-62" y="-11" width="124" height="20" rx="8" fill="#78350f" stroke="#fde68a" strokeWidth="1.6" />
                  <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fef3c7">
                    {label} ({Math.round(x)},{Math.round(y)})
                  </text>
                </g>
              )}
            </g>
          )}
        </g>
      ),
    });
  };

  // Central Fountain
  pushEditable(
    'fountain',
    'Đài phun nước',
    WORLD_LANDMARKS.fountain.x,
    WORLD_LANDMARKS.fountain.y,
    1,
    1,
    10,
    () => (
      <g pointerEvents={editorActive ? 'auto' : 'none'}>
        <ellipse cx="0" cy="10" rx="54" ry="20" fill="rgba(0,0,0,0.16)" />
        {fountainSprite ? (
          <image
            href={fountainSprite}
            x={-82}
            y={-88}
            width={164}
            height={116}
            preserveAspectRatio="xMidYMid meet"
            style={{ filter: isNight ? 'brightness(0.72)' : undefined }}
          />
        ) : (
          <>
            <ellipse cx="0" cy="6" rx="58" ry="26" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
            <ellipse cx="0" cy="2" rx="46" ry="19" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.4" />
            <rect x="-10" y="-26" width="20" height="28" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="2.2" />
            <ellipse cx="0" cy="-24" rx="22" ry="9" fill="#e2e8f0" stroke="#475569" strokeWidth="2.4" />
          </>
        )}
      </g>
    ),
    { highlightR: 62, highlightY: -26 }
  );

  // Plaza Lamps
  DEFAULT_LAMPS.forEach(l => {
    pushEditable(
      l.id,
      l.label,
      l.x,
      l.y,
      1,
      1,
      15,
      () => (
        <g pointerEvents={editorActive ? 'auto' : 'none'}>
          <PlazaLamp x={0} y={0} lit={lit} />
        </g>
      ),
      { highlightR: 28, highlightY: -36 }
    );
  });

  // Shop 1: Cửa Hàng Hạt Giống
  pushEditable(
    'seedShop',
    'Shop Hạt Giống',
    WORLD_LANDMARKS.seedShop.x,
    WORLD_LANDMARKS.seedShop.y,
    1,
    1,
    12,
    () => (
      <>
        <ellipse cx="0" cy="18" rx="60" ry="15" fill="rgba(0,0,0,0.15)" />
        {seedShopSprite ? (
          <image
            href={seedShopSprite}
            x={-86}
            y={-88}
            width={172}
            height={124}
            preserveAspectRatio="xMidYMid meet"
            style={{ filter: isNight ? 'brightness(0.75)' : undefined }}
          />
        ) : (
          <rect x="-62" y="-12" width="124" height="40" rx="5" fill="#b4753d" stroke="#451a03" strokeWidth="3" />
        )}
        <MapProximityLabel
          text="🌱 Shop Hạt Giống"
          y={-86}
          zoom={zoom}
          isHovered={hoveredId === 'seedShop'}
          isInProximity={proximityLandmarkId === 'seedShop'}
          editorActive={editorActive}
        />
      </>
    ),
    {
      onClick: (e) => {
        e.stopPropagation();
        onClickSeedShop();
      },
      className: 'cursor-pointer hover:brightness-105 transition',
      role: 'button',
      ariaLabel: 'Cửa Hàng Hạt Giống',
      highlightR: 72,
      highlightY: -28,
    }
  );

  // Shop 2: Tiệm Thời Trang
  pushEditable(
    'fashionShop',
    'Shop Thời Trang',
    WORLD_LANDMARKS.fashionShop.x,
    WORLD_LANDMARKS.fashionShop.y,
    1,
    1,
    12,
    () => (
      <>
        <ellipse cx="0" cy="18" rx="58" ry="14" fill="rgba(0,0,0,0.15)" />
        {fashionShopSprite ? (
          <image
            href={fashionShopSprite}
            x={-84}
            y={-86}
            width={168}
            height={122}
            preserveAspectRatio="xMidYMid meet"
            style={{ filter: isNight ? 'brightness(0.75)' : undefined }}
          />
        ) : (
          <rect x="-60" y="-14" width="120" height="42" rx="5" fill="#fdf2f8" stroke="#831843" strokeWidth="3" />
        )}
        <MapProximityLabel
          text="👗 Shop Thời Trang"
          y={-86}
          zoom={zoom}
          isHovered={hoveredId === 'fashionShop'}
          isInProximity={proximityLandmarkId === 'fashionShop'}
          editorActive={editorActive}
        />
      </>
    ),
    {
      onClick: (e) => {
        e.stopPropagation();
        onClickFashionShop();
      },
      className: 'cursor-pointer hover:brightness-105 transition',
      role: 'button',
      ariaLabel: 'Tiệm Thời Trang',
      highlightR: 70,
      highlightY: -28,
    }
  );

  // Shop 3: Pet Shop (chỉ dành cho thời trang & kiểu tóc thú cưng)
  if (!isVisiting || editorActive) {
    pushEditable(
      'petShop',
      'Pet Shop',
      WORLD_LANDMARKS.petShop.x,
      WORLD_LANDMARKS.petShop.y,
      1,
      1,
      13,
      () => (
        <>
          <ellipse cx="0" cy="14" rx="46" ry="13" fill="rgba(0,0,0,0.16)" />
          {/* Cozy pastel Pet Shop boutique stall */}
          <g style={{ filter: isNight ? 'brightness(0.76)' : undefined }}>
            {/* Base deck */}
            <rect x="-42" y="2" width="84" height="12" rx="4" fill="#d9a679" stroke="#6b3e26" strokeWidth="2.2" />
            {/* Walls */}
            <rect x="-36" y="-34" width="72" height="38" rx="4" fill="#fff1f4" stroke="#9d174d" strokeWidth="2.4" />
            {/* Showcase window */}
            <rect x="-26" y="-22" width="28" height="20" rx="4" fill="#e0f2fe" stroke="#9d174d" strokeWidth="1.8" />
            <text x="-12" y="-7.5" textAnchor="middle" fontSize="13">🎀</text>
            {/* Door */}
            <rect x="8" y="-22" width="18" height="26" rx="4" fill="#f9a8d4" stroke="#831843" strokeWidth="1.8" />
            <circle cx="21" cy="-9" r="2" fill="#fef08a" />
            {/* Striped awning */}
            <path d="M-44 -34 L44 -34 L38 -52 L-38 -52 Z" fill="#fb7185" stroke="#881337" strokeWidth="2.4" strokeLinejoin="round" />
            {[-28, -8, 12, 32].map((ax, i) => (
              <path
                key={i}
                d={`M${ax} -52 L${ax - 3} -34 L${ax + 7} -34 L${ax + 6} -52 Z`}
                fill="#fff1f2"
                opacity="0.92"
              />
            ))}
            {/* Sign badge */}
            <rect x="-26" y="-68" width="52" height="16" rx="8" fill="#fffbeb" stroke="#be185d" strokeWidth="1.8" />
            <text x="0" y="-56.5" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#9d174d">
              🐾 PET
            </text>
          </g>
          <MapProximityLabel
            text="🎀 Pet Shop"
            y={-76}
            zoom={zoom}
            isHovered={hoveredId === 'petShop'}
            isInProximity={proximityLandmarkId === 'petShop'}
            editorActive={editorActive}
          />
        </>
      ),
      {
        onClick: (e) => {
          e.stopPropagation();
          onClickPetShop?.();
        },
        className: 'cursor-pointer hover:brightness-105 transition',
        role: 'button',
        ariaLabel: 'Pet Shop - Thời trang thú cưng',
        highlightR: 54,
        highlightY: -22,
      }
    );
  }

  // Bảng Cuộc Thi
  pushEditable(
    'contestBoard',
    'Bảng Cuộc Thi',
    WORLD_LANDMARKS.contestBoard.x,
    WORLD_LANDMARKS.contestBoard.y,
    1,
    1,
    14,
    () => (
      <>
        <ellipse cx="0" cy="12" rx="34" ry="9" fill="rgba(0,0,0,0.16)" />
        {contestBoardSprite ? (
          <image
            href={contestBoardSprite}
            x={-64}
            y={-78}
            width={128}
            height={106}
            preserveAspectRatio="xMidYMid meet"
            style={{ filter: isNight ? 'brightness(0.75)' : undefined }}
          />
        ) : (
          <rect x="-38" y="-44" width="76" height="48" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="3.2" />
        )}
        <MapProximityLabel
          text="🏆 Cuộc Thi"
          y={-68}
          zoom={zoom}
          isHovered={hoveredId === 'contestBoard'}
          isInProximity={proximityLandmarkId === 'contestBoard'}
          editorActive={editorActive}
        />
      </>
    ),
    {
      onClick: (e) => {
        e.stopPropagation();
        onClickContestBoard();
      },
      className: 'cursor-pointer hover:brightness-105 transition',
      role: 'button',
      ariaLabel: 'Bảng Cuộc Thi & Xếp Hạng',
      highlightR: 48,
      highlightY: -26,
    }
  );

  // Lớp Học Tiếng Anh
  pushEditable(
    'englishSchool',
    'Lớp Học Tiếng Anh',
    WORLD_LANDMARKS.englishSchool.x,
    WORLD_LANDMARKS.englishSchool.y,
    1,
    1,
    12,
    () => (
      <>
        <ellipse cx="0" cy="22" rx="84" ry="21" fill="rgba(0,0,0,0.16)" />
        {englishSchoolSprite ? (
          <image
            href={englishSchoolSprite}
            x={-98}
            y={-102}
            width={196}
            height={146}
            preserveAspectRatio="xMidYMid meet"
            style={{ filter: isNight ? 'brightness(0.75)' : undefined }}
          />
        ) : (
          <rect x="-78" y="-34" width="156" height="68" rx="6" fill="#fef3c7" stroke="#5c3515" strokeWidth="3.2" />
        )}
        <MapProximityLabel
          text="📚 Lớp Học Tiếng Anh"
          y={-104}
          zoom={zoom}
          isHovered={hoveredId === 'englishSchool'}
          isInProximity={proximityLandmarkId === 'englishSchool'}
          editorActive={editorActive}
        />
      </>
    ),
    {
      onClick: (e) => {
        e.stopPropagation();
        onClickEnglishSchool();
      },
      className: 'cursor-pointer hover:brightness-105 transition',
      role: 'button',
      ariaLabel: 'Lớp Học Tiếng Anh',
      highlightR: 84,
      highlightY: -34,
    }
  );

  // Log Bench
  pushEditable(
    'logBench_0',
    'Ghế gỗ rừng',
    345,
    468,
    1,
    1,
    14,
    () => (
      <g pointerEvents={editorActive ? 'auto' : 'none'}>
        <ellipse cx="0" cy="4" rx="28" ry="8" fill="rgba(0,0,0,0.22)" />
        {logBenchSprite ? (
          <image href={logBenchSprite} x={-38} y={-39} width={76} height={46} preserveAspectRatio="xMidYMid meet" />
        ) : (
          <rect x="-26" y="-12" width="52" height="14" rx="7" fill="#8b5a2b" stroke="#451a03" strokeWidth="2.2" />
        )}
      </g>
    ),
    { highlightR: 32, highlightY: -12 }
  );

  // Forage spots
  if (!isVisiting || editorActive) {
    FORAGE_SPOTS.forEach(spot => {
      const pos = FORAGE_DISPLAY_POS[spot.id] ?? { x: spot.x, y: spot.y };
      const claimed = claimedForageIds.includes(spot.id);
      const forageSprite = resolveMapSprite(spot.kind);
      pushEditable(
        `forage_${spot.id}`,
        spot.name,
        pos.x,
        pos.y,
        1,
        1,
        14,
        () => (
          <>
            <ellipse cx="0" cy="4" rx="20" ry="7.5" fill="rgba(0,0,0,0.22)" />
            {!claimed || editorActive ? (
              forageSprite ? (
                <>
                  <image href={forageSprite} x={-26} y={-44} width={52} height={52} preserveAspectRatio="xMidYMid meet" />
                  <circle cx="14" cy="-22" r="3.5" fill="#fef08a" className="animate-pulse" />
                </>
              ) : (
                <circle cx="0" cy="-6" r="10" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" />
              )
            ) : (
              <>
                <ellipse cx="0" cy="3" rx="19" ry="7.5" fill="#3b733b" stroke="#14532d" strokeWidth="1.8" />
                <text x="0" y="6" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#d9f99d">
                  Mai nhé
                </text>
              </>
            )}
          </>
        ),
        {
          onClick: (e) => {
            e.stopPropagation();
            onClickForage(spot);
          },
          className: claimed ? 'opacity-45 cursor-default' : 'cursor-pointer hover:scale-110 transition-transform',
          role: 'button',
          ariaLabel: spot.name,
          highlightR: 26,
          highlightY: -18,
        }
      );
    });
  }

  // Plaza label pill (proximity/hover in play mode, faint in Admin Map Calibrator)
  pushEditable(
    'plazaLabel',
    'Nhãn Quảng Trường',
    1200,
    92,
    1,
    1,
    28,
    () => (
      <g pointerEvents={editorActive ? 'auto' : 'none'}>
        <MapProximityLabel
          text="🏘️ Quảng Trường Làng"
          y={0}
          zoom={zoom}
          isHovered={hoveredId === 'plazaLabel'}
          isInProximity={proximityLandmarkId === 'plazaLabel' || proximityLandmarkId === 'fountain'}
          editorActive={editorActive}
        />
      </g>
    ),
    { highlightR: 40, highlightY: 0 }
  );

  // Beach Umbrellas
  DEFAULT_UMBRELLAS.forEach(umb => {
    pushEditable(
      umb.id,
      umb.label,
      umb.x,
      umb.y,
      1,
      1,
      15,
      () => (
        <g pointerEvents={editorActive ? 'auto' : 'none'}>
          <ellipse cx="0" cy="4" rx="28" ry="9.5" fill="rgba(120,83,24,0.22)" />
          {beachUmbrellaSprite && (
            <image href={beachUmbrellaSprite} x={-48} y={-72} width={96} height={84} preserveAspectRatio="xMidYMid meet" />
          )}
        </g>
      ),
      { highlightR: 40, highlightY: -28 }
    );
  });

  // Wooden Boat
  pushEditable(
    'boat_0',
    'Thuyền buồm',
    1675,
    1478,
    1,
    1,
    10,
    () => (
      <g pointerEvents={editorActive ? 'auto' : 'none'}>
        <ellipse cx="0" cy="6" rx="44" ry="11" fill="rgba(12,74,110,0.3)" />
        {boatSprite && (
          <image href={boatSprite} x={-56} y={-72} width={112} height={84} preserveAspectRatio="xMidYMid meet" />
        )}
      </g>
    ),
    { bobbing: true, highlightR: 48, highlightY: -28 }
  );

  // Palm Trees
  DEFAULT_PALMS.forEach(p => {
    pushEditable(
      p.id,
      p.label,
      p.x,
      p.y,
      1,
      1,
      16,
      () => (
        <g pointerEvents={editorActive ? 'auto' : 'none'}>
          <PalmTree x={0} y={0} flip={p.flip} />
        </g>
      ),
      { highlightR: 44, highlightY: -46 }
    );
  });

  // Interactive Wooden Pier
  pushEditable(
    'beachPier',
    'Cầu tàu Bến Biển',
    WORLD_LANDMARKS.beachPier.x,
    WORLD_LANDMARKS.beachPier.y,
    1,
    1,
    8,
    () => (
      <>
        <rect x="-50" y="-92" width="108" height="205" rx="8" fill="rgba(0,0,0,0.2)" />
        {[-40, 40].map(px =>
          [-68, -10, 48, 98].map(py => (
            <rect key={`${px}_${py}`} x={px - 7} y={py} width="14" height="22" rx="3" fill="#5c3515" stroke="#2e1808" strokeWidth="2" />
          ))
        )}
        <rect x="-48" y="-98" width="96" height="196" rx="6" fill="#c48a47" stroke="#451a03" strokeWidth="3" />
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="-46"
            y1={-84 + i * 16}
            x2="46"
            y2={-84 + i * 16}
            stroke="#784a1e"
            strokeWidth="2"
          />
        ))}
        <circle cx="-42" cy="90" r="6.5" fill="#78350f" stroke="#451a03" strokeWidth="2" />
        <circle cx="42" cy="90" r="6.5" fill="#78350f" stroke="#451a03" strokeWidth="2" />
        <g transform="translate(0, 126)" className="animate-water-bob">
          <circle cx="0" cy="0" r="14" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2" />
          <circle cx="0" cy="-2" r="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.6" />
          <path d="M-6 -2 A6 6 0 0 0 6 -2 Z" fill="#fef2f2" />
        </g>
        <MapProximityLabel
          text="🎣 Bến Câu Cá"
          y={-116}
          zoom={zoom}
          isHovered={hoveredId === 'beachPier'}
          isInProximity={proximityLandmarkId === 'beachPier'}
          editorActive={editorActive}
        />
      </>
    ),
    {
      onClick: (e) => {
        e.stopPropagation();
        onClickBeachPier();
      },
      className: 'cursor-pointer hover:brightness-105 transition',
      role: 'button',
      ariaLabel: 'Cầu tàu Câu cá & Hải sản',
      highlightR: 78,
      highlightY: 0,
    }
  );

  // Signposts
  DEFAULT_SIGNPOSTS.forEach(s => {
    pushEditable(
      s.id,
      s.label,
      s.x,
      s.y,
      1,
      1,
      17,
      () => (
        <g pointerEvents={editorActive ? 'auto' : 'none'}>
          <Signpost x={0} y={0} label={s.text} dir={s.dir} />
        </g>
      ),
      { highlightR: 32, highlightY: -34 }
    );
  });

  // Outer wing pine groves
  DEFAULT_PINES.forEach(t => {
    pushEditable(
      t.id,
      t.label,
      t.x,
      t.y,
      t.scale,
      t.scale,
      18,
      () => (
        <g pointerEvents={editorActive ? 'auto' : 'none'}>
          <PineTree x={0} y={0} scale={1} isWinter={isWinter} isNight={isNight} />
        </g>
      ),
      { highlightR: 40, highlightY: -44 }
    );
  });

  // Shoreline Seashells, Starfish & Crabs (individual editable props)
  DEFAULT_BEACH_DECOR.forEach(d => {
    pushEditable(
      d.id,
      d.label,
      d.x,
      d.y,
      1,
      1,
      13,
      () => (
        <g pointerEvents={editorActive ? 'auto' : 'none'}>
          <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fontSize={d.fontSize}>
            {d.icon}
          </text>
        </g>
      ),
      { highlightR: 20, highlightY: 0 }
    );
  });

  // Sort all scenery items ascending by zIndex so admin z-order works cleanly
  items.sort((a, b) => a.z - b.z);

  return (
    <g>
      {/* NỀN BẢN ĐỒ TỰ VẼ 2400×1600 (từ src/assets/map/world-map.png) */}
      {worldMapBg ? (
        <image
          href={worldMapBg}
          x={0}
          y={0}
          width={WORLD_W}
          height={WORLD_H}
          preserveAspectRatio="xMidYMid slice"
          style={{
            filter: isNight ? 'brightness(0.68) saturate(0.88)' : isSunset ? 'sepia(0.12) brightness(0.95)' : undefined,
          }}
        />
      ) : (
        /* Fallback nếu chưa upload world-map.png */
        <rect x={0} y={0} width={WORLD_W} height={WORLD_H} fill={isNight ? '#1b4029' : isWinter ? '#78b885' : '#58bd42'} />
      )}

      {/* World Background Image */}

      {/* Spring petals near outer pine wings */}
      {isSpring && (
        <g pointerEvents="none">
          {[
            [215, 195],
            [305, 495],
            [2125, 195],
            [2220, 490],
          ].map(([fx, fy], i) => (
            <circle key={i} cx={fx} cy={fy} r="5" fill="#fda4af" opacity="0.85" />
          ))}
        </g>
      )}

      {/* All editable OpenWorldScenery objects sorted by zIndex */}
      {items.map(entry => entry.node)}
    </g>
  );
};
