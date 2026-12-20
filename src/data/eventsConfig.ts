import {
  ActiveMiniEvent,
  MiniEventType,
  ShowcaseEntry,
  TeamMemberEntry,
  WeekendOrderGoal,
  WeekendTeamLeaderboardEntry,
  WeeklyEventConfig,
  WeeklyEventId,
} from '../types/game';
import { CROPS_CONFIG, PROCESSING_RECIPES } from './gameConfig';

/** Deterministic PRNG (Mulberry32) so all students share the exact same weekly events */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WeekInfo {
  year: number;
  weekNumber: number;
  weekKey: string;
  seed: number;
  nextRotationMs: number;
}

export function getWeekInfo(nowMs: number = Date.now(), offsetWeeks: number = 0): WeekInfo {
  const shifted = new Date(nowMs + offsetWeeks * 7 * 24 * 60 * 60 * 1000);
  // Compute ISO week number
  const d = new Date(Date.UTC(shifted.getFullYear(), shifted.getMonth(), shifted.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const year = d.getUTCFullYear();
  const weekKey = `${year}-W${String(weekNumber).padStart(2, '0')}`;
  const seed = year * 100 + weekNumber;

  // Next Monday 00:00 local time for countdown
  const real = new Date(nowMs);
  const dayOfWeek = real.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
  const nextMon = new Date(
    real.getFullYear(),
    real.getMonth(),
    real.getDate() + daysUntilMonday,
    0,
    0,
    0,
    0
  );
  return {
    year,
    weekNumber,
    weekKey,
    seed,
    nextRotationMs: nextMon.getTime(),
  };
}

export function isWeekendTime(nowMs: number = Date.now()): boolean {
  const day = new Date(nowMs).getDay();
  return day === 0 || day === 6; // Sunday (0) or Saturday (6)
}

export const WEEKLY_EVENTS_POOL: WeeklyEventConfig[] = [
  {
    id: 'harvest_king',
    title: 'Lễ Hội Vua Thu Hoạch',
    shortTitle: 'Vua Thu Hoạch',
    icon: '👑',
    accentGradient: 'from-amber-400 to-orange-500',
    badgeText: 'Đua sản lượng tuần',
    summary: 'Thi đua thu hoạch đúng nông sản chủ đề tuần để nhận thêm điểm sự kiện và XP thưởng!',
    buffs: ['+25% XP khi thu hoạch nông sản chủ đề', 'Cộng điểm BXH Vua Thu Hoạch mỗi lượt thu'],
  },
  {
    id: 'harbor_angler',
    title: 'Giải Cần Thủ Bến Cảng',
    shortTitle: 'Cần Thủ Bến Cảng',
    icon: '🎣',
    accentGradient: 'from-sky-400 to-cyan-600',
    badgeText: 'Ưu đãi Ao & Biển',
    summary: 'Cả lớp cùng tranh tài câu cá hiếm! Tỷ lệ cá hiếm và trọng lượng cá tăng vọt suốt tuần.',
    buffs: ['+35% tỷ lệ câu trúng cá hiếm & đặc biệt', '+25% trọng lượng & giá trị cá khi thu hoạch'],
  },
  {
    id: 'coop_fair',
    title: 'Hội Chợ Hợp Tác Xã',
    shortTitle: 'Hội Chợ HTX',
    icon: '🤝',
    accentGradient: 'from-emerald-400 to-teal-600',
    badgeText: 'Đơn hàng nhóm 3–5 người',
    summary: 'Lập nhóm 3–5 thành viên, cùng nhau gom nguyên liệu hoàn thành đơn hàng lớn của lớp!',
    buffs: ['Mở đơn hàng chung cuối tuần cho Hợp Tác Xã', 'Nhận ngay Vàng & XP mỗi lần đóng góp'],
    hasCoopOrder: true,
  },
  {
    id: 'night_market',
    title: 'Chợ Phiên Đêm & Đổi Chéo',
    shortTitle: 'Chợ Phiên Đêm',
    icon: '🏮',
    accentGradient: 'from-fuchsia-500 to-purple-600',
    badgeText: 'x1.5 giá trị giao thương',
    summary: 'Phiên chợ nhộn nhịp! Giá bán nông sản tăng mạnh và giúp bạn bè cũng nhận thưởng gấp rưỡi.',
    buffs: ['x1.5 Vàng khi bán hàng trong Túi đồ', 'x1.5 Vàng & XP khi tưới cây/giúp bạn bè'],
  },
  {
    id: 'home_showcase',
    title: 'Đêm Hội Khoe Nhà / Vườn Đẹp',
    shortTitle: 'Khoe Nhà & Vườn',
    icon: '🏡',
    accentGradient: 'from-pink-400 to-rose-500',
    badgeText: 'Bình chọn ảnh đẹp',
    summary: 'Cả lớp cùng ngắm và bình chọn căn phòng hoặc khu vườn đáng yêu nhất tuần này!',
    buffs: ['Bình chọn mỗi ngày nhận +20 Vàng & +20 XP', 'Tặng huy hiệu Nhà Thiết Kế Sáng Tạo'],
    hasVoting: true,
  },
  {
    id: 'mill_festival',
    title: 'Ngày Hội Chế Biến Nhà Máy',
    shortTitle: 'Ngày Hội Nhà Máy',
    icon: '🏭',
    accentGradient: 'from-orange-500 to-red-500',
    badgeText: '-30% thời gian chế biến',
    summary: 'Dây chuyền Nhà Máy hoạt động tối đa công suất — chế biến cực nhanh và đơn hàng nhiều XP hơn!',
    buffs: ['Giảm 30% thời gian chờ ở Nhà Máy', '+25% XP khi giao Đơn Hàng Hàng Ngày'],
  },
];

/**
 * Returns 2 synchronized weekly events determined strictly by `year + weekNumber` (plus optional admin offset).
 * Always includes at least 1 coop/festival feel cleanly when offset rotates through all pairs.
 */
export function getActiveWeeklyEvents(
  nowMs: number = Date.now(),
  offsetWeeks: number = 0
): WeeklyEventConfig[] {
  const { seed } = getWeekInfo(nowMs, offsetWeeks);
  const rng = mulberry32(seed * 7919 + 13);
  const pool = [...WEEKLY_EVENTS_POOL];
  const picked: WeeklyEventConfig[] = [];
  for (let i = 0; i < 2 && pool.length > 0; i++) {
    const idx = Math.floor(rng() * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

export function isWeeklyEventActive(
  eventId: WeeklyEventId,
  nowMs: number = Date.now(),
  offsetWeeks: number = 0
): boolean {
  return getActiveWeeklyEvents(nowMs, offsetWeeks).some(e => e.id === eventId);
}

/** Deterministic weekly crop theme for "Vua Thu Hoạch" */
export function getWeeklyHarvestTheme(nowMs: number = Date.now(), offsetWeeks: number = 0) {
  const { seed } = getWeekInfo(nowMs, offsetWeeks);
  const rng = mulberry32(seed * 3571 + 29);
  const pool = CROPS_CONFIG.filter(c => c.requiredLevel <= 5);
  const chosen = pool[Math.floor(rng() * pool.length)] ?? CROPS_CONFIG[0];
  return chosen;
}

/** Deterministic weekly cooperative order scaled to average team level */
export function getWeeklyCoopOrder(
  nowMs: number = Date.now(),
  offsetWeeks: number = 0,
  avgLevel: number = 3,
  currentQty: number = 0
): WeekendOrderGoal {
  const { seed } = getWeekInfo(nowMs, offsetWeeks);
  const rng = mulberry32(seed * 1999 + 97);

  const candidates: Array<{
    itemType: 'crop' | 'product';
    itemId: string;
    itemName: string;
    itemIcon: string;
    targetQty: number;
    rewardCoinsPerUnit: number;
    rewardXpPerUnit: number;
  }> = [];

  const unlockedCrops = CROPS_CONFIG.filter(c => c.requiredLevel <= Math.max(2, avgLevel));
  for (const c of unlockedCrops.slice(0, 6)) {
    candidates.push({
      itemType: 'crop',
      itemId: c.id,
      itemName: c.name,
      itemIcon: c.icon,
      targetQty: 25 + Math.floor(avgLevel * 3),
      rewardCoinsPerUnit: Math.max(35, Math.round(c.sellPrice * 1.6)),
      rewardXpPerUnit: Math.max(18, Math.round(c.xpReward * 1.5)),
    });
  }

  const unlockedRecipes = PROCESSING_RECIPES.filter(r => r.requiredLevel <= Math.max(3, avgLevel + 1));
  for (const r of unlockedRecipes.slice(0, 5)) {
    candidates.push({
      itemType: 'product',
      itemId: r.id,
      itemName: r.name,
      itemIcon: r.icon,
      targetQty: 12 + Math.floor(avgLevel * 2),
      rewardCoinsPerUnit: Math.max(110, Math.round(r.sellPrice * 1.35)),
      rewardXpPerUnit: Math.max(40, Math.round(r.xpReward * 1.25)),
    });
  }

  const chosen = candidates[Math.floor(rng() * candidates.length)] ?? {
    itemType: 'crop',
    itemId: 'strawberry',
    itemName: 'Dâu tây',
    itemIcon: '🍓',
    targetQty: 30,
    rewardCoinsPerUnit: 85,
    rewardXpPerUnit: 30,
  };

  return {
    ...chosen,
    currentQty: Math.min(chosen.targetQty, Math.max(0, currentQty)),
  };
}

export function generateTeamCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `HTX-${suffix}`;
}

export function createSampleTeamMembers(
  self: { uid: string; name: string; avatar: string; level: number; contribution: number }
): TeamMemberEntry[] {
  return [
    { ...self, isSelf: true },
    { uid: 'sample_minh_anh', name: 'Minh Anh', avatar: '👧', level: Math.max(2, self.level), contribution: 6 },
    { uid: 'sample_gia_huy', name: 'Gia Huy', avatar: '👦', level: Math.max(1, self.level - 1), contribution: 4 },
  ];
}

export function getSampleTeamLeaderboard(
  selfTeam: { teamId: string; teamName: string; score: number; memberCount: number } | null
): WeekendTeamLeaderboardEntry[] {
  const list: WeekendTeamLeaderboardEntry[] = [
    { teamId: 'HTX-SEN1', teamName: 'Hương Sen Xanh', score: 185, memberCount: 5, badge: '🥇' },
    { teamId: 'HTX-MAY2', teamName: 'Gió Mùa Thu', score: 142, memberCount: 4, badge: '🥈' },
    { teamId: 'HTX-NAI3', teamName: 'Mầm Non 10A', score: 118, memberCount: 4, badge: '🥉' },
    { teamId: 'HTX-SAO4', teamName: 'Sao Mai Nông Trại', score: 86, memberCount: 3, badge: '🌾' },
  ];

  if (selfTeam) {
    const existing = list.find(t => t.teamId === selfTeam.teamId);
    if (existing) {
      existing.score = Math.max(existing.score, selfTeam.score);
      existing.memberCount = selfTeam.memberCount;
      existing.isSelfTeam = true;
    } else {
      list.push({
        teamId: selfTeam.teamId,
        teamName: selfTeam.teamName,
        score: selfTeam.score,
        memberCount: selfTeam.memberCount,
        badge: '⭐',
        isSelfTeam: true,
      });
    }
  }

  return list
    .sort((a, b) => b.score - a.score)
    .map((entry, idx) => ({
      ...entry,
      badge: idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🌾',
    }));
}

export function getSampleShowcaseEntries(): ShowcaseEntry[] {
  return [
    {
      id: 'sc_pastel_room',
      ownerName: 'Thảo Vy',
      ownerClass: '10C2',
      title: 'Phòng Trà Pastel Ấm Áp',
      roomType: 'house',
      icon: '🍵',
      votes: 34,
      themeDesc: 'Tông kem bơ kết hợp thảm hoa cúc và góc đọc sách đầy nắng.',
    },
    {
      id: 'sc_strawberry_garden',
      ownerName: 'Nhật Minh',
      ownerClass: '10C8',
      title: 'Vườn Dâu Đường Đá',
      roomType: 'garden',
      icon: '🍓',
      votes: 29,
      themeDesc: '20 ô đất đen trồng kín dâu tây viền đèn lồng lung linh.',
    },
    {
      id: 'sc_koi_pond',
      ownerName: 'Bảo Ngọc',
      ownerClass: '10C5',
      title: 'Ao Cá Koi & Cầu Đèn',
      roomType: 'garden',
      icon: '🏮',
      votes: 25,
      themeDesc: 'Cầu gỗ bắc ngang hồ sen kết hợp đèn hoa đăng buổi tối.',
    },
    {
      id: 'sc_pet_loft',
      ownerName: 'Khánh Duy',
      ownerClass: '10C1',
      title: 'Gác Nhỏ Của Panda',
      roomType: 'house',
      icon: '🐼',
      votes: 21,
      themeDesc: 'Phòng thú cưng tông xanh bạc hà cùng đủ bộ đồ chơi bóng.',
    },
  ];
}

export const MINI_EVENT_CATALOG: Array<{
  type: MiniEventType;
  title: string;
  icon: string;
  durationSec: number;
  description: string;
  buffText: string;
}> = [
  {
    type: 'lucky_rain',
    title: 'Cơn Mưa Rào May Mắn',
    icon: '🌧️',
    durationSec: 210,
    description: 'Mưa mát tưới ướt toàn bộ 20 ô đất & giúp cây lớn nhanh hơn!',
    buffText: 'Tưới ướt tất cả ô đất · Cây lớn nhanh +30%',
  },
  {
    type: 'mystery_merchant',
    title: 'Thương Lái Bí Ẩn Ghé Thăm',
    icon: '🧳',
    durationSec: 300,
    description: 'Thương lái đang đứng ở cổng nông trại thu mua nông sản giá cực hời!',
    buffText: 'Thu mua giá x1.5 – x2.0 trong 5 phút',
  },
  {
    type: 'butterfly_rainbow',
    title: 'Đàn Bướm & Cầu Vồng',
    icon: '🌈',
    durationSec: 240,
    description: 'Bầu trời rực rỡ cầu vồng và bướm vàng mang lại thêm kinh nghiệm!',
    buffText: '+30% XP thu hoạch, cho thú ăn & câu cá',
  },
  {
    type: 'gift_box',
    title: 'Hộp Quà Rơi Trên Đồng',
    icon: '🎁',
    durationSec: 240,
    description: 'Một hộp quà lấp lánh vừa rơi xuống bãi cỏ/rừng thông — mau nhặt nhé!',
    buffText: 'Chạm hộp quà trên bản đồ nhận Vàng & Hạt hiếm',
  },
  {
    type: 'sacred_fish',
    title: 'Cá Thần Nổi Sóng',
    icon: '🐋',
    durationSec: 240,
    description: 'Sóng vàng gợn lăn tăn ở Ao Cá & Bến Biển! Cá hiếm đang kéo tới cắn câu.',
    buffText: '+50% tỷ lệ cá hiếm ở Ao Cá / Bến Biển',
  },
];

const GIFT_SPOTS = [
  { x: 1095, y: 1015 }, // Near front farm gate meadow
  { x: 860, y: 970 },   // West meadow near fish pond
  { x: 1410, y: 950 },  // East meadow near livestock path
  { x: 1125, y: 380 },  // Forest clearing
  { x: 1960, y: 890 },  // Village plaza entrance
];

export function rollRandomMiniEvent(
  nowMs: number = Date.now(),
  forcedType?: MiniEventType,
  playerLevel: number = 1
): ActiveMiniEvent {
  const chosen = forcedType
    ? MINI_EVENT_CATALOG.find(e => e.type === forcedType) ?? MINI_EVENT_CATALOG[0]
    : MINI_EVENT_CATALOG[Math.floor(Math.random() * MINI_EVENT_CATALOG.length)];

  const base: ActiveMiniEvent = {
    id: `mev_${chosen.type}_${nowMs}`,
    type: chosen.type,
    title: chosen.title,
    icon: chosen.icon,
    description: chosen.description,
    buffText: chosen.buffText,
    startedAt: nowMs,
    endsAt: nowMs + chosen.durationSec * 1000,
  };

  if (chosen.type === 'mystery_merchant') {
    const unlocked = CROPS_CONFIG.filter(c => c.requiredLevel <= Math.max(1, playerLevel));
    const crop = unlocked[Math.floor(Math.random() * unlocked.length)] ?? CROPS_CONFIG[0];
    const mult = Math.random() < 0.45 ? 2 : 1.5;
    base.merchantCropId = crop.id;
    base.merchantCropName = crop.name;
    base.merchantCropIcon = crop.icon;
    base.merchantMult = mult;
    base.description = `Thương lái mua ${crop.icon} ${crop.name} với giá x${mult} ngay tại cổng nông trại!`;
    base.buffText = `Mua ${crop.name} x${mult} Vàng`;
  }

  if (chosen.type === 'gift_box') {
    const spot = GIFT_SPOTS[Math.floor(Math.random() * GIFT_SPOTS.length)];
    base.giftX = spot.x;
    base.giftY = spot.y;
    base.giftClaimed = false;
  }

  return base;
}

export function formatCountdownMMSS(msLeft: number): string {
  const totalSec = Math.max(0, Math.ceil(msLeft / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatCountdownDHMS(msLeft: number): string {
  const totalSec = Math.max(0, Math.floor(msLeft / 1000));
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (d > 0) return `${d} ngày ${h}g`;
  if (h > 0) return `${h}g ${m}p`;
  return `${m} phút`;
}
