import { CropConfig, AnimalConfig, Mission, Achievement, DogBreedConfig, ProcessingRecipe, FeedMillRecipe, ProcessingMachineConfig, ProgressionTierConfig, SoilTier, FishConfig, PondDecorConfig, PetItemConfig, PetDecorItemConfig, PetRoomDecorState, Rarity, FactoryLevelConfig, RecipeCraftGroup, RecipeStepConfig } from '../types/game';
import { LEGACY_DOG_BREEDS } from './petsConfig';

export const RARITY_BADGES: Record<Rarity, { label: string; className: string }> = {
  common: { label: 'Thường', className: 'bg-slate-200 text-slate-700 border-slate-400' },
  rare: { label: 'Hiếm', className: 'bg-emerald-100 text-emerald-800 border-emerald-500' },
  special: { label: 'Đặc biệt', className: 'bg-amber-200 text-amber-950 border-amber-600' },
};

export const PROGRESSION_TIERS: ProgressionTierConfig[] = [
  {
    id: 1,
    title: 'Giai đoạn 1: Tân Thủ',
    shortTitle: 'Tân Thủ',
    rangeLabel: 'Lv.1 - Lv.4',
    minLevel: 1,
    maxLevel: 4,
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-400',
    headerBg: 'bg-emerald-50/90 border-emerald-300 text-emerald-950',
    icon: '🌱',
  },
  {
    id: 2,
    title: 'Giai đoạn 2: Nông Dân Lành Nghề',
    shortTitle: 'Lành Nghề',
    rangeLabel: 'Lv.5 - Lv.9',
    minLevel: 5,
    maxLevel: 9,
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-400',
    headerBg: 'bg-sky-50/90 border-sky-300 text-sky-950',
    icon: '🌿',
  },
  {
    id: 3,
    title: 'Giai đoạn 3: Chủ Trang Trại',
    shortTitle: 'Chủ Trang Trại',
    rangeLabel: 'Lv.10 - Lv.15',
    minLevel: 10,
    maxLevel: 15,
    badgeColor: 'bg-amber-100 text-amber-950 border-amber-400',
    headerBg: 'bg-amber-50/90 border-amber-300 text-amber-950',
    icon: '🏡',
  },
  {
    id: 4,
    title: 'Giai đoạn 4: Đại Điền Chủ',
    shortTitle: 'Đại Điền Chủ',
    rangeLabel: 'Lv.16 - Lv.22',
    minLevel: 16,
    maxLevel: 22,
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-400',
    headerBg: 'bg-purple-50/90 border-purple-300 text-purple-950',
    icon: '👑',
  },
  {
    id: 5,
    title: 'Giai đoạn 5: Huyền Thoại Nông Trại',
    shortTitle: 'Huyền Thoại',
    rangeLabel: 'Lv.23+',
    minLevel: 23,
    maxLevel: 999,
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-400',
    headerBg: 'bg-gradient-to-r from-amber-100 to-rose-100 border-amber-400 text-rose-950',
    icon: '✨',
  },
];

export function getProgressionTierForLevel(level: number): ProgressionTierConfig {
  const lv = Math.max(1, level);
  return PROGRESSION_TIERS.find(t => lv >= t.minLevel && lv <= t.maxLevel) ?? PROGRESSION_TIERS[PROGRESSION_TIERS.length - 1];
}

export function groupItemsByTier<T>(
  items: T[],
  getLevel: (item: T) => number
): Array<{ tier: ProgressionTierConfig; items: T[] }> {
  return PROGRESSION_TIERS.map(tier => ({
    tier,
    items: items.filter(it => {
      const lv = getLevel(it);
      return lv >= tier.minLevel && lv <= tier.maxLevel;
    }),
  })).filter(group => group.items.length > 0);
}

export const PROCESSING_MACHINES_CONFIG: ProcessingMachineConfig[] = [
  {
    id: 'bakery',
    name: 'Lò Bánh & Bếp Nấu',
    shortName: 'Lò Bánh & Bếp',
    icon: '🥐',
    description: 'Bánh nướng, pizza, sushi cá hồi, lẩu hải sản & súp sâm.',
  },
  {
    id: 'juice',
    name: 'Xưởng Nước Ép & Trà/Cà Phê',
    shortName: 'Nước Ép & Trà',
    icon: '🧃',
    description: 'Sinh tố, nước ép trái cây, trà sữa, cà phê & mứt thơm ngon.',
  },
  {
    id: 'seafood',
    name: 'Xưởng Chế Biến Hải Sản & Đồ Khô',
    shortName: 'Hải Sản & Khô',
    icon: '🦑',
    description: 'Chả cá, cá khô, tôm rim, mực/sò nướng, cá ngừ & bột sâm.',
  },
  {
    id: 'craft',
    name: 'Xưởng Thủ Công & Quà Tặng',
    shortName: 'Thủ Công',
    icon: '🧶',
    description: 'Khăn len, gối lông vũ, bó hoa, tinh dầu & vòng cổ ngọc trai.',
  },
];

export const CROPS_CONFIG: CropConfig[] = [
  // === GIAI ĐOẠN 1: TÂN THỦ (Lv.1 - Lv.4) — ĐẤT CẤP 1 (Đất Thường) ===
  {
    id: 'carrot',
    name: 'Cà rốt',
    icon: '🥕',
    rarity: 'common',
    seedPrice: 10,
    sellPrice: 25,
    growthTime: 30,
    xpReward: 15,
    requiredLevel: 1,
    requiredSoilLevel: 1,
    description: 'Củ cà rốt giòn ngọt, dễ trồng cho nông dân mới bắt đầu.'
  },
  {
    id: 'potato',
    name: 'Khoai tây',
    icon: '🥔',
    rarity: 'common',
    seedPrice: 20,
    sellPrice: 50,
    growthTime: 60,
    xpReward: 30,
    requiredLevel: 3,
    requiredSoilLevel: 1,
    description: 'Loại củ giàu dinh dưỡng và phổ biến ở mọi miền nông trại.'
  },
  {
    id: 'cabbage',
    name: 'Cải xanh',
    icon: '🥬',
    rarity: 'common',
    seedPrice: 18,
    sellPrice: 44,
    growthTime: 50,
    xpReward: 26,
    requiredLevel: 5,
    requiredSoilLevel: 1,
    description: 'Rau cải xanh mướt mát lành, lớn nhanh cực hợp người mới.'
  },
  {
    id: 'corn',
    name: 'Bắp ngô',
    icon: '🌽',
    rarity: 'common',
    seedPrice: 35,
    sellPrice: 90,
    growthTime: 120,
    xpReward: 55,
    requiredLevel: 7,
    requiredSoilLevel: 1,
    description: 'Những bắp ngô vàng óng dùng làm bánh mì bắp thơm lừng.'
  },
  {
    id: 'rice',
    name: 'Lúa nước',
    icon: '🌾',
    rarity: 'common',
    seedPrice: 38,
    sellPrice: 98,
    growthTime: 140,
    xpReward: 62,
    requiredLevel: 9,
    requiredSoilLevel: 1,
    description: 'Hạt ngọc trời dẻo thơm, nguyên liệu nấu sushi cá hồi hảo hạng.'
  },
  {
    id: 'cucumber',
    name: 'Dưa leo',
    icon: '🥒',
    rarity: 'common',
    seedPrice: 40,
    sellPrice: 110,
    growthTime: 150,
    xpReward: 65,
    requiredLevel: 11,
    requiredSoilLevel: 1,
    description: 'Dưa leo xanh mát giòn tan, hái ăn ngay giữa trưa nắng.'
  },

  // === GIAI ĐOẠN 2: NÔNG DÂN LÀNH NGHỀ (Lv.5 - Lv.9) — ĐẤT CẤP 2 (Đất Đỏ) ===
  {
    id: 'tomato',
    name: 'Cà chua',
    icon: '🍅',
    rarity: 'common',
    seedPrice: 50,
    sellPrice: 140,
    growthTime: 180,
    xpReward: 80,
    requiredLevel: 13,
    requiredSoilLevel: 2,
    description: 'Cà chua mọng đỏ, dùng làm pizza nông trại và mứt thơm ngon.'
  },
  {
    id: 'strawberry',
    name: 'Dâu tây',
    icon: '🍓',
    rarity: 'rare',
    seedPrice: 80,
    sellPrice: 230,
    growthTime: 300,
    xpReward: 130,
    requiredLevel: 15,
    requiredSoilLevel: 2,
    description: 'Quả dâu tây ngọt lịm, nguyên liệu pha sinh tố dâu nổi tiếng.'
  },
  {
    id: 'watermelon',
    name: 'Dưa hấu',
    icon: '🍉',
    rarity: 'rare',
    seedPrice: 120,
    sellPrice: 360,
    growthTime: 480,
    xpReward: 200,
    requiredLevel: 17,
    requiredSoilLevel: 2,
    description: 'Dưa hấu mát lạnh giải khát mùa hè, biểu tượng của sự sung túc.'
  },
  {
    id: 'sunflower',
    name: 'Hoa hướng dương',
    icon: '🌻',
    rarity: 'rare',
    seedPrice: 135,
    sellPrice: 390,
    growthTime: 520,
    xpReward: 215,
    requiredLevel: 19,
    requiredSoilLevel: 2,
    description: 'Hoa hướng dương rực rỡ dùng bó hoa quà tặng tuyệt đẹp.'
  },
  {
    id: 'onion',
    name: 'Hành tây',
    icon: '🧅',
    rarity: 'common',
    seedPrice: 125,
    sellPrice: 375,
    growthTime: 480,
    xpReward: 165,
    requiredLevel: 21,
    requiredSoilLevel: 2,
    description: 'Củ hành tây thơm nồng, bí quyết món sò điệp nướng mỡ hành.'
  },
  {
    id: 'bell_pepper',
    name: 'Ớt chuông',
    icon: '🫑',
    rarity: 'rare',
    seedPrice: 140,
    sellPrice: 420,
    growthTime: 540,
    xpReward: 195,
    requiredLevel: 23,
    requiredSoilLevel: 2,
    description: 'Ớt chuông giòn ngọt sắc màu, hợp chế biến tôm rim mặn.'
  },
  {
    id: 'broccoli',
    name: 'Bông cải xanh',
    icon: '🥦',
    rarity: 'rare',
    seedPrice: 145,
    sellPrice: 410,
    growthTime: 540,
    xpReward: 225,
    requiredLevel: 25,
    requiredSoilLevel: 2,
    description: 'Bông cải xanh giàu vitamin được các nhà hàng săn đón.'
  },

  // === GIAI ĐOẠN 3: CHỦ TRANG TRẠI (Lv.10 - Lv.15) — ĐẤT CẤP 3 (Đất Đen) ===
  {
    id: 'grape',
    name: 'Nho tím',
    icon: '🍇',
    rarity: 'rare',
    seedPrice: 165,
    sellPrice: 485,
    growthTime: 600,
    xpReward: 260,
    requiredLevel: 27,
    requiredSoilLevel: 3,
    description: 'Chùm nho tím mọng nước ngọt thanh dùng nấu mứt nho hảo hạng.'
  },
  {
    id: 'pineapple',
    name: 'Dứa (Thơm)',
    icon: '🍍',
    rarity: 'rare',
    seedPrice: 185,
    sellPrice: 550,
    growthTime: 660,
    xpReward: 295,
    requiredLevel: 29,
    requiredSoilLevel: 3,
    description: 'Trái dứa vàng ươm thơm lừng ép nước giải nhiệt cực đã.'
  },
  {
    id: 'pumpkin',
    name: 'Bí ngô khổng lồ',
    icon: '🎃',
    rarity: 'rare',
    seedPrice: 210,
    sellPrice: 620,
    growthTime: 720,
    xpReward: 340,
    requiredLevel: 31,
    requiredSoilLevel: 3,
    description: 'Bí ngô khổng lồ vàng rực, dùng nướng bánh bí ngô thơm bùi.'
  },
  {
    id: 'wheat',
    name: 'Lúa mì vàng',
    icon: '🌾',
    rarity: 'rare',
    seedPrice: 215,
    sellPrice: 640,
    growthTime: 720,
    xpReward: 320,
    requiredLevel: 33,
    requiredSoilLevel: 3,
    description: 'Bông lúa mì vàng óng làm bột nướng bánh quy & pizza nông trại.'
  },
  {
    id: 'purple_sweet_potato',
    name: 'Khoai lang tím',
    icon: '🍠',
    rarity: 'rare',
    seedPrice: 230,
    sellPrice: 685,
    growthTime: 780,
    xpReward: 380,
    requiredLevel: 35,
    requiredSoilLevel: 3,
    description: 'Khoai lang tím bùi ngọt dẻo thơm đặc sản cao nguyên.'
  },
  {
    id: 'tulip',
    name: 'Hoa tulip',
    icon: '🌷',
    rarity: 'rare',
    seedPrice: 260,
    sellPrice: 770,
    growthTime: 840,
    xpReward: 420,
    requiredLevel: 37,
    requiredSoilLevel: 3,
    description: 'Đóa tulip kiêu sa rực rỡ sắc xuân mang lại lợi nhuận ổn định.'
  },
  {
    id: 'dragon_fruit',
    name: 'Thanh long',
    icon: '🐉',
    rarity: 'special',
    seedPrice: 300,
    sellPrice: 890,
    growthTime: 960,
    xpReward: 490,
    requiredLevel: 39,
    requiredSoilLevel: 3,
    description: 'Thanh long ruột đỏ mọng nước đặc sản vùng nắng gió.'
  },

  // === GIAI ĐOẠN 4: ĐẠI ĐIỀN CHỦ (Lv.16 - Lv.22) — ĐẤT CẤP 4 (Đất Ngọc Lam) ===
  {
    id: 'melon',
    name: 'Dưa lưới vàng',
    icon: '🍈',
    rarity: 'special',
    seedPrice: 380,
    sellPrice: 1200,
    growthTime: 1800,
    xpReward: 640,
    requiredLevel: 41,
    requiredSoilLevel: 4,
    description: 'Dưa lưới ruột cam thơm lừng, đặc sản trung bình cực được giá (30 phút).'
  },
  {
    id: 'mangosteen',
    name: 'Măng cụt',
    icon: '🟣',
    rarity: 'special',
    seedPrice: 420,
    sellPrice: 1360,
    growthTime: 2100,
    xpReward: 720,
    requiredLevel: 43,
    requiredSoilLevel: 4,
    description: 'Nữ hoàng trái cây miền nhiệt đới, vị chua ngọt thanh tao (35 phút).'
  },
  {
    id: 'lavender',
    name: 'Hoa oải hương',
    icon: '🪻',
    rarity: 'special',
    seedPrice: 450,
    sellPrice: 1480,
    growthTime: 2400,
    xpReward: 790,
    requiredLevel: 45,
    requiredSoilLevel: 4,
    description: 'Sắc tím thư giãn dùng pha trà oải hương & chưng cất tinh dầu (40 phút).'
  },
  {
    id: 'green_tea',
    name: 'Trà xanh',
    icon: '🍵',
    rarity: 'rare',
    seedPrice: 480,
    sellPrice: 1600,
    growthTime: 2700,
    xpReward: 850,
    requiredLevel: 47,
    requiredSoilLevel: 4,
    description: 'Búp trà xanh tươi non, pha trà xanh sữa thơm dịu cực chạy (45 phút).'
  },
  {
    id: 'coffee',
    name: 'Cà phê',
    icon: '☕',
    rarity: 'rare',
    seedPrice: 560,
    sellPrice: 1920,
    growthTime: 3600,
    xpReward: 1020,
    requiredLevel: 49,
    requiredSoilLevel: 4,
    description: 'Hạt cà phê rang đậm đà, làm nên ly cà phê sữa đá trứ danh (1 giờ).'
  },
  {
    id: 'soybean',
    name: 'Đậu nành',
    icon: '🫛',
    rarity: 'rare',
    seedPrice: 620,
    sellPrice: 2160,
    growthTime: 4200,
    xpReward: 1120,
    requiredLevel: 51,
    requiredSoilLevel: 4,
    description: 'Hạt đậu nành giàu đạm bổ dưỡng, phối cùng bột nhân sâm thượng hạng (70 phút).'
  },
  {
    id: 'blue_rose',
    name: 'Hoa hồng xanh',
    icon: '💠',
    rarity: 'special',
    seedPrice: 750,
    sellPrice: 2680,
    growthTime: 5400,
    xpReward: 1320,
    requiredLevel: 53,
    requiredSoilLevel: 4,
    description: 'Đóa hồng xanh huyền bí tượng trưng cho điều kỳ diệu (90 phút).'
  },

  // === GIAI ĐOẠN 5: HUYỀN THOẠI NÔNG TRẠI (Lv.23+) — ĐẤT CẤP 5 (Đất Thiên Hà) ===
  {
    id: 'ginseng',
    name: 'Sâm Ngọc Linh',
    icon: '🫚',
    rarity: 'special',
    seedPrice: 1400,
    sellPrice: 5800,
    growthTime: 14400,
    xpReward: 2400,
    requiredLevel: 55,
    requiredSoilLevel: 5,
    description: 'Quốc bảo sâm quý hiếm (4 giờ), lãi tổng cực lớn khi trồng qua đêm!'
  },
  {
    id: 'magic_bean',
    name: 'Đậu thần kỳ',
    icon: '🫘',
    rarity: 'special',
    seedPrice: 1700,
    sellPrice: 7000,
    growthTime: 16200,
    xpReward: 2950,
    requiredLevel: 57,
    requiredSoilLevel: 5,
    description: 'Hạt đậu phép màu (4,5 giờ), thu hoạch cực khủng khi quay lại!'
  },
  {
    id: 'snow_lotus',
    name: 'Hoa sen tuyết',
    icon: '🪷',
    rarity: 'special',
    seedPrice: 2050,
    sellPrice: 8400,
    growthTime: 18000,
    xpReward: 3450,
    requiredLevel: 59,
    requiredSoilLevel: 5,
    description: 'Đóa sen tuyết tinh khiết (5 giờ), nguyên liệu vòng cổ quý giá.'
  },
  {
    id: 'golden_fruit',
    name: 'Trái cây hoàng kim',
    icon: '🌟',
    rarity: 'special',
    seedPrice: 2500,
    sellPrice: 10800,
    growthTime: 21600,
    xpReward: 4200,
    requiredLevel: 61,
    requiredSoilLevel: 5,
    description: 'Trái cây huyền thoại (6 giờ), tổng lãi & XP tối thượng!'
  }
];

export const ANIMALS_CONFIG: AnimalConfig[] = [
  // ================= 1. CHUỒNG GIA CẦM (6 CƠ BẢN) =================
  {
    id: 'chicken',
    name: 'Gà mái vàng',
    icon: '🐔',
    rarity: 'common',
    buyPrice: 200,
    produceName: 'Trứng gà',
    produceIcon: '🥚',
    produceSellPrice: 95,
    productionTime: 60,
    xpReward: 25,
    requiredLevel: 1,
    adultFeedsRequired: 2,
    meatName: 'Thịt Gà',
    meatIcon: '🍗',
    meatQty: 2,
    meatSellPrice: 85,
    marketXpReward: 35,
    description: 'Trong lúc nuôi đẻ Trứng gà; trưởng thành xuất chuồng nhận Vàng + Thịt Gà.'
  },
  {
    id: 'bantam',
    name: 'Gà tre',
    icon: '🐓',
    rarity: 'common',
    buyPrice: 280,
    produceName: 'Trứng gà tre',
    produceIcon: '🥚',
    produceSellPrice: 115,
    productionTime: 70,
    xpReward: 34,
    requiredLevel: 3,
    adultFeedsRequired: 2,
    meatName: 'Thịt Gà',
    meatIcon: '🍗',
    meatQty: 2,
    meatSellPrice: 85,
    marketXpReward: 42,
    description: 'Đẻ Trứng gà tre thơm ngon; trưởng thành xuất chuồng nhận Vàng + Thịt Gà.'
  },
  {
    id: 'black_chicken',
    name: 'Gà ác đen',
    icon: '🐦‍⬛',
    rarity: 'rare',
    buyPrice: 460,
    produceName: 'Trứng gà ác',
    produceIcon: '🥚',
    produceSellPrice: 165,
    productionTime: 105,
    xpReward: 58,
    requiredLevel: 7,
    adultFeedsRequired: 3,
    meatName: 'Thịt Gà',
    meatIcon: '🍗',
    meatQty: 3,
    meatSellPrice: 85,
    marketXpReward: 68,
    description: 'Đẻ Trứng gà ác bổ dưỡng; trưởng thành xuất chuồng nhận Vàng + Thịt Gà.'
  },
  {
    id: 'duck',
    name: 'Vịt bầu',
    icon: '🦆',
    rarity: 'common',
    buyPrice: 350,
    produceName: 'Trứng vịt',
    produceIcon: '🥚',
    produceSellPrice: 135,
    productionTime: 120,
    xpReward: 45,
    requiredLevel: 5,
    adultFeedsRequired: 2,
    meatName: 'Thịt Vịt',
    meatIcon: '🍖',
    meatQty: 2,
    meatSellPrice: 120,
    marketXpReward: 52,
    description: 'Đẻ Trứng vịt béo ngậy; trưởng thành xuất chuồng nhận Vàng + Thịt Vịt.'
  },
  {
    id: 'goose',
    name: 'Ngỗng trắng',
    icon: '🦢',
    rarity: 'rare',
    buyPrice: 620,
    produceName: 'Lông ngỗng trắng',
    produceIcon: '🪶',
    produceSellPrice: 215,
    productionTime: 150,
    xpReward: 82,
    requiredLevel: 9,
    adultFeedsRequired: 3,
    meatName: 'Thịt Vịt',
    meatIcon: '🍖',
    meatQty: 3,
    meatSellPrice: 120,
    marketXpReward: 85,
    description: 'Cho Lông ngỗng trắng mềm; trưởng thành xuất chuồng nhận Vàng + Thịt Vịt.'
  },
  {
    id: 'mallard_duck',
    name: 'Vịt trời xanh',
    icon: '🦆',
    rarity: 'rare',
    buyPrice: 720,
    produceName: 'Lông vịt trời',
    produceIcon: '🪶',
    produceSellPrice: 245,
    productionTime: 140,
    xpReward: 95,
    requiredLevel: 11,
    adultFeedsRequired: 3,
    meatName: 'Thịt Vịt',
    meatIcon: '🍖',
    meatQty: 3,
    meatSellPrice: 120,
    marketXpReward: 95,
    description: 'Vịt trời nhanh nhẹn cho Lông vịt trời óng xanh; dùng lai Gà Lôi Ngũ Sắc.'
  },

  // ================= 2. CHUỒNG THỎ (6 CƠ BẢN) =================
  {
    id: 'rabbit',
    name: 'Thỏ trắng',
    icon: '🐰',
    rarity: 'rare',
    buyPrice: 600,
    produceName: 'Lông thỏ may mắn',
    produceIcon: '🍀',
    produceSellPrice: 190,
    productionTime: 180,
    xpReward: 80,
    requiredLevel: 15,
    adultFeedsRequired: 2,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 2,
    meatSellPrice: 160,
    marketXpReward: 80,
    description: 'Cho Lông thỏ may mắn; trưởng thành xuất chuồng nhận Vàng + Thịt Thỏ.'
  },
  {
    id: 'lop_rabbit',
    name: 'Thỏ tai cụp xám',
    icon: '🐇',
    rarity: 'rare',
    buyPrice: 820,
    produceName: 'Len thỏ xám',
    produceIcon: '🧶',
    produceSellPrice: 265,
    productionTime: 200,
    xpReward: 108,
    requiredLevel: 19,
    adultFeedsRequired: 3,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 3,
    meatSellPrice: 160,
    marketXpReward: 105,
    description: 'Cho Len thỏ xám mượt; trưởng thành xuất chuồng nhận Vàng + Thịt Thỏ.'
  },
  {
    id: 'brown_rabbit',
    name: 'Thỏ nâu đồng cỏ',
    icon: '🐇',
    rarity: 'common',
    buyPrice: 540,
    produceName: 'Lông thỏ nâu',
    produceIcon: '🧶',
    produceSellPrice: 175,
    productionTime: 170,
    xpReward: 72,
    requiredLevel: 13,
    adultFeedsRequired: 2,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 2,
    meatSellPrice: 160,
    marketXpReward: 76,
    description: 'Thỏ đồng cỏ hoạt bát dễ nuôi; dùng lai Thỏ Cà Phê Kem.'
  },
  {
    id: 'dutch_rabbit',
    name: 'Thỏ đốm bò sữa',
    icon: '🐰',
    rarity: 'common',
    buyPrice: 680,
    produceName: 'Len thỏ đốm',
    produceIcon: '🧶',
    produceSellPrice: 220,
    productionTime: 185,
    xpReward: 88,
    requiredLevel: 17,
    adultFeedsRequired: 2,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 2,
    meatSellPrice: 160,
    marketXpReward: 90,
    description: 'Thỏ Dutch hai màu đen trắng đáng yêu; dùng lai Thỏ Sữa Dâu.'
  },
  {
    id: 'angora_rabbit',
    name: 'Thỏ Angora bông xù',
    icon: '☁️',
    rarity: 'rare',
    buyPrice: 980,
    produceName: 'Len Angora siêu mềm',
    produceIcon: '🧶',
    produceSellPrice: 315,
    productionTime: 220,
    xpReward: 132,
    requiredLevel: 21,
    adultFeedsRequired: 3,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 3,
    meatSellPrice: 160,
    marketXpReward: 125,
    description: 'Bộ lông xù như mây cho Len Angora quý; điều kiện lai Thỏ Ngọc Ánh Trăng.'
  },
  {
    id: 'snow_rabbit',
    name: 'Thỏ tuyết tai dài',
    icon: '❄️',
    rarity: 'special',
    buyPrice: 1250,
    produceName: 'Bông tuyết may mắn',
    produceIcon: '❄️',
    produceSellPrice: 395,
    productionTime: 240,
    xpReward: 165,
    requiredLevel: 23,
    adultFeedsRequired: 3,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 4,
    meatSellPrice: 160,
    marketXpReward: 155,
    description: 'Giống thỏ tuyết quý hiếm mang lại may mắn và điều kiện lai huyền thoại.'
  },

  // ================= 3. CHUỒNG HEO (6 CƠ BẢN) =================
  {
    id: 'pig',
    name: 'Heo hồng',
    icon: '🐷',
    rarity: 'rare',
    buyPrice: 1000,
    produceName: 'Thịt Ba Chỉ',
    produceIcon: '🥓',
    produceSellPrice: 340,
    productionTime: 300,
    xpReward: 140,
    requiredLevel: 27,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 3,
    meatSellPrice: 260,
    marketXpReward: 150,
    description: 'Nuôi lấy Thịt Ba Chỉ tươi ngon; xuất chuồng nhận Vàng lớn + Thịt Heo!'
  },
  {
    id: 'mini_boar',
    name: 'Heo rừng mini',
    icon: '🐗',
    rarity: 'special',
    buyPrice: 1350,
    produceName: 'Thịt Heo Rừng',
    produceIcon: '🥓',
    produceSellPrice: 430,
    productionTime: 280,
    xpReward: 230,
    requiredLevel: 31,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 4,
    meatSellPrice: 260,
    marketXpReward: 210,
    description: 'Nuôi lấy Thịt Heo Rừng hảo hạng; xuất chuồng nhận Vàng + Thịt Heo giá trị cao!'
  },
  {
    id: 'spotted_pig',
    name: 'Heo đốm khoang đen',
    icon: '🐷',
    rarity: 'common',
    buyPrice: 920,
    produceName: 'Thịt vai heo',
    produceIcon: '🥓',
    produceSellPrice: 310,
    productionTime: 290,
    xpReward: 128,
    requiredLevel: 25,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 3,
    meatSellPrice: 260,
    marketXpReward: 140,
    description: 'Giống heo đốm thân thiện; dùng lai Heo Gấm Đen Vàng.'
  },
  {
    id: 'black_pig',
    name: 'Heo mọi bụng xệ',
    icon: '🐖',
    rarity: 'common',
    buyPrice: 1120,
    produceName: 'Sườn non heo mọi',
    produceIcon: '🥓',
    produceSellPrice: 375,
    productionTime: 300,
    xpReward: 155,
    requiredLevel: 29,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 3,
    meatSellPrice: 260,
    marketXpReward: 165,
    description: 'Heo mọi đen mũm mĩm cho sườn non thơm mềm.'
  },
  {
    id: 'golden_pig',
    name: 'Heo vàng phú quý',
    icon: '🪙',
    rarity: 'rare',
    buyPrice: 1680,
    produceName: 'Nấm Truffle vàng',
    produceIcon: '🍄',
    produceSellPrice: 540,
    productionTime: 320,
    xpReward: 245,
    requiredLevel: 33,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 4,
    meatSellPrice: 260,
    marketXpReward: 235,
    description: 'Heo vàng chiêu tài chuyên tìm Nấm Truffle vàng quý giá!'
  },
  {
    id: 'jade_pig',
    name: 'Heo bạch ngọc',
    icon: '💎',
    rarity: 'special',
    buyPrice: 2150,
    produceName: 'Ngọc Truffle trắng',
    produceIcon: '🍄',
    produceSellPrice: 680,
    productionTime: 330,
    xpReward: 310,
    requiredLevel: 35,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 4,
    meatSellPrice: 260,
    marketXpReward: 290,
    description: 'Giống heo quý màu trắng ngọc; điều kiện lai Heo Pha Lê Cầu Vồng.'
  },

  // ================= 4. ĐỒNG CỎ GIA SÚC (6 CƠ BẢN) =================
  {
    id: 'sheep',
    name: 'Cừu trắng',
    icon: '🐑',
    rarity: 'rare',
    buyPrice: 1800,
    produceName: 'Lông cừu',
    produceIcon: '🧶',
    produceSellPrice: 620,
    productionTime: 480,
    xpReward: 250,
    requiredLevel: 37,
    adultFeedsRequired: 3,
    meatName: 'Thịt Cừu',
    meatIcon: '🍖',
    meatQty: 3,
    meatSellPrice: 380,
    marketXpReward: 240,
    description: 'Cừu trắng cho Lông cừu ấm áp; xuất chuồng nhận Vàng + Thịt Cừu.'
  },
  {
    id: 'cow',
    name: 'Bò sữa Hà Lan',
    icon: '🐄',
    rarity: 'special',
    buyPrice: 3000,
    produceName: 'Sữa tươi',
    produceIcon: '🥛',
    produceSellPrice: 1100,
    productionTime: 600,
    xpReward: 400,
    requiredLevel: 43,
    adultFeedsRequired: 3,
    meatName: 'Thịt Bò',
    meatIcon: '🥩',
    meatQty: 3,
    meatSellPrice: 620,
    marketXpReward: 380,
    description: 'Bò sữa cho Sữa tươi thơm ngon; xuất chuồng nhận Vàng + Thịt Bò tươi!'
  },
  {
    id: 'golden_cow',
    name: 'Bò vàng',
    icon: '🐂',
    rarity: 'special',
    buyPrice: 4200,
    produceName: 'Sữa vàng béo ngậy',
    produceIcon: '🥛',
    produceSellPrice: 1580,
    productionTime: 560,
    xpReward: 540,
    requiredLevel: 45,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Bò',
    meatIcon: '🥩',
    meatQty: 4,
    meatSellPrice: 620,
    marketXpReward: 480,
    description: 'Giống bò vàng quý cho Sữa vàng; xuất chuồng nhận Vàng + Thịt Bò thượng hạng!'
  },
  {
    id: 'valais_sheep',
    name: 'Cừu đen mặt trắng',
    icon: '🐑',
    rarity: 'rare',
    buyPrice: 2200,
    produceName: 'Len đen cao cấp',
    produceIcon: '🧶',
    produceSellPrice: 740,
    productionTime: 490,
    xpReward: 295,
    requiredLevel: 41,
    adultFeedsRequired: 3,
    meatName: 'Thịt Cừu',
    meatIcon: '🍖',
    meatQty: 3,
    meatSellPrice: 380,
    marketXpReward: 280,
    description: 'Giống cừu Valais mặt đen cực dễ thương; dùng lai Cừu Mây Bông.'
  },
  {
    id: 'mountain_goat',
    name: 'Dê núi trắng',
    icon: '🐐',
    rarity: 'common',
    buyPrice: 1950,
    produceName: 'Sữa dê tươi',
    produceIcon: '🥛',
    produceSellPrice: 660,
    productionTime: 460,
    xpReward: 265,
    requiredLevel: 39,
    adultFeedsRequired: 3,
    meatName: 'Thịt Cừu',
    meatIcon: '🍖',
    meatQty: 3,
    meatSellPrice: 380,
    marketXpReward: 255,
    description: 'Dê núi khỏe mạnh cho Sữa dê tươi thơm béo; dùng lai Dê Sữa Tuyết.'
  },
  {
    id: 'highland_cow',
    name: 'Bò Highland lông xù',
    icon: '🐂',
    rarity: 'special',
    buyPrice: 4800,
    produceName: 'Sữa kem Highland',
    produceIcon: '🥛',
    produceSellPrice: 1820,
    productionTime: 580,
    xpReward: 620,
    requiredLevel: 47,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Bò',
    meatIcon: '🥩',
    meatQty: 4,
    meatSellPrice: 620,
    marketXpReward: 540,
    description: 'Bò cao nguyên lông xù ấm áp; điều kiện lai Bò Kem Caramel & Bò Thần Tinh Tú.'
  },

  // ================= 5. 10 LOÀI HIẾM (CHỈ TỰ LAI) =================
  {
    id: 'rainbow_pheasant',
    name: 'Gà Lôi Ngũ Sắc',
    icon: '🦚',
    rarity: 'rare',
    buyPrice: 0,
    produceName: 'Lông ngũ sắc',
    produceIcon: '🪶',
    produceSellPrice: 420,
    productionTime: 130,
    xpReward: 165,
    requiredLevel: 1,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Gà',
    meatIcon: '🍗',
    meatQty: 4,
    meatSellPrice: 85,
    marketXpReward: 170,
    description: 'Loài hiếm tự lai: Gà tre × Vịt trời xanh (~18%). Không bán trong shop!'
  },
  {
    id: 'swan_goose',
    name: 'Ngỗng Thiên Nga',
    icon: '🦢',
    rarity: 'rare',
    buyPrice: 0,
    produceName: 'Lông thiên nga mịn',
    produceIcon: '🪶',
    produceSellPrice: 480,
    productionTime: 145,
    xpReward: 190,
    requiredLevel: 1,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Vịt',
    meatIcon: '🍖',
    meatQty: 4,
    meatSellPrice: 120,
    marketXpReward: 195,
    description: 'Loài hiếm tự lai: Ngỗng trắng × Vịt bầu (~15%). Không bán trong shop!'
  },
  {
    id: 'phoenix_chicken',
    name: 'Gà Phụng Hoàng Lửa',
    icon: '🔥',
    rarity: 'special',
    buyPrice: 0,
    produceName: 'Trứng lửa vàng',
    produceIcon: '🥚',
    produceSellPrice: 560,
    productionTime: 135,
    xpReward: 220,
    requiredLevel: 1,
    maxHarvests: 12,
    adultFeedsRequired: 3,
    meatName: 'Thịt Gà',
    meatIcon: '🍗',
    meatQty: 5,
    meatSellPrice: 85,
    marketXpReward: 230,
    description: 'Loài hiếm tự lai: Gà ác đen × Gà mái vàng (~12%). Không bán trong shop!'
  },
  {
    id: 'strawberry_rabbit',
    name: 'Thỏ Sữa Dâu',
    icon: '🍓',
    rarity: 'rare',
    buyPrice: 0,
    produceName: 'Len hồng pastel',
    produceIcon: '🧶',
    produceSellPrice: 520,
    productionTime: 190,
    xpReward: 210,
    requiredLevel: 1,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 4,
    meatSellPrice: 160,
    marketXpReward: 210,
    description: 'Loài hiếm tự lai: Thỏ trắng × Thỏ đốm Dutch (~18%). Không bán trong shop!'
  },
  {
    id: 'latte_rabbit',
    name: 'Thỏ Cà Phê Kem',
    icon: '☕',
    rarity: 'rare',
    buyPrice: 0,
    produceName: 'Len nâu latte',
    produceIcon: '🧶',
    produceSellPrice: 590,
    productionTime: 205,
    xpReward: 235,
    requiredLevel: 1,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 4,
    meatSellPrice: 160,
    marketXpReward: 235,
    description: 'Loài hiếm tự lai: Thỏ nâu đồng cỏ × Thỏ tai cụp xám (~15%).'
  },
  {
    id: 'watermelon_pig',
    name: 'Heo Sọc Dưa Hấu',
    icon: '🍉',
    rarity: 'rare',
    buyPrice: 0,
    produceName: 'Thịt hảo hạng',
    produceIcon: '🥓',
    produceSellPrice: 780,
    productionTime: 280,
    xpReward: 320,
    requiredLevel: 1,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 5,
    meatSellPrice: 260,
    marketXpReward: 310,
    description: 'Loài hiếm tự lai: Heo hồng × Heo rừng mini (~18%).'
  },
  {
    id: 'gold_black_pig',
    name: 'Heo Gấm Đen Vàng',
    icon: '✨',
    rarity: 'special',
    buyPrice: 0,
    produceName: 'Nấm Truffle đen',
    produceIcon: '🍄',
    produceSellPrice: 980,
    productionTime: 300,
    xpReward: 390,
    requiredLevel: 1,
    maxHarvests: 12,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 5,
    meatSellPrice: 260,
    marketXpReward: 375,
    description: 'Loài hiếm tự lai: Heo đốm khoang đen × Heo vàng phú quý (~12%).'
  },
  {
    id: 'cloud_sheep',
    name: 'Cừu Mây Bông',
    icon: '☁️',
    rarity: 'rare',
    buyPrice: 0,
    produceName: 'Len mây siêu xốp',
    produceIcon: '🧶',
    produceSellPrice: 1180,
    productionTime: 460,
    xpReward: 460,
    requiredLevel: 1,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Cừu',
    meatIcon: '🍖',
    meatQty: 4,
    meatSellPrice: 380,
    marketXpReward: 440,
    description: 'Loài hiếm tự lai: Cừu trắng × Cừu đen mặt trắng (~16%).'
  },
  {
    id: 'snow_goat',
    name: 'Dê Sữa Tuyết',
    icon: '❄️',
    rarity: 'rare',
    buyPrice: 0,
    produceName: 'Phô mai tuyết',
    produceIcon: '🧀',
    produceSellPrice: 1420,
    productionTime: 490,
    xpReward: 520,
    requiredLevel: 1,
    maxHarvests: 10,
    adultFeedsRequired: 3,
    meatName: 'Thịt Cừu',
    meatIcon: '🍖',
    meatQty: 4,
    meatSellPrice: 380,
    marketXpReward: 510,
    description: 'Loài hiếm tự lai: Dê núi trắng × Bò sữa Hà Lan (~14%).'
  },
  {
    id: 'caramel_cow',
    name: 'Bò Kem Caramel',
    icon: '🍮',
    rarity: 'special',
    buyPrice: 0,
    produceName: 'Sữa kem caramel',
    produceIcon: '🥛',
    produceSellPrice: 2250,
    productionTime: 540,
    xpReward: 740,
    requiredLevel: 1,
    maxHarvests: 12,
    adultFeedsRequired: 3,
    meatName: 'Thịt Bò',
    meatIcon: '🥩',
    meatQty: 5,
    meatSellPrice: 620,
    marketXpReward: 690,
    description: 'Loài hiếm tự lai: Bò vàng × Bò Highland lông xù (~12%).'
  },

  // ================= 6. 4 LOÀI HUYỀN THOẠI (CHỈ LAI CÙNG BẠN BÈ) =================
  {
    id: 'white_peacock',
    name: 'Công Bạch Ngọc',
    icon: '🦚',
    rarity: 'special',
    buyPrice: 0,
    produceName: 'Lông công ngọc',
    produceIcon: '💎',
    produceSellPrice: 1450,
    productionTime: 180,
    xpReward: 480,
    requiredLevel: 1,
    maxHarvests: 14,
    adultFeedsRequired: 3,
    meatName: 'Thịt Gà',
    meatIcon: '🍗',
    meatQty: 6,
    meatSellPrice: 85,
    marketXpReward: 480,
    description: 'HUYỀN THOẠI lai bạn bè (~5%): Ngỗng trắng × Gà ác đen khác nhà.'
  },
  {
    id: 'moon_rabbit',
    name: 'Thỏ Ngọc Ánh Trăng',
    icon: '🌙',
    rarity: 'special',
    buyPrice: 0,
    produceName: 'Bông ngọc ánh trăng',
    produceIcon: '🌙',
    produceSellPrice: 1680,
    productionTime: 220,
    xpReward: 540,
    requiredLevel: 1,
    maxHarvests: 14,
    adultFeedsRequired: 3,
    meatName: 'Thịt Thỏ',
    meatIcon: '🍖',
    meatQty: 6,
    meatSellPrice: 160,
    marketXpReward: 540,
    description: 'HUYỀN THOẠI lai bạn bè (~5%): Thỏ tuyết tai dài × Thỏ Angora khác nhà.'
  },
  {
    id: 'crystal_pig',
    name: 'Heo Pha Lê Cầu Vồng',
    icon: '🌈',
    rarity: 'special',
    buyPrice: 0,
    produceName: 'Nấm Truffle cầu vồng',
    produceIcon: '🌈',
    produceSellPrice: 2450,
    productionTime: 300,
    xpReward: 780,
    requiredLevel: 1,
    maxHarvests: 14,
    adultFeedsRequired: 3,
    meatName: 'Thịt Heo',
    meatIcon: '🥩',
    meatQty: 6,
    meatSellPrice: 260,
    marketXpReward: 760,
    description: 'HUYỀN THOẠI lai bạn bè (~4%): Heo bạch ngọc × Heo vàng phú quý khác nhà.'
  },
  {
    id: 'starry_cow',
    name: 'Bò Thần Tinh Tú',
    icon: '🌌',
    rarity: 'special',
    buyPrice: 0,
    produceName: 'Sữa sao băng',
    produceIcon: '✨',
    produceSellPrice: 3600,
    productionTime: 520,
    xpReward: 1150,
    requiredLevel: 1,
    maxHarvests: 15,
    adultFeedsRequired: 3,
    meatName: 'Thịt Bò',
    meatIcon: '🥩',
    meatQty: 6,
    meatSellPrice: 620,
    marketXpReward: 1080,
    description: 'HUYỀN THOẠI lai bạn bè (~3%): Bò Highland lông xù × Bò vàng khác nhà.'
  }
];

export function getAnimalMaxHarvests(animalId: string): number {
  const cfg = ANIMALS_CONFIG.find(a => a.id === animalId);
  if (cfg?.maxHarvests && cfg.maxHarvests > 0) return cfg.maxHarvests;
  switch (animalId) {
    case 'chicken':
    case 'bantam':
    case 'duck':
      return 6;
    case 'sheep':
    case 'goose':
      return 7;
    case 'pig':
    case 'cow':
      return 8;
    case 'black_chicken':
    case 'rabbit':
    case 'lop_rabbit':
    case 'mini_boar':
    case 'golden_cow':
      return 10;
    default:
      if (cfg?.rarity === 'special' || cfg?.rarity === 'rare') return 10;
      return 6;
  }
}

export const ANIMAL_MEAT_PRICE_MAP: Record<string, { price: number; icon: string }> = {
  'Thịt Gà': { price: 85, icon: '🍗' },
  'Thịt Vịt': { price: 120, icon: '🍖' },
  'Thịt Thỏ': { price: 160, icon: '🍖' },
  'Thịt Heo': { price: 260, icon: '🥩' },
  'Thịt Cừu': { price: 380, icon: '🍖' },
  'Thịt Bò': { price: 620, icon: '🥩' },
};

export function getAnimalAdultFeedsRequired(animalId: string): number {
  const cfg = ANIMALS_CONFIG.find(a => a.id === animalId);
  return cfg?.adultFeedsRequired ?? 2;
}

export function getAnimalFeedUnitCost(animalId: string): number {
  if (animalId === 'pig' || animalId === 'mini_boar') return 17; // pig_feed: 85/5
  if (animalId === 'rabbit' || animalId === 'lop_rabbit' || animalId === 'sheep' || animalId === 'cow' || animalId === 'golden_cow') {
    return 13; // grass_carrot: 65/5
  }
  return 9; // poultry_feed: 45/5
}

export function getAnimalMarketPayout(
  animalId: string,
  harvestCount: number,
  growthFeedCount?: number,
  variantId?: string
): {
  isAdult: boolean;
  growthPct: number;
  adultFeedsRequired: number;
  marketCoins: number;
  meatName: string;
  meatIcon: string;
  meatQty: number;
  meatUnitPrice: number;
  meatValue: number;
  xpReward: number;
  totalCost: number;
  byproductValue: number;
  profitMultiplier: number;
  variantMultiplier: number;
} {
  const cfg = ANIMALS_CONFIG.find(a => a.id === animalId);
  if (!cfg) {
    return {
      isAdult: false,
      growthPct: 0,
      adultFeedsRequired: 2,
      marketCoins: 0,
      meatName: 'Thịt',
      meatIcon: '🥩',
      meatQty: 0,
      meatUnitPrice: 0,
      meatValue: 0,
      xpReward: 0,
      totalCost: 0,
      byproductValue: 0,
      profitMultiplier: 1,
      variantMultiplier: 1,
    };
  }
  const adultFeedsRequired = cfg.adultFeedsRequired ?? 2;
  const effectiveFeeds = Math.max(harvestCount, growthFeedCount ?? 0);
  const isAdult = effectiveFeeds >= adultFeedsRequired;
  const growthPct = Math.min(100, Math.round((effectiveFeeds / Math.max(1, adultFeedsRequired)) * 100));
  const feedUnitCost = getAnimalFeedUnitCost(animalId);
  const totalCost = cfg.buyPrice + feedUnitCost * Math.max(adultFeedsRequired, effectiveFeeds);
  const byproductValue = Math.max(0, harvestCount) * cfg.produceSellPrice;
  const meatName = cfg.meatName ?? 'Thịt Heo';
  const meatIcon = cfg.meatIcon ?? '🥩';
  const meatUnitPrice = cfg.meatSellPrice ?? ANIMAL_MEAT_PRICE_MAP[meatName]?.price ?? 100;

  if (!isAdult) {
    // Early sale before adulthood: partial refund only, no meat bonus
    const maxH = getAnimalMaxHarvests(animalId);
    const refund = calculateAnimalSellPrice(cfg.buyPrice, harvestCount, maxH);
    const estCost = cfg.buyPrice + feedUnitCost * effectiveFeeds;
    return {
      isAdult: false,
      growthPct,
      adultFeedsRequired,
      marketCoins: refund,
      meatName,
      meatIcon,
      meatQty: 0,
      meatUnitPrice,
      meatValue: 0,
      xpReward: 0,
      totalCost: estCost,
      byproductValue,
      profitMultiplier: estCost > 0 ? Number(((refund + byproductValue) / estCost).toFixed(2)) : 1,
      variantMultiplier: 1,
    };
  }

  const variantMult = variantId ? getAnimalVariant(variantId)?.sellMultiplier ?? 1 : 1;
  const meatQty = cfg.meatQty ?? 2;
  const meatValue = meatQty * meatUnitPrice;
  // Guarantee clear profit on Xuất chuồng: marketCoins + meatValue >= 1.15x buyPrice
  // and (marketCoins + meatValue + byproductValue) >= 1.45x (buyPrice + feed costs)
  const targetCoinsForLifecycle = Math.ceil((totalCost * 1.45 - meatValue - byproductValue) / 10) * 10;
  const minCoinsAboveBuy = Math.ceil((cfg.buyPrice * 1.15 - meatValue) / 10) * 10;
  const floorCoins = Math.round(cfg.buyPrice * 0.55);
  const baseMarketCoins = Math.max(floorCoins, minCoinsAboveBuy, targetCoinsForLifecycle);
  const marketCoins = Math.round((baseMarketCoins * variantMult) / 10) * 10;
  const totalReturn = marketCoins + meatValue + byproductValue;

  return {
    isAdult: true,
    growthPct: 100,
    adultFeedsRequired,
    marketCoins,
    meatName,
    meatIcon,
    meatQty,
    meatUnitPrice,
    meatValue,
    xpReward: cfg.marketXpReward ?? Math.round(cfg.xpReward * 1.1),
    totalCost,
    byproductValue,
    profitMultiplier: totalCost > 0 ? Number((totalReturn / totalCost).toFixed(2)) : 1.5,
    variantMultiplier: variantMult,
  };
}

export function calculateAnimalSellPrice(
  buyPrice: number,
  harvestCount: number,
  maxHarvests: number
): number {
  const safeMax = Math.max(1, maxHarvests);
  const safeUsed = Math.min(safeMax, Math.max(0, harvestCount));
  const remaining = safeMax - safeUsed;
  if (remaining <= 0) return Math.round(buyPrice * 0.55);
  const raw = Math.round(buyPrice * 0.65 * (remaining / safeMax));
  const minFloor = Math.round(buyPrice * 0.15);
  return Math.min(Math.round(buyPrice * 0.65), Math.max(minFloor, raw));
}

export const FACTORY_LEVELS_CONFIG: FactoryLevelConfig[] = [
  {
    level: 1,
    slots: 2,
    speedBonusPct: 0,
    doubleChancePct: 0,
    requiredLevel: 1,
    costCoins: 0,
    costGems: 0,
    label: 'Cơ bản (2 ô chờ)',
  },
  {
    level: 2,
    slots: 3,
    speedBonusPct: 10,
    doubleChancePct: 0,
    requiredLevel: 8,
    costCoins: 20000,
    costGems: 0,
    label: 'Dây chuyền 3 ô',
  },
  {
    level: 3,
    slots: 4,
    speedBonusPct: 20,
    doubleChancePct: 10,
    requiredLevel: 14,
    costCoins: 70000,
    costGems: 0,
    label: 'Xưởng chuyên nghiệp',
  },
  {
    level: 4,
    slots: 5,
    speedBonusPct: 30,
    doubleChancePct: 20,
    requiredLevel: 20,
    costCoins: 165000,
    costGems: 30,
    label: 'Nhà máy hiện đại',
  },
  {
    level: 5,
    slots: 6,
    speedBonusPct: 45,
    doubleChancePct: 35,
    requiredLevel: 26,
    costCoins: 380000,
    costGems: 85,
    label: 'Tổ hợp tối thượng',
  },
];

export function getFactoryLevelConfig(level: number): FactoryLevelConfig {
  const clamped = Math.min(5, Math.max(1, Math.floor(level || 1)));
  return FACTORY_LEVELS_CONFIG.find(c => c.level === clamped) ?? FACTORY_LEVELS_CONFIG[0];
}

export function formatDurationVi(totalSec: number): string {
  const sec = Math.max(0, Math.ceil(totalSec));
  if (sec < 60) return `${sec}s`;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return m > 0 ? `${h}g ${m}p` : `${h}g`;
  }
  return s > 0 && m < 10 ? `${m}p ${s}s` : `${m}p`;
}

export function getBalancedRecipeCraftTimeSec(recipe: Pick<ProcessingRecipe, 'requiredLevel' | 'processTime'>): number {
  const lv = recipe.requiredLevel || 1;
  const raw = Math.max(20, Math.min(100, recipe.processTime || 35));
  const norm = (raw - 20) / 80; // 0..1
  if (lv <= 6) {
    // Cơ bản (cấp thấp): 10 – 30 phút (600 – 1800s)
    const minutes = Math.round(10 + Math.min(1, lv / 6) * 12 + norm * 8);
    return Math.min(30, Math.max(10, minutes)) * 60;
  }
  if (lv <= 17) {
    // Trung bình: 45 phút – 2 tiếng (2700 – 7200s)
    const lvRatio = (lv - 7) / 10;
    const minutes = Math.round((45 + lvRatio * 55 + norm * 20) / 5) * 5;
    return Math.min(120, Math.max(45, minutes)) * 60;
  }
  // Cao cấp / 3★: 3 – 5 tiếng (10800 – 18000s)
  const hiRatio = Math.min(1, (lv - 18) / 10);
  const minutes = Math.round((180 + hiRatio * 90 + norm * 30) / 15) * 15;
  return Math.min(300, Math.max(180, minutes)) * 60;
}

export function getRecipeStageDurations(
  recipe: ProcessingRecipe,
  totalSpeedBonusPct = 0
): { prepDurationSec: number; cookDurationSec: number; basePrepSec: number; baseCookSec: number } {
  const basePrepSec = Math.round(Math.min(30, Math.max(15, 13 + recipe.processTime * 0.18)));
  const baseCookSec = Math.round(Math.min(90, Math.max(30, recipe.processTime)));
  const mult = Math.max(0.45, 1 - totalSpeedBonusPct / 100);
  return {
    basePrepSec,
    baseCookSec,
    prepDurationSec: Math.max(10, Math.round(basePrepSec * mult)),
    cookDurationSec: Math.max(20, Math.round(baseCookSec * mult)),
  };
}

function buildDefaultStepsForRecipe(recipe: Pick<ProcessingRecipe, 'id' | 'machine' | 'processTime'>): {
  craftGroup: RecipeCraftGroup;
  steps: RecipeStepConfig[];
} {
  const baseTotal = Math.max(24, Math.min(100, recipe.processTime));
  const split3 = (): [number, number, number] => {
    const a = Math.max(6, Math.round(baseTotal * 0.25));
    const b = Math.max(6, Math.round(baseTotal * 0.3));
    const c = Math.max(10, baseTotal - a - b);
    return [a, b, c];
  };
  const split2 = (): [number, number] => {
    const a = Math.max(8, Math.round(baseTotal * 0.4));
    const b = Math.max(10, baseTotal - a);
    return [a, b];
  };

  const [t3a, t3b, t3c] = split3();
  const [t2a, t2b] = split2();

  // Special & side dishes mapped to closest realistic craft group
  if (recipe.id === 'french_fries') {
    return {
      craftGroup: 'bakery',
      steps: [
        { stepName: 'Thái khoai tây', miniGameType: 'slice', waitSeconds: t3a, icon: '🔪', hint: 'Vuốt ngang để cắt đôi các củ khoai tây.' },
        { stepName: 'Rắc gia vị', miniGameType: 'season', waitSeconds: t3b, icon: '🧂', hint: 'Chạm đúng hũ gia vị theo thứ tự công thức.' },
        { stepName: 'Chiên vàng giòn', miniGameType: 'oven', waitSeconds: t3c, icon: '🍟', hint: 'Nhấn lấy ra đúng vùng vàng giòn.' },
      ],
    };
  }
  if (recipe.id === 'carrot_jam' || recipe.id === 'grape_jam') {
    return {
      craftGroup: 'drink',
      steps: [
        { stepName: 'Cắt trái cây', miniGameType: 'slice', waitSeconds: t3a, icon: '🔪', hint: 'Vuốt ngang qua các quả để cắt nhỏ làm mứt.' },
        { stepName: 'Khuấy nồi mứt', miniGameType: 'stir', waitSeconds: t3b, icon: '🥄', hint: 'Xoay tròn quanh nồi để mứt sánh mịn đều.' },
        { stepName: 'Đun cô đặc', miniGameType: 'oven', waitSeconds: t3c, icon: '🫙', hint: 'Dừng nhiệt đúng vùng vàng để mứt óng đẹp.' },
      ],
    };
  }
  if (recipe.id === 'pumpkin_soup' || recipe.id === 'ginseng_soup') {
    return {
      craftGroup: 'bakery',
      steps: [
        { stepName: 'Thái nguyên liệu', miniGameType: 'slice', waitSeconds: t3a, icon: '🔪', hint: 'Vuốt ngang để sơ chế nguyên liệu nấu súp.' },
        { stepName: 'Nêm gia vị', miniGameType: 'season', waitSeconds: t3b, icon: '🧂', hint: 'Chạm đúng thứ tự gia vị trên kệ trong 6 giây.' },
        { stepName: 'Khuấy đều nồi súp', miniGameType: 'stir', waitSeconds: t3c, icon: '🍲', hint: 'Xoay tròn muôi để súp sánh thơm không khê.' },
      ],
    };
  }
  if (recipe.id === 'ginseng_powder') {
    return {
      craftGroup: 'craft',
      steps: [
        { stepName: 'Phân loại dược liệu', miniGameType: 'sort', waitSeconds: t2a, icon: '🧺', hint: 'Kéo hoặc chạm chuyển nguyên liệu vào đúng giỏ.' },
        { stepName: 'Nghiền bột mịn', miniGameType: 'stir', waitSeconds: t2b, icon: '🥣', hint: 'Xoay tròn đều tay để nghiền sâm thành bột mịn.' },
      ],
    };
  }

  // Savory seafood/fish dishes inside bakery machine
  if (['seafood_hotpot', 'salmon_sushi', 'koi_sushi', 'dragon_fish_soup'].includes(recipe.id)) {
    return {
      craftGroup: 'seafood',
      steps: [
        { stepName: 'Làm sạch & phi lê', miniGameType: 'trace', waitSeconds: t3a, icon: '🔪', hint: 'Giữ và kéo dọc theo đường nét đứt trên thân cá.' },
        { stepName: 'Nêm gia vị', miniGameType: 'season', waitSeconds: t3b, icon: '🧂', hint: 'Chạm đúng hũ gia vị theo thứ tự trong 6 giây.' },
        { stepName: 'Áp chảo / Nướng thơm', miniGameType: 'flip', waitSeconds: t3c, icon: '🍳', hint: 'Chờ mặt dưới chín vàng và bấm lật mặt ngay.' },
      ],
    };
  }

  if (recipe.machine === 'juice') {
    return {
      craftGroup: 'drink',
      steps: [
        { stepName: 'Rửa & thái trái cây', miniGameType: 'slice', waitSeconds: t3a, icon: '🔪', hint: 'Vuốt ngang màn hình để cắt đôi trái cây bay lên.' },
        { stepName: 'Ép / Xay / Rót', miniGameType: 'fill', waitSeconds: t3b, icon: '🥤', hint: 'Nhấn giữ để rót đúng vạch xanh, tránh bị tràn.' },
        { stepName: 'Lắc pha chế', miniGameType: 'shake', waitSeconds: t3c, icon: '🧊', hint: 'Chạm liên tục để bình shaker lắc sủi bọt mát lạnh.' },
      ],
    };
  }

  if (recipe.machine === 'seafood') {
    return {
      craftGroup: 'seafood',
      steps: [
        { stepName: 'Làm sạch & phi lê', miniGameType: 'trace', waitSeconds: t3a, icon: '🔪', hint: 'Giữ và kéo dọc theo đường nét đứt để lọc xương.' },
        { stepName: 'Nêm gia vị', miniGameType: 'season', waitSeconds: t3b, icon: '🧂', hint: 'Chạm đúng hũ gia vị theo công thức trong 6 giây.' },
        { stepName: 'Áp chảo / Nướng than', miniGameType: 'flip', waitSeconds: t3c, icon: '🍳', hint: 'Khi biểu tượng lật nhấp nháy, bấm lật mặt ngay.' },
      ],
    };
  }

  if (recipe.machine === 'craft') {
    return {
      craftGroup: 'craft',
      steps: [
        { stepName: 'Gỡ rối & phân loại', miniGameType: 'sort', waitSeconds: t2a, icon: '🧺', hint: 'Kéo các cuộn cùng màu vào đúng giỏ tương ứng.' },
        { stepName: 'Dệt / Đan theo nhịp', miniGameType: 'rhythm', waitSeconds: t2b, icon: '🧶', hint: 'Chạm đúng kim trái/phải sáng đèn theo nhịp.' },
      ],
    };
  }

  // Default: Nhóm Bột & Bánh Nướng
  return {
    craftGroup: 'bakery',
    steps: [
      { stepName: 'Nhào bột & đánh kem', miniGameType: 'stir', waitSeconds: t3a, icon: '🥣', hint: 'Xoay tròn quanh tô để bột mịn, kem bông lên 100%.' },
      { stepName: 'Tạo hình & rắc topping', miniGameType: 'place', waitSeconds: t3b, icon: '🍓', hint: 'Chạm vào từng vòng tròn để đặt đủ nhân và topping.' },
      { stepName: 'Nướng lò chuẩn vàng', miniGameType: 'oven', waitSeconds: t3c, icon: '🔥', hint: 'Bấm lấy bánh ra đúng vùng vàng giòn để nhận thưởng.' },
    ],
  };
}

export function getRecipeSteps(
  recipe: ProcessingRecipe,
  totalSpeedBonusPct = 0
): RecipeStepConfig[] {
  const baseSteps =
    recipe.steps && recipe.steps.length > 0
      ? recipe.steps
      : buildDefaultStepsForRecipe(recipe).steps;
  const mult = Math.max(0.45, 1 - totalSpeedBonusPct / 100);
  return baseSteps.map(s => ({
    ...s,
    waitSeconds: Math.max(4, Math.round(s.waitSeconds * mult)),
  }));
}

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'm1',
    title: 'Nông dân tập sự',
    description: 'Thu hoạch 3 củ cà rốt',
    type: 'harvest',
    target: 3,
    progress: 0,
    rewardCoins: 100,
    rewardXp: 50,
    completed: false,
    claimed: false
  },
  {
    id: 'm2',
    title: 'Gieo hạt đầu xuân',
    description: 'Trồng 5 loại cây bất kỳ',
    type: 'plant',
    target: 5,
    progress: 0,
    rewardCoins: 150,
    rewardXp: 75,
    completed: false,
    claimed: false
  },
  {
    id: 'm3',
    title: 'Chăm sóc vật nuôi',
    description: 'Thu hoạch 2 sản phẩm từ động vật',
    type: 'feed',
    target: 2,
    progress: 0,
    rewardCoins: 200,
    rewardXp: 100,
    completed: false,
    claimed: false
  },
  {
    id: 'm4',
    title: 'Buôn may bán đắt',
    description: 'Bán 5 sản phẩm nông sản cho thương lái',
    type: 'sell',
    target: 5,
    progress: 0,
    rewardCoins: 250,
    rewardXp: 120,
    completed: false,
    claimed: false
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'a1',
    title: 'Triệu phú nông thôn',
    description: 'Đạt tổng cộng 10,000 vàng',
    icon: '💰',
    target: 10000,
    progress: 500,
    rewardGems: 10,
    claimed: false
  },
  {
    id: 'a2',
    title: 'Bậc thầy gieo trồng',
    description: 'Thu hoạch 50 nông sản',
    icon: '🌾',
    target: 50,
    progress: 0,
    rewardGems: 15,
    claimed: false
  },
  {
    id: 'a3',
    title: 'Trang trại hạnh phúc',
    description: 'Nuôi dưỡng 4 loài động vật',
    icon: '🐮',
    target: 4,
    progress: 0,
    rewardGems: 20,
    claimed: false
  },
  {
    id: 'a4',
    title: 'Gieo 10 hạt giống',
    description: 'Gieo trồng thành công 10 hạt giống trên ô đất',
    icon: '🌱',
    target: 10,
    progress: 0,
    rewardGems: 8,
    claimed: false
  },
  {
    id: 'a5',
    title: 'Thu hoạch 20 lần',
    description: 'Thu hoạch cây trồng chín 20 lần',
    icon: '🧺',
    target: 20,
    progress: 0,
    rewardGems: 12,
    claimed: false
  },
  {
    id: 'a6',
    title: 'Mở khóa ao cá',
    description: 'Đạt Cấp 5 để mở khóa khu vực Ao cá',
    icon: '🐟',
    target: 1,
    progress: 0,
    rewardGems: 15,
    claimed: false
  },
  {
    id: 'a7',
    title: 'Chăm sóc cây 10 lần',
    description: 'Tưới nước, nhổ cỏ hoặc bắt sâu 10 lần',
    icon: '💧',
    target: 10,
    progress: 0,
    rewardGems: 10,
    claimed: false
  },
  // === THÀNH TỰU DÀI HẠN & PHẦN THƯỞNG ĐỘC QUYỀN ===
  {
    id: 'lt_streak_14',
    title: 'Chăm Chỉ',
    description: 'Điểm danh 14 ngày liên tục để nhận thú cưng độc quyền',
    icon: '🦄',
    target: 14,
    progress: 0,
    rewardGems: 25,
    claimed: false,
    category: 'exclusive',
    exclusiveLabel: 'Độc Quyền',
    exclusiveBadgeType: 'achievement',
    rewardSummary: '🦄 Kỳ Lân Mini (Tự bắt sâu 1/ngày, +5% Vàng bán) + 25💎',
    rewardPetId: 'mini_unicorn',
  },
  {
    id: 'lt_neighbor_20',
    title: 'Hàng Xóm Quốc Dân',
    description: 'Tưới nước / bắt sâu / nhổ cỏ hộ bạn bè 20 lần',
    icon: '🚿',
    target: 20,
    progress: 0,
    rewardGems: 20,
    claimed: false,
    category: 'exclusive',
    exclusiveLabel: 'Thành Tựu',
    exclusiveBadgeType: 'achievement',
    rewardSummary: '🚿 Bình Tưới Vàng (+15% tốc độ lớn cây) + Khung tên đặc biệt + 20💎',
    rewardItemKey: 'goldenWateringCan',
  },
  {
    id: 'lt_chef_30',
    title: 'Bếp Trưởng Thượng Hạng',
    description: 'Chế biến 30 món đạt chuẩn Thượng Hạng (3⭐) ở Nhà Máy',
    icon: '👨‍🍳',
    target: 30,
    progress: 0,
    rewardGems: 25,
    claimed: false,
    category: 'exclusive',
    exclusiveLabel: 'Thành Tựu',
    exclusiveBadgeType: 'achievement',
    rewardSummary: '🔥 Lò Nướng Vàng (-15% thời gian chờ Nhà Máy) + Huy hiệu Đầu bếp + 25💎',
    rewardItemKey: 'goldenOven',
  },
  {
    id: 'lt_fish_10',
    title: 'Vua Sưu Tập',
    description: 'Mở khóa và sở hữu đủ 10 loài cá trong Ao Cá',
    icon: '🐠',
    target: 10,
    progress: 0,
    rewardGems: 25,
    claimed: false,
    category: 'exclusive',
    exclusiveLabel: 'Độc Quyền',
    exclusiveBadgeType: 'achievement',
    rewardSummary: '👑 Cá Koi Hoàng Kim độc quyền thả ao + 25💎',
    rewardFishId: 'golden_koi',
    rewardItemKey: 'goldenKoi',
  }
];

export const TOTAL_PLOTS = 20;
export const POND_UNLOCK_LEVEL = 20;

export function getXpForNextLevel(level: number): number {
  return Math.round(150 * Math.pow(1.32, Math.max(1, level) - 1));
}

export const ENERGY_REGEN_MS = 4 * 60 * 1000;
export const MAX_DAILY_SNACK_ENERGY = 2;
export const SNACK_ENERGY_BONUS = 20;
export const SNACK_ENERGY_UNLOCK_LEVEL = 10;
export const ENERGY_REFILL_GEMS = 5;

/**
 * Even-number maxEnergy formula across level milestones:
 * Lv 1–9:   60 + (level - 1) * 2
 * Lv 10–19: 90 + (level - 10) * 2
 * Lv 20–29: 120 + (level - 20) * 2
 * Lv 30–39: 150 + (level - 30) * 2
 * Lv 40+:   200 + (level - 40) * 2
 */
export function getMaxEnergyForLevel(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  if (lv < 10) return 60 + (lv - 1) * 2;
  if (lv < 20) return 90 + (lv - 10) * 2;
  if (lv < 30) return 120 + (lv - 20) * 2;
  if (lv < 40) return 150 + (lv - 30) * 2;
  return 200 + (lv - 40) * 2;
}

export const FISH_CONFIG: FishConfig[] = [
  // === GIAI ĐOẠN 1: TÂN THỦ (Lv.1 - Lv.4) ===
  {
    id: 'carp',
    name: 'Cá chép vàng',
    icon: '🐟',
    rarity: 'common',
    waterCategory: 'freshwater',
    bodyColor: '#f59e0b',
    finColor: '#fde68a',
    buyPrice: 150,
    sellPrice: 210,
    growTime: 360,
    xpReward: 35,
    requiredLevel: 20,
    description: 'Cá chép vàng óng ả (lãi 40%). Chế biến chả cá lời cao hơn!'
  },
  {
    id: 'tilapia',
    name: 'Cá rô phi',
    icon: '🐠',
    rarity: 'common',
    waterCategory: 'freshwater',
    bodyColor: '#60a5fa',
    finColor: '#bfdbfe',
    buyPrice: 220,
    sellPrice: 300,
    growTime: 480,
    xpReward: 50,
    requiredLevel: 22,
    description: 'Loài cá đồng quê dễ nuôi, thịt thơm (lãi 36%).'
  },
  {
    id: 'guppy',
    name: 'Cá bảy màu',
    icon: '🐡',
    rarity: 'common',
    waterCategory: 'freshwater',
    bodyColor: '#ec4899',
    finColor: '#fbcfe8',
    buyPrice: 180,
    sellPrice: 275,
    growTime: 300,
    xpReward: 42,
    requiredLevel: 24,
    description: 'Cá bảy màu nhỏ xinh rực rỡ sắc cầu vồng, lớn nhanh (lãi 53%).'
  },

  // === GIAI ĐOẠN 2: NÔNG DÂN LÀNH NGHỀ (Lv.5 - Lv.9) ===
  {
    id: 'snakehead',
    name: 'Cá lóc',
    icon: '🐡',
    rarity: 'rare',
    waterCategory: 'freshwater',
    bodyColor: '#34d399',
    finColor: '#a7f3d0',
    buyPrice: 350,
    sellPrice: 490,
    growTime: 600,
    xpReward: 80,
    requiredLevel: 26,
    description: 'Cá lóc săn chắc miền Tây sông nước (lãi 40%).'
  },
  {
    id: 'catfish',
    name: 'Cá trê',
    icon: '🐟',
    rarity: 'common',
    waterCategory: 'freshwater',
    bodyColor: '#475569',
    finColor: '#94a3b8',
    buyPrice: 300,
    sellPrice: 455,
    growTime: 540,
    xpReward: 68,
    requiredLevel: 28,
    description: 'Cá trê đồng khỏe mạnh râu dài đặc trưng (lãi 52%).'
  },
  {
    id: 'giant_prawn',
    name: 'Tôm càng xanh',
    icon: '🦐',
    rarity: 'rare',
    waterCategory: 'seafood',
    bodyColor: '#0ea5e9',
    finColor: '#bae6fd',
    buyPrice: 440,
    sellPrice: 630,
    growTime: 720,
    xpReward: 105,
    requiredLevel: 30,
    description: 'Tôm càng xanh tươi rói, dùng rim mặn & nấu lẩu hải sản (lãi 43%).'
  },
  {
    id: 'sweet_snail',
    name: 'Ốc hương',
    icon: '🐚',
    rarity: 'rare',
    waterCategory: 'seafood',
    bodyColor: '#d97706',
    finColor: '#fef3c7',
    buyPrice: 390,
    sellPrice: 595,
    growTime: 660,
    xpReward: 92,
    requiredLevel: 32,
    description: 'Ốc hương biển vỏ vân nâu thơm ngọt giòn sần sật (lãi 53%).'
  },

  // === GIAI ĐOẠN 3: CHỦ TRANG TRẠI (Lv.10 - Lv.15) ===
  {
    id: 'koi',
    name: 'Cá Koi Nhật',
    icon: '🎏',
    rarity: 'rare',
    waterCategory: 'freshwater',
    bodyColor: '#ef4444',
    finColor: '#fff5f5',
    buyPrice: 650,
    sellPrice: 950,
    growTime: 1200,
    xpReward: 145,
    requiredLevel: 34,
    description: 'Cá Koi đỏ-trắng-đen bơi uyển chuyển quý phái (lãi 46%).'
  },
  {
    id: 'veil_goldfish',
    name: 'Cá vàng đuôi voan',
    icon: '🐡',
    rarity: 'rare',
    waterCategory: 'freshwater',
    bodyColor: '#fb7136',
    finColor: '#ffd6a5',
    buyPrice: 420,
    sellPrice: 740,
    growTime: 720,
    xpReward: 95,
    requiredLevel: 36,
    description: 'Cá vàng vây voan thướt tha như lụa (lãi 76%).'
  },
  {
    id: 'field_crab',
    name: 'Cua đồng',
    icon: '🦀',
    rarity: 'rare',
    waterCategory: 'seafood',
    bodyColor: '#b45309',
    finColor: '#fcd34d',
    buyPrice: 520,
    sellPrice: 750,
    growTime: 900,
    xpReward: 125,
    requiredLevel: 38,
    description: 'Cua đồng chắc thịt ngọt nước, nguyên liệu nấu lẩu hải sản (lãi 44%).'
  },
  {
    id: 'squid',
    name: 'Mực ống',
    icon: '🦑',
    rarity: 'rare',
    waterCategory: 'seafood',
    bodyColor: '#f472b6',
    finColor: '#fce7f3',
    buyPrice: 720,
    sellPrice: 1040,
    growTime: 1080,
    xpReward: 165,
    requiredLevel: 40,
    description: 'Mực ống tươi rói dùng nướng bơ & nấu lẩu hải sản (lãi 44%).'
  },
  {
    id: 'scallop',
    name: 'Sò điệp',
    icon: '🦪',
    rarity: 'rare',
    waterCategory: 'seafood',
    bodyColor: '#f59e0b',
    finColor: '#fffbeb',
    buyPrice: 680,
    sellPrice: 1020,
    growTime: 1020,
    xpReward: 155,
    requiredLevel: 42,
    description: 'Sò điệp béo ngậy cực hợp nướng mỡ hành thơm nức (lãi 50%).'
  },

  // === GIAI ĐOẠN 4: ĐẠI ĐIỀN CHỦ (Lv.16 - Lv.22) ===
  {
    id: 'salmon',
    name: 'Cá hồi',
    icon: '🐟',
    rarity: 'rare',
    waterCategory: 'seafood',
    bodyColor: '#fb923c',
    finColor: '#fed7aa',
    buyPrice: 950,
    sellPrice: 1380,
    growTime: 1500,
    xpReward: 210,
    requiredLevel: 44,
    description: 'Cá hồi thịt cam béo ngậy làm sushi cá hồi tuyệt đỉnh (lãi 45%).'
  },
  {
    id: 'tuna',
    name: 'Cá ngừ',
    icon: '🐟',
    rarity: 'special',
    waterCategory: 'seafood',
    bodyColor: '#2563eb',
    finColor: '#93c5fd',
    buyPrice: 1150,
    sellPrice: 1680,
    growTime: 1680,
    xpReward: 245,
    requiredLevel: 46,
    description: 'Cá ngừ đại dương săn chắc, làm hộp cá ngừ cao cấp (lãi 46%).'
  },
  {
    id: 'crayfish',
    name: 'Tôm hùm đất',
    icon: '🦞',
    rarity: 'rare',
    waterCategory: 'seafood',
    bodyColor: '#dc2626',
    finColor: '#fca5a5',
    buyPrice: 1050,
    sellPrice: 1600,
    growTime: 1440,
    xpReward: 225,
    requiredLevel: 48,
    description: 'Tôm hùm đất càng đỏ rực thịt dai ngọt đậm đà (lãi 52%).'
  },
  {
    id: 'mini_octopus',
    name: 'Bạch tuộc mini',
    icon: '🐙',
    rarity: 'special',
    waterCategory: 'seafood',
    bodyColor: '#c084fc',
    finColor: '#f3e8ff',
    buyPrice: 1300,
    sellPrice: 1890,
    growTime: 1800,
    xpReward: 280,
    requiredLevel: 50,
    description: 'Bạch tuộc mini hồng tím dễ thương cực được ưa chuộng (lãi 45%).'
  },
  {
    id: 'king_crab',
    name: 'Cua hoàng đế',
    icon: '🦀',
    rarity: 'special',
    waterCategory: 'seafood',
    bodyColor: '#b91c1c',
    finColor: '#fed7aa',
    buyPrice: 1650,
    sellPrice: 2400,
    growTime: 2100,
    xpReward: 340,
    requiredLevel: 52,
    description: 'Cua hoàng đế chân dài thượng hạng giá trị cực cao (lãi 45%).'
  },

  // === GIAI ĐOẠN 5: HUYỀN THOẠI NÔNG TRẠI (Lv.23+) ===
  {
    id: 'dragon_carp',
    name: 'Cá rồng kim long',
    icon: '🐉',
    rarity: 'special',
    waterCategory: 'freshwater',
    bodyColor: '#f59e0b',
    finColor: '#fef08a',
    buyPrice: 1800,
    sellPrice: 2600,
    growTime: 2100,
    xpReward: 380,
    requiredLevel: 54,
    description: 'Cá rồng kim long vảy vàng quý hiếm (lãi 44%).'
  },
  {
    id: 'golden_turtle',
    name: 'Rùa vàng may mắn',
    icon: '🐢',
    rarity: 'special',
    waterCategory: 'freshwater',
    bodyColor: '#eab308',
    finColor: '#16a34a',
    buyPrice: 1200,
    sellPrice: 1880,
    growTime: 2700,
    xpReward: 320,
    gemReward: 1,
    gemDropChance: 0.15,
    requiredLevel: 56,
    description: 'Rùa vàng lớn chậm 45 phút, XP cao, 15% rơi +1 Kim cương!'
  },
  {
    id: 'deep_pearl',
    name: 'Ngọc trai biển sâu',
    icon: '🦪',
    rarity: 'special',
    waterCategory: 'seafood',
    bodyColor: '#e0e7ff',
    finColor: '#a5b4fc',
    buyPrice: 2200,
    sellPrice: 3200,
    growTime: 2700,
    xpReward: 450,
    gemReward: 1,
    gemDropChance: 0.22,
    requiredLevel: 58,
    description: 'Trai quý biển sâu ngậm ngọc sáng, chế tác vòng cổ ngọc trai!'
  },
  {
    id: 'mini_whale',
    name: 'Cá voi mini cảnh',
    icon: '🐋',
    rarity: 'special',
    waterCategory: 'seafood',
    bodyColor: '#0284c7',
    finColor: '#bae6fd',
    buyPrice: 2800,
    sellPrice: 4060,
    growTime: 3000,
    xpReward: 580,
    gemReward: 2,
    gemDropChance: 0.28,
    requiredLevel: 60,
    description: 'Sinh vật huyền thoại hiền hòa, 28% thưởng +2 Kim cương & XP khủng!'
  },
  {
    id: 'golden_koi',
    name: 'Cá Koi Hoàng Kim',
    icon: '👑',
    rarity: 'special',
    waterCategory: 'freshwater',
    bodyColor: '#facc15',
    finColor: '#fef08a',
    buyPrice: 0,
    sellPrice: 3600,
    growTime: 1800,
    xpReward: 520,
    gemReward: 2,
    gemDropChance: 0.35,
    requiredLevel: 1,
    description: 'Loài cá ĐỘC QUYỀN không bán bằng Vàng! Phần thưởng vinh danh khi đạt mốc Vua Sưu Tập 10 loài cá.',
    exclusiveBadge: 'achievement',
    exclusiveHint: 'Mở khóa từ mốc Thành Tựu Vua Sưu Tập (10 loài cá)!',
  }
];

export const POND_CAPACITY_TIERS: Array<{
  capacity: number;
  upgradeCoins: number;
  upgradeGems: number;
  requiredLevel: number;
}> = [
  { capacity: 6, upgradeCoins: 0, upgradeGems: 0, requiredLevel: 5 },
  { capacity: 8, upgradeCoins: 1500, upgradeGems: 0, requiredLevel: 6 },
  { capacity: 10, upgradeCoins: 4500, upgradeGems: 8, requiredLevel: 8 },
  { capacity: 12, upgradeCoins: 12000, upgradeGems: 20, requiredLevel: 10 },
];

export const POND_DECOR_CONFIG: PondDecorConfig[] = [
  {
    id: 'floating_lanterns',
    name: 'Đèn hoa đăng thả trôi',
    icon: '🏮',
    priceCoins: 650,
    requiredLevel: 5,
    description: 'Đèn giấy thả trôi dịu nhẹ trên mặt hồ, tỏa sáng ấm áp khi đêm về.',
  },
  {
    id: 'lotus_cluster',
    name: 'Khóm sen hồng nở rộ',
    icon: '🪷',
    priceCoins: 480,
    requiredLevel: 5,
    description: 'Cụm lá sen xanh mướt điểm nhiều bông sen hồng nở rộ ngát hương.',
  },
  {
    id: 'waterfall_rockery',
    name: 'Thác nước & Hòn non bộ',
    icon: '⛰️',
    priceCoins: 1450,
    priceGems: 3,
    requiredLevel: 6,
    description: 'Tiểu cảnh đá rêu phong có dòng thác chảy trắng xóa ở mép hồ trên.',
  },
  {
    id: 'lantern_bridge',
    name: 'Cầu gỗ đèn lồng',
    icon: '🌉',
    priceCoins: 1850,
    priceGems: 5,
    requiredLevel: 7,
    description: 'Cây cầu gỗ vòm cổ kính treo đèn lồng đỏ ấm cúng bắc qua góc hồ.',
  },
];

// =========================================================
// AO CÁ VUI VẺ — PHÔNG NỀN THỦY CUNG, LAI CÁ & BIẾN THỂ HIẾM
// =========================================================

export interface PondThemeConfig {
  id: 'classic' | 'coral' | 'night_aquarium' | 'sunken_castle';
  name: string;
  icon: string;
  priceCoins: number;
  requiredLevel: number;
  description: string;
  previewBg: string;
}

export const POND_THEMES_CONFIG: PondThemeConfig[] = [
  {
    id: 'classic',
    name: 'Ao Làng Cổ Điển',
    icon: '🪷',
    priceCoins: 0,
    requiredLevel: 1,
    description: 'Mặt ao xanh ngọc, bờ cỏ non và lá sen quen thuộc của làng quê.',
    previewBg: 'linear-gradient(135deg,#6be6dd,#14869e)',
  },
  {
    id: 'coral',
    name: 'Đáy Cát San Hô',
    icon: '🪸',
    priceCoins: 800,
    requiredLevel: 5,
    description: 'Nước xanh ngọc trong vắt với cát vàng, sao biển và rạn san hô rực rỡ.',
    previewBg: 'linear-gradient(135deg,#7ef9f0,#0ea5e9)',
  },
  {
    id: 'night_aquarium',
    name: 'Thủy Cung Đêm',
    icon: '🏮',
    priceCoins: 1500,
    requiredLevel: 6,
    description: 'Màu xanh tím dịu mắt cùng hoa đăng phát sáng và đom đóm mặt nước.',
    previewBg: 'linear-gradient(135deg,#6366f1,#1e1b4b)',
  },
  {
    id: 'sunken_castle',
    name: 'Lâu Đài Chìm',
    icon: '🏰',
    priceCoins: 2500,
    requiredLevel: 8,
    description: 'Đại dương sâu thẳm bí ẩn với bóng lâu đài cổ và cột bọt khí lung linh.',
    previewBg: 'linear-gradient(135deg,#0284c7,#082f49)',
  },
];

export function getPondThemeConfig(themeId?: string): PondThemeConfig {
  return POND_THEMES_CONFIG.find(t => t.id === themeId) ?? POND_THEMES_CONFIG[0];
}

export interface FishVariantConfig {
  id: string;
  fishId: string; // maps to existing FISH_CONFIG artwork
  name: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'mythic';
  cssFilter: string;
  crown?: boolean;
  auraColor?: string;
  sellMultiplier: number;
  hint: string;
}

export const FISH_BREED_FEE_COINS = 120;
export const FISH_BREED_DURATION_MIN = 15; // 15 phút ấp trứng cá
export const MAX_DAILY_FISH_BREEDS = 2;
export const MAX_DAILY_FRIEND_BUBBLE_STEALS = 3;
export const MAX_DAILY_FRIEND_INTRUDER_HELPS = 3;

export const FISH_VARIANTS_CONFIG: FishVariantConfig[] = [
  // Thường
  {
    id: 'fv_carp_classic',
    fishId: 'carp',
    name: 'Cá Chép Vàng',
    rarity: 'common',
    cssFilter: 'none',
    sellMultiplier: 1.0,
    hint: 'Giống cá quen thuộc dễ nuôi trong ao làng.',
  },
  {
    id: 'fv_tilapia_river',
    fishId: 'tilapia',
    name: 'Cá Rô Sông Xanh',
    rarity: 'common',
    cssFilter: 'hue-rotate(15deg) saturate(1.15)',
    sellMultiplier: 1.05,
    hint: 'Vảy óng xanh dịu mát, hay nổi bọt sớm mai.',
  },
  {
    id: 'fv_goldfish_pearl',
    fishId: 'veil_goldfish',
    name: 'Cá Vàng Đuôi Lụa',
    rarity: 'common',
    cssFilter: 'saturate(1.25) brightness(1.06)',
    sellMultiplier: 1.1,
    hint: 'Đuôi voan mềm mại lấp lánh dưới nắng.',
  },
  // Khá
  {
    id: 'fv_koi_kohaku',
    fishId: 'koi',
    name: 'Cá Koi Đỏ Trắng',
    rarity: 'uncommon',
    cssFilter: 'saturate(1.3) contrast(1.08)',
    auraColor: 'rgba(251,146,60,0.45)',
    sellMultiplier: 1.25,
    hint: 'Nở ra khi lai các loài cá chép hoặc cá rô.',
  },
  {
    id: 'fv_guppy_neon',
    fishId: 'guppy',
    name: 'Cá Bảy Màu Neon',
    rarity: 'uncommon',
    cssFilter: 'hue-rotate(45deg) saturate(1.55) brightness(1.08)',
    auraColor: 'rgba(236,72,153,0.45)',
    sellMultiplier: 1.3,
    hint: 'Sắc màu neon rực rỡ bơi thành từng dải sáng.',
  },
  {
    id: 'fv_clownfish_reef',
    fishId: 'salmon',
    name: 'Cá Hề Rạn San Hô',
    rarity: 'uncommon',
    cssFilter: 'hue-rotate(-14deg) saturate(1.7) brightness(1.06)',
    auraColor: 'rgba(249,115,22,0.45)',
    sellMultiplier: 1.35,
    hint: 'Màu cam rực nổi bật như cá hề đại dương.',
  },
  // Hiếm / Quý Tộc
  {
    id: 'fv_dragon_royal',
    fishId: 'dragon_carp',
    name: 'Cá Rồng Hoàng Gia',
    rarity: 'rare',
    cssFilter: 'hue-rotate(-18deg) saturate(1.6) brightness(1.1)',
    crown: true,
    auraColor: 'rgba(250,204,21,0.65)',
    sellMultiplier: 1.65,
    hint: 'Biến thể quý tộc mang vảy vàng rực và vương miện.',
  },
  {
    id: 'fv_mini_whale_sky',
    fishId: 'mini_whale',
    name: 'Cá Voi Mini Mây Trời',
    rarity: 'rare',
    cssFilter: 'hue-rotate(15deg) saturate(1.35) brightness(1.12)',
    crown: true,
    auraColor: 'rgba(56,189,248,0.65)',
    sellMultiplier: 1.75,
    hint: 'Cá voi tí hon hiền hòa tỏa ánh sáng xanh da trời.',
  },
  {
    id: 'fv_starfish_seahorse',
    fishId: 'tuna',
    name: 'Cá Ngựa Ánh Sao',
    rarity: 'rare',
    cssFilter: 'hue-rotate(115deg) saturate(1.65) brightness(1.14)',
    crown: true,
    auraColor: 'rgba(192,132,252,0.7)',
    sellMultiplier: 1.8,
    hint: 'Ánh tím lấp lánh như bầu trời đầy sao đêm.',
  },
  // Thần Thoại
  {
    id: 'fv_carp_dragon_myth',
    fishId: 'golden_koi',
    name: 'Cá Chép Hóa Rồng',
    rarity: 'mythic',
    cssFilter: 'hue-rotate(-10deg) saturate(1.85) brightness(1.18) contrast(1.08)',
    crown: true,
    auraColor: 'rgba(253,224,71,0.9)',
    sellMultiplier: 2.35,
    hint: 'Huyền thoại vượt vũ môn — cực hiếm khi lai cá!',
  },
  {
    id: 'fv_rainbow_fairy_myth',
    fishId: 'deep_pearl',
    name: 'Cá Tiên Cầu Vồng',
    rarity: 'mythic',
    cssFilter: 'hue-rotate(195deg) saturate(2.1) brightness(1.18)',
    crown: true,
    auraColor: 'rgba(244,114,182,0.9)',
    sellMultiplier: 2.5,
    hint: 'Tỏa ánh cầu vồng lấp lánh mang lại tài lộc dồi dào.',
  },
];

export function getFishVariant(variantId?: string): FishVariantConfig | undefined {
  if (!variantId) return undefined;
  return FISH_VARIANTS_CONFIG.find(v => v.id === variantId);
}

export function getFishVariantRarityMeta(rarity?: 'common' | 'uncommon' | 'rare' | 'mythic') {
  switch (rarity) {
    case 'mythic':
      return {
        label: 'Thần Thoại',
        badgeClass: 'bg-gradient-to-r from-amber-300 via-pink-300 to-cyan-300 text-purple-950 border-purple-700',
        borderClass: 'border-amber-400',
      };
    case 'rare':
      return {
        label: 'Quý Tộc',
        badgeClass: 'bg-amber-100 text-amber-900 border-amber-500',
        borderClass: 'border-amber-300',
      };
    case 'uncommon':
      return {
        label: 'Khá',
        badgeClass: 'bg-sky-100 text-sky-900 border-sky-400',
        borderClass: 'border-sky-300',
      };
    default:
      return {
        label: 'Thường',
        badgeClass: 'bg-stone-100 text-stone-700 border-stone-300',
        borderClass: 'border-stone-200',
      };
  }
}

export function rollFishVariant(
  parentAFishId: string,
  parentBFishId: string,
  coBreedBonus = false
): FishVariantConfig {
  const r = Math.random();
  const mythicChance = coBreedBonus ? 0.14 : 0.07;
  const rareChance = coBreedBonus ? 0.36 : 0.24;
  const uncommonChance = coBreedBonus ? 0.78 : 0.66;

  let tier: 'common' | 'uncommon' | 'rare' | 'mythic' = 'common';
  if (r < mythicChance) tier = 'mythic';
  else if (r < rareChance) tier = 'rare';
  else if (r < uncommonChance) tier = 'uncommon';

  // Favor matching parent if available in tier
  const pool = FISH_VARIANTS_CONFIG.filter(v => v.rarity === tier);
  const matching = pool.filter(v => v.fishId === parentAFishId || v.fishId === parentBFishId);
  if (matching.length > 0 && Math.random() < 0.55) {
    return matching[Math.floor(Math.random() * matching.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)] ?? FISH_VARIANTS_CONFIG[0];
}

export const DOG_FEED_COST = 40;
export const DOG_STEAL_PENALTY = 20;

export const DOG_BREEDS: DogBreedConfig[] = LEGACY_DOG_BREEDS;

export const PET_ITEMS_CONFIG: PetItemConfig[] = [
  {
    id: 'pet_bone',
    name: 'Xương thường',
    icon: '🦴',
    kind: 'food',
    rarity: 'common',
    buyPrice: 40,
    guardHours: 1,
    requiredLevel: 1,
    description: '+1 giờ canh gác no bụng cho thú cưng.'
  },
  {
    id: 'pet_chicken_leg',
    name: 'Đùi gà nướng',
    icon: '🍗',
    kind: 'food',
    rarity: 'rare',
    buyPrice: 110,
    guardHours: 3,
    requiredLevel: 1,
    description: '+3 giờ canh gác hăng say thơm lừng.'
  },
  {
    id: 'pet_salmon_pate',
    name: 'Pate cá hồi thượng hạng',
    icon: '🥫',
    kind: 'food',
    rarity: 'special',
    buyPrice: 220,
    guardHours: 6,
    xpBonus: 45,
    requiredLevel: 2,
    description: '+6 giờ canh gác & thưởng ngay +45 XP cho chủ!'
  },
  {
    id: 'acc_bell_collar',
    name: 'Vòng cổ chuông vàng',
    icon: '🔔',
    kind: 'accessory',
    rarity: 'special',
    buyPrice: 650,
    biteChanceBonus: 0.15,
    friendlinessBonus: 15,
    requiredLevel: 1,
    description: 'Tăng +15% tỷ lệ phát hiện và đuổi trộm!'
  },
  {
    id: 'acc_red_bow',
    name: 'Nơ lụa pastel',
    icon: '🎀',
    kind: 'accessory',
    rarity: 'rare',
    buyPrice: 420,
    biteChanceBonus: 0.05,
    friendlinessBonus: 20,
    requiredLevel: 1,
    description: 'Chiếc nơ mềm dịu xinh xắn, +5% đuổi trộm & +20 thân thiện.'
  },
  {
    id: 'acc_sunglasses',
    name: 'Kính râm tròn',
    icon: '🕶️',
    kind: 'accessory',
    rarity: 'rare',
    buyPrice: 520,
    biteChanceBonus: 0.06,
    friendlinessBonus: 18,
    requiredLevel: 1,
    description: 'Cặp kính tròn gọng nâu siêu ngầu cho bé cưng dạo nắng.'
  },
  {
    id: 'acc_beanie',
    name: 'Mũ len tai gấu',
    icon: '🧸',
    kind: 'accessory',
    rarity: 'special',
    buyPrice: 780,
    biteChanceBonus: 0.08,
    friendlinessBonus: 25,
    requiredLevel: 2,
    description: 'Mũ len kem ấm áp có hai tai gấu nhỏ siêu cưng!'
  },
  {
    id: 'acc_scarf',
    name: 'Khăn quàng cổ caro',
    icon: '🧣',
    kind: 'accessory',
    rarity: 'common',
    buyPrice: 360,
    biteChanceBonus: 0.04,
    friendlinessBonus: 16,
    requiredLevel: 1,
    description: 'Khăn caro đỏ nâu mềm mại chuẩn phong cách ấm cúng.'
  },
  {
    id: 'acc_cozy_bed',
    name: 'Giường êm ái',
    icon: '🛏️',
    kind: 'accessory',
    rarity: 'rare',
    buyPrice: 550,
    friendlinessBonus: 25,
    requiredLevel: 1,
    description: 'Giúp thú cưng nghỉ êm, +25 độ thân thiện.'
  },
  {
    id: 'acc_rubber_ball',
    name: 'Bóng cao su',
    icon: '⚽',
    kind: 'accessory',
    rarity: 'common',
    buyPrice: 320,
    friendlinessBonus: 30,
    requiredLevel: 1,
    description: 'Đồ chơi vui nhộn tăng +30 độ thân thiện cho thú cưng.'
  }
];

export const PET_MINIGAME_DAILY_LIMIT = 3;

export const PET_DECOR_CONFIG: PetDecorItemConfig[] = [
  // Bed / Sofa
  {
    id: 'dec_pink_cushion',
    name: 'Đệm tròn hồng',
    icon: '🌸',
    slot: 'bed',
    slotLabel: 'Sofa / Đệm',
    rarity: 'common',
    buyPrice: 0,
    requiredLevel: 1,
    description: 'Chiếc đệm tròn hồng pastel êm ái mặc định cho bé cưng.'
  },
  {
    id: 'dec_cream_sofa',
    name: 'Sofa kem Minimalist',
    icon: '🛋️',
    slot: 'bed',
    slotLabel: 'Sofa / Đệm',
    rarity: 'special',
    buyPrice: 950,
    requiredLevel: 1,
    friendlinessBonus: 12,
    description: 'Ghế sofa vải bố màu kem tối giản chuẩn phòng khách Nhật Bản.'
  },
  {
    id: 'dec_biscuit_bed',
    name: 'Nệm mây hình bánh quy',
    icon: '🍪',
    slot: 'bed',
    slotLabel: 'Sofa / Đệm',
    rarity: 'rare',
    buyPrice: 680,
    requiredLevel: 1,
    friendlinessBonus: 8,
    description: 'Nệm lượn sóng mềm như đám mây màu bánh quy nướng.'
  },
  // Plant
  {
    id: 'dec_snake_plant',
    name: 'Chậu cây Lưỡi hổ',
    icon: '🪴',
    slot: 'plant',
    slotLabel: 'Cây xanh',
    rarity: 'common',
    buyPrice: 320,
    requiredLevel: 1,
    friendlinessBonus: 4,
    description: 'Chậu gốm kem trồng cây lưỡi hổ thanh lọc góc phòng.'
  },
  {
    id: 'dec_monstera',
    name: 'Cây Monstera lớn',
    icon: '🌿',
    slot: 'plant',
    slotLabel: 'Cây xanh',
    rarity: 'rare',
    buyPrice: 580,
    requiredLevel: 2,
    friendlinessBonus: 6,
    description: 'Tán lá xẻ xanh dịu tạo cảm giác thư giãn nhẹ nhàng.'
  },
  // Furniture / Shelf
  {
    id: 'dec_bookshelf_cat',
    name: 'Kệ sách gỗ có mèo ngủ',
    icon: '📚',
    slot: 'furniture',
    slotLabel: 'Kệ / Nội thất',
    rarity: 'rare',
    buyPrice: 760,
    requiredLevel: 1,
    friendlinessBonus: 10,
    description: 'Kệ sách gỗ sồi ấm áp có chú mèo nhỏ cuộn tròn ngủ trưa.'
  },
  // Lighting
  {
    id: 'dec_floor_lamp',
    name: 'Đèn cây đứng ánh vàng',
    icon: '🪔',
    slot: 'lighting',
    slotLabel: 'Đèn ấm',
    rarity: 'rare',
    buyPrice: 620,
    requiredLevel: 1,
    friendlinessBonus: 6,
    description: 'Chiếc đèn đứng chụp vải tỏa ánh vàng ấm khi chiều buông.'
  },
  {
    id: 'dec_fairy_lights',
    name: 'Dây đèn đom đóm ấm áp',
    icon: '✨',
    slot: 'lighting',
    slotLabel: 'Đèn ấm',
    rarity: 'special',
    buyPrice: 540,
    requiredLevel: 1,
    friendlinessBonus: 8,
    description: 'Dây đèn vàng nhỏ lung linh giăng ngang bức tường kem.'
  },
  // Rug
  {
    id: 'dec_straw_rug',
    name: 'Thảm tròn dệt cói',
    icon: '🧺',
    slot: 'rug',
    slotLabel: 'Thảm sàn',
    rarity: 'common',
    buyPrice: 380,
    requiredLevel: 1,
    friendlinessBonus: 4,
    description: 'Thảm cói tự nhiên mộc mạc dưới chân sofa.'
  },
  {
    id: 'dec_fluffy_rug',
    name: 'Thảm lông cừu',
    icon: '☁️',
    slot: 'rug',
    slotLabel: 'Thảm sàn',
    rarity: 'rare',
    buyPrice: 640,
    requiredLevel: 2,
    friendlinessBonus: 8,
    description: 'Thảm lông trắng kem siêu mềm mịn sưởi ấm đôi bàn chân.'
  },
  // Wall art
  {
    id: 'dec_fuji_art',
    name: 'Tranh núi Phú Sĩ',
    icon: '🗻',
    slot: 'wall',
    slotLabel: 'Tranh treo',
    rarity: 'rare',
    buyPrice: 490,
    requiredLevel: 1,
    friendlinessBonus: 5,
    description: 'Bức tranh phong cảnh núi Phú Sĩ tối giản màu nước pastel.'
  },
  // Window
  {
    id: 'dec_breeze_window',
    name: 'Cửa sổ có rèm bay nhẹ',
    icon: '🪟',
    slot: 'window',
    slotLabel: 'Cửa sổ',
    rarity: 'special',
    buyPrice: 820,
    requiredLevel: 2,
    friendlinessBonus: 10,
    description: 'Rèm voan trắng mỏng khẽ bay theo làn gió nắng ngoài hiên.'
  }
];

export const DEFAULT_PET_ROOM_DECOR: PetRoomDecorState = {
  ownedIds: ['dec_pink_cushion'],
  equippedBySlot: {
    bed: 'dec_pink_cushion',
  },
};

const RAW_PROCESSING_RECIPES: ProcessingRecipe[] = [
  // === 1. LÒ BÁNH & BẾP NẤU (bakery) ===
  {
    id: 'french_fries',
    name: 'Khoai tây chiên',
    icon: '🍟',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'potato', name: 'Khoai tây', icon: '🥔', quantity: 3 }
    ],
    processTime: 25,
    sellPrice: 205,
    xpReward: 40,
    requiredLevel: 1,
    description: 'Giòn rụm thơm ngon, bán lời ~36% so với nguyên liệu gốc.'
  },
  {
    id: 'corn_bread',
    name: 'Bánh mì bắp',
    icon: '🍞',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'corn', name: 'Bắp ngô', icon: '🌽', quantity: 2 },
      { itemType: 'product', itemId: 'Trứng gà', name: 'Trứng gà', icon: '🥚', quantity: 1 }
    ],
    processTime: 25,
    sellPrice: 325,
    xpReward: 55,
    requiredLevel: 2,
    description: 'Ổ bánh mì bắp vàng ươm béo ngậy từ lò bánh nóng hổi (+35%).'
  },
  {
    id: 'sponge_cake',
    name: 'Bánh bông lan',
    icon: '🧁',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'Trứng gà', name: 'Trứng gà', icon: '🥚', quantity: 3 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 40,
    sellPrice: 1730,
    xpReward: 160,
    requiredLevel: 10,
    description: 'Mềm xốp thơm vị trứng gà tươi và sữa béo ngọt ngào (+35%).'
  },
  {
    id: 'butter_cookie',
    name: 'Bánh quy bơ sữa',
    icon: '🍪',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'wheat', name: 'Lúa mì vàng', icon: '🌾', quantity: 2 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 35,
    sellPrice: 3000,
    xpReward: 240,
    requiredLevel: 12,
    description: 'Bánh quy bơ sữa giòn tan thơm nức mũi, lãi +35%!'
  },
  {
    id: 'meat_sandwich',
    name: 'Bánh mì kẹp thịt gà',
    icon: '🥪',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'rice', name: 'Lúa nước', icon: '🌾', quantity: 2 },
      { itemType: 'product', itemId: 'Thịt Gà', name: 'Thịt Gà', icon: '🍗', quantity: 1 },
      { itemType: 'crop', itemId: 'tomato', name: 'Cà chua', icon: '🍅', quantity: 1 }
    ],
    processTime: 30,
    sellPrice: 400,
    xpReward: 75,
    requiredLevel: 3,
    description: 'Bánh mì giòn kẹp Thịt Gà & cà chua tươi mát giàu năng lượng!'
  },
  {
    id: 'grilled_chicken',
    name: 'Gà nướng khoai tây',
    icon: '🍗',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'Thịt Gà', name: 'Thịt Gà', icon: '🍗', quantity: 2 },
      { itemType: 'crop', itemId: 'potato', name: 'Khoai tây', icon: '🥔', quantity: 1 }
    ],
    processTime: 35,
    sellPrice: 480,
    xpReward: 92,
    requiredLevel: 4,
    description: 'Gà quay vàng óng thơm lừng kèm khoai tây nghiền béo bùi.'
  },
  {
    id: 'pork_sausage',
    name: 'Xúc xích heo hun khói',
    icon: '🌭',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'Thịt Heo', name: 'Thịt Heo', icon: '🥩', quantity: 2 },
      { itemType: 'crop', itemId: 'corn', name: 'Bắp ngô', icon: '🌽', quantity: 1 }
    ],
    processTime: 45,
    sellPrice: 920,
    xpReward: 165,
    requiredLevel: 6,
    description: 'Xúc xích làm từ Thịt Heo tươi & bắp ngọt thơm nức!'
  },
  {
    id: 'pork_banh_mi',
    name: 'Bánh mì thịt nướng',
    icon: '🥖',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'Thịt Heo', name: 'Thịt Heo', icon: '🥩', quantity: 1 },
      { itemType: 'product', itemId: 'Thịt Ba Chỉ', name: 'Thịt Ba Chỉ', icon: '🥓', quantity: 1 },
      { itemType: 'crop', itemId: 'rice', name: 'Lúa nước', icon: '🌾', quantity: 2 }
    ],
    processTime: 50,
    sellPrice: 1180,
    xpReward: 195,
    requiredLevel: 7,
    description: 'Đặc sản bánh mì Việt Nam nhân thịt heo & ba chỉ nướng đậm đà!'
  },
  {
    id: 'lamb_stew',
    name: 'Cừu hầm rau củ',
    icon: '🍲',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'Thịt Cừu', name: 'Thịt Cừu', icon: '🍖', quantity: 1 },
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 2 },
      { itemType: 'crop', itemId: 'potato', name: 'Khoai tây', icon: '🥔', quantity: 1 }
    ],
    processTime: 55,
    sellPrice: 950,
    xpReward: 210,
    requiredLevel: 8,
    description: 'Nồi cừu hầm mềm ngọt với cà rốt và khoai tây nông trại.'
  },
  {
    id: 'shaking_beef',
    name: 'Bò lúc lắc',
    icon: '🥩',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'Thịt Bò', name: 'Thịt Bò', icon: '🥩', quantity: 2 },
      { itemType: 'crop', itemId: 'tomato', name: 'Cà chua', icon: '🍅', quantity: 2 },
      { itemType: 'crop', itemId: 'potato', name: 'Khoai tây', icon: '🥔', quantity: 1 }
    ],
    processTime: 65,
    sellPrice: 2450,
    xpReward: 340,
    requiredLevel: 10,
    description: 'Bò lúc lắc mềm mọng áp chảo lửa lớn cùng cà chua & khoai tây!'
  },
  {
    id: 'farm_pizza',
    name: 'Pizza nông trại',
    icon: '🍕',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'tomato', name: 'Cà chua', icon: '🍅', quantity: 2 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 },
      { itemType: 'crop', itemId: 'wheat', name: 'Lúa mì vàng', icon: '🌾', quantity: 2 }
    ],
    processTime: 50,
    sellPrice: 3380,
    xpReward: 280,
    requiredLevel: 12,
    description: 'Pizza phô mai sữa tươi phủ cà chua chín mọng (+35%).'
  },
  {
    id: 'pumpkin_pie',
    name: 'Bánh bí ngô',
    icon: '🥧',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'pumpkin', name: 'Bí ngô khổng lồ', icon: '🎃', quantity: 1 },
      { itemType: 'crop', itemId: 'wheat', name: 'Lúa mì vàng', icon: '🌾', quantity: 1 },
      { itemType: 'product', itemId: 'Trứng gà', name: 'Trứng gà', icon: '🥚', quantity: 1 }
    ],
    processTime: 45,
    sellPrice: 1680,
    xpReward: 195,
    requiredLevel: 12,
    description: 'Bánh bí ngô nướng vàng thơm béo vị thu (+35%).'
  },
  {
    id: 'pumpkin_soup',
    name: 'Súp bí ngô',
    icon: '🍲',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'pumpkin', name: 'Bí ngô khổng lồ', icon: '🎃', quantity: 1 },
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 2 }
    ],
    processTime: 40,
    sellPrice: 905,
    xpReward: 125,
    requiredLevel: 12,
    description: 'Món súp ấm áp giàu dinh dưỡng (+35% giá trị).'
  },
  {
    id: 'seafood_hotpot',
    name: 'Lẩu hải sản',
    icon: '🍲',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'giant_prawn', name: 'Tôm càng xanh', icon: '🦐', quantity: 1 },
      { itemType: 'product', itemId: 'field_crab', name: 'Cua đồng', icon: '🦀', quantity: 1 },
      { itemType: 'product', itemId: 'squid', name: 'Mực ống', icon: '🦑', quantity: 1 },
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 2 }
    ],
    processTime: 70,
    sellPrice: 3340,
    xpReward: 340,
    requiredLevel: 13,
    description: 'Nồi lẩu hải sản nghi ngút khói, giá bán cao hơn +35%!'
  },
  {
    id: 'salmon_sushi',
    name: 'Sushi cá hồi',
    icon: '🍣',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'rice', name: 'Lúa nước', icon: '🌾', quantity: 2 },
      { itemType: 'product', itemId: 'salmon', name: 'Cá hồi', icon: '🐟', quantity: 1 }
    ],
    processTime: 55,
    sellPrice: 2130,
    xpReward: 265,
    requiredLevel: 16,
    description: 'Set sushi cá hồi tươi rói cơm dẻo Nhật Bản (+35%).'
  },
  {
    id: 'koi_sushi',
    name: 'Sushi Cá Koi',
    icon: '🍣',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'koi', name: 'Cá Koi Nhật', icon: '🎏', quantity: 1 }
    ],
    processTime: 65,
    sellPrice: 1280,
    xpReward: 185,
    requiredLevel: 10,
    description: 'Set Sushi cao cấp, giá bán cao hơn bán thô +35%!'
  },
  {
    id: 'dragon_fish_soup',
    name: 'Lẩu Cá rồng kim long',
    icon: '🍲',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'dragon_carp', name: 'Cá rồng kim long', icon: '🐉', quantity: 1 }
    ],
    processTime: 85,
    sellPrice: 3510,
    xpReward: 420,
    requiredLevel: 23,
    description: 'Món thượng hạng của nhà hàng, lời +35% so với bán thô!'
  },
  {
    id: 'ginseng_soup',
    name: 'Súp sâm bổ dưỡng',
    icon: '🥣',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'ginseng', name: 'Sâm Ngọc Linh', icon: '🫚', quantity: 1 },
      { itemType: 'product', itemId: 'Trứng gà', name: 'Trứng gà', icon: '🥚', quantity: 2 }
    ],
    processTime: 80,
    sellPrice: 3940,
    xpReward: 480,
    requiredLevel: 23,
    description: 'Súp sâm Ngọc Linh đại bổ kết hợp trứng gà quê (+35%).'
  },

  // === 2. XƯỞNG NƯỚC ÉP & TRÀ/CÀ PHÊ (juice) ===
  {
    id: 'carrot_juice',
    name: 'Nước ép cà rốt',
    icon: '🧃',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 3 }
    ],
    processTime: 20,
    sellPrice: 102,
    xpReward: 30,
    requiredLevel: 1,
    description: 'Thức uống mát lành tăng 36% giá trị so với bán củ tươi.'
  },
  {
    id: 'carrot_jam',
    name: 'Mứt cà rốt',
    icon: '🫙',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 4 },
      { itemType: 'crop', itemId: 'tomato', name: 'Cà chua', icon: '🍅', quantity: 1 }
    ],
    processTime: 30,
    sellPrice: 325,
    xpReward: 62,
    requiredLevel: 5,
    description: 'Hũ mứt cam óng ánh ngọt dịu (+35%).'
  },
  {
    id: 'watermelon_juice',
    name: 'Nước ép dưa hấu',
    icon: '🍉',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'watermelon', name: 'Dưa hấu', icon: '🍉', quantity: 2 }
    ],
    processTime: 32,
    sellPrice: 970,
    xpReward: 120,
    requiredLevel: 6,
    description: 'Ly nước ép dưa hấu giải nhiệt siêu ngọt mùa hè (+35%)!'
  },
  {
    id: 'strawberry_smoothie',
    name: 'Sinh tố dâu',
    icon: '🥤',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'strawberry', name: 'Dâu tây', icon: '🍓', quantity: 2 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 45,
    sellPrice: 2110,
    xpReward: 195,
    requiredLevel: 10,
    description: 'Sinh tố dâu sữa tươi béo ngậy, lợi nhuận +35%.'
  },
  {
    id: 'grape_jam',
    name: 'Mứt nho tím',
    icon: '🍇',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'grape', name: 'Nho tím', icon: '🍇', quantity: 3 }
    ],
    processTime: 40,
    sellPrice: 1965,
    xpReward: 210,
    requiredLevel: 10,
    description: 'Hũ mứt nho tím thơm lừng phết bánh mì cực ngon (+35%).'
  },
  {
    id: 'pineapple_juice',
    name: 'Nước ép dứa',
    icon: '🍍',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'pineapple', name: 'Dứa (Thơm)', icon: '🍍', quantity: 2 }
    ],
    processTime: 38,
    sellPrice: 1485,
    xpReward: 175,
    requiredLevel: 11,
    description: 'Ly nước ép dứa chua ngọt sảng khoái (+35%).'
  },
  {
    id: 'lavender_tea',
    name: 'Trà hoa oải hương',
    icon: '🫖',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'lavender', name: 'Hoa oải hương', icon: '🪻', quantity: 2 },
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 1 }
    ],
    processTime: 50,
    sellPrice: 3785,
    xpReward: 340,
    requiredLevel: 18,
    description: 'Ấm trà hoa oải hương thơm dịu giúp thư thái tinh thần (+35%).'
  },
  {
    id: 'green_milk_tea',
    name: 'Trà xanh sữa',
    icon: '🧋',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'green_tea', name: 'Trà xanh', icon: '🍵', quantity: 2 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 52,
    sellPrice: 5400,
    xpReward: 420,
    requiredLevel: 19,
    description: 'Ly trà xanh sữa đậm vị trà hòa quyện sữa tươi (+35%).'
  },
  {
    id: 'iced_milk_coffee',
    name: 'Cà phê sữa đá',
    icon: '☕',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'coffee', name: 'Cà phê', icon: '☕', quantity: 2 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 55,
    sellPrice: 5700,
    xpReward: 460,
    requiredLevel: 20,
    description: 'Cà phê sữa đá đậm đà chuẩn vị sáng tỉnh táo (+35%).'
  },

  // === 3. XƯỞNG CHẾ BIẾN HẢI SẢN & ĐỒ KHÔ (seafood) ===
  {
    id: 'carp_cake',
    name: 'Chả cá chép vàng',
    icon: '🍘',
    machine: 'seafood',
    ingredients: [
      { itemType: 'product', itemId: 'carp', name: 'Cá chép vàng', icon: '🐟', quantity: 1 },
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 1 }
    ],
    processTime: 40,
    sellPrice: 318,
    xpReward: 65,
    requiredLevel: 5,
    description: 'Chả cá thơm dai, bán lời ~35% so với bán cá tươi!'
  },
  {
    id: 'dried_fish',
    name: 'Cá khô / Chả cá',
    icon: '🐟',
    machine: 'seafood',
    ingredients: [
      { itemType: 'product', itemId: 'tilapia', name: 'Cá rô phi', icon: '🐠', quantity: 1 },
      { itemType: 'product', itemId: 'snakehead', name: 'Cá lóc', icon: '🐡', quantity: 1 }
    ],
    processTime: 48,
    sellPrice: 1065,
    xpReward: 135,
    requiredLevel: 5,
    description: 'Món cá khô đậm vị phơi nắng giòn thơm (+35%).'
  },
  {
    id: 'grilled_snakehead',
    name: 'Cá lóc nướng trui',
    icon: '🍢',
    machine: 'seafood',
    ingredients: [
      { itemType: 'product', itemId: 'snakehead', name: 'Cá lóc', icon: '🐡', quantity: 1 },
      { itemType: 'crop', itemId: 'tomato', name: 'Cà chua', icon: '🍅', quantity: 1 }
    ],
    processTime: 55,
    sellPrice: 850,
    xpReward: 120,
    requiredLevel: 5,
    description: 'Món đặc sản miền Tây thơm lừng, tăng +35% lợi nhuận!'
  },
  {
    id: 'braised_shrimp',
    name: 'Tôm rim mặn',
    icon: '🦐',
    machine: 'seafood',
    ingredients: [
      { itemType: 'product', itemId: 'giant_prawn', name: 'Tôm càng xanh', icon: '🦐', quantity: 1 },
      { itemType: 'crop', itemId: 'bell_pepper', name: 'Ớt chuông', icon: '🫑', quantity: 2 }
    ],
    processTime: 50,
    sellPrice: 1700,
    xpReward: 185,
    requiredLevel: 8,
    description: 'Tôm càng rim mặn ngọt bóng bẩy cùng ớt chuông (+35%).'
  },
  {
    id: 'butter_squid',
    name: 'Mực nướng bơ',
    icon: '🦑',
    machine: 'seafood',
    ingredients: [
      { itemType: 'product', itemId: 'squid', name: 'Mực ống', icon: '🦑', quantity: 1 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 60,
    sellPrice: 2890,
    xpReward: 270,
    requiredLevel: 13,
    description: 'Mực ống nướng bơ sữa thơm lừng vàng cạnh (+35%).'
  },
  {
    id: 'scallop_onion',
    name: 'Sò điệp nướng mỡ hành',
    icon: '🦪',
    machine: 'seafood',
    ingredients: [
      { itemType: 'product', itemId: 'scallop', name: 'Sò điệp', icon: '🦪', quantity: 1 },
      { itemType: 'crop', itemId: 'onion', name: 'Hành tây', icon: '🧅', quantity: 2 }
    ],
    processTime: 58,
    sellPrice: 2050,
    xpReward: 235,
    requiredLevel: 14,
    description: 'Sò điệp nướng béo ngậy quyện mỡ hành thơm phức (+35%).'
  },
  {
    id: 'canned_tuna',
    name: 'Hộp cá ngừ cao cấp',
    icon: '🥫',
    machine: 'seafood',
    ingredients: [
      { itemType: 'product', itemId: 'tuna', name: 'Cá ngừ', icon: '🐟', quantity: 1 },
      { itemType: 'crop', itemId: 'tomato', name: 'Cà chua', icon: '🍅', quantity: 2 }
    ],
    processTime: 68,
    sellPrice: 2645,
    xpReward: 315,
    requiredLevel: 17,
    description: 'Cá ngừ sốt cà đóng hộp chuẩn xuất khẩu (+35%).'
  },
  {
    id: 'ginseng_powder',
    name: 'Bột nhân sâm',
    icon: '🫙',
    machine: 'seafood',
    ingredients: [
      { itemType: 'crop', itemId: 'ginseng', name: 'Sâm Ngọc Linh', icon: '🫚', quantity: 1 },
      { itemType: 'crop', itemId: 'soybean', name: 'Đậu nành', icon: '🫛', quantity: 1 }
    ],
    processTime: 85,
    sellPrice: 5965,
    xpReward: 540,
    requiredLevel: 23,
    description: 'Bột nhân sâm tinh chế quý hiếm, giá trị cực cao (+35%).'
  },

  // === 4. XƯỞNG THỦ CÔNG & QUÀ TẶNG (craft) ===
  {
    id: 'feather_pillow',
    name: 'Gối lông vũ',
    icon: '🛏️',
    machine: 'craft',
    ingredients: [
      { itemType: 'product', itemId: 'Lông ngỗng trắng', name: 'Lông ngỗng trắng', icon: '🪶', quantity: 1 },
      { itemType: 'product', itemId: 'Lông thỏ may mắn', name: 'Lông thỏ may mắn', icon: '🍀', quantity: 1 }
    ],
    processTime: 42,
    sellPrice: 548,
    xpReward: 115,
    requiredLevel: 4,
    description: 'Chiếc gối êm ái như mây khâu từ lông ngỗng và lông thỏ (+35%).'
  },
  {
    id: 'sunflower_bouquet',
    name: 'Bó hoa hướng dương',
    icon: '💐',
    machine: 'craft',
    ingredients: [
      { itemType: 'crop', itemId: 'sunflower', name: 'Hoa hướng dương', icon: '🌻', quantity: 3 }
    ],
    processTime: 38,
    sellPrice: 1580,
    xpReward: 180,
    requiredLevel: 7,
    description: 'Bó hoa hướng dương gói giấy kraft ấm áp tặng người thân (+35%).'
  },
  {
    id: 'wool_scarf',
    name: 'Khăn len',
    icon: '🧣',
    machine: 'craft',
    ingredients: [
      { itemType: 'product', itemId: 'Lông cừu', name: 'Lông cừu', icon: '🧶', quantity: 2 }
    ],
    processTime: 48,
    sellPrice: 1675,
    xpReward: 195,
    requiredLevel: 8,
    description: 'Chiếc khăn len đan tay mềm mịn ấm áp từ đàn cừu trắng (+35%).'
  },
  {
    id: 'lavender_oil',
    name: 'Tinh dầu oải hương',
    icon: '🧴',
    machine: 'craft',
    ingredients: [
      { itemType: 'crop', itemId: 'lavender', name: 'Hoa oải hương', icon: '🪻', quantity: 3 }
    ],
    processTime: 65,
    sellPrice: 5630,
    xpReward: 465,
    requiredLevel: 18,
    description: 'Lọ tinh dầu hoa oải hương nguyên chất thư giãn tuyệt vời (+35%).'
  },
  {
    id: 'blue_rose_bouquet',
    name: 'Bó hoa hồng xanh',
    icon: '💠',
    machine: 'craft',
    ingredients: [
      { itemType: 'crop', itemId: 'blue_rose', name: 'Hoa hồng xanh', icon: '💠', quantity: 3 }
    ],
    processTime: 70,
    sellPrice: 7370,
    xpReward: 560,
    requiredLevel: 22,
    description: 'Bó hoa hồng xanh kiêu sa độc nhất vô nhị (+35%).'
  },
  {
    id: 'pearl_necklace',
    name: 'Vòng cổ ngọc trai',
    icon: '📿',
    machine: 'craft',
    ingredients: [
      { itemType: 'product', itemId: 'deep_pearl', name: 'Ngọc trai biển sâu', icon: '🦪', quantity: 1 },
      { itemType: 'crop', itemId: 'snow_lotus', name: 'Hoa sen tuyết', icon: '🪷', quantity: 1 }
    ],
    processTime: 95,
    sellPrice: 10870,
    xpReward: 820,
    requiredLevel: 27,
    description: 'Trang sức hoàng gia đính ngọc trai & sen tuyết cực phẩm (+35%)!'
  }
];

// Auto-enforce balanced factory profit margin: ALWAYS 1.50x - 1.90x raw ingredient cost (before +20% 3★ bonus)
const RAW_INGREDIENT_PRICE_MAP: Record<string, number> = {};
CROPS_CONFIG.forEach(c => { RAW_INGREDIENT_PRICE_MAP[c.id] = c.sellPrice; });
ANIMALS_CONFIG.forEach(a => { RAW_INGREDIENT_PRICE_MAP[a.produceName] = a.produceSellPrice; });
Object.entries(ANIMAL_MEAT_PRICE_MAP).forEach(([k, v]) => { RAW_INGREDIENT_PRICE_MAP[k] = v.price; });
FISH_CONFIG.forEach(f => { RAW_INGREDIENT_PRICE_MAP[f.id] = f.sellPrice; });

export const PROCESSING_RECIPES: ProcessingRecipe[] = RAW_PROCESSING_RECIPES.map(recipe => {
  const meta = buildDefaultStepsForRecipe(recipe);
  let rawCost = 0;
  for (const ing of recipe.ingredients) {
    const unit = RAW_INGREDIENT_PRICE_MAP[ing.itemId] ?? RAW_INGREDIENT_PRICE_MAP[ing.name] ?? 0;
    rawCost += unit * ing.quantity;
  }
  const targetMult = recipe.requiredLevel >= 16 ? 1.8 : recipe.requiredLevel >= 8 ? 1.65 : 1.55;
  const minSell = Math.ceil((rawCost * 1.45) / 5) * 5;
  const targetSell = Math.ceil((rawCost * targetMult) / 5) * 5;
  const maxSell = Math.floor((rawCost * 1.95) / 5) * 5;
  const balancedSellPrice =
    rawCost > 0
      ? Math.max(minSell, Math.min(maxSell, targetSell))
      : recipe.sellPrice;
  return {
    ...recipe,
    craftTime: recipe.craftTime ?? getBalancedRecipeCraftTimeSec(recipe),
    sellPrice: balancedSellPrice,
    craftGroup: recipe.craftGroup ?? meta.craftGroup,
    steps: recipe.steps && recipe.steps.length > 0 ? recipe.steps : meta.steps,
  };
});

export interface SoilTierConfig {
  id: SoilTier;
  level: number; // 1..5
  name: string;
  timeMultiplier: number; // 1.0 -> 0.50
  xpMultiplier: number;   // 1.0 -> 1.60
  yieldBonus: number;     // extra yield units on harvest
  upgradeCoins: number;
  upgradeGems: number;
  badgeColor: string;
  description: string;
}

export const SOIL_TIER_ORDER: SoilTier[] = ['normal', 'red', 'black', 'jade', 'celestial'];

export const SOIL_TIERS_CONFIG: Record<SoilTier, SoilTierConfig> = {
  normal: {
    id: 'normal',
    level: 1,
    name: 'Đất Thường',
    timeMultiplier: 1.0,
    xpMultiplier: 1.0,
    yieldBonus: 0,
    upgradeCoins: 0,
    upgradeGems: 0,
    badgeColor: '#92400e',
    description: 'Trồng cây Cấp 1 · Tốc độ mặc định.',
  },
  red: {
    id: 'red',
    level: 2,
    name: 'Đất Đỏ',
    timeMultiplier: 0.85,
    xpMultiplier: 1.1,
    yieldBonus: 0,
    upgradeCoins: 1800,
    upgradeGems: 5,
    badgeColor: '#b91c1c',
    description: 'Trồng cây ≤ Cấp 2 · Giảm 15% thời gian · +10% XP.',
  },
  black: {
    id: 'black',
    level: 3,
    name: 'Đất Đen',
    timeMultiplier: 0.72,
    xpMultiplier: 1.25,
    yieldBonus: 1,
    upgradeCoins: 5500,
    upgradeGems: 15,
    badgeColor: '#1f2937',
    description: 'Trồng cây ≤ Cấp 3 · Giảm 28% thời gian · +25% XP · +1 sản lượng.',
  },
  jade: {
    id: 'jade',
    level: 4,
    name: 'Đất Ngọc Lam',
    timeMultiplier: 0.6,
    xpMultiplier: 1.4,
    yieldBonus: 1,
    upgradeCoins: 14000,
    upgradeGems: 35,
    badgeColor: '#0d9488',
    description: 'Trồng cây ≤ Cấp 4 · Giảm 40% thời gian · +40% XP · +1 sản lượng.',
  },
  celestial: {
    id: 'celestial',
    level: 5,
    name: 'Đất Thiên Hà',
    timeMultiplier: 0.5,
    xpMultiplier: 1.6,
    yieldBonus: 2,
    upgradeCoins: 32000,
    upgradeGems: 75,
    badgeColor: '#7c3aed',
    description: 'Trồng mọi cây (Cấp 5) · Giảm 50% thời gian · +60% XP · +2 sản lượng.',
  },
};

export function normalizeSoilTier(tier?: string | null): SoilTier {
  if (tier && tier in SOIL_TIERS_CONFIG) {
    return tier as SoilTier;
  }
  return 'normal';
}

export function getSoilTierLevel(tier?: SoilTier): number {
  return SOIL_TIERS_CONFIG[normalizeSoilTier(tier)].level;
}

export function getNextSoilTier(tier?: SoilTier): SoilTier | null {
  const safeTier = normalizeSoilTier(tier);
  const idx = SOIL_TIER_ORDER.indexOf(safeTier);
  return idx >= 0 && idx < SOIL_TIER_ORDER.length - 1 ? SOIL_TIER_ORDER[idx + 1] : null;
}

export function getSoilTierByLevel(level: number): SoilTierConfig {
  const clamped = Math.max(1, Math.min(SOIL_TIER_ORDER.length, Math.round(level)));
  return SOIL_TIERS_CONFIG[SOIL_TIER_ORDER[clamped - 1]];
}

export function getEffectiveGrowthTime(
  baseTime: number,
  tier?: SoilTier,
  requiredSoilLevel: number = 1
): number {
  const cfg = SOIL_TIERS_CONFIG[normalizeSoilTier(tier)];
  const reqLevel = Math.max(1, Math.min(5, requiredSoilLevel));
  // Bonus: every soil level above the crop's required level cuts an extra 13% growth time
  const levelDiff = Math.max(0, cfg.level - reqLevel);
  const bonusMultiplier = levelDiff > 0 ? Math.pow(0.87, levelDiff) : 1;
  const minFloor = Math.max(5, Math.round(baseTime * 0.25));
  return Math.max(minFloor, Math.round(baseTime * cfg.timeMultiplier * bonusMultiplier));
}

export const CARE_ALL_COOLDOWN_SEC = 15;

export interface DailyRewardConfig {
  day: number;
  coins: number;
  gems: number;
  xp?: number;
  feedId?: string;
  feedQty?: number;
  feedLabel?: string;
  exclusivePetId?: string;
  isMilestone?: boolean;
  label: string;
  icon: string;
}

export const DAILY_CHECKIN_REWARDS: DailyRewardConfig[] = [
  { day: 1, coins: 120, gems: 0, xp: 30, label: '+120🪙 · +30 XP', icon: '🪙' },
  { day: 2, coins: 0, gems: 5, xp: 35, feedId: 'poultry_feed', feedQty: 2, feedLabel: 'Cám gà', label: '+5💎 · +2 Cám', icon: '💎' },
  { day: 3, coins: 220, gems: 0, xp: 50, label: '+220🪙 · +50 XP', icon: '💰' },
  { day: 4, coins: 180, gems: 5, xp: 55, feedId: 'fish_pellet', feedQty: 2, feedLabel: 'Cám cá', label: '+180🪙 · +5💎', icon: '🎁' },
  { day: 5, coins: 320, gems: 0, xp: 80, feedId: 'grass_carrot', feedQty: 2, feedLabel: 'Cỏ & cà rốt', label: '+320🪙 · +80 XP', icon: '🧺' },
  { day: 6, coins: 0, gems: 12, xp: 90, feedId: 'premium_bait', feedQty: 2, feedLabel: 'Mồi xịn', label: '+12💎 · +2 Mồi', icon: '🎣' },
  { day: 7, coins: 600, gems: 20, xp: 150, isMilestone: true, label: 'Rương Hiếm: +600🪙 · +20💎', icon: '👑' },
  { day: 8, coins: 260, gems: 0, xp: 80, feedId: 'pig_feed', feedQty: 2, feedLabel: 'Cám heo', label: '+260🪙 · +2 Cám', icon: '🪙' },
  { day: 9, coins: 0, gems: 8, xp: 90, label: '+8💎 · +90 XP', icon: '💎' },
  { day: 10, coins: 400, gems: 0, xp: 110, feedId: 'premium_bait', feedQty: 2, feedLabel: 'Mồi xịn', label: '+400🪙 · +2 Mồi', icon: '💰' },
  { day: 11, coins: 300, gems: 8, xp: 120, label: '+300🪙 · +8💎', icon: '🎁' },
  { day: 12, coins: 500, gems: 0, xp: 140, feedId: 'pet_chicken_leg', feedQty: 2, feedLabel: 'Đùi gà Pet', label: '+500🪙 · +2 Đùi gà', icon: '🍗' },
  { day: 13, coins: 0, gems: 16, xp: 160, label: '+16💎 · +160 XP', icon: '✨' },
  { day: 14, coins: 1000, gems: 30, xp: 260, exclusivePetId: 'mini_unicorn', isMilestone: true, label: 'Kỳ Lân Mini + 1000🪙 · 30💎', icon: '🦄' },
];

export const COLLECTION_MILESTONES: Array<{ percent: 25 | 50 | 75 | 100; rewardGems: number; label: string }> = [
  { percent: 25, rewardGems: 5, label: 'Mốc 25%' },
  { percent: 50, rewardGems: 10, label: 'Mốc 50%' },
  { percent: 75, rewardGems: 18, label: 'Mốc 75%' },
  { percent: 100, rewardGems: 35, label: 'Hoàn tất 100%' },
];

export interface BarnZoneConfig {
  id: 'poultry' | 'rabbit' | 'pig' | 'livestock';
  label: string;
  shortLabel: string;
  icon: string;
  animalIds: string[];
  feedId: 'poultry_feed' | 'grass_carrot' | 'pig_feed';
  subtitle: string;
}

export const BARN_ZONES_CONFIG: BarnZoneConfig[] = [
  {
    id: 'poultry',
    label: 'Chuồng Gia Cầm',
    shortLabel: 'Gia cầm',
    icon: '🐔',
    animalIds: ['chicken', 'bantam', 'black_chicken', 'duck', 'goose', 'mallard_duck'],
    feedId: 'poultry_feed',
    subtitle: 'Gà vàng · Gà tre · Gà ác · Vịt bầu · Ngỗng · Vịt trời',
  },
  {
    id: 'rabbit',
    label: 'Chuồng Thỏ',
    shortLabel: 'Thỏ',
    icon: '🐰',
    animalIds: ['rabbit', 'lop_rabbit', 'brown_rabbit', 'dutch_rabbit', 'angora_rabbit', 'snow_rabbit'],
    feedId: 'grass_carrot',
    subtitle: 'Thỏ trắng · Tai cụp · Nâu · Dutch · Angora · Thỏ tuyết',
  },
  {
    id: 'pig',
    label: 'Chuồng Heo',
    shortLabel: 'Heo',
    icon: '🐷',
    animalIds: ['pig', 'mini_boar', 'spotted_pig', 'black_pig', 'golden_pig', 'jade_pig'],
    feedId: 'pig_feed',
    subtitle: 'Heo hồng · Rừng mini · Đốm · Mọi · Vàng · Bạch ngọc',
  },
  {
    id: 'livestock',
    label: 'Đồng Cỏ Gia Súc',
    shortLabel: 'Bò & Cừu',
    icon: '🐄',
    animalIds: ['sheep', 'cow', 'golden_cow', 'valais_sheep', 'mountain_goat', 'highland_cow'],
    feedId: 'grass_carrot',
    subtitle: 'Cừu trắng · Cừu đen · Dê núi · Bò Hà Lan · Bò vàng · Highland',
  },
];

export function getBarnZoneForAnimal(animalId: string): 'poultry' | 'rabbit' | 'pig' | 'livestock' {
  if (
    [
      'rabbit',
      'lop_rabbit',
      'brown_rabbit',
      'dutch_rabbit',
      'angora_rabbit',
      'snow_rabbit',
      'strawberry_rabbit',
      'latte_rabbit',
      'moon_rabbit',
    ].includes(animalId)
  ) {
    return 'rabbit';
  }
  if (
    [
      'pig',
      'mini_boar',
      'spotted_pig',
      'black_pig',
      'golden_pig',
      'jade_pig',
      'watermelon_pig',
      'gold_black_pig',
      'crystal_pig',
    ].includes(animalId)
  ) {
    return 'pig';
  }
  if (
    [
      'sheep',
      'cow',
      'golden_cow',
      'valais_sheep',
      'mountain_goat',
      'highland_cow',
      'cloud_sheep',
      'snow_goat',
      'caramel_cow',
      'starry_cow',
    ].includes(animalId)
  ) {
    return 'livestock';
  }
  return 'poultry';
}
export interface LivestockBreedRecipe {
  resultId: string;
  zoneId: 'poultry' | 'rabbit' | 'pig' | 'livestock';
  parentA: string;
  parentB: string;
  chancePct: number; // % thành công
  coopFriendOnly: boolean; // true = chỉ lai được với bạn bè
}

export const LIVESTOCK_BREED_RECIPES: LivestockBreedRecipe[] = [
  // 10 loài hiếm tự lai tại chuồng nhà
  { resultId: 'rainbow_pheasant', zoneId: 'poultry', parentA: 'bantam', parentB: 'mallard_duck', chancePct: 18, coopFriendOnly: false },
  { resultId: 'swan_goose', zoneId: 'poultry', parentA: 'goose', parentB: 'duck', chancePct: 15, coopFriendOnly: false },
  { resultId: 'phoenix_chicken', zoneId: 'poultry', parentA: 'black_chicken', parentB: 'chicken', chancePct: 12, coopFriendOnly: false },

  { resultId: 'strawberry_rabbit', zoneId: 'rabbit', parentA: 'rabbit', parentB: 'dutch_rabbit', chancePct: 18, coopFriendOnly: false },
  { resultId: 'latte_rabbit', zoneId: 'rabbit', parentA: 'brown_rabbit', parentB: 'lop_rabbit', chancePct: 15, coopFriendOnly: false },

  { resultId: 'watermelon_pig', zoneId: 'pig', parentA: 'pig', parentB: 'mini_boar', chancePct: 18, coopFriendOnly: false },
  { resultId: 'gold_black_pig', zoneId: 'pig', parentA: 'spotted_pig', parentB: 'golden_pig', chancePct: 12, coopFriendOnly: false },

  { resultId: 'cloud_sheep', zoneId: 'livestock', parentA: 'sheep', parentB: 'valais_sheep', chancePct: 16, coopFriendOnly: false },
  { resultId: 'snow_goat', zoneId: 'livestock', parentA: 'mountain_goat', parentB: 'cow', chancePct: 14, coopFriendOnly: false },
  { resultId: 'caramel_cow', zoneId: 'livestock', parentA: 'golden_cow', parentB: 'highland_cow', chancePct: 12, coopFriendOnly: false },

  // 4 loài huyền thoại — CHỈ lai được với bạn bè
  { resultId: 'white_peacock', zoneId: 'poultry', parentA: 'goose', parentB: 'black_chicken', chancePct: 5, coopFriendOnly: true },
  { resultId: 'moon_rabbit', zoneId: 'rabbit', parentA: 'snow_rabbit', parentB: 'angora_rabbit', chancePct: 5, coopFriendOnly: true },
  { resultId: 'crystal_pig', zoneId: 'pig', parentA: 'jade_pig', parentB: 'golden_pig', chancePct: 4, coopFriendOnly: true },
  { resultId: 'starry_cow', zoneId: 'livestock', parentA: 'highland_cow', parentB: 'golden_cow', chancePct: 3, coopFriendOnly: true },
];

export function rollLivestockBreedResult(
  parentAId: string,
  parentBId: string,
  isFriendCoop: boolean
): string | null {
  const matched = LIVESTOCK_BREED_RECIPES.find(r => {
    const pairMatch =
      (r.parentA === parentAId && r.parentB === parentBId) ||
      (r.parentA === parentBId && r.parentB === parentAId);
    if (!pairMatch) return false;
    if (r.coopFriendOnly && !isFriendCoop) return false;
    return true;
  });
  if (!matched) return null;
  return Math.random() * 100 < matched.chancePct ? matched.resultId : null;
}
export const BARN_CAPACITY_TIERS: Array<{
  level: 1 | 2 | 3;
  capacity: number;
  upgradeCoins: number;
}> = [
  { level: 1, capacity: 6, upgradeCoins: 0 },
  { level: 2, capacity: 9, upgradeCoins: 1200 },
  { level: 3, capacity: 12, upgradeCoins: 3000 },
];

export function getBarnCapacityForLevel(level: number): number {
  const clamped = Math.min(3, Math.max(1, Math.floor(level || 1)));
  return BARN_CAPACITY_TIERS.find(t => t.level === clamped)?.capacity ?? 6;
}

// === RARE ANIMAL VARIANTS & BREEDING SYSTEM ===
export type AnimalVariantRarityKey = 'common' | 'uncommon' | 'rare' | 'mythic';

export interface AnimalVariantConfig {
  id: string;
  zoneId: 'poultry' | 'rabbit' | 'pig' | 'livestock';
  baseAnimalId: string;
  name: string;
  rarity: AnimalVariantRarityKey;
  sellMultiplier: number;
  cssFilter: string;
  glowColor?: string;
  description: string;
}

export const BARN_BREED_CONFIG: Record<
  'poultry' | 'rabbit' | 'pig' | 'livestock',
  {
    feeCoins: number;
    durationMinutes: number;
    feedId: 'poultry_feed' | 'grass_carrot' | 'pig_feed';
    maxPerDay: number;
    codexRewardCoins: number;
    codexRewardGems: number;
  }
> = {
  poultry: {
    feeCoins: 100,
    durationMinutes: 15,
    feedId: 'poultry_feed',
    maxPerDay: 2,
    codexRewardCoins: 400,
    codexRewardGems: 8,
  },
  rabbit: {
    feeCoins: 150,
    durationMinutes: 18,
    feedId: 'grass_carrot',
    maxPerDay: 2,
    codexRewardCoins: 550,
    codexRewardGems: 10,
  },
  pig: {
    feeCoins: 220,
    durationMinutes: 24,
    feedId: 'pig_feed',
    maxPerDay: 2,
    codexRewardCoins: 750,
    codexRewardGems: 12,
  },
  livestock: {
    feeCoins: 300,
    durationMinutes: 30,
    feedId: 'grass_carrot',
    maxPerDay: 2,
    codexRewardCoins: 1000,
    codexRewardGems: 15,
  },
};

export const ANIMAL_VARIANTS_CONFIG: AnimalVariantConfig[] = [
  // Poultry (Gà / Vịt)
  {
    id: 'poultry_white',
    zoneId: 'poultry',
    baseAnimalId: 'chicken',
    name: 'Gà Trắng',
    rarity: 'common',
    sellMultiplier: 1.0,
    cssFilter: 'none',
    description: 'Giống gà khỏe mạnh, quen thuộc trong chuồng.',
  },
  {
    id: 'poultry_apricot',
    zoneId: 'poultry',
    baseAnimalId: 'bantam',
    name: 'Gà Lông Mơ',
    rarity: 'uncommon',
    sellMultiplier: 1.3,
    cssFilter: 'hue-rotate(10deg) saturate(1.32) brightness(1.05)',
    glowColor: 'rgba(251, 191, 36, 0.35)',
    description: 'Bộ lông óng ánh sắc mơ chín dịu dàng.',
  },
  {
    id: 'poultry_golden',
    zoneId: 'poultry',
    baseAnimalId: 'chicken',
    name: 'Gà Hoàng Kim',
    rarity: 'rare',
    sellMultiplier: 1.8,
    cssFilter: 'sepia(0.55) saturate(2.1) hue-rotate(8deg) brightness(1.08)',
    glowColor: 'rgba(250, 204, 21, 0.55)',
    description: 'Hiếm gặp! Lông ánh vàng rực rỡ mang lại may mắn.',
  },
  {
    id: 'poultry_phoenix',
    zoneId: 'poultry',
    baseAnimalId: 'bantam',
    name: 'Phượng Hoàng Nhỏ',
    rarity: 'mythic',
    sellMultiplier: 2.5,
    cssFilter: 'hue-rotate(-28deg) saturate(2.2) brightness(1.12)',
    glowColor: 'rgba(251, 113, 133, 0.6)',
    description: 'Huyền thoại chuồng gia cầm, lấp lánh ánh lửa hồng!',
  },

  // Rabbit (Thỏ)
  {
    id: 'rabbit_white',
    zoneId: 'rabbit',
    baseAnimalId: 'rabbit',
    name: 'Thỏ Trắng',
    rarity: 'common',
    sellMultiplier: 1.0,
    cssFilter: 'none',
    description: 'Bé thỏ trắng muốt hiền lành đáng yêu.',
  },
  {
    id: 'rabbit_lop_grey',
    zoneId: 'rabbit',
    baseAnimalId: 'lop_rabbit',
    name: 'Thỏ Xám Tai Cụp',
    rarity: 'uncommon',
    sellMultiplier: 1.3,
    cssFilter: 'contrast(1.06) brightness(0.98)',
    glowColor: 'rgba(148, 163, 184, 0.35)',
    description: 'Đôi tai cụp mềm mại, rất thích ăn cà rốt.',
  },
  {
    id: 'rabbit_meteor',
    zoneId: 'rabbit',
    baseAnimalId: 'rabbit',
    name: 'Thỏ Sao Băng',
    rarity: 'rare',
    sellMultiplier: 1.8,
    cssFilter: 'hue-rotate(190deg) saturate(1.55) brightness(1.08)',
    glowColor: 'rgba(56, 189, 248, 0.55)',
    description: 'Bộ lông ánh xanh trời như vệt sao băng đêm.',
  },
  {
    id: 'rabbit_moon',
    zoneId: 'rabbit',
    baseAnimalId: 'lop_rabbit',
    name: 'Thỏ Ngọc Cung Trăng',
    rarity: 'mythic',
    sellMultiplier: 2.5,
    cssFilter: 'hue-rotate(235deg) saturate(1.45) brightness(1.15)',
    glowColor: 'rgba(196, 181, 253, 0.65)',
    description: 'Thần thoại cung trăng, tỏa hào quang tím bạc dịu mắt!',
  },

  // Pig (Heo)
  {
    id: 'pig_pink',
    zoneId: 'pig',
    baseAnimalId: 'pig',
    name: 'Heo Hồng',
    rarity: 'common',
    sellMultiplier: 1.0,
    cssFilter: 'none',
    description: 'Bé heo hồng tròn trịa vui tính.',
  },
  {
    id: 'pig_spotted',
    zoneId: 'pig',
    baseAnimalId: 'mini_boar',
    name: 'Heo Đốm Đen',
    rarity: 'uncommon',
    sellMultiplier: 1.3,
    cssFilter: 'contrast(1.12) saturate(0.75) brightness(0.96)',
    glowColor: 'rgba(168, 162, 158, 0.38)',
    description: 'Chú heo lém lỉnh với hoa văn đốm cá tính.',
  },
  {
    id: 'pig_golden',
    zoneId: 'pig',
    baseAnimalId: 'pig',
    name: 'Heo Vàng May Mắn',
    rarity: 'rare',
    sellMultiplier: 1.8,
    cssFilter: 'sepia(0.55) saturate(2.05) hue-rotate(12deg) brightness(1.08)',
    glowColor: 'rgba(250, 204, 21, 0.58)',
    description: 'Heo tài lộc hiếm có, xuất chuồng lãi cực lớn!',
  },
  {
    id: 'pig_angel',
    zoneId: 'pig',
    baseAnimalId: 'pig',
    name: 'Heo Thiên Thần',
    rarity: 'mythic',
    sellMultiplier: 2.5,
    cssFilter: 'hue-rotate(245deg) saturate(1.3) brightness(1.16)',
    glowColor: 'rgba(244, 114, 182, 0.62)',
    description: 'Biến thể thần thoại phát sáng hồng tím ngọt ngào!',
  },

  // Livestock (Bò / Cừu)
  {
    id: 'livestock_cow',
    zoneId: 'livestock',
    baseAnimalId: 'cow',
    name: 'Bò Sữa',
    rarity: 'common',
    sellMultiplier: 1.0,
    cssFilter: 'none',
    description: 'Bò sữa khỏe mạnh trên đồng cỏ xanh.',
  },
  {
    id: 'livestock_brown',
    zoneId: 'livestock',
    baseAnimalId: 'cow',
    name: 'Bò Nâu',
    rarity: 'uncommon',
    sellMultiplier: 1.3,
    cssFilter: 'sepia(0.45) saturate(1.35) brightness(0.94)',
    glowColor: 'rgba(217, 119, 6, 0.35)',
    description: 'Bộ lông nâu hạt dẻ ấm áp, năng suất tốt.',
  },
  {
    id: 'livestock_strawberry',
    zoneId: 'livestock',
    baseAnimalId: 'golden_cow',
    name: 'Bò Sữa Dâu',
    rarity: 'rare',
    sellMultiplier: 1.8,
    cssFilter: 'hue-rotate(-40deg) saturate(1.65) brightness(1.08)',
    glowColor: 'rgba(244, 114, 182, 0.55)',
    description: 'Sắc lông hồng dâu cực hiếm, giá trị xuất chuồng cao!',
  },
  {
    id: 'livestock_rainbow',
    zoneId: 'livestock',
    baseAnimalId: 'golden_cow',
    name: 'Bò Cầu Vồng',
    rarity: 'mythic',
    sellMultiplier: 2.5,
    cssFilter: 'hue-rotate(130deg) saturate(1.9) brightness(1.12)',
    glowColor: 'rgba(52, 211, 153, 0.62)',
    description: 'Thần thoại đồng cỏ, ánh màu cầu vồng rực rỡ!',
  },
];

export function getAnimalVariant(variantId?: string | null): AnimalVariantConfig | null {
  if (!variantId) return null;
  return ANIMAL_VARIANTS_CONFIG.find(v => v.id === variantId) ?? null;
}

export function getAnimalVariantsForZone(
  zoneId: 'poultry' | 'rabbit' | 'pig' | 'livestock'
): AnimalVariantConfig[] {
  return ANIMAL_VARIANTS_CONFIG.filter(v => v.zoneId === zoneId);
}

export function getAnimalVariantRarityMeta(rarity: AnimalVariantRarityKey): {
  label: string;
  badgeClass: string;
  borderClass: string;
  showCrown: boolean;
  rateLabel: string;
} {
  switch (rarity) {
    case 'mythic':
      return {
        label: 'Thần Thoại',
        badgeClass: 'bg-gradient-to-r from-fuchsia-500 to-amber-400 text-white border-fuchsia-800',
        borderClass: 'border-fuchsia-400 bg-gradient-to-b from-fuchsia-50 to-amber-50',
        showCrown: true,
        rateLabel: '1%',
      };
    case 'rare':
      return {
        label: 'Hiếm',
        badgeClass: 'bg-amber-400 text-amber-950 border-amber-700',
        borderClass: 'border-amber-400 bg-amber-50',
        showCrown: true,
        rateLabel: '7%',
      };
    case 'uncommon':
      return {
        label: 'Khá',
        badgeClass: 'bg-sky-100 text-sky-900 border-sky-400',
        borderClass: 'border-sky-300 bg-sky-50/70',
        showCrown: false,
        rateLabel: '22%',
      };
    case 'common':
    default:
      return {
        label: 'Thường',
        badgeClass: 'bg-stone-100 text-stone-700 border-stone-300',
        borderClass: 'border-stone-300 bg-white',
        showCrown: false,
        rateLabel: '70%',
      };
  }
}

export function rollAnimalVariant(
  zoneId: 'poultry' | 'rabbit' | 'pig' | 'livestock',
  hasRareParent: boolean
): AnimalVariantConfig {
  const pool = getAnimalVariantsForZone(zoneId);
  const r = Math.random() * 100;
  // Standard: 70% common / 22% uncommon / 7% rare / 1% mythic
  // Boosted if 1+ parent is rare/mythic: 54% common / 28% uncommon / 14% rare / 4% mythic
  let targetRarity: AnimalVariantRarityKey = 'common';
  if (hasRareParent) {
    if (r < 4) targetRarity = 'mythic';
    else if (r < 18) targetRarity = 'rare';
    else if (r < 46) targetRarity = 'uncommon';
    else targetRarity = 'common';
  } else {
    if (r < 1) targetRarity = 'mythic';
    else if (r < 8) targetRarity = 'rare';
    else if (r < 30) targetRarity = 'uncommon';
    else targetRarity = 'common';
  }
  return pool.find(v => v.rarity === targetRarity) ?? pool[0];
}

export const FEEDS_CONFIG: Array<{
  id: 'poultry_feed' | 'grass_carrot' | 'pig_feed' | 'fish_pellet' | 'golden_fish_feed' | 'premium_bait' | 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate';
  name: string;
  shortName: string;
  icon: string;
  rarity: Rarity;
  category: 'animal' | 'fish' | 'pet';
  targetLabel: string;
  priceCoins: number;
  packSize: number;
  priceGems: number;
  gemPackSize: number;
  guardHours?: number;
  xpBonus?: number;
  craftOnly?: boolean;
  description: string;
}> = [
  {
    id: 'poultry_feed',
    name: 'Thóc / Cám gia cầm',
    shortName: 'Thóc gia cầm',
    icon: '🌾',
    rarity: 'common',
    category: 'animal',
    targetLabel: 'Gà mái · Gà tre · Vịt bầu',
    priceCoins: 45,
    packSize: 5,
    priceGems: 3,
    gemPackSize: 25,
    description: 'Hạt thóc vàng thơm giúp gia cầm đẻ trứng đều đặn.',
  },
  {
    id: 'grass_carrot',
    name: 'Cỏ tươi / Cà rốt',
    shortName: 'Cỏ & Cà rốt',
    icon: '🥕',
    rarity: 'common',
    category: 'animal',
    targetLabel: 'Thỏ · Bò sữa · Cừu trắng',
    priceCoins: 65,
    packSize: 5,
    priceGems: 4,
    gemPackSize: 25,
    description: 'Bó cỏ non xanh mướt trộn cà rốt giòn ngọt giàu dinh dưỡng.',
  },
  {
    id: 'pig_feed',
    name: 'Cám heo dinh dưỡng',
    shortName: 'Cám heo',
    icon: '🥣',
    rarity: 'rare',
    category: 'animal',
    targetLabel: 'Heo hồng · Heo rừng',
    priceCoins: 85,
    packSize: 5,
    priceGems: 5,
    gemPackSize: 25,
    description: 'Cám trộn khoáng chất giúp heo mau lớn và cho Thịt Ba Chỉ thượng hạng.',
  },
  {
    id: 'fish_pellet',
    name: 'Cám cá cơ bản',
    shortName: 'Cám cá viên',
    icon: '🫧',
    rarity: 'common',
    category: 'fish',
    targetLabel: 'Tất cả cá & Rùa vàng',
    priceCoins: 85, // ~1.5x backup price vs self-milling at Xưởng Thức Ăn
    packSize: 5,
    priceGems: 4,
    gemPackSize: 25,
    description: 'Bán phòng kẹt khi hết nông sản — tự xay tại Xưởng Thức Ăn lời hơn & nhiều XP hơn!',
  },
  {
    id: 'golden_fish_feed',
    name: 'Cám cá Vàng cao cấp',
    shortName: 'Cám cá vàng',
    icon: '✨',
    rarity: 'special',
    category: 'fish',
    targetLabel: 'Toàn bộ cá trong Ao (tự xay)',
    priceCoins: 0,
    packSize: 1,
    priceGems: 0,
    gemPackSize: 1,
    craftOnly: true,
    xpBonus: 12,
    description: 'Tự xay tại Xưởng Thức Ăn: cá lớn nhanh +20%, +12 XP & tăng nhẹ tỉ lệ cá hiếm trong 2 giờ!',
  },
  {
    id: 'premium_bait',
    name: 'Mồi câu cao cấp',
    shortName: 'Mồi cao cấp',
    icon: '🦐',
    rarity: 'rare',
    category: 'fish',
    targetLabel: 'Mini-game Câu cá & Kho báu',
    priceCoins: 180,
    packSize: 3,
    priceGems: 4,
    gemPackSize: 10,
    description: 'Tăng mạnh tỷ lệ câu trúng cá hiếm (Koi, Cá rồng, Rùa vàng), rương báu và đồ trang trí hồ!',
  },
  {
    id: 'pet_bone',
    name: 'Xương gặm giòn',
    shortName: 'Xương gặm',
    icon: '🦴',
    rarity: 'common',
    category: 'pet',
    targetLabel: 'Thú cưng giữ nhà',
    priceCoins: 40,
    packSize: 1,
    priceGems: 2,
    gemPackSize: 4,
    guardHours: 1,
    description: '+1 giờ canh gác no bụng cho thú cưng.',
  },
  {
    id: 'pet_chicken_leg',
    name: 'Đùi gà nướng',
    shortName: 'Đùi gà',
    icon: '🍗',
    rarity: 'rare',
    category: 'pet',
    targetLabel: 'Thú cưng giữ nhà',
    priceCoins: 110,
    packSize: 1,
    priceGems: 5,
    gemPackSize: 4,
    guardHours: 3,
    description: '+3 giờ canh gác hăng say thơm lừng.',
  },
  {
    id: 'pet_salmon_pate',
    name: 'Pate cá hồi thượng hạng',
    shortName: 'Pate cá hồi',
    icon: '🥫',
    rarity: 'special',
    category: 'pet',
    targetLabel: 'Thú cưng giữ nhà',
    priceCoins: 220,
    packSize: 1,
    priceGems: 9,
    gemPackSize: 4,
    guardHours: 6,
    xpBonus: 45,
    description: '+6 giờ canh gác & thưởng ngay +45 XP cho chủ!',
  },
];

export const DEFAULT_FEED_INVENTORY: Record<string, number> = {
  poultry_feed: 6,
  grass_carrot: 4,
  pig_feed: 3,
  fish_pellet: 4,
  golden_fish_feed: 0,
  premium_bait: 2,
  pet_bone: 2,
  pet_chicken_leg: 1,
  pet_salmon_pate: 0,
};

export function getFeedMillSlotsForLevel(factoryLevel: number): number {
  const lv = Math.min(5, Math.max(1, Math.floor(factoryLevel || 1)));
  if (lv <= 1) return 2;
  if (lv === 2) return 3;
  return 4; // Lv.3–5: 4 ô chờ Cối Xay Cám
}

export const FEED_MILL_RECIPES: FeedMillRecipe[] = [
  {
    id: 'fm_fish_basic',
    name: 'Cám Cá Cơ Bản',
    icon: '🫧',
    outputTarget: 'feedInventory',
    outputId: 'fish_pellet',
    outputName: 'Cám cá cơ bản',
    outputQty: 3,
    ingredients: [
      { itemType: 'crop', itemId: 'rice', name: 'Lúa nước', icon: '🌾', quantity: 2 },
      { itemType: 'crop', itemId: 'corn', name: 'Bắp ngô', icon: '🌽', quantity: 1 },
    ],
    craftTime: 5 * 60, // 5 phút
    xpReward: 14,
    requiredLevel: 3,
    benefitTag: 'Nhận 3 túi · Dùng cho Ao Cá',
    description: 'Tiết kiệm hơn mua lẻ ~1.5x ở Cửa hàng, tận dụng tốt Lúa nước & Ngô.',
  },
  {
    id: 'fm_pet_basic',
    name: 'Cám Thú Cưng Cả Ngày',
    icon: '🍱',
    outputTarget: 'petFood',
    outputId: 'food_milled_pet',
    outputName: 'Cám Thú Cưng Cả Ngày (Tự xay)',
    outputQty: 2,
    ingredients: [
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 2 },
      { itemType: 'crop', itemId: 'rice', name: 'Lúa nước', icon: '🌾', quantity: 1 },
    ],
    craftTime: 8 * 60, // 8 phút
    xpReward: 20,
    requiredLevel: 1,
    benefitTag: 'No cả ngày (12g) · Dùng cho mọi thú cưng',
    description: 'Công thức chế biến nền tảng giúp thú cưng no cả ngày, tiết kiệm hơn hẳn hạt ăn nhanh!',
  },
  {
    id: 'fm_fish_gold',
    name: 'Cám Cá Cao Cấp (Vàng)',
    icon: '✨',
    outputTarget: 'feedInventory',
    outputId: 'golden_fish_feed',
    outputName: 'Cám cá Vàng cao cấp',
    outputQty: 2,
    ingredients: [
      { itemType: 'crop', itemId: 'corn', name: 'Bắp ngô', icon: '🌽', quantity: 2 },
      { itemType: 'crop', itemId: 'cabbage', name: 'Cải xanh', icon: '🥬', quantity: 2 },
      { itemType: 'crop', itemId: 'tomato', name: 'Cà chua', icon: '🍅', quantity: 1 },
    ],
    craftTime: 15 * 60, // 15 phút
    xpReward: 26,
    requiredLevel: 5,
    benefitTag: 'Nhận 2 túi · Cá lớn +20% · +15% cá hiếm',
    description: 'Cám vàng thượng hạng giúp cá lớn nhanh 20% và tăng nhẹ tỉ lệ rớt cá hiếm!',
  },
  {
    id: 'fm_pet_treat',
    name: 'Bánh Thưởng Mèo & Đồng Cỏ',
    icon: '🧁',
    outputTarget: 'petFood',
    outputId: 'food_milled_treat',
    outputName: 'Bánh Thưởng Mèo & Đồng Cỏ (Cả Ngày)',
    outputQty: 2,
    ingredients: [
      { itemType: 'product', itemId: 'Trứng gà', name: 'Trứng gà', icon: '🥚', quantity: 1 },
      { itemType: 'crop', itemId: 'strawberry', name: 'Dâu tây', icon: '🍓', quantity: 2 },
      { itemType: 'crop', itemId: 'rice', name: 'Lúa nước', icon: '🌾', quantity: 1 },
    ],
    craftTime: 16 * 60, // 16 phút
    xpReward: 34,
    requiredLevel: 3,
    benefitTag: 'No trọn 16g · Đầy 100% vui · Mèo & Đồng Cỏ',
    description: 'Chuyên cho nhóm Mèo & Đồng Cỏ (Thỏ, Hamster, Capybara, Rái cá, Alpaca).',
  },
  {
    id: 'fm_pet_dog_feast',
    name: 'Tiệc Dinh Dưỡng Chó & Rừng',
    icon: '🍖',
    outputTarget: 'petFood',
    outputId: 'food_milled_dog_feast',
    outputName: 'Tiệc Dinh Dưỡng Chó & Rừng (Cả Ngày)',
    outputQty: 2,
    ingredients: [
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 2 },
      { itemType: 'crop', itemId: 'corn', name: 'Bắp ngô', icon: '🌽', quantity: 2 },
      { itemType: 'crop', itemId: 'cabbage', name: 'Cải xanh', icon: '🥬', quantity: 1 },
    ],
    craftTime: 14 * 60, // 14 phút
    xpReward: 38,
    requiredLevel: 2,
    benefitTag: 'No cả ngày (20g) · +65 vui · Chó & Rừng',
    description: 'Chuyên cho nhóm Chó & Rừng (Shiba, Corgi, Husky, Gấu trúc, Sóc, Nhím, Koala).',
  },
  {
    id: 'fm_pet_mythic_elixir',
    name: 'Tinh Chất Chim & Thần Thoại',
    icon: '✨',
    outputTarget: 'petFood',
    outputId: 'food_milled_mythic_elixir',
    outputName: 'Tinh Chất Thú Cưng Thần Thoại (24g)',
    outputQty: 2,
    ingredients: [
      { itemType: 'product', itemId: 'Trứng gà', name: 'Trứng gà', icon: '🥚', quantity: 1 },
      { itemType: 'crop', itemId: 'grape', name: 'Nho tím', icon: '🍇', quantity: 1 },
      { itemType: 'crop', itemId: 'pineapple', name: 'Dứa (Thơm)', icon: '🍍', quantity: 1 },
    ],
    craftTime: 22 * 60, // 22 phút
    xpReward: 55,
    requiredLevel: 5,
    benefitTag: 'No trọn 24g · Đầy 100% vui · Chim & Thần Thoại',
    description: 'Chuyên cho nhóm Chim & Thần Thoại (Vẹt, Cánh cụt, Cú tuyết, Rồng, Kỳ lân, Hồ ly).',
  },
];

export const ORDER_BATCH_DURATION_MS = 2 * 60 * 60 * 1000; // 2 tiếng / đơn hàng thường
export const MAX_NORMAL_ORDERS = 3;

export function getCurrentVipWindowKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const hour = d.getHours();
  if (hour >= 19) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}_19`;
  }
  if (hour >= 7) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}_07`;
  }
  const prev = new Date(nowMs);
  prev.setDate(prev.getDate() - 1);
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-${String(prev.getDate()).padStart(2, '0')}_19`;
}

export function getNextVipSlotTimestamp(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  const morning = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 7, 0, 0, 0).getTime();
  const evening = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 19, 0, 0, 0).getTime();
  if (nowMs < morning) return morning;
  if (nowMs < evening) return evening;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 7, 0, 0, 0).getTime();
}

export function getRequiredFeedForAnimal(animalId: string): 'poultry_feed' | 'grass_carrot' | 'pig_feed' {
  if (animalId === 'pig' || animalId === 'mini_boar') return 'pig_feed';
  if (
    animalId === 'rabbit' ||
    animalId === 'lop_rabbit' ||
    animalId === 'cow' ||
    animalId === 'golden_cow' ||
    animalId === 'sheep'
  ) {
    return 'grass_carrot';
  }
  return 'poultry_feed';
}

export interface TownNpcCustomer {
  id: string;
  name: string;
  emoji: string;
  role: string;
  isVipOnly?: boolean;
  preferredCategories: Array<'basic_crop' | 'bakery_dairy' | 'meat' | 'fruit_sweet' | 'fish_drink' | 'vip'>;
  dialogues: string[];
}

export const TOWN_NPC_CUSTOMERS: TownNpcCustomer[] = [
  {
    id: 'npc_bac_ba',
    name: 'Bác Ba Nông Dân',
    emoji: '👨‍🌾',
    role: 'Khách hàng thị trấn',
    preferredCategories: ['basic_crop'],
    dialogues: [
      'Nông sản tươi mới hái sáng nay là ngon nhất đó cháu!',
      'Bác đang gom ít lúa, ngô, rau củ mang ra chợ sớm.',
      'Vườn cháu dạo này chăm tốt quá, bán bác ít nhé!',
    ],
  },
  {
    id: 'npc_co_lan',
    name: 'Cô Lan Tiệm Bánh',
    emoji: '👩‍🍳',
    role: 'Khách hàng thị trấn',
    preferredCategories: ['bakery_dairy'],
    dialogues: [
      'Tiệm bánh nhà cô đang thiếu trứng sữa làm mẻ mới nè!',
      'Có đồ chế biến từ Nhà Máy thì giao giúp cô liền nha~',
      'Khách thị trấn khen bánh hôm qua thơm nức mũi luôn!',
    ],
  },
  {
    id: 'npc_chu_tu',
    name: 'Chú Tư Đầu Bếp',
    emoji: '🧑‍🍳',
    role: 'Khách hàng thị trấn',
    preferredCategories: ['meat'],
    dialogues: [
      'Bếp chú đang đỏ lửa, cần thịt tươi ngon để nấu đặc sản!',
      'Nguyên liệu 3⭐ Thượng Hạng là chú thưởng thêm hậu hĩnh!',
      'Có thịt heo, thịt gà hay thịt bò thì mang qua cho chú nhé!',
    ],
  },
  {
    id: 'npc_be_bong',
    name: 'Bé Bông Tiệm Hoa',
    emoji: '👧',
    role: 'Khách hàng thị trấn',
    preferredCategories: ['fruit_sweet'],
    dialogues: [
      'Dâu tây với trái cây chín mọng xinh quá chừng luôn!',
      'Em mua về làm giỏ quà tặng cô giáo với bạn bè nè~',
      'Món ngọt nhà bạn làm thơm lừng cả góc phố luôn á!',
    ],
  },
  {
    id: 'npc_chi_mai',
    name: 'Chị Mai Quán Nước',
    emoji: '👩',
    role: 'Khách hàng thị trấn',
    preferredCategories: ['fish_drink'],
    dialogues: [
      'Quán chị hôm nay đông khách, cần thêm cá tươi & nguyên liệu!',
      'Cảm ơn em nhé, giao đúng giờ là khách mê tít luôn.',
      'Trời nắng thế này có đồ tươi mát thì bán chạy lắm!',
    ],
  },
  {
    id: 'npc_thuong_nhan',
    name: 'Thương Nhân Bí Ẩn',
    emoji: '🧔',
    role: 'Khách hàng VIP',
    isVipOnly: true,
    preferredCategories: ['vip'],
    dialogues: [
      'Ta chỉ ghé lúc 07:00 và 19:00 — trả gấp đôi Vàng & XP!',
      'Hàng thượng hạng xứng đáng phần thưởng hiếm đặc biệt.',
      'Hoàn thành đơn VIP này có thể nhận thêm Mảnh Huy Hiệu đấy!',
    ],
  },
];

export const ORDER_CUSTOMERS: Array<{ name: string; emoji: string }> = TOWN_NPC_CUSTOMERS.filter(
  c => !c.isVipOnly
).map(c => ({ name: c.name, emoji: c.emoji }));

export const LUCKY_WHEEL_PRIZES: Array<{
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  textColor: string;
  type: 'coins' | 'gems' | 'feed' | 'rare_seed';
  amount: number;
  weight: number;
  feedId?: 'poultry_feed' | 'grass_carrot' | 'pig_feed' | 'fish_pellet' | 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate';
}> = [
  {
    id: 'coins_150',
    label: '+150 Vàng',
    shortLabel: '150 Vàng',
    icon: '🪙',
    color: '#fbbf24',
    textColor: '#451a03',
    type: 'coins',
    amount: 150,
    weight: 25,
  },
  {
    id: 'gems_5',
    label: '+5 Kim cương',
    shortLabel: '5 Kim cương',
    icon: '💎',
    color: '#38bdf8',
    textColor: '#0c4a6e',
    type: 'gems',
    amount: 5,
    weight: 10,
  },
  {
    id: 'poultry_3',
    label: '+3 Thóc gia cầm',
    shortLabel: '3 Thóc',
    icon: '🌾',
    color: '#fb923c',
    textColor: '#431407',
    type: 'feed',
    feedId: 'poultry_feed',
    amount: 3,
    weight: 20,
  },
  {
    id: 'grass_3',
    label: '+3 Cỏ tươi',
    shortLabel: '3 Cỏ tươi',
    icon: '🥕',
    color: '#4ade80',
    textColor: '#052e16',
    type: 'feed',
    feedId: 'grass_carrot',
    amount: 3,
    weight: 20,
  },
  {
    id: 'fish_2',
    label: '+2 Thức ăn cá viên',
    shortLabel: '2 Cám cá',
    icon: '🫧',
    color: '#2dd4bf',
    textColor: '#134e4a',
    type: 'feed',
    feedId: 'fish_pellet',
    amount: 2,
    weight: 20,
  },
  {
    id: 'rare_seed_1',
    label: '+1 Hạt giống hiếm',
    shortLabel: '1 Hạt hiếm',
    icon: '✨',
    color: '#f472b6',
    textColor: '#500724',
    type: 'rare_seed',
    amount: 1,
    weight: 5,
  },
];
