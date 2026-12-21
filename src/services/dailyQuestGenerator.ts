import {
  DailyQuest,
  DailyQuestAction,
  DailyQuestCategory,
  DailyQuestDifficulty,
  DailyQuestsState,
} from '../types/game';
import {
  ANIMALS_CONFIG,
  CROPS_CONFIG,
  FISH_CONFIG,
  POND_UNLOCK_LEVEL,
  PROCESSING_RECIPES,
} from '../data/gameConfig';
import { PET_SPECIES_CONFIG } from '../data/petsConfig';

export const DAILY_CHEST_REWARD = {
  coins: 300,
  xp: 150,
  gems: 5,
} as const;

export const MAX_DAILY_COINS_CAP = 1100;
export const MAX_DAILY_GEMS_CAP = 12;

export const DAILY_QUEST_CATEGORY_META: Record<
  DailyQuestCategory,
  { label: string; icon: string; badgeClass: string }
> = {
  farming: {
    label: 'Trồng Trọt',
    icon: '🌱',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  animals_pets: {
    label: 'Vật Nuôi & Thú Cưng',
    icon: '🐾',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
  },
  pond: {
    label: 'Ao Cá & Hải Sản',
    icon: '🐟',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
  },
  factory: {
    label: 'Nhà Máy',
    icon: '🏭',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  economy: {
    label: 'Đơn Hàng & Kinh Tế',
    icon: '💰',
    badgeClass: 'bg-yellow-100 text-yellow-900 border-yellow-400',
  },
  social: {
    label: 'Xã Hội & Bạn Bè',
    icon: '🤝',
    badgeClass: 'bg-pink-100 text-pink-800 border-pink-300',
  },
};

export const DAILY_QUEST_DIFFICULTY_META: Record<
  DailyQuestDifficulty,
  { label: string; badgeClass: string; cardClass: string }
> = {
  easy: {
    label: 'Dễ',
    badgeClass: 'bg-emerald-600 text-white',
    cardClass: 'bg-emerald-50/60 border-emerald-200',
  },
  medium: {
    label: 'Trung bình',
    badgeClass: 'bg-sky-600 text-white',
    cardClass: 'bg-sky-50/65 border-sky-300',
  },
  hard: {
    label: 'Khó / Xã hội',
    badgeClass: 'bg-gradient-to-r from-amber-500 to-purple-600 text-white',
    cardClass: 'bg-gradient-to-r from-amber-50/80 to-purple-50/80 border-purple-300',
  },
};

/**
 * Deterministic 32-bit hash (FNV-1a style) used to seed daily quests per student & date.
 */
function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Tiny Mulberry32 PRNG — super lightweight for mobile browsers.
 */
function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}

interface QuestCandidate {
  category: DailyQuestCategory;
  difficulty: DailyQuestDifficulty;
  action: DailyQuestAction;
  targetItemId?: string;
  targetItemName?: string;
  icon: string;
  title: string;
  description: string;
  target: number;
}

/**
 * Returns local calendar date string YYYY-MM-DD.
 */
export function getLocalDateStr(ts: number = Date.now()): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Timestamp of next local midnight (00:00:00) for the refresh countdown.
 */
export function getNextMidnightTimestamp(now: number = Date.now()): number {
  const d = new Date(now);
  d.setHours(24, 0, 0, 0);
  return d.getTime();
}

/**
 * Computes balanced quest rewards strictly within per-tier and daily global caps.
 * Easy (×2): 50–100 Coins, 20–40 XP, 0 Gems
 * Medium (×1): 120–220 Coins, 50–90 XP, 0–2 Gems
 * Hard/Social (×1): 250–380 Coins, 100–150 XP, 2–5 Gems
 * Daily Chest (4/4): +300 Coins, +150 XP, +5 Gems
 * Total possible cap: <= 1,100 Coins & <= 12 Gems per day.
 */
function rollReward(
  rng: () => number,
  difficulty: DailyQuestDifficulty
): { coins: number; xp: number; gems: number } {
  if (difficulty === 'easy') {
    return {
      coins: roundTo5(randInt(rng, 50, 100)),
      xp: roundTo5(randInt(rng, 20, 40)),
      gems: 0,
    };
  }
  if (difficulty === 'medium') {
    return {
      coins: roundTo5(randInt(rng, 120, 220)),
      xp: roundTo5(randInt(rng, 50, 90)),
      gems: randInt(rng, 0, 2),
    };
  }
  return {
    coins: roundTo5(randInt(rng, 250, 380)),
    xp: roundTo5(randInt(rng, 100, 150)),
    gems: randInt(rng, 2, 5),
  };
}

/**
 * Builds the procedural pool of candidate quests across all 6 activity groups
 * using real unlocked game items × quantity milestones × phrasing variants (1,000+ combinations).
 */
function buildCandidatePools(playerLevel: number, rng: () => number): Record<DailyQuestDifficulty, QuestCandidate[]> {
  const safeLevel = Math.max(1, playerLevel);
  const pools: Record<DailyQuestDifficulty, QuestCandidate[]> = {
    easy: [],
    medium: [],
    hard: [],
  };

  // --- 1. TRỒNG TRỌT (Farming) ---
  const unlockedCrops = CROPS_CONFIG.filter(c => c.requiredLevel <= safeLevel);
  const rareCrops = unlockedCrops.filter(
    c => (c.rarity && c.rarity !== 'common') || c.requiredLevel >= 5
  );
  const cropFallback = unlockedCrops.length > 0 ? unlockedCrops : CROPS_CONFIG.slice(0, 3);

  const plantCrop = pick(rng, cropFallback);
  const plantEasyQty = randInt(rng, 2, 4);
  const plantMedQty = randInt(rng, 5, 8);
  const plantPhrases = [
    (q: number, n: string) => `Gieo ${q} hạt ${n}`,
    (q: number, n: string) => `Trồng thêm ${q} luống ${n}`,
    (q: number, n: string) => `Phủ xanh vườn với ${q} ${n}`,
  ];
  pools.easy.push({
    category: 'farming',
    difficulty: 'easy',
    action: 'plant_crop',
    targetItemId: plantCrop.id,
    targetItemName: plantCrop.name,
    icon: plantCrop.icon,
    title: pick(rng, plantPhrases)(plantEasyQty, plantCrop.name),
    description: `Gieo trồng đúng ${plantEasyQty} cây ${plantCrop.name} tại nông trại.`,
    target: plantEasyQty,
  });
  // Also allow a general planting variant for variety
  const plantAnyQty = randInt(rng, 3, 6);
  pools.easy.push({
    category: 'farming',
    difficulty: 'easy',
    action: 'plant_crop',
    icon: '🌱',
    title: `Gieo ${plantAnyQty} hạt giống bất kỳ`,
    description: `Chăm chỉ gieo thêm ${plantAnyQty} ô đất trống trong ngày.`,
    target: plantAnyQty,
  });
  pools.medium.push({
    category: 'farming',
    difficulty: 'medium',
    action: 'plant_crop',
    targetItemId: plantCrop.id,
    targetItemName: plantCrop.name,
    icon: plantCrop.icon,
    title: `Vụ mùa ${plantCrop.name} (${plantMedQty} cây)`,
    description: `Gieo trồng tổng cộng ${plantMedQty} cây ${plantCrop.name} hôm nay.`,
    target: plantMedQty,
  });

  const harvestCrop = pick(rng, cropFallback);
  const harvestEasyQty = randInt(rng, 2, 5);
  const harvestMedQty = randInt(rng, 6, 12);
  const harvestPhrases = [
    (q: number, n: string) => `Thu hoạch ${q} ${n}`,
    (q: number, n: string) => `Hái nhanh ${q} ${n} chín`,
    (q: number, n: string) => `Thu về ${q} nông sản ${n}`,
  ];
  pools.easy.push({
    category: 'farming',
    difficulty: 'easy',
    action: 'harvest_crop',
    targetItemId: harvestCrop.id,
    targetItemName: harvestCrop.name,
    icon: harvestCrop.icon,
    title: pick(rng, harvestPhrases)(harvestEasyQty, harvestCrop.name),
    description: `Thu hoạch đủ ${harvestEasyQty} ${harvestCrop.name} từ ruộng nhà.`,
    target: harvestEasyQty,
  });
  pools.medium.push({
    category: 'farming',
    difficulty: 'medium',
    action: 'harvest_crop',
    icon: '🧺',
    title: `Thu hoạch ${harvestMedQty} nông sản`,
    description: `Thu hoạch tổng cộng ${harvestMedQty} sản lượng cây trồng bất kỳ.`,
    target: harvestMedQty,
  });

  const waterQtyEasy = randInt(rng, 2, 5);
  const waterPhrases = [
    (q: number) => `Tưới mát ${q} luống cây`,
    (q: number) => `Chăm nước cho ${q} ô đất`,
    (q: number) => `Tưới nước ${q} lần hôm nay`,
  ];
  pools.easy.push({
    category: 'farming',
    difficulty: 'easy',
    action: 'water_plot',
    icon: '💧',
    title: pick(rng, waterPhrases)(waterQtyEasy),
    description: `Tưới nước giúp cây lớn nhanh đủ ${waterQtyEasy} lần.`,
    target: waterQtyEasy,
  });

  if (rareCrops.length > 0) {
    const rc = pick(rng, rareCrops);
    const rq = randInt(rng, 4, 8);
    pools.hard.push({
      category: 'farming',
      difficulty: 'hard',
      action: 'harvest_rare',
      targetItemId: rc.id,
      targetItemName: rc.name,
      icon: rc.icon,
      title: `Bội thu ${rc.name} hiếm`,
      description: `Thu hoạch đủ ${rq} nông sản hiếm (${rc.name} hoặc loại cấp cao).`,
      target: rq,
    });
  }

  // --- 2. CHĂN NUÔI & THÚ CƯNG (Animals & Pets) ---
  const unlockedAnimals = ANIMALS_CONFIG.filter(a => a.requiredLevel <= safeLevel);
  if (unlockedAnimals.length > 0) {
    const an = pick(rng, unlockedAnimals);
    const feedQty = randInt(rng, 2, 4);
    pools.easy.push({
      category: 'animals_pets',
      difficulty: 'easy',
      action: 'feed_animal',
      targetItemId: an.id,
      targetItemName: an.name,
      icon: an.icon,
      title: `Cho ${an.name} ăn ${feedQty} lần`,
      description: `Chăm sóc và cho ${an.name} ăn đủ ${feedQty} lượt tại chuồng.`,
      target: feedQty,
    });
    const collectQty = randInt(rng, 2, 3);
    pools.medium.push({
      category: 'animals_pets',
      difficulty: 'medium',
      action: 'collect_animal',
      targetItemId: an.id,
      targetItemName: an.name,
      icon: an.produceIcon,
      title: `Thu hoạch ${collectQty} ${an.produceName}`,
      description: `Lấy sản phẩm từ ${an.name} đủ ${collectQty} lần.`,
      target: collectQty,
    });
    pools.medium.push({
      category: 'animals_pets',
      difficulty: 'medium',
      action: 'market_animal',
      icon: '🚚',
      title: 'Xuất chuồng vật nuôi trưởng thành',
      description: 'Nuôi lớn và xuất chuồng 1 vật nuôi bất kỳ để nhận Vàng + Thịt + XP.',
      target: 1,
    });
  }

  const petPool = PET_SPECIES_CONFIG.filter(p => !p.exclusiveBadge && p.requiredLevel <= Math.max(1, safeLevel + 3));
  const pickedPet = pick(rng, petPool.length > 0 ? petPool : PET_SPECIES_CONFIG);
  const tapQty = randInt(rng, 3, 6);
  pools.easy.push({
    category: 'animals_pets',
    difficulty: 'easy',
    action: 'pet_interact',
    icon: pickedPet.icon,
    title: `Vuốt ve thú cưng ${tapQty} lần`,
    description: `Ghé Nhà Thú Cưng và vuốt ve bé cưng ${tapQty} lần để tăng thân thiện.`,
    target: tapQty,
  });

  const petFeedQty = randInt(rng, 1, 2);
  pools.easy.push({
    category: 'animals_pets',
    difficulty: 'easy',
    action: 'pet_feed',
    icon: '🍖',
    title: `Cho thú cưng ăn ${petFeedQty} bữa ngon`,
    description: `Ghé Nhà Thú Cưng cho bé ăn hoặc thưởng món ăn vặt ${petFeedQty} lần.`,
    target: petFeedQty,
  });

  const playQty = randInt(rng, 1, 2);
  pools.medium.push({
    category: 'animals_pets',
    difficulty: 'medium',
    action: 'pet_play',
    icon: '🎾',
    title: `Chơi mini-game thú cưng (${playQty} lượt)`,
    description: `Hoàn thành ${playQty} lượt chơi cùng bé trong Nhà Thú Cưng.`,
    target: playQty,
  });

  // --- 3. AO CÁ & HẢI SẢN (Pond) ---
  if (safeLevel >= POND_UNLOCK_LEVEL) {
    const unlockedFish = FISH_CONFIG.filter(f => !f.exclusiveBadge && f.requiredLevel <= safeLevel);
    if (unlockedFish.length > 0) {
      const fish = pick(rng, unlockedFish);
      const relQty = randInt(rng, 1, 2);
      pools.easy.push({
        category: 'pond',
        difficulty: 'easy',
        action: 'release_fish',
        targetItemId: fish.id,
        targetItemName: fish.name,
        icon: fish.icon,
        title: `Thả nuôi ${relQty} ${fish.name}`,
        description: `Mua và thả thêm ${relQty} con ${fish.name} xuống ao cá.`,
        target: relQty,
      });

      const colQty = randInt(rng, 1, 3);
      pools.medium.push({
        category: 'pond',
        difficulty: 'medium',
        action: 'collect_fish',
        targetItemId: fish.id,
        targetItemName: fish.name,
        icon: fish.icon,
        title: `Thu hoạch ${colQty} ${fish.name}`,
        description: `Thu hoạch hoặc bán đủ ${colQty} con ${fish.name} trưởng thành.`,
        target: colQty,
      });
    }
    const feedPondQty = randInt(rng, 1, 3);
    pools.easy.push({
      category: 'pond',
      difficulty: 'easy',
      action: 'feed_pond',
      icon: '🌾',
      title: `Rắc cám ao cá ${feedPondQty} lần`,
      description: `Cho đàn cá dưới ao ăn ${feedPondQty} lần hôm nay.`,
      target: feedPondQty,
    });
  }

  // --- 4. NHÀ MÁY CHẾ BIẾN (Factory) ---
  const unlockedRecipes = PROCESSING_RECIPES.filter(r => r.requiredLevel <= safeLevel);
  if (unlockedRecipes.length > 0) {
    const rec = pick(rng, unlockedRecipes);
    const craftQtyEasy = randInt(rng, 1, 2);
    const craftQtyMed = randInt(rng, 2, 4);
    pools.easy.push({
      category: 'factory',
      difficulty: 'easy',
      action: 'craft_recipe',
      targetItemId: rec.id,
      targetItemName: rec.name,
      icon: rec.icon,
      title: `Chế biến ${craftQtyEasy} ${rec.name}`,
      description: `Hoàn thành ${craftQtyEasy} món ${rec.name} tại Nhà Máy Chế Biến.`,
      target: craftQtyEasy,
    });
    pools.medium.push({
      category: 'factory',
      difficulty: 'medium',
      action: 'craft_recipe',
      targetItemId: rec.id,
      targetItemName: rec.name,
      icon: rec.icon,
      title: `Sản xuất ${craftQtyMed} ${rec.name}`,
      description: `Thu hoạch thành phẩm ${rec.name} đủ ${craftQtyMed} lần.`,
      target: craftQtyMed,
    });

    const threeStarQty = randInt(rng, 1, 2);
    pools.hard.push({
      category: 'factory',
      difficulty: 'hard',
      action: 'craft_3star',
      icon: '⭐',
      title: `Đầu bếp 3⭐ (${threeStarQty} món)`,
      description: `Chế biến đạt chuẩn 3⭐ Thượng Hạng ${threeStarQty} lần ở Nhà Máy.`,
      target: threeStarQty,
    });
  }

  // --- 5. ĐƠN HÀNG & KINH TẾ (Economy) ---
  const ordQty = randInt(rng, 1, 2);
  pools.medium.push({
    category: 'economy',
    difficulty: 'medium',
    action: 'deliver_order',
    icon: '📦',
    title: `Giao thành công ${ordQty} Đơn Hàng`,
    description: `Hoàn thành ${ordQty} đơn hàng bất kỳ trên Bảng Đơn Hàng.`,
    target: ordQty,
  });
  pools.hard.push({
    category: 'economy',
    difficulty: 'hard',
    action: 'deliver_vip',
    icon: '👑',
    title: 'Hoàn thành 1 Đơn Hàng Vàng VIP',
    description: 'Giao thành công 1 Đơn Hàng Vàng (làm mới lúc 07:00 hoặc 19:00).',
    target: 1,
  });

  const goldTarget =
    safeLevel <= 3
      ? pick(rng, [150, 200, 250])
      : safeLevel <= 7
      ? pick(rng, [300, 400, 500])
      : pick(rng, [600, 800, 1000, 1200]);
  pools.medium.push({
    category: 'economy',
    difficulty: 'medium',
    action: 'earn_gold',
    icon: '🪙',
    title: `Kiếm ${goldTarget.toLocaleString('vi-VN')} Vàng`,
    description: `Thu về ${goldTarget.toLocaleString('vi-VN')} Vàng từ bán nông sản, cá hoặc đơn hàng.`,
    target: goldTarget,
  });

  // --- 6. TƯƠNG TÁC XÃ HỘI (Social) ---
  const visitQty = randInt(rng, 1, 2);
  const helpQty = randInt(rng, 1, 3);
  const mailQty = randInt(rng, 1, 2);
  const socialHardOptions: QuestCandidate[] = [
    {
      category: 'social',
      difficulty: 'hard',
      action: 'visit_friend',
      icon: '🏡',
      title: `Ghé thăm vườn bạn (${visitQty} lần)`,
      description: `Vào danh sách Bạn bè và ghé thăm nông trại bạn ${visitQty} lần.`,
      target: visitQty,
    },
    {
      category: 'social',
      difficulty: 'hard',
      action: 'help_friend',
      icon: '🤝',
      title: `Giúp đỡ bạn bè (${helpQty} lần)`,
      description: `Tưới nước, nhổ cỏ hoặc bắt sâu hộ vườn bạn bè ${helpQty} lần.`,
      target: helpQty,
    },
    {
      category: 'social',
      difficulty: 'hard',
      action: 'send_mail',
      icon: '✉️',
      title: `Gửi lời nhắn qua Hòm thư`,
      description: `Gửi ${mailQty} tin nhắn hoặc lời mời tới bạn bè qua Hòm thư.`,
      target: mailQty,
    },
  ];
  pools.hard.push(...socialHardOptions);

  return pools;
}

/**
 * Generates a deterministic set of 4 unique daily quests for a player & day:
 * - 2 Easy quests
 * - 1 Medium quest
 * - 1 Hard / Social quest
 * Zero duplicate action types, strict daily reward caps (<= 1,100 Coins, <= 12 Gems incl. chest).
 */
export function generateDailyQuests(
  dateStr: string,
  playerLevel: number,
  userId: string = 'guest'
): DailyQuest[] {
  const seed = hashString(`${dateStr}::${userId.trim().toLowerCase() || 'guest'}`);
  const rng = createSeededRng(seed);
  const pools = buildCandidatePools(playerLevel, rng);

  const usedActions = new Set<DailyQuestAction>();
  const usedCategories = new Set<DailyQuestCategory>();

  const pickUnique = (
    candidates: QuestCandidate[],
    preferNewCategory: boolean
  ): QuestCandidate | null => {
    const validAction = candidates.filter(c => !usedActions.has(c.action));
    if (validAction.length === 0) return null;
    if (preferNewCategory) {
      const freshCat = validAction.filter(c => !usedCategories.has(c.category));
      if (freshCat.length > 0) return pick(rng, freshCat);
    }
    return pick(rng, validAction);
  };

  const chosen: QuestCandidate[] = [];

  // Slot 1 & 2: Easy
  for (let i = 0; i < 2; i++) {
    const next = pickUnique(pools.easy, true) ?? pickUnique(pools.medium, true);
    if (next) {
      chosen.push({ ...next, difficulty: 'easy' });
      usedActions.add(next.action);
      usedCategories.add(next.category);
    }
  }

  // Slot 3: Medium
  const med = pickUnique(pools.medium, true) ?? pickUnique(pools.easy, false);
  if (med) {
    chosen.push({ ...med, difficulty: 'medium' });
    usedActions.add(med.action);
    usedCategories.add(med.category);
  }

  // Slot 4: Hard / Social (50% chance to prioritize social quests so students interact!)
  const hardSocial = pools.hard.filter(c => c.category === 'social' && !usedActions.has(c.action));
  const preferSocial = rng() < 0.55;
  const hard =
    (preferSocial && hardSocial.length > 0 ? pick(rng, hardSocial) : null) ??
    pickUnique(pools.hard, true) ??
    pickUnique(pools.medium, false);
  if (hard) {
    chosen.push({ ...hard, difficulty: 'hard' });
    usedActions.add(hard.action);
    usedCategories.add(hard.category);
  }

  // Safety fallback so we always have 4 quests
  const allFallback = [...pools.easy, ...pools.medium, ...pools.hard];
  while (chosen.length < 4) {
    const f = pickUnique(allFallback, false);
    if (!f) break;
    const diff: DailyQuestDifficulty = chosen.length < 2 ? 'easy' : chosen.length === 2 ? 'medium' : 'hard';
    chosen.push({ ...f, difficulty: diff });
    usedActions.add(f.action);
  }

  // Assign rewards with strict global cap (including the fixed daily chest!)
  const maxCoinsFromQuests = MAX_DAILY_COINS_CAP - DAILY_CHEST_REWARD.coins; // 800
  const maxGemsFromQuests = MAX_DAILY_GEMS_CAP - DAILY_CHEST_REWARD.gems;    // 7

  let totalCoins = 0;
  let totalGems = 0;

  const quests: DailyQuest[] = chosen.map((cand, idx) => {
    const rew = rollReward(rng, cand.difficulty);
    let coins = rew.coins;
    let gems = rew.gems;
    if (totalCoins + coins > maxCoinsFromQuests) {
      coins = Math.max(50, roundTo5(maxCoinsFromQuests - totalCoins));
    }
    if (totalGems + gems > maxGemsFromQuests) {
      gems = Math.max(0, maxGemsFromQuests - totalGems);
    }
    totalCoins += coins;
    totalGems += gems;

    return {
      id: `dq_${dateStr}_${idx + 1}_${cand.action}`,
      dateStr,
      category: cand.category,
      difficulty: cand.difficulty,
      action: cand.action,
      targetItemId: cand.targetItemId,
      targetItemName: cand.targetItemName,
      icon: cand.icon,
      title: cand.title,
      description: cand.description,
      target: cand.target,
      progress: 0,
      rewardCoins: coins,
      rewardXp: rew.xp,
      rewardGems: gems,
      completed: false,
      claimed: false,
    };
  });

  return quests;
}

export function createDailyQuestsState(
  dateStr: string,
  playerLevel: number,
  userId: string = 'guest'
): DailyQuestsState {
  return {
    dateStr,
    quests: generateDailyQuests(dateStr, playerLevel, userId),
    bonusClaimed: false,
  };
}
