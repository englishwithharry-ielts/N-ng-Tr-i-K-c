import React, { useState } from 'react';
import { GuardDogState } from '../types/game';
import { DOG_BREEDS } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { PetSpriteArt } from './PetSpriteArt';
import { MapProximityLabel } from './MapProximityLabel';

interface GuardDogHouseProps {
  guardDog: GuardDogState;
  x?: number;
  y?: number;
  isFriend?: boolean;
  isNight?: boolean;
  isWinter?: boolean;
  followingPetId?: string | null;
  guardingPetId?: string | null;
  zoom?: number;
  hideLabel?: boolean;
  editorActive?: boolean;
  onClick: () => void;
}

export const GuardDogHouse: React.FC<GuardDogHouseProps> = ({
  guardDog,
  x = 566,
  y = 398,
  isFriend = false,
  isNight = false,
  isWinter = false,
  followingPetId,
  guardingPetId,
  zoom = 1,
  hideLabel = false,
  editorActive = false,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const kennelPetId = guardingPetId === undefined ? (isFriend ? guardDog.breedId : null) : guardingPetId;
  const isOutFollowing =
    !isFriend &&
    Boolean(followingPetId) &&
    Boolean(kennelPetId) &&
    kennelPetId === followingPetId;
  const showKennelPet = Boolean(kennelPetId) && kennelPetId !== followingPetId;
  const breed = DOG_BREEDS.find(b => b.id === kennelPetId) ?? DOG_BREEDS[0];
  const foodPct = Math.max(0, Math.min(100, Math.round(guardDog.foodLevel)));
  const isGuarding = showKennelPet && guardDog.isGuarding && foodPct > 0;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="iso-prop-group"
      role="button"
      aria-label="Mở quản lý Chó Giữ Nhà"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        soundService.playClick();
        onClick();
      }}
    >
      <g className="iso-prop-inner">
        {/* Stable invisible hit area covering doghouse + dog + food bowl */}
        <rect x="-46" y="-56" width="94" height="82" fill="transparent" />

        <defs>
          <linearGradient id="dogHouseFrontGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d49558" />
            <stop offset="100%" stopColor="#ae6e36" />
          </linearGradient>
          <linearGradient id="dogHouseSideGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a66935" />
            <stop offset="100%" stopColor="#7f4c22" />
          </linearGradient>
          <linearGradient id="dogHouseRoofGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#c2410c" />
          </linearGradient>
        </defs>

        {/* Hover glow */}
        <ellipse
          cx="2"
          cy="6"
          rx="46"
          ry="20"
          fill="rgba(253,224,71,0.2)"
          stroke="#fde047"
          strokeWidth="2.4"
          className="iso-prop-hover-glow"
        />

        {/* Soft ground shadow under doghouse */}
        <ellipse cx="-11" cy="9" rx="29" ry="9.5" fill="rgba(48,32,12,0.2)" />

        {/* Wooden Doghouse (Soft 2.5D) */}
        <g transform="translate(-12, 4)">
          <polygon points="8,6 28,-3 28,-28 8,-19" fill="url(#dogHouseSideGrad)" stroke="#683e1d" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-24,-4 8,6 8,-19 -24,-29" fill="url(#dogHouseFrontGrad)" stroke="#683e1d" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-24,-29 8,-19 -8,-42" fill="url(#dogHouseFrontGrad)" stroke="#683e1d" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="-18" y1="-26" x2="-18" y2="-3" stroke="#854d1e" strokeWidth="0.9" opacity="0.35" />
          <line x1="2" y1="-20" x2="2" y2="4" stroke="#854d1e" strokeWidth="0.9" opacity="0.35" />
          <path d="M-16,-1 L-16,-14 C-16,-22 -2,-20 -2,-11 L-2,3 Z" fill={isNight ? '#78350f' : '#3e2210'} stroke="#683e1d" strokeWidth="1.4" />
          {isNight && (
            <g pointerEvents="none">
              <ellipse cx="-9" cy="-8" rx="14" ry="12" fill="rgba(253,224,71,0.22)" />
              <ellipse cx="-9" cy="-6" rx="5.2" ry="7.5" fill="#fde047" opacity="0.72" />
            </g>
          )}
          <polygon points="-9,-45 18,-36 33,-25 8,-16" fill="url(#dogHouseRoofGrad)" stroke="#9a3412" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-7,-43 17,-34 29,-25 8,-19" fill="#fb923c" opacity="0.5" />
          {isWinter && (
            <g pointerEvents="none">
              <polygon points="-9,-45 18,-36 31,-26 19,-28 5,-35 -7,-40" fill="#f8fafc" opacity="0.94" />
              <path d="M-27,-27 L-9,-45 L9,-18" fill="none" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
            </g>
          )}
          <path d="M-28,-27 L-9,-45 L11,-17" fill="none" stroke="#fff7ed" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-28,-27 L-9,-45 L11,-17" fill="none" stroke="#9a5b32" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          {/* Bone plaque above door */}
          <g transform="translate(-8, -28) scale(0.75)">
            <circle cx="-5" cy="-1.2" r="2" fill="#fffbeb" stroke="#a67c52" strokeWidth="0.9" />
            <circle cx="-5" cy="1.2" r="2" fill="#fffbeb" stroke="#a67c52" strokeWidth="0.9" />
            <circle cx="5" cy="-1.2" r="2" fill="#fffbeb" stroke="#a67c52" strokeWidth="0.9" />
            <circle cx="5" cy="1.2" r="2" fill="#fffbeb" stroke="#a67c52" strokeWidth="0.9" />
            <rect x="-5" y="-1.5" width="10" height="3" fill="#fffbeb" />
          </g>
        </g>

        {/* Food Bowl */}
        <g transform="translate(30, 14)">
          <ellipse cx="0" cy="3" rx="9" ry="3.5" fill="rgba(48,32,12,0.2)" />
          <path d="M-8 -1 H8 L7 4 C3 6 -3 6 -7 4 Z" fill="#ef5350" stroke="#b53430" strokeWidth="1.3" strokeLinejoin="round" />
          <ellipse cx="0" cy="-1" rx="7.5" ry="2.8" fill={isGuarding ? '#925e2e' : '#e2e8f0'} stroke="#7c4e24" strokeWidth="0.9" />
          {isGuarding && (
            <g fill="#fbbf24">
              <circle cx="-2.5" cy="-1.2" r="1.4" />
              <circle cx="1.8" cy="-0.8" r="1.5" />
              <circle cx="0" cy="-2.2" r="1.3" />
            </g>
          )}
        </g>

        {/* Cozy Pet Bed accessory */}
        {(guardDog.equippedAccessoryIds ?? []).includes('acc_cozy_bed') && (
          <g transform="translate(-38, 18)" pointerEvents="none">
            <ellipse cx="0" cy="2" rx="11" ry="5.5" fill="rgba(48,32,12,0.18)" />
            <ellipse cx="0" cy="0" rx="10" ry="5" fill="#fb7185" stroke="#be4b62" strokeWidth="1.2" />
            <ellipse cx="0" cy="-1" rx="6.8" ry="3.2" fill="#fff7ed" stroke="#e18094" strokeWidth="0.9" />
          </g>
        )}

        {/* Rubber Ball accessory */}
        {(guardDog.equippedAccessoryIds ?? []).includes('acc_rubber_ball') && (
          <g transform="translate(2, 23)" pointerEvents="none">
            <ellipse cx="0" cy="3.5" rx="4.5" ry="1.8" fill="rgba(48,32,12,0.2)" />
            <circle cx="0" cy="0" r="4.5" fill="#38bdf8" stroke="#0c749e" strokeWidth="1.1" />
            <path d="M-3 -1.5 Q0 1.5 3 -1.5" stroke="#fef08a" strokeWidth="1.2" fill="none" />
          </g>
        )}

        {/* Adorable Home Guard Pet Sprite (hidden when following owner or no guard assigned) */}
        {showKennelPet ? (
          <g transform="translate(14, 14)">
            <PetSpriteArt
              breed={breed}
              equippedIds={guardDog.equippedAccessoryIds ?? []}
              mood="normal"
              x={-26}
              y={-36}
              width={52}
              height={47}
            />

            {!isGuarding && (
              <g pointerEvents="none">
                <text x="16" y="-26" fontSize="9.5" fontWeight="900" fill="#1e3a8a">
                  💤
                </text>
              </g>
            )}
          </g>
        ) : (
          <g transform="translate(10, 12)" pointerEvents="none">
            <rect
              x="-24"
              y="-14"
              width="48"
              height="16"
              rx="8"
              fill={isOutFollowing ? 'rgba(16,185,129,0.92)' : 'rgba(120,113,108,0.86)'}
              stroke={isOutFollowing ? '#d1fae5' : '#e7e5e4'}
              strokeWidth="1.2"
            />
            <text x="0" y="-3" textAnchor="middle" fontSize="7.2" fontWeight="900" fill="#ffffff">
              {isOutFollowing ? 'Theo chủ' : !kennelPetId ? 'Trống' : 'Chưa gác'}
            </text>
          </g>
        )}

        {/* Food/Bone Status Bar */}
        <g transform="translate(-4, -52)" pointerEvents="none">
          <rect
            x="-28"
            y="-9"
            width="56"
            height="16"
            rx="8"
            fill={isGuarding ? 'rgba(21,101,56,0.9)' : 'rgba(153,27,27,0.9)'}
            stroke={isGuarding ? '#bbf7d0' : '#fecaca'}
            strokeWidth="1.5"
          />
          <rect x="-15" y="-2.5" width="35" height="5.5" rx="2.7" fill="rgba(255,255,255,0.24)" />
          <rect
            x="-15"
            y="-2.5"
            width={Math.max(2, (foodPct / 100) * 35)}
            height="5.5"
            rx="2.7"
            fill={foodPct > 40 ? '#4ade80' : foodPct > 15 ? '#facc15' : '#f87171'}
          />
          <text x="-21" y="2.8" textAnchor="middle" fontSize="8.5">
            {isFriend ? '🛡️' : '🦴'}
          </text>
        </g>

        <MapProximityLabel
          text="🐶 Nhà Thú Cưng"
          x={-4}
          y={-76}
          zoom={zoom}
          isHovered={isHovered && !hideLabel}
          editorActive={editorActive}
        />
      </g>
    </g>
  );
};
