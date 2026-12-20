import { CropConfig, AnimalConfig, Mission, Achievement, DogBreedConfig, ProcessingRecipe, SoilTier, FishConfig, PetItemConfig, PetDecorItemConfig, PetRoomDecorState, Rarity } from '../types/game';

export const RARITY_BADGES: Record<Rarity, { label: string; className: string }> = {
  common: { label: 'Thường', className: 'bg-slate-200 text-slate-700 border-slate-400' },
  rare: { label: 'Hiếm', className: 'bg-emerald-100 text-emerald-800 border-emerald-500' },
  special: { label: 'Đặc biệt', className: 'bg-amber-200 text-amber-950 border-amber-600' },
};

export const CROPS_CONFIG: CropConfig[] = [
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
    id: 'corn',
    name: 'Bắp ngô',
    icon: '🌽',
    rarity: 'common',
    seedPrice: 35,
    sellPrice: 90,
    growthTime: 120,
    xpReward: 55,
    requiredLevel: 2,
    description: 'Những bắp ngô vàng óng ả dùng làm thức ăn gia súc tuyệt vời.'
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
    requiredLevel: 2,
    description: 'Dưa leo xanh mát giòn tan, hái ăn ngay giữa trưa nắng.'
  },
  {
    id: 'tomato',
    name: 'Cà chua',
    icon: '🍅',
    rarity: 'common',
    seedPrice: 50,
    sellPrice: 140,
    growthTime: 180,
    xpReward: 80,
    requiredLevel: 3,
    description: 'Cà chua mọng đỏ, thơm ngon và rất được thị trường ưa chuộng.'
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
    requiredLevel: 4,
    description: 'Quả dâu tây ngọt lịm, mang lại nguồn lợi nhuận cao cho nông trại.'
  },
  {
    id: 'broccoli',
    name: 'Bông cải xanh',
    icon: '🥦',
    rarity: 'rare',
    seedPrice: 100,
    sellPrice: 295,
    growthTime: 360,
    xpReward: 165,
    requiredLevel: 4,
    description: 'Bông cải xanh giàu vitamin được các nhà hàng săn đón.'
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
    requiredLevel: 5,
    description: 'Dưa hấu mát lạnh giải khát mùa hè, biểu tượng của sự sung túc.'
  },
  {
    id: 'grape',
    name: 'Nho tím',
    icon: '🍇',
    rarity: 'rare',
    seedPrice: 150,
    sellPrice: 460,
    growthTime: 540,
    xpReward: 250,
    requiredLevel: 5,
    description: 'Chùm nho tím mọng nước ngọt thanh hương mật ong.'
  },
  {
    id: 'pumpkin',
    name: 'Bí ngô',
    icon: '🎃',
    rarity: 'rare',
    seedPrice: 180,
    sellPrice: 560,
    growthTime: 600,
    xpReward: 300,
    requiredLevel: 6,
    description: 'Bí ngô khổng lồ vàng rực, niềm tự hào của chủ nông trại.'
  },
  {
    id: 'sunflower',
    name: 'Hướng dương',
    icon: '🌻',
    rarity: 'rare',
    seedPrice: 250,
    sellPrice: 800,
    growthTime: 900,
    xpReward: 450,
    requiredLevel: 7,
    description: 'Hoa hướng dương luôn hướng về ánh mặt trời rực rỡ.'
  },
  {
    id: 'cabbage',
    name: 'Bắp cải',
    icon: '🥬',
    rarity: 'rare',
    seedPrice: 350,
    sellPrice: 1150,
    growthTime: 1200,
    xpReward: 600,
    requiredLevel: 8,
    description: 'Bắp cải xanh tươi mát, cuốn chặt nhiều lớp lá bổ dưỡng.'
  },
  {
    id: 'blue_rose',
    name: 'Hoa hồng xanh',
    icon: '💠',
    rarity: 'special',
    seedPrice: 420,
    sellPrice: 1450,
    growthTime: 1350,
    xpReward: 750,
    requiredLevel: 8,
    description: 'Đóa hồng xanh huyền bí tượng trưng cho điều kỳ diệu.'
  },
  {
    id: 'melon',
    name: 'Dưa lưới vàng',
    icon: '🍈',
    rarity: 'special',
    seedPrice: 480,
    sellPrice: 1680,
    growthTime: 1500,
    xpReward: 850,
    requiredLevel: 9,
    description: 'Dưa lưới ruột cam thơm lừng, đặc sản cao cấp cực được giá.'
  },
  {
    id: 'rice',
    name: 'Lúa nước',
    icon: '🌾',
    rarity: 'rare',
    seedPrice: 500,
    sellPrice: 1700,
    growthTime: 1800,
    xpReward: 900,
    requiredLevel: 10,
    description: 'Hạt ngọc trời nuôi sống bao thế hệ người dân làng quê.'
  },
  {
    id: 'ginseng',
    name: 'Nhân sâm cổ thụ',
    icon: '🫚',
    rarity: 'special',
    seedPrice: 750,
    sellPrice: 2800,
    growthTime: 2400,
    xpReward: 1350,
    requiredLevel: 10,
    description: 'Củ sâm quý hiếm ngàn năm mang lại vô số Vàng và XP.'
  },
  {
    id: 'magic_bean',
    name: 'Đậu thần',
    icon: '🫘',
    rarity: 'special',
    seedPrice: 980,
    sellPrice: 3900,
    growthTime: 3000,
    xpReward: 1900,
    requiredLevel: 12,
    description: 'Hạt đậu phép màu trong truyền thuyết, thu hoạch cực khủng!'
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
    description: 'Giống bò vàng quý cho sữa đặc béo ngậy và XP vượt trội.'
  }
];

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
  {
    id: 'carp',
    name: 'Cá chép vàng',
    icon: '🐟',
    rarity: 'common',
    bodyColor: '#f59e0b',
    finColor: '#fde68a',
    buyPrice: 120,
    sellPrice: 320,
    growTime: 40,
    xpReward: 30,
    requiredLevel: 5,
    description: 'Cá chép vàng óng ả bơi lội vui vẻ mang lại may mắn.'
  },
  {
    id: 'tilapia',
    name: 'Cá rô phi',
    icon: '🐠',
    rarity: 'common',
    bodyColor: '#60a5fa',
    finColor: '#bfdbfe',
    buyPrice: 180,
    sellPrice: 480,
    growTime: 60,
    xpReward: 45,
    requiredLevel: 5,
    description: 'Loài cá đồng quê dễ nuôi, mau lớn và thịt thơm ngon.'
  },
  {
    id: 'snakehead',
    name: 'Cá lóc đồng',
    icon: '🐡',
    rarity: 'rare',
    bodyColor: '#34d399',
    finColor: '#a7f3d0',
    buyPrice: 320,
    sellPrice: 860,
    growTime: 120,
    xpReward: 80,
    requiredLevel: 6,
    description: 'Cá lóc săn chắc quen thuộc của miền Tây sông nước.'
  },
  {
    id: 'koi',
    name: 'Cá Koi Nhật',
    icon: '🎏',
    rarity: 'rare',
    bodyColor: '#fb7185',
    finColor: '#fecdd3',
    buyPrice: 550,
    sellPrice: 1550,
    growTime: 180,
    xpReward: 130,
    requiredLevel: 7,
    description: 'Cá Koi quý phái giúp ao cá nông trại thêm rực rỡ.'
  },
  {
    id: 'golden_turtle',
    name: 'Rùa vàng',
    icon: '🐢',
    rarity: 'special',
    bodyColor: '#eab308',
    finColor: '#16a34a',
    buyPrice: 780,
    sellPrice: 1900,
    growTime: 360,
    xpReward: 280,
    gemReward: 2,
    requiredLevel: 8,
    description: 'Rùa vàng lớn chậm nhưng thưởng nhiều XP và +2 Kim cương!'
  },
  {
    id: 'dragon_carp',
    name: 'Cá chép rồng',
    icon: '🐉',
    rarity: 'special',
    bodyColor: '#fb923c',
    finColor: '#fef08a',
    buyPrice: 950,
    sellPrice: 2800,
    growTime: 300,
    xpReward: 240,
    requiredLevel: 9,
    description: 'Giống cá quý hiếm bậc nhất, giá trị bán ra rất cao.'
  }
];

export const DOG_FEED_COST = 40;
export const DOG_STEAL_PENALTY = 20;

export const DOG_BREEDS: DogBreedConfig[] = [
  {
    id: 'yellow_dog',
    name: 'Shiba Vàng',
    icon: '🐕',
    species: 'dog',
    furColor: '#e9ad62',
    bellyColor: '#fff6e5',
    earColor: '#c9823c',
    collarColor: '#e07a6d',
    biteChance: 0.25,
    upgradeCost: 0,
    requiredLevel: 1,
    description: 'Má phúng phính trắng hồng, đuôi cuộn tròn trên lưng siêu đáng yêu.'
  },
  {
    id: 'corgi',
    name: 'Corgi Mông To',
    icon: '🐶',
    species: 'dog',
    furColor: '#e79e55',
    bellyColor: '#fffaf0',
    earColor: '#c27a39',
    collarColor: '#7ea8be',
    biteChance: 0.34,
    upgradeCost: 800,
    requiredLevel: 2,
    description: 'Thân dài chân ngắn tũn, tai dựng to và mảng lông cam trắng ấm áp.'
  },
  {
    id: 'poodle',
    name: 'Poodle Nâu',
    icon: '🐩',
    species: 'dog',
    furColor: '#c88d65',
    bellyColor: '#f5e2cf',
    earColor: '#9e6846',
    collarColor: '#e8a2a8',
    biteChance: 0.36,
    upgradeCost: 1100,
    requiredLevel: 2,
    description: 'Chỏm lông xoăn bồng bềnh như mây, tai rủ xoăn tít và đuôi bông tròn.'
  },
  {
    id: 'calico_cat',
    name: 'Mèo Mướp Tam Thể',
    icon: '🐱',
    species: 'cat',
    furColor: '#fff8ef',
    bellyColor: '#fffdf9',
    earColor: '#e59a54',
    collarColor: '#e799a3',
    biteChance: 0.40,
    upgradeCost: 1400,
    requiredLevel: 3,
    description: 'Lông trắng điểm mảng cam - đen mềm mại, ria mép thanh và đuôi dài uyển chuyển.'
  },
  {
    id: 'british_shorthair',
    name: 'Mèo Anh Lông Ngắn',
    icon: '🐈',
    species: 'cat',
    furColor: '#a6b1bc',
    bellyColor: '#e4e8ec',
    earColor: '#7e8a96',
    collarColor: '#d9b26f',
    biteChance: 0.42,
    upgradeCost: 1700,
    requiredLevel: 3,
    description: 'Thân hình tròn mũm mĩm màu xám xanh, đôi mắt hổ phách to tròn dịu dàng.'
  },
  {
    id: 'lop_bunny',
    name: 'Thỏ Mini Tai Cụp',
    icon: '🐰',
    species: 'rabbit',
    furColor: '#f4ece3',
    bellyColor: '#fffaf5',
    earColor: '#d9c5b4',
    collarColor: '#a9c7a4',
    biteChance: 0.38,
    upgradeCost: 1900,
    requiredLevel: 4,
    description: 'Đôi tai dài cụp mềm ôm lấy má hồng, chiếc đuôi bông trắng tròn xoe.'
  },
  {
    id: 'husky',
    name: 'Husky Tuyết',
    icon: '🐺',
    species: 'wolf',
    furColor: '#8d99a6',
    bellyColor: '#fbfcfd',
    earColor: '#56616d',
    collarColor: '#7cb5c9',
    biteChance: 0.50,
    upgradeCost: 2200,
    requiredLevel: 4,
    description: 'Mặt nạ xám đen - trắng nổi bật, đôi mắt xanh băng tinh nghịch vui vẻ.'
  },
  {
    id: 'shepherd',
    name: 'Becgie Canh Gác',
    icon: '🐕‍🦺',
    species: 'dog',
    furColor: '#c98e4c',
    bellyColor: '#f2d3ad',
    earColor: '#4c433e',
    collarColor: '#7ca97c',
    biteChance: 0.60,
    upgradeCost: 4500,
    requiredLevel: 6,
    description: 'Tai dựng nhọn cao, mõm dài oai vệ với bộ lông vàng nâu yên ngựa đen.'
  }
];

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

export const PROCESSING_RECIPES: ProcessingRecipe[] = [
  // --- LÒ BÁNH ---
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
    sellPrice: 290,
    xpReward: 50,
    requiredLevel: 1,
    description: 'Ổ bánh mì bắp vàng ươm béo ngậy từ lò bánh nóng hổi.'
  },
  {
    id: 'butter_cookie',
    name: 'Bánh quy bơ sữa',
    icon: '🍪',
    machine: 'bakery',
    ingredients: [
      { itemType: 'crop', itemId: 'corn', name: 'Bắp ngô', icon: '🌽', quantity: 2 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 35,
    sellPrice: 1480,
    xpReward: 135,
    requiredLevel: 2,
    description: 'Bánh quy bơ sữa giòn tan thơm nức mũi, bán lời đậm!'
  },
  {
    id: 'sponge_cake',
    name: 'Bánh bông lan trứng gà',
    icon: '🧁',
    machine: 'bakery',
    ingredients: [
      { itemType: 'product', itemId: 'Trứng gà', name: 'Trứng gà', icon: '🥚', quantity: 3 },
      { itemType: 'product', itemId: 'Sữa tươi', name: 'Sữa tươi', icon: '🥛', quantity: 1 }
    ],
    processTime: 40,
    sellPrice: 1690,
    xpReward: 155,
    requiredLevel: 2,
    description: 'Mềm xốp thơm vị trứng gà tươi và sữa béo ngọt ngào.'
  },

  // --- XƯỞNG NƯỚC ÉP & MỨT ---
  {
    id: 'carrot_juice',
    name: 'Nước ép Cà rốt',
    icon: '🧃',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 3 }
    ],
    processTime: 20,
    sellPrice: 105,
    xpReward: 30,
    requiredLevel: 1,
    description: 'Thức uống mát lành tăng giá trị so với bán củ tươi.'
  },
  {
    id: 'french_fries',
    name: 'Khoai tây chiên',
    icon: '🍟',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'potato', name: 'Khoai tây', icon: '🥔', quantity: 3 }
    ],
    processTime: 30,
    sellPrice: 210,
    xpReward: 40,
    requiredLevel: 1,
    description: 'Giòn rụm thơm ngon, bán lời hơn nhiều so với bán lẻ.'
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
    sellPrice: 280,
    xpReward: 55,
    requiredLevel: 1,
    description: 'Hũ mứt cam óng ánh ngọt dịu, rất được đơn hàng ưa chuộng.'
  },
  {
    id: 'pumpkin_soup',
    name: 'Súp Bí ngô',
    icon: '🍲',
    machine: 'juice',
    ingredients: [
      { itemType: 'crop', itemId: 'pumpkin', name: 'Bí ngô', icon: '🎃', quantity: 1 },
      { itemType: 'crop', itemId: 'carrot', name: 'Cà rốt', icon: '🥕', quantity: 2 }
    ],
    processTime: 40,
    sellPrice: 760,
    xpReward: 110,
    requiredLevel: 3,
    description: 'Món súp ấm áp giàu dinh dưỡng và giá bán cao.'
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
    sellPrice: 1080,
    xpReward: 120,
    requiredLevel: 3,
    description: 'Ly nước ép dưa hấu giải nhiệt siêu ngọt mùa hè!'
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
    sellPrice: 1850,
    xpReward: 165,
    requiredLevel: 2,
    description: 'Đặc sản cao cấp giá trị rất cao kèm nhiều điểm XP.'
  },

  // --- XƯỞNG THỦ CÔNG ---
  {
    id: 'wool_scarf',
    name: 'Khăn len',
    icon: '🧣',
    machine: 'craft',
    ingredients: [
      { itemType: 'product', itemId: 'Lông cừu', name: 'Lông cừu', icon: '🧶', quantity: 2 }
    ],
    processTime: 48,
    sellPrice: 1750,
    xpReward: 195,
    requiredLevel: 4,
    description: 'Chiếc khăn len đan tay mềm mịn ấm áp từ đàn cừu trắng.'
  },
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
    sellPrice: 920,
    xpReward: 145,
    requiredLevel: 3,
    description: 'Chiếc gối êm ái như mây khâu từ lông ngỗng trắng và lông thỏ.'
  }
];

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
  id: 'poultry_feed' | 'grass_carrot' | 'pig_feed' | 'fish_pellet' | 'pet_bone' | 'pet_chicken_leg' | 'pet_salmon_pate';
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
    description: 'Rắc xuống ao giúp đàn cá bơi nhanh và giảm 25% thời gian chờ!',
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
