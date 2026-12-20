import React, { useEffect, useState } from 'react';
import { BarnZoneId, FarmAnimal, FeedTypeId } from '../types/game';
import {
  ANIMALS_CONFIG,
  BARN_ZONES_CONFIG,
  FEEDS_CONFIG,
  RARITY_BADGES,
  calculateAnimalSellPrice,
  getAnimalMaxHarvests,
  getBarnZoneForAnimal,
  getRequiredFeedForAnimal,
} from '../data/gameConfig';
import { soundService } from '../services/sound';
import { QuickFeedShopModal } from './QuickFeedShopModal';
import { ArrowLeft, Coins, Gem, Utensils, Gift, Sparkles, Plus, Clock, X, AlertCircle } from 'lucide-react';

interface AnimalsModalProps {
  animals: FarmAnimal[];
  feedInventory: Record<string, number>;
  playerCoins?: number;
  playerGems?: number;
  playerLevel?: number;
  onFeedAnimal: (id: string) => boolean;
  onCollectAnimal: (id: string) => {
    produceName: string;
    icon: string;
    count: number;
    xp: number;
    retired: boolean;
    animalName: string;
    harvestCount: number;
    maxHarvests: number;
  } | null;
  onBuyAnimal?: (animalId: string) => boolean;
  onSellAnimal?: (id: string) => {
    ok: boolean;
    name?: string;
    refund?: number;
    buyPrice?: number;
    loss?: number;
    remainingHarvests?: number;
    maxHarvests?: number;
    reason?: string;
  };
  onBuyFeed: (
    feedId: FeedTypeId | string,
    payWith: 'coins' | 'gems'
  ) => { ok: boolean; added: number; name?: string; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

// Soft Digital Cartoon 2.5D animal sprites with colored outlines, gradients & top-down highlights
const DetailedAnimalSVG: React.FC<{ animalId: string; flip?: boolean; hungry?: boolean }> = ({
  animalId,
  flip = false,
  hungry = false,
}) => {
  const dir = flip ? -1 : 1;
  switch (animalId) {
    case 'chicken':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Soft legs */}
          <path d="M-11 -2 L-13 -16 M-11 -2 L-17 1 M-11 -2 L-6 2 M11 -2 L9 -16 M11 -2 L5 2 M11 -2 L16 1" stroke="#e28d2b" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Tail feathers */}
          <path d="M-26 -28 C-46 -39 -50 -57 -34 -49 C-41 -60 -25 -61 -20 -43" fill="url(#softCreamBody)" stroke="#c7a77b" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Plump shaded body */}
          <ellipse cx="-2" cy="-28" rx="30" ry="23" fill="url(#softCreamBody)" stroke="#c7a77b" strokeWidth="2.1" />
          <ellipse cx="-6" cy="-37" rx="18" ry="8" fill="#ffffff" opacity="0.55" />
          {/* Wing */}
          <g className="animate-zone-wing">
            <path d="M-16 -29 C-5 -40 12 -33 7 -18 C-4 -12 -14 -18 -16 -29 Z" fill="url(#softWarmWing)" stroke="#c59952" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M-10 -25 C-3 -28 3 -25 1 -20" stroke="#d9aa62" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </g>
          {/* Head */}
          <circle cx="20" cy="-48" r="17.5" fill="url(#softCreamBody)" stroke="#c7a77b" strokeWidth="2" />
          {/* Red comb */}
          <path d="M12 -64 C10 -78 21 -80 23 -68 C27 -78 35 -70 28 -58" fill="url(#softRedComb)" stroke="#b84a45" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Wattle */}
          <ellipse cx="32" cy="-39" rx="4.2" ry="5.6" fill="#ec6259" stroke="#b84a45" strokeWidth="1.3" />
          {/* Beak */}
          <polygon points="35,-50 49,-45 35,-41" fill="url(#softBeakGrad)" stroke="#c57428" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Rosy cheek */}
          <ellipse cx="26" cy="-42" rx="4.8" ry="2.8" fill="#f9a8a8" opacity="0.55" />
          {/* Eye */}
          {hungry ? (
            <path d="M23 -50 Q27 -46 31 -50" stroke="#6f523b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="27" cy="-50" r="3.4" fill="#3a281d" />
              <circle cx="28.1" cy="-51.3" r="1.3" fill="#fff" />
              <circle cx="25.8" cy="-48.8" r="0.6" fill="#fff" opacity="0.7" />
            </>
          )}
        </g>
      );
    case 'bantam':
      return (
        <g transform={`scale(${dir * 0.95}, 0.95)`}>
          <path d="M-10 -2 L-11 -16 M11 -2 L10 -16 M-15 1 H-5 M5 1 H15" stroke="#c87b2d" strokeWidth="3.6" strokeLinecap="round" />
          {/* Glossy teal-indigo tail */}
          <path d="M-24 -31 C-51 -46 -56 -70 -31 -55 C-44 -74 -23 -78 -15 -45" fill="url(#softBantamTail)" stroke="#3b4c63" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M-21 -37 C-39 -49 -38 -62 -25 -52" fill="none" stroke="#8be0ff" strokeWidth="1.9" opacity="0.55" strokeLinecap="round" />
          {/* Golden-chestnut body */}
          <ellipse cx="-1" cy="-28" rx="26" ry="21" fill="url(#softBantamBody)" stroke="#b36c2e" strokeWidth="2" />
          <ellipse cx="-5" cy="-36" rx="14" ry="6.5" fill="#fff2b2" opacity="0.5" />
          {/* Wing */}
          <g className="animate-zone-wing">
            <path d="M-14 -28 C-4 -39 11 -33 6 -18 C-2 -14 -11 -18 -14 -28 Z" fill="#fbd25a" stroke="#b97b25" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
          {/* Head */}
          <circle cx="19" cy="-47" r="16.2" fill="url(#softGoldHead)" stroke="#b97b25" strokeWidth="1.9" />
          <path d="M11 -62 C10 -76 20 -78 23 -66 C27 -76 34 -68 27 -57" fill="url(#softRedComb)" stroke="#b84a45" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="34,-49 47,-44 33,-40" fill="url(#softBeakGrad)" stroke="#b8651f" strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="24" cy="-42" rx="4.2" ry="2.4" fill="#fca5a5" opacity="0.55" />
          {hungry ? (
            <path d="M21 -49 Q25 -46 29 -49" stroke="#5b3a24" strokeWidth="2" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="25" cy="-49" r="3.2" fill="#3a281d" />
              <circle cx="26" cy="-50.3" r="1.2" fill="#fff" />
            </>
          )}
        </g>
      );
    case 'black_chicken':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Dark slate legs */}
          <path d="M-11 -2 L-13 -16 M-11 -2 L-17 1 M-11 -2 L-6 2 M11 -2 L9 -16 M11 -2 L5 2 M11 -2 L16 1" stroke="#535059" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Silky charcoal feathered tail */}
          <path d="M-25 -28 C-48 -42 -52 -62 -32 -52 C-42 -66 -22 -66 -18 -42" fill="url(#softSilkieBody)" stroke="#2c2933" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M-22 -34 C-36 -45 -35 -55 -24 -48" fill="none" stroke="#9ea6cf" strokeWidth="1.5" opacity="0.55" strokeLinecap="round" />
          {/* Plump silky charcoal body */}
          <ellipse cx="-2" cy="-28" rx="30" ry="23" fill="url(#softSilkieBody)" stroke="#2c2933" strokeWidth="2.1" />
          <ellipse cx="-6" cy="-37" rx="18" ry="7.5" fill="#9ea6cf" opacity="0.28" />
          {/* Wing */}
          <g className="animate-zone-wing">
            <path d="M-16 -29 C-5 -40 12 -33 7 -18 C-4 -12 -14 -18 -16 -29 Z" fill="#464252" stroke="#2c2933" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M-10 -25 C-3 -28 3 -25 1 -20" stroke="#78728c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </g>
          {/* Head */}
          <circle cx="20" cy="-48" r="17.5" fill="url(#softSilkieBody)" stroke="#2c2933" strokeWidth="2" />
          {/* Deep plum-red silkie crest & comb */}
          <path d="M11 -63 C10 -77 21 -79 23 -67 C27 -77 35 -69 28 -58" fill="url(#softPlumComb)" stroke="#5c2130" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Soft golden-black beak */}
          <polygon points="35,-50 49,-45 35,-41" fill="url(#softBeakGrad)" stroke="#9e6220" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Rosy cheek */}
          <ellipse cx="26" cy="-42" rx="4.5" ry="2.6" fill="#d97a99" opacity="0.52" />
          {/* Sparkling amber-dark eye */}
          {hungry ? (
            <path d="M23 -50 Q27 -46 31 -50" stroke="#e2d9ef" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="27" cy="-50" r="3.4" fill="#18131f" />
              <circle cx="28.1" cy="-51.3" r="1.4" fill="#ffe89c" />
              <circle cx="25.8" cy="-48.8" r="0.6" fill="#fff" opacity="0.8" />
            </>
          )}
        </g>
      );
    case 'duck':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-10 -2 V-13 M11 -2 V-13" stroke="#e98434" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="-10" cy="0" rx="9" ry="4" fill="#ffa955" stroke="#c87028" strokeWidth="1.4" />
          <ellipse cx="12" cy="0" rx="9" ry="4" fill="#ffa955" stroke="#c87028" strokeWidth="1.4" />
          <ellipse cx="-2" cy="-26" rx="32" ry="22" fill="url(#softDuckBody)" stroke="#cbb05a" strokeWidth="2.1" />
          <ellipse cx="-6" cy="-35" rx="18" ry="7.5" fill="#fff" opacity="0.58" />
          <g className="animate-zone-wing">
            <path d="M-18 -27 C-6 -38 14 -33 8 -18 C-4 -12 -16 -18 -18 -27 Z" fill="#ffe983" stroke="#ccb048" strokeWidth="1.7" />
          </g>
          <circle cx="22" cy="-46" r="17.2" fill="url(#softDuckBody)" stroke="#cbb05a" strokeWidth="2" />
          <path d="M17 -62 C19 -70 27 -68 24 -61" fill="#ffe983" stroke="#c5a13d" strokeWidth="1.5" />
          <ellipse cx="42" cy="-43" rx="13" ry="6.8" fill="url(#softBeakGrad)" stroke="#c77125" strokeWidth="1.6" />
          <ellipse cx="26" cy="-41" rx="4.5" ry="2.4" fill="#fda4af" opacity="0.6" />
          {hungry ? (
            <path d="M23 -49 Q27 -46 31 -49" stroke="#6f523b" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="27" cy="-49" r="3.2" fill="#3a281d" />
              <circle cx="28" cy="-50.3" r="1.2" fill="#fff" />
            </>
          )}
        </g>
      );
    case 'goose':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Taller orange legs & webbed feet */}
          <path d="M-11 -2 V-16 M11 -2 V-16" stroke="#ea7f2e" strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="-10" cy="0" rx="10" ry="4" fill="#ff9e4a" stroke="#c0601e" strokeWidth="1.4" />
          <ellipse cx="12" cy="0" rx="10" ry="4" fill="#ff9e4a" stroke="#c0601e" strokeWidth="1.4" />
          {/* Upright tail feathers */}
          <path d="M-28 -30 L-44 -42 L-31 -40 L-36 -50 L-20 -37 Z" fill="url(#softWhiteFur)" stroke="#b8c4d1" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Plump regal body */}
          <ellipse cx="-4" cy="-28" rx="34" ry="22" fill="url(#softWhiteFur)" stroke="#b8c4d1" strokeWidth="2.1" />
          <ellipse cx="-8" cy="-37" rx="19" ry="7.5" fill="#fff" opacity="0.72" />
          {/* Wing */}
          <g className="animate-zone-wing">
            <path d="M-20 -29 C-7 -41 13 -35 7 -19 C-5 -13 -17 -19 -20 -29 Z" fill="#f0f4f8" stroke="#b8c4d1" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M-12 -25 C-4 -29 3 -25 0 -20" stroke="#cbd5e1" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </g>
          {/* Tall graceful curved neck */}
          <path d="M14 -34 C24 -42 26 -58 23 -68 L36 -66 C39 -52 38 -34 24 -22 Z" fill="url(#softWhiteFur)" stroke="#b8c4d1" strokeWidth="2" strokeLinejoin="round" />
          {/* Small elegant head */}
          <circle cx="30" cy="-68" r="13.5" fill="url(#softWhiteFur)" stroke="#b8c4d1" strokeWidth="2" />
          {/* Signature orange knobbed bill */}
          <circle cx="40" cy="-73" r="4.2" fill="#f58025" stroke="#b85414" strokeWidth="1.3" />
          <path d="M40 -70 L56 -66 Q58 -63 54 -61 L39 -62 Z" fill="url(#softBeakGrad)" stroke="#b85414" strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="-63" rx="3.8" ry="2" fill="#fca5a5" opacity="0.52" />
          {hungry ? (
            <path d="M29 -70 Q33 -67 36 -70" stroke="#64748b" strokeWidth="2" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="33" cy="-70" r="2.8" fill="#2c3340" />
              <circle cx="33.9" cy="-71" r="1.1" fill="#fff" />
            </>
          )}
        </g>
      );
    case 'rabbit':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Soft bunny ears */}
          <g>
            <ellipse cx="11" cy="-76" rx="7.6" ry="22" fill="url(#softWhiteFur)" stroke="#cbb7b2" strokeWidth="1.8" transform="rotate(-14 11 -76)" />
            <ellipse cx="11" cy="-76" rx="3.6" ry="14.5" fill="#fbc2ca" transform="rotate(-14 11 -76)" />
            <ellipse cx="25" cy="-76" rx="7.6" ry="22" fill="url(#softWhiteFur)" stroke="#cbb7b2" strokeWidth="1.8" transform="rotate(10 25 -76)" />
            <ellipse cx="25" cy="-76" rx="3.6" ry="14.5" fill="#fbc2ca" transform="rotate(10 25 -76)" />
          </g>
          {/* Fluffy cotton tail */}
          <circle cx="-28" cy="-22" r="11" fill="url(#softWhiteFur)" stroke="#cbb7b2" strokeWidth="1.8" />
          {/* Body */}
          <ellipse cx="-2" cy="-24" rx="26" ry="22" fill="url(#softWhiteFur)" stroke="#cbb7b2" strokeWidth="2" />
          <ellipse cx="-6" cy="-34" rx="14" ry="7" fill="#ffffff" opacity="0.8" />
          <ellipse cx="2" cy="-16" rx="16" ry="10" fill="#f3eeec" opacity="0.7" />
          {/* Paws */}
          <ellipse cx="12" cy="-3" rx="9" ry="5" fill="#fffdfd" stroke="#cbb7b2" strokeWidth="1.6" />
          <ellipse cx="-14" cy="-3" rx="10" ry="5.5" fill="#fffdfd" stroke="#cbb7b2" strokeWidth="1.6" />
          {/* Head */}
          <circle cx="19" cy="-46" r="19" fill="url(#softWhiteFur)" stroke="#cbb7b2" strokeWidth="2" />
          <ellipse cx="26" cy="-41" rx="5" ry="3" fill="#fbcfe8" opacity="0.72" />
          <circle cx="35" cy="-43" r="3.6" fill="#f48ca1" stroke="#c96b7f" strokeWidth="1" />
          {hungry ? (
            <path d="M21 -49 Q25 -46 29 -49" stroke="#6f523b" strokeWidth="2" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="25" cy="-49" r="3.4" fill="#3a281d" />
              <circle cx="26.1" cy="-50.3" r="1.3" fill="#fff" />
              <circle cx="24" cy="-47.8" r="0.6" fill="#fff" opacity="0.7" />
            </>
          )}
        </g>
      );
    case 'lop_rabbit':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Fluffy dove-grey cotton tail */}
          <circle cx="-27" cy="-22" r="10.5" fill="url(#softLopGrey)" stroke="#888e99" strokeWidth="1.8" />
          {/* Back ear drooping softly */}
          <path d="M12 -52 C0 -46 -4 -26 4 -18 C11 -12 18 -26 16 -46 Z" fill="#9ea4b0" stroke="#767c87" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Body */}
          <ellipse cx="-2" cy="-24" rx="26" ry="21.5" fill="url(#softLopGrey)" stroke="#888e99" strokeWidth="2" />
          {/* Cream belly */}
          <ellipse cx="4" cy="-16" rx="15" ry="10.5" fill="#f8f6f2" opacity="0.88" />
          <ellipse cx="-6" cy="-34" rx="14" ry="6.5" fill="#eef1f5" opacity="0.55" />
          {/* Soft paws */}
          <ellipse cx="12" cy="-3" rx="9" ry="5" fill="#f3f4f6" stroke="#888e99" strokeWidth="1.6" />
          <ellipse cx="-14" cy="-3" rx="10" ry="5.5" fill="#e5e7eb" stroke="#888e99" strokeWidth="1.6" />
          {/* Round fluffy head */}
          <circle cx="19" cy="-45" r="19" fill="url(#softLopGrey)" stroke="#888e99" strokeWidth="2" />
          {/* Signature long drooping floppy front ear */}
          <path d="M22 -52 C14 -42 10 -20 18 -14 C25 -9 31 -22 27 -46 Z" fill="url(#softLopEar)" stroke="#767c87" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M20 -40 C17 -30 17 -22 20 -19" stroke="#e8b8c4" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" fill="none" />
          {/* Sweet cheek & pink nose */}
          <ellipse cx="29" cy="-40" rx="4.8" ry="2.8" fill="#f9bfd0" opacity="0.72" />
          <circle cx="36" cy="-42" r="3.6" fill="#ee91a6" stroke="#c36b80" strokeWidth="1" />
          {hungry ? (
            <path d="M24 -48 Q28 -45 32 -48" stroke="#535761" strokeWidth="2" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="28" cy="-48" r="3.4" fill="#312c36" />
              <circle cx="29.1" cy="-49.3" r="1.3" fill="#fff" />
              <circle cx="27" cy="-46.8" r="0.6" fill="#fff" opacity="0.7" />
            </>
          )}
        </g>
      );
    case 'pig':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Curly tail */}
          <path d="M-36 -30 C-48 -32 -46 -46 -38 -42 C-34 -40 -36 -34 -41 -36" fill="none" stroke="#e480ab" strokeWidth="3.2" strokeLinecap="round" />
          {/* Chubby legs */}
          <rect x="-24" y="-16" width="10.5" height="17" rx="4.5" fill="#f4a4c6" stroke="#c76e93" strokeWidth="1.7" />
          <rect x="-6" y="-15" width="10.5" height="16" rx="4.5" fill="#f8bfd7" stroke="#c76e93" strokeWidth="1.7" />
          <rect x="10" y="-15" width="10.5" height="16" rx="4.5" fill="#f8bfd7" stroke="#c76e93" strokeWidth="1.7" />
          {/* Body */}
          <ellipse cx="-2" cy="-30" rx="36" ry="25" fill="url(#softPigBody)" stroke="#cf789c" strokeWidth="2.1" />
          <ellipse cx="-8" cy="-43" rx="20" ry="8" fill="#ffffff" opacity="0.45" />
          {/* Head */}
          <circle cx="25" cy="-40" r="20" fill="url(#softPigBody)" stroke="#cf789c" strokeWidth="2" />
          {/* Floppy ears */}
          <path d="M10 -52 C3 -62 6 -72 19 -60 Z" fill="#f29cc0" stroke="#c76e93" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M27 -56 C33 -68 42 -66 37 -48 Z" fill="#f29cc0" stroke="#c76e93" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Soft glossy snout */}
          <ellipse cx="41" cy="-36" rx="11.5" ry="8.2" fill="#f4a2c5" stroke="#c76e93" strokeWidth="1.6" />
          <ellipse cx="38" cy="-36.5" rx="2" ry="2.6" fill="#9a4b6c" />
          <ellipse cx="44" cy="-36.5" rx="2" ry="2.6" fill="#9a4b6c" />
          <ellipse cx="30" cy="-39" rx="4" ry="2.2" fill="#fb7185" opacity="0.42" />
          {hungry ? (
            <path d="M26 -46 Q30 -43 34 -46" stroke="#6d3a4e" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="30" cy="-46" r="3.2" fill="#3a242c" />
              <circle cx="31.1" cy="-47.2" r="1.2" fill="#fff" />
            </>
          )}
        </g>
      );
    case 'mini_boar':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Short jaunty tufted tail */}
          <path d="M-36 -30 Q-48 -36 -46 -44" stroke="#634028" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <circle cx="-46" cy="-45" r="4" fill="#4f311c" />
          {/* Sturdy legs with hooves */}
          <rect x="-24" y="-16" width="10.5" height="17" rx="4" fill="#7d5336" stroke="#52331f" strokeWidth="1.7" />
          <rect x="-6" y="-15" width="10.5" height="16" rx="4" fill="#916241" stroke="#52331f" strokeWidth="1.7" />
          <rect x="10" y="-15" width="10.5" height="16" rx="4" fill="#916241" stroke="#52331f" strokeWidth="1.7" />
          {/* Chestnut-brown body */}
          <ellipse cx="-2" cy="-30" rx="35" ry="24.5" fill="url(#softBoarBody)" stroke="#593620" strokeWidth="2.1" />
          {/* Cute lighter boar racing stripes */}
          <path d="M-24 -36 Q-4 -42 14 -36" stroke="#d9a87e" strokeWidth="4.2" strokeLinecap="round" opacity="0.62" fill="none" />
          <path d="M-26 -28 Q-4 -33 12 -28" stroke="#c99568" strokeWidth="3.6" strokeLinecap="round" opacity="0.58" fill="none" />
          {/* Dark fuzzy crest tuft */}
          <path d="M-12 -52 L-6 -61 L2 -54 L9 -63 L16 -53 Z" fill="#5b3922" stroke="#422614" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Head */}
          <circle cx="25" cy="-40" r="19.5" fill="url(#softBoarBody)" stroke="#593620" strokeWidth="2" />
          {/* Perky ears */}
          <path d="M12 -53 C7 -65 11 -71 21 -58 Z" fill="#7a4e32" stroke="#52331f" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M28 -55 C34 -68 42 -64 37 -48 Z" fill="#7a4e32" stroke="#52331f" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Snout */}
          <ellipse cx="42" cy="-35" rx="11.5" ry="8" fill="#c98b78" stroke="#7d4a3a" strokeWidth="1.6" />
          <ellipse cx="39" cy="-35.5" rx="2" ry="2.5" fill="#5c3127" />
          <ellipse cx="45" cy="-35.5" rx="2" ry="2.5" fill="#5c3127" />
          {/* Cute tiny ivory tusks */}
          <path d="M38 -29 Q46 -26 49 -36" fill="none" stroke="#fff9e6" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M38 -29 Q46 -26 49 -36" fill="none" stroke="#c9a87e" strokeWidth="1.1" strokeLinecap="round" />
          {hungry ? (
            <path d="M26 -46 Q30 -43 34 -46" stroke="#3b2214" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="30" cy="-46" r="3.2" fill="#291a10" />
              <circle cx="31.1" cy="-47.2" r="1.2" fill="#fff" />
            </>
          )}
        </g>
      );
    case 'sheep':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <rect x="-21" y="-16" width="9" height="17" rx="3.5" fill="#6f6560" stroke="#4f4641" strokeWidth="1.5" />
          <rect x="-4" y="-16" width="9" height="17" rx="3.5" fill="#6f6560" stroke="#4f4641" strokeWidth="1.5" />
          <rect x="12" y="-16" width="9" height="17" rx="3.5" fill="#6f6560" stroke="#4f4641" strokeWidth="1.5" />
          {/* Soft layered cloud wool */}
          <circle cx="-20" cy="-34" r="20" fill="url(#softWoolGrad)" stroke="#cfc9bf" strokeWidth="1.8" />
          <circle cx="2" cy="-40" r="24" fill="url(#softWoolGrad)" stroke="#cfc9bf" strokeWidth="1.8" />
          <circle cx="16" cy="-30" r="18" fill="url(#softWoolGrad)" stroke="#cfc9bf" strokeWidth="1.8" />
          <circle cx="-4" cy="-26" r="20" fill="url(#softWoolGrad)" />
          <ellipse cx="-2" cy="-48" rx="18" ry="8" fill="#ffffff" opacity="0.7" />
          {/* Soft taupe face */}
          <ellipse cx="29" cy="-40" rx="14.8" ry="16.5" fill="url(#softSheepFace)" stroke="#534944" strokeWidth="1.8" />
          <ellipse cx="18" cy="-44" rx="7" ry="4" fill="#7d726c" stroke="#534944" strokeWidth="1.3" transform="rotate(-25 18 -44)" />
          <ellipse cx="30" cy="-34" rx="3.5" ry="2" fill="#f9a8a8" opacity="0.45" />
          <circle cx="34" cy="-43" r="3.4" fill="#ffffff" />
          <circle cx="34.9" cy="-43" r="1.7" fill="#2d241f" />
          <circle cx="35.4" cy="-43.9" r="0.7" fill="#fff" />
          {/* Fluffy tuft */}
          <circle cx="21" cy="-54" r="10" fill="url(#softWoolGrad)" stroke="#cfc9bf" strokeWidth="1.6" />
        </g>
      );
    case 'cow':
      return (
        <g transform={`scale(${dir}, 1)`}>
          <path d="M-40 -36 Q-54 -28 -50 -14" stroke="#6d5d52" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <ellipse cx="-50" cy="-12" rx="4.5" ry="6.8" fill="#594a40" />
          <rect x="-28" y="-20" width="11" height="21" rx="4" fill="#fffdf9" stroke="#9e9082" strokeWidth="1.6" />
          <rect x="-10" y="-20" width="11" height="21" rx="4" fill="#fffdf9" stroke="#9e9082" strokeWidth="1.6" />
          <rect x="10" y="-20" width="11" height="21" rx="4" fill="#fffdf9" stroke="#9e9082" strokeWidth="1.6" />
          <rect x="-28" y="-6" width="11" height="6.5" rx="2" fill="#6b5c52" />
          <rect x="10" y="-6" width="11" height="6.5" rx="2" fill="#6b5c52" />
          {/* Soft cream-white body */}
          <ellipse cx="-2" cy="-36" rx="42" ry="27" fill="url(#softWhiteFur)" stroke="#b3a698" strokeWidth="2.2" />
          <ellipse cx="-10" cy="-50" rx="24" ry="8" fill="#fff" opacity="0.72" />
          {/* Warm cocoa spots */}
          <ellipse cx="-18" cy="-42" rx="13" ry="9" fill="#5b4d44" opacity="0.9" />
          <ellipse cx="6" cy="-26" rx="10" ry="7.5" fill="#5b4d44" opacity="0.88" />
          {/* Udder */}
          <ellipse cx="-4" cy="-12" rx="10" ry="6" fill="#fbcfe8" stroke="#d489aa" strokeWidth="1.5" />
          {/* Rounded gentle head */}
          <rect x="20" y="-66" width="32" height="34" rx="13" fill="url(#softWhiteFur)" stroke="#b3a698" strokeWidth="2.1" />
          {/* Soft butter horns */}
          <path d="M24 -66 Q18 -75 17 -79" stroke="#f0c965" strokeWidth="5.2" strokeLinecap="round" fill="none" />
          <path d="M46 -66 Q52 -75 53 -79" stroke="#f0c965" strokeWidth="5.2" strokeLinecap="round" fill="none" />
          {/* Ears */}
          <ellipse cx="16" cy="-58" rx="9" ry="5" fill="#5b4d44" transform="rotate(-18 16 -58)" />
          <ellipse cx="56" cy="-58" rx="9" ry="5" fill="#5b4d44" transform="rotate(18 56 -58)" />
          {/* Soft pink muzzle */}
          <ellipse cx="38" cy="-41" rx="14" ry="9" fill="#fbd2e2" stroke="#d295ae" strokeWidth="1.6" />
          <circle cx="33" cy="-41" r="2" fill="#9a526e" />
          <circle cx="43" cy="-41" r="2" fill="#9a526e" />
          {/* Glossy eyes */}
          <circle cx="30" cy="-53" r="3.4" fill="#322620" />
          <circle cx="44" cy="-53" r="3.4" fill="#322620" />
          <circle cx="31.1" cy="-54.3" r="1.3" fill="#fff" />
          <circle cx="45.1" cy="-54.3" r="1.3" fill="#fff" />
          {/* Golden cow bell */}
          <circle cx="24" cy="-28" r="6" fill="url(#softGoldBell)" stroke="#b47e1d" strokeWidth="1.5" />
          <ellipse cx="22.5" cy="-29.5" rx="2" ry="1.2" fill="#fff9c4" opacity="0.85" />
        </g>
      );
    case 'golden_cow':
      return (
        <g transform={`scale(${dir}, 1)`}>
          {/* Tail */}
          <path d="M-40 -36 Q-54 -28 -50 -14" stroke="#b57d24" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <ellipse cx="-50" cy="-12" rx="4.6" ry="6.8" fill="#8f5c14" />
          {/* Honey-gold legs with cream hooves */}
          <rect x="-28" y="-20" width="11" height="21" rx="4" fill="#f5c663" stroke="#b57d24" strokeWidth="1.6" />
          <rect x="-10" y="-20" width="11" height="21" rx="4" fill="#ffe194" stroke="#b57d24" strokeWidth="1.6" />
          <rect x="10" y="-20" width="11" height="21" rx="4" fill="#ffe194" stroke="#b57d24" strokeWidth="1.6" />
          <rect x="-28" y="-6" width="11" height="6.5" rx="2" fill="#8c5a18" />
          <rect x="10" y="-6" width="11" height="6.5" rx="2" fill="#8c5a18" />
          {/* Warm glowing honey-gold body */}
          <ellipse cx="-2" cy="-36" rx="42" ry="27" fill="url(#softGoldenCow)" stroke="#b87e1d" strokeWidth="2.2" />
          <ellipse cx="-10" cy="-50" rx="24" ry="8" fill="#fff9db" opacity="0.72" />
          {/* Soft cream spots */}
          <ellipse cx="-16" cy="-41" rx="12" ry="8.5" fill="#fff6d1" opacity="0.88" />
          <ellipse cx="6" cy="-26" rx="10" ry="7" fill="#fff6d1" opacity="0.85" />
          {/* Udder */}
          <ellipse cx="-4" cy="-12" rx="10" ry="6" fill="#fbcfe8" stroke="#d489aa" strokeWidth="1.5" />
          {/* Gentle noble head */}
          <rect x="20" y="-66" width="32" height="34" rx="13" fill="url(#softGoldenCow)" stroke="#b87e1d" strokeWidth="2.1" />
          {/* Curved ivory horns */}
          <path d="M24 -66 Q16 -77 15 -82" stroke="#fff9e0" strokeWidth="5.4" strokeLinecap="round" fill="none" />
          <path d="M46 -66 Q54 -77 55 -82" stroke="#fff9e0" strokeWidth="5.4" strokeLinecap="round" fill="none" />
          {/* Little golden sparkle star on forehead */}
          <path d="M36 -60 L37.5 -56.5 L41 -55 L37.5 -53.5 L36 -50 L34.5 -53.5 L31 -55 L34.5 -56.5 Z" fill="#fffbeb" opacity="0.9" />
          {/* Ears */}
          <ellipse cx="16" cy="-58" rx="9" ry="5" fill="#d49328" transform="rotate(-18 16 -58)" />
          <ellipse cx="56" cy="-58" rx="9" ry="5" fill="#d49328" transform="rotate(18 56 -58)" />
          {/* Warm peach muzzle */}
          <ellipse cx="38" cy="-41" rx="14" ry="9" fill="#ffe1c4" stroke="#cc8e56" strokeWidth="1.6" />
          <circle cx="33" cy="-41" r="2" fill="#8f532c" />
          <circle cx="43" cy="-41" r="2" fill="#8f532c" />
          {/* Bright eyes */}
          <circle cx="30" cy="-52" r="3.4" fill="#3b2614" />
          <circle cx="44" cy="-52" r="3.4" fill="#3b2614" />
          <circle cx="31.1" cy="-53.3" r="1.3" fill="#fff" />
          <circle cx="45.1" cy="-53.3" r="1.3" fill="#fff" />
          {/* Shiny royal brass bell */}
          <circle cx="24" cy="-28" r="6.8" fill="url(#softGoldBell)" stroke="#9e640b" strokeWidth="1.7" />
          <ellipse cx="22.5" cy="-29.8" rx="2.3" ry="1.3" fill="#ffffff" opacity="0.9" />
        </g>
      );
    default:
      return <circle cx="0" cy="-24" r="22" fill="#fde68a" stroke="#c59944" strokeWidth="2" />;
  }
};

// Shared soft SVG defs for all animal sprites
const SharedAnimalDefs: React.FC = () => (
  <defs>
    <linearGradient id="softCreamBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="68%" stopColor="#fff7e2" />
      <stop offset="100%" stopColor="#eedbb6" />
    </linearGradient>
    <linearGradient id="softWarmWing" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fcebb6" />
      <stop offset="100%" stopColor="#e5be70" />
    </linearGradient>
    <linearGradient id="softRedComb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fb847d" />
      <stop offset="100%" stopColor="#dc4c46" />
    </linearGradient>
    <linearGradient id="softBeakGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#ffc86e" />
      <stop offset="100%" stopColor="#eb8630" />
    </linearGradient>
    <linearGradient id="softBantamBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#f5ae4e" />
      <stop offset="100%" stopColor="#c76e24" />
    </linearGradient>
    <linearGradient id="softBantamTail" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#355275" />
      <stop offset="100%" stopColor="#1f2d42" />
    </linearGradient>
    <linearGradient id="softGoldHead" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffe07d" />
      <stop offset="100%" stopColor="#e69e35" />
    </linearGradient>
    <linearGradient id="softDuckBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fffde0" />
      <stop offset="100%" stopColor="#f6df85" />
    </linearGradient>
    <linearGradient id="softWhiteFur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="72%" stopColor="#fbf8f3" />
      <stop offset="100%" stopColor="#e6ded4" />
    </linearGradient>
    <linearGradient id="softPigBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffe0ec" />
      <stop offset="70%" stopColor="#fac2d8" />
      <stop offset="100%" stopColor="#ec9abb" />
    </linearGradient>
    <linearGradient id="softWoolGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="75%" stopColor="#f7f3eb" />
      <stop offset="100%" stopColor="#dfd8cc" />
    </linearGradient>
    <linearGradient id="softSheepFace" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#7d726c" />
      <stop offset="100%" stopColor="#544b46" />
    </linearGradient>
    <linearGradient id="softGoldBell" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffe77a" />
      <stop offset="100%" stopColor="#dba125" />
    </linearGradient>
    <linearGradient id="softSilkieBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#5a566b" />
      <stop offset="55%" stopColor="#353140" />
      <stop offset="100%" stopColor="#1e1b26" />
    </linearGradient>
    <linearGradient id="softPlumComb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#c74a67" />
      <stop offset="100%" stopColor="#7a243b" />
    </linearGradient>
    <linearGradient id="softLopGrey" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#d5d8de" />
      <stop offset="68%" stopColor="#b4bac4" />
      <stop offset="100%" stopColor="#949aa6" />
    </linearGradient>
    <linearGradient id="softLopEar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#c1c6d1" />
      <stop offset="100%" stopColor="#8d93a1" />
    </linearGradient>
    <linearGradient id="softBoarBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#a87047" />
      <stop offset="65%" stopColor="#7d4f2f" />
      <stop offset="100%" stopColor="#59351e" />
    </linearGradient>
    <linearGradient id="softGoldenCow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fff0a6" />
      <stop offset="52%" stopColor="#f7c852" />
      <stop offset="100%" stopColor="#d49328" />
    </linearGradient>
  </defs>
);

// Scenic SVG backdrop tailored for each of the 4 separate barns (soft Hay Day / ZingMe style)
const BarnBackdropSVG: React.FC<{ zoneId: BarnZoneId }> = ({ zoneId }) => {
  const skyTop = zoneId === 'rabbit' ? '#70cfff' : zoneId === 'pig' ? '#86cfff' : '#65c4ff';
  const hillBack = zoneId === 'poultry' ? '#a6de6a' : zoneId === 'rabbit' ? '#91e37d' : zoneId === 'pig' ? '#97d466' : '#8ed968';
  const grassStart = zoneId === 'rabbit' ? '#7fdc66' : zoneId === 'pig' ? '#8bc95a' : '#82d156';
  const grassEnd = zoneId === 'rabbit' ? '#56b148' : zoneId === 'pig' ? '#5d9b3c' : '#529b38';

  return (
    <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <defs>
        <linearGradient id="barnSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="60%" stopColor="#b8ebff" />
          <stop offset="100%" stopColor="#fff9da" />
        </linearGradient>
        <linearGradient id="barnGrassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={grassStart} />
          <stop offset="55%" stopColor={grassEnd} />
          <stop offset="100%" stopColor="#458531" />
        </linearGradient>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8be" stopOpacity="1" />
          <stop offset="48%" stopColor="#ffe36e" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffe36e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="woodLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d99f62" />
          <stop offset="100%" stopColor="#ae733b" />
        </linearGradient>
        <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a66d37" />
          <stop offset="100%" stopColor="#7a4c24" />
        </linearGradient>
        <linearGradient id="strawRoofGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd769" />
          <stop offset="65%" stopColor="#e2a634" />
          <stop offset="100%" stopColor="#bf8120" />
        </linearGradient>
        <linearGradient id="redBarnRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eb6b56" />
          <stop offset="100%" stopColor="#b84231" />
        </linearGradient>
        <radialGradient id="mudGrad" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#b8895a" />
          <stop offset="68%" stopColor="#8f633e" />
          <stop offset="100%" stopColor="#704a2b" />
        </radialGradient>
        <linearGradient id="waterGradSoft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8de6ff" />
          <stop offset="100%" stopColor="#35a9de" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="1200" height="360" fill="url(#barnSkyGrad)" />
      {/* Warm Sun with soft halo */}
      <circle cx="1010" cy="112" r="110" fill="url(#sunGlow)" />
      <circle cx="1010" cy="112" r="46" fill="#fff6b8" opacity="0.95" />

      {/* Fluffy layered drifting clouds */}
      <g className="animate-cloud-slow" opacity="0.92">
        <ellipse cx="160" cy="108" rx="68" ry="26" fill="#ffffff" />
        <ellipse cx="122" cy="114" rx="44" ry="22" fill="#f0f9ff" />
        <ellipse cx="205" cy="116" rx="40" ry="19" fill="#ffffff" />
        <ellipse cx="160" cy="96" rx="34" ry="16" fill="#fff" opacity="0.85" />
      </g>
      <g className="animate-cloud-med" opacity="0.84" style={{ animationDelay: '-18s' }}>
        <ellipse cx="640" cy="148" rx="58" ry="22" fill="#ffffff" />
        <ellipse cx="604" cy="154" rx="36" ry="17" fill="#f0f9ff" />
        <ellipse cx="678" cy="156" rx="34" ry="16" fill="#ffffff" />
      </g>

      {/* Rolling soft hills (no harsh black outlines) */}
      <path d="M0 326 Q240 228 490 302 T960 278 T1200 318 V430 H0 Z" fill={hillBack} />
      <path d="M0 348 Q310 288 630 340 T1200 326 V450 H0 Z" fill={grassStart} opacity="0.9" />

      {/* Main lush grass floor */}
      <rect y="336" width="1200" height="384" fill="url(#barnGrassGrad)" />

      {/* Sunlit clearing patches */}
      <ellipse cx="600" cy="545" rx="440" ry="135" fill="#d9c08a" opacity={zoneId === 'poultry' ? '0.42' : zoneId === 'pig' ? '0.28' : '0.18'} />
      <ellipse cx="320" cy="485" rx="160" ry="44" fill="#c7f07f" opacity="0.28" />
      <ellipse cx="890" cy="500" rx="150" ry="42" fill="#c7f07f" opacity="0.25" />

      {/* Wooden Fence (color tailored per barn; Rabbit has white picket fence!) */}
      <g>
        {zoneId === 'rabbit' ? (
          <>
            <rect x="0" y="352" width="1200" height="10" fill="#f7efe2" />
            <rect x="0" y="382" width="1200" height="10" fill="#ebdfd0" />
            {Array.from({ length: 24 }, (_, i) => i * 52 + 12).map(px => (
              <g key={px}>
                <rect x={px} y="328" width="22" height="72" rx="3" fill="#fffaf0" stroke="#d5c4ae" strokeWidth="1.4" />
                <polygon points={`${px},330 ${px + 11},317 ${px + 22},330`} fill="#fffaf0" stroke="#d5c4ae" strokeWidth="1.4" />
              </g>
            ))}
          </>
        ) : (
          <>
            <rect x="0" y="348" width="1200" height="13" fill="url(#woodLight)" />
            <rect x="0" y="380" width="1200" height="13" fill="url(#woodDark)" />
            {[40, 160, 280, 400, 520, 640, 760, 880, 1000, 1120].map(px => (
              <g key={px}>
                <ellipse cx={px + 11} cy="404" rx="16" ry="5" fill="rgba(45,65,20,0.22)" />
                <rect x={px} y="322" width="22" height="82" rx="5" fill="url(#woodLight)" stroke="#8b5a2e" strokeWidth="1.6" />
                <line x1={px + 7} y1="328" x2={px + 7} y2="398" stroke="#f0c896" strokeWidth="1.6" opacity="0.45" />
                <polygon points={`${px - 1},324 ${px + 11},310 ${px + 23},324`} fill="#e3ae73" stroke="#8b5a2e" strokeWidth="1.4" />
              </g>
            ))}
          </>
        )}
      </g>

      {/* === ZONE 1: POULTRY COOP (Straw, Nesting Box, Grain Trough) === */}
      {zoneId === 'poultry' && (
        <>
          {/* Cozy Thatched Chicken Coop */}
          <g transform="translate(135, 198)">
            <ellipse cx="145" cy="196" rx="158" ry="26" fill="rgba(40,60,18,0.24)" />
            <rect x="28" y="82" width="232" height="114" rx="10" fill="url(#woodLight)" stroke="#8c5a2e" strokeWidth="2.4" />
            <path d="M62 84 V194 M102 84 V194 M186 84 V194 M226 84 V194" stroke="#996434" strokeWidth="2" opacity="0.32" />
            {/* Small arched doorway */}
            <path d="M114 196 V134 C114 106 174 106 174 134 V196 Z" fill="#633c1b" stroke="#8c5a2e" strokeWidth="2" />
            <polygon points="-4,90 144,-6 292,90" fill="url(#strawRoofGrad)" stroke="#a36b1a" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M46 62 L78 40 M102 60 L132 22 M172 28 L202 62 M214 44 L246 68" stroke="#fff3a8" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
            <circle cx="144" cy="50" r="20" fill="#fff6d6" stroke="#a36b1a" strokeWidth="2.2" />
            <path d="M124 50 H164 M144 30 V70" stroke="#9b6732" strokeWidth="2.4" />
          </g>
          {/* Wooden Egg Nesting Box on Right */}
          <g transform="translate(880, 338)">
            <ellipse cx="95" cy="80" rx="106" ry="18" fill="rgba(40,60,18,0.2)" />
            <rect x="12" y="20" width="166" height="58" rx="8" fill="url(#woodLight)" stroke="#8c5a2e" strokeWidth="2" />
            <ellipse cx="62" cy="24" rx="34" ry="14" fill="#f7d354" />
            <ellipse cx="128" cy="24" rx="34" ry="14" fill="#f7d354" />
            <ellipse cx="56" cy="20" rx="10" ry="12" fill="#fffdf7" stroke="#d5c19c" strokeWidth="1.4" />
            <ellipse cx="70" cy="22" rx="9" ry="11" fill="#fef5dc" stroke="#d5c19c" strokeWidth="1.4" />
            <ellipse cx="126" cy="20" rx="10" ry="12" fill="#fffdf7" stroke="#d5c19c" strokeWidth="1.4" />
          </g>
          {/* Golden Grain Trough */}
          <g transform="translate(96, 468)">
            <ellipse cx="78" cy="48" rx="80" ry="15" fill="rgba(40,60,18,0.22)" />
            <polygon points="10,16 146,16 156,48 0,48" fill="url(#woodDark)" stroke="#6e421d" strokeWidth="2" strokeLinejoin="round" />
            <ellipse cx="78" cy="18" rx="66" ry="13" fill="#ffdf61" stroke="#be881f" strokeWidth="1.6" />
          </g>
          {/* Scattered soft straw tufts */}
          {[{ x: 340, y: 520 }, { x: 760, y: 490 }, { x: 540, y: 610 }, { x: 930, y: 590 }].map((p, i) => (
            <path key={i} d={`M${p.x} ${p.y} l18 -6 M${p.x + 6} ${p.y + 4} l16 2 M${p.x - 4} ${p.y + 2} l14 -9`} stroke="#e8bd4c" strokeWidth="3.2" strokeLinecap="round" opacity="0.65" />
          ))}
        </>
      )}

      {/* === ZONE 2: RABBIT MEADOW (Bunny Hutch & Carrot Basket) === */}
      {zoneId === 'rabbit' && (
        <>
          <g transform="translate(150, 212)">
            <ellipse cx="130" cy="180" rx="142" ry="22" fill="rgba(40,70,22,0.22)" />
            <rect x="28" y="88" width="204" height="92" rx="12" fill="#fffaf0" stroke="#c8b194" strokeWidth="2.4" />
            <path d="M98 180 V128 C98 102 162 102 162 128 V180 Z" fill="#6b4b32" />
            <polygon points="4,94 130,10 256,94" fill="#f698a9" stroke="#c96b7e" strokeWidth="2.4" strokeLinejoin="round" />
            <ellipse cx="130" cy="62" rx="16" ry="16" fill="#fff2f5" stroke="#c96b7e" strokeWidth="2" />
          </g>
          {/* Overflowing Carrot Basket */}
          <g transform="translate(920, 442)">
            <ellipse cx="64" cy="58" rx="68" ry="15" fill="rgba(40,70,22,0.2)" />
            <path d="M8 20 H120 L108 58 H20 Z" fill="#d9a15b" stroke="#99672f" strokeWidth="2" strokeLinejoin="round" />
            <path d="M22 20 Q42 -12 58 20 M48 20 Q72 -18 94 20 M72 20 Q92 -10 108 20" fill="#fb8a36" stroke="#c9631d" strokeWidth="1.6" />
            <path d="M40 0 Q38 -18 30 -24 M46 -2 Q50 -20 56 -24 M74 -2 Q72 -22 66 -26 M82 -2 Q90 -20 96 -22" stroke="#45b349" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        </>
      )}

      {/* === ZONE 3: PIG STY (Clean Glossy Mud Bath & Slop Trough) === */}
      {zoneId === 'pig' && (
        <>
          {/* Cozy Clean Cartoon Mud Pool */}
          <g transform="translate(600, 560)">
            <ellipse cx="0" cy="0" rx="235" ry="74" fill="url(#mudGrad)" opacity="0.72" />
            <ellipse cx="-24" cy="-12" rx="140" ry="38" fill="#c99b6a" opacity="0.32" />
            <ellipse cx="-82" cy="-18" rx="46" ry="10" fill="#fff3e0" opacity="0.28" />
            <ellipse cx="90" cy="18" rx="34" ry="8" fill="#fff3e0" opacity="0.22" />
          </g>
          {/* Wooden Shelter Shed */}
          <g transform="translate(150, 200)">
            <ellipse cx="145" cy="190" rx="150" ry="24" fill="rgba(45,60,20,0.22)" />
            <rect x="28" y="84" width="224" height="106" rx="10" fill="url(#woodLight)" stroke="#855228" strokeWidth="2.4" />
            <polygon points="-2,92 140,12 282,92" fill="url(#woodDark)" stroke="#693e1d" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M98 190 V126 C98 98 182 98 182 126 V190 Z" fill="#5e3a1e" />
          </g>
          {/* Wooden Slop Trough */}
          <g transform="translate(918, 456)">
            <ellipse cx="70" cy="46" rx="74" ry="14" fill="rgba(40,60,18,0.22)" />
            <polygon points="8,14 132,14 142,46 0,46" fill="url(#woodDark)" stroke="#693e1d" strokeWidth="2" strokeLinejoin="round" />
            <ellipse cx="70" cy="16" rx="60" ry="12" fill="#e6ba73" stroke="#a67c37" strokeWidth="1.6" />
          </g>
        </>
      )}

      {/* === ZONE 4: LIVESTOCK PASTURE (Red-Amber Barn, Hay Bales, Water Trough) === */}
      {zoneId === 'livestock' && (
        <>
          <g transform="translate(145, 168)">
            <ellipse cx="152" cy="212" rx="164" ry="26" fill="rgba(40,60,18,0.24)" />
            <rect x="26" y="82" width="252" height="130" rx="10" fill="#d96752" stroke="#993b2a" strokeWidth="2.6" />
            <path d="M62 84 V210 M104 84 V210 M200 84 V210 M242 84 V210" stroke="#ba4e3a" strokeWidth="2" opacity="0.4" />
            <rect x="114" y="114" width="76" height="98" rx="6" fill="#fffaf0" stroke="#993b2a" strokeWidth="2.2" />
            <path d="M116 116 L188 210 M188 116 L116 210" stroke="#d96752" strokeWidth="3.5" opacity="0.7" />
            <polygon points="-10,90 152,-14 314,90" fill="url(#redBarnRoof)" stroke="#8e3123" strokeWidth="2.6" strokeLinejoin="round" />
            <circle cx="152" cy="48" r="22" fill="#fff6d6" stroke="#8e3123" strokeWidth="2.2" />
            <path d="M130 48 H174 M152 26 V70" stroke="#993b2a" strokeWidth="2.6" />
          </g>
          {/* Golden Hay Bales */}
          <g transform="translate(884, 294)">
            <ellipse cx="95" cy="88" rx="110" ry="20" fill="rgba(40,60,18,0.2)" />
            <rect x="10" y="34" width="90" height="50" rx="12" fill="url(#strawRoofGrad)" stroke="#b37b1d" strokeWidth="2" />
            <rect x="92" y="34" width="84" height="50" rx="12" fill="url(#strawRoofGrad)" stroke="#b37b1d" strokeWidth="2" />
            <rect x="46" y="-8" width="94" height="48" rx="12" fill="url(#strawRoofGrad)" stroke="#b37b1d" strokeWidth="2" />
            <path d="M36 34 V84 M78 34 V84 M118 34 V84 M152 34 V84 M74 -8 V40 M112 -8 V40" stroke="#c58c24" strokeWidth="2.4" opacity="0.6" />
          </g>
          {/* Large Cool Water Trough */}
          <g transform="translate(946, 456)">
            <ellipse cx="72" cy="48" rx="76" ry="16" fill="rgba(40,60,18,0.22)" />
            <ellipse cx="72" cy="42" rx="66" ry="18" fill="url(#woodDark)" stroke="#6e421d" strokeWidth="2" />
            <rect x="6" y="14" width="132" height="28" fill="url(#woodLight)" stroke="#6e421d" strokeWidth="2" />
            <ellipse cx="72" cy="14" rx="66" ry="16" fill="url(#woodDark)" stroke="#6e421d" strokeWidth="2" />
            <ellipse cx="72" cy="14" rx="56" ry="12" fill="url(#waterGradSoft)" />
            <ellipse cx="52" cy="11" rx="22" ry="4" fill="#e0f7ff" opacity="0.72" />
          </g>
        </>
      )}

      {/* Soft meadow wildflowers & grass tufts */}
      {[
        { x: 185, y: 625, c: '#ffe878' },
        { x: 425, y: 440, c: '#ffafc5' },
        { x: 765, y: 448, c: '#fff8d6' },
        { x: 1020, y: 620, c: '#ffafc5' },
        { x: 640, y: 655, c: '#ffe878' },
        { x: 260, y: 495, c: '#a5e8ff' },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x}, ${f.y})`}>
          <path d="M-7 0 Q-9 -11 -13 -15 M0 0 Q0 -13 0 -17 M7 0 Q9 -10 13 -14" stroke="#459432" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx={i % 2 === 0 ? -13 : 13} cy="-15" r="4.8" fill={f.c} />
          <circle cx={i % 2 === 0 ? -13 : 13} cy="-15" r="2" fill="#f7be45" />
        </g>
      ))}
    </svg>
  );
};

const PASTURE_SLOTS = [
  { left: '20%', top: '61%', roam: 'animate-zone-roam-a', flip: false },
  { left: '42%', top: '70%', roam: 'animate-zone-roam-b', flip: true },
  { left: '62%', top: '60%', roam: 'animate-zone-roam-a', flip: false },
  { left: '80%', top: '69%', roam: 'animate-zone-roam-b', flip: true },
  { left: '28%', top: '78%', roam: 'animate-zone-roam-a', flip: false },
  { left: '68%', top: '79%', roam: 'animate-zone-roam-b', flip: true },
  { left: '48%', top: '56%', roam: 'animate-zone-roam-a', flip: false },
  { left: '84%', top: '58%', roam: 'animate-zone-roam-b', flip: true },
  { left: '14%', top: '74%', roam: 'animate-zone-roam-a', flip: false },
  { left: '54%', top: '81%', roam: 'animate-zone-roam-b', flip: true },
];

const AnimalVisual: React.FC<{
  animalId: string;
  imageUrl?: string;
  flip?: boolean;
  hungry?: boolean;
  className?: string;
  style?: React.CSSProperties;
}> = ({ animalId, imageUrl, flip = false, hungry = false, className, style }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={animalId}
        className={`${className ?? ''} object-contain select-none pointer-events-none`}
        style={{
          ...style,
          transform: flip ? 'scaleX(-1)' : undefined,
        }}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <svg viewBox="-65 -90 135 102" className={className} style={style}>
      <SharedAnimalDefs />
      <DetailedAnimalSVG animalId={animalId} flip={flip} hungry={hungry} />
    </svg>
  );
};

export const AnimalsModal: React.FC<AnimalsModalProps> = ({
  animals,
  feedInventory,
  playerCoins = 0,
  playerGems = 0,
  playerLevel = 1,
  onFeedAnimal,
  onCollectAnimal,
  onBuyAnimal,
  onSellAnimal,
  onBuyFeed,
  onShowToast,
  onClose,
}) => {
  const [, setTick] = useState(0);
  const [activeZone, setActiveZone] = useState<BarnZoneId>('poultry');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmSellId, setConfirmSellId] = useState<string | null>(null);
  const [showBuyDrawer, setShowBuyDrawer] = useState(false);
  const [showFeedShop, setShowFeedShop] = useState(false);
  const [focusFeedId, setFocusFeedId] = useState<FeedTypeId | null>(null);
  const [cleanSparkles, setCleanSparkles] = useState<Array<{ id: number; left: string; top: string }>>([]);

  useEffect(() => {
    const id = window.setInterval(() => setTick(t => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const now = Date.now();
  const zoneCfg = BARN_ZONES_CONFIG.find(z => z.id === activeZone) ?? BARN_ZONES_CONFIG[0];
  const zoneAnimals = animals.filter(a => getBarnZoneForAnimal(a.animalId) === activeZone);
  const zoneFeedCfg = FEEDS_CONFIG.find(f => f.id === zoneCfg.feedId) ?? FEEDS_CONFIG[0];
  const zoneFeedStock = feedInventory[zoneCfg.feedId] ?? 0;

  const readyCount = zoneAnimals.filter(a => a.readyToCollect).length;
  const hungryCount = zoneAnimals.filter(a => !a.fed).length;
  const selectedAnimal = zoneAnimals.find(a => a.id === selectedId) ?? null;
  const selectedCfg = selectedAnimal ? ANIMALS_CONFIG.find(c => c.id === selectedAnimal.animalId) ?? null : null;
  const selectedFeedId = selectedAnimal ? getRequiredFeedForAnimal(selectedAnimal.animalId) : zoneCfg.feedId;
  const selectedFeedCfg = FEEDS_CONFIG.find(f => f.id === selectedFeedId) ?? zoneFeedCfg;
  const selectedFeedStock = feedInventory[selectedFeedId] ?? 0;

  const openQuickFeedShop = (feedId: FeedTypeId) => {
    setFocusFeedId(feedId);
    setShowFeedShop(true);
  };

  const triggerSparkles = () => {
    const burst = Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      left: `${18 + (i * 9) % 66}%`,
      top: `${48 + (i % 3) * 12}%`,
    }));
    setCleanSparkles(burst);
    window.setTimeout(() => setCleanSparkles([]), 1400);
  };

  const handleFeedAllInZone = () => {
    if (hungryCount === 0) {
      onShowToast('Các bé trong chuồng này đều no bụng rồi!', 'info');
      return;
    }
    if (zoneFeedStock <= 0) {
      soundService.playClick();
      onShowToast(`Hết ${zoneFeedCfg.shortName}! Hãy mua thêm ngay nhé.`, 'error');
      openQuickFeedShop(zoneCfg.feedId);
      return;
    }
    let count = 0;
    let outOfFeed = false;
    zoneAnimals.forEach(a => {
      if (a.fed) return;
      const reqId = getRequiredFeedForAnimal(a.animalId);
      if ((feedInventory[reqId] ?? 0) <= count && reqId === zoneCfg.feedId) {
        outOfFeed = true;
        return;
      }
      if (onFeedAnimal(a.id)) count += 1;
      else outOfFeed = true;
    });
    if (count > 0) {
      soundService.playPlant();
      triggerSparkles();
      onShowToast(
        outOfFeed
          ? `Đã cho ${count} con ăn rồi hết ${zoneFeedCfg.shortName}!`
          : `Đã cho ${count} vật nuôi ăn ${zoneFeedCfg.shortName}!`,
        'success'
      );
      if (outOfFeed) openQuickFeedShop(zoneCfg.feedId);
    } else {
      openQuickFeedShop(zoneCfg.feedId);
    }
  };

  const handleCollectAllInZone = () => {
    let count = 0;
    let xp = 0;
    const retiredNames: string[] = [];
    zoneAnimals.forEach(a => {
      if (a.readyToCollect) {
        const res = onCollectAnimal(a.id);
        if (res) {
          count += 1;
          xp += res.xp;
          if (res.retired) {
            retiredNames.push(res.animalName);
            if (selectedId === a.id) setSelectedId(null);
          }
        }
      }
    });
    if (count > 0) {
      soundService.playCoin();
      soundService.playHarvest();
      triggerSparkles();
      if (retiredNames.length > 0) {
        onShowToast(
          `Thu hoạch ${count} sản phẩm (+${xp} XP). ${retiredNames.join(', ')} đã hết hạn thu hoạch và rời chuồng! Hãy mua con mới nhé.`,
          'info'
        );
      } else {
        onShowToast(`Thu hoạch ${count} sản phẩm ${zoneCfg.label}! (+${xp} XP)`, 'success');
      }
    } else {
      onShowToast('Chưa có sản phẩm nào sẵn sàng thu hoạch ở chuồng này.', 'info');
    }
  };

  const zoneBuyableAnimals = ANIMALS_CONFIG.filter(c => zoneCfg.animalIds.includes(c.id));

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden select-none bg-[#7ecff5]">
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <BarnBackdropSVG zoneId={activeZone} />

        {/* Empty pen gentle invitation */}
        {zoneAnimals.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none px-4">
            <div className="bg-[#fffaf0]/92 backdrop-blur-sm border-2 border-[#b98b55] rounded-3xl px-5 py-3.5 text-center shadow-lg max-w-xs">
              <div className="text-3xl mb-1">{zoneCfg.icon}</div>
              <p className="text-sm font-extrabold text-[#5c3618]">{zoneCfg.label} chưa có vật nuôi</p>
              <p className="text-xs font-semibold text-[#87623f] mt-0.5">
                Bấm “Mua giống” bên dưới để thả thêm bé mới vào chuồng nhé!
              </p>
            </div>
          </div>
        )}

        {/* Roaming Animals inside the active barn */}
        {zoneAnimals.map((animal, idx) => {
          const cfg = ANIMALS_CONFIG.find(c => c.id === animal.animalId);
          if (!cfg) return null;
          const slot = PASTURE_SLOTS[idx % PASTURE_SLOTS.length];
          const isSelected = selectedId === animal.id;

          return (
            <div
              key={animal.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: slot.left,
                top: slot.top,
                zIndex: Math.min(10, Math.max(1, Math.round((parseFloat(slot.top) - 50) / 3))),
              }}
            >
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSelectedId(isSelected ? null : animal.id);
                }}
                className={`${slot.roam} group relative focus:outline-none cursor-pointer`}
                style={{ animationDelay: `${-(idx * 1.4).toFixed(1)}s` }}
                aria-label={animal.name}
              >
                {/* Soft ground oval shadow */}
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-24 h-6 rounded-full bg-[#2e4819]/28 blur-[3px]" />

                {isSelected && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-28 h-8 rounded-full border-3 border-[#ffe675] bg-[#fff4a8]/28 shadow-[0_0_16px_rgba(255,232,120,0.9)]" />
                )}

                <AnimalVisual
                  animalId={animal.animalId}
                  imageUrl={cfg.imageUrl}
                  flip={slot.flip}
                  hungry={!animal.fed}
                  className="w-28 h-24 sm:w-36 sm:h-32 overflow-visible drop-shadow-[0_6px_8px_rgba(32,52,18,0.22)] transition-transform group-hover:scale-105 animate-zone-bob"
                  style={{ animationDelay: `${-(idx * 0.55).toFixed(2)}s` }}
                />

                {/* COMPACT Harvest Bubble: only small bobbing product icon so scene stays clean */}
                {animal.readyToCollect ? (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-[#fffdf7] border-2 border-[#4ea64b] shadow-[0_3px_10px_rgba(0,0,0,0.22)] flex items-center justify-center animate-bounce"
                    title={`Thu hoạch ${cfg.produceName}`}
                  >
                    <span className="text-lg leading-none">{cfg.produceIcon}</span>
                  </div>
                ) : !animal.fed ? (
                  <div
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#ffeff0] border-2 border-[#df6468] shadow flex items-center justify-center"
                    title="Đang đói bụng"
                  >
                    <span className="text-xs leading-none">🍽️</span>
                  </div>
                ) : null}

                {/* Compact Durability Label (always visible when <= 2 harvests left, or on hover/selected) */}
                {(() => {
                  const maxH = animal.maxHarvests ?? getAnimalMaxHarvests(animal.animalId);
                  const usedH = animal.harvestCount ?? 0;
                  const leftH = Math.max(0, maxH - usedH);
                  const tone =
                    leftH <= 1
                      ? 'bg-rose-600/95 text-white border-rose-200'
                      : leftH <= 2
                      ? 'bg-amber-500/95 text-white border-amber-200'
                      : 'bg-[#fffaf0]/92 text-[#5b3416] border-[#c49a64]';
                  const visClass =
                    isSelected || leftH <= 2 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100';
                  return (
                    <div
                      className={`pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded-full border text-[9px] font-black tabular-nums shadow-sm transition-opacity ${tone} ${visClass}`}
                    >
                      {usedH}/{maxH} lượt
                    </div>
                  );
                })()}
              </button>
            </div>
          );
        })}

        {/* Sparkle Feedback */}
        {cleanSparkles.map(s => (
          <div
            key={s.id}
            className="animate-zone-heart absolute text-3xl pointer-events-none z-40"
            style={{ left: s.left, top: s.top }}
          >
            ✨
          </div>
        ))}

        {/* Top Bar + Wooden Barn Switcher Tabs */}
        <div className="absolute top-3 left-3 right-3 z-40 flex flex-col gap-2 pointer-events-none">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="pointer-events-auto bg-gradient-to-b from-[#fff3ce] to-[#f4ca76] hover:brightness-105 text-[#643814] font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-2xl border-2 border-[#9f6b2c] shadow-[0_3px_0_#8a561e] active:translate-y-0.5 flex items-center gap-1.5 transition"
            >
              <ArrowLeft size={16} strokeWidth={2.6} /> <span className="hidden sm:inline">Quay lại nông trại</span><span className="sm:hidden">Về trại</span>
            </button>

            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
              <div className="bg-[#fff7df] text-[#643814] px-3 py-1.5 rounded-2xl border-2 border-[#b98643] shadow-[0_2px_0_#9b6b2b] font-extrabold text-xs sm:text-sm flex items-center gap-1 tabular-nums">
                <Coins size={15} className="text-amber-500" />
                {playerCoins.toLocaleString()}
              </div>
              <div className="bg-[#eef8ff] text-[#115a87] px-2.5 py-1.5 rounded-2xl border-2 border-[#6ab6e3] shadow-[0_2px_0_#3c89b8] font-extrabold text-xs sm:text-sm flex items-center gap-1 tabular-nums">
                <Gem size={14} className="text-sky-500" />
                {playerGems}
              </div>
            </div>
          </div>

          {/* 4 Separate Wooden Barn Tabs */}
          <div className="pointer-events-auto flex items-center justify-center gap-1.5 sm:gap-2 overflow-x-auto pb-1">
            {BARN_ZONES_CONFIG.map(zone => {
              const count = animals.filter(a => getBarnZoneForAnimal(a.animalId) === zone.id).length;
              const readyInZone = animals.filter(
                a => getBarnZoneForAnimal(a.animalId) === zone.id && a.readyToCollect
              ).length;
              const isActive = zone.id === activeZone;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setActiveZone(zone.id);
                    setSelectedId(null);
                  }}
                  className={`relative shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl font-extrabold text-xs whitespace-nowrap border-2 transition active:translate-y-0.5 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-gradient-to-b from-[#fff2c2] to-[#efb755] text-[#5c3210] border-[#8c5722] shadow-[0_3px_0_#754618]'
                      : 'bg-[#fffaf0]/90 text-[#6e4624] border-[#b78a58] hover:bg-[#fff2d4] shadow-[0_2px_0_rgba(117,70,24,0.28)]'
                  }`}
                >
                  <span className="text-sm leading-none">{zone.icon}</span>
                  <span className="hidden sm:inline">{zone.label}</span>
                  <span className="sm:hidden">{zone.shortLabel}</span>
                  <span className="text-[11px] opacity-75 tabular-nums">({count})</span>
                  {readyInZone > 0 && (
                    <span className="ml-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white shadow-sm shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Animal Corner Card */}
        {selectedAnimal && selectedCfg && (() => {
          const totalMs = selectedCfg.productionTime * 1000;
          const fedAt = selectedAnimal.fedAt ?? now;
          const readyAt = selectedAnimal.readyAt ?? fedAt + totalMs;
          const remainSec = selectedAnimal.fed ? Math.max(0, Math.ceil((readyAt - now) / 1000)) : 0;
          const pct = selectedAnimal.readyToCollect
            ? 100
            : selectedAnimal.fed
            ? Math.min(100, Math.max(5, ((now - fedAt) / totalMs) * 100))
            : 0;
          const badge = RARITY_BADGES[selectedCfg.rarity ?? 'common'];
          const maxHarvests = selectedAnimal.maxHarvests ?? getAnimalMaxHarvests(selectedAnimal.animalId);
          const harvestCount = selectedAnimal.harvestCount ?? 0;
          const remainingHarvests = Math.max(0, maxHarvests - harvestCount);
          const durabilityPct = Math.max(0, Math.min(100, (remainingHarvests / Math.max(1, maxHarvests)) * 100));
          const durabilityBarColor =
            remainingHarvests <= 1
              ? 'bg-rose-500'
              : remainingHarvests <= 2
              ? 'bg-amber-500'
              : 'bg-emerald-500';
          const estSellPrice = calculateAnimalSellPrice(selectedCfg.buyPrice, harvestCount, maxHarvests);

          return (
            <div className="absolute top-28 right-3 sm:right-4 z-40 w-68 bg-[#fffaf0]/96 backdrop-blur border-2 border-[#a87846] rounded-3xl p-3.5 shadow-[0_12px_28px_rgba(45,28,12,0.28)] animate-fade-in">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-3xl bg-[#fcf1d4] p-1.5 rounded-2xl border border-[#dfbe87] shrink-0">
                    {selectedCfg.icon}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-[#5b3416] text-sm truncate">{selectedAnimal.name}</h4>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-[#8a5b32] hover:text-[#5b3416] p-1 rounded-full bg-[#f5e6c8]"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-2.5 text-xs font-semibold text-[#6e4a2a]">
                Sản phẩm: <span className="font-extrabold text-[#4d2c12]">{selectedCfg.produceIcon} {selectedCfg.produceName}</span> · +{selectedCfg.produceSellPrice} 🪙
              </div>

              {/* Lifespan / Durability Meter */}
              <div className="mt-2 bg-[#f8eed6] border border-[#dfc28d] rounded-xl px-2.5 py-1.5">
                <div className="flex items-center justify-between text-[10.5px] font-extrabold text-[#6b4423] mb-1">
                  <span>Độ bền: {harvestCount}/{maxHarvests} lượt</span>
                  <span
                    className={`tabular-nums ${
                      remainingHarvests <= 1
                        ? 'text-rose-600'
                        : remainingHarvests <= 2
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    Còn lại: {remainingHarvests} lượt
                  </span>
                </div>
                <div className="h-2 bg-[#e8d5b0] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${durabilityBarColor}`}
                    style={{ width: `${durabilityPct}%` }}
                  />
                </div>
                {remainingHarvests === 1 && (
                  <p className="mt-1 text-[9.5px] font-bold text-rose-600">
                    Lần thu hoạch tới sẽ là lần cuối trước khi rời chuồng!
                  </p>
                )}
              </div>

              <div className="mt-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#6b4423] mb-1">
                  <span className="flex items-center gap-1">
                    {selectedAnimal.readyToCollect ? 'Sẵn sàng thu!' : selectedAnimal.fed ? <><Clock size={12} /> Đang sản xuất</> : 'Đang đói bụng'}
                  </span>
                  <span className="tabular-nums">{selectedAnimal.fed && !selectedAnimal.readyToCollect ? `${remainSec}s` : `${Math.round(pct)}%`}</span>
                </div>
                <div className="h-2.5 bg-[#f2e4c7] rounded-full overflow-hidden border border-[#d6b680]">
                  <div
                    className={`progress-striped h-full transition-all duration-500 ${
                      selectedAnimal.readyToCollect ? 'bg-[#56b54c]' : 'bg-[#f0a835]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3">
                {!selectedAnimal.fed ? (
                  selectedFeedStock > 0 ? (
                    <button
                      onClick={() => {
                        if (onFeedAnimal(selectedAnimal.id)) {
                          soundService.playPlant();
                          onShowToast(`Đã cho ${selectedAnimal.name} ăn ${selectedFeedCfg.shortName}!`, 'success');
                        }
                      }}
                      className="w-full bg-gradient-to-b from-[#ffa94d] to-[#e47924] text-white font-extrabold text-xs py-2 rounded-xl border border-[#ab5314] shadow-[0_3px_0_#9b4810] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                    >
                      <Utensils size={14} /> Cho ăn ({selectedFeedCfg.icon} còn {selectedFeedStock})
                    </button>
                  ) : (
                    <button
                      onClick={() => openQuickFeedShop(selectedFeedId)}
                      className="w-full bg-gradient-to-b from-[#ff7a7a] to-[#df4343] text-white font-extrabold text-xs py-2 rounded-xl border border-[#a82626] shadow-[0_3px_0_#922020] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                    >
                      <AlertCircle size={14} /> Hết thức ăn! Mua ngay
                    </button>
                  )
                ) : selectedAnimal.readyToCollect ? (
                  <button
                    onClick={() => {
                      const res = onCollectAnimal(selectedAnimal.id);
                      if (res) {
                        soundService.playCoin();
                        soundService.playHarvest();
                        triggerSparkles();
                        if (res.retired) {
                          setSelectedId(null);
                          onShowToast(
                            `${res.animalName} đã hết hạn thu hoạch và rời chuồng! Hãy mua con mới nhé. (+${res.count} ${res.produceName}, +${res.xp} XP)`,
                            'info'
                          );
                        } else {
                          onShowToast(
                            `Thu hoạch ${res.count} ${res.produceName}! (+${res.xp} XP · Còn ${Math.max(0, res.maxHarvests - res.harvestCount)} lượt)`,
                            'success'
                          );
                        }
                      }
                    }}
                    className="w-full bg-gradient-to-b from-[#63c158] to-[#439c3a] text-white font-extrabold text-xs py-2 rounded-xl border border-[#307428] shadow-[0_3px_0_#2b6824] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                  >
                    <Gift size={14} /> Thu hoạch (+{selectedCfg.xpReward} XP)
                  </button>
                ) : (
                  <div className="text-center text-xs font-bold text-[#8a5d32] bg-[#f7ebd0] py-1.5 rounded-xl">
                    Đợi thêm {remainSec} giây...
                  </div>
                )}

                {onSellAnimal && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setConfirmSellId(selectedAnimal.id);
                    }}
                    className="mt-2 w-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-[11px] py-1.5 rounded-xl border border-rose-300 transition flex items-center justify-center gap-1"
                  >
                    🏷️ Bán lại lỗ (+{estSellPrice.toLocaleString()} 🪙)
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* Centered Buy Animal Modal (always above roaming animals at z-[999]) */}
        {showBuyDrawer && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4">
            <div className="w-full max-w-md max-h-[82vh] bg-[#fffaf0] border-2 border-[#a87846] rounded-3xl shadow-[0_18px_46px_rgba(25,14,4,0.45)] flex flex-col overflow-hidden animate-fade-in">
              <div className="shrink-0 bg-gradient-to-b from-[#e4a644] to-[#be7e22] px-4 py-3 border-b border-[#925e17] flex items-center justify-between gap-2">
                <span className="font-extrabold text-white text-sm sm:text-base truncate">
                  {zoneCfg.icon} Thêm vật nuôi vào {zoneCfg.label}
                </span>
                <button
                  type="button"
                  onClick={() => setShowBuyDrawer(false)}
                  className="shrink-0 w-8 h-8 bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm rounded-full border border-rose-800/40 flex items-center justify-center transition"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 grid grid-cols-1 gap-2.5">
                {zoneBuyableAnimals.map(cfg => {
                  const locked = playerLevel < cfg.requiredLevel;
                  const canBuy = !locked && playerCoins >= cfg.buyPrice && Boolean(onBuyAnimal);
                  const badge = RARITY_BADGES[cfg.rarity ?? 'common'];
                  return (
                    <div key={cfg.id} className="bg-white border border-[#e3cfa8] rounded-2xl p-2.5 flex items-center justify-between gap-2.5 shadow-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-12 h-12 bg-[#fcf3dc] rounded-xl border border-[#e5c994] shrink-0 flex items-center justify-center overflow-hidden">
                          <AnimalVisual
                            animalId={cfg.id}
                            imageUrl={cfg.imageUrl}
                            className="w-11 h-11 overflow-visible"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h5 className="font-extrabold text-xs text-[#5b3416] truncate">{cfg.name}</h5>
                            <span className={`text-[9px] font-bold px-1 rounded border ${badge.className}`}>{badge.label}</span>
                          </div>
                          <p className="text-[10px] font-semibold text-[#7a5a3a] mt-0.5">
                            {cfg.produceIcon} {cfg.produceName} · +{cfg.produceSellPrice} 🪙 · {cfg.productionTime}s · +{cfg.xpReward} XP · Tối đa {getAnimalMaxHarvests(cfg.id)} lượt
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          if (!onBuyAnimal) return;
                          if (onBuyAnimal(cfg.id)) {
                            soundService.playCoin();
                            triggerSparkles();
                            onShowToast(`Đã thả ${cfg.name} vào ${zoneCfg.label}!`, 'success');
                          } else {
                            onShowToast('Không đủ vàng!', 'error');
                          }
                        }}
                        className={`shrink-0 text-[11px] font-extrabold px-3 py-2 rounded-xl border transition active:translate-y-0.5 ${
                          canBuy
                            ? 'bg-gradient-to-b from-[#63c158] to-[#439c3a] text-white border-[#307428] shadow-[0_2px_0_#2b6824]'
                            : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
                        }`}
                      >
                        {locked ? `Lv.${cfg.requiredLevel}` : `${cfg.buyPrice.toLocaleString()} 🪙`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Confirm Sell Animal Modal (z-[999]) */}
        {confirmSellId && (() => {
          const target = animals.find(a => a.id === confirmSellId);
          const targetCfg = target ? ANIMALS_CONFIG.find(c => c.id === target.animalId) : null;
          if (!target || !targetCfg) return null;
          const maxHarvests = target.maxHarvests ?? getAnimalMaxHarvests(target.animalId);
          const harvestCount = target.harvestCount ?? 0;
          const remainingHarvests = Math.max(0, maxHarvests - harvestCount);
          const refund = calculateAnimalSellPrice(targetCfg.buyPrice, harvestCount, maxHarvests);
          const loss = Math.max(0, targetCfg.buyPrice - refund);
          return (
            <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-[#fffaf0] border-2 border-[#a87846] rounded-3xl p-5 max-w-sm w-full shadow-2xl text-center animate-fade-in">
                <div className="mx-auto w-20 h-20 bg-[#fcf3dc] rounded-2xl border border-[#e5c994] flex items-center justify-center mb-3">
                  <AnimalVisual
                    animalId={target.animalId}
                    imageUrl={targetCfg.imageUrl}
                    className="w-16 h-16 overflow-visible"
                  />
                </div>
                <h3 className="text-base font-black text-[#5b3416]">Bán {target.name}?</h3>
                <p className="text-[11px] font-bold text-rose-700 mt-1">
                  Bán lại vật nuôi luôn thấp hơn giá mua ban đầu.
                </p>
                <div className="mt-3 bg-[#f7ecd2] border border-[#dfc28d] rounded-2xl p-3 space-y-1.5 text-xs text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#7a5a3a]">Giá mua ban đầu:</span>
                    <span className="font-extrabold text-[#5b3416] tabular-nums">{targetCfg.buyPrice.toLocaleString()} 🪙</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#7a5a3a]">Lượt thu hoạch còn lại:</span>
                    <span className="font-extrabold text-amber-800 tabular-nums">{remainingHarvests}/{maxHarvests} lượt</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[#dfc28d]">
                    <span className="font-bold text-emerald-800">Tiền nhận lại:</span>
                    <span className="font-black text-emerald-700 tabular-nums">+{refund.toLocaleString()} 🪙</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-700">Chênh lệch lỗ:</span>
                    <span className="font-black text-rose-600 tabular-nums">-{loss.toLocaleString()} 🪙</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmSellId(null)}
                    className="flex-1 py-2.5 rounded-xl border-2 border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-black transition"
                  >
                    Giữ lại
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onSellAnimal?.(target.id);
                      if (res?.ok) {
                        soundService.playCoin();
                        setSelectedId(null);
                        setConfirmSellId(null);
                        const soldRefund = res.refund ?? refund;
                        const soldLoss = res.loss ?? loss;
                        onShowToast(
                          `Đã bán ${res.name ?? target.name}: +${soldRefund.toLocaleString()} 🪙 (lỗ ${soldLoss.toLocaleString()} 🪙).`,
                          'info'
                        );
                      } else {
                        setConfirmSellId(null);
                        onShowToast(res?.reason ?? 'Không thể bán vật nuôi!', 'error');
                      }
                    }}
                    className="flex-1 py-2.5 rounded-xl border-2 border-rose-800 bg-gradient-to-b from-rose-500 to-rose-600 text-white text-xs font-black shadow-[0_3px_0_#881337] active:translate-y-0.5 transition"
                  >
                    Xác nhận bán
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Bottom Barn Action Toolbar */}
      <div className="shrink-0 bg-gradient-to-b from-[#8f5e34] to-[#694121] border-t-2 border-[#d4a562] px-2.5 sm:px-4 py-2.5 flex items-center justify-center gap-1.5 sm:gap-2.5 flex-wrap z-40">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setShowBuyDrawer(v => !v);
          }}
          className="bg-gradient-to-b from-[#ffd468] to-[#e6a130] hover:brightness-105 text-[#5b310d] font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#a56a1a] shadow-[0_2px_0_#855312] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Plus size={14} strokeWidth={2.8} /> Mua giống
        </button>

        {zoneFeedStock > 0 ? (
          <button
            type="button"
            onClick={handleFeedAllInZone}
            className="bg-gradient-to-b from-[#ffa94d] to-[#e07621] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#9e4c11] shadow-[0_2px_0_#823d0d] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <Utensils size={14} /> Cho ăn ({hungryCount}) · {zoneFeedCfg.icon} {zoneFeedStock}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              openQuickFeedShop(zoneCfg.feedId);
            }}
            className="bg-gradient-to-b from-[#ff7a7a] to-[#d94141] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#9b2424] shadow-[0_2px_0_#7d1c1c] active:translate-y-0.5 flex items-center gap-1.5 transition"
          >
            <AlertCircle size={14} /> Hết thức ăn!
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            soundService.playWater();
            triggerSparkles();
            onShowToast(`${zoneCfg.label} đã sạch bóng thơm tho! ✨`, 'info');
          }}
          className="bg-gradient-to-b from-[#6fd0ff] to-[#349cd4] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#216e99] shadow-[0_2px_0_#1a597c] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Sparkles size={14} /> Dọn chuồng
        </button>

        <button
          type="button"
          onClick={handleCollectAllInZone}
          className="bg-gradient-to-b from-[#63c158] to-[#439c3a] hover:brightness-105 text-white font-extrabold text-xs px-3 py-2 rounded-2xl border border-[#2e7026] shadow-[0_2px_0_#245a1e] active:translate-y-0.5 flex items-center gap-1 transition"
        >
          <Gift size={14} /> Thu hoạch ({readyCount})
        </button>
      </div>

      {/* Quick Feed Shop Popup */}
      {showFeedShop && (
        <QuickFeedShopModal
          feedInventory={feedInventory}
          playerCoins={playerCoins}
          playerGems={playerGems}
          focusFeedId={focusFeedId}
          categoryFilter="animal"
          onBuyFeed={onBuyFeed}
          onShowToast={onShowToast}
          onClose={() => setShowFeedShop(false)}
        />
      )}
    </div>
  );
};
