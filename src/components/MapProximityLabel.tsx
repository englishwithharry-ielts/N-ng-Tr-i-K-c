import React from 'react';
import { getLabelInverseScale, MapBuildingLabel } from './MapBuildingLabel';

export { getLabelInverseScale };

export interface MapProximityLabelProps {
  text: string;
  x?: number;
  y?: number;
  zoom?: number;
  isHovered?: boolean;
  isInProximity?: boolean;
  editorActive?: boolean;
  showKeyHint?: boolean;
  keyHint?: string;
}

/**
 * Shared map building label:
 * - Hidden by default during normal gameplay.
 * - Visible when player is within proximity OR hovering the building.
 * - Always faintly visible when Admin Map Calibrator (editorActive) is ON.
 * - Zoom-scale compensated pill (11–12px) with optional [E] hint.
 */
export const MapProximityLabel: React.FC<MapProximityLabelProps> = ({
  text,
  x = 0,
  y = 0,
  zoom = 1,
  isHovered = false,
  isInProximity = false,
  editorActive = false,
  showKeyHint = false,
  keyHint = 'E',
}) => {
  const showInteractive = !editorActive && (isHovered || isInProximity);
  if (!editorActive && !showInteractive) return null;

  return (
    <g opacity={editorActive ? 0.58 : 1} pointerEvents="none">
      <MapBuildingLabel
        text={text}
        x={x}
        y={y}
        zoom={zoom}
        showKeyHint={!editorActive && showKeyHint}
        keyHint={keyHint}
      />
    </g>
  );
};
