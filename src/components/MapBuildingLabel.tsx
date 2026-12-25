import React from 'react';

export interface MapBuildingLabelProps {
  text: string;
  x?: number;
  y?: number;
  zoom?: number;
  showKeyHint?: boolean;
  keyHint?: string;
}

/**
 * Computes a zoom-compensated scale factor so map labels stay a consistent,
 * compact on-screen size instead of blowing up huge when zoomed in.
 */
export function getLabelInverseScale(zoom = 1): number {
  const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
  return Math.max(0.55, Math.min(1.6, 1 / Math.max(0.35, safeZoom)));
}

/**
 * Compact pill SVG label shared across all map buildings.
 * Hidden by default by callers; shown only on hover or proximity.
 */
export const MapBuildingLabel: React.FC<MapBuildingLabelProps> = ({
  text,
  x = 0,
  y = 0,
  zoom = 1,
  showKeyHint = false,
  keyHint = 'E',
}) => {
  const invScale = getLabelInverseScale(zoom);
  const charWidth = 6.35;
  const textWidth = Math.max(46, Math.ceil(text.length * charWidth));
  const keyExtra = showKeyHint ? 24 : 0;
  const pillW = textWidth + 20 + keyExtra;
  const pillH = 22;
  const textX = showKeyHint ? -10 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${invScale})`} pointerEvents="none">
      <rect
        x={-pillW / 2}
        y={-pillH / 2 + 2}
        width={pillW}
        height={pillH}
        rx={pillH / 2}
        fill="rgba(60, 36, 18, 0.22)"
      />
      <rect
        x={-pillW / 2}
        y={-pillH / 2}
        width={pillW}
        height={pillH}
        rx={pillH / 2}
        fill="rgba(255, 250, 240, 0.96)"
        stroke="#6c4732"
        strokeWidth="1.7"
      />
      <text
        x={textX}
        y="3.8"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="900"
        fill="#5c3f2e"
      >
        {text}
      </text>
      {showKeyHint && (
        <g transform={`translate(${pillW / 2 - 14}, 0)`}>
          <rect
            x="-8.5"
            y="-7"
            width="17"
            height="14"
            rx="4"
            fill="#fde68a"
            stroke="#b45309"
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="3.2"
            textAnchor="middle"
            fontSize="9"
            fontWeight="900"
            fill="#78350f"
          >
            {keyHint}
          </text>
        </g>
      )}
    </g>
  );
};
