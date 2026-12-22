import React, { useMemo, useState } from 'react';
import {
  CustomMapItem,
  DEFAULT_MAP_LAYOUT,
  MAP_LAYOUT_DRAFT_KEY,
  MapItemOverride,
  MapLayoutConfig,
  clearAdminCheckCache,
  cloneMapLayout,
  saveMapLayoutToSheet,
} from '../services/cloudSync';
import {
  EditableDefaultItemMeta,
  MAP_SPRITE_CATALOG,
  MapSpriteKey,
  getMapSprite,
} from './OpenWorldScenery';

export type AdminEditorMode = 'select' | 'add' | 'delete';
export type CoreClusterKey = 'fishPond' | 'petHouse' | 'farmGrid' | 'livestockPen' | 'processingMill';

const CORE_CLUSTER_KEYS: CoreClusterKey[] = [
  'fishPond',
  'petHouse',
  'farmGrid',
  'livestockPen',
  'processingMill',
];

const CORE_CLUSTER_META: Record<CoreClusterKey, { label: string; icon: string; hint: string }> = {
  fishPond: { label: 'Ao cá', icon: '🐟', hint: 'Ôm khít hố ao trũng phía Tây' },
  petHouse: { label: 'Nhà thú cưng', icon: '🐶', hint: 'Dời sang bãi cỏ trống sát nông trại' },
  farmGrid: { label: 'Ruộng 20 ô', icon: '🌾', hint: 'Căn cụm 20 ô đất & bật/tắt hàng rào' },
  livestockPen: { label: 'Chuồng thú', icon: '🐄', hint: 'Căn trong bãi đất phía Đông' },
  processingMill: { label: 'Xưởng chế biến', icon: '🏭', hint: 'Căn xưởng bên Đông-Bắc' },
};

function isCoreClusterKey(id: string | null): id is CoreClusterKey {
  return id !== null && CORE_CLUSTER_KEYS.includes(id as CoreClusterKey);
}

function formatTsJsonConfig(layout: MapLayoutConfig): string {
  const farmOx = 680;
  const farmOy = 510;
  const farmOriginX = 430;
  const farmOriginY = 185;
  const gridShiftX = layout.farmGrid.x - DEFAULT_MAP_LAYOUT.farmGrid.x;
  const gridShiftY = layout.farmGrid.y - DEFAULT_MAP_LAYOUT.farmGrid.y;

  const cleanObj = {
    fishPond: layout.fishPond,
    petHouse: layout.petHouse,
    farmGrid: layout.farmGrid,
    livestockPen: layout.livestockPen,
    processingMill: layout.processingMill,
    showFence: layout.showFence,
    overrides: layout.overrides,
    customItems: layout.customItems,
    hiddenIds: layout.hiddenIds,
  };

  return `// Dán vào src/data/openWorldConfig.ts hoặc lưu vào Sheet (getMapLayout)
// Tham chiếu nhanh local farm:
//   FARM_ORIGIN: (${farmOriginX + gridShiftX}, ${farmOriginY + gridShiftY})
//   fishPond local: (${layout.fishPond.x - farmOx}, ${layout.fishPond.y - farmOy})
//   petHouse local: (${layout.petHouse.x - farmOx}, ${layout.petHouse.y - farmOy})
//   livestockPen local: (${layout.livestockPen.x - farmOx}, ${layout.livestockPen.y - farmOy})
export const MAP_LAYOUT_CONFIG = ${JSON.stringify(cleanObj, null, 2)} as const;`;
}

interface AdminMapCalibratorProps {
  userId: string;
  isOpen: boolean;
  onToggleOpen: (open: boolean) => void;
  editorMode: AdminEditorMode;
  onChangeEditorMode: (mode: AdminEditorMode) => void;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  addSpriteKey: MapSpriteKey;
  onChangeAddSpriteKey: (key: MapSpriteKey) => void;
  allDefaultItems: EditableDefaultItemMeta[];
  layout: MapLayoutConfig;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateLayout: (next: MapLayoutConfig, recordHistory?: boolean) => void;
  onToggleHidden: (id: string) => void;
  onDeleteCustomItem: (id: string) => void;
  onResetSingleOverride: (id: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onLogout?: () => void;
}

type PanelTab = 'inspect' | 'add' | 'layers';

export const AdminMapCalibrator: React.FC<AdminMapCalibratorProps> = ({
  userId,
  isOpen,
  onToggleOpen,
  editorMode,
  onChangeEditorMode,
  selectedId,
  onSelectId,
  addSpriteKey,
  onChangeAddSpriteKey,
  allDefaultItems,
  layout,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onUpdateLayout,
  onToggleHidden,
  onDeleteCustomItem,
  onResetSingleOverride,
  onShowToast,
  onLogout,
}) => {
  const [panelTab, setPanelTab] = useState<PanelTab>('inspect');
  const [layerSearch, setLayerSearch] = useState('');
  const [layerFilter, setLayerFilter] = useState<'all' | 'core' | 'custom' | 'hidden' | 'modified'>('all');
  const [savingSheet, setSavingSheet] = useState(false);
  const [copyPreview, setCopyPreview] = useState<string | null>(null);
  const [lockRatio, setLockRatio] = useState(true);

  const hiddenSet = useMemo(() => new Set(layout.hiddenIds), [layout.hiddenIds]);

  const selectedCustom: CustomMapItem | null = useMemo(
    () => (selectedId ? layout.customItems.find(c => c.id === selectedId) ?? null : null),
    [layout.customItems, selectedId]
  );

  const selectedDefaultMeta: EditableDefaultItemMeta | null = useMemo(
    () => (selectedId ? allDefaultItems.find(m => m.id === selectedId) ?? null : null),
    [allDefaultItems, selectedId]
  );

  const selectedCoreKey: CoreClusterKey | null = isCoreClusterKey(selectedId) ? selectedId : null;

  // Resolve current inspector values
  const inspectorValues = useMemo(() => {
    if (selectedCoreKey) {
      const e = layout[selectedCoreKey];
      const meta = CORE_CLUSTER_META[selectedCoreKey];
      return {
        kind: 'core' as const,
        id: selectedCoreKey,
        label: meta.label,
        icon: meta.icon,
        hint: meta.hint,
        x: e.x,
        y: e.y,
        scaleX: e.scaleX ?? e.scale,
        scaleY: e.scaleY ?? e.scale,
        zIndex: e.zIndex ?? 20,
        isHidden: hiddenSet.has(selectedCoreKey),
      };
    }
    if (selectedCustom) {
      const cat = MAP_SPRITE_CATALOG.find(c => c.key === selectedCustom.spriteKey);
      return {
        kind: 'custom' as const,
        id: selectedCustom.id,
        label: selectedCustom.label ?? cat?.label ?? selectedCustom.spriteKey,
        icon: cat?.icon ?? '✨',
        hint: `Item thêm mới (${selectedCustom.spriteKey})`,
        x: selectedCustom.x,
        y: selectedCustom.y,
        scaleX: selectedCustom.scaleX,
        scaleY: selectedCustom.scaleY,
        zIndex: selectedCustom.zIndex,
        isHidden: hiddenSet.has(selectedCustom.id),
      };
    }
    if (selectedDefaultMeta) {
      const ov = layout.overrides[selectedDefaultMeta.id];
      return {
        kind: 'default' as const,
        id: selectedDefaultMeta.id,
        label: selectedDefaultMeta.label,
        icon: selectedDefaultMeta.icon,
        hint: `Vật thể mặc định · ${selectedDefaultMeta.category}`,
        x: ov?.x ?? selectedDefaultMeta.x,
        y: ov?.y ?? selectedDefaultMeta.y,
        scaleX: ov?.scaleX ?? selectedDefaultMeta.scaleX,
        scaleY: ov?.scaleY ?? selectedDefaultMeta.scaleY,
        zIndex: ov?.zIndex ?? selectedDefaultMeta.zIndex,
        isHidden: hiddenSet.has(selectedDefaultMeta.id),
      };
    }
    return null;
  }, [selectedCoreKey, selectedCustom, selectedDefaultMeta, layout, hiddenSet]);

  const applyInspectorPatch = (patch: Partial<{ x: number; y: number; scaleX: number; scaleY: number; zIndex: number }>) => {
    if (!inspectorValues) return;
    const next = cloneMapLayout(layout);

    const clampX = (v: number) => Math.max(0, Math.min(2400, Math.round(v)));
    const clampY = (v: number) => Math.max(0, Math.min(1600, Math.round(v)));
    const clampS = (v: number) => Math.max(0.2, Math.min(3.0, Math.round(v * 100) / 100));
    const clampZ = (v: number) => Math.max(-20, Math.min(200, Math.round(v)));

    let sx = patch.scaleX !== undefined ? clampS(patch.scaleX) : inspectorValues.scaleX;
    let sy = patch.scaleY !== undefined ? clampS(patch.scaleY) : inspectorValues.scaleY;
    if (lockRatio) {
      if (patch.scaleX !== undefined && patch.scaleY === undefined) sy = sx;
      else if (patch.scaleY !== undefined && patch.scaleX === undefined) sx = sy;
    }

    const nx = patch.x !== undefined ? clampX(patch.x) : inspectorValues.x;
    const ny = patch.y !== undefined ? clampY(patch.y) : inspectorValues.y;
    const nz = patch.zIndex !== undefined ? clampZ(patch.zIndex) : inspectorValues.zIndex;

    if (inspectorValues.kind === 'core') {
      const k = inspectorValues.id as CoreClusterKey;
      next[k] = {
        x: nx,
        y: ny,
        scale: Math.round(((sx + sy) / 2) * 100) / 100,
        scaleX: sx,
        scaleY: sy,
        zIndex: nz,
      };
    } else if (inspectorValues.kind === 'custom') {
      const idx = next.customItems.findIndex(c => c.id === inspectorValues.id);
      if (idx >= 0) {
        next.customItems[idx] = {
          ...next.customItems[idx],
          x: nx,
          y: ny,
          scaleX: sx,
          scaleY: sy,
          zIndex: nz,
        };
      }
    } else {
      const prev: MapItemOverride = next.overrides[inspectorValues.id] ?? {};
      next.overrides[inspectorValues.id] = {
        ...prev,
        x: nx,
        y: ny,
        scaleX: sx,
        scaleY: sy,
        zIndex: nz,
      };
    }

    onUpdateLayout(next, false);
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(MAP_LAYOUT_DRAFT_KEY, JSON.stringify(layout));
      onShowToast('Đã lưu nháp bản đồ vào máy (localStorage)!', 'success');
    } catch {
      onShowToast('Không thể lưu nháp vào máy.', 'error');
    }
  };

  const handleSaveSheet = async () => {
    setSavingSheet(true);
    try {
      const res = await saveMapLayoutToSheet(userId, layout);
      if (res.ok) {
        try {
          localStorage.setItem(MAP_LAYOUT_DRAFT_KEY, JSON.stringify(layout));
        } catch {
          // ignore
        }
        onShowToast('Đã lưu toàn bộ overrides + customItems + hiddenIds lên Sheet!', 'success');
      } else {
        onShowToast(res.error ?? 'Lưu lên Sheet thất bại.', 'error');
      }
    } finally {
      setSavingSheet(false);
    }
  };

  const handleCopyTsJson = async () => {
    const snippet = formatTsJsonConfig(layout);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snippet);
        onShowToast('Đã copy TS/JSON config vào clipboard!', 'success');
        setCopyPreview(null);
        return;
      }
    } catch {
      // fallback textarea
    }
    setCopyPreview(snippet);
    onShowToast('Đã mở khung copy TS/JSON config bên dưới.', 'info');
  };

  const handleResetAll = () => {
    try {
      localStorage.removeItem(MAP_LAYOUT_DRAFT_KEY);
    } catch {
      // ignore
    }
    onUpdateLayout(cloneMapLayout(DEFAULT_MAP_LAYOUT), true);
    onSelectId(null);
    onShowToast('Đã đưa toàn bộ bản đồ về mặc định.', 'info');
  };

  const handleLogoutClick = () => {
    clearAdminCheckCache();
    onShowToast('Đã xóa cache Admin và đăng xuất.', 'info');
    onLogout?.();
  };

  const layerRows = useMemo(() => {
    const q = layerSearch.trim().toLowerCase();
    type Row = {
      id: string;
      label: string;
      icon: string;
      tag: 'Cụm' | 'Mới' | 'Mặc định';
      isHidden: boolean;
      isModified: boolean;
    };
    const rows: Row[] = [
      ...CORE_CLUSTER_KEYS.map(k => ({
        id: k,
        label: CORE_CLUSTER_META[k].label,
        icon: CORE_CLUSTER_META[k].icon,
        tag: 'Cụm' as const,
        isHidden: hiddenSet.has(k),
        isModified:
          layout[k].x !== DEFAULT_MAP_LAYOUT[k].x ||
          layout[k].y !== DEFAULT_MAP_LAYOUT[k].y ||
          (layout[k].scaleX ?? layout[k].scale) !== 1 ||
          (layout[k].scaleY ?? layout[k].scale) !== 1,
      })),
      ...layout.customItems.map(c => {
        const cat = MAP_SPRITE_CATALOG.find(m => m.key === c.spriteKey);
        return {
          id: c.id,
          label: c.label ?? cat?.label ?? c.spriteKey,
          icon: cat?.icon ?? '✨',
          tag: 'Mới' as const,
          isHidden: hiddenSet.has(c.id),
          isModified: true,
        };
      }),
      ...allDefaultItems.map(m => ({
        id: m.id,
        label: m.label,
        icon: m.icon,
        tag: 'Mặc định' as const,
        isHidden: hiddenSet.has(m.id),
        isModified: Boolean(layout.overrides[m.id]),
      })),
    ];

    return rows.filter(r => {
      if (layerFilter === 'core' && r.tag !== 'Cụm') return false;
      if (layerFilter === 'custom' && r.tag !== 'Mới') return false;
      if (layerFilter === 'hidden' && !r.isHidden) return false;
      if (layerFilter === 'modified' && !r.isModified) return false;
      if (q && !r.label.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allDefaultItems, hiddenSet, layerFilter, layerSearch, layout]);

  if (!isOpen) {
    return (
      <div className="fixed top-20 left-3 z-40">
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100/95 hover:bg-amber-200 text-amber-950 font-black text-xs border-2 border-amber-700 shadow-lg transition cursor-pointer"
          title="Mở bảng căn chỉnh bản đồ dành cho Admin"
        >
          <span>🛠️</span>
          <span>Căn Map (Admin)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed top-20 left-3 z-40 w-[332px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-170px)] flex flex-col rounded-2xl bg-[#fff8ec]/95 backdrop-blur-sm border-[2.5px] border-amber-800 shadow-2xl text-amber-950 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-amber-200/85 border-b border-amber-700/40 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm">🛠️</span>
          <span className="font-black text-xs truncate">Căn Map (Admin)</span>
          <span className="text-[9px] font-black text-emerald-800 bg-emerald-100 border border-emerald-400 px-1.5 py-0.5 rounded">
            Sheet ✓
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Hoàn tác (Ctrl+Z)"
            className={`px-1.5 py-0.5 rounded border text-[10px] font-black ${
              canUndo ? 'bg-white hover:bg-amber-50 border-amber-500 cursor-pointer' : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
            }`}
          >
            ↩
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Làm lại (Ctrl+Y)"
            className={`px-1.5 py-0.5 rounded border text-[10px] font-black ${
              canRedo ? 'bg-white hover:bg-amber-50 border-amber-500 cursor-pointer' : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
            }`}
          >
            ↪
          </button>
          <button
            type="button"
            onClick={() => onToggleOpen(false)}
            className="w-6 h-6 rounded-full bg-amber-100 hover:bg-white text-amber-900 font-black text-xs border border-amber-700/40 flex items-center justify-center cursor-pointer"
            aria-label="Thu gọn bảng căn map"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Direct Canvas Modes */}
      <div className="grid grid-cols-3 gap-1 px-2.5 pt-2 shrink-0">
        {([
          { id: 'select', label: 'Chọn/Kéo', icon: '✋' },
          { id: 'add', label: 'Thêm item', icon: '➕' },
          { id: 'delete', label: 'Xóa/Ẩn', icon: '🗑️' },
        ] as const).map(m => {
          const active = editorMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onChangeEditorMode(m.id);
                if (m.id === 'add') setPanelTab('add');
              }}
              className={`py-1.5 px-1 rounded-xl text-[10.5px] font-black border transition cursor-pointer flex items-center justify-center gap-1 ${
                active
                  ? m.id === 'delete'
                    ? 'bg-rose-600 text-white border-rose-900 shadow-sm'
                    : m.id === 'add'
                      ? 'bg-emerald-600 text-white border-emerald-900 shadow-sm'
                      : 'bg-amber-600 text-white border-amber-900 shadow-sm'
                  : 'bg-white/90 text-amber-950 border-amber-300 hover:bg-amber-50'
              }`}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub Tabs */}
      <div className="grid grid-cols-3 gap-1 px-2.5 py-1.5 border-b border-amber-300/70 shrink-0">
        {([
          { id: 'inspect', label: 'Chỉnh' },
          { id: 'add', label: `Sprite (${MAP_SPRITE_CATALOG.length})` },
          { id: 'layers', label: `Layer (${allDefaultItems.length + CORE_CLUSTER_KEYS.length + layout.customItems.length})` },
        ] as const).map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setPanelTab(t.id)}
            className={`py-1 rounded-lg text-[10px] font-black border cursor-pointer ${
              panelTab === t.id
                ? 'bg-amber-900 text-amber-50 border-amber-950'
                : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Scrollable Body */}
      <div className="p-2.5 space-y-2 overflow-y-auto flex-1 min-h-0">
        {editorMode === 'add' && (
          <div className="text-[10px] font-bold bg-emerald-50 border border-emerald-400 text-emerald-900 px-2 py-1.5 rounded-xl">
            Chế độ <strong>Thêm item</strong>: chọn sprite rồi click lên bản đồ để đặt mới.
          </div>
        )}
        {editorMode === 'delete' && (
          <div className="text-[10px] font-bold bg-rose-50 border border-rose-400 text-rose-900 px-2 py-1.5 rounded-xl">
            Chế độ <strong>Xóa/Ẩn</strong>: click item thêm mới để xóa, hoặc item gốc để ẩn (khôi phục ở tab Layer / Undo).
          </div>
        )}

        {/* TAB 1: INSPECT */}
        {panelTab === 'inspect' && (
          <>
            {/* Quick core cluster pills */}
            <div className="flex flex-wrap gap-1">
              {CORE_CLUSTER_KEYS.map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    onSelectId(k);
                    onChangeEditorMode('select');
                  }}
                  className={`px-1.5 py-1 rounded-lg text-[10px] font-black border cursor-pointer ${
                    selectedId === k
                      ? 'bg-amber-600 text-white border-amber-900'
                      : 'bg-white text-amber-950 border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  {CORE_CLUSTER_META[k].icon} {CORE_CLUSTER_META[k].label}
                </button>
              ))}
            </div>

            {inspectorValues ? (
              <div className="rounded-xl bg-white/90 border border-amber-300 p-2.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-black text-amber-950">
                      {inspectorValues.icon} {inspectorValues.label}
                    </div>
                    <div className="text-[9.5px] font-bold text-amber-700">
                      {inspectorValues.hint} · <span className="font-mono">{inspectorValues.id}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleHidden(inspectorValues.id)}
                      className="px-1.5 py-0.5 rounded border border-amber-400 bg-amber-50 hover:bg-amber-100 text-[10px] font-black cursor-pointer"
                      title={inspectorValues.isHidden ? 'Hiện lại' : 'Ẩn vật thể'}
                    >
                      {inspectorValues.isHidden ? '👁️ Hiện' : '🙈 Ẩn'}
                    </button>
                    {inspectorValues.kind === 'custom' && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomItem(inspectorValues.id)}
                        className="px-1.5 py-0.5 rounded border border-rose-400 bg-rose-50 hover:bg-rose-100 text-rose-800 text-[10px] font-black cursor-pointer"
                      >
                        Xóa
                      </button>
                    )}
                    {inspectorValues.kind === 'default' && layout.overrides[inspectorValues.id] && (
                      <button
                        type="button"
                        onClick={() => onResetSingleOverride(inspectorValues.id)}
                        className="px-1.5 py-0.5 rounded border border-stone-400 bg-stone-50 hover:bg-stone-100 text-stone-700 text-[10px] font-black cursor-pointer"
                        title="Đưa riêng item này về mặc định"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* X */}
                <NumberSlider
                  label="X (ngang)"
                  value={inspectorValues.x}
                  min={0}
                  max={2400}
                  step={1}
                  nudge={10}
                  onChange={v => applyInspectorPatch({ x: v })}
                />

                {/* Y */}
                <NumberSlider
                  label="Y (dọc)"
                  value={inspectorValues.y}
                  min={0}
                  max={1600}
                  step={1}
                  nudge={10}
                  onChange={v => applyInspectorPatch({ y: v })}
                />

                {/* Ratio lock */}
                <label className="flex items-center justify-between text-[10px] font-bold text-amber-800 cursor-pointer pt-0.5">
                  <span>Khóa tỷ lệ scaleX / scaleY</span>
                  <input
                    type="checkbox"
                    checked={lockRatio}
                    onChange={e => setLockRatio(e.target.checked)}
                    className="accent-amber-600 cursor-pointer"
                  />
                </label>

                <NumberSlider
                  label="scaleX"
                  value={inspectorValues.scaleX}
                  min={0.2}
                  max={3.0}
                  step={0.02}
                  nudge={0.05}
                  accent="emerald"
                  onChange={v => applyInspectorPatch({ scaleX: v })}
                />
                <NumberSlider
                  label="scaleY"
                  value={inspectorValues.scaleY}
                  min={0.2}
                  max={3.0}
                  step={0.02}
                  nudge={0.05}
                  accent="emerald"
                  onChange={v => applyInspectorPatch({ scaleY: v })}
                />
                <NumberSlider
                  label="zIndex (lớp)"
                  value={inspectorValues.zIndex}
                  min={-20}
                  max={200}
                  step={1}
                  nudge={2}
                  accent="sky"
                  onChange={v => applyInspectorPatch({ zIndex: v })}
                />
              </div>
            ) : (
              <div className="rounded-xl bg-white/80 border border-dashed border-amber-400 p-3 text-center text-[11px] font-bold text-amber-800">
                Click trực tiếp lên bất kỳ công trình/cây cối/item nào trên bản đồ để chọn & kéo thả, hoặc chọn từ danh sách Layer.
              </div>
            )}

            {/* Toggle Fence */}
            <label className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-white/85 border border-amber-300 cursor-pointer">
              <span className="text-[11px] font-black">Hiển thị hàng rào ruộng</span>
              <input
                type="checkbox"
                checked={layout.showFence}
                onChange={e =>
                  onUpdateLayout({ ...cloneMapLayout(layout), showFence: e.target.checked }, true)
                }
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </label>
          </>
        )}

        {/* TAB 2: ADD SPRITE CATALOG */}
        {panelTab === 'add' && (
          <div className="grid grid-cols-3 gap-1.5">
            {MAP_SPRITE_CATALOG.map(entry => {
              const spriteUrl = getMapSprite(entry.key);
              const active = addSpriteKey === entry.key && editorMode === 'add';
              return (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => {
                    onChangeAddSpriteKey(entry.key);
                    onChangeEditorMode('add');
                    onShowToast(`Đã chọn "${entry.label}" — click lên bản đồ để đặt!`, 'info');
                  }}
                  className={`p-1.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-0.5 ${
                    active
                      ? 'bg-emerald-100 border-emerald-700 ring-2 ring-emerald-500'
                      : 'bg-white/90 border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  <div className="w-9 h-9 flex items-center justify-center">
                    {spriteUrl ? (
                      <img src={spriteUrl} alt={entry.label} className="max-w-full max-h-full object-contain" />
                    ) : (
                      <span className="text-xl">{entry.icon}</span>
                    )}
                  </div>
                  <span className="text-[9.5px] font-black leading-tight line-clamp-1">{entry.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* TAB 3: LAYERS */}
        {panelTab === 'layers' && (
          <div className="space-y-2">
            <input
              type="text"
              value={layerSearch}
              onChange={e => setLayerSearch(e.target.value)}
              placeholder="Tìm tên hoặc ID (vd: pine, lamp...)"
              className="w-full px-2.5 py-1.5 rounded-xl border border-amber-400 bg-white text-[11px] font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <div className="flex flex-wrap gap-1">
              {([
                { id: 'all', label: 'Tất cả' },
                { id: 'core', label: 'Cụm' },
                { id: 'custom', label: `Mới (${layout.customItems.length})` },
                { id: 'modified', label: 'Đã sửa' },
                { id: 'hidden', label: `Ẩn (${layout.hiddenIds.length})` },
              ] as const).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLayerFilter(f.id)}
                  className={`px-2 py-0.5 rounded-lg text-[9.5px] font-black border cursor-pointer ${
                    layerFilter === f.id
                      ? 'bg-amber-700 text-white border-amber-950'
                      : 'bg-white text-amber-900 border-amber-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="space-y-1 max-h-56 overflow-y-auto pr-0.5">
              {layerRows.map(row => {
                const isSel = selectedId === row.id;
                return (
                  <div
                    key={row.id}
                    className={`flex items-center justify-between gap-1 px-2 py-1 rounded-xl border text-[10.5px] ${
                      isSel
                        ? 'bg-amber-100 border-amber-700 font-black'
                        : 'bg-white/90 border-amber-200 hover:bg-amber-50'
                    } ${row.isHidden ? 'opacity-55' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectId(row.id);
                        onChangeEditorMode('select');
                        setPanelTab('inspect');
                      }}
                      className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span>{row.icon}</span>
                      <span className="truncate font-bold">{row.label}</span>
                      {row.tag === 'Mới' && (
                        <span className="text-[8.5px] px-1 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                          Mới
                        </span>
                      )}
                      {row.isModified && row.tag !== 'Mới' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" title="Đã chỉnh" />
                      )}
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleHidden(row.id)}
                        className="px-1 py-0.5 rounded hover:bg-amber-200/70 text-[10px] cursor-pointer"
                        title={row.isHidden ? 'Hiện' : 'Ẩn'}
                      >
                        {row.isHidden ? '👁️' : '🙈'}
                      </button>
                      {row.tag === 'Mới' && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomItem(row.id)}
                          className="px-1 py-0.5 rounded hover:bg-rose-100 text-rose-700 text-[10px] font-black cursor-pointer"
                          title="Xóa item thêm mới"
                        >
                          ✕
                        </button>
                      )}
                      {row.tag === 'Mặc định' && row.isModified && (
                        <button
                          type="button"
                          onClick={() => onResetSingleOverride(row.id)}
                          className="px-1 py-0.5 rounded hover:bg-stone-200 text-stone-700 text-[10px] font-black cursor-pointer"
                          title="Reset về mặc định"
                        >
                          ↺
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {layerRows.length === 0 && (
                <div className="text-center text-[10.5px] font-bold text-amber-700 py-4">
                  Không có vật thể khớp bộ lọc.
                </div>
              )}
            </div>
          </div>
        )}

        {copyPreview && (
          <textarea
            readOnly
            value={copyPreview}
            onFocus={e => e.currentTarget.select()}
            className="w-full h-28 p-2 rounded-xl border border-amber-400 bg-white font-mono text-[9.5px] leading-tight text-stone-800"
          />
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-2.5 border-t border-amber-300/80 bg-[#fff3dc] space-y-1.5 shrink-0">
        <div className="text-[9.5px] font-bold text-amber-800 flex items-center justify-between px-0.5">
          <span>Admin: {userId}</span>
          <span>
            {Object.keys(layout.overrides).length} sửa · {layout.customItems.length} mới · {layout.hiddenIds.length} ẩn
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="py-1.5 px-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-950 border border-sky-400 font-black text-[10.5px] cursor-pointer"
          >
            💾 Lưu nháp máy
          </button>
          <button
            type="button"
            disabled={savingSheet}
            onClick={() => void handleSaveSheet()}
            className={`py-1.5 px-2 rounded-xl font-black text-[10.5px] border transition cursor-pointer ${
              savingSheet
                ? 'bg-emerald-300 text-emerald-950 border-emerald-500 cursor-wait'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-900'
            }`}
          >
            {savingSheet ? 'Đang lưu...' : '☁️ Lưu lên Sheet'}
          </button>
          <button
            type="button"
            onClick={() => void handleCopyTsJson()}
            className="py-1.5 px-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-500 font-black text-[10.5px] cursor-pointer"
          >
            📋 Copy TS/JSON
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="py-1.5 px-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-400 font-black text-[10.5px] cursor-pointer"
          >
            ↺ Reset mặc định
          </button>
        </div>
        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full py-1 px-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-400 font-black text-[10.5px] cursor-pointer"
        >
          🚪 Đăng xuất / Xóa cache
        </button>
      </div>
    </div>
  );
};

interface NumberSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  nudge: number;
  accent?: 'amber' | 'emerald' | 'sky';
  onChange: (value: number) => void;
}

const NumberSlider: React.FC<NumberSliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  nudge,
  accent = 'amber',
  onChange,
}) => {
  const accentClass =
    accent === 'emerald'
      ? 'accent-emerald-600'
      : accent === 'sky'
        ? 'accent-sky-600'
        : 'accent-amber-600';
  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between text-[10.5px] font-black">
        <span>{label}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChange(value - nudge)}
            className="px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-200 border border-amber-400 text-[9.5px] cursor-pointer"
          >
            -{nudge}
          </button>
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={e => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) onChange(n);
            }}
            className="w-16 px-1 py-0.5 text-center rounded border border-amber-400 bg-white text-[10.5px] font-black"
          />
          <button
            type="button"
            onClick={() => onChange(value + nudge)}
            className="px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-200 border border-amber-400 text-[9.5px] cursor-pointer"
          >
            +{nudge}
          </button>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className={`w-full cursor-pointer ${accentClass}`}
      />
    </div>
  );
};
