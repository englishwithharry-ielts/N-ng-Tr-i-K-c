import React from 'react';
import { ActiveProcessingJob } from '../types/game';
import { PROCESSING_RECIPES } from '../data/gameConfig';
import { soundService } from '../services/sound';

interface ProcessingMillProps {
  job: ActiveProcessingJob | null;
  factoryLevel?: number;
  factoryQueue?: ActiveProcessingJob[];
  x?: number;
  y?: number;
  readOnly?: boolean;
  isNight?: boolean;
  isWinter?: boolean;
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
  onClick,
}) => {
  const now = Date.now();
  const jobs: ActiveProcessingJob[] =
    factoryQueue && factoryQueue.length > 0 ? factoryQueue : job ? [job] : [];

  const getStepInfo = (j: ActiveProcessingJob) => {
    const recipe = PROCESSING_RECIPES.find(r => r.id === j.recipeId);
    const totalSteps = recipe?.steps?.length ?? 2;
    const isModern = typeof j.activeStepIndex === 'number' || typeof j.isWaitingStep === 'boolean';
    if (isModern) {
      const idx = j.activeStepIndex ?? 0;
      const isDone = Boolean(j.readyToCollect || idx >= totalSteps || j.currentStep === 'pack_ready');
      if (isDone) {
        return { ready: true, waiting: false, needsAction: true, icon: '✓', color: '#22c55e' };
      }
      if (j.isWaitingStep) {
        const endTs = j.stepEndTime ?? j.readyAt;
        if (now >= endTs) {
          const nextIdx = Math.min(totalSteps, idx + 1);
          if (nextIdx >= totalSteps) {
            return { ready: true, waiting: false, needsAction: true, icon: '✓', color: '#22c55e' };
          }
          const nextStep = recipe?.steps?.[nextIdx];
          return {
            ready: false,
            waiting: false,
            needsAction: true,
            icon: nextStep?.icon ?? '✨',
            color: nextIdx === 0 ? '#f59e0b' : '#ef4444',
          };
        }
        const curStep = recipe?.steps?.[idx];
        return {
          ready: false,
          waiting: true,
          needsAction: false,
          icon: curStep?.icon ?? '⏳',
          color: '#f59e0b',
        };
      }
      const curStep = recipe?.steps?.[idx];
      return {
        ready: false,
        waiting: false,
        needsAction: true,
        icon: curStep?.icon ?? '✨',
        color: idx === 0 ? '#f59e0b' : '#ef4444',
      };
    }

    const legacy = j.currentStep
      ? j.currentStep
      : j.readyToCollect || now >= j.readyAt
      ? 'pack_ready'
      : 'cook_wait';
    if (legacy === 'pack_ready' || (legacy === 'cook_wait' && now >= (j.stepEndTime ?? j.readyAt))) {
      return { ready: true, waiting: false, needsAction: true, icon: '✓', color: '#22c55e' };
    }
    if (legacy === 'prep_wait' && j.stepEndTime && now >= j.stepEndTime) {
      return { ready: false, waiting: false, needsAction: true, icon: '🔥', color: '#ef4444' };
    }
    if (legacy === 'prep_game') {
      return { ready: false, waiting: false, needsAction: true, icon: '🔪', color: '#f59e0b' };
    }
    if (legacy === 'cook_game') {
      return { ready: false, waiting: false, needsAction: true, icon: '🔥', color: '#ef4444' };
    }
    return { ready: false, waiting: true, needsAction: false, icon: '⏳', color: '#f59e0b' };
  };

  const actionJob = jobs.find(j => getStepInfo(j).needsAction);
  const actionMeta = actionJob ? getStepInfo(actionJob) : null;
  const isReady = Boolean(actionMeta?.ready);
  const needsAction = Boolean(actionJob);

  const waitingJobs = jobs.filter(j => getStepInfo(j).waiting);
  const soonestWaitJob = waitingJobs.sort((a, b) => {
    const endA = a.stepEndTime ?? a.readyAt;
    const endB = b.stepEndTime ?? b.readyAt;
    return endA - endB;
  })[0];

  const isRunning = waitingJobs.length > 0;
  const activeRecipe = actionJob
    ? PROCESSING_RECIPES.find(r => r.id === actionJob.recipeId)
    : soonestWaitJob
    ? PROCESSING_RECIPES.find(r => r.id === soonestWaitJob.recipeId)
    : null;
  const remainSec = soonestWaitJob
    ? Math.max(0, Math.ceil(((soonestWaitJob.stepEndTime ?? soonestWaitJob.readyAt) - now) / 1000))
    : 0;
  const actionIcon = actionMeta?.icon ?? '✓';
  const actionColor = actionMeta?.color ?? '#22c55e';
  const actionCount = jobs.filter(j => getStepInfo(j).needsAction).length;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="iso-prop-group"
      role="button"
      aria-label="Mở Nhà Máy Chế Biến"
      onClick={(e) => {
        e.stopPropagation();
        soundService.playClick();
        onClick();
      }}
    >
      <g className="iso-prop-inner">
        {/* Stable invisible hit area */}
        <rect x="-44" y="-82" width="90" height="106" fill="transparent" />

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

        {/* Hover glow */}
        <ellipse
          cx="2"
          cy="4"
          rx="44"
          ry="18"
          fill="rgba(253,224,71,0.18)"
          stroke="#fde047"
          strokeWidth="2.4"
          className="iso-prop-hover-glow"
        />

        {/* Soft ground contact shadow */}
        <ellipse cx="2" cy="8" rx="38" ry="13" fill="rgba(48,32,12,0.22)" />

        {/* Cozy Red-Roofed Wooden Windmill Workshop */}
        <g>
          <polygon points="8,10 34,-1 32,-42 8,-33" fill="url(#millWallSideGrad)" stroke="#7c5634" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-28,-2 8,10 8,-33 -28,-44" fill="url(#millWallFrontGrad)" stroke="#8c643b" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="-26" y1="-42" x2="-26" y2="-3" stroke="#a67238" strokeWidth="3" />
          <line x1="8" y1="-33" x2="8" y2="9" stroke="#8f5b2d" strokeWidth="3" />
          <line x1="-27" y1="-22" x2="8" y2="-11" stroke="#b37b40" strokeWidth="2.3" />

          {/* Arched workshop door */}
          <path d="M-16,2 L-16,-14 C-16,-22 -4,-19 -4,-10 L-4,6 Z" fill="#9a4e2a" stroke="#6d3418" strokeWidth="1.4" />
          <circle cx="-7" cy="-5" r="1.4" fill="#fde047" />

          {/* Cozy window */}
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

          {/* Pitched Red Roof */}
          <polygon points="-10,-68 24,-55 39,-38 8,-29 -34,-41" fill="url(#millRoofGrad)" stroke="#992a24" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-10,-66 24,-53 35,-39 8,-31" fill="#dc2626" opacity="0.4" />
          {isWinter && (
            <g pointerEvents="none">
              <polygon
                points="-10,-68 24,-55 38,-40 28,-42 15,-49 -6,-59"
                fill="#f8fafc"
                opacity="0.94"
              />
              <path
                d="M-33,-41 Q-22,-57 -10,-68 Q0,-50 10,-31"
                fill="none"
                stroke="#f8fafc"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.9"
              />
            </g>
          )}
          <path d="M-34,-41 L-10,-68 L11,-30" fill="none" stroke="#fff7ed" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-34,-41 L-10,-68 L11,-30" fill="none" stroke="#9a5b32" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />

          {/* Chimney */}
          <rect x="12" y="-70" width="9" height="16" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
          {isRunning && (
            <g className="animate-water-bob">
              <circle cx="17" cy="-78" r="4.5" fill="rgba(255,255,255,0.88)" />
              <circle cx="22" cy="-86" r="5.5" fill="rgba(255,255,255,0.72)" />
            </g>
          )}

          {/* Windmill Sails */}
          <g transform="translate(-10, -48)">
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: '0px 0px',
                animation: isRunning ? 'spinSlow 3.5s linear infinite' : 'spinSlow 26s linear infinite',
              }}
            >
              {[0, 90, 180, 270].map(deg => (
                <g key={deg} transform={`rotate(${deg})`}>
                  <line x1="0" y1="0" x2="0" y2="-30" stroke="#7c4e24" strokeWidth="2.8" strokeLinecap="round" />
                  <rect x="2" y="-29" width="9" height="22" rx="1.8" fill="#fffbeb" stroke="#c49454" strokeWidth="1.2" />
                  <line x1="2" y1="-22" x2="11" y2="-22" stroke="#d4a054" strokeWidth="0.9" opacity="0.55" />
                  <line x1="2" y1="-15" x2="11" y2="-15" stroke="#d4a054" strokeWidth="0.9" opacity="0.55" />
                </g>
              ))}
            </g>
            <circle cx="0" cy="0" r="5" fill="#c88d50" stroke="#7c4e24" strokeWidth="1.5" />
            <circle cx="-1" cy="-1" r="1.6" fill="#fef3c7" />
          </g>
        </g>

        {/* Action-Needed / Ready Bubble */}
        {!readOnly && needsAction && activeRecipe && (
          <g transform="translate(2, -92)" pointerEvents="none">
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
          <g transform="translate(2, -88)" pointerEvents="none">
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
              {activeRecipe.icon} {remainSec}s
            </text>
          </g>
        )}

        {!readOnly && (
          <g transform="translate(2, 22)" pointerEvents="none">
            <rect
              x="-36"
              y="-8"
              width="72"
              height="15"
              rx="7.5"
              fill="rgba(146,84,36,0.9)"
              stroke="#fde68a"
              strokeWidth="1.3"
            />
            <text x="0" y="2.5" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fffbeb">
              Nhà Máy Lv.{factoryLevel}
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
