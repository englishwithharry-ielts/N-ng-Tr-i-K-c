import { CropConfig, AnimalConfig, Mission, Achievement, DogBreedConfig, ProcessingRecipe, ProcessingMachineConfig, ProgressionTierConfig, SoilTier, FishConfig, PondDecorConfig, PetItemConfig, PetDecorItemConfig, PetRoomDecorState, Rarity, FactoryLevelConfig, RecipeCraftGroup, RecipeStepConfig } from '../types/game';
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
  // === GIAI ĐOẠN 1: TÂN THỦ (Lv.1 - Lv.4) ===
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
    requiredLevel: 1,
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
    requiredLevel: 1,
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
    requiredLevel: 2,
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
    requiredLevel: 3,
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
    requiredLevel: 4,
    description: 'Dưa leo xanh mát giòn tan, hái ăn ngay giữa trưa nắng.'
  },

  // === GIAI ĐOẠN 2: NÔNG DÂN LÀNH NGHỀ (Lv.5 - Lv.9) ===
  {
    id: 'tomato',
    name: 'Cà chua',
    icon: '🍅',
    rarity: 'common',
    seedPrice: 50,
    sellPrice: 140,
    growthTime: 180,
    xpReward: 80,
    requiredLevel: 5,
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
    requiredLevel: 5,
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
    requiredLevel: 6,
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
    requiredLevel: 7,
    description: 'Hoa hướng dương rực rỡ dùng bó hoa quà tặng tuyệt đẹp.'
  },
  {
    id: 'onion',
    name: 'Hành tây',
    icon: '🧅',
    rarity: 'common',
    seedPrice: 95,
    sellPrice: 270,
    growthTime: 340,
    xpReward: 150,
    requiredLevel: 7,
    description: 'Củ hành tây thơm nồng, bí quyết món sò điệp nướng mỡ hành.'
  },
  {
    id: 'bell_pepper',
    name: 'Ớt chuông',
    icon: '🫑',
    rarity: 'rare',
    seedPrice: 110,
    sellPrice: 315,
    growthTime: 420,
    xpReward: 175,
    requiredLevel: 8,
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
    requiredLevel: 9,
    description: 'Bông cải xanh giàu vitamin được các nhà hàng săn đón.'
  },

  // === GIAI ĐOẠN 3: CHỦ TRANG TRẠI (Lv.10 - Lv.15) ===
  {
    id: 'grape',
    name: 'Nho tím',
    icon: '🍇',
    rarity: 'rare',
    seedPrice: 165,
    sellPrice: 485,
    growthTime: 600,
    xpReward: 260,
    requiredLevel: 10,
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
    requiredLevel: 11,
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
    requiredLevel: 12,
    description: 'Bí ngô khổng lồ vàng rực, dùng nướng bánh bí ngô thơm bùi.'
  },
  {
    id: 'wheat',
    name: 'Lúa mì vàng',
    icon: '🌾',
    rarity: 'rare',
    seedPrice: 190,
    sellPrice: 560,
    growthTime: 640,
    xpReward: 310,
    requiredLevel: 12,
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
    requiredLevel: 13,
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
    requiredLevel: 14,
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
    requiredLevel: 15,
    description: 'Thanh long ruột đỏ mọng nước đặc sản vùng nắng gió.'
  },

  // === GIAI ĐOẠN 4: ĐẠI ĐIỀN CHỦ (Lv.16 - Lv.22) ===
  {
    id: 'melon',
    name: 'Dưa lưới vàng',
    icon: '🍈',
    rarity: 'special',
    seedPrice: 380,
    sellPrice: 1180,
    growthTime: 1200,
    xpReward: 620,
    requiredLevel: 16,
    description: 'Dưa lưới ruột cam thơm lừng, đặc sản cao cấp cực được giá.'
  },
  {
    id: 'mangosteen',
    name: 'Măng cụt',
    icon: '🟣',
    rarity: 'special',
    seedPrice: 420,
    sellPrice: 1310,
    growthTime: 1320,
    xpReward: 690,
    requiredLevel: 17,
    description: 'Nữ hoàng trái cây miền nhiệt đới, vị chua ngọt thanh tao.'
  },
  {
    id: 'lavender',
    name: 'Hoa oải hương',
    icon: '🪻',
    rarity: 'special',
    seedPrice: 440,
    sellPrice: 1390,
    growthTime: 1380,
    xpReward: 740,
    requiredLevel: 18,
    description: 'Sắc tím thư giãn dùng pha trà oải hương & chưng cất tinh dầu.'
  },
  {
    id: 'green_tea',
    name: 'Trà xanh',
    icon: '🍵',
    rarity: 'rare',
    seedPrice: 460,
    sellPrice: 1450,
    growthTime: 1440,
    xpReward: 780,
    requiredLevel: 19,
    description: 'Búp trà xanh tươi non, pha trà xanh sữa thơm dịu cực chạy.'
  },
  {
    id: 'coffee',
    name: 'Cà phê',
    icon: '☕',
    rarity: 'rare',
    seedPrice: 490,
    sellPrice: 1560,
    growthTime: 1500,
    xpReward: 840,
    requiredLevel: 20,
    description: 'Hạt cà phê rang đậm đà, làm nên ly cà phê sữa đá trứ danh.'
  },
  {
    id: 'soybean',
    name: 'Đậu nành',
    icon: '🫛',
    rarity: 'rare',
    seedPrice: 510,
    sellPrice: 1620,
    growthTime: 1560,
    xpReward: 880,
    requiredLevel: 21,
    description: 'Hạt đậu nành giàu đạm bổ dưỡng, phối cùng bột nhân sâm thượng hạng.'
  },
  {
    id: 'blue_rose',
    name: 'Hoa hồng xanh',
    icon: '💠',
    rarity: 'special',
    seedPrice: 560,
    sellPrice: 1820,
    growthTime: 1680,
    xpReward: 960,
    requiredLevel: 22,
    description: 'Đóa hồng xanh huyền bí tượng trưng cho điều kỳ diệu.'
  },

  // === GIAI ĐOẠN 5: HUYỀN THOẠI NÔNG TRẠI (Lv.23+) ===
  {
    id: 'ginseng',
    name: 'Sâm Ngọc Linh',
    icon: '🫚',
    rarity: 'special',
    seedPrice: 780,
    sellPrice: 2800,
    growthTime: 2400,
    xpReward: 1400,
    requiredLevel: 23,
    description: 'Quốc bảo sâm quý hiếm ngàn năm mang lại vô số Vàng và XP.'
  },
  {
    id: 'magic_bean',
    name: 'Đậu thần kỳ',
    icon: '🫘',
    rarity: 'special',
    seedPrice: 980,
    sellPrice: 3900,
    growthTime: 3000,
    xpReward: 1950,
    requiredLevel: 25,
    description: 'Hạt đậu phép màu trong truyền thuyết, thu hoạch cực khủng!'
  },
  {
    id: 'snow_lotus',
    name: 'Hoa sen tuyết',
    icon: '🪷',
    rarity: 'special',
    seedPrice: 1250,
    sellPrice: 4850,
    growthTime: 3300,
    xpReward: 2450,
    requiredLevel: 27,
    description: 'Đóa sen tuyết tinh khiết trên đỉnh núi cao, nguyên liệu vòng cổ quý.'
  },
  {
    id: 'golden_fruit',
    name: 'Trái cây hoàng kim',
    icon: '🌟',
    rarity: 'special',
    seedPrice: 1600,
    sellPrice: 6400,
    growthTime: 3600,
    xpReward: 3200,
    requiredLevel: 30,
    description: 'Trái cây huyền thoại tỏa ánh vàng rực, giá trị và XP tối thượng!'
  }
];

export const ANIMALS_CONFIG: AnimalConfig[] = [
  {
    id: 'chicken',
    name: 'Gà mái vàng',
    icon: '🐔',
    rarity: 'common',
    buyPrice: 200,
    produceName: 'Trứng gà',
    produceIcon: '🥚',
    produceSellPrice: 60,
    productionTime: 60,
    xpReward: 25,
    requiredLevel: 1,
    description: 'Đẻ nhanh ổn định, phù hợp người mới bắt đầu.'
  },
  {
    id: 'bantam',
    name: 'Gà tre',
    icon: '🐓',
    rarity: 'common',
    buyPrice: 280,
    produceName: 'Trứng gà tre',
    produceIcon: '🥚',
    produceSellPrice: 88,
    productionTime: 70,
    xpReward: 34,
    requiredLevel: 2,
    description: 'Nhỏ gọn nhẹ nhàng, ít tốn công chăm sóc mà trứng thơm ngon.'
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
    requiredLevel: 2,
    description: 'Lông đen mượt quý hiếm, trứng bổ dưỡng bán giá cao.'
  },
  {
    id: 'duck',
    name: 'Vịt bầu',
    icon: '🦆',
    rarity: 'common',
    buyPrice: 350,
    produceName: 'Trứng vịt',
    produceIcon: '🥚',
    produceSellPrice: 110,
    productionTime: 120,
    xpReward: 45,
    requiredLevel: 3,
    description: 'Vịt bầu mũm mĩm cho sản lượng & giá trị ổn định.'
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
    requiredLevel: 4,
    description: 'Ngỗng cổ cao thanh lịch cung cấp lông vũ mềm chế tạo Gối lông vũ.'
  },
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
    requiredLevel: 4,
    description: 'Chú thỏ trắng đáng yêu mang lại lông mềm và may mắn.'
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
    requiredLevel: 5,
    description: 'Tai dài cụp mềm siêu cưng, lông xám mượt có giá trị cao.'
  },
  {
    id: 'pig',
    name: 'Heo hồng',
    icon: '🐷',
    rarity: 'rare',
    buyPrice: 1000,
    produceName: 'Nấm cục',
    produceIcon: '🍄',
    produceSellPrice: 340,
    productionTime: 300,
    xpReward: 140,
    requiredLevel: 6,
    description: 'Heo hồng tinh nghịch đánh hơi tìm nấm quý.'
  },
  {
    id: 'mini_boar',
    name: 'Heo rừng mini',
    icon: '🐗',
    rarity: 'special',
    buyPrice: 1350,
    produceName: 'Nấm thông rừng',
    produceIcon: '🍄',
    produceSellPrice: 430,
    productionTime: 280,
    xpReward: 230,
    requiredLevel: 7,
    description: 'Nhanh nhẹn dẻo dai, săn nấm rừng mang lại điểm XP cực cao!'
  },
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
    requiredLevel: 8,
    description: 'Cừu trắng bộ lông dày ấm áp cung cấp len dệt Khăn len.'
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
    requiredLevel: 10,
    description: 'Bò sữa đốm đen trắng hiền lành cho dòng sữa tươi thơm ngon.'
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
    requiredLevel: 11,
    maxHarvests: 10,
    description: 'Giống bò vàng quý cho sữa đặc béo ngậy và XP vượt trội.'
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

export function calculateAnimalSellPrice(
  buyPrice: number,
  harvestCount: number,
  maxHarvests: number
): number {
  const safeMax = Math.max(1, maxHarvests);
  const safeUsed = Math.min(safeMax, Math.max(0, harvestCount));
  const remaining = safeMax - safeUsed;
  if (remaining <= 0) return 0;
  const raw = Math.round(buyPrice * 0.65 * (remaining / safeMax));
  // Minimum 12% of buyPrice when at least 1 harvest remains; always strictly below buyPrice
  const minFloor = Math.round(buyPrice * 0.12);
  return Math.min(Math.round(buyPrice * 0.65), Math.max(minFloor, raw));
}

export const FACTORY_LEVELS_CONFIG: FactoryLevelConfig[] = [
  {
    level: 1,
    slots: 1,
    speedBonusPct: 0,
    doubleChancePct: 0,
    requiredLevel: 1,
    costCoins: 0,
    costGems: 0,
    label: 'Cơ bản (Mở sẵn)',
  },
  {
    level: 2,
    slots: 2,
    speedBonusPct: 10,
    doubleChancePct: 0,
    requiredLevel: 8,
    costCoins: 25000,
    costGems: 0,
    label: 'Dây chuyền đôi',
  },
  {
    level: 3,
    slots: 3,
    speedBonusPct: 20,
    doubleChancePct: 10,
    requiredLevel: 14,
    costCoins: 65000,
    costGems: 0,
    label: 'Xưởng chuyên nghiệp',
  },
  {
    level: 4,
    slots: 4,
    speedBonusPct: 30,
    doubleChancePct: 20,
    requiredLevel: 20,
    costCoins: 150000,
    costGems: 30,
    label: 'Nhà máy hiện đại',
  },
  {
    level: 5,
    slots: 5,
    speedBonusPct: 45,
    doubleChancePct: 35,
    requiredLevel: 26,
    costCoins: 350000,
    costGems: 80,
    label: 'Tổ hợp tối thượng',
  },
];

export function getFactoryLevelConfig(level: number): FactoryLevelConfig {
  const clamped = Math.min(5, Math.max(1, Math.floor(level || 1)));
  return FACTORY_LEVELS_CONFIG.find(c => c.level === clamped) ?? FACTORY_LEVELS_CONFIG[0];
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
  }
];

export const TOTAL_PLOTS = 20;
export const POND_UNLOCK_LEVEL = 5;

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
    requiredLevel: 1,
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
    requiredLevel: 2,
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
    sellPrice: 255,
    growTime: 300,
    xpReward: 42,
    requiredLevel: 3,
    description: 'Cá bảy màu nhỏ xinh rực rỡ sắc cầu vồng, lớn nhanh (lãi 42%).'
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
    requiredLevel: 5,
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
    sellPrice: 420,
    growTime: 540,
    xpReward: 68,
    requiredLevel: 6,
    description: 'Cá trê đồng khỏe mạnh râu dài đặc trưng (lãi 40%).'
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
    requiredLevel: 7,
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
    sellPrice: 560,
    growTime: 660,
    xpReward: 92,
    requiredLevel: 8,
    description: 'Ốc hương biển vỏ vân nâu thơm ngọt giòn sần sật (lãi 44%).'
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
    requiredLevel: 10,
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
    sellPrice: 600,
    growTime: 720,
    xpReward: 95,
    requiredLevel: 11,
    description: 'Cá vàng vây voan thướt tha như lụa (lãi 43%).'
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
    requiredLevel: 12,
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
    requiredLevel: 13,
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
    sellPrice: 980,
    growTime: 1020,
    xpReward: 155,
    requiredLevel: 14,
    description: 'Sò điệp béo ngậy cực hợp nướng mỡ hành thơm nức (lãi 44%).'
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
    requiredLevel: 16,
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
    requiredLevel: 17,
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
    sellPrice: 1520,
    growTime: 1440,
    xpReward: 225,
    requiredLevel: 18,
    description: 'Tôm hùm đất càng đỏ rực thịt dai ngọt đậm đà (lãi 45%).'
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
    requiredLevel: 20,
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
    requiredLevel: 22,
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
    requiredLevel: 23,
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
    sellPrice: 1680,
    growTime: 2700,
    xpReward: 320,
    gemReward: 1,
    gemDropChance: 0.15,
    requiredLevel: 25,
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
    requiredLevel: 27,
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
    requiredLevel: 30,
    description: 'Sinh vật huyền thoại hiền hòa, 28% thưởng +2 Kim cương & XP khủng!'
  }
];

export const POND_CAPACITY_TIERS: Array<{
  capacity: number;
  upgradeCoins: number;
  upgradeGems: number;
  requiredLevel: number;
}> = [
  { capacity: 6, upgradeCoins: 0, upgradeGems: 0, requiredLevel: 5 },
  { capacity: 8, upgradeCoins: 1200, upgradeGems: 0, requiredLevel: 6 },
  { capacity: 10, upgradeCoins: 2800, upgradeGems: 5, requiredLevel: 8 },
  { capacity: 12, upgradeCoins: 5200, upgradeGems: 12, requiredLevel: 10 },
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

export const PROCESSING_RECIPES: ProcessingRecipe[] = RAW_PROCESSING_RECIPES.map(recipe => {
  const meta = buildDefaultStepsForRecipe(recipe);
  return {
    ...recipe,
    craftGroup: recipe.craftGroup ?? meta.craftGroup,
    steps: recipe.steps && recipe.steps.length > 0 ? recipe.steps : meta.steps,
  };
});

export interface SoilTierConfig {
  id: SoilTier;
  name: string;
  timeMultiplier: number; // 1.0 = normal, 0.8 = -20%, 0.65 = -35%
  xpMultiplier: number;   // 1.0 = normal, 1.1 = +10%, 1.25 = +25%
  yieldBonus: number;     // extra yield units on harvest (0 / 0 / +1 for ~25% boost)
  upgradeCoins: number;
  upgradeGems: number;
  badgeColor: string;
  description: string;
}

export const SOIL_TIERS_CONFIG: Record<SoilTier, SoilTierConfig> = {
  normal: {
    id: 'normal',
    name: 'Đất Thường',
    timeMultiplier: 1.0,
    xpMultiplier: 1.0,
    yieldBonus: 0,
    upgradeCoins: 0,
    upgradeGems: 0,
    badgeColor: '#92400e',
    description: 'Đất thịt nâu ấm mặc định.',
  },
  red: {
    id: 'red',
    name: 'Đất Đỏ',
    timeMultiplier: 0.8,
    xpMultiplier: 1.1,
    yieldBonus: 0,
    upgradeCoins: 1500,
    upgradeGems: 5,
    badgeColor: '#b91c1c',
    description: 'Giảm 20% thời gian trồng · +10% XP.',
  },
  black: {
    id: 'black',
    name: 'Đất Đen',
    timeMultiplier: 0.65,
    xpMultiplier: 1.25,
    yieldBonus: 1,
    upgradeCoins: 4000,
    upgradeGems: 15,
    badgeColor: '#1f2937',
    description: 'Giảm 35% thời gian trồng · +25% sản lượng & XP.',
  },
};

export function getEffectiveGrowthTime(baseTime: number, tier?: SoilTier): number {
  const cfg = SOIL_TIERS_CONFIG[tier ?? 'normal'];
  return Math.max(5, Math.round(baseTime * cfg.timeMultiplier));
}

export const CARE_ALL_COOLDOWN_SEC = 15;

export interface DailyRewardConfig {
  day: number;
  coins: number;
  gems: number;
  label: string;
  icon: string;
}

export const DAILY_CHECKIN_REWARDS: DailyRewardConfig[] = [
  { day: 1, coins: 100, gems: 0, label: '+100 Vàng', icon: '🪙' },
  { day: 2, coins: 0, gems: 5, label: '+5 Kim cương', icon: '💎' },
  { day: 3, coins: 200, gems: 0, label: '+200 Vàng', icon: '🪙' },
  { day: 4, coins: 150, gems: 5, label: '+150 🪙 · +5 💎', icon: '🎁' },
  { day: 5, coins: 300, gems: 0, label: '+300 Vàng', icon: '💰' },
  { day: 6, coins: 0, gems: 12, label: '+12 Kim cương', icon: '💎' },
  { day: 7, coins: 500, gems: 20, label: '+500 🪙 · +20 💎', icon: '👑' },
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
    animalIds: ['chicken', 'bantam', 'black_chicken', 'duck', 'goose'],
    feedId: 'poultry_feed',
    subtitle: 'Gà vàng · Gà tre · Gà ác · Vịt · Ngỗng',
  },
  {
    id: 'rabbit',
    label: 'Chuồng Thỏ',
    shortLabel: 'Thỏ',
    icon: '🐰',
    animalIds: ['rabbit', 'lop_rabbit'],
    feedId: 'grass_carrot',
    subtitle: 'Thỏ trắng · Thỏ tai cụp xám',
  },
  {
    id: 'pig',
    label: 'Chuồng Heo',
    shortLabel: 'Heo',
    icon: '🐷',
    animalIds: ['pig', 'mini_boar'],
    feedId: 'pig_feed',
    subtitle: 'Heo hồng · Heo rừng mini',
  },
  {
    id: 'livestock',
    label: 'Đồng Cỏ Gia Súc',
    shortLabel: 'Bò & Cừu',
    icon: '🐄',
    animalIds: ['sheep', 'cow', 'golden_cow'],
    feedId: 'grass_carrot',
    subtitle: 'Cừu trắng · Bò Hà Lan · Bò vàng',
  },
];

export function getBarnZoneForAnimal(animalId: string): 'poultry' | 'rabbit' | 'pig' | 'livestock' {
  if (animalId === 'rabbit' || animalId === 'lop_rabbit') return 'rabbit';
  if (animalId === 'pig' || animalId === 'mini_boar') return 'pig';
  if (animalId === 'cow' || animalId === 'golden_cow' || animalId === 'sheep') return 'livestock';
  return 'poultry';
}

export const FEEDS_CONFIG: Array<{
  id: 'poultry_feed' | 'grass_carrot' | 'pig_feed' | 'fish_pellet' | 'premium_bait' | 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate';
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
    targetLabel: 'Heo hồng',
    priceCoins: 85,
    packSize: 5,
    priceGems: 5,
    gemPackSize: 25,
    description: 'Cám trộn khoáng chất giúp heo khỏe mạnh tìm nấm nhanh hơn.',
  },
  {
    id: 'fish_pellet',
    name: 'Thức ăn cá viên',
    shortName: 'Cám cá viên',
    icon: '🫧',
    rarity: 'common',
    category: 'fish',
    targetLabel: 'Tất cả cá & Rùa vàng',
    priceCoins: 55,
    packSize: 5,
    priceGems: 3,
    gemPackSize: 25,
    description: 'Rắc xuống ao giúp đàn cá bơi tụ lại đớp mồi thư giãn kèm bong bóng (tặng XP nhẹ, tối đa 5 lượt/ngày).',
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
  premium_bait: 2,
  pet_bone: 2,
  pet_chicken_leg: 1,
  pet_salmon_pate: 0,
};

export const ORDER_BATCH_DURATION_MS = 30 * 60 * 1000; // 30 phút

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

export const ORDER_CUSTOMERS: Array<{ name: string; emoji: string }> = [
  { name: 'Bà Tư Tạp Hóa', emoji: '👵' },
  { name: 'Chú Bảy Đầu Bếp', emoji: '👨‍🍳' },
  { name: 'Cô Lan Tiệm Bánh', emoji: '👩‍🌾' },
  { name: 'Em Bo Hàng Xóm', emoji: '🧒' },
  { name: 'Bác Năm Chợ Phiên', emoji: '👴' },
  { name: 'Chị Mai Quán Nước', emoji: '👩' },
];

export const LUCKY_WHEEL_PRIZES: Array<{
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  textColor: string;
  type: 'coins' | 'gems' | 'feed' | 'rare_seed';
  amount: number;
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
  },
];
