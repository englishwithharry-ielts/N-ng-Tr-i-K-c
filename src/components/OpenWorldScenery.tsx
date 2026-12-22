import React from 'react';
import { FORAGE_SPOTS, ForageSpotConfig, WORLD_LANDMARKS } from '../data/openWorldConfig';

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

function resolveMapSprite(key: keyof typeof MAP_SPRITE_FILES): string | undefined {
  return MAP_SPRITES[`../assets/map/${MAP_SPRITE_FILES[key]}`];
}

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

const Signpost: React.FC<{ x: number; y: number; label: string; dir: 'right' | 'up' | 'down' }> = ({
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
  const grassTone = isNight ? '#1b4029' : isSunset ? '#547b2c' : isWinter ? '#78b885' : '#58bd42';
  const roadStroke = isWinter ? '#dfd2ba' : '#e4c992';
  const stoneStroke = isWinter ? '#b8a98d' : '#a99d85';
  const forestFloor = isNight ? '#153827' : isSunset ? '#3f6928' : isWinter ? '#6da980' : '#409e47';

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
      {/* Subtle meadow patches & gentle terrain contour mounds */}
      <g pointerEvents="none" opacity="0.55">
        <ellipse cx="320" cy="430" rx="260" ry="150" fill={forestFloor} />
        <ellipse cx="2120" cy="270" rx="290" ry="170" fill={forestFloor} />
        <ellipse cx="360" cy="1180" rx="250" ry="130" fill={grassTone} />
        <ellipse cx="2060" cy="1290" rx="280" ry="160" fill={grassTone} />
      </g>

      {/* ==================== NORTH: RỪNG THÔNG & GÓC HỌC TẬP ==================== */}
      <g>
        <ellipse
          cx="1210"
          cy="265"
          rx="540"
          ry="215"
          fill={forestFloor}
          stroke={isNight ? '#0e291b' : '#2f7a34'}
          strokeWidth="4"
        />
        <ellipse
          cx="1200"
          cy="285"
          rx="360"
          ry="135"
          fill={isNight ? '#1c4d35' : isWinter ? '#84bd94' : '#52b552'}
          opacity="0.72"
        />

        <path
          d="M 1110 715 Q 1120 560 1195 450 T 1265 290"
          fill="none"
          stroke={isNight ? 'rgba(15,35,20,0.55)' : 'rgba(42,95,30,0.42)'}
          strokeWidth="62"
          strokeLinecap="round"
        />
        <path
          d="M 1110 715 Q 1120 560 1195 450 T 1265 290"
          fill="none"
          stroke={roadStroke}
          strokeWidth="48"
          strokeLinecap="round"
        />
        {[
          { x: 1118, y: 615 },
          { x: 1142, y: 552 },
          { x: 1172, y: 492 },
          { x: 1198, y: 432 },
          { x: 1218, y: 374 },
          { x: 1252, y: 318 },
        ].map((s, idx) => (
          <ellipse
            key={idx}
            cx={s.x}
            cy={s.y}
            rx="16"
            ry="7.5"
            fill={idx % 2 === 0 ? '#e7e2d3' : '#d5cfc0'}
            stroke={stoneStroke}
            strokeWidth="1.4"
          />
        ))}

        {/* Small cozy wooden log bench in the forest clearing */}
        <g transform="translate(1065, 368)" pointerEvents="none">
          <ellipse cx="0" cy="4" rx="28" ry="8" fill="rgba(0,0,0,0.22)" />
          {logBenchSprite ? (
            <image href={logBenchSprite} x={-38} y={-36} width={76} height={46} preserveAspectRatio="xMidYMid meet" />
          ) : (
            <>
              <rect x="-26" y="-12" width="52" height="14" rx="7" fill="#8b5a2b" stroke="#451a03" strokeWidth="2.2" />
              <ellipse cx="-26" cy="-5" rx="4.5" ry="7" fill="#d9b382" stroke="#451a03" strokeWidth="1.8" />
            </>
          )}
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
          {englishSchoolSprite ? (
            <>
              <ellipse cx="4" cy="36" rx="108" ry="30" fill="rgba(0,0,0,0.24)" />
              <image
                href={englishSchoolSprite}
                x={-98}
                y={-102}
                width={196}
                height={146}
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: isNight ? 'brightness(0.75)' : undefined }}
              />
            </>
          ) : (
            <>
              <ellipse cx="4" cy="36" rx="108" ry="30" fill="rgba(0,0,0,0.24)" />
              <ellipse cx="0" cy="44" rx="52" ry="16" fill="#dfd5c2" stroke="#9c927d" strokeWidth="2" />
              <rect x="-78" y="-34" width="156" height="68" rx="6" fill="#fef3c7" stroke="#5c3515" strokeWidth="3.2" />
              <rect x="-78" y="12" width="156" height="22" rx="4" fill="#d9a066" stroke="#5c3515" strokeWidth="2.4" />
              <rect x="-20" y="-6" width="40" height="40" rx="5" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2.6" />
              <line x1="0" y1="-6" x2="0" y2="34" stroke="#1e3a8a" strokeWidth="2" />
              <circle cx="-6" cy="14" r="2.2" fill="#facc15" />
              <circle cx="6" cy="14" r="2.2" fill="#facc15" />
              {lit && (
                <>
                  <rect x="-66" y="-22" width="38" height="28" rx="5" fill="rgba(253,224,71,0.35)" />
                  <rect x="28" y="-22" width="38" height="28" rx="5" fill="rgba(253,224,71,0.35)" />
                </>
              )}
              <rect x="-62" y="-18" width="30" height="22" rx="3" fill={lit ? '#fde047' : '#bae6fd'} stroke="#5c3515" strokeWidth="2.4" />
              <line x1="-47" y1="-18" x2="-47" y2="4" stroke="#5c3515" strokeWidth="1.6" />
              <rect x="32" y="-18" width="30" height="22" rx="3" fill={lit ? '#fde047' : '#bae6fd'} stroke="#5c3515" strokeWidth="2.4" />
              <line x1="47" y1="-18" x2="47" y2="4" stroke="#5c3515" strokeWidth="1.6" />
              <polygon points="-98,-26 0,-94 98,-26 88,-16 0,-78 -88,-16" fill="#0369a1" stroke="#0c4a6e" strokeWidth="3.2" strokeLinejoin="round" />
              <polygon points="-86,-26 0,-80 86,-26" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.4" strokeLinejoin="round" />
              <rect x="-18" y="-56" width="36" height="22" rx="4" fill="#fffbeb" stroke="#78350f" strokeWidth="2" />
              <text x="0" y="-41" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e40af">
                ABC
              </text>
            </>
          )}
          <g transform="translate(0, -104)" pointerEvents="none">
            <rect x="-74" y="-13" width="148" height="25" rx="12" fill="#eff6ff" stroke="#1e40af" strokeWidth="2.4" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e3a8a">
              📚 Lớp Học Tiếng Anh
            </text>
          </g>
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
                    <>
                      <ellipse cx="0" cy="6" rx="19" ry="9" fill="#2e9e44" stroke="#14532d" strokeWidth="1.8" />
                      {spot.kind === 'mushroom' && (
                        <g>
                          <rect x="-5" y="-6" width="10" height="12" rx="3" fill="#fef3c7" stroke="#5c3515" strokeWidth="1.8" />
                          <path d="M-15 -4 C-15 -22 15 -22 15 -4 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="-6" cy="-12" r="2.8" fill="#ffffff" />
                          <circle cx="5" cy="-10" r="2.4" fill="#ffffff" />
                          <circle cx="1" cy="-16" r="1.8" fill="#ffffff" />
                        </g>
                      )}
                      {spot.kind === 'berry' && (
                        <g>
                          <circle cx="-8" cy="-4" r="9" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" />
                          <circle cx="8" cy="-3" r="9" fill="#16a34a" stroke="#14532d" strokeWidth="1.8" />
                          <circle cx="0" cy="-10" r="10" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" />
                          <circle cx="-6" cy="-6" r="3.6" fill="#e11d48" stroke="#881337" strokeWidth="1.2" />
                          <circle cx="5" cy="-4" r="3.6" fill="#f43f5e" stroke="#881337" strokeWidth="1.2" />
                          <circle cx="0" cy="-13" r="3.4" fill="#fb7185" stroke="#881337" strokeWidth="1.2" />
                        </g>
                      )}
                      {spot.kind === 'herb' && (
                        <g>
                          <path d="M-12 4 Q-14 -16 -2 -18 Q-4 -4 0 4 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.8" />
                          <path d="M12 4 Q14 -16 2 -18 Q4 -4 0 4 Z" fill="#86efac" stroke="#14532d" strokeWidth="1.8" />
                          <circle cx="0" cy="-18" r="4" fill="#fde047" stroke="#a16207" strokeWidth="1.4" />
                        </g>
                      )}
                      <circle cx="14" cy="-16" r="3.5" fill="#fef08a" className="animate-pulse" />
                    </>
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

        {/* Surrounding Pine Trees framing the Forest Clearing */}
        <PineTree x={755} y={185} scale={1.1} isWinter={isWinter} isNight={isNight} />
        <PineTree x={845} y={140} scale={1.0} isWinter={isWinter} isNight={isNight} />
        <PineTree x={960} y={115} scale={1.05} isWinter={isWinter} isNight={isNight} />
        <PineTree x={1120} y={112} scale={1.12} isWinter={isWinter} isNight={isNight} />
        <PineTree x={1265} y={120} scale={0.96} isWinter={isWinter} isNight={isNight} />
        <PineTree x={1565} y={128} scale={1.12} isWinter={isWinter} isNight={isNight} />
        <PineTree x={1668} y={175} scale={1.04} isWinter={isWinter} isNight={isNight} />
        <PineTree x={1705} y={295} scale={0.98} isWinter={isWinter} isNight={isNight} />
        <PineTree x={745} y={335} scale={0.96} isWinter={isWinter} isNight={isNight} />
        <PineTree x={860} y={425} scale={0.9} isWinter={isWinter} isNight={isNight} />
        <PineTree x={1625} y={420} scale={0.92} isWinter={isWinter} isNight={isNight} />
      </g>

      {/* ==================== EAST: QUẢNG TRƯỜNG LÀNG ==================== */}
      <g>
        <path
          d="M 1440 908 Q 1620 895 1745 860 T 1920 818"
          fill="none"
          stroke={isNight ? 'rgba(15,35,20,0.55)' : 'rgba(66,120,38,0.45)'}
          strokeWidth="66"
          strokeLinecap="round"
        />
        <path
          d="M 1440 908 Q 1620 895 1745 860 T 1920 818"
          fill="none"
          stroke={roadStroke}
          strokeWidth="52"
          strokeLinecap="round"
        />
        {[
          { x: 1525, y: 902 },
          { x: 1595, y: 890 },
          { x: 1665, y: 876 },
          { x: 1735, y: 858 },
          { x: 1802, y: 838 },
          { x: 1868, y: 822 },
        ].map((s, i) => (
          <ellipse key={i} cx={s.x} cy={s.y} rx="17" ry="7.5" fill={i % 2 === 0 ? '#e7e2d3' : '#d8d2c1'} stroke={stoneStroke} strokeWidth="1.4" />
        ))}

        <rect
          x="1845"
          y="565"
          width="490"
          height="495"
          rx="90"
          fill={isNight ? '#69655d' : isWinter ? '#e5e0d5' : '#e7dcc4'}
          stroke={isNight ? '#3f3c37' : '#a89674'}
          strokeWidth="6"
        />
        <rect
          x="1872"
          y="592"
          width="436"
          height="441"
          rx="70"
          fill={isNight ? '#757067' : isWinter ? '#ede9df' : '#efe6d2'}
          stroke="#c5b492"
          strokeWidth="3"
          strokeDasharray="12 8"
        />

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
              <ellipse cx="0" cy="2" rx="34" ry="12" fill="none" stroke="#e0f2fe" strokeWidth="2" opacity="0.8" />
              <rect x="-10" y="-26" width="20" height="28" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="2.2" />
              <ellipse cx="0" cy="-24" rx="22" ry="9" fill="#e2e8f0" stroke="#475569" strokeWidth="2.4" />
              <ellipse cx="0" cy="-26" rx="15" ry="5.5" fill="#7dd3fc" />
              <path d="M0 -28 Q-12 -52 -16 -22 M0 -28 Q12 -52 16 -22" fill="none" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" className="animate-pulse" />
              <circle cx="0" cy="-42" r="4.5" fill="#f0f9ff" className="animate-bounce" />
            </>
          )}
        </g>

        {/* Plaza Lamp Posts */}
        <PlazaLamp x={1890} y={810} lit={lit} />
        <PlazaLamp x={2290} y={810} lit={lit} />
        <PlazaLamp x={2070} y={625} lit={lit} />
        <PlazaLamp x={2070} y={1020} lit={lit} />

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
            <>
              <rect x="-62" y="-12" width="124" height="40" rx="5" fill="#b4753d" stroke="#451a03" strokeWidth="3" />
              <rect x="-56" y="-8" width="112" height="10" rx="2" fill="#e3a869" stroke="#5c3515" strokeWidth="1.6" />
              <circle cx="-32" cy="-14" r="9" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.6" />
              <circle cx="-10" cy="-15" r="9" fill="#facc15" stroke="#854d0e" strokeWidth="1.6" />
              <circle cx="12" cy="-14" r="9" fill="#f43f5e" stroke="#881337" strokeWidth="1.6" />
              <circle cx="34" cy="-14" r="9" fill="#4ade80" stroke="#14532d" strokeWidth="1.6" />
              <rect x="-58" y="-56" width="8" height="48" fill="#8b5428" stroke="#451a03" strokeWidth="2.2" />
              <rect x="50" y="-56" width="8" height="48" fill="#8b5428" stroke="#451a03" strokeWidth="2.2" />
              <polygon points="-70,-48 70,-48 62,-74 -62,-74" fill="#16a34a" stroke="#14532d" strokeWidth="3" strokeLinejoin="round" />
              {[-42, -14, 14, 42].map((ax, i) => (
                <polygon key={i} points={`${ax},-48 ${ax + 16},-48 ${ax + 14},-74 ${ax + 2},-74`} fill="#fefce8" />
              ))}
            </>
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
            <>
              <rect x="-60" y="-14" width="120" height="42" rx="5" fill="#fdf2f8" stroke="#831843" strokeWidth="3" />
              <text x="-28" y="14" textAnchor="middle" fontSize="22">👗</text>
              <text x="4" y="14" textAnchor="middle" fontSize="22">👒</text>
              <text x="34" y="14" textAnchor="middle" fontSize="20">👟</text>
              <polygon points="-68,-14 68,-14 58,-54 -58,-54" fill="#ec4899" stroke="#831843" strokeWidth="3" strokeLinejoin="round" />
              {[-40, -12, 16, 42].map((ax, i) => (
                <polygon key={i} points={`${ax},-14 ${ax + 15},-14 ${ax + 12},-54 ${ax + 1},-54`} fill="#fff1f2" />
              ))}
            </>
          )}
          <g transform="translate(0, -68)" pointerEvents="none">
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
            <>
              <rect x="-28" y="-32" width="8" height="54" fill="#78350f" stroke="#451a03" strokeWidth="2" />
              <rect x="20" y="-32" width="8" height="54" fill="#78350f" stroke="#451a03" strokeWidth="2" />
              <rect x="-38" y="-44" width="76" height="48" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="3.2" />
              <rect x="-31" y="-37" width="62" height="34" rx="3" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
              <text x="0" y="-14" textAnchor="middle" fontSize="22">🏆</text>
            </>
          )}
          <g transform="translate(0, -60)" pointerEvents="none">
            <rect x="-46" y="-11" width="92" height="21" rx="10" fill="#fef9c3" stroke="#92400e" strokeWidth="2" />
            <text x="0" y="3" textAnchor="middle" fontSize="10" fontWeight="900" fill="#78350f">
              🏆 Cuộc Thi
            </text>
          </g>
        </g>

        <g transform="translate(2070, 540)" pointerEvents="none">
          <rect x="-92" y="-14" width="184" height="28" rx="14" fill="#fffbeb" stroke="#b45309" strokeWidth="2.8" />
          <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight="900" fill="#92400e">
            🏘️ Quảng Trường Làng
          </text>
        </g>
      </g>

      {/* ==================== SOUTH: BẾN BIỂN & CẦU TÀU ==================== */}
      <g>
        <path
          d="M 1094 960 Q 1120 1075 1190 1165 T 1200 1280"
          fill="none"
          stroke={isNight ? 'rgba(15,35,20,0.5)' : 'rgba(150,120,60,0.4)'}
          strokeWidth="62"
          strokeLinecap="round"
        />
        <path
          d="M 1094 960 Q 1120 1075 1190 1165 T 1200 1280"
          fill="none"
          stroke={roadStroke}
          strokeWidth="48"
          strokeLinecap="round"
        />

        <path
          d="M 520 1215 Q 820 1165 1200 1205 T 1880 1210 L 1880 1600 L 520 1600 Z"
          fill={isNight ? '#a39168' : isSunset ? '#e9bd7c' : '#f4dfa6'}
          stroke={isNight ? '#736342' : '#d4b36d'}
          strokeWidth="4"
        />

        <path
          d="M 520 1335 Q 820 1295 1200 1330 T 1880 1320 L 1880 1600 L 520 1600 Z"
          fill={isNight ? '#0e4a6b' : isSunset ? '#0369a1' : '#0ea5e9'}
        />
        <path
          d="M 520 1395 Q 860 1365 1200 1390 T 1880 1380 L 1880 1600 L 520 1600 Z"
          fill={isNight ? '#0a334d' : isSunset ? '#075985' : '#0284c7'}
        />
        <path
          d="M 520 1335 Q 820 1295 1200 1330 T 1880 1320"
          fill="none"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="28 18"
          className="animate-pulse"
        />

        {/* Beach Umbrella */}
        <g transform="translate(965, 1278)" pointerEvents="none">
          <ellipse cx="4" cy="10" rx="28" ry="10" fill="rgba(120,83,24,0.22)" />
          {beachUmbrellaSprite ? (
            <image href={beachUmbrellaSprite} x={-48} y={-64} width={96} height={84} preserveAspectRatio="xMidYMid meet" />
          ) : (
            <>
              <line x1="0" y1="8" x2="0" y2="-36" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
              <path d="M-38 -22 Q0 -58 38 -22 Z" fill="#f43f5e" stroke="#881337" strokeWidth="2.4" />
              <path d="M-18 -22 Q0 -56 18 -22 Z" fill="#fef2f2" />
            </>
          )}
        </g>
        <text x="1420" y="1290" fontSize="20" pointerEvents="none">⭐</text>
        <text x="1030" y="1308" fontSize="18" pointerEvents="none">🐚</text>
        <text x="1350" y="1262" fontSize="16" pointerEvents="none">🦀</text>

        {/* Wooden Boat gently bobbing near the pier */}
        <g transform="translate(1355, 1445)" className="animate-water-bob" pointerEvents="none">
          <ellipse cx="0" cy="16" rx="44" ry="11" fill="rgba(12,74,110,0.32)" />
          {boatSprite ? (
            <image href={boatSprite} x={-56} y={-58} width={112} height={84} preserveAspectRatio="xMidYMid meet" />
          ) : (
            <>
              <path d="M-40 0 Q0 24 40 0 L30 -12 H-30 Z" fill="#b45309" stroke="#451a03" strokeWidth="2.5" strokeLinejoin="round" />
              <line x1="-22" y1="-6" x2="22" y2="-6" stroke="#78350f" strokeWidth="4" />
              <line x1="-8" y1="-6" x2="-8" y2="-48" stroke="#451a03" strokeWidth="3.5" />
              <polygon points="-6,-46 28,-22 -6,-14" fill="#fefce8" stroke="#64748b" strokeWidth="2" />
            </>
          )}
        </g>

        <PalmTree x={800} y={1265} />
        <PalmTree x={895} y={1225} flip />
        <PalmTree x={1510} y={1240} flip />
        <PalmTree x={1610} y={1275} />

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
      <Signpost x={1180} y={585} label="↑ Rừng Thông" dir="up" />
      <Signpost x={1755} y={810} label="Quảng Trường →" dir="right" />
      <Signpost x={1160} y={1088} label="↓ Bến Biển" dir="down" />

      {/* ==================== PERIMETER TREES & SCENERY ==================== */}
      <g pointerEvents="none">
        {[
          [160, 190, 1.15],
          [290, 145, 1.0],
          [440, 210, 1.1],
          [560, 140, 0.95],
          [185, 390, 1.05],
          [385, 385, 1.0],
          [260, 620, 1.12],
          [410, 740, 0.98],
          [230, 890, 1.05],
          [390, 1020, 0.96],
          [210, 1260, 1.08],
          [380, 1340, 1.0],
          [1870, 190, 1.1],
          [2020, 140, 1.05],
          [2180, 210, 1.12],
          [2290, 360, 0.98],
          [1940, 380, 0.95],
          [2140, 420, 1.02],
          [1990, 1230, 1.05],
          [2160, 1290, 1.12],
          [2290, 1180, 0.96],
          [2280, 1420, 1.08],
        ].map(([tx, ty, sc], i) => (
          <PineTree key={i} x={tx} y={ty} scale={sc} isWinter={isWinter} isNight={isNight} />
        ))}
        {isSpring &&
          [
            [1150, 500],
            [1230, 405],
            [1680, 835],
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
