import React, { useEffect, useId, useState } from 'react';
import { DogBreedConfig, PetGrowthStage } from '../types/game';
import { PET_GROWTH_STAGE_META, PetSpeciesConfig, getPetSpecies } from '../data/petsConfig';

export type PetMood = 'normal' | 'happy' | 'startled' | 'bath_clean' | 'sleepy' | 'frown';

interface PetSpriteArtProps {
  breed: DogBreedConfig | PetSpeciesConfig;
  equippedIds?: string[];
  mood?: PetMood;
  growthStage?: PetGrowthStage;
  imageUrl?: string;
  className?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  facing?: 'left' | 'right';
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const n = parseInt(clean, 16);
  if (Number.isNaN(n)) return [180, 140, 110];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shiftColor(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${clamp(r + amount).toString(16).padStart(2, '0')}${clamp(g + amount).toString(16).padStart(2, '0')}${clamp(b + amount).toString(16).padStart(2, '0')}`;
}

function mixColors(hexA: string, hexB: string, ratioB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratioB));
  const r = Math.round(r1 * (1 - t) + r2 * t);
  const g = Math.round(g1 * (1 - t) + g2 * t);
  const b = Math.round(b1 * (1 - t) + b2 * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Cozy Chibi / Adorable Home Pastel SVG Pet Renderer:
 * - Supports optional real transparent `.webp` / `.png` via `imageUrl` with seamless SVG fallback on missing/error
 * - Warm dark-brown tonal strokes (`#4A3531` blended with fur hue — no harsh `#000`)
 * - Rich `<defs>` radial/linear gradients for plump cheeks, belly, ears, glossy nose & soft floor shadow
 * - Soulful oversized chibi eyes with 2 glossy catchlights, soft blush (`opacity: 0.45+`), heart-triangle nose, `w` mouth
 * - Soft crown/chest fluff tufts and tiny pink paw pads
 * - 3 growth stages (`baby` 0.72, `teen` 0.92, `adult` 1.12 + golden star aura) scaled together with accessories so outfits always hug cleanly
 */
const PET_SPRITES = import.meta.glob('../assets/pets/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const PET_SPRITE_FILES: Record<string, string> = {
  // Nhóm Chó
  shiba: 'shiba-vang.png',
  corgi: 'corgi-mong-to.png',
  shepherd: 'becgie-canh-gac.png',
  poodle: 'poodle-nau.png',
  husky: 'husky-tuyet.png',
  golden_retriever: 'golden-retriever.png',
  // Nhóm Mèo
  tabby_cat: 'meo-muop.png',
  british_shorthair: 'meo-anh-long-ngan.png',
  calico_cat: 'meo-tam-the.png',
  munchkin_cat: 'meo-munchkin.png',
  persian_cat: 'meo-ba-tu.png',
  black_cat: 'meo-mun.png',
  // Nhóm Rừng & Đáng Yêu
  panda: 'gau-truc-panda.png',
  red_panda: 'gau-truc-do.png',
  snow_fox: 'cao-tuyet.png',
  squirrel: 'soc-bong.png',
  hedgehog: 'nhim-kieng.png',
  koala: 'gau-koala.png',
  // Nhóm Đồng Cỏ
  lop_rabbit: 'tho-lop-tai-cup.png',
  hamster: 'hamster-ma-phong.png',
  guinea_pig: 'chuot-lang.png',
  capybara: 'capybara.png',
  river_otter: 'rai-ca-song.png',
  alpaca: 'lac-da-alpaca.png',
  // Nhóm Chim & Thần Thoại
  cockatiel: 'vet-cockatiel.png',
  penguin: 'chim-canh-cut.png',
  snowy_owl: 'cu-tuyet.png',
  mini_dragon: 'rong-con-mini.png',
  mini_unicorn: 'ky-lan-mini.png',
  kitsune: 'ho-ly-9-duoi.png',
};

const PET_SCALE_OVERRIDES: Record<string, number> = {
  // Tí hon (0.68 - 0.78)
  hamster: 0.68,
  hedgehog: 0.72,
  squirrel: 0.74,
  guinea_pig: 0.76,
  cockatiel: 0.78,
  // Nhỏ vừa (0.84 - 0.95)
  munchkin_cat: 0.84,
  lop_rabbit: 0.86,
  tabby_cat: 0.88,
  calico_cat: 0.90,
  poodle: 0.92,
  corgi: 0.92,
  penguin: 0.92,
  river_otter: 0.94,
  snowy_owl: 0.95,
  // Trung bình (1.0 - 1.1)
  british_shorthair: 1.0,
  black_cat: 1.0,
  persian_cat: 1.02,
  shiba: 1.02,
  red_panda: 1.02,
  snow_fox: 1.05,
  koala: 1.05,
  capybara: 1.06,
  husky: 1.08,
  golden_retriever: 1.08,
  shepherd: 1.10,
  // Lớn & Thần thoại (1.16 - 1.28)
  panda: 1.18,
  alpaca: 1.22,
  mini_dragon: 1.18,
  kitsune: 1.22,
  mini_unicorn: 1.26,
};

function resolveLocalPetSprite(petId: string): string | undefined {
  const raw = (petId || '').toLowerCase();

  if (raw.includes('shiba')) {
    const shibaEntry = Object.entries(PET_SPRITES).find(([p]) =>
      p.toLowerCase().includes('shiba')
    );
    if (shibaEntry) return shibaEntry[1];
  }

  const file = PET_SPRITE_FILES[petId];
  if (file && PET_SPRITES[`../assets/pets/${file}`]) {
    return PET_SPRITES[`../assets/pets/${file}`];
  }
  const normalized = raw.replace(/_/g, '-');
  const found = Object.entries(PET_SPRITES).find(([p]) =>
    p.toLowerCase().includes(normalized)
  );
  return found ? found[1] : undefined;
}
  const normalized = petId.toLowerCase().replace(/_/g, '-');
  const found = Object.entries(PET_SPRITES).find(([p]) =>
    p.toLowerCase().includes(normalized)
  );
  return found ? found[1] : undefined;
}
export const PetSpriteArt: React.FC<PetSpriteArtProps> = ({
  breed,
  equippedIds = [],
  mood = 'normal',
  growthStage,
  imageUrl,
  className = '',
  x,
  y,
  width,
  height,
  facing = 'right',
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9]/g, '');

  const species = getPetSpecies(breed.id);
  const id = species.id;
  const { anatomy } = species;
  const { furColor, bellyColor, earColor } = species;
  const accent = anatomy.accentColor ?? earColor;
  const secondary = anatomy.secondaryColor ?? bellyColor;

 const resolvedImageUrl = imageUrl ?? resolveLocalPetSprite(id) ?? species.imageUrl;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedImageUrl]);

  const showRealImage = Boolean(resolvedImageUrl && !imgFailed);

  // Growth stage metrics (if omitted, e.g. shop thumbnail, render balanced normal scale = 0.96)
  const stageMeta = growthStage ? PET_GROWTH_STAGE_META[growthStage] : null;
  const stageScale = stageMeta ? stageMeta.scale : 0.96;
  const headGrowthBoost = stageMeta ? stageMeta.headScale : 1.0;
  const isBaby = growthStage === 'baby';
  const isAdult = growthStage === 'adult';
  const isTeen = growthStage === 'teen';

  // Warm dark-brown hue-matched outlines (strictly avoiding harsh #000)
  const strokeMain =
    id === 'black_cat'
      ? '#3d3345'
      : id === 'snow_fox' || id === 'persian_cat' || id === 'mini_unicorn'
      ? '#8b7a8a'
      : mixColors(shiftColor(furColor, -65), '#4A3531', 0.55);
  const strokeEar =
    id === 'panda'
      ? '#3b3236'
      : mixColors(shiftColor(earColor, -55), '#4A3531', 0.5);

  const furLight = mixColors(furColor, '#fff8f0', 0.36);
  const furDark = mixColors(furColor, '#6e4e42', 0.22);
  const earLight = mixColors(earColor, '#fff5ec', 0.28);
  const earDark = mixColors(earColor, '#523832', 0.16);
  const bellyLight = mixColors(bellyColor, '#ffffff', 0.42);
  const bellyDark = mixColors(bellyColor, '#b58d78', 0.16);

  const isHappy = mood === 'happy' || mood === 'bath_clean';
  const isStartled = mood === 'startled';
  const isSleepy = mood === 'sleepy';
  const isFrown = mood === 'frown';

  const eyeColor = anatomy.eyeColor ?? '#4A3531';
  const noseColor = anatomy.noseColor ?? (id === 'black_cat' ? '#f59ab0' : '#734d44');
  const cheeksColor = anatomy.cheeksColor ?? '#f7a1b0';
  const baseEyeRadius = id === 'british_shorthair' || id === 'snowy_owl' ? 6.4 : 5.4;
  const eyeRadius = baseEyeRadius * (isBaby ? 1.15 : isTeen ? 1.04 : 1.0);

  const neckY = anatomy.neckY;
  const hatY = anatomy.hatY;
  const eyeY = anatomy.eyeY;
  const headCy = eyeY + 3.5;
  const bodyCy = 132;

  const isBird = anatomy.bodyKind === 'bird';
  const isPanda = id === 'panda';
  const isAlpaca = id === 'alpaca';
  const isMunchkin = id === 'munchkin_cat';
  const isCorgi = id === 'corgi';
  const isCapy = anatomy.bodyKind === 'capybara';

  const headRx = isCapy ? 40 : isAlpaca ? 32 : id === 'persian_cat' ? 42 : 39;
  const headScaleX = headRx / 37.5;
  const neckSpan = isCapy ? 35 : isBird ? 28 : isAlpaca ? 21 : 32;

  const has = (accId: string) => equippedIds.includes(accId);
  const wrapperAnim =
    isStartled || isFrown
      ? 'animate-pet-startle'
      : isBaby
      ? 'animate-zone-pet-breathe'
      : 'animate-zone-pet-breathe';

  const gFur = `pf_${uid}`;
  const gHead = `ph_${uid}`;
  const gBelly = `pb_${uid}`;
  const gEar = `pe_${uid}`;
  const gShadow = `ps_${uid}`;
  const gNose = `pn_${uid}`;
  const gBlush = `pbl_${uid}`;
  const gIris = `pi_${uid}`;
  const gAura = `pa_${uid}`;

  const renderShadow = (rx = 48, ry = 10.5, cy = 166) => (
    <g>
      <ellipse cx="100" cy={cy} rx={rx} ry={ry} fill={`url(#${gShadow})`} />
      <ellipse cx="100" cy={cy - 1} rx={rx * 0.6} ry={ry * 0.52} fill="rgba(74,53,49,0.18)" />
    </g>
  );

  // Adult radiant golden star aura & twinkling sparkles
  const renderAdultAura = () => {
    if (!isAdult) return null;
    return (
      <g pointerEvents="none">
        <ellipse cx="100" cy="112" rx="74" ry="66" fill={`url(#${gAura})`} opacity="0.72" />
        <g className="animate-ready-shimmer" style={{ transformOrigin: '34px 56px' }}>
          <path d="M 34 44 L 36.8 52.5 L 45 55 L 36.8 57.5 L 34 66 L 31.2 57.5 L 23 55 L 31.2 52.5 Z" fill="#fef08a" stroke="#d49428" strokeWidth="0.9" />
        </g>
        <g className="animate-ready-shimmer" style={{ transformOrigin: '166px 50px', animationDelay: '-0.8s' }}>
          <path d="M 166 40 L 168.4 47 L 175 49.5 L 168.4 52 L 166 59 L 163.6 52 L 157 49.5 L 163.6 47 Z" fill="#fde68a" stroke="#d49428" strokeWidth="0.8" />
        </g>
        <g className="animate-ready-shimmer" style={{ transformOrigin: '158px 118px', animationDelay: '-1.4s' }}>
          <path d="M 158 111 L 159.8 116 L 165 118 L 159.8 120 L 158 125 L 156.2 120 L 151 118 L 156.2 116 Z" fill="#fff7c2" stroke="#eab308" strokeWidth="0.7" />
        </g>
        <circle cx="42" cy="112" r="2.8" fill="#fef08a" opacity="0.85" />
        <circle cx="100" cy="24" r="3.2" fill="#fde68a" opacity="0.85" />
      </g>
    );
  };

  // Baby sleepy soft bubble hint
  const renderBabyYawnHint = () => {
    if (!isBaby || !isSleepy) return null;
    return (
      <g pointerEvents="none" className="animate-bubble-float">
        <circle cx="122" cy={eyeY + 12} r="7.5" fill="rgba(224,242,254,0.82)" stroke="#7ab3d6" strokeWidth="1.2" />
        <circle cx="119.5" cy={eyeY + 9.5} r="2.2" fill="#ffffff" opacity="0.88" />
      </g>
    );
  };

  // Soft blurry rose blush cheeks (`opacity: 0.45` normal, brighter when happy)
  const renderBlush = (lx = 72, rx = 128, by = eyeY + 12) => (
    <g opacity={isHappy ? 0.72 : isFrown ? 0.2 : 0.48} pointerEvents="none">
      <ellipse cx={lx} cy={by} rx={id === 'cockatiel' ? 11 : 10} ry={id === 'cockatiel' ? 8 : 6.2} fill={`url(#${gBlush})`} />
      <ellipse cx={rx} cy={by} rx={id === 'cockatiel' ? 11 : 10} ry={id === 'cockatiel' ? 8 : 6.2} fill={`url(#${gBlush})`} />
    </g>
  );

  // Expressive oversized chibi eyes with warm iris gradient & TWO glossy catchlights
  const renderEyes = (lx = 84, rx = 116, ey = eyeY) => {
    const strokeCol = id === 'black_cat' ? '#fce59d' : strokeMain;
    if (isHappy) {
      return (
        <g stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 6.5} ${ey + 2.5} Q ${lx} ${ey - 7.5} ${lx + 6.5} ${ey + 2.5}`} />
          <path d={`M ${rx - 6.5} ${ey + 2.5} Q ${rx} ${ey - 7.5} ${rx + 6.5} ${ey + 2.5}`} />
        </g>
      );
    }
    if (isSleepy) {
      return (
        <g stroke={strokeCol} strokeWidth="2.3" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 5.8} ${ey + 0.5} Q ${lx} ${ey + 5.2} ${lx + 5.8} ${ey + 0.5}`} />
          <path d={`M ${rx - 5.8} ${ey + 0.5} Q ${rx} ${ey + 5.2} ${rx + 5.8} ${ey + 0.5}`} />
        </g>
      );
    }
    if (isFrown) {
      return (
        <g stroke={strokeCol} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 4.2} ${ey - 4} L ${lx + 4.2} ${ey + 2}`} />
          <path d={`M ${lx + 4.2} ${ey - 4} L ${lx - 4.2} ${ey + 2}`} />
          <path d={`M ${rx - 4.2} ${ey - 4} L ${rx + 4.2} ${ey + 2}`} />
          <path d={`M ${rx + 4.2} ${ey - 4} L ${rx - 4.2} ${ey + 2}`} />
        </g>
      );
    }
    if (isStartled) {
      return (
        <g>
          <circle cx={lx} cy={ey} r={eyeRadius + 1.4} fill="#fffdf9" stroke={strokeMain} strokeWidth="1.6" />
          <circle cx={lx} cy={ey} r={eyeRadius * 0.45} fill="#4A3531" />
          <circle cx={lx - 1.2} cy={ey - 1.4} r="1.2" fill="#fff" />
          <circle cx={rx} cy={ey} r={eyeRadius + 1.4} fill="#fffdf9" stroke={strokeMain} strokeWidth="1.6" />
          <circle cx={rx} cy={ey} r={eyeRadius * 0.45} fill="#4A3531" />
          <circle cx={rx - 1.2} cy={ey - 1.4} r="1.2" fill="#fff" />
        </g>
      );
    }
    if (id === 'capybara') {
      return (
        <g>
          <ellipse cx={lx} cy={ey} rx="5.8" ry="3.2" fill={`url(#${gIris})`} />
          <ellipse cx={rx} cy={ey} rx="5.8" ry="3.2" fill={`url(#${gIris})`} />
          <circle cx={lx - 1.6} cy={ey - 0.9} r="1.2" fill="#ffffff" opacity="0.92" />
          <circle cx={rx - 1.6} cy={ey - 0.9} r="1.2" fill="#ffffff" opacity="0.92" />
          <line x1={lx - 6.8} y1={ey - 2.4} x2={lx + 5.6} y2={ey - 2.8} stroke={strokeMain} strokeWidth="2.0" strokeLinecap="round" />
          <line x1={rx - 5.6} y1={ey - 2.8} x2={rx + 6.8} y2={ey - 2.4} stroke={strokeMain} strokeWidth="2.0" strokeLinecap="round" />
        </g>
      );
    }

    const rOuter = eyeRadius + 0.8;
    const isColoredIris =
      id === 'british_shorthair' ||
      id === 'snowy_owl' ||
      id === 'black_cat' ||
      id === 'husky' ||
      id === 'mini_unicorn' ||
      id === 'kitsune';

    return (
      <g className="animate-pet-blink" style={{ transformOrigin: `100px ${ey}px` }}>
        {isColoredIris ? (
          <>
            <circle cx={lx} cy={ey} r={rOuter + 1.4} fill={`url(#${gIris})`} stroke={strokeMain} strokeWidth="1.2" />
            <circle cx={rx} cy={ey} r={rOuter + 1.4} fill={`url(#${gIris})`} stroke={strokeMain} strokeWidth="1.2" />
            <circle cx={lx} cy={ey + 0.4} r={rOuter * 0.56} fill="#3a2824" />
            <circle cx={rx} cy={ey + 0.4} r={rOuter * 0.56} fill="#3a2824" />
          </>
        ) : (
          <>
            <circle cx={lx} cy={ey} r={rOuter} fill={`url(#${gIris})`} />
            <circle cx={rx} cy={ey} r={rOuter} fill={`url(#${gIris})`} />
            {/* Soft lower crescent warmth */}
            <path d={`M ${lx - rOuter * 0.58} ${ey + rOuter * 0.35} Q ${lx} ${ey + rOuter * 0.82} ${lx + rOuter * 0.58} ${ey + rOuter * 0.35}`} fill="none" stroke="#9e7463" strokeWidth="1.1" opacity="0.5" strokeLinecap="round" />
            <path d={`M ${rx - rOuter * 0.58} ${ey + rOuter * 0.35} Q ${rx} ${ey + rOuter * 0.82} ${rx + rOuter * 0.58} ${ey + rOuter * 0.35}`} fill="none" stroke="#9e7463" strokeWidth="1.1" opacity="0.5" strokeLinecap="round" />
          </>
        )}
        {/* Tiny upper eyelashes for cute cozy chibi appeal */}
        <path d={`M ${lx - rOuter * 0.85} ${ey - rOuter * 0.45} L ${lx - rOuter * 1.15} ${ey - rOuter * 0.8}`} stroke={strokeMain} strokeWidth="1.35" strokeLinecap="round" opacity="0.7" />
        <path d={`M ${rx + rOuter * 0.85} ${ey - rOuter * 0.45} L ${rx + rOuter * 1.15} ${ey - rOuter * 0.8}`} stroke={strokeMain} strokeWidth="1.35" strokeLinecap="round" opacity="0.7" />
        {/* Catchlight 1 (large glossy top-left sunlight reflection) */}
        <circle cx={lx - rOuter * 0.34} cy={ey - rOuter * 0.36} r={Math.max(1.85, rOuter * 0.34)} fill="#ffffff" />
        <circle cx={rx - rOuter * 0.34} cy={ey - rOuter * 0.36} r={Math.max(1.85, rOuter * 0.34)} fill="#ffffff" />
        {/* Catchlight 2 (small lower-right reflection) */}
        <circle cx={lx + rOuter * 0.32} cy={ey + rOuter * 0.32} r={Math.max(0.95, rOuter * 0.17)} fill="#ffffff" opacity="0.92" />
        <circle cx={rx + rOuter * 0.32} cy={ey + rOuter * 0.32} r={Math.max(0.95, rOuter * 0.17)} fill="#ffffff" opacity="0.92" />
      </g>
    );
  };

  // Heart/rounded-triangle glossy nose + gentle soft `w` mouth
  const renderMouth = (cx = 100, my = eyeY + 12) => {
    if (isBird) {
      const beakColor = id === 'penguin' ? '#f5a524' : id === 'snowy_owl' ? '#8c8a96' : '#f2c14e';
      const beakStroke = id === 'snowy_owl' ? '#524f5a' : '#a86b24';
      return (
        <g>
          <path
            d={`M ${cx - 6.8} ${my - 4} Q ${cx} ${my - 7} ${cx + 6.8} ${my - 4} Q ${cx + 1.8} ${my + 6.5} ${cx} ${my + 6.5} Q ${cx - 1.8} ${my + 6.5} ${cx - 6.8} ${my - 4} Z`}
            fill={beakColor}
            stroke={beakStroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <ellipse cx={cx - 1.8} cy={my - 2.2} rx="2.1" ry="1" fill="#fff7c7" opacity="0.78" />
        </g>
      );
    }
    const mouthStroke = id === 'black_cat' ? '#f2dfcc' : strokeMain;
    const isKoala = id === 'koala';
    return (
      <g>
        {isKoala ? (
          <ellipse cx={cx} cy={my - 3.5} rx="6.8" ry="8.2" fill={`url(#${gNose})`} />
        ) : (
          <path
            d={`M ${cx - 4.8} ${my - 5.2} Q ${cx} ${my - 7.8} ${cx + 4.8} ${my - 5.2} Q ${cx + 5.6} ${my - 2.8} ${cx} ${my - 0.6} Q ${cx - 5.6} ${my - 2.8} ${cx - 4.8} ${my - 5.2} Z`}
            fill={`url(#${gNose})`}
          />
        )}
        {/* Glossy nose catchlight */}
        <ellipse cx={cx - 1.6} cy={my - 4.8} rx="1.7" ry="0.95" fill="#ffffff" opacity="0.78" />
        {/* Vertical philtrum line */}
        <line x1={cx} y1={my - 0.6} x2={cx} y2={my + 2.2} stroke={mouthStroke} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        {isFrown ? (
          <path d={`M ${cx - 6.8} ${my + 5.5} Q ${cx} ${my + 0.8} ${cx + 6.8} ${my + 5.5}`} fill="none" stroke={mouthStroke} strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <>
            <path
              d={`M ${cx - 6.8} ${my + 2.4} Q ${cx - 3.2} ${my + 7.2} ${cx} ${my + 2.2} Q ${cx + 3.2} ${my + 7.2} ${cx + 6.8} ${my + 2.4}`}
              fill="none"
              stroke={mouthStroke}
              strokeWidth="1.85"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {isHappy && (
              <path d={`M ${cx - 3.6} ${my + 4.1} Q ${cx} ${my + 10.2} ${cx + 3.6} ${my + 4.1} Z`} fill="#f48fb1" stroke="#b95c78" strokeWidth="0.9" />
            )}
          </>
        )}
      </g>
    );
  };

  // ==================== ACCESSORIES (SCALED INSIDE SAME `<g>` AS PET) ====================
  const renderBackAccessories = () => (
    <g>
      {has('acc_angel_wings') && (
        <g>
          <path d="M 70 118 C 34 94 20 107 31 128 C 26 135 37 145 50 139 C 52 147 66 148 75 136 Z" fill="#fffdf9" stroke="#bfa997" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 130 118 C 166 94 180 107 169 128 C 174 135 163 145 150 139 C 148 147 134 148 125 136 Z" fill="#fffdf9" stroke="#bfa997" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      )}
      {has('acc_bat_wings') && (
        <g>
          <path d="M 70 118 L 31 97 L 37 118 L 27 128 L 46 130 L 44 140 L 62 134 L 74 138 Z" fill="#594a7a" stroke="#3b3054" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M 130 118 L 169 97 L 163 118 L 173 128 L 154 130 L 156 140 L 138 134 L 126 138 Z" fill="#594a7a" stroke="#3b3054" strokeWidth="1.7" strokeLinejoin="round" />
        </g>
      )}
      {has('acc_mini_backpack') && (
        <g>
          <rect x="128" y={bodyCy - 18} width="26" height="32" rx="9" fill="#f4a261" stroke="#8f4e28" strokeWidth="1.8" />
          <path d={`M 130 ${bodyCy - 8} H 152`} stroke="#e76f51" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="135" y={bodyCy - 2} width="12" height="10" rx="3" fill="#ffe8cc" stroke="#8f4e28" strokeWidth="1.3" />
          <path d={`M 128 ${bodyCy - 12} Q 118 ${bodyCy - 14} 112 ${neckY + 4}`} fill="none" stroke="#a65b36" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </g>
  );

  const renderBodyAccessories = () => (
    <g>
      {has('acc_pastel_sweater') && (
        <g>
          <path d={`M ${100 - neckSpan} ${neckY + 2} C ${96 - neckSpan} ${bodyCy + 14} ${100 - neckSpan} ${bodyCy + 26} 100 ${bodyCy + 26} C ${100 + neckSpan} ${bodyCy + 26} ${104 + neckSpan} ${bodyCy + 14} ${100 + neckSpan} ${neckY + 2} Z`} fill="#fde2e4" stroke="#a86d76" strokeWidth="1.8" />
          <path d={`M ${100 - neckSpan} ${neckY + 11} H ${100 + neckSpan}`} stroke="#cdeac0" strokeWidth="5.5" />
          <path d={`M ${99 - neckSpan} ${neckY + 22} H ${101 + neckSpan}`} stroke="#e2ece9" strokeWidth="5" />
          <path d={`M ${101 - neckSpan} ${neckY + 32} H ${99 + neckSpan}`} stroke="#fad2e1" strokeWidth="4.5" />
          <rect x={100 - neckSpan + 4} y={neckY} width={neckSpan * 2 - 8} height="6" rx="3" fill="#fff1f2" stroke="#a86d76" strokeWidth="1.3" />
        </g>
      )}
      {has('acc_yellow_raincoat') && (
        <g>
          <path d={`M ${97 - neckSpan} ${neckY + 2} L ${92 - neckSpan} ${bodyCy + 24} Q 100 ${bodyCy + 30} ${108 + neckSpan} ${bodyCy + 24} L ${103 + neckSpan} ${neckY + 2} Z`} fill="#facc15" stroke="#96611a" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="100" y1={neckY + 2} x2="100" y2={bodyCy + 26} stroke="#96611a" strokeWidth="1.5" />
          <circle cx="96" cy={neckY + 13} r="2.2" fill="#854d1b" />
          <circle cx="96" cy={neckY + 24} r="2.2" fill="#854d1b" />
          <path d={`M ${106 - neckSpan} ${neckY + 2} Q 100 ${neckY + 11} ${94 + neckSpan} ${neckY + 2}`} fill="none" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
    </g>
  );

  const renderNeckAccessories = () => {
    const nl = 100 - neckSpan;
    const nr = 100 + neckSpan;
    return (
      <g>
        {has('acc_white_scarf') && (
          <g>
            <path d={`M ${nl} ${neckY - 2} Q 100 ${neckY + 13} ${nr} ${neckY - 2} Q ${nr + 1} ${neckY + 8} 100 ${neckY + 18} Q ${nl - 1} ${neckY + 8} ${nl} ${neckY - 2} Z`} fill="#fffdf9" stroke="#ad9e91" strokeWidth="1.6" />
            <path d={`M 108 ${neckY + 11} L 122 ${neckY + 34} L 132 ${neckY + 29} L 119 ${neckY + 8} Z`} fill="#f8f5f0" stroke="#ad9e91" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        )}
        {has('acc_scarf') && (
          <g>
            <path d={`M ${nl} ${neckY - 3} Q 100 ${neckY + 12} ${nr} ${neckY - 3} L ${nr + 1} ${neckY + 8} Q 100 ${neckY + 20} ${nl - 1} ${neckY + 8} Z`} fill="#df736b" stroke="#8a3d38" strokeWidth="1.6" />
            <path d={`M 82 ${neckY + 4} V ${neckY + 14} M 100 ${neckY + 7} V ${neckY + 17} M 118 ${neckY + 4} V ${neckY + 14}`} stroke="#fbe7b8" strokeWidth="2" />
            <path d={`M 108 ${neckY + 10} L 119 ${neckY + 36} L 132 ${neckY + 32} L 120 ${neckY + 7} Z`} fill="#cf625b" stroke="#8a3d38" strokeWidth="1.6" strokeLinejoin="round" />
            <path d={`M 113 ${neckY + 22} H 127`} stroke="#fbe7b8" strokeWidth="2" />
          </g>
        )}
        {has('acc_pearl_necklace') && (
          <g>
            {[-24, -16, -8, 0, 8, 16, 24].map((dx, i) => {
              const px = 100 + dx * (neckSpan / 32);
              const py = neckY + 4 + (3 - Math.abs(i - 3)) * 2.4;
              return (
                <g key={dx}>
                  <circle cx={px} cy={py} r="4" fill="#fffdf9" stroke="#b59d93" strokeWidth="1.2" />
                  <circle cx={px - 1.2} cy={py - 1.2} r="1.2" fill="#ffffff" />
                </g>
              );
            })}
          </g>
        )}
        {has('acc_bell_collar') && (
          <g>
            <path d={`M ${nl + 2} ${neckY - 1} Q 100 ${neckY + 13} ${nr - 2} ${neckY - 1}`} fill="none" stroke="#e46252" strokeWidth="7" strokeLinecap="round" />
            <path d={`M ${nl + 2} ${neckY - 1} Q 100 ${neckY + 13} ${nr - 2} ${neckY - 1}`} fill="none" stroke="#96392e" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="100" cy={neckY + 12} r="7.5" fill="#fbbf24" stroke="#8c4a18" strokeWidth="1.6" />
            <circle cx="97.5" cy={neckY + 9.5} r="2.2" fill="#fef3c7" opacity="0.85" />
            <line x1="94" y1={neckY + 12} x2="106" y2={neckY + 12} stroke="#8c4a18" strokeWidth="1.2" />
            <circle cx="100" cy={neckY + 15} r="1.8" fill="#6b3414" />
          </g>
        )}
        {has('acc_red_bow') && (
          <g transform={`translate(100, ${neckY + 9})`}>
            <path d="M 0 0 C -11 -9 -19 -2 -16 6 C -14 11 -5 8 0 2 Z" fill="#f2757f" stroke="#9e3e47" strokeWidth="1.5" />
            <path d="M 0 0 C 11 -9 19 -2 16 6 C 14 11 5 8 0 2 Z" fill="#f2757f" stroke="#9e3e47" strokeWidth="1.5" />
            <circle cx="0" cy="1" r="4.5" fill="#df5562" stroke="#9e3e47" strokeWidth="1.3" />
          </g>
        )}
      </g>
    );
  };

  const renderFaceAccessories = () => (
    <g>
      {has('acc_sunglasses') && (
        <g transform={`translate(100, ${eyeY}) scale(${headScaleX}, 1) translate(-100, ${-eyeY})`}>
          <rect x="70" y={eyeY - 8} width="26" height="16" rx="7" fill="#463a42" stroke="#2d2329" strokeWidth="1.8" />
          <rect x="104" y={eyeY - 8} width="26" height="16" rx="7" fill="#463a42" stroke="#2d2329" strokeWidth="1.8" />
          <line x1="96" y1={eyeY - 2} x2="104" y2={eyeY - 2} stroke="#2d2329" strokeWidth="2.2" />
          <path d={`M 75 ${eyeY - 4} L 81 ${eyeY + 3}`} stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.52" />
          <path d={`M 109 ${eyeY - 4} L 115 ${eyeY + 3}`} stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.52" />
        </g>
      )}
      {has('acc_round_glasses') && (
        <g transform={`translate(100, ${eyeY}) scale(${headScaleX}, 1) translate(-100, ${-eyeY})`}>
          <circle cx="84" cy={eyeY} r="11.5" fill="rgba(255,255,255,0.2)" stroke="#5c4033" strokeWidth="2.1" />
          <circle cx="116" cy={eyeY} r="11.5" fill="rgba(255,255,255,0.2)" stroke="#5c4033" strokeWidth="2.1" />
          <path d={`M 95.5 ${eyeY} Q 100 ${eyeY - 4} 104.5 ${eyeY}`} fill="none" stroke="#5c4033" strokeWidth="2" />
          <path d={`M 79 ${eyeY - 5} L 84 ${eyeY - 1}`} stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
        </g>
      )}
    </g>
  );

  const renderHeadAccessories = () => (
    <g transform={`translate(100, ${hatY + 4}) scale(${Math.max(0.86, Math.min(1.12, headScaleX))}, 1) translate(-100, ${-(hatY + 4)})`}>
      {has('acc_beanie') && (
        <g transform={`translate(100, ${hatY + 4})`}>
          <circle cx="0" cy="-24" r="6.5" fill="#fffdf7" stroke="#b08268" strokeWidth="1.6" />
          <path d="M -26 6 C -26 -16 -14 -24 0 -24 C 14 -24 26 -16 26 6 Z" fill="#f7d6c3" stroke="#b08268" strokeWidth="1.7" />
          <rect x="-28" y="0" width="56" height="10" rx="5" fill="#f0b79a" stroke="#b08268" strokeWidth="1.6" />
          <path d="M -18 -6 V -14 M 0 -8 V -19 M 18 -6 V -14" stroke="#e39f7e" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}
      {has('acc_bamboo_headband') && (
        <g transform={`translate(100, ${hatY + 8})`}>
          <path d="M -30 4 Q 0 -10 30 4" fill="none" stroke="#689f38" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M -30 4 Q 0 -10 30 4" fill="none" stroke="#33691e" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
          <path d="M 0 -4 C -10 -18 -20 -18 -14 -4 Z" fill="#8bc34a" stroke="#33691e" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M 0 -4 C 12 -20 22 -16 14 -2 Z" fill="#7cb342" stroke="#33691e" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      )}
      {has('acc_crown') && (
        <g transform={`translate(100, ${hatY + 2})`}>
          <path d="M -18 4 L -20 -14 L -8 -4 L 0 -19 L 8 -4 L 20 -14 L 18 4 Z" fill="#fbbf24" stroke="#8f4c18" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="0" cy="-4" r="3" fill="#f43f5e" stroke="#881337" strokeWidth="0.9" />
          <circle cx="-11" cy="-2" r="2" fill="#38bdf8" />
          <circle cx="11" cy="-2" r="2" fill="#38bdf8" />
        </g>
      )}
      {has('acc_straw_hat') && (
        <g transform={`translate(100, ${hatY + 6})`}>
          <ellipse cx="0" cy="4" rx="40" ry="10" fill="#f4d58d" stroke="#9c7233" strokeWidth="1.7" />
          <path d="M -22 3 C -22 -14 -12 -21 0 -21 C 12 -21 22 -14 22 3 Z" fill="#f6dc9c" stroke="#9c7233" strokeWidth="1.7" />
          <path d="M -22 0 Q 0 6 22 0" fill="none" stroke="#e46252" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {has('acc_party_hat') && (
        <g transform={`translate(100, ${hatY + 3})`}>
          <path d="M -15 4 L 0 -28 L 15 4 Z" fill="#f9a8d4" stroke="#b54b7e" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M -10 -7 L 10 -7 M -6 -16 L 6 -16" stroke="#fde047" strokeWidth="3.5" />
          <circle cx="0" cy="-30" r="5" fill="#fde047" stroke="#ad5a16" strokeWidth="1.4" />
        </g>
      )}
      {has('acc_headphones') && (
        <g transform={`translate(100, ${eyeY})`}>
          <path d="M -38 -4 C -38 -39 38 -39 38 -4" fill="none" stroke="#5eb5a6" strokeWidth="6" strokeLinecap="round" />
          <rect x="-45" y="-12" width="13" height="24" rx="6" fill="#7fd1c2" stroke="#367a6e" strokeWidth="1.8" />
          <rect x="32" y="-12" width="13" height="24" rx="6" fill="#7fd1c2" stroke="#367a6e" strokeWidth="1.8" />
        </g>
      )}
      {has('acc_ear_flower') && (
        <g transform={`translate(126, ${hatY + 12})`}>
          {[0, 72, 144, 216, 288].map(deg => (
            <ellipse
              key={deg}
              cx="0"
              cy="-6"
              rx="4.2"
              ry="5.8"
              fill="#fffdf9"
              stroke="#bfa994"
              strokeWidth="1.1"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.2" fill="#facc15" stroke="#ad5c16" strokeWidth="1" />
        </g>
      )}
      {has('acc_laurel_wreath') && (
        <g transform={`translate(100, ${hatY + 7})`}>
          <path d="M -29 5 Q 0 -11 29 5" fill="none" stroke="#52796f" strokeWidth="2.6" strokeLinecap="round" />
          {[-22, -13, -4, 5, 14, 23].map((lx, idx) => (
            <ellipse
              key={lx}
              cx={lx}
              cy={idx < 3 ? -1 - idx * 2 : -1 - (5 - idx) * 2}
              rx="5.5"
              ry="3"
              fill="#84a98c"
              stroke="#3b524f"
              strokeWidth="1.0"
              transform={`rotate(${idx < 3 ? -28 : 28} ${lx} ${idx < 3 ? -1 - idx * 2 : -1 - (5 - idx) * 2})`}
            />
          ))}
        </g>
      )}
    </g>
  );

  // ==================== TAIL RENDERER ====================
  const renderTail = () => {
    const t = anatomy.tailKind;
    if (t === 'none') return null;
    if (t === 'kitsune') {
      return (
        <g className="animate-zone-pet-tail" style={{ transformOrigin: '100px 140px' }}>
          {[-58, -32, 0, 32, 58].map((ang, i) => (
            <g key={ang} transform={`rotate(${ang} 100 140)`}>
              <path
                d="M 100 135 C 88 96 112 76 100 58 C 88 76 112 96 100 135 Z"
                fill={i % 2 === 0 ? `url(#${gFur})` : '#ffe9dc'}
                stroke={strokeMain}
                strokeWidth="1.6"
              />
              <circle cx="100" cy="65" r="5.2" fill={accent} opacity="0.88" />
            </g>
          ))}
        </g>
      );
    }
    if (t === 'curl') {
      return (
        <g className="animate-zone-pet-tail" style={{ transformOrigin: '132px 132px' }}>
          <path d="M 128 134 C 154 128 162 102 146 92 C 134 86 126 98 132 108" fill="none" stroke={strokeMain} strokeWidth="14" strokeLinecap="round" />
          <path d="M 128 134 C 154 128 162 102 146 92 C 134 86 126 98 132 108" fill="none" stroke={`url(#${gFur})`} strokeWidth="10" strokeLinecap="round" />
        </g>
      );
    }
    if (t === 'bushy' || t === 'fluffy') {
      const tipColor = id === 'red_panda' ? '#634136' : id === 'snow_fox' ? '#ffffff' : accent;
      const tailScale = isAdult ? 1.08 : isTeen ? 1.02 : 0.9;
      return (
        <g
          className="animate-zone-pet-tail"
          style={{ transformOrigin: '130px 136px' }}
          transform={`translate(130, 136) scale(${tailScale}) translate(-130, -136)`}
        >
          <path d="M 124 140 C 154 142 174 114 156 92 C 144 82 134 100 130 116" fill={`url(#${gFur})`} stroke={strokeMain} strokeWidth="1.8" strokeLinejoin="round" />
          {id === 'red_panda' && (
            <path d="M 146 110 L 160 116 M 142 124 L 158 128 M 149 98 L 160 103" stroke="#634136" strokeWidth="5" strokeLinecap="round" />
          )}
          {id !== 'red_panda' && id !== 'golden_retriever' && (
            <circle cx="155" cy="95" r="8.2" fill={tipColor} opacity="0.9" />
          )}
        </g>
      );
    }
    if (t === 'long') {
      return (
        <g className="animate-zone-pet-tail" style={{ transformOrigin: '128px 140px' }}>
          <path d="M 124 142 C 156 146 168 118 158 96" fill="none" stroke={strokeMain} strokeWidth="11" strokeLinecap="round" />
          <path d="M 124 142 C 156 146 168 118 158 96" fill="none" stroke={id === 'cockatiel' ? '#f2ca52' : furColor} strokeWidth="7.5" strokeLinecap="round" />
        </g>
      );
    }
    if (t === 'otter') {
      return (
        <g className="animate-zone-pet-tail" style={{ transformOrigin: '128px 144px' }}>
          <path d="M 124 144 C 152 156 172 146 168 134 C 160 132 144 134 126 138 Z" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" />
        </g>
      );
    }
    if (t === 'dragon') {
      return (
        <g className="animate-zone-pet-tail" style={{ transformOrigin: '128px 140px' }}>
          <path d="M 126 142 C 156 144 170 122 162 104" fill="none" stroke={strokeMain} strokeWidth="10" strokeLinecap="round" />
          <path d="M 126 142 C 156 144 170 122 162 104" fill="none" stroke={furColor} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M 162 104 L 156 94 L 170 98 Z" fill={secondary} stroke={strokeMain} strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      );
    }
    if (t === 'unicorn') {
      return (
        <g className="animate-zone-pet-tail" style={{ transformOrigin: '130px 136px' }}>
          <path d="M 128 136 C 152 132 168 112 162 96 C 156 108 144 114 136 122" fill="#f5b7d2" stroke="#b56c8b" strokeWidth="1.5" />
          <path d="M 134 140 C 158 140 172 124 166 108" fill="none" stroke="#98d8f5" strokeWidth="6" strokeLinecap="round" />
          <path d="M 134 144 C 156 148 168 136 164 122" fill="none" stroke="#fde68a" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    }
    return <circle cx="136" cy="140" r={t === 'stub' ? 7 : 10.5} fill={id === 'panda' ? '#3d373d' : `url(#${gBelly})`} stroke={strokeMain} strokeWidth="1.7" />;
  };

  // ==================== EAR RENDERER ====================
  const renderEars = () => {
    const e = anatomy.earKind;
    if (e === 'none') return null;
    const innerEar = id === 'shepherd' ? '#cf9556' : '#f8c4c9';
    if (e === 'pointed' || e === 'corgi') {
      const h = e === 'corgi' ? 24 : 28;
      return (
        <g className="animate-pet-ear">
          <path d={`M 68 68 L 56 ${h} L 90 52 Z`} fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" strokeLinejoin="round" />
          <path d={`M 71 61 L 63 ${h + 12} L 83 54 Z`} fill={innerEar} opacity="0.88" />
          <path d={`M 132 68 L 144 ${h} L 110 52 Z`} fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" strokeLinejoin="round" />
          <path d={`M 129 61 L 137 ${h + 12} L 117 54 Z`} fill={innerEar} opacity="0.88" />
        </g>
      );
    }
    if (e === 'cat') {
      return (
        <g className="animate-pet-ear">
          <path d="M 67 70 L 63 36 L 92 54 Z" fill={id === 'calico_cat' ? '#e59a54' : `url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 70 62 L 68 46 L 84 55 Z" fill="#f8c4c9" opacity="0.88" />
          <path d="M 133 70 L 137 36 L 108 54 Z" fill={id === 'calico_cat' ? '#574a48' : `url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 130 62 L 132 46 L 116 55 Z" fill="#f8c4c9" opacity="0.88" />
        </g>
      );
    }
    if (e === 'floppy') {
      return (
        <g className="animate-pet-ear">
          <ellipse cx="64" cy="82" rx="13" ry="24" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" transform="rotate(16 64 82)" />
          <ellipse cx="136" cy="82" rx="13" ry="24" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" transform="rotate(-16 136 82)" />
        </g>
      );
    }
    if (e === 'lop') {
      return (
        <g className="animate-pet-ear">
          <ellipse cx="60" cy="92" rx="12" ry="30" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" transform="rotate(18 60 92)" />
          <ellipse cx="140" cy="92" rx="12" ry="30" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" transform="rotate(-18 140 92)" />
        </g>
      );
    }
    if (e === 'round') {
      const r = id === 'koala' ? 19 : 14.5;
      return (
        <g className="animate-pet-ear">
          <circle cx="67" cy="56" r={r} fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" />
          <circle cx="67" cy="56" r={r * 0.56} fill={id === 'panda' ? '#574e54' : '#f8d2d2'} opacity="0.88" />
          <circle cx="133" cy="56" r={r} fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.8" />
          <circle cx="133" cy="56" r={r * 0.56} fill={id === 'panda' ? '#574e54' : '#f8d2d2'} opacity="0.88" />
        </g>
      );
    }
    if (e === 'tuft') {
      return (
        <g className="animate-pet-ear">
          <path d="M 68 58 L 60 36 L 80 50 Z" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M 132 58 L 140 36 L 120 50 Z" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" strokeLinejoin="round" />
        </g>
      );
    }
    if (e === 'crest') {
      return (
        <g className="animate-pet-ear">
          <path d="M 96 54 C 92 34 86 24 80 28 C 88 32 90 42 92 54" fill={accent} stroke="#b0822a" strokeWidth="1.5" />
          <path d="M 101 52 C 102 30 98 18 90 18 C 96 24 98 38 98 52" fill="#f7d560" stroke="#b0822a" strokeWidth="1.5" />
        </g>
      );
    }
    if (e === 'horn') {
      return (
        <g>
          <path d="M 76 58 L 66 32 L 88 52 Z" fill={accent} stroke="#94682b" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M 124 58 L 134 32 L 112 52 Z" fill={accent} stroke="#94682b" strokeWidth="1.7" strokeLinejoin="round" />
          <ellipse cx="64" cy="74" rx="10" ry="6" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.6" transform="rotate(-20 64 74)" />
          <ellipse cx="136" cy="74" rx="10" ry="6" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.6" transform="rotate(20 136 74)" />
        </g>
      );
    }
    if (e === 'unicorn_horn') {
      return (
        <g>
          <path d="M 70 64 L 64 40 L 86 56 Z" fill={`url(#${gFur})`} stroke={strokeMain} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M 130 64 L 136 40 L 114 56 Z" fill={`url(#${gFur})`} stroke={strokeMain} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M 73 60 L 69 47 L 82 57 Z" fill="#f7c6da" />
          <path d="M 127 60 L 131 47 L 118 57 Z" fill="#f7c6da" />
          <path d="M 93 52 L 100 18 L 107 52 Z" fill="#fbbf24" stroke="#8f4c18" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 95 42 L 105 38 M 97 32 L 103 29" stroke="#fef3c7" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g className="animate-pet-ear">
        <circle cx="72" cy="58" r="10" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" />
        <circle cx="128" cy="58" r="10" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" />
      </g>
    );
  };

  // ==================== SPECIES MARKINGS, FLUFF & WINGS ====================
  const renderMarkingsAndWings = () => {
    const m = anatomy.markings;
    return (
      <g pointerEvents="none">
        {id === 'mini_dragon' && (
          <g>
            <path d="M 67 118 L 42 102 L 48 122 L 40 132 L 62 132 Z" fill={accent} stroke="#9c6a28" strokeWidth="1.6" strokeLinejoin="round" opacity="0.94" />
            <path d="M 133 118 L 158 102 L 152 122 L 160 132 L 138 132 Z" fill={accent} stroke="#9c6a28" strokeWidth="1.6" strokeLinejoin="round" opacity="0.94" />
          </g>
        )}
        {id === 'hedgehog' && (
          <path
            d="M 55 112 Q 52 72 100 66 Q 148 72 145 112 Q 134 102 124 112 Q 112 102 100 112 Q 88 102 76 112 Q 66 102 55 112 Z"
            fill={accent}
            stroke="#593f2b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        )}
        {m === 'penguin' && (
          <>
            <ellipse cx="64" cy="134" rx="10" ry="20" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" transform="rotate(14 64 134)" />
            <ellipse cx="136" cy="134" rx="10" ry="20" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" transform="rotate(-14 136 134)" />
            <ellipse cx="100" cy="136" rx="25" ry="26" fill={`url(#${gBelly})`} />
            <path d="M 76 86 C 76 68 92 64 100 72 C 108 64 124 68 124 86 C 124 102 112 110 100 110 C 88 110 76 102 76 86 Z" fill={`url(#${gBelly})`} />
          </>
        )}
        {(id === 'cockatiel' || id === 'snowy_owl') && (
          <>
            <ellipse cx="68" cy="134" rx="10" ry="19" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" transform="rotate(12 68 134)" />
            <ellipse cx="132" cy="134" rx="10" ry="19" fill={`url(#${gEar})`} stroke={strokeEar} strokeWidth="1.7" transform="rotate(-12 132 134)" />
            {m === 'owl' && (
              <g stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" opacity="0.72">
                <path d="M 84 128 Q 90 133 96 128 M 104 128 Q 110 133 116 128 M 94 140 Q 100 145 106 140" fill="none" />
              </g>
            )}
          </>
        )}
        {m === 'panda' && (
          <>
            <ellipse cx="82.5" cy={eyeY + 1} rx="13" ry="10.5" fill="#3a3338" transform={`rotate(-18 82.5 ${eyeY + 1})`} />
            <ellipse cx="117.5" cy={eyeY + 1} rx="13" ry="10.5" fill="#3a3338" transform={`rotate(18 117.5 ${eyeY + 1})`} />
            <circle cx="84.5" cy={eyeY - 0.5} r="5.2" fill="#fffdf9" />
            <circle cx="115.5" cy={eyeY - 0.5} r="5.2" fill="#fffdf9" />
          </>
        )}
        {m === 'red_panda' && (
          <>
            <ellipse cx="80" cy={eyeY + 9} rx="12" ry="8" fill="#fff7ee" />
            <ellipse cx="120" cy={eyeY + 9} rx="12" ry="8" fill="#fff7ee" />
            <circle cx="87" cy={eyeY - 9} r="4" fill="#fff7ee" />
            <circle cx="113" cy={eyeY - 9} r="4" fill="#fff7ee" />
          </>
        )}
        {(m === 'shiba' || m === 'corgi') && (
          <>
            <ellipse cx="100" cy="95" rx="22" ry="14" fill={`url(#${gBelly})`} />
            <circle cx="87" cy={eyeY - 11.5} r="3.6" fill="#fff6e8" opacity="0.95" />
            <circle cx="113" cy={eyeY - 11.5} r="3.6" fill="#fff6e8" opacity="0.95" />
          </>
        )}
        {m === 'husky' && (
          <path d="M 70 96 C 68 78 82 68 92 72 L 100 84 L 108 72 C 118 68 132 78 130 96 C 122 108 78 108 70 96 Z" fill="#fbfcfd" />
        )}
        {m === 'shepherd' && (
          <>
            <path d="M 105 110 C 128 114 136 128 134 142 C 122 146 108 138 104 126 Z" fill="#594a44" opacity="0.9" />
            <ellipse cx="100" cy="96" rx="18" ry="13" fill="#63534c" />
          </>
        )}
        {m === 'tabby' && (
          <g stroke={accent} strokeWidth="2.8" strokeLinecap="round" opacity="0.72">
            <path d="M 100 56 V 68 M 91 58 L 93 68 M 109 58 L 107 68" />
            <path d="M 67 84 L 76 86 M 133 84 L 124 86" />
          </g>
        )}
        {m === 'calico' && (
          <>
            <ellipse cx="78" cy="64" rx="14" ry="10" fill="#e59a54" opacity="0.9" />
            <ellipse cx="122" cy="66" rx="13" ry="9" fill="#594d4b" opacity="0.86" />
            <ellipse cx="122" cy="128" rx="14" ry="12" fill="#e59a54" opacity="0.75" />
          </>
        )}
        {m === 'guinea' && (
          <ellipse cx="118" cy="78" rx="16" ry="15" fill={accent} opacity="0.85" />
        )}
        {m === 'unicorn_mane' && (
          <g>
            <circle cx="80" cy="56" r="10" fill="#f5b7d2" stroke="#b56c8b" strokeWidth="1.4" />
            <circle cx="71" cy="68" r="9" fill="#fde68a" stroke="#bd861e" strokeWidth="1.3" />
            <circle cx="67" cy="82" r="8" fill="#98d8f5" stroke="#3b7fb8" strokeWidth="1.3" />
          </g>
        )}
      </g>
    );
  };

  const renderSparkles = () => {
    if (!isHappy) return null;
    return (
      <g className="animate-sparkle-pop" pointerEvents="none">
        <path d="M 42 52 L 45 43 L 48 52 L 57 55 L 48 58 L 45 67 L 42 58 L 33 55 Z" fill="#fde68a" stroke="#d4891e" strokeWidth="1.0" />
        <path d="M 155 44 L 157 38 L 159 44 L 165 46 L 159 48 L 157 54 L 155 48 L 149 46 Z" fill="#fbcfe8" stroke="#c94b7d" strokeWidth="1.0" />
      </g>
    );
  };

 const baseSpeciesScale = PET_SCALE_OVERRIDES[id] ?? anatomy.scale ?? 1;
  const totalScale = baseSpeciesScale * stageScale;
  const scaleTransform = `translate(100, 166) scale(${totalScale}) translate(-100, -166)`;
  const headScaleTransform =
    headGrowthBoost !== 1
      ? `translate(100, ${neckY}) scale(${headGrowthBoost}) translate(-100, ${-neckY})`
      : undefined;
  const flipTransform = facing === 'left' ? 'translate(200, 0) scale(-1, 1)' : undefined;

  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 200 185"
      className={`overflow-visible drop-shadow-[0_6px_12px_rgba(74,53,49,0.14)] ${className}`}
      aria-label={species.name}
    >
      <defs>
        <radialGradient id={gFur} cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor={furLight} />
          <stop offset="56%" stopColor={furColor} />
          <stop offset="100%" stopColor={furDark} />
        </radialGradient>
        <radialGradient id={gHead} cx="40%" cy="25%" r="75%">
          <stop offset="0%" stopColor={furLight} />
          <stop offset="58%" stopColor={furColor} />
          <stop offset="100%" stopColor={furDark} />
        </radialGradient>
        <radialGradient id={gBelly} cx="46%" cy="30%" r="70%">
          <stop offset="0%" stopColor={bellyLight} />
          <stop offset="68%" stopColor={bellyColor} />
          <stop offset="100%" stopColor={bellyDark} />
        </radialGradient>
        <linearGradient id={gEar} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={earLight} />
          <stop offset="100%" stopColor={earDark} />
        </linearGradient>
        <radialGradient id={gShadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(74,53,49,0.3)" />
          <stop offset="68%" stopColor="rgba(74,53,49,0.12)" />
          <stop offset="100%" stopColor="rgba(74,53,49,0)" />
        </radialGradient>
        <radialGradient id={gNose} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor={mixColors(noseColor, '#ffffff', 0.35)} />
          <stop offset="100%" stopColor={noseColor} />
        </radialGradient>
        <radialGradient id={gBlush} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={cheeksColor} stopOpacity="0.95" />
          <stop offset="65%" stopColor={cheeksColor} stopOpacity="0.45" />
          <stop offset="100%" stopColor={cheeksColor} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gIris} cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor={mixColors(eyeColor, '#ffffff', 0.22)} />
          <stop offset="62%" stopColor={eyeColor} />
          <stop offset="100%" stopColor={mixColors(eyeColor, '#2e1f1c', 0.38)} />
        </radialGradient>
        <radialGradient id={gAura} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(254,240,138,0.52)" />
          <stop offset="55%" stopColor="rgba(253,224,71,0.18)" />
          <stop offset="100%" stopColor="rgba(253,224,71,0)" />
        </radialGradient>
      </defs>

      <g transform={flipTransform}>
        <g transform={scaleTransform}>
          <g className={wrapperAnim}>
            {/* Shadow & Adult Radiant Star Aura */}
            {renderShadow(isCapy ? 52 : 48, 10.5, 166)}
            {renderAdultAura()}

            {showRealImage ? (
              <image
                href={resolvedImageUrl}
                x="18"
                y="12"
                width="164"
                height="160"
                preserveAspectRatio="xMidYMax meet"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <>
                {renderBackAccessories()}
                {renderTail()}

                {/* Alpaca soft neck */}
                {isAlpaca && (
                  <rect x="83" y="84" width="34" height="44" rx="16" fill={`url(#${gFur})`} stroke={strokeMain} strokeWidth="1.9" />
                )}

                {/* Plump Shaded Chibi Body */}
                <g className="pet-body">
                  <ellipse
                    cx="100"
                    cy={bodyCy}
                    rx={isCapy ? 44 : isCorgi ? 42 : isBird ? 33 : 38}
                    ry={isMunchkin ? 26 : isBird ? 32 : 31}
                    fill={`url(#${gFur})`}
                    stroke={strokeMain}
                    strokeWidth="2.0"
                  />
                  {/* Soft sunlit upper rim highlight */}
                  <ellipse cx="90" cy={bodyCy - 18} rx="18" ry="6.5" fill="#fffaf3" opacity="0.28" />
                  {anatomy.markings !== 'penguin' && (
                    <>
                      <ellipse cx="100" cy={bodyCy + 6} rx="23" ry="19.5" fill={`url(#${gBelly})`} opacity="0.96" />
                      {/* Soft cozy chest fluff tuft */}
                      {!isBird && (
                        <path
                          d={`M 86 ${neckY + 7} Q 93 ${neckY + 19} 100 ${neckY + 13} Q 107 ${neckY + 19} 114 ${neckY + 7}`}
                          fill={`url(#${gBelly})`}
                          stroke={strokeMain}
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          opacity="0.78"
                        />
                      )}
                    </>
                  )}
                  {isPanda && (
                    <>
                      <ellipse cx="70" cy="128" rx="11.5" ry="18.5" fill="#3a3338" transform="rotate(18 70 128)" />
                      <ellipse cx="130" cy="128" rx="11.5" ry="18.5" fill="#3a3338" transform="rotate(-18 130 128)" />
                    </>
                  )}
                </g>

                {/* Cute Paws / Feet WITH tiny pink paw pads */}
                {isBird ? (
                  <g>
                    <ellipse className="animate-pet-paw-l" cx="86" cy="162" rx="9" ry="5" fill={id === 'penguin' ? '#f5a524' : '#e3a870'} stroke={strokeMain} strokeWidth="1.5" />
                    <ellipse className="animate-pet-paw-r" cx="114" cy="162" rx="9" ry="5" fill={id === 'penguin' ? '#f5a524' : '#e3a870'} stroke={strokeMain} strokeWidth="1.5" />
                  </g>
                ) : (
                  <g>
                    <g className="animate-pet-paw-l">
                      <ellipse
                        cx={isCorgi ? 80 : 83}
                        cy={isMunchkin ? 158 : 160}
                        rx={isCorgi ? 11.5 : 10.5}
                        ry={isMunchkin ? 6.5 : 8}
                        fill={isPanda ? '#3a3338' : id === 'red_panda' ? '#634136' : `url(#${gFur})`}
                        stroke={strokeMain}
                        strokeWidth="1.8"
                      />
                      {/* Tiny pink paw pad */}
                      <ellipse cx={isCorgi ? 80 : 83} cy={isMunchkin ? 159.5 : 162} rx="4" ry="2.3" fill="#f7b2bd" opacity="0.88" />
                      <circle cx={(isCorgi ? 80 : 83) - 3.6} cy={isMunchkin ? 156.8 : 158.8} r="1.45" fill="#f7b2bd" opacity="0.88" />
                      <circle cx={isCorgi ? 80 : 83} cy={isMunchkin ? 155.8 : 157.8} r="1.5" fill="#f7b2bd" opacity="0.88" />
                      <circle cx={(isCorgi ? 80 : 83) + 3.6} cy={isMunchkin ? 156.8 : 158.8} r="1.45" fill="#f7b2bd" opacity="0.88" />
                    </g>
                    <g className="animate-pet-paw-r">
                      <ellipse
                        cx={isCorgi ? 120 : 117}
                        cy={isMunchkin ? 158 : 160}
                        rx={isCorgi ? 11.5 : 10.5}
                        ry={isMunchkin ? 6.5 : 8}
                        fill={isPanda ? '#3a3338' : id === 'red_panda' ? '#634136' : `url(#${gFur})`}
                        stroke={strokeMain}
                        strokeWidth="1.8"
                      />
                      {/* Tiny pink paw pad */}
                      <ellipse cx={isCorgi ? 120 : 117} cy={isMunchkin ? 159.5 : 162} rx="4" ry="2.3" fill="#f7b2bd" opacity="0.88" />
                      <circle cx={(isCorgi ? 120 : 117) - 3.6} cy={isMunchkin ? 156.8 : 158.8} r="1.45" fill="#f7b2bd" opacity="0.88" />
                      <circle cx={isCorgi ? 120 : 117} cy={isMunchkin ? 155.8 : 157.8} r="1.5" fill="#f7b2bd" opacity="0.88" />
                      <circle cx={(isCorgi ? 120 : 117) + 3.6} cy={isMunchkin ? 156.8 : 158.8} r="1.45" fill="#f7b2bd" opacity="0.88" />
                    </g>
                  </g>
                )}

                {/* Body & Neck Accessories */}
                {renderBodyAccessories()}
                {renderNeckAccessories()}

                {/* Head + Ears + Accessories grouped together so growth stage & chibi boost NEVER misalign outfits */}
                <g transform={headScaleTransform} className="pet-head">
                  {renderEars()}

                  <ellipse
                    cx="100"
                    cy={headCy}
                    rx={headRx}
                    ry={isCapy ? 30 : isAlpaca ? 26.5 : 32}
                    fill={`url(#${gHead})`}
                    stroke={strokeMain}
                    strokeWidth="2.0"
                  />

                  {/* Soft crown fur tuft */}
                  {!isBird && !isAlpaca && id !== 'poodle' && anatomy.earKind !== 'crest' && anatomy.earKind !== 'unicorn_horn' && (
                    <path
                      d={`M 93 ${headCy - 29} Q 97 ${headCy - 38} 100 ${headCy - 31} Q 104 ${headCy - 37} 108 ${headCy - 29}`}
                      fill={`url(#${gHead})`}
                      stroke={strokeMain}
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Soft cheek fluff silhouettes */}
                  {!isBird && !isCapy && (
                    <g fill={furColor} opacity="0.72">
                      <ellipse cx="62" cy={headCy + 8} rx="7.5" ry="5.5" />
                      <ellipse cx="138" cy={headCy + 8} rx="7.5" ry="5.5" />
                    </g>
                  )}

                  {/* Soft sunlit forehead highlight */}
                  <ellipse cx="90" cy={headCy - 18} rx="17" ry="7.2" fill="#fffaf3" opacity="0.3" />

                  {isAlpaca && (
                    <g fill={`url(#${gHead})`} stroke={strokeMain} strokeWidth="1.5">
                      <circle cx="88" cy={headCy - 22} r="8" />
                      <circle cx="100" cy={headCy - 24} r="9" />
                      <circle cx="112" cy={headCy - 22} r="8" />
                    </g>
                  )}
                  {id === 'poodle' && (
                    <g fill={`url(#${gHead})`} stroke={strokeMain} strokeWidth="1.6">
                      <circle cx="84" cy="54" r="10.5" />
                      <circle cx="100" cy="49" r="12.5" />
                      <circle cx="116" cy="54" r="10.5" />
                    </g>
                  )}
                  {id === 'persian_cat' && (
                    <g fill={`url(#${gHead})`}>
                      <ellipse cx="63" cy={headCy + 6} rx="13" ry="15" />
                      <ellipse cx="137" cy={headCy + 6} rx="13" ry="15" />
                    </g>
                  )}

                  {renderMarkingsAndWings()}

                  {isCapy && (
                    <ellipse cx="100" cy={eyeY + 11} rx="17" ry="12" fill={earColor} opacity="0.26" stroke={strokeMain} strokeWidth="1.3" />
                  )}

                  {(anatomy.bodyKind === 'cat' || anatomy.bodyKind === 'rodent' || anatomy.bodyKind === 'rabbit' || anatomy.bodyKind === 'otter') && (
                    <g stroke={id === 'black_cat' ? '#d4c8db' : strokeMain} strokeWidth="1.35" strokeLinecap="round" opacity="0.6">
                      <line x1="59" y1={eyeY + 11} x2="75" y2={eyeY + 10} />
                      <line x1="60" y1={eyeY + 16} x2="75" y2={eyeY + 14} />
                      <line x1="141" y1={eyeY + 11} x2="125" y2={eyeY + 10} />
                      <line x1="140" y1={eyeY + 16} x2="125" y2={eyeY + 14} />
                    </g>
                  )}

                  {renderBlush(73, 127, eyeY + 12)}

                  {!isPanda && renderEyes(84, 116, eyeY)}
                  {isPanda && (isHappy || isSleepy || isFrown) && renderEyes(84, 116, eyeY)}
                  {isPanda && !isHappy && !isSleepy && !isFrown && (
                    <g className="animate-pet-blink" style={{ transformOrigin: `100px ${eyeY}px` }}>
                      <circle cx="84.5" cy={eyeY - 0.5} r={isBaby ? 3.8 : 3.3} fill="#3a2f32" />
                      <circle cx="115.5" cy={eyeY - 0.5} r={isBaby ? 3.8 : 3.3} fill="#3a2f32" />
                      <circle cx="83.1" cy={eyeY - 2} r="1.45" fill="#ffffff" />
                      <circle cx="114.1" cy={eyeY - 2} r="1.45" fill="#ffffff" />
                      <circle cx="85.8" cy={eyeY + 0.8} r="0.75" fill="#ffffff" opacity="0.9" />
                      <circle cx="116.8" cy={eyeY + 0.8} r="0.75" fill="#ffffff" opacity="0.9" />
                    </g>
                  )}

                  {renderMouth(100, eyeY + 12)}
                  {renderFaceAccessories()}
                  {renderHeadAccessories()}
                  {renderBabyYawnHint()}
                </g>
              </>
            )}

            {renderSparkles()}
          </g>
        </g>
      </g>
    </svg>
  );
};
