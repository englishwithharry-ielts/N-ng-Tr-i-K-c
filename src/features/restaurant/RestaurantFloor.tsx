import React, { useMemo, useRef, useState } from 'react';
import {
  LiveDiningTable,
  RestaurantFurnitureNode,
  RestaurantGridSize,
  RestaurantMenuDish,
  RestaurantStaffMember,
} from './restaurantTypes';
import {
  FURNITURE_TYPE_META,
  getCatalogEntry,
  getDoorTileForSize,
  getGridGeometry,
  gridToIsoScreen,
  isDoorTile,
  isTileBlocked,
  isValidGridTile,
  isoScreenToGrid,
} from './restaurantEngine';
import { getTileDiamondPoints } from '../../data/restaurantConfig';

export interface FloorFloatingBadge {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
}

export interface RestaurantFloorProps {
  gridSize: RestaurantGridSize;
  layout: RestaurantFurnitureNode[];
  staff: RestaurantStaffMember[];
  staffPositions: Record<string, { x: number; y: number }>;
  tables: LiveDiningTable[];
  menu: RestaurantMenuDish[];
  badges: FloorFloatingBadge[];
  zoom?: number;
  isEditMode: boolean;
  selectedId: string | null;
  placingItemId: string | null;
  wcNeedCount: number;
  musicNeedCount: number;
  anyChefAwake: boolean;
  onSelectFurniture: (id: string | null) => void;
  onTileAction: (gx: number, gy: number) => void;
  onMoveFurniture: (id: string, gx: number, gy: number) => void;
  onRotateSelected: () => void;
  onStoreSelected: () => void;
  onSellSelected: () => void;
  onStationClick: (type: 'wc' | 'music') => void;
  onTableClick: (tableId: string) => void;
}

const ROLE_ICON: Record<RestaurantStaffMember['role'], string> = {
  chef: '👨‍🍳',
  waiter: '🍽️',
  cleaner: '🧹',
};

const ROLE_COLOR: Record<RestaurantStaffMember['role'], string> = {
  chef: '#fffaf0',
  waiter: '#f28482',
  cleaner: '#74c69d',
};

/**
 * Full-bleed Restaurant City Isometric Floor Canvas.
 * Supports smooth SVG zoom (default ~1.42x) with exact inverse-CTM tile picking.
 */
export const RestaurantFloor: React.FC<RestaurantFloorProps> = ({
  gridSize,
  layout,
  staff,
  staffPositions,
  tables,
  menu,
  badges,
  zoom = 1.42,
  isEditMode,
  selectedId,
  placingItemId,
  wcNeedCount,
  musicNeedCount,
  anyChefAwake,
  onSelectFurniture,
  onTileAction,
  onMoveFurniture,
  onRotateSelected,
  onStoreSelected,
  onSellSelected,
  onStationClick,
  onTableClick,
}) => {
  const sceneRef = useRef<SVGGElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredTile, setHoveredTile] = useState<{ x: number; y: number } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragStartRef = useRef<{ cx: number; cy: number; gx: number; gy: number; moved: boolean } | null>(null);

  const geom = useMemo(() => getGridGeometry(gridSize), [gridSize]);
  const doorTile = useMemo(() => getDoorTileForSize(gridSize), [gridSize]);
  const doorScreen = useMemo(
    () => gridToIsoScreen(doorTile.x, doorTile.y, gridSize),
    [doorTile, gridSize]
  );

  const tiles = useMemo(() => {
    const out: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) out.push({ x, y });
    }
    return out;
  }, [gridSize]);

  const sortedLayout = useMemo(
    () => [...layout].sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x),
    [layout]
  );

  const tableMap = useMemo(() => {
    const m = new Map<string, LiveDiningTable>();
    tables.forEach((t) => m.set(t.id, t));
    return m;
  }, [tables]);

  const menuMap = useMemo(() => {
    const m = new Map<string, RestaurantMenuDish>();
    menu.forEach((d) => m.set(d.id, d));
    return m;
  }, [menu]);

  // Exact tile picking through active SVG zoom transform
  const clientToGrid = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current;
    const scene = sceneRef.current;
    if (!svg || !scene) return null;
    const ctm = scene.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const p = pt.matrixTransform(ctm.inverse());
    const t = isoScreenToGrid(p.x, p.y, gridSize);
    return isValidGridTile(t.x, t.y, gridSize) ? t : null;
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isEditMode) return;
    setHoveredTile(clientToGrid(e.clientX, e.clientY));
    if (dragStartRef.current && !dragStartRef.current.moved) {
      if (Math.hypot(e.clientX - dragStartRef.current.cx, e.clientY - dragStartRef.current.cy) > 6) {
        dragStartRef.current.moved = true;
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isEditMode || !draggingId || !dragStartRef.current) return;
    const t = clientToGrid(e.clientX, e.clientY);
    if (dragStartRef.current.moved && t && (t.x !== dragStartRef.current.gx || t.y !== dragStartRef.current.gy)) {
      onMoveFurniture(draggingId, t.x, t.y);
    }
    setDraggingId(null);
    dragStartRef.current = null;
  };

  const selectedNode = isEditMode ? layout.find((f) => f.id === selectedId) ?? null : null;
  const floatingMenuPos = useMemo(() => {
    if (!selectedNode) return null;
    const { sx, sy } = gridToIsoScreen(selectedNode.x, selectedNode.y, gridSize);
    return {
      x: Math.max(110, Math.min(610, sx)),
      y: sy < 90 ? sy + 36 : sy - 42,
    };
  }, [gridSize, selectedNode]);

  const { topVertex: T, rightVertex: R, bottomVertex: B, leftVertex: L } = geom;
  const wallHeight = gridSize === 6 ? 62 : gridSize === 8 ? 58 : gridSize === 10 ? 54 : 50;
  const wallTopY = T.y - wallHeight;
  const slabH = 12;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#7eb55e]">
      {/* === FULL-BLEED LAWN, SIDEWALK & COZY STREET BACKDROP === */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rc-lawn-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#92c96f" />
            <stop offset="55%" stopColor="#7cb65b" />
            <stop offset="100%" stopColor="#69a24c" />
          </linearGradient>
        </defs>

        {/* Lush grass base */}
        <rect x="0" y="0" width="1200" height="700" fill="url(#rc-lawn-grad)" />

        {/* Subtle mowed lawn diagonal stripes */}
        {[-200, 80, 360, 640, 920].map((sx) => (
          <polygon
            key={sx}
            points={`${sx},700 ${sx + 140},700 ${sx + 560},0 ${sx + 420},0`}
            fill="#88c066"
            opacity="0.35"
          />
        ))}

        {/* Small cozy isometric sidewalk & paved street along lower front */}
        <polygon points="0,435 1200,700 1200,630 0,365" fill="#e6dcc6" stroke="#c8b89b" strokeWidth="2" />
        <polygon points="0,455 1200,720 1200,655 0,390" fill="#9ca3af" />
        <line x1="0" y1="455" x2="1200" y2="720" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="18 16" opacity="0.7" />

        {/* Secondary warm stone footpath near upper-right garden */}
        <polygon points="600,0 1200,260 1200,220 690,0" fill="#e8dec7" stroke="#c8b89b" strokeWidth="2" />

        {/* Cute low lawn bushes & tiny daisies framing edges */}
        {[
          { x: 110, y: 120, r: 22 },
          { x: 138, y: 136, r: 17 },
          { x: 85, y: 145, r: 16 },
          { x: 1085, y: 115, r: 24 },
          { x: 1118, y: 132, r: 18 },
          { x: 1055, y: 140, r: 16 },
          { x: 145, y: 550, r: 19 },
          { x: 175, y: 565, r: 15 },
          { x: 1060, y: 470, r: 21 },
          { x: 1090, y: 486, r: 16 },
        ].map((b, i) => (
          <g key={i}>
            <ellipse cx={b.x} cy={b.y + b.r * 0.55} rx={b.r * 0.95} ry={b.r * 0.35} fill="rgba(45,106,79,0.22)" />
            <circle cx={b.x} cy={b.y} r={b.r} fill={i % 2 === 0 ? '#52a35a' : '#65b864'} stroke="#2d6a4f" strokeWidth="2.5" />
            <circle cx={b.x - b.r * 0.28} cy={b.y - b.r * 0.25} r={b.r * 0.28} fill="#95d5b2" opacity="0.55" />
          </g>
        ))}

        {/* Scattered meadow flowers */}
        {[
          [240, 90], [310, 175], [920, 95], [985, 225],
          [190, 290], [1030, 340], [340, 610], [880, 560],
        ].map(([fx, fy], i) => (
          <g key={i} transform={`translate(${fx}, ${fy})`}>
            <circle cx="0" cy="0" r="4.5" fill={i % 2 === 0 ? '#fffaf0' : '#fde68a'} />
            <circle cx="0" cy="0" r="1.8" fill="#f59e0b" />
          </g>
        ))}
      </svg>

      {/* === FOREGROUND INTERACTIVE ISOMETRIC FLOOR (SCALED ~1.42x) === */}
      <svg
        ref={svgRef}
        viewBox="0 0 720 430"
        overflow="visible"
        className={`relative z-10 w-full h-full ${isEditMode ? 'touch-none' : ''}`}
        role="img"
        aria-label={`Sàn nhà hàng isometric ${gridSize}×${gridSize}`}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          setHoveredTile(null);
          setDraggingId(null);
          dragStartRef.current = null;
        }}
      >
        <g
          ref={sceneRef}
          transform={`translate(360, 236) scale(${zoom}) translate(-360, -236)`}
        >
          {/* Soft drop shadow on the grass */}
          <polygon
            points={`${T.x},${T.y + 8} ${R.x + 8},${R.y + 10} ${B.x},${B.y + slabH + 10} ${L.x - 8},${L.y + 10}`}
            fill="rgba(30,60,30,0.22)"
          />

          {/* Left Wall */}
          <polygon
            points={`${L.x},${L.y - wallHeight} ${T.x},${wallTopY} ${T.x},${T.y} ${L.x},${L.y}`}
            fill="#fffaf0"
            stroke="#6c4732"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points={`${L.x},${L.y - 22} ${T.x},${T.y - 22} ${T.x},${T.y} ${L.x},${L.y}`}
            fill="#e2b487"
            stroke="#6c4732"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Right Wall */}
          <polygon
            points={`${T.x},${wallTopY} ${R.x},${R.y - wallHeight} ${R.x},${R.y} ${T.x},${T.y}`}
            fill="#f6e7cf"
            stroke="#6c4732"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points={`${T.x},${T.y - 22} ${R.x},${R.y - 22} ${R.x},${R.y} ${T.x},${T.y}`}
            fill="#d2a072"
            stroke="#6c4732"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Base Floor Slab */}
          <polygon points={`${T.x},${T.y} ${R.x},${R.y} ${B.x},${B.y} ${L.x},${L.y}`} fill="#fff3dc" stroke="#6c4732" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points={`${L.x},${L.y} ${B.x},${B.y} ${B.x},${B.y + slabH} ${L.x},${L.y + slabH}`} fill="#c89a6c" stroke="#6c4732" strokeWidth="2" strokeLinejoin="round" />
          <polygon points={`${B.x},${B.y} ${R.x},${R.y} ${R.x},${R.y + slabH} ${B.x},${B.y + slabH}`} fill="#b48354" stroke="#6c4732" strokeWidth="2" strokeLinejoin="round" />

          {/* N × N Isometric Grid Tiles */}
          {tiles.map(({ x, y }) => {
            const pts = getTileDiamondPoints(x, y, gridSize);
            const door = isDoorTile(x, y, gridSize);
            const hovered = hoveredTile?.x === x && hoveredTile?.y === y;
            const activePick = isEditMode && (placingItemId !== null || selectedId !== null);
            const blocked = activePick && isTileBlocked(layout, x, y, gridSize, placingItemId ? null : selectedId);

            let fill = (x + y) % 2 === 0 ? '#fdf0d5' : '#f8e6c1';
            let stroke = '#e4cba3';
            let sw = 0.85;

            if (isEditMode) {
              if (door) {
                fill = 'rgba(245, 158, 11, 0.4)';
                stroke = '#b45309';
                sw = 1.6;
              } else if (activePick) {
                fill = blocked ? 'rgba(239, 68, 68, 0.26)' : 'rgba(16, 185, 129, 0.22)';
                stroke = blocked ? 'rgba(185, 28, 28, 0.55)' : 'rgba(5, 150, 105, 0.48)';
                sw = 1.1;
              }
              if (hovered && !door) {
                fill = blocked ? 'rgba(239, 68, 68, 0.42)' : 'rgba(16, 185, 129, 0.4)';
                stroke = blocked ? '#dc2626' : '#059669';
                sw = 2.2;
              }
            }

            return (
              <polygon
                key={`${x},${y}`}
                points={pts}
                fill={fill}
                stroke={stroke}
                strokeWidth={sw}
                onClick={() => isEditMode && onTileAction(x, y)}
                className={isEditMode ? 'cursor-pointer' : undefined}
              />
            );
          })}

          {/* Locked Entrance Door Mat */}
          <g transform={`translate(${doorScreen.sx}, ${doorScreen.sy}) scale(${geom.furnScale})`} pointerEvents="none">
            <polygon points="-22,0 0,-10 22,0 0,10" fill="#d96b52" stroke="#6c4732" strokeWidth="1.8" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="11">{isEditMode ? '🔒' : '🚪'}</text>
          </g>

          {/* Ghost Preview when placing from inventory/shop */}
          {isEditMode && placingItemId && hoveredTile && !isDoorTile(hoveredTile.x, hoveredTile.y, gridSize) && (() => {
            const p = gridToIsoScreen(hoveredTile.x, hoveredTile.y, gridSize);
            const cat = getCatalogEntry(placingItemId);
            const blocked = isTileBlocked(layout, hoveredTile.x, hoveredTile.y, gridSize, null);
            return (
              <g transform={`translate(${p.sx}, ${p.sy})`} opacity={blocked ? 0.4 : 0.88} pointerEvents="none">
                <ellipse cx="0" cy="4" rx={16 * geom.furnScale} ry={7 * geom.furnScale} fill={blocked ? '#ef4444' : '#10b981'} opacity="0.4" />
                <text x="0" y="3" textAnchor="middle" fontSize={18 * geom.furnScale}>{cat.emoji}</text>
              </g>
            );
          })()}

          {/* Depth-Sorted Isometric Furniture Blocks (NO pill text labels under items) */}
          {sortedLayout.map((node) => {
            const meta = FURNITURE_TYPE_META[node.type];
            const isSelected = isEditMode && selectedId === node.id;
            const isDragMoved = isEditMode && draggingId === node.id && dragStartRef.current?.moved;
            const p =
              isDragMoved && hoveredTile && !isTileBlocked(layout, hoveredTile.x, hoveredTile.y, gridSize, node.id)
                ? gridToIsoScreen(hoveredTile.x, hoveredTile.y, gridSize)
                : gridToIsoScreen(node.x, node.y, gridSize);
            const mirror = node.rotation === 1 || node.rotation === 2 ? -1 : 1;
            const t = node.type === 'table' ? tableMap.get(node.id) : undefined;
            const dish = t ? menuMap.get(t.dishId) : undefined;

            return (
              <g
                key={node.id}
                transform={`translate(${p.sx}, ${p.sy})`}
                opacity={isDragMoved ? 0.82 : 1}
                className={isEditMode ? 'cursor-grab active:cursor-grabbing' : (!isEditMode && (node.type === 'wc' || node.type === 'jukebox' || (t && (t.status === 'dirty' || t.status === 'need')))) ? 'cursor-pointer' : undefined}
                onPointerDown={(e) => {
                  if (!isEditMode) return;
                  e.stopPropagation();
                  if (placingItemId) return;
                  onSelectFurniture(node.id);
                  setDraggingId(node.id);
                  dragStartRef.current = { cx: e.clientX, cy: e.clientY, gx: node.x, gy: node.y, moved: false };
                }}
                onClick={() => {
                  if (isEditMode) return;
                  if (node.type === 'wc') onStationClick('wc');
                  else if (node.type === 'jukebox') onStationClick('music');
                  else if (t) onTableClick(t.id);
                }}
              >
                {isSelected && (
                  <polygon
                    points={`0,${-geom.tileHalfH} ${geom.tileHalfW},0 0,${geom.tileHalfH} ${-geom.tileHalfW},0`}
                    fill="rgba(217,107,82,0.18)"
                    stroke="#d96b52"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                )}

                <g transform={`scale(${geom.furnScale})`}>
                  <g transform={`scale(${mirror}, 1)`}>
                    <polygon points="-22,-2 0,-13 22,-2 0,9" fill={meta.blockTop} stroke={isSelected ? '#d96b52' : '#6c4732'} strokeWidth={isSelected ? 2.6 : 1.8} strokeLinejoin="round" />
                    <polygon points="-22,-2 0,9 0,21 -22,10" fill={meta.blockLeft} stroke="#6c4732" strokeWidth="1.6" strokeLinejoin="round" />
                    <polygon points="0,9 22,-2 22,10 0,21" fill={meta.blockRight} stroke="#6c4732" strokeWidth="1.6" strokeLinejoin="round" />
                  </g>

                  <text x="0" y="1" textAnchor="middle" fontSize="14" pointerEvents="none">
                    {node.type === 'table' && t?.status === 'eating' && dish ? dish.emoji : meta.emoji}
                  </text>

                  {isEditMode && (
                    <circle
                      cx={node.rotation === 0 ? 0 : node.rotation === 1 ? 14 : node.rotation === 2 ? 0 : -14}
                      cy={node.rotation === 0 ? -9 : node.rotation === 2 ? 6 : -2}
                      r="3"
                      fill="#d96b52"
                      stroke="#fffaf0"
                      strokeWidth="1"
                    />
                  )}

                  {!isEditMode && node.type === 'stove' && anyChefAwake && (
                    <circle cx="0" cy="-16" r="3" fill="#f97316" opacity="0.9" />
                  )}
                  {!isEditMode && node.type === 'wc' && wcNeedCount > 0 && (
                    <g transform="translate(15, -14)">
                      <circle cx="0" cy="0" r="8" fill="#0284c7" stroke="#fffaf0" strokeWidth="1.6" />
                      <text x="0" y="3" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fffaf0">{wcNeedCount}</text>
                    </g>
                  )}
                  {!isEditMode && node.type === 'jukebox' && musicNeedCount > 0 && (
                    <g transform="translate(15, -14)">
                      <circle cx="0" cy="0" r="8" fill="#db2777" stroke="#fffaf0" strokeWidth="1.6" />
                      <text x="0" y="3" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fffaf0">{musicNeedCount}</text>
                    </g>
                  )}

                  {!isEditMode && t && t.status === 'waiting' && (
                    <g transform="translate(0, -24)">
                      <rect x="-18" y="-12" width="36" height="4.5" rx="2.2" fill="#fffaf0" stroke="#6c4732" strokeWidth="1" />
                      <rect
                        x="-17"
                        y="-11"
                        width={Math.max(2, (34 * Math.max(0, t.patience)) / 100)}
                        height="2.5"
                        rx="1.2"
                        fill={t.patience >= 50 ? '#10b981' : t.patience >= 20 ? '#f59e0b' : '#ef4444'}
                      />
                      <rect x="-18" y="-6" width="36" height="17" rx="8.5" fill="#fffaf0" stroke={t.patience < 20 ? '#dc2626' : t.patience < 50 ? '#d97706' : '#059669'} strokeWidth="1.6" />
                      <text x="-6" y="6" textAnchor="middle" fontSize="10">{dish?.emoji ?? '🍲'}</text>
                      <text x="7" y="6" textAnchor="middle" fontSize="10">{t.patience < 20 ? '😡' : t.patience < 50 ? '😐' : '😊'}</text>
                    </g>
                  )}
                  {!isEditMode && t && t.status === 'need' && (
                    <g transform="translate(0, -22)">
                      <rect x="-15" y="-6" width="30" height="17" rx="8.5" fill={t.needType === 'wc' ? '#e0f2fe' : '#fce7f3'} stroke={t.needType === 'wc' ? '#0284c7' : '#db2777'} strokeWidth="1.8" />
                      <text x="0" y="6" textAnchor="middle" fontSize="11">{t.needType === 'wc' ? '🚻' : '🎵'}</text>
                    </g>
                  )}
                  {!isEditMode && t && t.status === 'dirty' && (
                    <g transform="translate(12, -14)">
                      <circle cx="0" cy="0" r="9" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
                      <text x="0" y="3.5" textAnchor="middle" fontSize="10">{t.dirtyAgeSec >= 10 ? '🪰' : '🧹'}</text>
                    </g>
                  )}
                  {!isEditMode && t && t.status === 'angry' && (
                    <text x="0" y="-16" textAnchor="middle" fontSize="14">😡</text>
                  )}
                </g>
              </g>
            );
          })}

          {/* Staff Avatars on Floor */}
          {!isEditMode &&
            staff.map((s) => {
              const p = staffPositions[s.id] ?? { x: 360, y: 254 };
              return (
                <g
                  key={s.id}
                  transform={`translate(${p.x}, ${p.y}) scale(${Math.max(0.75, geom.furnScale)})`}
                  style={{ transition: 'transform 300ms ease-out' }}
                  pointerEvents="none"
                >
                  <circle cx="0" cy="0" r="12" fill={ROLE_COLOR[s.role]} stroke="#6c4732" strokeWidth="2" />
                  <text x="0" y="4" textAnchor="middle" fontSize="12">{ROLE_ICON[s.role]}</text>
                  {s.isSleeping && (
                    <g transform="translate(14, -14)">
                      <rect x="-12" y="-8" width="24" height="14" rx="7" fill="#ffe4e6" stroke="#dc2626" strokeWidth="1.4" />
                      <text x="0" y="2.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#be123c">😴</text>
                    </g>
                  )}
                </g>
              );
            })}

          {/* Edit Mode Floating 3-Button Menu */}
          {isEditMode && selectedNode && floatingMenuPos && (() => {
            const cat = getCatalogEntry(selectedNode.itemId);
            return (
              <g transform={`translate(${floatingMenuPos.x}, ${floatingMenuPos.y})`} onPointerDown={(e) => e.stopPropagation()}>
                <rect x="-98" y="-15" width="196" height="30" rx="15" fill="#fffaf0" stroke="#6c4732" strokeWidth="2.2" />
                <g transform="translate(-64, 0)" onClick={onRotateSelected} className="cursor-pointer">
                  <rect x="-29" y="-11" width="58" height="22" rx="11" fill="#fdecc8" stroke="#6c4732" strokeWidth="1.3" />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#6c4732">🔄 Xoay</text>
                </g>
                <g transform="translate(0, 0)" onClick={onStoreSelected} className="cursor-pointer">
                  <rect x="-29" y="-11" width="58" height="22" rx="11" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.3" />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0369a1">📦 Cất</text>
                </g>
                <g transform="translate(64, 0)" onClick={onSellSelected} className="cursor-pointer">
                  <rect x="-29" y="-11" width="58" height="22" rx="11" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.3" />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#b91c1c">+{cat.sellPrice}🪙</text>
                </g>
              </g>
            );
          })()}

          {/* Floating Reward / Feedback Badges */}
          {!isEditMode &&
            badges.map((b) => (
              <g key={b.id} transform={`translate(${b.x}, ${b.y})`} pointerEvents="none">
                <rect
                  x={-b.text.length * 3.1 - 8}
                  y="-9"
                  width={b.text.length * 6.2 + 16}
                  height="16"
                  rx="8"
                  fill="#fffaf0"
                  stroke={b.color}
                  strokeWidth="1.5"
                />
                <text x="0" y="2.5" textAnchor="middle" fontSize="8.8" fontWeight="900" fill={b.color}>
                  {b.text}
                </text>
              </g>
            ))}
        </g>
      </svg>
    </div>
  );
};
