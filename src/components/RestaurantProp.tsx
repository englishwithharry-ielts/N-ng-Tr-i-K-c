import React from 'react';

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
- Cozy 2.5D isometric Restaurant prop rendered inside a world map `<svg>`.
- Styled with warm pastel tones, soft brown outlines (#6c4732), and cream surfaces (#fffaf0).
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
        {/* Left wall (warm cream plaster) */}
        <polygon
          points="-62,-4 0,28 0,-36 -62,-66"
          fill="#fffaf0"
          stroke="#6c4732"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Left wall lower wood wainscoting */}
        <polygon
          points="-62,-4 0,28 0,10 -62,-22"
          fill="#dca97b"
          stroke="#6c4732"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Right wall (soft shaded cream) */}
        <polygon
          points="0,28 62,-4 62,-66 0,-36"
          fill="#f7ead3"
          stroke="#6c4732"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Right wall lower wood wainscoting */}
        <polygon
          points="0,28 62,-4 62,-22 0,10"
          fill="#cb9463"
          stroke="#6c4732"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Corner timber posts */}
        <line x1="-62" y1="-66" x2="-62" y2="-4" stroke="#6c4732" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="0" y1="-36" x2="0" y2="28" stroke="#6c4732" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="62" y1="-66" x2="62" y2="-4" stroke="#6c4732" strokeWidth="3.5" strokeLinecap="round" />

        {/* Cozy left arched window */}
        <g transform="translate(-33, -24)">
          <path
            d="M-12,14 L-12,-4 A12,10 0 0,1 12,-4 L12,14 Z"
            fill="#fde68a"
            stroke="#6c4732"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M-10,12 L-10,-3 A10,8 0 0,1 10,-3 L10,12 Z"
            fill="#fef3c7"
            opacity="0.8"
          />
          <line x1="0" y1="-13" x2="0" y2="14" stroke="#6c4732" strokeWidth="1.8" />
          <line x1="-12" y1="2" x2="12" y2="2" stroke="#6c4732" strokeWidth="1.8" />
          {/* Wooden sill */}
          <rect x="-15" y="13" width="30" height="5" rx="2.5" fill="#c89060" stroke="#6c4732" strokeWidth="1.8" />
        </g>

        {/* Right wooden entrance door */}
        <g transform="translate(29, 0)">
          <path
            d="M-12,24 L-12,-8 A12,9 0 0,1 12,-8 L12,24 Z"
            fill="#b67648"
            stroke="#6c4732"
            strokeWidth="2.4"
            strokeLinejoin="round"
            transform="skewY(-26)"
          />
          <ellipse cx="-2" cy="-8" rx="6.5" ry="7.5" fill="#fde68a" stroke="#6c4732" strokeWidth="1.8" transform="skewY(-26)" />
          <circle cx="6.5" cy="6" r="2.2" fill="#fcd34d" stroke="#6c4732" strokeWidth="1.2" />
        </g>

        {/* Stone doorstep */}
        <polygon
          points="15,24 44,9 54,15 25,30"
          fill="#e7dfd1"
          stroke="#6c4732"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Pastel striped cafe awning over the door */}
        <g transform="translate(30, -28) skewY(-26)">
          <rect x="-24" y="-6" width="48" height="14" rx="3" fill="#fffaf0" stroke="#6c4732" strokeWidth="2.2" />
          <rect x="-22" y="-5" width="9" height="12" fill="#f28482" />
          <rect x="-4" y="-5" width="9" height="12" fill="#f28482" />
          <rect x="14" y="-5" width="8" height="12" fill="#f28482" />
          <path
            d="M-24,8 Q-18,14 -12,8 Q-6,14 0,8 Q6,14 12,8 Q18,14 24,8"
            fill="#f28482"
            stroke="#6c4732"
            strokeWidth="2"
          />
        </g>
      </g>

      {/* Chimney with gentle steam */}
      <g transform="translate(-32, -88)">
        <rect x="-9" y="-12" width="18" height="28" rx="2.5" fill="#d9a074" stroke="#6c4732" strokeWidth="2.5" />
        <rect x="-12" y="-16" width="24" height="7" rx="2.5" fill="#e07a5f" stroke="#6c4732" strokeWidth="2.2" />
        <circle cx="-2" cy="-26" r="5" fill="#fffaf0" opacity="0.82" className="animate-pulse" />
        <circle cx="6" cy="-35" r="6.5" fill="#fffaf0" opacity="0.6" className="animate-pulse" />
        <circle cx="0" cy="-46" r="4.5" fill="#fffaf0" opacity="0.4" />
      </g>

      {/* Warm terracotta tiled gable roof */}
      <g>
        {/* Back roof slope */}
        <polygon
          points="-70,-60 -2,-106 70,-60 0,-26"
          fill="#d96b52"
          stroke="#6c4732"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Left roof slope highlight */}
        <polygon
          points="-72,-58 -2,-106 0,-28 -72,-58"
          fill="#e78268"
          stroke="#6c4732"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Right roof slope */}
        <polygon
          points="-2,-106 72,-58 0,-28"
          fill="#cf634b"
          stroke="#6c4732"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Subtle tile scallops */}
        <g stroke="#a64b37" strokeWidth="1.8" opacity="0.65" strokeLinecap="round" fill="none">
          <path d="M-46,-68 Q-36,-63 -26,-68" />
          <path d="M-28,-80 Q-18,-75 -8,-80" />
          <path d="M-42,-52 Q-26,-45 -10,-52" />
          <path d="M12,-80 Q24,-75 34,-78" />
          <path d="M18,-62 Q34,-56 48,-62" />
          <path d="M10,-46 Q24,-40 36,-46" />
        </g>
        {/* Roof ridge beam */}
        <line x1="-6" y1="-107" x2="6" y2="-107" stroke="#6c4732" strokeWidth="5" strokeLinecap="round" />
        <line x1="-2" y1="-106" x2="0" y2="-28" stroke="#f7ead3" strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
      </g>

      {/* Cozy potted plants flanking the entrance & corner */}
      {[
        { x: -58, y: 12, flower: '#f9a8d4' },
        { x: -16, y: 34, flower: '#fde047' },
        { x: 56, y: 14, flower: '#fb923c' },
      ].map((plant, idx) => (
        <g key={idx} transform={`translate(${plant.x}, ${plant.y})`}>
          <ellipse cx="0" cy="7" rx="9" ry="4" fill="rgba(108,71,50,0.22)" />
          <polygon points="-7,-1 7,-1 5.5,7 -5.5,7" fill="#d9825b" stroke="#6c4732" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="-8" y="-3" width="16" height="3.5" rx="1.5" fill="#e9a17a" stroke="#6c4732" strokeWidth="1.6" />
          <circle cx="-4" cy="-7" r="5" fill="#74c69d" stroke="#2d6a4f" strokeWidth="1.5" />
          <circle cx="4" cy="-7" r="5" fill="#52b788" stroke="#2d6a4f" strokeWidth="1.5" />
          <circle cx="0" cy="-11" r="5.5" fill="#95d5b2" stroke="#2d6a4f" strokeWidth="1.5" />
          <circle cx="-2" cy="-10" r="2" fill={plant.flower} />
          <circle cx="3" cy="-8" r="1.8" fill={plant.flower} />
        </g>
      ))}

      {/* Wooden hanging chalkboard menu stand */}
      <g transform="translate(24, 42)">
        <ellipse cx="0" cy="7" rx="11" ry="3.5" fill="rgba(108,71,50,0.2)" />
        <polygon points="-7,-12 7,-12 9,6 -9,6" fill="#6c4732" stroke="#4a2f20" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="-5.5" y="-9.5" width="11" height="12" rx="1" fill="#3a4d39" />
        <line x1="-3.5" y1="-6" x2="3.5" y2="-6" stroke="#fffaf0" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="-3.5" y1="-2.5" x2="2.5" y2="-2.5" stroke="#fde68a" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="0" cy="1" r="1.2" fill="#f28482" />
      </g>

      {/* Wooden Signboard: "Nhà Hàng" */}
      <g transform="translate(0, -114)">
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
        <g transform="translate(58, -94)" className="animate-bounce">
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
