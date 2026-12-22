import React from 'react';
import { FORAGE_SPOTS, ForageSpotConfig, WORLD_H, WORLD_LANDMARKS, WORLD_W } from '../data/openWorldConfig';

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
} as const;

export type MapSpriteKey = keyof typeof MAP_SPRITE_FILES | 'roundTree' | 'warehouse' | 'hayCart';

const LEGACY_SPRITE_KEY_MAP: Record<string, keyof typeof MAP_SPRITE_FILES> = {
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
  x: number;
  y: number;
  width: number;
  height: number;
  opacity?: number;
  filter?: string;
}> = ({ spriteKey, x, y, width, height, opacity, filter }) => {
  const src = getMapSprite(spriteKey);
  if (!src) return null;
  return (
    <image
      href={src}
      x={x}
      y={y}
      width={width}
      height={height}
      opacity={opacity}
      style={filter ? { filter } : undefined}
      preserveAspectRatio="xMidYMid meet"
    />
  );
};

interface OpenWorldSceneryProps {
  isNight: boolean;
  isSunset: boolean;
  isWinter: boolean;
  isSpring: boolean;
  isVisiting: boolean;
  claimedForageIds: string[];
  onClickSeedShop: () => void;
  onClickFashionShop: () => void;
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
      <g transform={`translate(${x}, ${y}) scale(${scale})`} pointerEvents="none">
        <ellipse cx="2" cy="6" rx="30" ry="11" fill="rgba(0,0,0,0.22)" />
        <image
          href={sprite}
          x={-48}
          y={-106}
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
    <g transform={`translate(${x}, ${y}) scale(${scale})`} pointerEvents="none">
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
      <g transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`} pointerEvents="none">
        <ellipse cx="14" cy="6" rx="28" ry="10" fill="rgba(120,83,24,0.22)" />
        <image href={sprite} x={-52} y={-112} width={116} height={122} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`} pointerEvents="none">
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
      <g transform={`translate(${x}, ${y})`} pointerEvents="none">
        {lit && <ellipse cx="0" cy="4" rx="54" ry="26" fill="url(#lanternGroundGlow)" opacity="0.82" />}
        <image href={sprite} x={-38} y={-88} width={76} height={94} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      {lit && <ellipse cx="0" cy="4" rx="54" ry="26" fill="url(#lanternGroundGlow)" opacity="0.82" />}
      <ellipse cx="0" cy="4" rx="8" ry="3.5" fill="rgba(0,0,0,0.22)" />
      <rect x="-3" y="-52" width="6" height="54" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="-7" y="-8" width="14" height="10" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="1.5" />
      {lit && <circle cx="0" cy="-58" r="28" fill="url(#lanternBulbGlow)" opacity="0.85" />}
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
      <g transform={`translate(${x}, ${y})`} pointerEvents="none">
        <image href={sprite} x={-36} y={-64} width={72} height={70} preserveAspectRatio="xMidYMid meet" />
        <text x="0" y="-68" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#451a03">
          {label}
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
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
  onClickSeedShop,
  onClickFashionShop,
  onClickContestBoard,
  onClickBeachPier,
  onClickEnglishSchool,
  onClickForage,
}) => {
  const lit = isNight || isSunset;
  const worldMapBg = MAP_SPRITES['../assets/map/world-map.png'];

  const logBenchSprite = resolveMapSprite('logBench');
  const englishSchoolSprite = resolveMapSprite('englishSchool');
  const fountainSprite = resolveMapSprite('fountain');
  const seedShopSprite = resolveMapSprite('seedShop');
  const fashionShopSprite = resolveMapSprite('fashionShop');
  const contestBoardSprite = resolveMapSprite('contestBoard');
  const beachUmbrellaSprite = resolveMapSprite('beachUmbrella');
  const boatSprite = resolveMapSprite('boat');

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

      {/* ==================== NORTH: QUẢNG TRƯỜNG LÀNG & LỚP HỌC ==================== */}
      <g>
        {/* Central Fountain */}
        <g transform={`translate(${WORLD_LANDMARKS.fountain.x}, ${WORLD_LANDMARKS.fountain.y})`} pointerEvents="none">
          <ellipse cx="0" cy="14" rx="64" ry="30" fill="rgba(0,0,0,0.18)" />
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

        {/* Plaza Lamp Posts */}
        <PlazaLamp x={980} y={260} lit={lit} />
        <PlazaLamp x={1420} y={260} lit={lit} />
        <PlazaLamp x={1060} y={405} lit={lit} />
        <PlazaLamp x={1340} y={405} lit={lit} />

        {/* Shop 1: Cửa Hàng Hạt Giống */}
        <g
          transform={`translate(${WORLD_LANDMARKS.seedShop.x}, ${WORLD_LANDMARKS.seedShop.y})`}
          onClick={(e) => {
            e.stopPropagation();
            onClickSeedShop();
          }}
          className="cursor-pointer hover:brightness-105 transition"
          role="button"
          aria-label="Cửa Hàng Hạt Giống"
        >
          <ellipse cx="0" cy="30" rx="76" ry="22" fill="rgba(0,0,0,0.2)" />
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
          <g transform="translate(0, -86)" pointerEvents="none">
            <rect x="-66" y="-12" width="132" height="23" rx="11" fill="#ecfdf5" stroke="#065f46" strokeWidth="2.2" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#065f46">
              🌱 Shop Hạt Giống
            </text>
          </g>
        </g>

        {/* Shop 2: Tiệm Thời Trang */}
        <g
          transform={`translate(${WORLD_LANDMARKS.fashionShop.x}, ${WORLD_LANDMARKS.fashionShop.y})`}
          onClick={(e) => {
            e.stopPropagation();
            onClickFashionShop();
          }}
          className="cursor-pointer hover:brightness-105 transition"
          role="button"
          aria-label="Tiệm Thời Trang"
        >
          <ellipse cx="0" cy="30" rx="74" ry="20" fill="rgba(0,0,0,0.2)" />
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
          <g transform="translate(0, -86)" pointerEvents="none">
            <rect x="-62" y="-12" width="124" height="23" rx="11" fill="#fdf2f8" stroke="#9d174d" strokeWidth="2.2" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#9d174d">
              👗 Shop Thời Trang
            </text>
          </g>
        </g>

        {/* Bảng Cuộc Thi / Bảng Xếp Hạng */}
        <g
          transform={`translate(${WORLD_LANDMARKS.contestBoard.x}, ${WORLD_LANDMARKS.contestBoard.y})`}
          onClick={(e) => {
            e.stopPropagation();
            onClickContestBoard();
          }}
          className="cursor-pointer hover:brightness-105 transition"
          role="button"
          aria-label="Bảng Cuộc Thi & Xếp Hạng"
        >
          <ellipse cx="0" cy="24" rx="44" ry="13" fill="rgba(0,0,0,0.22)" />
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
          <g transform="translate(0, -68)" pointerEvents="none">
            <rect x="-46" y="-11" width="92" height="21" rx="10" fill="#fef9c3" stroke="#92400e" strokeWidth="2" />
            <text x="0" y="3" textAnchor="middle" fontSize="10" fontWeight="900" fill="#78350f">
              🏆 Cuộc Thi
            </text>
          </g>
        </g>

        {/* "Lớp Học Tiếng Anh" Building */}
        <g
          transform={`translate(${WORLD_LANDMARKS.englishSchool.x}, ${WORLD_LANDMARKS.englishSchool.y})`}
          onClick={(e) => {
            e.stopPropagation();
            onClickEnglishSchool();
          }}
          className="cursor-pointer hover:brightness-105 transition"
          role="button"
          aria-label="Lớp Học Tiếng Anh"
        >
          <ellipse cx="4" cy="36" rx="108" ry="30" fill="rgba(0,0,0,0.24)" />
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
          <g transform="translate(0, -104)" pointerEvents="none">
            <rect x="-74" y="-13" width="148" height="25" rx="12" fill="#eff6ff" stroke="#1e40af" strokeWidth="2.4" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e3a8a">
              📚 Lớp Học Tiếng Anh
            </text>
          </g>
        </g>

        {/* Log Bench near West Forest */}
        <g transform="translate(465, 390)" pointerEvents="none">
          <ellipse cx="0" cy="4" rx="28" ry="8" fill="rgba(0,0,0,0.22)" />
          {logBenchSprite ? (
            <image href={logBenchSprite} x={-38} y={-36} width={76} height={46} preserveAspectRatio="xMidYMid meet" />
          ) : (
            <rect x="-26" y="-12" width="52" height="14" rx="7" fill="#8b5a2b" stroke="#451a03" strokeWidth="2.2" />
          )}
        </g>

        {/* Daily Collectible Wild Berries, Mushrooms & Herbs */}
        {!isVisiting &&
          FORAGE_SPOTS.map(spot => {
            const claimed = claimedForageIds.includes(spot.id);
            const forageSprite = resolveMapSprite(spot.kind);
            return (
              <g
                key={spot.id}
                transform={`translate(${spot.x}, ${spot.y})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onClickForage(spot);
                }}
                className={claimed ? 'opacity-45 cursor-default' : 'cursor-pointer hover:scale-110 transition-transform'}
                role="button"
                aria-label={spot.name}
              >
                <ellipse cx="0" cy="10" rx="22" ry="9" fill="rgba(0,0,0,0.22)" />
                {!claimed ? (
                  forageSprite ? (
                    <>
                      <image href={forageSprite} x={-26} y={-36} width={52} height={52} preserveAspectRatio="xMidYMid meet" />
                      <circle cx="14" cy="-16" r="3.5" fill="#fef08a" className="animate-pulse" />
                    </>
                  ) : (
                    <circle cx="0" cy="-6" r="10" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" />
                  )
                ) : (
                  <>
                    <ellipse cx="0" cy="6" rx="19" ry="9" fill="#3b733b" stroke="#14532d" strokeWidth="1.8" />
                    <text x="0" y="9" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#d9f99d">
                      Mai nhé
                    </text>
                  </>
                )}
              </g>
            );
          })}

        <g transform="translate(1200, 102)" pointerEvents="none">
          <rect x="-104" y="-14" width="208" height="28" rx="14" fill="#fffbeb" stroke="#b45309" strokeWidth="2.8" />
          <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight="900" fill="#92400e">
            🏘️ Quảng Trường Làng
          </text>
        </g>
      </g>

      {/* ==================== SOUTH: BẾN BIỂN & CẦU TÀU (PHỦ NGANG 0..2400) ==================== */}
      <g>
        {/* Beach Umbrellas */}
        <g transform="translate(860, 1275)" pointerEvents="none">
          <ellipse cx="4" cy="10" rx="28" ry="10" fill="rgba(120,83,24,0.22)" />
          {beachUmbrellaSprite && (
            <image href={beachUmbrellaSprite} x={-48} y={-64} width={96} height={84} preserveAspectRatio="xMidYMid meet" />
          )}
        </g>
        <g transform="translate(1540, 1275)" pointerEvents="none">
          <ellipse cx="4" cy="10" rx="28" ry="10" fill="rgba(120,83,24,0.22)" />
          {beachUmbrellaSprite && (
            <image href={beachUmbrellaSprite} x={-48} y={-64} width={96} height={84} preserveAspectRatio="xMidYMid meet" />
          )}
        </g>

        <text x="1420" y="1300" fontSize="20" pointerEvents="none">⭐</text>
        <text x="1030" y="1312" fontSize="18" pointerEvents="none">🐚</text>
        <text x="1350" y="1268" fontSize="16" pointerEvents="none">🦀</text>

        {/* Wooden Boat gently bobbing near the pier */}
        <g transform="translate(1420, 1455)" className="animate-water-bob" pointerEvents="none">
          <ellipse cx="0" cy="16" rx="44" ry="11" fill="rgba(12,74,110,0.32)" />
          {boatSprite && (
            <image href={boatSprite} x={-56} y={-58} width={112} height={84} preserveAspectRatio="xMidYMid meet" />
          )}
        </g>

        {/* Palm Trees framing the full-width beach */}
        <PalmTree x={220} y={1255} />
        <PalmTree x={560} y={1240} flip />
        <PalmTree x={780} y={1265} />
        <PalmTree x={1620} y={1255} flip />
        <PalmTree x={1880} y={1245} />
        <PalmTree x={2180} y={1265} flip />

        {/* Interactive Wooden Pier leading out into the sea */}
        <g
          transform={`translate(${WORLD_LANDMARKS.beachPier.x}, ${WORLD_LANDMARKS.beachPier.y})`}
          onClick={(e) => {
            e.stopPropagation();
            onClickBeachPier();
          }}
          className="cursor-pointer hover:brightness-105 transition"
          role="button"
          aria-label="Cầu tàu Câu cá & Hải sản"
        >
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
          <g transform="translate(0, -116)" pointerEvents="none">
            <rect x="-74" y="-12" width="148" height="24" rx="12" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2.4" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0c4a6e">
              🎣 Bến Câu Cá & Hải Sản
            </text>
          </g>
        </g>
      </g>

      {/* ==================== SIGNPOSTS AT FARM CROSSROADS ==================== */}
      <Signpost x={1200} y={485} label="↑ Quảng Trường" dir="up" />
      <Signpost x={625} y={825} label="← Ao Cá" dir="left" />
      <Signpost x={1755} y={825} label="Chuồng Thú →" dir="right" />
      <Signpost x={1185} y={1145} label="↓ Bến Biển" dir="down" />

      {/* ==================== PERIMETER PINE TREES (GOM CỤM 2–3 CÂY) ==================== */}
      <g pointerEvents="none">
        {[
          [160, 190, 1.15],
          [265, 145, 1.0],
          [375, 220, 1.08],
          [190, 390, 1.05],
          [330, 415, 0.96],
          [2020, 155, 1.1],
          [2145, 200, 1.05],
          [2260, 290, 1.12],
          [2180, 410, 0.98],
          [185, 1080, 1.05],
          [2220, 1085, 1.08],
        ].map(([tx, ty, sc], i) => (
          <PineTree key={i} x={tx} y={ty} scale={sc} isWinter={isWinter} isNight={isNight} />
        ))}
        {isSpring &&
          [
            [1150, 460],
            [1230, 415],
            [1680, 815],
            [1820, 795],
            [1120, 1150],
            [1260, 1175],
          ].map(([fx, fy], i) => (
            <circle key={i} cx={fx} cy={fy} r="5" fill="#fda4af" opacity="0.85" />
          ))}
      </g>
    </g>
  );
};
