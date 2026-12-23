import React from 'react';
import { getMapSprite } from './OpenWorldScenery';

export interface RestaurantPropProps {
  centerX?: number;
  centerY?: number;
  level?: number;
  pendingCoins?: number;
  onOpenRestaurant: () => void;
}

function formatCompactCoins(amount: number): string {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(Math.floor(amount));
}

/**
 * Cozy 2.5D isometric Restaurant prop rendered inside a world map `<svg>`.
 * Uses `restaurant.png` from OpenWorldScenery when available, with SVG fallback intact.
 */
export const RestaurantProp: React.FC<RestaurantPropProps> = ({
  centerX = 0,
  centerY = 0,
  level = 1,
  pendingCoins = 0,
  onOpenRestaurant,
}) => {
  const hasPending = pendingCoins > 0;
  const safeLevel = Math.max(1, Math.floor(level));
  const restaurantSprite = getMapSprite('restaurant');

  return (
    <g
      transform={`translate(${centerX}, ${centerY})`}
      className="cursor-pointer select-none group"
      role="button"
      tabIndex={0}
      aria-label={`Mở Nhà Hàng cấp ${safeLevel}${hasPending ? `, có ${pendingCoins} xu chờ thu` : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onOpenRestaurant();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onOpenRestaurant();
        }
      }}
    >
      {/* Soft grounded shadow */}
      <ellipse cx="4" cy="36" rx="92" ry="34" fill="rgba(108,71,50,0.22)" />
      <ellipse cx="0" cy="31" rx="76" ry="26" fill="rgba(108,71,50,0.14)" />

      {restaurantSprite ? (
        <image
          href={restaurantSprite}
          x={-112}
          y={-128}
          width={224}
          height={208}
          preserveAspectRatio="xMidYMax meet"
        />
      ) : (
        /* Fallback SVG cũ nếu chưa có file restaurant.png */
        <>
          {/* Isometric wooden terrace deck */}
          <polygon
            points="0,-16 86,26 0,68 -86,26"
            fill="#e9c89f"
            stroke="#6c4732"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon
            points="-86,26 0,68 0,76 -86,34"
            fill="#c89a6c"
            stroke="#6c4732"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polygon
            points="86,26 0,68 0,76 86,34"
            fill="#b58355"
            stroke="#6c4732"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Deck plank lines */}
          <g stroke="#b98b60" strokeWidth="1.4" opacity="0.65" pointerEvents="none">
            <line x1="-64" y1="16" x2="22" y2="58" />
            <line x1="-42" y1="5" x2="44" y2="47" />
            <line x1="-20" y1="-6" x2="66" y2="36" />
          </g>

          {/* Main building isometric walls */}
          <g>
            <polygon
              points="-62,-4 0,28 0,-36 -62,-66"
              fill="#fffaf0"
              stroke="#6c4732"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="-62,-4 0,28 0,10 -62,-22"
              fill="#dca97b"
              stroke="#6c4732"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon
              points="0,28 62,-4 62,-66 0,-36"
              fill="#f7ead3"
              stroke="#6c4732"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="0,28 62,-4 62,-22 0,10"
              fill="#cb9463"
              stroke="#6c4732"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <line x1="-62" y1="-66" x2="-62" y2="-4" stroke="#6c4732" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="0" y1="-36" x2="0" y2="28" stroke="#6c4732" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="62" y1="-66" x2="62" y2="-4" stroke="#6c4732" strokeWidth="3.5" strokeLinecap="round" />
          </g>

          {/* Warm terracotta tiled gable roof */}
          <g>
            <polygon
              points="-70,-60 -2,-106 70,-60 0,-26"
              fill="#d96b52"
              stroke="#6c4732"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="-72,-58 -2,-106 0,-28 -72,-58"
              fill="#e78268"
              stroke="#6c4732"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="-2,-106 72,-58 0,-28"
              fill="#cf634b"
              stroke="#6c4732"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </g>
        </>
      )}

      {/* Wooden Signboard: "Nhà Hàng" */}
      <g transform="translate(0, -124)">
        <rect x="-48" y="-13" width="96" height="25" rx="11" fill="#fffaf0" stroke="#6c4732" strokeWidth="2.6" />
        <rect x="-44" y="-9.5" width="88" height="18" rx="8" fill="#fef3c7" stroke="#dca97b" strokeWidth="1.4" />
        <text
          x="0"
          y="3.5"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="900"
          fill="#6c4732"
        >
          🍽️ Nhà Hàng
        </text>

        {/* Tiny level chip on top-left corner of signboard */}
        <g transform="translate(-44, -12)">
          <rect x="-14" y="-8" width="28" height="16" rx="8" fill="#f4a261" stroke="#6c4732" strokeWidth="1.8" />
          <text x="0" y="3" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fffaf0">
            C{safeLevel}
          </text>
        </g>
      </g>

      {/* Red circular notification badge when pendingCoins > 0 */}
      {hasPending && (
        <g transform="translate(58, -104)" className="animate-bounce">
          <circle cx="0" cy="0" r="17" fill="#ef4444" stroke="#fffaf0" strokeWidth="3" />
          <circle cx="0" cy="0" r="17" fill="none" stroke="#6c4732" strokeWidth="1.2" opacity="0.45" />
          <text x="0" y="-2" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fef08a">
            🪙
          </text>
          <text x="0" y="9" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fffaf0">
            +{formatCompactCoins(pendingCoins)}
          </text>
        </g>
      )}
    </g>
  );
};

export default RestaurantProp;
