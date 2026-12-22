import React from 'react';

export type FarmToolId = 'cursor' | 'shovel' | 'seed' | 'water' | 'care' | 'harvest';

export interface ToolCursorHotspot {
  /** Pixel offset (in a 38px box) from the top-left of the SVG to the exact action tip */
  offsetX: number;
  offsetY: number;
  /** CSS transform-origin so rotate(-20deg) pivots naturally around the tip/handle */
  origin: string;
}

/**
 * Exact action-tip anchors calibrated on a 38×38 cursor overlay (scaled from 40×40 viewBox)
 * so the hoe blade, watering spout, bug net rim, seed corner, or glove fingertips
 * sit directly on top of the pointer coordinate.
 */
export const TOOL_CURSOR_HOTSPOTS: Record<Exclude<FarmToolId, 'cursor'>, ToolCursorHotspot> = {
  shovel: { offsetX: 7, offsetY: 29, origin: '18% 76%' },
  seed: { offsetX: 11, offsetY: 29, origin: '29% 76%' },
  water: { offsetX: 5, offsetY: 26, origin: '13% 68%' },
  care: { offsetX: 9, offsetY: 13, origin: '24% 34%' },
  harvest: { offsetX: 14, offsetY: 9, origin: '37% 24%' },
};

interface FarmToolIconProps {
  tool: FarmToolId;
  size?: number;
  className?: string;
}

/**
 * Hand-crafted pastel/outline SVG icons (matching the warm #6c4732 outline palette
 * of the farm props) for both the bottom Tool Dock and the floating tool cursor.
 */
export const FarmToolIcon: React.FC<FarmToolIconProps> = ({
  tool,
  size = 24,
  className = '',
}) => {
  switch (tool) {
    case 'cursor':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M11 7 L31 20.5 L21.5 22.8 L17.6 32.5 L11 7 Z"
            fill="#fff8e7"
            stroke="#6c4732"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M14.2 12.2 L25.6 20 L19.8 21.4 L17.2 27.2 Z"
            fill="#fde68a"
            opacity="0.7"
          />
          <circle cx="28" cy="11" r="2.2" fill="#f59e0b" />
        </svg>
      );

    case 'shovel':
      // Garden hoe (cuốc làm vườn): brown wooden handle, iron collar, sturdy steel blade pointing bottom-left
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Wooden handle */}
          <path
            d="M12.5 19.5 L31 7.5"
            stroke="#6c4732"
            strokeWidth="7.4"
            strokeLinecap="round"
          />
          <path
            d="M12.5 19.5 L31 7.5"
            stroke="#c6864c"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M14 18 L29.5 8"
            stroke="#e3b17a"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.75"
          />
          {/* Iron socket collar */}
          <ellipse
            cx="13.5"
            cy="19"
            rx="4"
            ry="3.1"
            transform="rotate(-33 13.5 19)"
            fill="#94a3b8"
            stroke="#475569"
            strokeWidth="2"
          />
          {/* Steel hoe blade */}
          <path
            d="M11 16.5 L18.5 21.2 L12.5 31.8 C11.6 33.4 9.5 33.7 8.1 32.5 L5.8 30.4 C4.6 29.3 4.6 27.4 5.8 26.2 Z"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Cutting edge highlight */}
          <path
            d="M6.4 28.4 L10.2 31.5"
            stroke="#f8fafc"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M11.6 19.8 L15.4 22.2"
            stroke="#f1f5f9"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Handle rivet */}
          <circle cx="13.4" cy="18.9" r="1" fill="#475569" />
        </svg>
      );

    case 'seed':
      // Kraft paper seed packet (túi hạt giống) with leaf emblem in center
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Kraft pouch body */}
          <path
            d="M10 11 L13.5 7.5 L17 10.5 L20 7.2 L23 10.5 L26.5 7.5 L30 11 L32.2 31.5 C32.4 33.2 31.1 34.6 29.4 34.6 L10.6 34.6 C8.9 34.6 7.6 33.2 7.8 31.5 Z"
            fill="#e6c08f"
            stroke="#6c4732"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Side fold shading */}
          <path
            d="M26 12 L29.5 33.2 L10.5 33.2 C10.5 33.2 21.5 31.5 24 12 Z"
            fill="#d3a16a"
            opacity="0.45"
          />
          {/* Folded top crease */}
          <path
            d="M10.5 13.5 Q20 15 29.5 13.5"
            stroke="#6c4732"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Label card */}
          <rect
            x="12"
            y="16.5"
            width="16"
            height="13.5"
            rx="4"
            fill="#fffaf0"
            stroke="#b68655"
            strokeWidth="1.5"
          />
          {/* Cute leaf/sprout emblem */}
          <path
            d="M20 27.2 L20 22"
            stroke="#4d7c0f"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M20 23.2 C16.6 22.8 14.8 20.5 15.3 18.2 C17.7 17.9 19.7 19.6 20 23.2 Z"
            fill="#84cc16"
            stroke="#3f6212"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M20 22.5 C23.2 21.8 25 19.9 24.7 17.8 C22.5 17.6 20.6 19.2 20 22.5 Z"
            fill="#4ade80"
            stroke="#166534"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Falling tiny seed accent */}
          <ellipse cx="9" cy="31.5" rx="1.6" ry="1.1" transform="rotate(-25 9 31.5)" fill="#92400e" />
        </svg>
      );

    case 'water':
      // Pastel teal/blue watering can (bình tưới cây) with angled spout pointing left
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Back curved handle */}
          <path
            d="M28.5 17 C35 16.5 36.2 24.5 29.8 27.5"
            stroke="#1e6073"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M28.5 17 C35 16.5 36.2 24.5 29.8 27.5"
            stroke="#7dd3fc"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Top carrying arch */}
          <path
            d="M17.5 15 C17.5 8 27 8 27.8 14.5"
            stroke="#1e6073"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d="M17.5 15 C17.5 8 27 8 27.8 14.5"
            stroke="#bae6fd"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Angled pouring spout */}
          <path
            d="M14.5 23.5 L6.8 24.2 L5.8 27 L15 28.8 Z"
            fill="#38bdf8"
            stroke="#1e6073"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Sprinkler rose nozzle */}
          <ellipse
            cx="5.8"
            cy="25.6"
            rx="2.3"
            ry="3.9"
            transform="rotate(14 5.8 25.6)"
            fill="#e0f2fe"
            stroke="#1e6073"
            strokeWidth="2"
          />
          {/* Can body */}
          <rect
            x="14"
            y="15"
            width="16"
            height="17"
            rx="5.5"
            fill="#2dd4bf"
            stroke="#1e6073"
            strokeWidth="2.4"
          />
          {/* Rim band */}
          <rect
            x="15.5"
            y="16.5"
            width="13"
            height="4"
            rx="2"
            fill="#7dd3fc"
            opacity="0.7"
          />
          {/* Watery highlight sheen */}
          <ellipse cx="19" cy="24.5" rx="2.1" ry="4" fill="#ccfbf1" opacity="0.75" />
          {/* Cute tiny droplets at tip */}
          <circle cx="4.2" cy="31.5" r="1.4" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1" />
          <circle cx="8.2" cy="33" r="1.1" fill="#bae6fd" stroke="#0369a1" strokeWidth="0.9" />
        </svg>
      );

    case 'care':
      // Bug-catching net (vợt bắt sâu): wooden handle, turquoise-white mesh bag
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Wooden handle */}
          <path
            d="M21 20 L33 33.5"
            stroke="#6c4732"
            strokeWidth="6.4"
            strokeLinecap="round"
          />
          <path
            d="M21 20 L33 33.5"
            stroke="#c6864c"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Net fabric bag */}
          <path
            d="M6.8 14.5 C6 20 11.2 26.5 18 26.2 C22.5 26 24.5 20.5 21.5 16.5 L15 9 Z"
            fill="#ecfeff"
            stroke="#0f766e"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Soft mesh crosshatching */}
          <g stroke="#67e8f9" strokeWidth="1.2" opacity="0.9" strokeLinecap="round">
            <path d="M9.5 14 L18.5 24" />
            <path d="M13 11.5 L21.2 21.2" />
            <path d="M10.5 21.8 L18.8 14.2" />
            <path d="M14.2 24.8 L22 17.5" />
          </g>
          {/* Net hoop rim */}
          <ellipse
            cx="14"
            cy="13.8"
            rx="8.5"
            ry="5.2"
            transform="rotate(-38 14 13.8)"
            fill="none"
            stroke="#6c4732"
            strokeWidth="3.6"
          />
          <ellipse
            cx="14"
            cy="13.8"
            rx="8.5"
            ry="5.2"
            transform="rotate(-38 14 13.8)"
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.8"
          />
          {/* Handle ferrule joint */}
          <circle cx="20.6" cy="20" r="2.6" fill="#94a3b8" stroke="#475569" strokeWidth="1.6" />
        </svg>
      );

    case 'harvest':
      // Cozy gardening gloved hand (bàn tay mang găng) with mint cuff
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Hand & fingers */}
          <path
            d="M12.5 21 L12.2 12.2 C12.2 10.7 13.3 9.7 14.6 9.7 C15.9 9.7 16.9 10.7 16.9 12.1 L17 17 L17.3 9 C17.3 7.5 18.4 6.5 19.8 6.5 C21.2 6.5 22.3 7.6 22.3 9.1 L22.3 16.8 L22.8 10.4 C22.9 8.9 24.1 7.9 25.4 8.1 C26.7 8.2 27.6 9.4 27.5 10.9 L26.9 18.5 L28.2 14.4 C28.6 13.1 29.9 12.5 31 12.9 C32.2 13.4 32.7 14.8 32.2 16.2 L29.4 24.8 C28.4 27.6 26.2 29.5 23.2 29.8 L16.2 30.2 C12.9 30.2 10.6 27.9 9.5 24.6 L7.6 20.8 C6.9 19.4 7.5 17.8 8.8 17.3 C10.1 16.8 11.4 17.5 12.1 18.9 Z"
            fill="#fff4db"
            stroke="#6c4732"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Subtle padded glove creases */}
          <path
            d="M15.8 22.2 C18.5 21.3 22 21.3 24.8 22.2"
            stroke="#d9b487"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Soft mint gardening cuff */}
          <rect
            x="13.5"
            y="27.5"
            width="15"
            height="7"
            rx="3"
            fill="#6ee7b7"
            stroke="#6c4732"
            strokeWidth="2.2"
          />
          {/* Cuff stitch detail & button */}
          <line x1="16.2" y1="31" x2="22.8" y2="31" stroke="#047857" strokeWidth="1.3" strokeDasharray="2 2" strokeLinecap="round" />
          <circle cx="25.6" cy="31" r="1.4" fill="#fde68a" stroke="#6c4732" strokeWidth="1" />
          {/* Sparkle accent */}
          <path
            d="M9.5 9.5 L10.2 11.6 L12.3 12.3 L10.2 13 L9.5 15.1 L8.8 13 L6.7 12.3 L8.8 11.6 Z"
            fill="#fbbf24"
          />
        </svg>
      );
  }
};
