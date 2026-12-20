import React from 'react';
import { DogBreedConfig } from '../types/game';

export type PetMood = 'normal' | 'happy' | 'startled' | 'bath_clean';

interface PetSpriteArtProps {
  breed: DogBreedConfig;
  equippedIds?: string[];
  mood?: PetMood;
  className?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

const LINE = '#7a543e'; // Soft warm hand-drawn brown outline (Adorable Home vibe)

/**
 * Hand-drawn pastel Adorable Home style SVG renderer for all 8 distinct pet species,
 * complete with breathing, blinking, tail-wagging, rosy cheeks, and equipped accessories.
 */
export const PetSpriteArt: React.FC<PetSpriteArtProps> = ({
  breed,
  equippedIds = [],
  mood = 'normal',
  className = '',
  x,
  y,
  width,
  height,
}) => {
  const id = breed.id;
  const hasBell = equippedIds.includes('acc_bell_collar');
  const hasBow = equippedIds.includes('acc_red_bow');
  const hasGlasses = equippedIds.includes('acc_sunglasses');
  const hasBeanie = equippedIds.includes('acc_beanie');
  const hasScarf = equippedIds.includes('acc_scarf');

  const isHappy = mood === 'happy' || mood === 'bath_clean';
  const isStartled = mood === 'startled';

  const eyeColor = id === 'husky' ? '#589fc4' : id === 'british_shorthair' ? '#cc8a36' : '#4a3529';
  const eyeRadius = id === 'british_shorthair' ? 5.6 : 4.2;

  const renderEyes = (lx = 86, rx = 114, y = 76) => {
    if (isHappy) {
      return (
        <g stroke={LINE} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 5} ${y + 1} Q ${lx} ${y - 6} ${lx + 5} ${y + 1}`} />
          <path d={`M ${rx - 5} ${y + 1} Q ${rx} ${y - 6} ${rx + 5} ${y + 1}`} />
        </g>
      );
    }
    if (isStartled) {
      return (
        <g>
          <circle cx={lx} cy={y} r="5.5" fill="#fffdf8" stroke={LINE} strokeWidth="1.8" />
          <circle cx={lx} cy={y} r="2.2" fill={eyeColor} />
          <circle cx={rx} cy={y} r="5.5" fill="#fffdf8" stroke={LINE} strokeWidth="1.8" />
          <circle cx={rx} cy={y} r="2.2" fill={eyeColor} />
          <path d="M 129 53 L 136 47 M 133 60 L 141 58" stroke="#e2876f" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g className="animate-pet-blink">
        <circle cx={lx} cy={y} r={eyeRadius} fill={eyeColor} />
        <circle cx={lx - 1.3} cy={y - 1.5} r={id === 'british_shorthair' ? 1.8 : 1.35} fill="#fffdf9" />
        <circle cx={rx} cy={y} r={eyeRadius} fill={eyeColor} />
        <circle cx={rx - 1.3} cy={y - 1.5} r={id === 'british_shorthair' ? 1.8 : 1.35} fill="#fffdf9" />
      </g>
    );
  };

  const renderBlush = (lx = 76, rx = 124, y = 84) => (
    <g opacity="0.55">
      <ellipse cx={lx} cy={y} rx="6.5" ry="3.8" fill="#f3a6a3" />
      <ellipse cx={rx} cy={y} rx="6.5" ry="3.8" fill="#f3a6a3" />
    </g>
  );

  const renderAccessories = (neckY = 104, hatY = 48) => (
    <g>
      {/* Scarf */}
      {hasScarf && (
        <g>
          <path
            d={`M 75 ${neckY - 2} Q 100 ${neckY + 12} 125 ${neckY - 2} L 122 ${neckY + 8} Q 100 ${neckY + 20} 78 ${neckY + 8} Z`}
            fill="#c96f62"
            stroke={LINE}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d={`M 86 ${neckY + 4} L 86 ${neckY + 13} M 100 ${neckY + 7} L 100 ${neckY + 16} M 114 ${neckY + 4} L 114 ${neckY + 13}`}
            stroke="#f7e8d8"
            strokeWidth="1.6"
            opacity="0.85"
          />
          <path
            d={`M 110 ${neckY + 8} L 119 ${neckY + 27} Q 112 ${neckY + 30} 106 ${neckY + 27} L 102 ${neckY + 10} Z`}
            fill="#c96f62"
            stroke={LINE}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d={`M 106 ${neckY + 18} L 116 ${neckY + 18}`} stroke="#f7e8d8" strokeWidth="1.6" opacity="0.85" />
        </g>
      )}

      {/* Golden Bell Collar */}
      {hasBell && (
        <g>
          <path
            d={`M 77 ${neckY - 2} Q 100 ${neckY + 9} 123 ${neckY - 2}`}
            fill="none"
            stroke="#d86f6a"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d={`M 77 ${neckY - 2} Q 100 ${neckY + 9} 123 ${neckY - 2}`}
            fill="none"
            stroke={LINE}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.5"
          />
          <circle cx="100" cy={neckY + 9} r="7.5" fill="#f7cf6a" stroke={LINE} strokeWidth="1.8" />
          <circle cx="97.5" cy={neckY + 6.5} r="2" fill="#fff7d6" opacity="0.9" />
          <circle cx="100" cy={neckY + 10.5} r="1.4" fill={LINE} />
          <line x1="100" y1={neckY + 11.5} x2="100" y2={neckY + 14} stroke={LINE} strokeWidth="1.4" />
        </g>
      )}

      {/* Pastel Ribbon Bow */}
      {hasBow && (
        <g transform={`translate(${hasBell ? 117 : 100}, ${hasBell ? neckY + 2 : neckY + 4}) scale(${hasBell ? 0.72 : 1})`}>
          <path d="M -2 0 C -12 -9 -17 1 -10 8 C -6 11 -1 5 0 2 Z" fill="#f4b3b8" stroke={LINE} strokeWidth="1.7" />
          <path d="M 2 0 C 12 -9 17 1 10 8 C 6 11 1 5 0 2 Z" fill="#f4b3b8" stroke={LINE} strokeWidth="1.7" />
          <circle cx="0" cy="1" r="3.6" fill="#fbe0e2" stroke={LINE} strokeWidth="1.6" />
        </g>
      )}

      {/* Round Sunglasses */}
      {hasGlasses && (
        <g transform={`translate(100, ${id === 'lop_bunny' ? 79 : id === 'shepherd' ? 74 : 76})`}>
          <circle cx="-14" cy="0" r="10.5" fill="#3f3632" fillOpacity="0.82" stroke="#8a5a3a" strokeWidth="2.4" />
          <circle cx="14" cy="0" r="10.5" fill="#3f3632" fillOpacity="0.82" stroke="#8a5a3a" strokeWidth="2.4" />
          <path d="M -3.5 -1 Q 0 -4 3.5 -1" stroke="#8a5a3a" strokeWidth="2.4" fill="none" />
          <path d="M -19 -4 L -12 3" stroke="#fff7ec" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <path d="M 9 -4 L 16 3" stroke="#fff7ec" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {/* Cozy Bear-Ear Knit Beanie */}
      {hasBeanie && (
        <g transform={`translate(100, ${hatY})`}>
          <circle cx="-19" cy="-12" r="7.5" fill="#f2dec6" stroke={LINE} strokeWidth="1.8" />
          <circle cx="-19" cy="-12" r="3.6" fill="#d9a594" />
          <circle cx="19" cy="-12" r="7.5" fill="#f2dec6" stroke={LINE} strokeWidth="1.8" />
          <circle cx="19" cy="-12" r="3.6" fill="#d9a594" />
          <path
            d="M -25 5 C -24 -18 24 -18 25 5 Z"
            fill="#f7ead6"
            stroke={LINE}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <rect x="-27" y="1" width="54" height="9" rx="4.5" fill="#ebd1b2" stroke={LINE} strokeWidth="1.8" />
          <path d="M -14 2 L -14 9 M -4 2 L -4 9 M 6 2 L 6 9 M 16 2 L 16 9" stroke="#caa783" strokeWidth="1.3" />
        </g>
      )}
    </g>
  );

  // Soft floor shadow under pet
  const renderShadow = (rx = 48, ry = 10, cy = 166) => (
    <ellipse cx="100" cy={cy} rx={rx} ry={ry} fill="#8a654a" opacity="0.16" />
  );

  const renderSparkles = () =>
    mood === 'bath_clean' ? (
      <g>
        <path className="animate-sparkle-pop" d="M 48 64 L 51 56 L 54 64 L 62 67 L 54 70 L 51 78 L 48 70 L 40 67 Z" fill="#fff8c9" stroke="#e4b756" strokeWidth="1" />
        <path className="animate-sparkle-pop" style={{ animationDelay: '0.5s' }} d="M 148 54 L 150 48 L 152 54 L 158 56 L 152 58 L 150 64 L 148 58 L 142 56 Z" fill="#e5f8ff" stroke="#7ebad1" strokeWidth="1" />
        <path className="animate-sparkle-pop" style={{ animationDelay: '0.9s' }} d="M 142 126 L 144 121 L 146 126 L 151 128 L 146 130 L 144 135 L 142 130 L 137 128 Z" fill="#fff4d6" stroke="#dfb358" strokeWidth="1" />
      </g>
    ) : null;

  const wrapperAnim = isStartled ? 'animate-pet-startle' : 'animate-zone-pet-breathe';

  // --- SPECIES 1: Shiba Vàng (yellow_dog) ---
  const renderShiba = () => (
    <g>
      {renderShadow(46, 9, 165)}
      {/* Curled tail on back */}
      <g className="animate-zone-pet-tail" style={{ transformOrigin: '127px 132px' }}>
        <path
          d="M 127 132 C 154 126 164 96 144 92 C 134 90 128 102 136 108 C 141 112 146 108 144 103"
          fill="#e9ad62"
          stroke={LINE}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path d="M 144 92 C 154 94 156 105 147 110" fill="#fff6e5" opacity="0.9" />
      </g>
      {/* Plump body */}
      <ellipse cx="100" cy="133" rx="37" ry="30" fill="#e9ad62" stroke={LINE} strokeWidth="2.1" />
      <ellipse cx="100" cy="138" rx="23" ry="22" fill="#fff6e5" />
      {/* Cute front paws */}
      <ellipse cx="83" cy="160" rx="10" ry="7" fill="#fff6e5" stroke={LINE} strokeWidth="2" />
      <ellipse cx="117" cy="160" rx="10" ry="7" fill="#fff6e5" stroke={LINE} strokeWidth="2" />
      <path d="M 80 162 L 80 165 M 86 162 L 86 165 M 114 162 L 114 165 M 120 162 L 120 165" stroke={LINE} strokeWidth="1.4" strokeLinecap="round" />
      {/* Small triangular ears */}
      <path d="M 67 66 L 60 36 L 86 52 Z" fill="#e9ad62" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 68 58 L 65 43 L 80 53 Z" fill="#f3ccb0" />
      <path d="M 133 66 L 140 36 L 114 52 Z" fill="#e9ad62" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 132 58 L 135 43 L 120 53 Z" fill="#f3ccb0" />
      {/* Round chubby Shiba head with puffy white cheeks */}
      <path
        d="M 55 82 C 55 52 145 52 145 82 C 148 103 128 112 100 112 C 72 112 52 103 55 82 Z"
        fill="#e9ad62"
        stroke={LINE}
        strokeWidth="2.1"
      />
      {/* Classic Shiba cream cheek mask */}
      <path
        d="M 57 86 C 58 104 75 111 100 111 C 125 111 142 104 143 86 C 132 76 117 77 109 84 C 105 79 95 79 91 84 C 83 77 68 76 57 86 Z"
        fill="#fff6e5"
      />
      {/* Cute white eyebrow dots */}
      <ellipse cx="86" cy="65" rx="4.2" ry="2.6" fill="#fff6e5" opacity="0.92" />
      <ellipse cx="114" cy="65" rx="4.2" ry="2.6" fill="#fff6e5" opacity="0.92" />
      {renderBlush(73, 127, 89)}
      {renderEyes(85, 115, 76)}
      {/* Nose & smile */}
      <ellipse cx="100" cy="88" rx="4.8" ry="3.4" fill="#4f3729" />
      <path d="M 100 91 L 100 95 M 93 95 Q 97 100 100 95 Q 103 100 107 95" fill="none" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
      {renderAccessories(108, 49)}
    </g>
  );

  // --- SPECIES 2: Corgi Mông To (corgi) ---
  const renderCorgi = () => (
    <g>
      {renderShadow(56, 9, 165)}
      {/* Fluffy bunny-like stub tail */}
      <circle cx="152" cy="126" r="9" fill="#fffaf0" stroke={LINE} strokeWidth="2" />
      {/* Long low loaf body */}
      <path
        d="M 60 128 C 60 106 138 106 150 122 C 158 134 150 155 128 156 L 76 156 C 60 156 56 142 60 128 Z"
        fill="#e79e55"
        stroke={LINE}
        strokeWidth="2.1"
      />
      {/* White chest & belly */}
      <path d="M 61 132 C 66 116 90 114 96 134 L 96 155 L 74 155 C 62 155 58 144 61 132 Z" fill="#fffaf0" />
      {/* Iconic big round Corgi butt highlight */}
      <path d="M 134 119 C 148 122 154 140 144 151" fill="none" stroke="#f6d5aa" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      {/* Short stubby legs */}
      <rect x="68" y="149" width="15" height="15" rx="7" fill="#fffaf0" stroke={LINE} strokeWidth="2" />
      <rect x="91" y="149" width="15" height="15" rx="7" fill="#fffaf0" stroke={LINE} strokeWidth="2" />
      <rect x="122" y="149" width="15" height="15" rx="7" fill="#fffaf0" stroke={LINE} strokeWidth="2" />
      {/* Oversized erect Corgi ears */}
      <path d="M 66 64 C 52 46 48 26 60 22 C 70 19 80 42 84 54 Z" fill="#e79e55" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 68 58 C 59 45 56 32 62 30 C 67 28 74 44 77 53 Z" fill="#f3c1b8" />
      <path d="M 102 54 C 106 42 116 19 126 22 C 138 26 134 46 120 64 Z" fill="#e79e55" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 109 53 C 112 44 119 28 124 30 C 130 32 127 45 118 58 Z" fill="#f3c1b8" />
      {/* Corgi head */}
      <ellipse cx="93" cy="81" rx="37" ry="30" fill="#e79e55" stroke={LINE} strokeWidth="2.1" />
      {/* White blaze between eyes & muzzle */}
      <path
        d="M 88 53 C 88 64 78 76 66 86 C 69 102 81 110 93 110 C 105 110 117 102 120 86 C 108 76 98 64 98 53 Z"
        fill="#fffaf0"
      />
      {renderBlush(71, 115, 89)}
      {renderEyes(79, 107, 78)}
      <ellipse cx="93" cy="89" rx="4.8" ry="3.4" fill="#4f3729" />
      <path d="M 86 96 Q 93 103 100 96" fill="none" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="93" cy="100" rx="4" ry="3.6" fill="#f09898" />
      <g transform="translate(-7, 0)">{renderAccessories(107, 50)}</g>
    </g>
  );

  // --- SPECIES 3: Poodle Nâu (poodle) ---
  const renderPoodle = () => (
    <g>
      {renderShadow(46, 9, 165)}
      {/* Small pom-pom tail */}
      <g className="animate-zone-pet-tail" style={{ transformOrigin: '130px 132px' }}>
        <line x1="130" y1="132" x2="145" y2="116" stroke="#c88d65" strokeWidth="6" strokeLinecap="round" />
        <circle cx="149" cy="112" r="10.5" fill="#d39a72" stroke={LINE} strokeWidth="2" />
        <circle cx="146" cy="108" r="3" fill="#e9c1a1" opacity="0.7" />
      </g>
      {/* Fluffy body */}
      <circle cx="84" cy="133" r="19" fill="#c88d65" stroke={LINE} strokeWidth="2" />
      <circle cx="116" cy="133" r="19" fill="#c88d65" stroke={LINE} strokeWidth="2" />
      <ellipse cx="100" cy="133" rx="33" ry="27" fill="#c88d65" />
      <ellipse cx="100" cy="138" rx="18" ry="18" fill="#e7be9c" opacity="0.65" />
      {/* Fluffy paw puffs */}
      <circle cx="82" cy="158" r="9.5" fill="#d39a72" stroke={LINE} strokeWidth="2" />
      <circle cx="118" cy="158" r="9.5" fill="#d39a72" stroke={LINE} strokeWidth="2" />
      {/* Curly floppy ears */}
      <g fill="#b57b55" stroke={LINE} strokeWidth="2">
        <circle cx="58" cy="78" r="11" />
        <circle cx="54" cy="91" r="11" />
        <circle cx="58" cy="103" r="9.5" />
        <circle cx="142" cy="78" r="11" />
        <circle cx="146" cy="91" r="11" />
        <circle cx="142" cy="103" r="9.5" />
      </g>
      {/* Cloud-like curly crown */}
      <g fill="#d39a72" stroke={LINE} strokeWidth="2">
        <circle cx="76" cy="48" r="13" />
        <circle cx="100" cy="40" r="16" />
        <circle cx="124" cy="48" r="13" />
      </g>
      {/* Round teddy face */}
      <ellipse cx="100" cy="79" rx="34" ry="28" fill="#c88d65" stroke={LINE} strokeWidth="2.1" />
      {/* Smooth forehead puff overlap */}
      <path d="M 73 56 C 84 44 116 44 127 56 C 118 62 82 62 73 56 Z" fill="#d39a72" />
      <ellipse cx="100" cy="92" rx="15" ry="11.5" fill="#f3dcc6" />
      {renderBlush(74, 126, 86)}
      {renderEyes(85, 115, 76)}
      <ellipse cx="100" cy="87" rx="4.6" ry="3.4" fill="#4f3729" />
      <path d="M 94 94 Q 100 99 106 94" fill="none" stroke={LINE} strokeWidth="1.9" strokeLinecap="round" />
      {renderAccessories(107, 42)}
    </g>
  );

  // --- SPECIES 4: Mèo Mướp Tam Thể (calico_cat) ---
  const renderCalico = () => (
    <g>
      {renderShadow(44, 9, 165)}
      {/* Long swishing tricolor tail */}
      <g className="animate-pet-tail-swish" style={{ transformOrigin: '128px 145px' }}>
        <path
          d="M 128 145 C 162 140 168 106 154 88"
          fill="none"
          stroke={LINE}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 128 145 C 162 140 168 106 154 88"
          fill="none"
          stroke="#fff8ef"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path d="M 157 108 C 160 100 158 93 154 88" fill="none" stroke="#e59a54" strokeWidth="8.5" strokeLinecap="round" />
        <path d="M 149 131 C 154 126 157 120 158 114" fill="none" stroke="#4f433d" strokeWidth="8.5" strokeLinecap="round" />
      </g>
      {/* Graceful body */}
      <ellipse cx="100" cy="134" rx="34" ry="29" fill="#fff8ef" stroke={LINE} strokeWidth="2.1" />
      {/* Calico body patches */}
      <path d="M 72 122 C 80 116 90 124 84 136 C 78 142 66 135 72 122 Z" fill="#e59a54" opacity="0.92" />
      <path d="M 118 134 C 132 128 136 144 124 150 C 114 152 110 142 118 134 Z" fill="#4f433d" opacity="0.86" />
      {/* Neat paws */}
      <ellipse cx="85" cy="160" rx="8.5" ry="6.2" fill="#fffdf9" stroke={LINE} strokeWidth="1.9" />
      <ellipse cx="115" cy="160" rx="8.5" ry="6.2" fill="#fffdf9" stroke={LINE} strokeWidth="1.9" />
      {/* Cat ears (orange left, charcoal right) */}
      <path d="M 69 65 L 62 34 L 89 51 Z" fill="#e59a54" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 71 58 L 67 42 L 82 52 Z" fill="#f5c6c0" />
      <path d="M 131 65 L 138 34 L 111 51 Z" fill="#4f433d" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 129 58 L 133 42 L 118 52 Z" fill="#f5c6c0" />
      {/* Soft oval cat head */}
      <ellipse cx="100" cy="79" rx="38" ry="30" fill="#fff8ef" stroke={LINE} strokeWidth="2.1" />
      {/* Forehead tricolor patches */}
      <path d="M 66 64 C 76 50 92 50 96 63 C 86 72 72 74 66 64 Z" fill="#e59a54" opacity="0.92" />
      <path d="M 106 54 C 122 50 134 62 135 76 C 122 76 112 66 106 54 Z" fill="#4f433d" opacity="0.88" />
      {/* Delicate whiskers */}
      <g stroke={LINE} strokeWidth="1.5" strokeLinecap="round" opacity="0.72">
        <line x1="69" y1="84" x2="50" y2="80" />
        <line x1="68" y1="90" x2="49" y2="91" />
        <line x1="131" y1="84" x2="150" y2="80" />
        <line x1="132" y1="90" x2="151" y2="91" />
      </g>
      {renderBlush(75, 125, 87)}
      {renderEyes(85, 115, 76)}
      {/* Tiny pink triangle nose & 'w' mouth */}
      <path d="M 96 86 L 104 86 L 100 90 Z" fill="#ea9ea0" />
      <path d="M 92 94 Q 96 99 100 93 Q 104 99 108 94" fill="none" stroke={LINE} strokeWidth="1.9" strokeLinecap="round" />
      {renderAccessories(107, 48)}
    </g>
  );

  // --- SPECIES 5: Mèo Anh Lông Ngắn (british_shorthair) ---
  const renderBritishShorthair = () => (
    <g>
      {renderShadow(48, 9, 165)}
      {/* Thick plush blue-grey tail */}
      <g className="animate-pet-tail-swish" style={{ transformOrigin: '129px 147px' }}>
        <path d="M 129 147 C 160 144 166 122 152 108" fill="none" stroke={LINE} strokeWidth="14" strokeLinecap="round" />
        <path d="M 129 147 C 160 144 166 122 152 108" fill="none" stroke="#9aa6b2" strokeWidth="10" strokeLinecap="round" />
      </g>
      {/* Super chubby round body */}
      <ellipse cx="100" cy="133" rx="40" ry="30" fill="#a6b1bc" stroke={LINE} strokeWidth="2.1" />
      <ellipse cx="100" cy="139" rx="22" ry="19" fill="#cfd6dd" opacity="0.65" />
      {/* Round chubby paws */}
      <ellipse cx="83" cy="160" rx="10" ry="6.8" fill="#b4bec8" stroke={LINE} strokeWidth="2" />
      <ellipse cx="117" cy="160" rx="10" ry="6.8" fill="#b4bec8" stroke={LINE} strokeWidth="2" />
      {/* Small wide-set rounded cat ears */}
      <path d="M 65 65 C 60 44 66 36 86 50 Z" fill="#9aa6b2" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 69 58 C 66 47 70 43 80 51 Z" fill="#d9b7ba" />
      <path d="M 135 65 C 140 44 134 36 114 50 Z" fill="#9aa6b2" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 131 58 C 134 47 130 43 120 51 Z" fill="#d9b7ba" />
      {/* Iconic round chubby face */}
      <ellipse cx="100" cy="80" rx="42" ry="32" fill="#a6b1bc" stroke={LINE} strokeWidth="2.1" />
      {/* Cheek plush highlights */}
      <ellipse cx="75" cy="91" rx="13" ry="10" fill="#c7d0d9" opacity="0.55" />
      <ellipse cx="125" cy="91" rx="13" ry="10" fill="#c7d0d9" opacity="0.55" />
      {/* Whiskers */}
      <g stroke={LINE} strokeWidth="1.5" strokeLinecap="round" opacity="0.65">
        <line x1="65" y1="86" x2="48" y2="83" />
        <line x1="64" y1="92" x2="48" y2="94" />
        <line x1="135" y1="86" x2="152" y2="83" />
        <line x1="136" y1="92" x2="152" y2="94" />
      </g>
      {renderBlush(73, 127, 89)}
      {/* Big round amber eyes */}
      {isHappy || isStartled ? (
        renderEyes(83, 117, 77)
      ) : (
        <g className="animate-pet-blink">
          <circle cx="83" cy="77" r="7.2" fill="#d99a3e" stroke={LINE} strokeWidth="1.6" />
          <circle cx="83" cy="77" r="4.1" fill="#3a2c24" />
          <circle cx="81.2" cy="74.8" r="1.8" fill="#fffdf9" />
          <circle cx="117" cy="77" r="7.2" fill="#d99a3e" stroke={LINE} strokeWidth="1.6" />
          <circle cx="117" cy="77" r="4.1" fill="#3a2c24" />
          <circle cx="115.2" cy="74.8" r="1.8" fill="#fffdf9" />
        </g>
      )}
      <path d="M 96 87 L 104 87 L 100 91 Z" fill="#8b7d7c" />
      <path d="M 93 95 Q 96.5 99 100 94 Q 103.5 99 107 95" fill="none" stroke={LINE} strokeWidth="1.9" strokeLinecap="round" />
      {renderAccessories(109, 47)}
    </g>
  );

  // --- SPECIES 6: Thỏ Mini Tai Cụp (lop_bunny) ---
  const renderLopBunny = () => (
    <g>
      {renderShadow(44, 9, 165)}
      {/* Fluffy round cotton-ball tail */}
      <circle cx="141" cy="141" r="12" fill="#fffdf9" stroke={LINE} strokeWidth="1.9" />
      {/* Round soft bunny body */}
      <ellipse cx="100" cy="135" rx="34" ry="28" fill="#f4ece3" stroke={LINE} strokeWidth="2.1" />
      <ellipse cx="100" cy="140" rx="20" ry="18" fill="#fffaf5" />
      {/* Little bunny paws */}
      <ellipse cx="85" cy="160" rx="9" ry="6" fill="#fffaf5" stroke={LINE} strokeWidth="1.9" />
      <ellipse cx="115" cy="160" rx="9" ry="6" fill="#fffaf5" stroke={LINE} strokeWidth="1.9" />
      {/* Head */}
      <ellipse cx="100" cy="81" rx="34" ry="29" fill="#f4ece3" stroke={LINE} strokeWidth="2.1" />
      {/* Soft long lop ears drooping down beside rosy cheeks */}
      <path
        d="M 74 58 C 52 60 40 88 45 118 C 48 130 62 128 65 112 C 67 98 70 80 76 68 Z"
        fill="#dfd0c2"
        stroke={LINE}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M 126 58 C 148 60 160 88 155 118 C 152 130 138 128 135 112 C 133 98 130 80 124 68 Z"
        fill="#dfd0c2"
        stroke={LINE}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {renderBlush(75, 125, 89)}
      {renderEyes(86, 114, 79)}
      {/* Tiny pink 'Y' bunny nose */}
      <path d="M 96 87 L 104 87 L 100 91 Z" fill="#f2a7ab" />
      <path d="M 100 91 L 100 95 M 95 96 Q 97.5 99 100 95 Q 102.5 99 105 96" fill="none" stroke={LINE} strokeWidth="1.8" strokeLinecap="round" />
      {renderAccessories(108, 49)}
    </g>
  );

  // --- SPECIES 7: Husky Tuyết (husky) ---
  const renderHusky = () => (
    <g>
      {renderShadow(48, 9, 165)}
      {/* Fluffy curved Husky tail */}
      <g className="animate-zone-pet-tail" style={{ transformOrigin: '128px 138px' }}>
        <path
          d="M 128 138 C 158 130 164 96 146 86 C 136 82 128 96 136 106"
          fill="#8d99a6"
          stroke={LINE}
          strokeWidth="2.1"
        />
        <path d="M 146 86 C 156 90 156 108 144 120" fill="#fbfcfd" opacity="0.88" />
      </g>
      {/* Body */}
      <ellipse cx="100" cy="133" rx="37" ry="30" fill="#8d99a6" stroke={LINE} strokeWidth="2.1" />
      <ellipse cx="100" cy="139" rx="23" ry="22" fill="#fbfcfd" />
      {/* Paws */}
      <ellipse cx="83" cy="160" rx="10" ry="7" fill="#fbfcfd" stroke={LINE} strokeWidth="2" />
      <ellipse cx="117" cy="160" rx="10" ry="7" fill="#fbfcfd" stroke={LINE} strokeWidth="2" />
      {/* Tall wolf-like ears */}
      <path d="M 67 66 L 61 30 L 89 51 Z" fill="#6d7885" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 69 57 L 66 40 L 82 52 Z" fill="#e5d7d5" />
      <path d="M 133 66 L 139 30 L 111 51 Z" fill="#6d7885" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 131 57 L 134 40 L 118 52 Z" fill="#e5d7d5" />
      {/* Husky head */}
      <ellipse cx="100" cy="80" rx="39" ry="31" fill="#6d7885" stroke={LINE} strokeWidth="2.1" />
      {/* Signature white facial mask & forehead flame */}
      <path
        d="M 100 52 C 103 60 107 65 113 66 C 127 66 136 76 136 88 C 136 103 121 111 100 111 C 79 111 64 103 64 88 C 64 76 73 66 87 66 C 93 65 97 60 100 52 Z"
        fill="#fbfcfd"
      />
      {/* Cute grey eyebrows */}
      <path d="M 81 66 Q 86 62 91 66" fill="none" stroke="#5b6673" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 109 66 Q 114 62 119 66" fill="none" stroke="#5b6673" strokeWidth="2.4" strokeLinecap="round" />
      {renderBlush(73, 127, 89)}
      {/* Bright blue playful eyes */}
      {isHappy || isStartled ? (
        renderEyes(85, 115, 77)
      ) : (
        <g className="animate-pet-blink">
          <circle cx="85" cy="77" r="4.9" fill="#5da9cc" stroke="#475569" strokeWidth="1.2" />
          <circle cx="85" cy="77" r="2.2" fill="#2c3e50" />
          <circle cx="83.4" cy="75.4" r="1.4" fill="#fff" />
          <circle cx="115" cy="77" r="4.9" fill="#5da9cc" stroke="#475569" strokeWidth="1.2" />
          <circle cx="115" cy="77" r="2.2" fill="#2c3e50" />
          <circle cx="113.4" cy="75.4" r="1.4" fill="#fff" />
        </g>
      )}
      <ellipse cx="100" cy="89" rx="5" ry="3.6" fill="#463a35" />
      {/* Playful grin + tiny tongue */}
      <path d="M 91 96 Q 100 104 109 96" fill="none" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
      <path d="M 96 99 C 96 105 104 105 104 99 Z" fill="#f19ca0" stroke={LINE} strokeWidth="1.2" />
      {renderAccessories(108, 48)}
    </g>
  );

  // --- SPECIES 8: Becgie Canh Gác / German Shepherd (shepherd) ---
  const renderShepherd = () => (
    <g>
      {renderShadow(50, 9, 165)}
      {/* Bushy lowered dark-tipped tail */}
      <g className="animate-zone-pet-tail" style={{ transformOrigin: '132px 138px' }}>
        <path
          d="M 132 138 C 160 138 168 118 158 102"
          fill="none"
          stroke={LINE}
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d="M 132 138 C 160 138 168 118 158 102"
          fill="none"
          stroke="#4f4641"
          strokeWidth="9.5"
          strokeLinecap="round"
        />
      </g>
      {/* Tan body with iconic black saddle coat */}
      <ellipse cx="100" cy="133" rx="38" ry="30" fill="#c98e4c" stroke={LINE} strokeWidth="2.1" />
      <path
        d="M 105 108 C 127 112 138 126 136 142 C 124 146 108 140 104 126 Z"
        fill="#4f4641"
        opacity="0.92"
      />
      <ellipse cx="94" cy="141" rx="18" ry="18" fill="#eac699" opacity="0.85" />
      {/* Tan sturdy paws */}
      <ellipse cx="83" cy="160" rx="10" ry="7" fill="#d9a366" stroke={LINE} strokeWidth="2" />
      <ellipse cx="117" cy="160" rx="10" ry="7" fill="#d9a366" stroke={LINE} strokeWidth="2" />
      {/* Tall pointed erect Shepherd ears */}
      <path d="M 68 64 L 58 19 L 89 48 Z" fill="#4f4641" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 70 55 L 64 31 L 82 49 Z" fill="#c98e4c" opacity="0.88" />
      <path d="M 132 64 L 142 19 L 111 48 Z" fill="#4f4641" stroke={LINE} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M 130 55 L 136 31 L 118 49 Z" fill="#c98e4c" opacity="0.88" />
      {/* Shepherd head */}
      <ellipse cx="100" cy="79" rx="37" ry="30" fill="#c98e4c" stroke={LINE} strokeWidth="2.1" />
      {/* Dark forehead V-mask */}
      <path
        d="M 72 56 C 85 48 115 48 128 56 C 124 68 112 72 100 66 C 88 72 76 68 72 56 Z"
        fill="#4f4641"
        opacity="0.9"
      />
      {/* Characteristic slightly elongated darker snout */}
      <ellipse cx="100" cy="94" rx="19" ry="15" fill="#594e48" stroke={LINE} strokeWidth="1.9" />
      <ellipse cx="100" cy="98" rx="12" ry="8" fill="#d9a366" opacity="0.55" />
      {renderBlush(73, 127, 86)}
      {renderEyes(85, 115, 74)}
      <ellipse cx="100" cy="87" rx="5.6" ry="3.8" fill="#3a2f2a" />
      <path d="M 100 91 L 100 96 M 93 97 Q 100 102 107 97" fill="none" stroke="#fff5e6" strokeWidth="1.7" strokeLinecap="round" opacity="0.85" />
      {renderAccessories(109, 46)}
    </g>
  );

  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 200 180"
      className={`overflow-visible drop-shadow-[0_6px_10px_rgba(122,84,62,0.16)] ${className}`}
      aria-label={breed.name}
    >
      <g className={wrapperAnim}>
        {id === 'yellow_dog' && renderShiba()}
        {id === 'corgi' && renderCorgi()}
        {id === 'poodle' && renderPoodle()}
        {id === 'calico_cat' && renderCalico()}
        {id === 'british_shorthair' && renderBritishShorthair()}
        {id === 'lop_bunny' && renderLopBunny()}
        {id === 'husky' && renderHusky()}
        {id === 'shepherd' && renderShepherd()}
        {!['yellow_dog', 'corgi', 'poodle', 'calico_cat', 'british_shorthair', 'lop_bunny', 'husky', 'shepherd'].includes(id) &&
          renderShiba()}
        {renderSparkles()}
      </g>
    </svg>
  );
};
