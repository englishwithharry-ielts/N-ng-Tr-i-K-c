import React, { useState } from 'react';
import { ActiveProcessingJob } from '../types/game';
import { formatDurationVi, PROCESSING_RECIPES } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { getMapSprite } from './OpenWorldScenery';
import { MapProximityLabel } from './MapProximityLabel';

interface ProcessingMillProps {
  job: ActiveProcessingJob | null;
  factoryLevel?: number;
  factoryQueue?: ActiveProcessingJob[];
  x?: number;
  y?: number;
  readOnly?: boolean;
  isNight?: boolean;
  isWinter?: boolean;
  zoom?: number;
  hideLabel?: boolean;
  editorActive?: boolean;
  onClick: () => void;
}

export const ProcessingMill: React.FC<ProcessingMillProps> = ({
  job,
  factoryLevel = 1,
  factoryQueue,
  x = 296,
  y = 128,
  readOnly = false,
  isNight = false,
  isWinter = false,
  zoom = 1,
  hideLabel = false,
  editorActive = false,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const now = Date.now();
  const jobs: ActiveProcessingJob[] =
    factoryQueue && factoryQueue.length > 0 ? factoryQueue : job ? [job] : [];

  const isJobDone = (j: ActiveProcessingJob) =>
    Boolean(j.readyToCollect || j.status === 'done' || j.currentStep === 'pack_ready' || now >= (j.finishAt ?? j.readyAt));

  const readyJobs = jobs.filter(isJobDone);
  const pendingJobs = jobs
    .filter(j => !isJobDone(j))
    .sort((a, b) => (a.finishAt ?? a.readyAt) - (b.finishAt ?? b.readyAt));

  const actionJob = readyJobs[0] ?? null;
  const isReady = readyJobs.length > 0;
  const needsAction = isReady;
  const soonestWaitJob = pendingJobs[0] ?? null;
  const isRunning = pendingJobs.length > 0;

  const activeRecipe = actionJob
    ? PROCESSING_RECIPES.find(r => r.id === actionJob.recipeId)
    : soonestWaitJob
    ? PROCESSING_RECIPES.find(r => r.id === soonestWaitJob.recipeId)
    : null;
  const remainSec = soonestWaitJob
    ? Math.max(0, Math.ceil(((soonestWaitJob.finishAt ?? soonestWaitJob.readyAt) - now) / 1000))
    : 0;
  const actionIcon = '✓';
  const actionColor = '#22c55e';
  const actionCount = readyJobs.length;

  const windmillSprite = getMapSprite('windmill');
  const spriteFilter = isNight
    ? 'brightness(0.8) saturate(0.92)'
    : isWinter
    ? 'brightness(1.06) saturate(0.9)'
    : undefined;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="iso-prop-group"
      role="button"
      aria-label="Mở Nhà Máy Chế Biến"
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
        <rect x="-56" y="-108" width="112" height="132" fill="transparent" />

        {/* Hover glow */}
        <ellipse
          cx="2"
          cy="6"
          rx="48"
          ry="19"
          fill="rgba(253,224,71,0.18)"
          stroke="#fde047"
          strokeWidth="2.4"
          className="iso-prop-hover-glow"
        />

        {/* Soft ground contact shadow */}
        <ellipse cx="2" cy="8" rx="44" ry="14" fill="rgba(48,32,12,0.22)" />

        {windmillSprite ? (
          <g>
            <image
              href={windmillSprite}
              x={-68}
              y={-114}
              width={136}
              height={132}
              preserveAspectRatio="xMidYMax meet"
              style={spriteFilter ? { filter: spriteFilter } : undefined}
            />
            {isRunning && (
              <g className="animate-water-bob" pointerEvents="none">
                <circle cx="10" cy="-104" r="4.5" fill="rgba(255,255,255,0.88)" />
                <circle cx="16" cy="-112" r="5.5" fill="rgba(255,255,255,0.72)" />
              </g>
            )}
          </g>
        ) : (
          /* Fallback SVG cũ nếu chưa có file windmill.png */
          <g>
            <defs>
              <linearGradient id="millWallFrontGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f7e3be" />
                <stop offset="100%" stopColor="#dfc08e" />
              </linearGradient>
              <linearGradient id="millWallSideGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d1b083" />
                <stop offset="100%" stopColor="#b08c60" />
              </linearGradient>
              <linearGradient id="millRoofGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ef5350" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
            </defs>
            <polygon points="8,10 34,-1 32,-42 8,-33" fill="url(#millWallSideGrad)" stroke="#7c5634" strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points="-28,-2 8,10 8,-33 -28,-44" fill="url(#millWallFrontGrad)" stroke="#8c643b" strokeWidth="1.6" strokeLinejoin="round" />
            <line x1="-26" y1="-42" x2="-26" y2="-3" stroke="#a67238" strokeWidth="3" />
            <line x1="8" y1="-33" x2="8" y2="9" stroke="#8f5b2d" strokeWidth="3" />
            <line x1="-27" y1="-22" x2="8" y2="-11" stroke="#b37b40" strokeWidth="2.3" />
            <path d="M-16,2 L-16,-14 C-16,-22 -4,-19 -4,-10 L-4,6 Z" fill="#9a4e2a" stroke="#6d3418" strokeWidth="1.4" />
            <circle cx="-7" cy="-5" r="1.4" fill="#fde047" />
            {(isNight || isRunning) && (
              <ellipse cx="21" cy="-15.5" rx="13" ry="11" fill="rgba(253,224,71,0.26)" pointerEvents="none" />
            )}
            <polygon
              points="15,-19 27,-24 27,-12 15,-7"
              fill={isNight ? '#fde047' : isRunning ? '#fef08a' : '#bae6fd'}
              stroke="#fff7ed"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon points="-10,-68 24,-55 39,-38 8,-29 -34,-41" fill="url(#millRoofGrad)" stroke="#992a24" strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points="-10,-66 24,-53 35,-39 8,-31" fill="#dc2626" opacity="0.4" />
            <path d="M-34,-41 L-10,-68 L11,-30" fill="none" stroke="#fff7ed" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-34,-41 L-10,-68 L11,-30" fill="none" stroke="#9a5b32" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="12" y="-70" width="9" height="16" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
          </g>
        )}

        {/* Action-Needed / Ready Bubble */}
        {!readOnly && needsAction && activeRecipe && (
          <g transform="translate(2, -112)" pointerEvents="none">
            <circle
              cx="0"
              cy="0"
              r="15.5"
              fill="#fffdf5"
              stroke={actionColor}
              strokeWidth="2.4"
            />
            <text x="0" y="6" textAnchor="middle" fontSize="15.5">
              {activeRecipe.icon}
            </text>
            <circle cx="11.5" cy="-10.5" r="6.2" fill={actionColor} stroke="#ffffff" strokeWidth="1.5" />
            <text x="11.5" y="-7.6" textAnchor="middle" fontSize="7.6" fontWeight="900" fill="#fff">
              {isReady && actionCount === 1 ? '✓' : actionCount > 1 ? actionCount : actionIcon}
            </text>
          </g>
        )}

        {!readOnly && !needsAction && isRunning && activeRecipe && (
          <g transform="translate(2, -108)" pointerEvents="none">
            <rect
              x="-30"
              y="-10"
              width="60"
              height="18"
              rx="9"
              fill="rgba(140,86,36,0.94)"
              stroke="#fde68a"
              strokeWidth="1.5"
            />
            <text x="0" y="2.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fffbeb">
              {activeRecipe.icon} {formatDurationVi(remainSec)}
            </text>
          </g>
        )}

        {(!readOnly || editorActive) && (
          <MapProximityLabel
            text={`🏭 Nhà Máy Lv.${factoryLevel}`}
            x={2}
            y={24}
            zoom={zoom}
            isHovered={isHovered && !hideLabel}
            editorActive={editorActive}
          />
        )}
      </g>
    </g>
  );
};
