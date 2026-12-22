import React, { useRef, useState } from 'react';
import { WORLD_H, WORLD_W, WORLD_ZONES, WorldZoneConfig } from '../data/openWorldConfig';
import { soundService } from '../services/sound';
import { Plus, Minus, RotateCcw } from 'lucide-react';

interface OpenWorldHudProps {
  playerPos: { x: number; y: number };
  camPos: { x: number; y: number };
  viewSize: { w: number; h: number };
  zoom: number;
  minZoom: number;
  maxZoom: number;
  currentZone: WorldZoneConfig;
  isVisiting?: boolean;
  onFastTravel: (zone: WorldZoneConfig) => void;
  onJoystickChange: (dx: number, dy: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

const MINI_W = 148;
const MINI_H = Math.round((MINI_W * WORLD_H) / WORLD_W); // 99px exact 3:2 ratio

export const OpenWorldHud: React.FC<OpenWorldHudProps> = ({
  playerPos,
  camPos,
  viewSize,
  zoom,
  minZoom,
  maxZoom,
  currentZone,
  isVisiting = false,
  onFastTravel,
  onJoystickChange,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}) => {
  const [isMinimapCollapsed, setIsMinimapCollapsed] = useState(false);
  const [mobileMapOpen, setMobileMapOpen] = useState(false);

  // Virtual Joystick state
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const MAX_R = 26;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawX = clientX - cx;
    const rawY = clientY - cy;
    const dist = Math.hypot(rawX, rawY);
    const clamped = Math.min(dist, MAX_R);
    const nx = dist > 0 ? rawX / dist : 0;
    const ny = dist > 0 ? rawY / dist : 0;
    setKnob({ x: nx * clamped, y: ny * clamped });
    const strength = dist < 4 ? 0 : clamped / MAX_R;
    onJoystickChange(nx * strength, ny * strength);
  };

  const resetStick = () => {
    draggingRef.current = false;
    setKnob({ x: 0, y: 0 });
    onJoystickChange(0, 0);
  };

  const sx = (x: number) => (x / WORLD_W) * MINI_W;
  const sy = (y: number) => (y / WORLD_H) * MINI_H;

  const camRectX = sx(camPos.x);
  const camRectY = sy(camPos.y);
  const camRectW = Math.min(MINI_W, sx(viewSize.w / zoom));
  const camRectH = Math.min(MINI_H, sy(viewSize.h / zoom));

  const renderMinimapBody = () => (
    <div className="bg-[#fffaf0]/95 backdrop-blur-md border-2 border-amber-800 rounded-2xl p-1.5 shadow-[0_4px_0_rgba(69,26,3,0.45)]">
      <div className="flex items-center justify-between gap-1 px-1 pb-1">
        <span className="text-[9.5px] font-black text-amber-950 flex items-center gap-1 whitespace-nowrap">
          <span>{currentZone.icon}</span>
          {currentZone.shortName}
        </span>
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            soundService.playClick();
            setIsMinimapCollapsed(true);
            setMobileMapOpen(false);
          }}
          className="w-4.5 h-4.5 rounded-full bg-amber-200 hover:bg-amber-300 text-amber-900 flex items-center justify-center transition cursor-pointer"
          aria-label="Thu gọn bản đồ"
          title="Thu gọn bản đồ"
        >
          <Minus size={10} strokeWidth={3} />
        </button>
      </div>

      {/* Stylized clickable world map */}
      <div
        className="relative rounded-xl overflow-hidden border border-amber-700/60"
        style={{ width: MINI_W, height: MINI_H, background: '#5cb847' }}
      >
        {/* Forest North block */}
        <div
          className="absolute rounded-full opacity-90"
          style={{
            left: sx(650),
            top: sy(40),
            width: sx(1100),
            height: sy(410),
            background: '#2f8a4e',
          }}
        />
        {/* Connecting cross (+) paths */}
        <div
          className="absolute rounded-full"
          style={{
            left: sx(1170),
            top: sy(285),
            width: sx(60),
            height: sy(1000),
            background: '#e5cb94',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            left: sx(700),
            top: sy(892),
            width: sx(1220),
            height: sy(56),
            background: '#e5cb94',
          }}
        />
        {/* Farm Center block */}
        <div
          className="absolute rounded-lg border border-emerald-900/40"
          style={{
            left: sx(420),
            top: sy(520),
            width: sx(1320),
            height: sy(560),
            background: '#73d455',
            opacity: 0.45,
          }}
        />
        {/* Pond SW indicator */}
        <div
          className="absolute rounded-full border border-teal-800/50"
          style={{
            left: sx(440),
            top: sy(880),
            width: sx(270),
            height: sy(140),
            background: '#14b8a6',
          }}
        />
        {/* Plaza East block */}
        <div
          className="absolute rounded-xl border border-amber-800/40"
          style={{
            left: sx(1835),
            top: sy(550),
            width: sx(510),
            height: sy(555),
            background: '#e6d8bd',
          }}
        />
        {/* Beach & Ocean South block */}
        <div
          className="absolute rounded-t-xl"
          style={{
            left: sx(520),
            top: sy(1205),
            width: sx(1360),
            height: sy(140),
            background: '#f2d99d',
          }}
        />
        <div
          className="absolute"
          style={{
            left: sx(520),
            top: sy(1335),
            width: sx(1360),
            height: sy(265),
            background: '#0ea5e9',
          }}
        />

        {/* Active Viewport Camera Rectangle */}
        <div
          className="absolute border border-white/85 bg-white/10 rounded-[2px] pointer-events-none"
          style={{
            left: Math.max(0, camRectX),
            top: Math.max(0, camRectY),
            width: camRectW,
            height: camRectH,
          }}
        />

        {/* Fast Travel Zone Markers */}
        {WORLD_ZONES.map(zone => {
          const active = currentZone.id === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              disabled={isVisiting && zone.id !== 'farm'}
              title={`Dịch chuyển tới ${zone.name}`}
              onClick={e => {
                e.stopPropagation();
                soundService.playClick();
                onFastTravel(zone);
                setMobileMapOpen(false);
              }}
              style={{
                left: sx(zone.mapX),
                top: sy(zone.mapY),
                transform: 'translate(-50%, -50%)',
                backgroundColor: zone.dotColor,
              }}
              className={`absolute w-4 h-4 rounded-full border-2 border-white shadow flex items-center justify-center text-[8px] leading-none transition hover:scale-125 active:scale-95 ${
                active ? 'ring-2 ring-amber-950/60 scale-110' : ''
              } disabled:opacity-40`}
            >
              {zone.icon}
            </button>
          );
        })}

        {/* Live Player Position Dot */}
        <span
          className="absolute w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-white shadow pointer-events-none animate-pulse"
          style={{
            left: sx(playerPos.x),
            top: sy(playerPos.y),
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      {/* Tiny quick-travel label strip */}
      <div className="grid grid-cols-4 gap-0.5 mt-1">
        {WORLD_ZONES.map(zone => (
          <button
            key={zone.id}
            type="button"
            disabled={isVisiting && zone.id !== 'farm'}
            onClick={e => {
              e.stopPropagation();
              soundService.playClick();
              onFastTravel(zone);
              setMobileMapOpen(false);
            }}
            className={`px-0.5 py-0.5 rounded-md text-[7.5px] font-black leading-tight text-center truncate transition border ${
              currentZone.id === zone.id
                ? 'bg-amber-900 text-amber-50 border-amber-950'
                : 'bg-amber-100/90 hover:bg-amber-200 text-amber-950 border-amber-400/70'
            } disabled:opacity-40`}
          >
            {zone.shortName.split(' ')[0]}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Top-Right Minimap (collapsible to a compact "🗺️ Bản đồ" pill on all screen sizes) */}
      <div className="hud-minimap-wrap absolute top-12 right-2 sm:top-13 sm:right-3 z-30 pointer-events-auto">
        <div className="hud-minimap-desktop hidden sm:block">
          {isMinimapCollapsed ? (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                soundService.playClick();
                setIsMinimapCollapsed(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#fffaf0]/95 hover:bg-amber-100 backdrop-blur-md border-2 border-amber-800 shadow-[0_3px_0_rgba(69,26,3,0.45)] text-[10.5px] font-black text-amber-950 active:translate-y-0.5 transition cursor-pointer whitespace-nowrap"
              aria-label="Mở rộng bản đồ"
              title="Mở rộng bản đồ"
            >
              <span>🗺️</span>
              <span>Bản đồ</span>
            </button>
          ) : (
            renderMinimapBody()
          )}
        </div>
        <div className="hud-minimap-mobile-toggle sm:hidden">
          {mobileMapOpen ? (
            renderMinimapBody()
          ) : (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                soundService.playClick();
                setMobileMapOpen(true);
                setIsMinimapCollapsed(false);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#fffaf0]/95 hover:bg-amber-100 backdrop-blur-md border-2 border-amber-800 shadow-[0_2px_0_rgba(69,26,3,0.4)] text-[10px] font-black text-amber-950 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              aria-label="Mở rộng bản đồ"
              title="Mở rộng bản đồ"
            >
              <span>🗺️</span>
              <span>Bản đồ</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom-Left Compact Virtual Joystick */}
      <div
        className="hud-joystick-wrap absolute bottom-[58px] left-3 sm:bottom-[64px] sm:left-4 z-30 pointer-events-auto select-none"
        style={{ touchAction: 'none' }}
        onClick={e => e.stopPropagation()}
      >
        <div
          ref={padRef}
          onPointerDown={e => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            draggingRef.current = true;
            updateStick(e.clientX, e.clientY);
          }}
          onPointerMove={e => {
            if (!draggingRef.current) return;
            e.stopPropagation();
            updateStick(e.clientX, e.clientY);
          }}
          onPointerUp={resetStick}
          onPointerCancel={resetStick}
          onLostPointerCapture={resetStick}
          className="relative w-[78px] h-[78px] sm:w-[86px] sm:h-[86px] rounded-full bg-amber-950/32 backdrop-blur-sm border-2 border-white/55 shadow-[0_4px_14px_rgba(0,0,0,0.28)] flex items-center justify-center cursor-grab active:cursor-grabbing"
          aria-label="Cần điều khiển di chuyển"
        >
          {/* Subtle directional tick arrows */}
          <span className="absolute top-1.5 text-[9px] text-white/75 font-black pointer-events-none">▲</span>
          <span className="absolute bottom-1.5 text-[9px] text-white/75 font-black pointer-events-none">▼</span>
          <span className="absolute left-2 text-[9px] text-white/75 font-black pointer-events-none">◀</span>
          <span className="absolute right-2 text-[9px] text-white/75 font-black pointer-events-none">▶</span>
          {/* Draggable knob */}
          <div
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-b from-amber-100 to-amber-300 border-2 border-amber-900 shadow-[0_2px_6px_rgba(0,0,0,0.35)] pointer-events-none transition-transform duration-75"
            style={{
              transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
            }}
          />
        </div>
      </div>

      {/* Bottom-Right Zoom Controls Cluster (+ / 1x / -) & Desktop Controls Hint */}
      <div
        className="hud-zoom-wrap absolute bottom-[58px] right-3 sm:bottom-[64px] sm:right-4 z-30 pointer-events-auto flex flex-col items-end gap-1.5 select-none"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-1 bg-[#fffaf0]/92 backdrop-blur-md border-2 border-amber-800 rounded-full p-1 shadow-[0_3px_0_rgba(69,26,3,0.45)]">
          <button
            type="button"
            disabled={zoom <= minZoom + 0.005}
            onClick={() => {
              soundService.playClick();
              onZoomOut();
            }}
            title="Thu nhỏ bản đồ (-)"
            aria-label="Thu nhỏ bản đồ"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-100 hover:bg-amber-200 active:translate-y-0.5 text-amber-950 border border-amber-600/60 flex items-center justify-center transition disabled:opacity-40 cursor-pointer"
          >
            <Minus size={14} strokeWidth={2.8} />
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onResetZoom();
            }}
            title="Đặt lại góc nhìn 1x"
            aria-label="Đặt lại góc nhìn mặc định 1x"
            className="min-w-[38px] h-7 sm:h-8 px-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 active:translate-y-0.5 text-white text-[10px] sm:text-[11px] font-black border border-emerald-900 flex items-center justify-center gap-0.5 transition tabular-nums cursor-pointer"
          >
            {Math.abs(zoom - 1) > 0.02 ? (
              <span>{zoom.toFixed(1)}x</span>
            ) : (
              <>
                <RotateCcw size={10} strokeWidth={2.8} />
                <span>1x</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={zoom >= maxZoom - 0.005}
            onClick={() => {
              soundService.playClick();
              onZoomIn();
            }}
            title="Phóng to bản đồ (+)"
            aria-label="Phóng to bản đồ"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-100 hover:bg-amber-200 active:translate-y-0.5 text-amber-950 border border-amber-600/60 flex items-center justify-center transition disabled:opacity-40 cursor-pointer"
          >
            <Plus size={14} strokeWidth={2.8} />
          </button>
        </div>

        {/* Subtle Controls Hint (large desktop screens only) */}
        <div className="hidden lg:flex pointer-events-none items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-950/45 backdrop-blur-sm text-amber-50 text-[9.5px] font-bold border border-white/25">
          <span>WASD / ↑↓←→</span>
          <span>·</span>
          <span>Kéo/cuộn zoom</span>
          <span>·</span>
          <span>E tương tác</span>
        </div>
      </div>
    </>
  );
};
