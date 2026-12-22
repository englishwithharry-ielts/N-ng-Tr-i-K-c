import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChefHat,
  Coins,
  Flame,
  HeartPulse,
  Sparkles,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';

export interface RestaurantModalProps {
  playerCoins: number;
  pendingCoins: number;
  onConsumeEnergy?: (amount: number) => boolean;
  onCollectCoins: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

type StaffRole = 'chef' | 'waiter' | 'cleaner';
type TableStatus = 'empty' | 'waiting' | 'eating' | 'dirty';

interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  roleLabel: string;
  energy: number;
  drainPerTick: number;
  color: string;
  hatColor: string;
  x: number;
  y: number;
}

interface DiningTable {
  id: number;
  x: number;
  y: number;
  status: TableStatus;
  timer: number;
  guestColor: string;
  guestHair: string;
  dishEmoji: string;
}

interface MenuDish {
  id: string;
  name: string;
  category: 'Nông sản' | 'Sữa & Thịt' | 'Cá';
  ingredients: string;
  price: number;
  cookSec: number;
  emoji: string;
  badgeColor: string;
}

const MENU_DISHES: MenuDish[] = [
  {
    id: 'carrot_soup',
    name: 'Súp Cà Rốt Kem',
    category: 'Nông sản',
    ingredients: '2 Cà rốt · 1 Sữa',
    price: 45,
    cookSec: 4,
    emoji: '🥕',
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-300',
  },
  {
    id: 'berry_salad',
    name: 'Salad Dâu Tây Mật',
    category: 'Nông sản',
    ingredients: '2 Dâu tây · 1 Rau xanh',
    price: 55,
    cookSec: 5,
    emoji: '🍓',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  {
    id: 'herb_steak',
    name: 'Bít Tết Thảo Mộc',
    category: 'Sữa & Thịt',
    ingredients: '1 Thịt bò · 1 Thảo mộc',
    price: 95,
    cookSec: 7,
    emoji: '🥩',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  {
    id: 'cheese_toast',
    name: 'Bánh Phô Mai Sữa',
    category: 'Sữa & Thịt',
    ingredients: '1 Sữa tươi · 2 Lúa mì',
    price: 65,
    cookSec: 5,
    emoji: '🧀',
    badgeColor: 'bg-yellow-100 text-yellow-900 border-yellow-300',
  },
  {
    id: 'grilled_fish',
    name: 'Cá Hồi Áp Chảo',
    category: 'Cá',
    ingredients: '1 Cá tươi · 1 Chanh',
    price: 85,
    cookSec: 6,
    emoji: '🐟',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  {
    id: 'farm_hotpot',
    name: 'Lẩu Cá Đồng Quê',
    category: 'Cá',
    ingredients: '1 Cá · 1 Cà chua · 1 Nấm',
    price: 120,
    cookSec: 8,
    emoji: '🍲',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
];

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'staff_chef',
    name: 'Bác Ba Bếp',
    role: 'chef',
    roleLabel: 'Đầu bếp',
    energy: 86,
    drainPerTick: 4,
    color: '#ffffff',
    hatColor: '#fffaf0',
    x: 196,
    y: 176,
  },
  {
    id: 'staff_waiter',
    name: 'Bé Na',
    role: 'waiter',
    roleLabel: 'Phục vụ',
    energy: 78,
    drainPerTick: 3,
    color: '#f28482',
    hatColor: '#fde68a',
    x: 348,
    y: 236,
  },
  {
    id: 'staff_cleaner',
    name: 'Anh Tí',
    role: 'cleaner',
    roleLabel: 'Dọn dẹp',
    energy: 90,
    drainPerTick: 2.5,
    color: '#84a59d',
    hatColor: '#f7ede2',
    x: 472,
    y: 312,
  },
];

const INITIAL_TABLES: DiningTable[] = [
  { id: 1, x: 300, y: 292, status: 'eating', timer: 3, guestColor: '#f4a261', guestHair: '#5c3a21', dishEmoji: '🥕' },
  { id: 2, x: 405, y: 242, status: 'waiting', timer: 2, guestColor: '#a8dadc', guestHair: '#2b2d42', dishEmoji: '🍓' },
  { id: 3, x: 510, y: 194, status: 'dirty', timer: 0, guestColor: '#f6bd60', guestHair: '#6c4732', dishEmoji: '🐟' },
  { id: 4, x: 396, y: 342, status: 'empty', timer: 2, guestColor: '#e5989b', guestHair: '#4a2f20', dishEmoji: '🧀' },
  { id: 5, x: 502, y: 294, status: 'eating', timer: 4, guestColor: '#90be6d', guestHair: '#3d2c2e', dishEmoji: '🥩' },
  { id: 6, x: 604, y: 246, status: 'waiting', timer: 1, guestColor: '#b5838d', guestHair: '#2f1f14', dishEmoji: '🍲' },
];

const GUEST_PALETTE = [
  { shirt: '#f4a261', hair: '#5c3a21' },
  { shirt: '#a8dadc', hair: '#2b2d42' },
  { shirt: '#f6bd60', hair: '#6c4732' },
  { shirt: '#e5989b', hair: '#4a2f20' },
  { shirt: '#90be6d', hair: '#3d2c2e' },
];

/**
 * Full-screen cozy Restaurant Streets-inspired modal with isometric dining room,
 * 2 cooking stoves, 1 service counter, 6 dining tables, 3 staff roles with energy bars,
 * farm-to-table menu selection, and pendingCoins collection.
 */
export const RestaurantModal: React.FC<RestaurantModalProps> = ({
  playerCoins,
  pendingCoins,
  onConsumeEnergy,
  onCollectCoins,
  onShowToast,
  onClose,
}) => {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [tables, setTables] = useState<DiningTable[]>(INITIAL_TABLES);
  const [selectedDishId, setSelectedDishId] = useState<string>(MENU_DISHES[0].id);
  const [servedCount, setServedCount] = useState<number>(4);
  const [stoveProgress, setStoveProgress] = useState<[number, number]>([45, 78]);

  const activeDish = useMemo(
    () => MENU_DISHES.find((d) => d.id === selectedDishId) ?? MENU_DISHES[0],
    [selectedDishId]
  );

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Cozy mock simulation loop (drains staff energy, cooks dishes, cycles diners)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setStaff((prevStaff) => {
        const chefEnergy = prevStaff.find((s) => s.role === 'chef')?.energy ?? 0;
        const waiterEnergy = prevStaff.find((s) => s.role === 'waiter')?.energy ?? 0;
        const cleanerEnergy = prevStaff.find((s) => s.role === 'cleaner')?.energy ?? 0;

        setStoveProgress(([p1, p2]) => {
          if (chefEnergy <= 0) return [p1, p2];
          return [(p1 + 18) % 100, (p2 + 14) % 100];
        });

        setTables((prevTables) =>
          prevTables.map((t, idx) => {
            if (t.status === 'eating') {
              if (t.timer <= 1) return { ...t, status: 'dirty', timer: 0 };
              return { ...t, timer: t.timer - 1 };
            }
            if (t.status === 'waiting') {
              if (chefEnergy > 0 && waiterEnergy > 0) {
                if (t.timer <= 1) {
                  setServedCount((c) => c + 1);
                  return {
                    ...t,
                    status: 'eating',
                    timer: 4,
                    dishEmoji: activeDish.emoji,
                  };
                }
                return { ...t, timer: t.timer - 1 };
              }
              return t;
            }
            if (t.status === 'dirty') {
              if (cleanerEnergy > 0) {
                return { ...t, status: 'empty', timer: 2 };
              }
              return t;
            }
            // empty -> invite new guest
            if (t.timer <= 1) {
              const palette = GUEST_PALETTE[(idx + servedCount + 1) % GUEST_PALETTE.length];
              return {
                ...t,
                status: 'waiting',
                timer: 2,
                guestColor: palette.shirt,
                guestHair: palette.hair,
                dishEmoji: activeDish.emoji,
              };
            }
            return { ...t, timer: t.timer - 1 };
          })
        );

        return prevStaff.map((s) => ({
          ...s,
          energy: Math.max(0, Math.round((s.energy - s.drainPerTick) * 10) / 10),
        }));
      });
    }, 2400);

    return () => window.clearInterval(interval);
  }, [activeDish.emoji, servedCount]);

  const handleRestStaff = (staffId: string) => {
    const member = staff.find((s) => s.id === staffId);
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, energy: 100 } : s))
    );
    if (member) {
      onShowToast(`Đã hồi sức đầy bình cho ${member.name} (${member.roleLabel})!`, 'success');
    }
  };

  const handleRestAll = () => {
    setStaff((prev) => prev.map((s) => ({ ...s, energy: 100 })));
    onShowToast('Cả đội nhân viên đã tràn đầy năng lượng!', 'success');
  };

  const handleSelectDish = (dish: MenuDish) => {
    if (onConsumeEnergy && !onConsumeEnergy(2)) {
      return;
    }
    setSelectedDishId(dish.id);
    onShowToast(`Đã chọn nấu món chính: ${dish.emoji} ${dish.name} (+${dish.price} xu/phần · -2 ⚡)`, 'info');
  };

  const handleQuickCleanTable = (tableId: number) => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId && t.status === 'dirty'
          ? { ...t, status: 'empty', timer: 1 }
          : t
      )
    );
    onShowToast(`Đã phụ dọn sạch bàn số ${tableId}!`, 'success');
  };

  const handleCollect = () => {
    if (pendingCoins <= 0) {
      onShowToast('Chưa có tiền chờ thu lúc này.', 'info');
      return;
    }
    onCollectCoins();
  };

  const renderEnergyBarColor = (energy: number) => {
    if (energy > 55) return 'bg-emerald-500';
    if (energy > 25) return 'bg-amber-400';
    return 'bg-rose-500';
  };

  const dirtyCount = tables.filter((t) => t.status === 'dirty').length;
  const eatingCount = tables.filter((t) => t.status === 'eating').length;
  const waitingCount = tables.filter((t) => t.status === 'waiting').length;

  return (
    <div className="fixed inset-0 z-50 bg-[#fffaf0] text-[#6c4732] flex flex-col overflow-hidden select-none">
      {/* Top Cozy Header */}
      <header className="shrink-0 px-3 sm:px-5 py-2.5 bg-[#fcefd8] border-b-[3px] border-[#6c4732] flex items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fffaf0] hover:bg-[#fdecc8] border-2 border-[#6c4732] text-xs sm:text-sm font-black text-[#6c4732] shadow-sm transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về trại</span>
          </button>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-lg font-black text-[#6c4732] flex items-center gap-1.5 truncate">
              <UtensilsCrossed className="w-4 h-4 sm:w-5 sm:h-5 text-[#d96b52] shrink-0" />
              <span className="truncate">Nhà Hàng Vui Vẻ</span>
            </h2>
            <p className="text-[10px] sm:text-xs font-bold text-[#8c6248] truncate">
              Đang nấu: {activeDish.emoji} {activeDish.name} · Đã phục vụ {servedCount} lượt
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Player Coins */}
          <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#fffaf0] border-2 border-[#6c4732] shadow-inner">
            <Coins className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs sm:text-sm font-black tabular-nums">
              {playerCoins.toLocaleString('vi-VN')}
            </span>
          </div>

          {/* Collect Pending Coins Button */}
          <button
            type="button"
            onClick={handleCollect}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full border-2 font-black text-xs sm:text-sm shadow-sm transition cursor-pointer ${
              pendingCoins > 0
                ? 'bg-[#ef4444] hover:bg-[#dc2626] text-[#fffaf0] border-[#6c4732] animate-pulse'
                : 'bg-[#efe4d0] text-[#9b7a64] border-[#c4a890]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Thu tiền{pendingCoins > 0 ? ` (+${pendingCoins.toLocaleString('vi-VN')})` : ''}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 sm:p-4 overflow-y-auto lg:overflow-hidden">
        {/* LEFT: Isometric Restaurant Floor Plan */}
        <section className="lg:col-span-8 flex flex-col min-h-[340px] bg-[#f8ebd4] rounded-3xl border-[3px] border-[#6c4732] shadow-inner overflow-hidden relative">
          {/* Mini status bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#f3dfc1] border-b-2 border-[#6c4732]/30 text-xs font-extrabold">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-[#6c4732]" />
                Chờ món: {waitingCount}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#6c4732]" />
                Đang ăn: {eatingCount}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400 border border-[#6c4732]" />
                Cần dọn: {dirtyCount}
              </span>
            </div>
            <span className="text-[11px] font-bold text-[#8c6248]">
              Mẹo: Bấm vào bàn bẩn để phụ dọn nhanh
            </span>
          </div>

          {/* SVG Isometric Dining Room */}
          <div className="flex-1 flex items-center justify-center p-2 overflow-hidden bg-gradient-to-b from-[#fdf3e1] to-[#f4e2c2]">
            <svg
              viewBox="0 0 720 430"
              className="w-full h-full max-h-[540px]"
              role="img"
              aria-label="Mặt bằng phòng ăn isometric gồm 2 bếp nấu, 1 quầy giao đồ và 6 bàn ăn"
            >
              {/* Outer soft drop shadow */}
              <polygon points="360,400 72,258 360,118 648,258" fill="rgba(108,71,50,0.14)" />

              {/* Left Wall */}
              <polygon
                points="68,148 360,22 360,118 68,244"
                fill="#fffaf0"
                stroke="#6c4732"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Left wall lower wood wainscoting */}
              <polygon
                points="68,202 360,76 360,118 68,244"
                fill="#e2b487"
                stroke="#6c4732"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Right Wall */}
              <polygon
                points="360,22 652,148 652,244 360,118"
                fill="#f6e7cf"
                stroke="#6c4732"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Right wall lower wood wainscoting */}
              <polygon
                points="360,76 652,202 652,244 360,118"
                fill="#d2a072"
                stroke="#6c4732"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Sunny arched wall windows on right wall */}
              {[430, 525].map((wx, i) => (
                <g key={i} transform={`translate(${wx}, ${106 + i * 41}) skewY(23)`}>
                  <path
                    d="M-18,16 L-18,-8 A18,14 0 0,1 18,-8 L18,16 Z"
                    fill="#d8f3dc"
                    stroke="#6c4732"
                    strokeWidth="2.4"
                  />
                  <line x1="0" y1="-21" x2="0" y2="16" stroke="#6c4732" strokeWidth="1.8" />
                  <line x1="-18" y1="2" x2="18" y2="2" stroke="#6c4732" strokeWidth="1.8" />
                </g>
              ))}

              {/* Hanging pastel pennant banner */}
              <path
                d="M112,132 Q245,94 360,44 Q480,96 608,146"
                fill="none"
                stroke="#6c4732"
                strokeWidth="1.8"
                strokeDasharray="4 2"
              />

              {/* Isometric Checkered Dining Floor */}
              <polygon
                points="360,118 652,244 360,390 68,244"
                fill="#fff3dc"
                stroke="#6c4732"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Floor side thickness */}
              <polygon points="68,244 360,390 360,404 68,258" fill="#c89a6c" stroke="#6c4732" strokeWidth="2.5" strokeLinejoin="round" />
              <polygon points="360,390 652,244 652,258 360,404" fill="#b48354" stroke="#6c4732" strokeWidth="2.5" strokeLinejoin="round" />

              {/* Subtle Isometric Tile Grid */}
              <g stroke="#e6cda6" strokeWidth="1.4" opacity="0.9">
                {[1, 2, 3, 4, 5].map((i) => {
                  const t = i / 6;
                  return (
                    <React.Fragment key={i}>
                      <line
                        x1={360 - 292 * t}
                        y1={118 + 126 * t}
                        x2={652 - 292 * t}
                        y2={244 + 146 * t}
                      />
                      <line
                        x1={360 + 292 * t}
                        y1={118 + 126 * t}
                        x2={68 + 292 * t}
                        y2={244 + 146 * t}
                      />
                    </React.Fragment>
                  );
                })}
              </g>

              {/* Soft Kitchen Floor Zone Tint (left side) */}
              <polygon
                points="318,136 122,222 198,262 396,174"
                fill="#fde8d8"
                stroke="#d9a074"
                strokeWidth="1.8"
                strokeDasharray="6 4"
                opacity="0.82"
              />

              {/* === 2 COOKING STOVES (along back-left kitchen wall) === */}
              {[
                { id: 1, x: 162, y: 196, pct: stoveProgress[0] },
                { id: 2, x: 224, y: 168, pct: stoveProgress[1] },
              ].map((stove) => (
                <g key={stove.id} transform={`translate(${stove.x}, ${stove.y})`}>
                  {/* Stove body */}
                  <polygon points="-28,-2 0,-16 28,-2 0,12" fill="#e5e7eb" stroke="#6c4732" strokeWidth="2.4" strokeLinejoin="round" />
                  <polygon points="-28,-2 0,12 0,34 -28,20" fill="#cbd5e1" stroke="#6c4732" strokeWidth="2.2" strokeLinejoin="round" />
                  <polygon points="0,12 28,-2 28,20 0,34" fill="#94a3b8" stroke="#6c4732" strokeWidth="2.2" strokeLinejoin="round" />
                  {/* Knobs */}
                  <circle cx="-18" cy="14" r="2.2" fill="#6c4732" />
                  <circle cx="-10" cy="18" r="2.2" fill="#6c4732" />
                  {/* Burner + pot */}
                  <ellipse cx="0" cy="-2" rx="13" ry="6.5" fill="#475569" stroke="#6c4732" strokeWidth="1.6" />
                  <rect x="-11" y="-14" width="22" height="12" rx="4" fill="#f28482" stroke="#6c4732" strokeWidth="2" />
                  <ellipse cx="0" cy="-14" rx="11" ry="4.5" fill="#fde68a" stroke="#6c4732" strokeWidth="1.6" />
                  <text x="0" y="-10" textAnchor="middle" fontSize="11">
                    {activeDish.emoji}
                  </text>
                  {/* Steam puff */}
                  <circle cx="-3" cy="-25" r="4" fill="#fffaf0" opacity="0.85" className="animate-pulse" />
                  {/* Tiny cook progress bar */}
                  <rect x="-18" y="-36" width="36" height="5" rx="2.5" fill="#fffaf0" stroke="#6c4732" strokeWidth="1.2" />
                  <rect
                    x="-17"
                    y="-35"
                    width={Math.max(3, (34 * stove.pct) / 100)}
                    height="3"
                    rx="1.5"
                    fill="#f97316"
                  />
                  <text x="0" y="45" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#6c4732">
                    Bếp {stove.id}
                  </text>
                </g>
              ))}

              {/* === 1 SERVICE PASS COUNTER (between kitchen & dining area) === */}
              <g transform="translate(268, 224)">
                <ellipse cx="0" cy="24" rx="54" ry="18" fill="rgba(108,71,50,0.16)" />
                <polygon points="-58,-4 4,-34 58,-7 -4,23" fill="#fffaf0" stroke="#6c4732" strokeWidth="2.8" strokeLinejoin="round" />
                <polygon points="-58,-4 -4,23 -4,45 -58,18" fill="#d9a074" stroke="#6c4732" strokeWidth="2.5" strokeLinejoin="round" />
                <polygon points="-4,23 58,-7 58,15 -4,45" fill="#c08556" stroke="#6c4732" strokeWidth="2.5" strokeLinejoin="round" />
                {/* Plated food waiting on pass counter */}
                <g transform="translate(-14, -6)">
                  <ellipse cx="0" cy="0" rx="11" ry="5.5" fill="#ffffff" stroke="#6c4732" strokeWidth="1.4" />
                  <text x="0" y="2" textAnchor="middle" fontSize="12">{activeDish.emoji}</text>
                </g>
                <g transform="translate(18, -18)">
                  <ellipse cx="0" cy="0" rx="11" ry="5.5" fill="#ffffff" stroke="#6c4732" strokeWidth="1.4" />
                  <text x="0" y="2" textAnchor="middle" fontSize="12">🍽️</text>
                </g>
                {/* Brass service bell */}
                <circle cx="4" cy="-4" r="5" fill="#fcd34d" stroke="#6c4732" strokeWidth="1.5" />
                <rect x="-42" y="34" width="84" height="17" rx="8.5" fill="#fffaf0" stroke="#6c4732" strokeWidth="1.8" />
                <text x="0" y="45.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#6c4732">
                  Quầy giao đồ
                </text>
              </g>

              {/* Corner potted herbs */}
              {[
                { x: 112, y: 242 },
                { x: 358, y: 122 },
                { x: 604, y: 202 },
              ].map((p, idx) => (
                <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                  <ellipse cx="0" cy="8" rx="10" ry="4" fill="rgba(108,71,50,0.2)" />
                  <polygon points="-7,0 7,0 5,9 -5,9" fill="#d9825b" stroke="#6c4732" strokeWidth="1.8" />
                  <circle cx="-4" cy="-6" r="6" fill="#74c69d" stroke="#2d6a4f" strokeWidth="1.6" />
                  <circle cx="4" cy="-5" r="5.5" fill="#52b788" stroke="#2d6a4f" strokeWidth="1.6" />
                  <circle cx="0" cy="-10" r="6" fill="#95d5b2" stroke="#2d6a4f" strokeWidth="1.6" />
                </g>
              ))}

              {/* === 6 ISOMETRIC DINING TABLES === */}
              {tables.map((t) => (
                <g
                  key={t.id}
                  transform={`translate(${t.x}, ${t.y})`}
                  onClick={() => t.status === 'dirty' && handleQuickCleanTable(t.id)}
                  className={t.status === 'dirty' ? 'cursor-pointer' : undefined}
                >
                  {/* Shadow */}
                  <ellipse cx="0" cy="18" rx="34" ry="13" fill="rgba(108,71,50,0.18)" />

                  {/* Wooden chairs (left & right) */}
                  <g transform="translate(-26, 2)">
                    <rect x="-7" y="-12" width="14" height="14" rx="3" fill="#c89060" stroke="#6c4732" strokeWidth="1.8" />
                    <ellipse cx="0" cy="3" rx="8" ry="4.5" fill="#e9c89f" stroke="#6c4732" strokeWidth="1.8" />
                  </g>
                  <g transform="translate(26, 2)">
                    <rect x="-7" y="-12" width="14" height="14" rx="3" fill="#c89060" stroke="#6c4732" strokeWidth="1.8" />
                    <ellipse cx="0" cy="3" rx="8" ry="4.5" fill="#e9c89f" stroke="#6c4732" strokeWidth="1.8" />
                  </g>

                  {/* Cute Guest sitting when waiting or eating */}
                  {(t.status === 'waiting' || t.status === 'eating') && (
                    <g transform="translate(-24, -10)">
                      <rect x="-7" y="-2" width="14" height="14" rx="5" fill={t.guestColor} stroke="#6c4732" strokeWidth="1.8" />
                      <circle cx="0" cy="-9" r="8" fill="#fde2c4" stroke="#6c4732" strokeWidth="1.8" />
                      <path d="M-8,-10 A8,8 0 0,1 8,-10 Q4,-15 -8,-10 Z" fill={t.guestHair} />
                      <circle cx="-2.5" cy="-8.5" r="1.1" fill="#4a2f20" />
                      <circle cx="2.5" cy="-8.5" r="1.1" fill="#4a2f20" />
                    </g>
                  )}

                  {/* Table pedestal */}
                  <rect x="-4" y="4" width="8" height="14" rx="2" fill="#b48354" stroke="#6c4732" strokeWidth="1.8" />

                  {/* Isometric Table Top with cream cloth */}
                  <polygon
                    points="0,-16 30,-2 0,12 -30,-2"
                    fill="#fffaf0"
                    stroke="#6c4732"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="-30,-2 0,12 0,17 -30,3"
                    fill="#f28482"
                    stroke="#6c4732"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="0,12 30,-2 30,3 0,17"
                    fill="#e06f6d"
                    stroke="#6c4732"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />

                  {/* Table centerpiece by state */}
                  {t.status === 'empty' && (
                    <g transform="translate(0, -4)">
                      <circle cx="0" cy="0" r="3.5" fill="#95d5b2" stroke="#2d6a4f" strokeWidth="1.2" />
                      <circle cx="0" cy="-4" r="2.2" fill="#fde047" />
                    </g>
                  )}
                  {t.status === 'waiting' && (
                    <g transform="translate(0, -30)">
                      <rect x="-16" y="-11" width="32" height="19" rx="9" fill="#fef3c7" stroke="#6c4732" strokeWidth="1.8" />
                      <text x="0" y="2.5" textAnchor="middle" fontSize="11">{t.dishEmoji}</text>
                    </g>
                  )}
                  {t.status === 'eating' && (
                    <g transform="translate(0, -4)">
                      <ellipse cx="0" cy="2" rx="10" ry="5" fill="#ffffff" stroke="#6c4732" strokeWidth="1.4" />
                      <text x="0" y="3" textAnchor="middle" fontSize="12">{t.dishEmoji}</text>
                    </g>
                  )}
                  {t.status === 'dirty' && (
                    <g transform="translate(0, -6)">
                      <ellipse cx="0" cy="3" rx="11" ry="5" fill="#e2e8f0" stroke="#6c4732" strokeWidth="1.4" />
                      <text x="0" y="-14" textAnchor="middle" fontSize="13">🧹</text>
                      <circle cx="14" cy="-16" r="8" fill="#ef4444" stroke="#fffaf0" strokeWidth="1.8" />
                      <text x="14" y="-12.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fffaf0">!</text>
                    </g>
                  )}

                  {/* Subtle table number */}
                  <text x="0" y="28" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#8c6248">
                    Bàn {t.id}
                  </text>
                </g>
              ))}

              {/* === 3 STAFF AVATARS === */}
              {staff.map((s) => {
                const tired = s.energy <= 0;
                return (
                  <g key={s.id} transform={`translate(${s.x}, ${s.y})`}>
                    <ellipse cx="0" cy="14" rx="13" ry="5" fill="rgba(108,71,50,0.22)" />
                    {/* Body */}
                    <rect
                      x="-9"
                      y="-4"
                      width="18"
                      height="18"
                      rx="6"
                      fill={s.color}
                      stroke="#6c4732"
                      strokeWidth="2.2"
                    />
                    {/* Head */}
                    <circle cx="0" cy="-14" r="10" fill="#fde2c4" stroke="#6c4732" strokeWidth="2.2" />
                    <circle cx="-3" cy="-14" r="1.3" fill="#4a2f20" />
                    <circle cx="3" cy="-14" r="1.3" fill="#4a2f20" />
                    <path d="M-3,-10 Q0,-8 3,-10" fill="none" stroke="#6c4732" strokeWidth="1.3" strokeLinecap="round" />

                    {/* Role hat */}
                    {s.role === 'chef' && (
                      <path
                        d="M-9,-21 C-13,-31 -4,-35 0,-32 C4,-35 13,-31 9,-21 Z"
                        fill="#fffaf0"
                        stroke="#6c4732"
                        strokeWidth="2"
                      />
                    )}
                    {s.role === 'waiter' && (
                      <rect x="-10" y="-25" width="20" height="6" rx="3" fill="#fde68a" stroke="#6c4732" strokeWidth="1.8" />
                    )}
                    {s.role === 'cleaner' && (
                      <path d="M-10,-19 Q0,-28 10,-19 Z" fill="#84a59d" stroke="#6c4732" strokeWidth="1.8" />
                    )}

                    {/* Floating role badge / tired icon */}
                    {tired ? (
                      <g transform="translate(14, -28)">
                        <rect x="-11" y="-9" width="22" height="16" rx="8" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.6" />
                        <text x="0" y="3" textAnchor="middle" fontSize="10">💤</text>
                      </g>
                    ) : null}

                    <g transform="translate(0, 26)">
                      <rect x="-28" y="-8" width="56" height="15" rx="7.5" fill="#fffaf0" stroke="#6c4732" strokeWidth="1.5" />
                      <text x="0" y="2.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#6c4732">
                        {s.roleLabel}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* RIGHT: Staff Energy & Menu Controls */}
        <aside className="lg:col-span-4 flex flex-col gap-3 min-h-0 lg:overflow-y-auto pr-0.5">
          {/* Staff Panel */}
          <div className="bg-[#fffaf0] rounded-3xl border-[3px] border-[#6c4732] p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-black flex items-center gap-1.5 text-[#6c4732]">
                <ChefHat className="w-4 h-4 text-[#d96b52]" />
                Nhân viên (3 vai trò)
              </h3>
              <button
                type="button"
                onClick={handleRestAll}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 border border-[#6c4732] text-[11px] font-black text-emerald-900 cursor-pointer transition"
              >
                <HeartPulse className="w-3.5 h-3.5" />
                <span>Hồi cả đội</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {staff.map((s) => {
                const isLow = s.energy <= 25;
                return (
                  <div
                    key={s.id}
                    className={`p-2.5 rounded-2xl border-2 transition ${
                      s.energy <= 0
                        ? 'bg-rose-50 border-rose-400'
                        : 'bg-[#fdf4e3] border-[#6c4732]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="min-w-0">
                        <div className="text-xs font-black text-[#6c4732] truncate">
                          {s.name}
                        </div>
                        <div className="text-[10px] font-bold text-[#8c6248]">
                          {s.roleLabel} ·{' '}
                          {s.energy <= 0
                            ? 'Đang nghỉ mệt!'
                            : isLow
                              ? 'Sắp hết sức'
                              : 'Đang làm việc'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRestStaff(s.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fffaf0] hover:bg-amber-100 border-2 border-[#6c4732] text-[11px] font-black text-[#6c4732] cursor-pointer shrink-0 transition"
                      >
                        <Zap className="w-3 h-3 text-amber-500" />
                        <span>Hồi sức</span>
                      </button>
                    </div>

                    {/* Energy bar */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2.5 rounded-full bg-[#e9dac0] border border-[#6c4732]/40 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${renderEnergyBarColor(s.energy)}`}
                          style={{ width: `${Math.max(0, Math.min(100, s.energy))}%` }}
                        />
                      </div>
                      <span className="text-[10.5px] font-black tabular-nums w-9 text-right">
                        {Math.round(s.energy)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Menu Panel */}
          <div className="bg-[#fffaf0] rounded-3xl border-[3px] border-[#6c4732] p-3.5 shadow-sm flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-black flex items-center gap-1.5 text-[#6c4732]">
                <Flame className="w-4 h-4 text-[#f97316]" />
                Thực đơn nhà hàng
              </h3>
              <span className="text-[10px] font-black text-[#8c6248]">
                Chọn món chính
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 overflow-y-auto pr-0.5">
              {MENU_DISHES.map((dish) => {
                const isActive = dish.id === selectedDishId;
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => handleSelectDish(dish)}
                    className={`w-full text-left p-2.5 rounded-2xl border-2 flex items-center gap-2.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-[#fdecc8] border-[#6c4732] shadow-sm ring-2 ring-[#f4a261]/60'
                        : 'bg-[#fdf7ec] hover:bg-[#f9ebd2] border-[#6c4732]/30'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#fffaf0] border-2 border-[#6c4732]/30 flex items-center justify-center text-xl shrink-0">
                      {dish.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black text-[#6c4732] truncate">
                          {dish.name}
                        </span>
                        <span className="text-[11px] font-black text-amber-700 shrink-0">
                          +{dish.price}🪙
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-[#8c6248] truncate">
                        {dish.ingredients} · {dish.cookSec}s
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className={`px-1.5 py-0.5 rounded-md border text-[9px] font-black ${dish.badgeColor}`}>
                          {dish.category}
                        </span>
                        {isActive && (
                          <span className="text-[9px] font-black text-[#d96b52]">
                            • Đang phục vụ
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default RestaurantModal;
