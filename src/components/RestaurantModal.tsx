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

// Đường dẫn ảnh dùng chung (khớp với thư mục public/assets/restaurant/)
const asset = (filename: string) => `./assets/restaurant/${filename}`;

const RESTAURANT_ASSETS = {
  bg: asset('bg-outdoor-street.png'),
  stove: asset('furniture-stove.png'),
  counter: asset('furniture-counter.png'),
  table: asset('furniture-table.png'),
  decor: asset('furniture-decor.png'),
  door: asset('restaurant-door.png'),
  mailboxTrash: asset('exterior-mailbox-trash.png'),
  dirtyDishes: asset('status-dirty-dishes.png'),
  sleepBubble: asset('bubble-zzz-sleep.png'),
  staff: {
    chef: asset('staff-chef.png'),
    waiter: asset('staff-waiter.png'),
    cleaner: asset('staff-cleaner.png'),
  } as Record<'chef' | 'waiter' | 'cleaner', string>,
  customers: [asset('customer-male-1.png'), asset('customer-female-1.png')],
  dishes: {
    carrot_soup: asset('dish-carrot-soup.png'),
    berry_salad: asset('dish-green-salad.png'),
    iced_tea: asset('dish-fruit-iced-tea.png'),
  } as Record<string, string>,
};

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
  x: number;
  y: number;
}

interface DiningTable {
  id: number;
  x: number;
  y: number;
  status: TableStatus;
  timer: number;
  guestIndex: number;
  dishId: string;
  dishEmoji: string;
}
type GuestState =
  | 'queuing'
  | 'ordering'
  | 'walking_to_table'
  | 'waiting_food'
  | 'eating'
  | 'leaving';

interface Guest {
  id: number;
  avatarIndex: number;
  state: GuestState;
  x: number;
  y: number;
  targetTableId: number | null;
  dishId: string;
  dishEmoji: string;
  timer: number;
}

// 3 vị trí xếp hàng nối tiếp từ cửa chính (28, 72) ra vỉa hè
const QUEUE_SPOTS = [
  { x: 30, y: 39 },
  { x: 25, y: 33 },
  { x: 20, y: 27 },
];

// Vị trí khách đứng gọi món trước quầy giao đồ (39, 50)
const ORDER_SPOT = { x: 43, y: 55 };
// Cửa ra vào
const DOOR_SPOT = { x: 34, y: 44 };
interface MenuDish {
  id: string;
  name: string;
  category: 'Nông sản' | 'Sữa & Thịt' | 'Cá';
  ingredients: string;
  price: number;
  cookSec: number;
  emoji: string;
  image?: string;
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
    image: RESTAURANT_ASSETS.dishes.carrot_soup,
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-300',
  },
  {
    id: 'berry_salad',
    name: 'Salad Cải Xanh Mật',
    category: 'Nông sản',
    ingredients: '2 Dâu tây · 1 Rau xanh',
    price: 55,
    cookSec: 5,
    emoji: '🥗',
    image: RESTAURANT_ASSETS.dishes.berry_salad,
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  {
    id: 'iced_tea',
    name: 'Trà Trái Cây Đá',
    category: 'Nông sản',
    ingredients: '1 Cam · 1 Chanh · 1 Trà',
    price: 40,
    cookSec: 3,
    emoji: '🍹',
    image: RESTAURANT_ASSETS.dishes.iced_tea,
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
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

// Tọa độ (%) đặt trên nền bg-outdoor-street.png
const INITIAL_STAFF: StaffMember[] = [
  { id: 'staff_chef', name: 'Bác Ba Bếp', role: 'chef', roleLabel: 'Đầu bếp', energy: 86, drainPerTick: 4, x: 30, y: 40 },
  { id: 'staff_waiter', name: 'Bé Na', role: 'waiter', roleLabel: 'Phục vụ', energy: 78, drainPerTick: 3, x: 47, y: 54 },
  { id: 'staff_cleaner', name: 'Anh Tí', role: 'cleaner', roleLabel: 'Dọn dẹp', energy: 90, drainPerTick: 2.5, x: 64, y: 69 },
];

const INITIAL_TABLES: DiningTable[] = [
  { id: 1, x: 43, y: 66, status: 'eating', timer: 3, guestIndex: 0, dishId: 'carrot_soup', dishEmoji: '🥕' },
  { id: 2, x: 55, y: 56, status: 'waiting', timer: 2, guestIndex: 1, dishId: 'berry_salad', dishEmoji: '🥗' },
  { id: 3, x: 67, y: 46, status: 'dirty', timer: 0, guestIndex: 0, dishId: 'grilled_fish', dishEmoji: '🐟' },
  { id: 4, x: 54, y: 76, status: 'empty', timer: 2, guestIndex: 1, dishId: 'cheese_toast', dishEmoji: '🧀' },
  { id: 5, x: 66, y: 66, status: 'eating', timer: 4, guestIndex: 0, dishId: 'herb_steak', dishEmoji: '🥩' },
  { id: 6, x: 77, y: 56, status: 'waiting', timer: 1, guestIndex: 1, dishId: 'farm_hotpot', dishEmoji: '🍲' },
];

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
const [guests, setGuests] = useState<Guest[]>([
    {
      id: 1,
      avatarIndex: 0,
      state: 'queuing',
      x: QUEUE_SPOTS[0].x,
      y: QUEUE_SPOTS[0].y,
      targetTableId: null,
      dishId: MENU_DISHES[0].id,
      dishEmoji: MENU_DISHES[0].emoji,
      timer: 1,
    },
  ]);
  const [nextGuestId, setNextGuestId] = useState<number>(2);
  // Chế độ Admin kéo thả, lật hướng & chỉnh kích thước đồ vật
  const [isAdminEdit, setIsAdminEdit] = useState(false);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<keyof typeof decorPos | null>(null);
  const [decorPos, setDecorPos] = useState({
    door: { x: 34, y: 44, flip: true, size: 76 },
    mailbox: { x: 26, y: 48, flip: false, size: 60 },
    counter: { x: 39, y: 50, flip: false, size: 112 },
    stove1: { x: 46, y: 39, flip: true, size: 76 },
    stove2: { x: 54, y: 35, flip: true, size: 76 },
  });

  const toggleFlip = (key: keyof typeof decorPos) => {
    setDecorPos((prev) => ({
      ...prev,
      [key]: { ...prev[key], flip: !prev[key].flip },
    }));
  };

  const changeSize = (key: keyof typeof decorPos, newSize: number) => {
    setDecorPos((prev) => ({
      ...prev,
      [key]: { ...prev[key], size: Math.max(24, Math.min(220, newSize)) },
    }));
  };

  const handleCopyLayout = () => {
    const payload = {
      decorPos,
      tables: tables.map((t) => ({ id: t.id, x: t.x, y: t.y })),
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    alert('Đã copy toàn bộ tọa độ nội thất & bàn ăn! Bạn gửi vào chat để lưu cố định nhé.');
  };
  const activeDish = useMemo(
    () => MENU_DISHES.find((d) => d.id === selectedDishId) ?? MENU_DISHES[0],
    [selectedDishId]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

// Vòng lặp mô phỏng nhà hàng (nấu ăn, nhân viên di chuyển, khách xếp hàng)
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
                    dishId: activeDish.id,
                    dishEmoji: activeDish.emoji,
                  };
                }
                return { ...t, timer: t.timer - 1 };
              }
              return t;
            }
            if (t.status === 'dirty') {
              if (cleanerEnergy > 0) return { ...t, status: 'empty', timer: 2 };
              return t;
            }
            if (t.timer <= 1) {
              return {
                ...t,
                status: 'waiting',
                timer: 2,
                guestIndex: (idx + servedCount + 1) % RESTAURANT_ASSETS.customers.length,
                dishId: activeDish.id,
                dishEmoji: activeDish.emoji,
              };
            }
            return { ...t, timer: t.timer - 1 };
          })
        );

        return prevStaff.map((s) => {
          const nextEnergy = Math.max(0, Math.round((s.energy - s.drainPerTick) * 10) / 10);
          if (nextEnergy <= 0) return { ...s, energy: nextEnergy };

          let targetX = s.x;
          let targetY = s.y;

          if (s.role === 'chef') {
           // Di chuyển qua lại giữa Bếp 1 (46, 39) và Bếp 2 (54, 35)
  const atStove1 = s.x < 50;
  targetX = atStove1 ? 53 : 47;
  targetY = atStove1 ? 39 : 43;
          } else if (s.role === 'waiter') {
            const activeTables = tables.filter((t) => t.status === 'waiting' || t.status === 'eating');
            if (activeTables.length > 0 && Math.random() > 0.35) {
              const pick = activeTables[Math.floor(Math.random() * activeTables.length)];
              targetX = pick.x - 4;
              targetY = pick.y + 3;
            } else {
              targetX = 42;
              targetY = 53;
            }
          } else if (s.role === 'cleaner') {
            const dirtyTables = tables.filter((t) => t.status === 'dirty');
            if (dirtyTables.length > 0) {
              const pick = dirtyTables[0];
              targetX = pick.x + 4;
              targetY = pick.y + 3;
            } else {
              targetX = 52 + Math.floor(Math.random() * 14);
              targetY = 60 + Math.floor(Math.random() * 10);
            }
          }

          return {
            ...s,
            energy: nextEnergy,
            x: targetX,
            y: targetY,
          };
        });
      });

      setGuests((prevGuests) => {
        let updated = prevGuests.map((g) => {
          if (g.state === 'ordering') {
            if (g.timer <= 1) {
              const emptyTable = tables.find((t) => t.status === 'empty');
              if (emptyTable) {
                return {
                  ...g,
                  state: 'walking_to_table' as GuestState,
                  targetTableId: emptyTable.id,
                  x: emptyTable.x - 3,
                  y: emptyTable.y - 2,
                  timer: 1,
                };
              }
              return g;
            }
            return { ...g, timer: g.timer - 1 };
          }

          if (g.state === 'walking_to_table') {
            return { ...g, state: 'waiting_food' as GuestState, timer: 2 };
          }

          if (g.state === 'waiting_food') {
            if (g.timer <= 1) {
              return { ...g, state: 'eating' as GuestState, timer: 3 };
            }
            return { ...g, timer: g.timer - 1 };
          }

          if (g.state === 'eating') {
            if (g.timer <= 1) {
              setServedCount((c) => c + 1);
              return {
                ...g,
                state: 'leaving' as GuestState,
                x: DOOR_SPOT.x,
                y: DOOR_SPOT.y,
                timer: 1,
              };
            }
            return { ...g, timer: g.timer - 1 };
          }

          if (g.state === 'leaving') {
            return { ...g, timer: g.timer - 1 };
          }

          return g;
        });

        updated = updated.filter((g) => !(g.state === 'leaving' && g.timer <= 0));

        const someoneOrdering = updated.some((g) => g.state === 'ordering');
        const hasEmptyTable = tables.some((t) => t.status === 'empty');
        if (!someoneOrdering && hasEmptyTable) {
          const firstInQueue = updated.find((g) => g.state === 'queuing');
          if (firstInQueue) {
            firstInQueue.state = 'ordering';
            firstInQueue.x = ORDER_SPOT.x;
            firstInQueue.y = ORDER_SPOT.y;
            firstInQueue.timer = 1;
          }
        }

        let qIdx = 0;
        updated = updated.map((g) => {
          if (g.state === 'queuing') {
            const spot = QUEUE_SPOTS[Math.min(qIdx, QUEUE_SPOTS.length - 1)];
            qIdx += 1;
            return { ...g, x: spot.x, y: spot.y };
          }
          return g;
        });

        const queueCount = updated.filter((g) => g.state === 'queuing').length;
        if (queueCount < 3 && Math.random() > 0.35) {
          const spot = QUEUE_SPOTS[queueCount];
          updated.push({
            id: nextGuestId,
            avatarIndex: nextGuestId % RESTAURANT_ASSETS.customers.length,
            state: 'queuing',
            x: spot.x,
            y: spot.y,
            targetTableId: null,
            dishId: activeDish.id,
            dishEmoji: activeDish.emoji,
            timer: 1,
          });
          setNextGuestId((id) => id + 1);
        }

        return updated;
      });
    }, 2400);

    return () => window.clearInterval(interval);
  }, [activeDish.id, activeDish.emoji, servedCount, tables, nextGuestId]);

  const handleRestStaff = (staffId: string) => {
    const member = staff.find((s) => s.id === staffId);
    setStaff((prev) => prev.map((s) => (s.id === staffId ? { ...s, energy: 100 } : s)));
    if (member) {
      onShowToast(`Đã hồi sức đầy bình cho ${member.name} (${member.roleLabel})!`, 'success');
    }
  };

  const handleRestAll = () => {
    setStaff((prev) => prev.map((s) => ({ ...s, energy: 100 })));
    onShowToast('Cả đội nhân viên đã tràn đầy năng lượng!', 'success');
  };

  const handleSelectDish = (dish: MenuDish) => {
    if (onConsumeEnergy && !onConsumeEnergy(2)) return;
    setSelectedDishId(dish.id);
    onShowToast(`Đã chọn nấu món chính: ${dish.emoji} ${dish.name} (+${dish.price} xu/phần · -2 ⚡)`, 'info');
  };

  const handleQuickCleanTable = (tableId: number) => {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId && t.status === 'dirty' ? { ...t, status: 'empty', timer: 1 } : t))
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
          <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#fffaf0] border-2 border-[#6c4732] shadow-inner">
            <Coins className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs sm:text-sm font-black tabular-nums">
              {playerCoins.toLocaleString('vi-VN')}
            </span>
          </div>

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
        {/* LEFT: Isometric Restaurant Floor Plan with Sprites */}
        <section className="lg:col-span-8 flex flex-col min-h-[380px] bg-[#f8ebd4] rounded-3xl border-[3px] border-[#6c4732] shadow-inner overflow-hidden relative">
          {/* Mini status bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#f3dfc1] border-b-2 border-[#6c4732]/30 text-xs font-extrabold z-20">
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

          {/* Full-bleed Outdoor Background + Positioned Sprites */}
          <div
          className="flex-1 relative overflow-hidden bg-cover bg-center select-none"
          style={{ backgroundImage: `url(${RESTAURANT_ASSETS.bg})` }}
         onPointerMove={(e) => {
            if (!isAdminEdit || !draggingKey) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
            const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

            if (draggingKey.startsWith('table-')) {
              const tableId = Number(draggingKey.replace('table-', ''));
              setTables((prev) =>
                prev.map((t) => (t.id === tableId ? { ...t, x, y } : t))
              );
            } else {
              setDecorPos((prev) => ({
                ...prev,
                [draggingKey]: { ...prev[draggingKey as keyof typeof prev], x, y },
              }));
            }
          }}
          onPointerUp={() => setDraggingKey(null)}
        >
            {/* Thanh công cụ Admin chỉnh bố cục */}
          <div className="absolute top-2 right-2 z-50 flex gap-2">
            <button
              onClick={() => setIsAdminEdit((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border-2 shadow-sm transition ${
                isAdminEdit
                  ? 'bg-amber-400 border-[#6c4732] text-[#4a2f20]'
                  : 'bg-[#fffaf0]/90 border-[#6c4732] text-[#6c4732]'
              }`}
            >
              {isAdminEdit ? '✅ Xong' : '🛠 Sửa bố cục'}
            </button>
            {isAdminEdit && (
              <button
                onClick={handleCopyLayout}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500 text-white border-2 border-[#6c4732] shadow-sm"
              >
                📋 Copy tọa độ
              </button>
            )}
          </div>

          {isAdminEdit && selectedKey && (
            <div className="absolute top-12 right-2 z-50 bg-[#fffaf0]/95 border-2 border-[#6c4732] rounded-xl px-3 py-2 shadow-md flex items-center gap-2 text-xs font-bold text-[#4a2f20]">
              <span>{selectedKey}:</span>
              <button
                onClick={() => changeSize(selectedKey, decorPos[selectedKey].size - 4)}
                className="w-6 h-6 rounded bg-amber-200 border border-[#6c4732] hover:bg-amber-300"
              >
                -
              </button>
              <input
                type="range"
                min={24}
                max={220}
                value={decorPos[selectedKey].size}
                onChange={(e) => changeSize(selectedKey, Number(e.target.value))}
                className="w-24 accent-[#6c4732]"
              />
              <button
                onClick={() => changeSize(selectedKey, decorPos[selectedKey].size + 4)}
                className="w-6 h-6 rounded bg-amber-200 border border-[#6c4732] hover:bg-amber-300"
              >
                +
              </button>
              <span className="w-9 text-right">{decorPos[selectedKey].size}px</span>
            </div>
          )}
            {/* Exterior Door & Mailbox */}
            <div
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center ${
              isAdminEdit
                ? `cursor-move rounded-lg ${
                    selectedKey === 'door'
                      ? 'ring-2 ring-emerald-500 bg-emerald-100/30'
                      : 'ring-2 ring-amber-400 bg-amber-100/20'
                  }`
                : 'pointer-events-none'
            }`}
            style={{ left: `${decorPos.door.x}%`, top: `${decorPos.door.y}%`, zIndex: 15 }}
            onPointerDown={() => {
              if (!isAdminEdit) return;
              setSelectedKey('door');
              setDraggingKey('door');
            }}
          >
            {isAdminEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFlip('door');
                }}
                className="mb-1 px-1.5 py-0.5 text-[10px] font-bold bg-white border border-[#6c4732] rounded shadow"
              >
                🔄 Lật ({decorPos.door.x},{decorPos.door.y})
              </button>
            )}
            <img
              src={RESTAURANT_ASSETS.door}
              alt="Cửa chính"
              draggable={false}
              style={{ width: `${decorPos.door.size}px` }}
              className={`h-auto drop-shadow-md ${decorPos.door.flip ? 'scale-x-[-1]' : ''}`}
            />
          </div>
            <img
              src={RESTAURANT_ASSETS.mailboxTrash}
              alt="Hộp thư và thùng rác"
              draggable={false}
              className="absolute w-14 sm:w-16 h-auto -translate-x-1/2 -translate-y-1/2 pointer-events-none drop-shadow-sm"
              style={{ left: '26%', top: '48%', zIndex: 16 }}
            />

            {/* Corner Potted Plants */}
            {[
              { x: 18, y: 50 },
              { x: 48, y: 26 },
              { x: 80, y: 42 },
            ].map((p, idx) => (
              <img
                key={idx}
                src={RESTAURANT_ASSETS.decor}
                alt="Cây cảnh"
                draggable={false}
                className="absolute w-10 sm:w-12 h-auto -translate-x-1/2 -translate-y-1/2 pointer-events-none drop-shadow-sm"
                style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: 10 }}
              />
            ))}

            {/* 2 Cooking Stoves */}
           {[
  { id: 1, x: 46, y: 39, pct: stoveProgress[0] },
  { id: 2, x: 54, y: 35, pct: stoveProgress[1] },
].map((stove) => (
  <div
    key={stove.id}
    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
    style={{ left: `${stove.x}%`, top: `${stove.y}%`, zIndex: 20 + stove.id }}
  >
    {/* Thanh tiến độ nấu */}
    <div className="w-12 h-2 bg-[#4a2f20] rounded-full p-0.5 mb-1 shadow-sm">
      <div
        className="h-full bg-amber-400 rounded-full transition-all duration-500"
        style={{ width: `${stove.pct}%` }}
      />
    </div>
    <img
      src={RESTAURANT_ASSETS.stove}
      alt={`Bếp ${stove.id}`}
      draggable={false}
      className="w-16 sm:w-20 h-auto object-contain drop-shadow-md scale-x-[-1]"
    />
  </div>
))}

            {/* 1 Service Counter */}
           <img
  src={RESTAURANT_ASSETS.counter}
  alt="Quầy giao đồ"
  draggable={false}
  className="absolute w-24 sm:w-28 h-auto -translate-x-1/2 -translate-y-1/2 pointer-events-none drop-shadow-md scale-x-[-1]"
  style={{ left: '39%', top: '50%', zIndex: 25 }}
/>

            {/* 6 Dining Tables + Guests + Status */}
            {tables.map((t) => {
              const dishImg = RESTAURANT_ASSETS.dishes[t.dishId];
              return (
                <div
                key={t.id}
                onClick={() => !isAdminEdit && handleCleanTable(t.id)}
                onPointerDown={(e) => {
                  if (!isAdminEdit) return;
                  e.stopPropagation();
                  setDraggingKey(`table-${t.id}`);
                }}
                style={{ left: `${t.x}%`, top: `${t.y}%`, zIndex: 25 + Math.round(t.y) }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center ${
                  isAdminEdit
                    ? 'cursor-move ring-2 ring-amber-400 rounded-lg bg-amber-100/20'
                    : t.status === 'dirty'
                    ? 'cursor-pointer'
                    : 'pointer-events-none'
                }`}
              >
                {isAdminEdit && (
                  <div className="mb-0.5 px-1.5 py-0.5 text-[10px] font-bold bg-white border border-[#6c4732] rounded shadow">
                    Bàn {t.id} ({t.x},{t.y})
                  </div>
                )}

                  {/* Table Sprite */}
                  <img
                    src={RESTAURANT_ASSETS.table}
                    alt={`Bàn ${t.id}`}
                    draggable={false}
                    className="w-16 sm:w-20 h-auto object-contain drop-shadow-md pointer-events-none"
                  />

                  {/* Waiting Bubble */}
                  {t.status === 'waiting' && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#fffaf0] border-2 border-[#6c4732] rounded-full px-1.5 py-0.5 shadow-md flex items-center justify-center">
                      {dishImg ? (
                        <img src={dishImg} alt="Món ăn" className="w-5 h-5 object-contain" />
                      ) : (
                        <span className="text-xs leading-none">{t.dishEmoji}</span>
                      )}
                    </div>
                  )}

                  {/* Eating Dish */}
                  {t.status === 'eating' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[65%] pointer-events-none">
                      {dishImg ? (
                        <img src={dishImg} alt="Đang ăn" className="w-6 h-6 object-contain drop-shadow-sm" />
                      ) : (
                        <span className="text-sm">{t.dishEmoji}</span>
                      )}
                    </div>
                  )}

                  {/* Dirty Dishes */}
                  {t.status === 'dirty' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[70%] pointer-events-none flex flex-col items-center">
                      <img
                        src={RESTAURANT_ASSETS.dirtyDishes}
                        alt="Bàn bẩn"
                        className="w-9 h-9 object-contain drop-shadow-md animate-pulse"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {/* 3 Staff Avatars */}
           {staff.map((s) => (
              <div
                key={s.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none transition-all duration-[1800ms] ease-in-out"
                style={{ left: `${s.x}%`, top: `${s.y}%`, zIndex: 40 + s.y }}
              >
                {s.energy <= 0 && (
                  <img
                    src={RESTAURANT_ASSETS.sleepBubble}
                    alt="Ngủ gật"
                    className="w-8 h-8 -mb-2 animate-bounce"
                  />
                )}
                <img
                  src={RESTAURANT_ASSETS.staff[s.role]}
                  alt={s.name}
                  draggable={false}
                  className="w-12 sm:w-14 h-auto object-contain drop-shadow-md"
                />
              </div>
            ))}
     {/* Luồng khách xếp hàng -> Order -> Ngồi bàn -> Rời quán */}
            {guests.map((g) => {
              const dishImg = RESTAURANT_ASSETS.dishes[g.dishId];
              return (
                <div
                  key={g.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none transition-all duration-[1800ms] ease-in-out"
                  style={{ left: `${g.x}%`, top: `${g.y}%`, zIndex: 35 + Math.round(g.y) }}
                >
                  {/* Bong bóng gọi món khi đứng trước quầy */}
                  {g.state === 'ordering' && (
                    <div className="mb-0.5 px-1.5 py-0.5 rounded-full bg-[#fef3c7] border-2 border-[#6c4732] text-[10px] font-black shadow-sm">
                      📋 Order
                    </div>
                  )}

                  {/* Bong bóng chờ món khi đã ngồi vào bàn */}
                  {g.state === 'waiting_food' && (
                    <div className="mb-0.5 px-1.5 py-0.5 rounded-full bg-[#fffaf0] border-2 border-[#6c4732] shadow-sm flex items-center justify-center">
                      {dishImg ? (
                        <img src={dishImg} alt="Món ăn" className="w-4 h-4 object-contain" />
                      ) : (
                        <span className="text-[10px] leading-none">{g.dishEmoji}</span>
                      )}
                    </div>
                  )}

                  {/* Ảnh khách hàng */}
                  <img
                    src={RESTAURANT_ASSETS.customers[g.avatarIndex]}
                    alt="Khách hàng"
                    draggable={false}
                    className="w-11 sm:w-12 h-auto object-contain drop-shadow-sm"
                  />
                </div>
              );
            })}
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
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={RESTAURANT_ASSETS.staff[s.role]}
                          alt={s.name}
                          className="w-8 h-8 object-contain rounded-full bg-[#fffaf0] border border-[#6c4732]/30 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#6c4732] truncate">{s.name}</div>
                          <div className="text-[10px] font-bold text-[#8c6248]">
                            {s.roleLabel} ·{' '}
                            {s.energy <= 0
                              ? 'Đang nghỉ mệt!'
                              : isLow
                                ? 'Sắp hết sức'
                                : 'Đang làm việc'}
                          </div>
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
              <span className="text-[10px] font-black text-[#8c6248]">Chọn món chính</span>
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
                    <div className="w-10 h-10 rounded-xl bg-[#fffaf0] border-2 border-[#6c4732]/30 flex items-center justify-center text-xl shrink-0 overflow-hidden">
                      {dish.image ? (
                        <img src={dish.image} alt={dish.name} className="w-9 h-9 object-contain" />
                      ) : (
                        dish.emoji
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black text-[#6c4732] truncate">{dish.name}</span>
                        <span className="text-[11px] font-black text-amber-700 shrink-0">+{dish.price}🪙</span>
                      </div>
                      <div className="text-[10px] font-bold text-[#8c6248] truncate">
                        {dish.ingredients} · {dish.cookSec}s
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className={`px-1.5 py-0.5 rounded-md border text-[9px] font-black ${dish.badgeColor}`}>
                          {dish.category}
                        </span>
                        {isActive && (
                          <span className="text-[9px] font-black text-[#d96b52]">· Đang phục vụ</span>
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
