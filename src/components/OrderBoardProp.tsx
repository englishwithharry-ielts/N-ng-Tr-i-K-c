import React, { useState } from 'react';
import { soundService } from '../services/sound';
import { MapProximityLabel } from './MapProximityLabel';

interface OrderBoardPropProps {
  x?: number;
  y?: number;
  readyCount: number;
  isWinter?: boolean;
  readOnly?: boolean;
  zoom?: number;
  hideLabel?: boolean;
  editorActive?: boolean;
  onClick: () => void;
}

export const OrderBoardProp: React.FC<OrderBoardPropProps> = ({
  x = 324,
  y = 406,
  readyCount,
  isWinter = false,
  readOnly = false,
  zoom = 1,
  hideLabel = false,
  editorActive = false,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="iso-prop-group"
      role="button"
      aria-label="Mở Bảng Đơn Hàng Hàng Ngày"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        soundService.playClick();
        onClick();
      }}
    >
      <g className="iso-prop-inner">
        {/* Stable invisible hit area */}
        <rect x="-34" y="-64" width="68" height="76" fill="transparent" />

        <defs>
          <linearGradient id="obWoodPost" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#c88d50" />
            <stop offset="100%" stopColor="#8f5b2d" />
          </linearGradient>
          <linearGradient id="obBoardFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d99f62" />
            <stop offset="100%" stopColor="#a86d38" />
          </linearGradient>
          <linearGradient id="obRoof" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e67e22" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>

        {/* Golden hover glow */}
        <ellipse
          cx="0"
          cy="4"
          rx="32"
          ry="12"
          fill="rgba(253,224,71,0.22)"
          stroke="#fde047"
          strokeWidth="2.4"
          className="iso-prop-hover-glow"
        />

        {/* Soft ground shadow */}
        <ellipse cx="0" cy="4" rx="24" ry="7.5" fill="rgba(48,32,12,0.16)" />

        {/* Two wooden legs */}
        <rect x="-20" y="-22" width="7" height="27" rx="2" fill="url(#obWoodPost)" stroke="#683e1d" strokeWidth="1.4" />
        <rect x="13" y="-22" width="7" height="27" rx="2" fill="url(#obWoodPost)" stroke="#683e1d" strokeWidth="1.4" />

        {/* Wooden notice board frame */}
        <rect x="-28" y="-52" width="56" height="36" rx="5" fill="#8f5b2d" stroke="#5e3a1a" strokeWidth="1.6" />
        <rect x="-24" y="-48" width="48" height="28" rx="3" fill="url(#obBoardFace)" stroke="#70431d" strokeWidth="1.1" />

        {/* Three pinned order paper notes */}
        <g transform="translate(-14, -36) rotate(-5)">
          <rect x="-6" y="-8" width="12" height="15" rx="1.2" fill="#fffdf5" stroke="#d4b48a" strokeWidth="0.9" />
          <line x1="-4" y1="-4" x2="4" y2="-4" stroke="#d97706" strokeWidth="1" />
          <line x1="-4" y1="-0.5" x2="3.5" y2="-0.5" stroke="#9ca3af" strokeWidth="0.9" />
          <line x1="-4" y1="3" x2="2.5" y2="3" stroke="#9ca3af" strokeWidth="0.9" />
          <circle cx="0" cy="-7" r="1.4" fill="#ef4444" />
        </g>

        <g transform="translate(0, -34) rotate(2)">
          <rect x="-6" y="-8" width="12" height="15" rx="1.2" fill="#fffbeb" stroke="#d4b48a" strokeWidth="0.9" />
          <line x1="-4" y1="-4" x2="4" y2="-4" stroke="#16a34a" strokeWidth="1" />
          <line x1="-4" y1="-0.5" x2="3.5" y2="-0.5" stroke="#9ca3af" strokeWidth="0.9" />
          <line x1="-4" y1="3" x2="3" y2="3" stroke="#9ca3af" strokeWidth="0.9" />
          <circle cx="0" cy="-7" r="1.4" fill="#3b82f6" />
        </g>

        <g transform="translate(14, -35) rotate(6)">
          <rect x="-6" y="-8" width="12" height="15" rx="1.2" fill="#fffdf5" stroke="#d4b48a" strokeWidth="0.9" />
          <line x1="-4" y1="-4" x2="4" y2="-4" stroke="#f59e0b" strokeWidth="1" />
          <line x1="-4" y1="-0.5" x2="3" y2="-0.5" stroke="#9ca3af" strokeWidth="0.9" />
          <line x1="-4" y1="3" x2="2" y2="3" stroke="#9ca3af" strokeWidth="0.9" />
          <circle cx="0" cy="-7" r="1.4" fill="#10b981" />
        </g>

        {/* Cute pitched wooden shingle roof */}
        <path
          d="M-33,-50 L0,-62 L33,-50 L30,-45 L0,-54 L-30,-45 Z"
          fill="url(#obRoof)"
          stroke="#7c3a0f"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {isWinter && (
          <path
            d="M-31,-50 Q-16,-58 0,-62 Q16,-58 31,-50"
            fill="none"
            stroke="#f8fafc"
            strokeWidth="3.6"
            strokeLinecap="round"
            opacity="0.94"
          />
        )}

        {/* Hover-only Compact Label */}
        <MapProximityLabel
          text="📋 Đơn Hàng"
          y={-70}
          zoom={zoom}
          isHovered={isHovered && !hideLabel}
          editorActive={editorActive}
        />

        {/* Ready-to-deliver badge */}
        {!readOnly && readyCount > 0 && (
          <g transform="translate(26, -54)" pointerEvents="none">
            <circle cx="0" cy="0" r="8.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.8" />
            <text x="0" y="3.2" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">
              {readyCount}
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
