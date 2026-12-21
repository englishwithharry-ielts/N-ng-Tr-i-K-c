import { DogBreedConfig, PetGrowthStage, PetProgressEntry } from '../types/game';

export type PetRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type PetGroup = 'dog' | 'cat' | 'forest' | 'meadow' | 'mythic';
export type PetAccessorySlot = 'head' | 'face' | 'neck' | 'back' | 'body';

export type PetSkillStat =
  | 'harvest_xp_pct'
  | 'crop_growth_speed_pct'
  | 'sell_gold_pct'
  | 'pet_decay_reduce_pct'
  | 'fishing_xp_pct'
  | 'fishing_rare_pct'
  | 'mill_speed_pct'
  | 'gem_drop_pct';

export interface PetSkillDef {
  icon: string;
  label: string;
  effects: Partial<Record<PetSkillStat, number>>; // percent points e.g. 15 = 15%
  guardBonus?: number; // 0..1
}

export interface PetAnatomyConfig {
  bodyKind: 'dog' | 'cat' | 'bear' | 'fox' | 'rodent' | 'capybara' | 'otter' | 'alpaca' | 'bird' | 'dragon' | 'unicorn' | 'rabbit' | 'hedgehog';
  earKind: 'pointed' | 'floppy' | 'corgi' | 'round' | 'cat' | 'lop' | 'tuft' | 'small' | 'crest' | 'none' | 'horn' | 'unicorn_horn';
  tailKind: 'curl' | 'short' | 'long' | 'fluffy' | 'pom' | 'bushy' | 'otter' | 'kitsune' | 'dragon' | 'unicorn' | 'none' | 'stub' | 'beaver';
  markings?: 'shiba' | 'corgi' | 'calico' | 'tabby' | 'husky' | 'shepherd' | 'panda' | 'red_panda' | 'penguin' | 'owl' | 'cockatiel' | 'guinea' | 'tuxedo' | 'none' | 'unicorn_mane';
  neckY: number;
  hatY: number;
  eyeY: number;
  faceOffsetY?: number;
  scale?: number;
  eyeColor?: string;
  cheeksColor?: string;
  noseColor?: string;
  accentColor?: string;
  secondaryColor?: string;
}

export interface PetSpeciesConfig {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  group: PetGroup;
  rarity: PetRarity;
  furColor: string;
  bellyColor: string;
  earColor: string;
  collarColor: string;
  biteChance: number;
  upgradeCostCoins: number;
  upgradeCostGems?: number;
  requiredLevel: number;
  description: string;
  skill: PetSkillDef;
  exclusiveBadge?: 'achievement' | 'event';
  exclusiveHint?: string;
  anatomy: PetAnatomyConfig;
  legacySpecies: 'dog' | 'cat' | 'wolf' | 'rabbit';
  /** Optional real transparent .webp/.png sprite URL (e.g. './images/pets/panda.webp') */
  imageUrl?: string;
}

export interface PetFoodConfig {
  id: string;
  name: string;
  icon: string;
  rarity: PetRarity;
  buyPriceCoins: number;
  buyPriceGems?: number;
  requiredLevel: number;
  hungerGain: number;
  happinessGain: number;
  friendlinessGain: number;
  guardHours: number;
  xpBonus?: number;
  craftOnly?: boolean;
  compatibleGroups: PetGroup[];
  favoritePetIds: string[];
  description: string;
}

export interface PetToyConfig {
  id: string;
  name: string;
  icon: string;
  rarity: PetRarity;
  buyPriceCoins: number;
  buyPriceGems?: number;
  requiredLevel: number;
  happinessGain: number;
  friendlinessGain: number;
  xpBonus?: number;
  compatibleGroups: PetGroup[];
  favoritePetIds: string[];
  description: string;
  roomVisual?: 'ball' | 'yarn' | 'bamboo' | 'cattree' | 'bathtub' | 'kite' | 'star' | 'box' | 'fishplush' | 'wheel';
}

export interface PetAccessoryConfig {
  id: string;
  name: string;
  icon: string;
  slot: PetAccessorySlot;
  rarity: PetRarity;
  buyPriceCoins: number;
  buyPriceGems?: number;
  requiredLevel: number;
  friendlinessBonus: number;
  biteChanceBonus?: number;
  compatibleGroups: PetGroup[];
  favoritePetIds: string[];
  description: string;
}

export interface PetItemsState {
  foods: Record<string, number>;
  toys: Record<string, number>;
  ownedAccessoryIds: string[];
  equippedAccessoryIds: string[];
  lastToyId?: string | null;
}

export type PetMiniGameDifficulty = 'easy' | 'medium' | 'hard';
export type PetMiniGameRank = 'S' | 'A' | 'B' | 'C' | 'F';

export const PET_RARITY_META: Record<PetRarity, { label: string; badgeClass: string; borderClass: string; glow: string }> = {
  common: {
    label: 'Thường',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-300',
    borderClass: 'border-stone-300/80',
    glow: '#a8a29e',
  },
  rare: {
    label: 'Hiếm',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    borderClass: 'border-sky-300',
    glow: '#38bdf8',
  },
  epic: {
    label: 'Sử Thi',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-300',
    borderClass: 'border-violet-300',
    glow: '#a78bfa',
  },
  legendary: {
    label: 'Huyền Thoại',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-400',
    borderClass: 'border-amber-400',
    glow: '#f59e0b',
  },
};

export const PET_GROUP_META: Record<PetGroup, { label: string; icon: string }> = {
  dog: { label: 'Chó', icon: '🐶' },
  cat: { label: 'Mèo', icon: '🐱' },
  forest: { label: 'Rừng & Đáng Yêu', icon: '🐼' },
  meadow: { label: 'Đồng Cỏ', icon: '🐰' },
  mythic: { label: 'Chim & Thần Thoại', icon: '🦄' },
};

export const PET_SLOT_LABEL: Record<PetAccessorySlot, string> = {
  head: 'Đầu',
  face: 'Mặt',
  neck: 'Cổ',
  back: 'Lưng',
  body: 'Thân',
};

export const PET_SPECIES_CONFIG: PetSpeciesConfig[] = [
  // ================= NHÓM CHÓ (6) =================
  {
    id: 'yellow_dog',
    name: 'Shiba Vàng',
    shortName: 'Shiba',
    icon: '🐕',
    group: 'dog',
    rarity: 'common',
    furColor: '#e9ad62',
    bellyColor: '#fff6e5',
    earColor: '#c9823c',
    collarColor: '#e07a6d',
    biteChance: 0.35,
    upgradeCostCoins: 0,
    requiredLevel: 1,
    description: 'Má phúng phính trắng hồng, đuôi cuộn tròn trên lưng siêu trung thành.',
    skill: {
      icon: '🛡️',
      label: 'Giữ vườn & +10% Vàng bán',
      effects: { sell_gold_pct: 10 },
      guardBonus: 0.1,
    },
    anatomy: { bodyKind: 'dog', earKind: 'pointed', tailKind: 'curl', markings: 'shiba', neckY: 112, hatY: 46, eyeY: 82 },
    legacySpecies: 'dog',
  },
  {
    id: 'corgi',
    name: 'Corgi Mông To',
    shortName: 'Corgi',
    icon: '🐶',
    group: 'dog',
    rarity: 'common',
    furColor: '#e79e55',
    bellyColor: '#fffaf0',
    earColor: '#c27a39',
    collarColor: '#7ea8be',
    biteChance: 0.38,
    upgradeCostCoins: 800,
    requiredLevel: 2,
    description: 'Thân dài chân ngắn tũn, tai dựng to tròn và bước đi lạch bạch vui mắt.',
    skill: {
      icon: '🪙',
      label: '+8% Vàng bán & +5% XP thu hoạch',
      effects: { sell_gold_pct: 8, harvest_xp_pct: 5 },
    },
    anatomy: { bodyKind: 'dog', earKind: 'corgi', tailKind: 'stub', markings: 'corgi', neckY: 114, hatY: 46, eyeY: 82 },
    legacySpecies: 'dog',
  },
  {
    id: 'shepherd',
    name: 'Becgie Canh Gác',
    shortName: 'Becgie',
    icon: '🐕‍🦺',
    group: 'dog',
    rarity: 'rare',
    furColor: '#c98e4c',
    bellyColor: '#f2d3ad',
    earColor: '#4c433e',
    collarColor: '#7ca97c',
    biteChance: 0.65,
    upgradeCostCoins: 2400,
    requiredLevel: 5,
    description: 'Tai dựng nhọn oai vệ, bộ lông vàng đen dũng mãnh chuyên bảo vệ nông trại.',
    skill: {
      icon: '🚨',
      label: 'Đuổi trộm cao & +10% Vàng bán',
      effects: { sell_gold_pct: 10 },
      guardBonus: 0.25,
    },
    anatomy: { bodyKind: 'dog', earKind: 'pointed', tailKind: 'bushy', markings: 'shepherd', neckY: 112, hatY: 44, eyeY: 82, accentColor: '#4a3c35' },
    legacySpecies: 'dog',
  },
  {
    id: 'poodle',
    name: 'Poodle Nâu',
    shortName: 'Poodle',
    icon: '🐩',
    group: 'dog',
    rarity: 'common',
    furColor: '#d0946a',
    bellyColor: '#f7e5d2',
    earColor: '#a86e48',
    collarColor: '#e8a2a8',
    biteChance: 0.36,
    upgradeCostCoins: 1100,
    requiredLevel: 2,
    description: 'Chỏm lông xoăn bồng bềnh như kẹo bông, tai rủ mềm mại rất thích làm điệu.',
    skill: {
      icon: '😊',
      label: '-10% tụt vui & +6% Vàng bán',
      effects: { pet_decay_reduce_pct: 10, sell_gold_pct: 6 },
    },
    anatomy: { bodyKind: 'dog', earKind: 'floppy', tailKind: 'pom', markings: 'none', neckY: 113, hatY: 44, eyeY: 83 },
    legacySpecies: 'dog',
  },
  {
    id: 'husky',
    name: 'Husky Tuyết',
    shortName: 'Husky',
    icon: '🐺',
    group: 'dog',
    rarity: 'rare',
    furColor: '#8d99a6',
    bellyColor: '#fbfcfd',
    earColor: '#56616d',
    collarColor: '#7cb5c9',
    biteChance: 0.52,
    upgradeCostCoins: 1900,
    requiredLevel: 4,
    description: 'Mặt nạ xám trắng nổi bật, đôi mắt xanh băng tinh nghịch đầy năng lượng.',
    skill: {
      icon: '⚡',
      label: '-8% thời gian lớn cây & +8% đuổi trộm',
      effects: { crop_growth_speed_pct: 8 },
      guardBonus: 0.08,
    },
    anatomy: { bodyKind: 'dog', earKind: 'pointed', tailKind: 'curl', markings: 'husky', neckY: 112, hatY: 45, eyeY: 82, eyeColor: '#38bdf8' },
    legacySpecies: 'wolf',
  },
  {
    id: 'golden_retriever',
    name: 'Golden Retriever',
    shortName: 'Golden',
    icon: '🦮',
    group: 'dog',
    rarity: 'rare',
    furColor: '#f1c77d',
    bellyColor: '#fff8e7',
    earColor: '#d9a452',
    collarColor: '#69a282',
    biteChance: 0.45,
    upgradeCostCoins: 1750,
    requiredLevel: 4,
    description: 'Hiền lành, nụ cười rạng rỡ như nắng mai, luôn quấn quýt bên chủ nhân.',
    skill: {
      icon: '☀️',
      label: '+10% XP thu hoạch & -8% tụt vui',
      effects: { harvest_xp_pct: 10, pet_decay_reduce_pct: 8 },
    },
    anatomy: { bodyKind: 'dog', earKind: 'floppy', tailKind: 'fluffy', markings: 'none', neckY: 113, hatY: 46, eyeY: 82 },
    legacySpecies: 'dog',
  },

  // ================= NHÓM MÈO (6) =================
  {
    id: 'tabby_cat',
    name: 'Mèo Mướp',
    shortName: 'Mèo Mướp',
    icon: '🐱',
    group: 'cat',
    rarity: 'common',
    furColor: '#d9a97c',
    bellyColor: '#fdf4e7',
    earColor: '#b07b4f',
    collarColor: '#7ca792',
    biteChance: 0.34,
    upgradeCostCoins: 750,
    requiredLevel: 1,
    description: 'Bộ lông sọc nâu ấm áp quen thuộc, rất mê ngủ trưa dưới ánh nắng cửa sổ.',
    skill: {
      icon: '🎣',
      label: '+8% XP câu cá',
      effects: { fishing_xp_pct: 8 },
    },
    anatomy: { bodyKind: 'cat', earKind: 'cat', tailKind: 'long', markings: 'tabby', neckY: 113, hatY: 46, eyeY: 83, accentColor: '#8d5b34' },
    legacySpecies: 'cat',
  },
  {
    id: 'british_shorthair',
    name: 'Mèo Anh Lông Ngắn',
    shortName: 'Mèo Anh',
    icon: '🐈',
    group: 'cat',
    rarity: 'common',
    furColor: '#a6b1bc',
    bellyColor: '#e4e8ec',
    earColor: '#7e8a96',
    collarColor: '#d9b26f',
    biteChance: 0.38,
    upgradeCostCoins: 1200,
    requiredLevel: 3,
    description: 'Mũm mĩm màu xám xanh pastel, đôi mắt hổ phách to tròn dịu dàng.',
    skill: {
      icon: '💰',
      label: '+10% Vàng bán & -6% tụt vui',
      effects: { sell_gold_pct: 10, pet_decay_reduce_pct: 6 },
    },
    anatomy: { bodyKind: 'cat', earKind: 'cat', tailKind: 'long', markings: 'none', neckY: 113, hatY: 47, eyeY: 83, eyeColor: '#d97706' },
    legacySpecies: 'cat',
  },
  {
    id: 'calico_cat',
    name: 'Mèo Tam Thể',
    shortName: 'Tam Thể',
    icon: '😻',
    group: 'cat',
    rarity: 'rare',
    furColor: '#fff8ef',
    bellyColor: '#fffdf9',
    earColor: '#e59a54',
    collarColor: '#e799a3',
    biteChance: 0.4,
    upgradeCostCoins: 1400,
    requiredLevel: 3,
    description: 'Lông trắng điểm mảng cam - đen mềm mại mang lại may mắn cho gia chủ.',
    skill: {
      icon: '🍀',
      label: '+6% cá hiếm & +6% Vàng bán',
      effects: { fishing_rare_pct: 6, sell_gold_pct: 6 },
    },
    anatomy: { bodyKind: 'cat', earKind: 'cat', tailKind: 'long', markings: 'calico', neckY: 113, hatY: 46, eyeY: 83 },
    legacySpecies: 'cat',
  },
  {
    id: 'munchkin_cat',
    name: 'Mèo Munchkin Chân Ngắn',
    shortName: 'Munchkin',
    icon: '🐾',
    group: 'cat',
    rarity: 'rare',
    furColor: '#f7dec3',
    bellyColor: '#fffbf4',
    earColor: '#e3b083',
    collarColor: '#f2a6b3',
    biteChance: 0.35,
    upgradeCostCoins: 1650,
    requiredLevel: 4,
    description: 'Chân ngắn xíu siêu đáng yêu, mỗi lần nhảy tưng tưng đều khiến ai cũng tan chảy.',
    skill: {
      icon: '⚙️',
      label: '-8% thời gian nhà máy & +5% XP thu hoạch',
      effects: { mill_speed_pct: 8, harvest_xp_pct: 5 },
    },
    anatomy: { bodyKind: 'cat', earKind: 'cat', tailKind: 'fluffy', markings: 'none', neckY: 116, hatY: 50, eyeY: 86, scale: 0.96 },
    legacySpecies: 'cat',
  },
  {
    id: 'persian_cat',
    name: 'Mèo Ba Tư',
    shortName: 'Ba Tư',
    icon: '🤍',
    group: 'cat',
    rarity: 'epic',
    furColor: '#f9f5f0',
    bellyColor: '#ffffff',
    earColor: '#e5d5c6',
    collarColor: '#c4a6e3',
    biteChance: 0.4,
    upgradeCostCoins: 3200,
    requiredLevel: 6,
    description: 'Bộ lông trắng xù quý phái như cục mây nhỏ, ánh mắt mơ màng kiêu sa.',
    skill: {
      icon: '💎',
      label: '+8% rơi Kim cương & +10% Vàng bán',
      effects: { gem_drop_pct: 8, sell_gold_pct: 10 },
    },
    anatomy: { bodyKind: 'cat', earKind: 'small', tailKind: 'fluffy', markings: 'none', neckY: 113, hatY: 45, eyeY: 83, eyeColor: '#5b8fb9' },
    legacySpecies: 'cat',
  },
  {
    id: 'black_cat',
    name: 'Mèo Mun',
    shortName: 'Mèo Mun',
    icon: '🐈‍⬛',
    group: 'cat',
    rarity: 'epic',
    furColor: '#3f3d47',
    bellyColor: '#555261',
    earColor: '#2d2b33',
    collarColor: '#e9c46a',
    biteChance: 0.48,
    upgradeCostCoins: 2900,
    upgradeCostGems: 8,
    requiredLevel: 6,
    description: 'Đôi mắt vàng sáng lung linh như ánh trăng, cực kỳ nhạy bén khi ra ao câu cá.',
    skill: {
      icon: '🎣',
      label: '+10% cá hiếm / báu vật khi câu',
      effects: { fishing_rare_pct: 10, fishing_xp_pct: 6 },
    },
    anatomy: { bodyKind: 'cat', earKind: 'cat', tailKind: 'long', markings: 'none', neckY: 113, hatY: 46, eyeY: 83, eyeColor: '#facc15', noseColor: '#f4a4b4' },
    legacySpecies: 'cat',
  },

  // ================= NHÓM RỪNG & ĐÁNG YÊU (6) =================
  {
    id: 'panda',
    name: 'Gấu Trúc (Panda)',
    shortName: 'Gấu Trúc',
    icon: '🐼',
    group: 'forest',
    rarity: 'epic',
    furColor: '#f9fafb',
    bellyColor: '#ffffff',
    earColor: '#2d3138',
    collarColor: '#7cb342',
    biteChance: 0.48,
    upgradeCostCoins: 3800,
    upgradeCostGems: 12,
    requiredLevel: 5,
    description: 'Tròn ủng đen trắng siêu cưng, mê nhất măng trúc tươi và trụ tre leo trèo!',
    skill: {
      icon: '🎋',
      label: '+15% XP thu hoạch & -10% giờ cây lớn',
      effects: { harvest_xp_pct: 15, crop_growth_speed_pct: 10 },
    },
    anatomy: { bodyKind: 'bear', earKind: 'round', tailKind: 'pom', markings: 'panda', neckY: 114, hatY: 45, eyeY: 83, accentColor: '#2d3138' },
    legacySpecies: 'rabbit',
  },
  {
    id: 'red_panda',
    name: 'Gấu Trúc Đỏ',
    shortName: 'Trúc Đỏ',
    icon: '🦊',
    group: 'forest',
    rarity: 'epic',
    furColor: '#d97343',
    bellyColor: '#5c3b30',
    earColor: '#fff7ee',
    collarColor: '#8ab17d',
    biteChance: 0.44,
    upgradeCostCoins: 3500,
    requiredLevel: 7,
    description: 'Đuôi sọc cam nâu xù to và đôi má trắng tròn xoe lúc nào cũng tươi cười.',
    skill: {
      icon: '🌿',
      label: '+12% XP thu hoạch & -8% giờ nhà máy',
      effects: { harvest_xp_pct: 12, mill_speed_pct: 8 },
    },
    anatomy: { bodyKind: 'bear', earKind: 'round', tailKind: 'bushy', markings: 'red_panda', neckY: 114, hatY: 45, eyeY: 83, accentColor: '#6d3e28', secondaryColor: '#fff6eb' },
    legacySpecies: 'cat',
  },
  {
    id: 'snow_fox',
    name: 'Cáo Tuyết',
    shortName: 'Cáo Tuyết',
    icon: '❄️',
    group: 'forest',
    rarity: 'epic',
    furColor: '#f4f7fb',
    bellyColor: '#ffffff',
    earColor: '#d6e4f2',
    collarColor: '#8eb8e5',
    biteChance: 0.5,
    upgradeCostCoins: 3400,
    upgradeCostGems: 10,
    requiredLevel: 6,
    description: 'Lông trắng mượt như tuyết đầu mùa, nhanh nhẹn giúp nhà máy chạy vèo vèo.',
    skill: {
      icon: '⚙️',
      label: '-10% thời gian chế biến nhà máy',
      effects: { mill_speed_pct: 10, crop_growth_speed_pct: 5 },
    },
    anatomy: { bodyKind: 'fox', earKind: 'pointed', tailKind: 'bushy', markings: 'none', neckY: 112, hatY: 45, eyeY: 82, eyeColor: '#4f7cac' },
    legacySpecies: 'wolf',
  },
  {
    id: 'squirrel',
    name: 'Sóc Bông',
    shortName: 'Sóc Bông',
    icon: '🐿️',
    group: 'forest',
    rarity: 'common',
    furColor: '#c98856',
    bellyColor: '#faebd7',
    earColor: '#a36539',
    collarColor: '#e9c46a',
    biteChance: 0.3,
    upgradeCostCoins: 950,
    requiredLevel: 2,
    description: 'Hai má phồng chứa đầy hạt dẻ, chiếc đuôi cong vút mềm mại cực đáng yêu.',
    skill: {
      icon: '🌰',
      label: '+8% XP thu hoạch',
      effects: { harvest_xp_pct: 8 },
    },
    anatomy: { bodyKind: 'rodent', earKind: 'tuft', tailKind: 'fluffy', markings: 'none', neckY: 114, hatY: 48, eyeY: 84 },
    legacySpecies: 'rabbit',
  },
  {
    id: 'hedgehog',
    name: 'Nhím Kiểng',
    shortName: 'Nhím Kiểng',
    icon: '🦔',
    group: 'forest',
    rarity: 'rare',
    furColor: '#d9b99b',
    bellyColor: '#fff6eb',
    earColor: '#a17c60',
    collarColor: '#f4a261',
    biteChance: 0.42,
    upgradeCostCoins: 1600,
    requiredLevel: 4,
    description: 'Tấm lưng nâu hạt dẻ tròn vo ấm áp và chiếc mũi đen xinh xắn luôn đánh hơi.',
    skill: {
      icon: '🛡️',
      label: 'Đuổi trộm & +8% Vàng bán',
      effects: { sell_gold_pct: 8 },
      guardBonus: 0.12,
    },
    anatomy: { bodyKind: 'hedgehog', earKind: 'small', tailKind: 'none', markings: 'none', neckY: 116, hatY: 48, eyeY: 88, accentColor: '#8d6e53' },
    legacySpecies: 'rabbit',
  },
  {
    id: 'koala',
    name: 'Gấu Koala',
    shortName: 'Koala',
    icon: '🐨',
    group: 'forest',
    rarity: 'rare',
    furColor: '#b0b7bd',
    bellyColor: '#eff2f4',
    earColor: '#98a1a8',
    collarColor: '#90be6d',
    biteChance: 0.35,
    upgradeCostCoins: 2100,
    requiredLevel: 5,
    description: 'Đôi tai tròn bông xù và chiếc mũi bầu dục hiền khô, rất thích lá bạch đàn.',
    skill: {
      icon: '🍃',
      label: '-12% tụt vui & -6% thời gian cây lớn',
      effects: { pet_decay_reduce_pct: 12, crop_growth_speed_pct: 6 },
    },
    anatomy: { bodyKind: 'bear', earKind: 'round', tailKind: 'none', markings: 'none', neckY: 114, hatY: 46, eyeY: 84, noseColor: '#4b5563' },
    legacySpecies: 'rabbit',
  },

  // ================= NHÓM NHỎ XINH / ĐỒNG CỎ (6) =================
  {
    id: 'lop_bunny',
    name: 'Thỏ Lop Tai Cụp',
    shortName: 'Thỏ Lop',
    icon: '🐰',
    group: 'meadow',
    rarity: 'common',
    furColor: '#f4ece3',
    bellyColor: '#fffaf5',
    earColor: '#d9c5b4',
    collarColor: '#a9c7a4',
    biteChance: 0.32,
    upgradeCostCoins: 900,
    requiredLevel: 2,
    description: 'Đôi tai dài cụp mềm ôm lấy má hồng, thích nhất cà rốt non giòn ngọt.',
    skill: {
      icon: '🥕',
      label: '-8% thời gian cây lớn',
      effects: { crop_growth_speed_pct: 8 },
    },
    anatomy: { bodyKind: 'rabbit', earKind: 'lop', tailKind: 'pom', markings: 'none', neckY: 114, hatY: 46, eyeY: 83 },
    legacySpecies: 'rabbit',
  },
  {
    id: 'hamster',
    name: 'Hamster Má Phồng',
    shortName: 'Hamster',
    icon: '🐹',
    group: 'meadow',
    rarity: 'common',
    furColor: '#f3cfa0',
    bellyColor: '#fffdf7',
    earColor: '#e2ae79',
    collarColor: '#f6a8b8',
    biteChance: 0.25,
    upgradeCostCoins: 650,
    requiredLevel: 1,
    description: 'Nhỏ xíu tròn vo như viên mochi vàng kem, chạy bánh xe không biết mệt!',
    skill: {
      icon: '🌻',
      label: '+6% XP thu hoạch & -5% tụt vui',
      effects: { harvest_xp_pct: 6, pet_decay_reduce_pct: 5 },
    },
    anatomy: { bodyKind: 'rodent', earKind: 'small', tailKind: 'pom', markings: 'none', neckY: 118, hatY: 50, eyeY: 88, scale: 0.94 },
    legacySpecies: 'rabbit',
  },
  {
    id: 'guinea_pig',
    name: 'Chuột Lang (Guinea Pig)',
    shortName: 'Chuột Lang',
    icon: '🥔',
    group: 'meadow',
    rarity: 'common',
    furColor: '#e8b88a',
    bellyColor: '#fffaf2',
    earColor: '#c9885b',
    collarColor: '#81c784',
    biteChance: 0.28,
    upgradeCostCoins: 850,
    requiredLevel: 2,
    description: 'Thân hình ú nu ba mảng màu cam trắng nâu, kêu "chíp chíp" mỗi khi đói bụng.',
    skill: {
      icon: '🥬',
      label: '+7% XP thu hoạch & +5% Vàng bán',
      effects: { harvest_xp_pct: 7, sell_gold_pct: 5 },
    },
    anatomy: { bodyKind: 'capybara', earKind: 'floppy', tailKind: 'none', markings: 'guinea', neckY: 118, hatY: 50, eyeY: 86, accentColor: '#9c6644' },
    legacySpecies: 'rabbit',
  },
  {
    id: 'capybara',
    name: 'Capybara (Chuột Lang Nước)',
    shortName: 'Capybara',
    icon: '🍊',
    group: 'meadow',
    rarity: 'epic',
    furColor: '#c89b6e',
    bellyColor: '#e5c6a0',
    earColor: '#9e7047',
    collarColor: '#f59e0b',
    biteChance: 0.35,
    upgradeCostCoins: 3600,
    upgradeCostGems: 10,
    requiredLevel: 6,
    description: 'Biểu tượng bình yên thân thiện nhất nông trại, mê ngâm bồn nước nóng và dưa hấu mát!',
    skill: {
      icon: '♨️',
      label: '-15% tụt vui & +10% XP câu cá',
      effects: { pet_decay_reduce_pct: 15, fishing_xp_pct: 10 },
    },
    anatomy: { bodyKind: 'capybara', earKind: 'small', tailKind: 'none', markings: 'none', neckY: 116, hatY: 48, eyeY: 82, noseColor: '#7a543e' },
    legacySpecies: 'rabbit',
  },
  {
    id: 'otter',
    name: 'Rái Cá Sông',
    shortName: 'Rái Cá',
    icon: '🦦',
    group: 'meadow',
    rarity: 'rare',
    furColor: '#a67b5b',
    bellyColor: '#efe1cf',
    earColor: '#7d563c',
    collarColor: '#63b3ed',
    biteChance: 0.38,
    upgradeCostCoins: 2200,
    requiredLevel: 5,
    description: 'Bơi lội siêu đẳng, thích nắm tay ngủ trên mặt nước và tìm cá béo cho chủ.',
    skill: {
      icon: '🐟',
      label: '+12% XP câu cá & +6% cá hiếm',
      effects: { fishing_xp_pct: 12, fishing_rare_pct: 6 },
    },
    anatomy: { bodyKind: 'otter', earKind: 'small', tailKind: 'otter', markings: 'none', neckY: 114, hatY: 46, eyeY: 82 },
    legacySpecies: 'rabbit',
  },
  {
    id: 'alpaca',
    name: 'Lạc Đà Alpaca',
    shortName: 'Alpaca',
    icon: '🦙',
    group: 'meadow',
    rarity: 'rare',
    furColor: '#faf4ec',
    bellyColor: '#ffffff',
    earColor: '#e8dac8',
    collarColor: '#e07a5f',
    biteChance: 0.4,
    upgradeCostCoins: 2600,
    requiredLevel: 6,
    description: 'Cổ cao lông xoăn bồng bềnh như len thượng hạng, giúp xưởng chế biến hoạt động nhanh.',
    skill: {
      icon: '🧶',
      label: '-10% thời gian nhà máy',
      effects: { mill_speed_pct: 10 },
    },
    anatomy: { bodyKind: 'alpaca', earKind: 'pointed', tailKind: 'pom', markings: 'none', neckY: 110, hatY: 36, eyeY: 74 },
    legacySpecies: 'rabbit',
  },

  // ================= NHÓM CHIM & THẦN THOẠI / ĐẶC BIỆT (6) =================
  {
    id: 'cockatiel',
    name: 'Vẹt Cockatiel',
    shortName: 'Vẹt Vàng',
    icon: '🦜',
    group: 'mythic',
    rarity: 'rare',
    furColor: '#f7efd6',
    bellyColor: '#fffdf5',
    earColor: '#f2ca52',
    collarColor: '#f28b82',
    biteChance: 0.34,
    upgradeCostCoins: 1800,
    requiredLevel: 4,
    description: 'Chỏm mào vàng dựng vui nhộn cùng hai đốm má cam tròn lúc nào cũng huýt sáo.',
    skill: {
      icon: '🎵',
      label: '+8% Vàng bán & +8% XP câu cá',
      effects: { sell_gold_pct: 8, fishing_xp_pct: 8 },
    },
    anatomy: { bodyKind: 'bird', earKind: 'crest', tailKind: 'long', markings: 'cockatiel', neckY: 112, hatY: 46, eyeY: 82, accentColor: '#f5b841', cheeksColor: '#f28482' },
    legacySpecies: 'cat',
  },
  {
    id: 'penguin',
    name: 'Chim Cánh Cụt',
    shortName: 'Cánh Cụt',
    icon: '🐧',
    group: 'mythic',
    rarity: 'rare',
    furColor: '#4c5b6e',
    bellyColor: '#f8fafc',
    earColor: '#364252',
    collarColor: '#38bdf8',
    biteChance: 0.36,
    upgradeCostCoins: 2300,
    requiredLevel: 5,
    description: 'Đi lạch bạch siêu đáng yêu, bụng trắng mũm mĩm và cực giỏi lặn bắt cá tươi.',
    skill: {
      icon: '🧊',
      label: '+10% XP câu cá & +6% cá hiếm',
      effects: { fishing_xp_pct: 10, fishing_rare_pct: 6 },
    },
    anatomy: { bodyKind: 'bird', earKind: 'none', tailKind: 'stub', markings: 'penguin', neckY: 112, hatY: 44, eyeY: 80, accentColor: '#f59e0b' },
    legacySpecies: 'rabbit',
  },
  {
    id: 'snowy_owl',
    name: 'Cú Tuyết',
    shortName: 'Cú Tuyết',
    icon: '🦉',
    group: 'mythic',
    rarity: 'epic',
    furColor: '#f4f5f7',
    bellyColor: '#ffffff',
    earColor: '#d7dce3',
    collarColor: '#9f87af',
    biteChance: 0.46,
    upgradeCostCoins: 3300,
    upgradeCostGems: 8,
    requiredLevel: 7,
    description: 'Bộ lông trắng điểm vệt xám thanh tao, canh giữ trang trại cả ngày lẫn đêm.',
    skill: {
      icon: '🌙',
      label: '+12% XP thu hoạch & +10% đuổi trộm',
      effects: { harvest_xp_pct: 12 },
      guardBonus: 0.1,
    },
    anatomy: { bodyKind: 'bird', earKind: 'tuft', tailKind: 'stub', markings: 'owl', neckY: 112, hatY: 44, eyeY: 80, eyeColor: '#eab308', accentColor: '#9ca3af' },
    legacySpecies: 'cat',
  },
  {
    id: 'mini_dragon',
    name: 'Rồng Con Mini',
    shortName: 'Rồng Con',
    icon: '🐉',
    group: 'mythic',
    rarity: 'legendary',
    furColor: '#76c4a8',
    bellyColor: '#e9f7df',
    earColor: '#4e9b81',
    collarColor: '#f4a261',
    biteChance: 0.6,
    upgradeCostCoins: 6500,
    upgradeCostGems: 35,
    requiredLevel: 10,
    description: 'Cặp sừng bé xíu và đôi cánh nhỏ xinh, thổi ra ánh sao lấp lánh mang lại tài lộc.',
    skill: {
      icon: '🔥',
      label: '+12% Vàng bán, +12% rơi Kim cương & -10% giờ nhà máy',
      effects: { sell_gold_pct: 12, gem_drop_pct: 12, mill_speed_pct: 10 },
      guardBonus: 0.15,
    },
    anatomy: { bodyKind: 'dragon', earKind: 'horn', tailKind: 'dragon', markings: 'none', neckY: 114, hatY: 42, eyeY: 82, accentColor: '#f6bd60', secondaryColor: '#e76f51' },
    legacySpecies: 'wolf',
  },
  {
    id: 'mini_unicorn',
    name: 'Kỳ Lân (Unicorn) Mini',
    shortName: 'Kỳ Lân',
    icon: '🦄',
    group: 'mythic',
    rarity: 'legendary',
    furColor: '#fff9fc',
    bellyColor: '#ffffff',
    earColor: '#f7c6da',
    collarColor: '#b8e1ff',
    biteChance: 0.5,
    upgradeCostCoins: 0,
    upgradeCostGems: 0,
    requiredLevel: 1,
    description: 'Thú cưng ĐỘC QUYỀN không bán bằng Vàng! Bờm cầu vồng pastel và chiếc sừng vàng tỏa sáng, mang đến phép màu cho cả nông trại.',
    skill: {
      icon: '🌈',
      label: 'Tự bắt sâu 1 lần/ngày, +5% Vàng bán, +10% cá hiếm & +12% XP thu hoạch',
      effects: { sell_gold_pct: 5, fishing_rare_pct: 10, harvest_xp_pct: 12 },
    },
    exclusiveBadge: 'achievement',
    exclusiveHint: 'Nhận từ mốc Điểm danh 14 ngày liên tục!',
    anatomy: { bodyKind: 'unicorn', earKind: 'unicorn_horn', tailKind: 'unicorn', markings: 'unicorn_mane', neckY: 112, hatY: 40, eyeY: 80, accentColor: '#f5b7d2', secondaryColor: '#98d8f5' },
    legacySpecies: 'rabbit',
  },
  {
    id: 'kitsune',
    name: 'Hồ Ly 9 Đuôi Nhỏ',
    shortName: 'Hồ Ly',
    icon: '🦊',
    group: 'mythic',
    rarity: 'legendary',
    furColor: '#fff4ec',
    bellyColor: '#ffffff',
    earColor: '#f08a6c',
    collarColor: '#e63946',
    biteChance: 0.58,
    upgradeCostCoins: 8000,
    upgradeCostGems: 45,
    requiredLevel: 15,
    description: 'Linh thú nhỏ bé với chùm đuôi bồng bềnh đầu hồng, ban phước lành khắp trang trại.',
    skill: {
      icon: '✨',
      label: '+15% XP thu hoạch, +12% Vàng bán & -10% giờ cây lớn',
      effects: { harvest_xp_pct: 15, sell_gold_pct: 12, crop_growth_speed_pct: 10 },
      guardBonus: 0.12,
    },
    anatomy: { bodyKind: 'fox', earKind: 'pointed', tailKind: 'kitsune', markings: 'none', neckY: 112, hatY: 44, eyeY: 82, accentColor: '#f07167', secondaryColor: '#fde2cf' },
    legacySpecies: 'wolf',
  },
];

// Backward-compatible DogBreedConfig[] view for existing farm map props
export const LEGACY_DOG_BREEDS: DogBreedConfig[] = PET_SPECIES_CONFIG.map(p => ({
  id: p.id,
  name: p.name,
  icon: p.icon,
  species: p.legacySpecies,
  furColor: p.furColor,
  bellyColor: p.bellyColor,
  earColor: p.earColor,
  collarColor: p.collarColor,
  biteChance: p.biteChance,
  upgradeCost: p.upgradeCostCoins,
  requiredLevel: p.requiredLevel,
  description: p.description,
}));

// ================= 20 MÓN ĐỒ ĂN =================
export const PET_FOODS_CONFIG: PetFoodConfig[] = [
  {
    id: 'pet_bone',
    name: 'Xương gặm',
    icon: '🦴',
    rarity: 'common',
    buyPriceCoins: 40,
    requiredLevel: 1,
    hungerGain: 28,
    happinessGain: 10,
    friendlinessGain: 4,
    guardHours: 1,
    compatibleGroups: ['dog'],
    favoritePetIds: ['yellow_dog', 'corgi', 'shepherd', 'golden_retriever'],
    description: 'Chiếc xương giòn thơm giúp cún cưng gặm vui cả buổi.',
  },
  {
    id: 'food_dog_kibble',
    name: 'Hạt chó cao cấp',
    icon: '🥣',
    rarity: 'rare',
    buyPriceCoins: 95,
    requiredLevel: 1,
    hungerGain: 42,
    happinessGain: 14,
    friendlinessGain: 6,
    guardHours: 2,
    xpBonus: 10,
    compatibleGroups: ['dog'],
    favoritePetIds: ['shepherd', 'husky', 'poodle', 'golden_retriever'],
    description: 'Giàu dinh dưỡng cho bộ lông mượt mà và tràn đầy năng lượng.',
  },
  {
    id: 'food_salmon_fresh',
    name: 'Cá hồi tươi',
    icon: '🍣',
    rarity: 'rare',
    buyPriceCoins: 110,
    requiredLevel: 2,
    hungerGain: 40,
    happinessGain: 18,
    friendlinessGain: 8,
    guardHours: 2.5,
    xpBonus: 15,
    compatibleGroups: ['cat', 'meadow', 'mythic'],
    favoritePetIds: ['tabby_cat', 'british_shorthair', 'otter', 'penguin'],
    description: 'Lát cá hồi hồng cam béo ngậy, khoái khẩu của mèo và rái cá.',
  },
  {
    id: 'pet_salmon_pate',
    name: 'Pate mèo',
    icon: '🥫',
    rarity: 'rare',
    buyPriceCoins: 130,
    requiredLevel: 2,
    hungerGain: 46,
    happinessGain: 20,
    friendlinessGain: 9,
    guardHours: 3,
    xpBonus: 20,
    compatibleGroups: ['cat'],
    favoritePetIds: ['calico_cat', 'munchkin_cat', 'persian_cat', 'black_cat'],
    description: 'Hương cá hồi mịn màng thơm lừng, mèo nào cũng mê mẩn.',
  },
  {
    id: 'food_bamboo',
    name: 'Măng trúc tươi',
    icon: '🎋',
    rarity: 'epic',
    buyPriceCoins: 165,
    requiredLevel: 3,
    hungerGain: 50,
    happinessGain: 24,
    friendlinessGain: 12,
    guardHours: 3.5,
    xpBonus: 25,
    compatibleGroups: ['forest'],
    favoritePetIds: ['panda', 'red_panda'],
    description: 'Món tủ số 1 của Gấu Trúc & Gấu Trúc Đỏ! Thưởng x1.5 thân thiết.',
  },
  {
    id: 'food_carrot',
    name: 'Cà rốt non',
    icon: '🥕',
    rarity: 'common',
    buyPriceCoins: 45,
    requiredLevel: 1,
    hungerGain: 26,
    happinessGain: 12,
    friendlinessGain: 5,
    guardHours: 1,
    compatibleGroups: ['meadow', 'forest'],
    favoritePetIds: ['lop_bunny', 'guinea_pig', 'alpaca'],
    description: 'Giòn tan ngọt dịu, thỏ tai cụp gặm rộp rộp cả ngày.',
  },
  {
    id: 'food_cabbage',
    name: 'Bắp cải ngọt',
    icon: '🥬',
    rarity: 'common',
    buyPriceCoins: 42,
    requiredLevel: 1,
    hungerGain: 25,
    happinessGain: 10,
    friendlinessGain: 4,
    guardHours: 1,
    compatibleGroups: ['meadow'],
    favoritePetIds: ['guinea_pig', 'lop_bunny', 'capybara'],
    description: 'Lá bắp cải xanh mướt mọng nước, rất tốt cho hệ tiêu hóa thú nhỏ.',
  },
  {
    id: 'food_strawberry',
    name: 'Dâu tây rừng',
    icon: '🍓',
    rarity: 'rare',
    buyPriceCoins: 90,
    requiredLevel: 2,
    hungerGain: 30,
    happinessGain: 22,
    friendlinessGain: 9,
    guardHours: 2,
    compatibleGroups: ['forest', 'meadow', 'mythic'],
    favoritePetIds: ['squirrel', 'hedgehog', 'hamster', 'mini_unicorn'],
    description: 'Chua ngọt thơm lừng, bé cưng nào ăn cũng cười tít mắt.',
  },
  {
    id: 'food_chestnut',
    name: 'Hạt dẻ',
    icon: '🌰',
    rarity: 'common',
    buyPriceCoins: 55,
    requiredLevel: 1,
    hungerGain: 28,
    happinessGain: 14,
    friendlinessGain: 5,
    guardHours: 1.5,
    compatibleGroups: ['forest', 'meadow'],
    favoritePetIds: ['squirrel', 'hamster', 'hedgehog'],
    description: 'Béo bùi thơm nức, Sóc Bông thích giấu đầy hai bên má.',
  },
  {
    id: 'food_honey',
    name: 'Mật ong rừng',
    icon: '🍯',
    rarity: 'epic',
    buyPriceCoins: 175,
    requiredLevel: 4,
    hungerGain: 44,
    happinessGain: 26,
    friendlinessGain: 12,
    guardHours: 3,
    xpBonus: 22,
    compatibleGroups: ['forest', 'mythic'],
    favoritePetIds: ['panda', 'red_panda', 'koala', 'kitsune'],
    description: 'Vàng óng ngọt thanh, tiếp thêm sinh lực và niềm vui tức thì.',
  },
  {
    id: 'food_warm_milk',
    name: 'Sữa ấm',
    icon: '🥛',
    rarity: 'common',
    buyPriceCoins: 50,
    requiredLevel: 1,
    hungerGain: 24,
    happinessGain: 18,
    friendlinessGain: 7,
    guardHours: 1.5,
    compatibleGroups: ['cat', 'dog', 'meadow'],
    favoritePetIds: ['munchkin_cat', 'persian_cat', 'poodle', 'lop_bunny'],
    description: 'Chén sữa ấm dịu bụng giúp bé cưng ngủ ngon và thân thiết hơn.',
  },
  {
    id: 'food_pet_biscuit',
    name: 'Bánh quy thú cưng',
    icon: '🍪',
    rarity: 'common',
    buyPriceCoins: 95, // ~1.5x backup price vs self-milled pet food
    requiredLevel: 1,
    hungerGain: 28,
    happinessGain: 12,
    friendlinessGain: 4,
    guardHours: 1.5,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['corgi', 'yellow_dog', 'hamster', 'cockatiel'],
    description: 'Bánh quy cơ bản mua ở cửa hàng — tự xay tại Xưởng Thức Ăn ngon & nhiều XP hơn!',
  },
  {
    id: 'food_milled_pet',
    name: 'Thức Ăn Thú Cưng (Tự xay)',
    icon: '🥣',
    rarity: 'rare',
    buyPriceCoins: 0,
    requiredLevel: 1,
    hungerGain: 45,
    happinessGain: 20,
    friendlinessGain: 8,
    guardHours: 2.5,
    xpBonus: 15,
    craftOnly: true,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['yellow_dog', 'corgi', 'munchkin_cat', 'lop_bunny'],
    description: 'Tự xay từ Cà rốt & Lúa nước: +45 no, +20 vui vẻ, +8 thân thiết & +15 XP!',
  },
  {
    id: 'food_milled_treat',
    name: 'Bánh Thưởng Thú Cưng',
    icon: '🧁',
    rarity: 'epic',
    buyPriceCoins: 0,
    requiredLevel: 1,
    hungerGain: 60,
    happinessGain: 100, // Hồi đầy độ vui vẻ!
    friendlinessGain: 14,
    guardHours: 4,
    xpBonus: 32,
    craftOnly: true,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['yellow_dog', 'corgi', 'golden_retriever', 'persian_cat', 'mini_unicorn'],
    description: 'Tự xay từ Trứng gà, Dâu tây & Lúa nước: hồi ĐẦY độ vui vẻ +32 XP thưởng!',
  },
  {
    id: 'food_shrimp',
    name: 'Tôm luộc',
    icon: '🦐',
    rarity: 'rare',
    buyPriceCoins: 120,
    requiredLevel: 3,
    hungerGain: 38,
    happinessGain: 20,
    friendlinessGain: 9,
    guardHours: 2.5,
    compatibleGroups: ['cat', 'meadow', 'mythic'],
    favoritePetIds: ['otter', 'penguin', 'black_cat', 'snowy_owl'],
    description: 'Tôm đỏ tươi ngọt thịt, món ăn cực phẩm cho các bé thích bơi lội.',
  },
  {
    id: 'food_eucalyptus',
    name: 'Trái bạch đàn',
    icon: '🌿',
    rarity: 'rare',
    buyPriceCoins: 105,
    requiredLevel: 3,
    hungerGain: 36,
    happinessGain: 20,
    friendlinessGain: 10,
    guardHours: 2.5,
    compatibleGroups: ['forest', 'meadow'],
    favoritePetIds: ['koala', 'alpaca'],
    description: 'Hương thơm dễ chịu đặc trưng, món ruột của Gấu Koala.',
  },
  {
    id: 'food_watermelon',
    name: 'Dưa hấu mát',
    icon: '🍉',
    rarity: 'rare',
    buyPriceCoins: 115,
    requiredLevel: 3,
    hungerGain: 40,
    happinessGain: 24,
    friendlinessGain: 10,
    guardHours: 2.5,
    compatibleGroups: ['meadow', 'forest'],
    favoritePetIds: ['capybara', 'guinea_pig', 'panda'],
    description: 'Mọng nước giải nhiệt mùa hè, Capybara rất thích đội vỏ dưa lên đầu!',
  },
  {
    id: 'food_sunflower_seed',
    name: 'Hạt hướng dương',
    icon: '🌻',
    rarity: 'common',
    buyPriceCoins: 48,
    requiredLevel: 1,
    hungerGain: 24,
    happinessGain: 16,
    friendlinessGain: 6,
    guardHours: 1,
    compatibleGroups: ['meadow', 'mythic', 'forest'],
    favoritePetIds: ['hamster', 'cockatiel', 'squirrel'],
    description: 'Món nhâm nhi vui miệng nhất của Hamster và Vẹt Cockatiel.',
  },
  {
    id: 'food_cereal',
    name: 'Ngũ cốc giòn',
    icon: '🌾',
    rarity: 'common',
    buyPriceCoins: 60,
    requiredLevel: 1,
    hungerGain: 32,
    happinessGain: 12,
    friendlinessGain: 5,
    guardHours: 1.5,
    compatibleGroups: ['meadow', 'mythic', 'dog'],
    favoritePetIds: ['alpaca', 'cockatiel', 'snowy_owl'],
    description: 'Hỗn hợp hạt ngũ cốc tự nhiên giàu chất xơ và năng lượng.',
  },
  {
    id: 'food_fish_ball',
    name: 'Cá viên chiên',
    icon: '🍡',
    rarity: 'rare',
    buyPriceCoins: 100,
    requiredLevel: 2,
    hungerGain: 36,
    happinessGain: 20,
    friendlinessGain: 8,
    guardHours: 2,
    compatibleGroups: ['cat', 'dog', 'mythic'],
    favoritePetIds: ['tabby_cat', 'penguin', 'snow_fox', 'kitsune'],
    description: 'Xiên cá viên vàng ươm thơm phức khiến bé cưng vẫy đuôi liên tục.',
  },
  {
    id: 'food_star_candy',
    name: 'Kẹo sao lấp lánh',
    icon: '🌟',
    rarity: 'legendary',
    buyPriceCoins: 280,
    buyPriceGems: 2,
    requiredLevel: 6,
    hungerGain: 52,
    happinessGain: 36,
    friendlinessGain: 16,
    guardHours: 4,
    xpBonus: 45,
    compatibleGroups: ['mythic'],
    favoritePetIds: ['mini_unicorn', 'mini_dragon', 'kitsune'],
    description: 'Món kẹo phép thuật phát sáng rực rỡ cho Kỳ Lân, Rồng Con và Hồ Ly!',
  },
  {
    id: 'food_royal_feast',
    name: 'Bữa tiệc Hoàng Gia',
    icon: '👑',
    rarity: 'legendary',
    buyPriceCoins: 420,
    buyPriceGems: 3,
    requiredLevel: 5,
    hungerGain: 100,
    happinessGain: 45,
    friendlinessGain: 20,
    guardHours: 6,
    xpBonus: 65,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['persian_cat', 'panda', 'mini_dragon', 'mini_unicorn', 'kitsune', 'capybara'],
    description: 'Đại tiệc thịnh soạn no 100%, vui tràn trề và cộng +65 XP cho chủ!',
  },
];

// ================= 20 MÓN ĐỒ CHƠI =================
export const PET_TOYS_CONFIG: PetToyConfig[] = [
  {
    id: 'toy_tennis_ball',
    name: 'Bóng tennis',
    icon: '🎾',
    rarity: 'common',
    buyPriceCoins: 80,
    requiredLevel: 1,
    happinessGain: 18,
    friendlinessGain: 6,
    compatibleGroups: ['dog', 'cat'],
    favoritePetIds: ['yellow_dog', 'golden_retriever', 'corgi', 'husky'],
    description: 'Nảy tưng tưng vui mắt, cún nào cũng thích rượt đuổi.',
    roomVisual: 'ball',
  },
  {
    id: 'toy_rope',
    name: 'Dây thừng kéo co',
    icon: '🪢',
    rarity: 'common',
    buyPriceCoins: 95,
    requiredLevel: 1,
    happinessGain: 20,
    friendlinessGain: 7,
    compatibleGroups: ['dog'],
    favoritePetIds: ['shepherd', 'husky', 'golden_retriever'],
    description: 'Dây bện bền chắc giúp rèn sức mạnh và tăng tình bạn.',
  },
  {
    id: 'toy_feather_wand',
    name: 'Cần câu lông vũ',
    icon: '🪶',
    rarity: 'common',
    buyPriceCoins: 85,
    requiredLevel: 1,
    happinessGain: 22,
    friendlinessGain: 8,
    compatibleGroups: ['cat', 'mythic'],
    favoritePetIds: ['tabby_cat', 'calico_cat', 'munchkin_cat', 'black_cat'],
    description: 'Đu đưa nhẹ nhàng khiến bé mèo bật nhảy chụp lấy không rời.',
  },
  {
    id: 'toy_windup_mouse',
    name: 'Chuột dây cót',
    icon: '🐭',
    rarity: 'rare',
    buyPriceCoins: 140,
    requiredLevel: 2,
    happinessGain: 25,
    friendlinessGain: 9,
    compatibleGroups: ['cat', 'forest'],
    favoritePetIds: ['tabby_cat', 'british_shorthair', 'snow_fox', 'snowy_owl'],
    description: 'Chạy vòng quanh thảm tròn khiến mèo và cú tuyết cực kỳ hào hứng.',
  },
  {
    id: 'toy_hamster_wheel',
    name: 'Bánh xe chạy (Hamster)',
    icon: '🎡',
    rarity: 'rare',
    buyPriceCoins: 170,
    requiredLevel: 2,
    happinessGain: 28,
    friendlinessGain: 10,
    compatibleGroups: ['meadow'],
    favoritePetIds: ['hamster', 'guinea_pig', 'squirrel'],
    description: 'Quay tít êm ru, món tủ của Hamster giúp bé khỏe mạnh suốt ngày.',
    roomVisual: 'wheel',
  },
  {
    id: 'toy_yarn_ball',
    name: 'Bóng len',
    icon: '🧶',
    rarity: 'common',
    buyPriceCoins: 75,
    requiredLevel: 1,
    happinessGain: 18,
    friendlinessGain: 6,
    compatibleGroups: ['cat', 'meadow'],
    favoritePetIds: ['persian_cat', 'calico_cat', 'alpaca', 'lop_bunny'],
    description: 'Cuộn len pastel mềm mịn lăn khắp sàn gỗ ấm cúng.',
    roomVisual: 'yarn',
  },
  {
    id: 'toy_bamboo_tower',
    name: 'Trụ tre leo trèo (Panda)',
    icon: '🎍',
    rarity: 'epic',
    buyPriceCoins: 360,
    requiredLevel: 4,
    happinessGain: 38,
    friendlinessGain: 16,
    xpBonus: 20,
    compatibleGroups: ['forest'],
    favoritePetIds: ['panda', 'red_panda', 'koala'],
    description: 'Khung leo trèo bằng tre tự nhiên cực chắc cho Gấu Trúc & Trúc Đỏ!',
    roomVisual: 'bamboo',
  },
  {
    id: 'toy_cat_tree',
    name: 'Nhà cây mèo (Cat tree)',
    icon: '🏠',
    rarity: 'epic',
    buyPriceCoins: 420,
    requiredLevel: 4,
    happinessGain: 40,
    friendlinessGain: 16,
    xpBonus: 22,
    compatibleGroups: ['cat', 'forest'],
    favoritePetIds: ['british_shorthair', 'persian_cat', 'munchkin_cat', 'black_cat'],
    description: 'Tháp mèo bọc nỉ pastel nhiều tầng để leo trèo và nằm sưởi nắng.',
    roomVisual: 'cattree',
  },
  {
    id: 'toy_squeaky_bone',
    name: 'Xương cao su phát tiếng',
    icon: '🔊',
    rarity: 'common',
    buyPriceCoins: 90,
    requiredLevel: 1,
    happinessGain: 20,
    friendlinessGain: 7,
    compatibleGroups: ['dog'],
    favoritePetIds: ['corgi', 'poodle', 'yellow_dog'],
    description: 'Bóp kêu "chít chít" vui tai khiến cún cưng nghiêng đầu ngạc nhiên.',
  },
  {
    id: 'toy_frisbee',
    name: 'Đĩa bay (Frisbee)',
    icon: '🥏',
    rarity: 'rare',
    buyPriceCoins: 160,
    requiredLevel: 2,
    happinessGain: 26,
    friendlinessGain: 10,
    compatibleGroups: ['dog', 'mythic'],
    favoritePetIds: ['husky', 'golden_retriever', 'shepherd', 'mini_dragon'],
    description: 'Lướt gió xa tít cho những pha nhảy bắt ngoạn mục.',
  },
  {
    id: 'toy_carp_plush',
    name: 'Gối ôm cá chép',
    icon: '🐟',
    rarity: 'rare',
    buyPriceCoins: 185,
    requiredLevel: 3,
    happinessGain: 28,
    friendlinessGain: 12,
    compatibleGroups: ['cat', 'meadow', 'mythic'],
    favoritePetIds: ['otter', 'penguin', 'tabby_cat', 'capybara'],
    description: 'Chiếc gối nhồi bông mềm xốp để ôm ngủ trưa dưới tia nắng vàng.',
    roomVisual: 'fishplush',
  },
  {
    id: 'toy_mystery_box',
    name: 'Hộp giấy bí ẩn',
    icon: '📦',
    rarity: 'common',
    buyPriceCoins: 70,
    requiredLevel: 1,
    happinessGain: 22,
    friendlinessGain: 8,
    compatibleGroups: ['cat', 'forest', 'meadow'],
    favoritePetIds: ['calico_cat', 'munchkin_cat', 'hedgehog', 'hamster'],
    description: 'Đơn giản nhưng gây nghiện — bé nào cũng thích chui vào trốn!',
    roomVisual: 'box',
  },
  {
    id: 'toy_hot_spring',
    name: 'Bồn tắm nước nóng mini (Capybara)',
    icon: '♨️',
    rarity: 'epic',
    buyPriceCoins: 450,
    requiredLevel: 5,
    happinessGain: 45,
    friendlinessGain: 18,
    xpBonus: 28,
    compatibleGroups: ['meadow', 'forest'],
    favoritePetIds: ['capybara', 'otter', 'penguin', 'panda'],
    description: 'Bồn gỗ hinoki bốc khói kèm quả yuzu nổi trên mặt nước thư giãn.',
    roomVisual: 'bathtub',
  },
  {
    id: 'toy_windchime',
    name: 'Chuông gió leng keng',
    icon: '🎐',
    rarity: 'rare',
    buyPriceCoins: 150,
    requiredLevel: 2,
    happinessGain: 24,
    friendlinessGain: 10,
    compatibleGroups: ['mythic', 'forest', 'cat'],
    favoritePetIds: ['kitsune', 'snow_fox', 'cockatiel', 'snowy_owl'],
    description: 'Âm thanh thủy tinh dịu dàng làm dịu tâm trạng mọi thú cưng.',
  },
  {
    id: 'toy_soap_bubbles',
    name: 'Bong bóng xà phòng',
    icon: '🫧',
    rarity: 'common',
    buyPriceCoins: 105,
    requiredLevel: 1,
    happinessGain: 24,
    friendlinessGain: 9,
    compatibleGroups: ['dog', 'cat', 'meadow', 'mythic'],
    favoritePetIds: ['poodle', 'lop_bunny', 'mini_unicorn', 'otter'],
    description: 'Những quả bóng óng ánh bay khắp phòng cho bé vờn bắt thỏa thích.',
  },
  {
    id: 'toy_music_mat',
    name: 'Thảm nhảy nhạc',
    icon: '🎹',
    rarity: 'rare',
    buyPriceCoins: 240,
    requiredLevel: 3,
    happinessGain: 32,
    friendlinessGain: 12,
    xpBonus: 12,
    compatibleGroups: ['dog', 'meadow', 'mythic'],
    favoritePetIds: ['corgi', 'cockatiel', 'penguin', 'alpaca'],
    description: 'Bước lên mỗi ô lại phát ra nốt nhạc pastel rộn ràng vui tai.',
  },
  {
    id: 'toy_wood_puzzle',
    name: 'Bộ xếp hình gỗ',
    icon: '🧩',
    rarity: 'rare',
    buyPriceCoins: 210,
    requiredLevel: 3,
    happinessGain: 26,
    friendlinessGain: 13,
    xpBonus: 16,
    compatibleGroups: ['forest', 'dog', 'mythic'],
    favoritePetIds: ['snowy_owl', 'squirrel', 'shepherd', 'koala'],
    description: 'Trò chơi trí tuệ giấu hạt thưởng rèn sự khéo léo cho bé cưng.',
  },
  {
    id: 'toy_mini_kite',
    name: 'Cánh diều nhỏ',
    icon: '🪁',
    rarity: 'rare',
    buyPriceCoins: 195,
    requiredLevel: 3,
    happinessGain: 28,
    friendlinessGain: 11,
    compatibleGroups: ['mythic', 'meadow', 'forest'],
    favoritePetIds: ['cockatiel', 'alpaca', 'mini_dragon', 'snow_fox'],
    description: 'Cánh diều giấy sặc sỡ bay phấp phới bên khung cửa sổ lộng gió.',
    roomVisual: 'kite',
  },
  {
    id: 'toy_rainbow_roller',
    name: 'Cầu vồng lăn',
    icon: '🌈',
    rarity: 'epic',
    buyPriceCoins: 340,
    requiredLevel: 5,
    happinessGain: 36,
    friendlinessGain: 15,
    xpBonus: 18,
    compatibleGroups: ['mythic', 'meadow', 'cat'],
    favoritePetIds: ['mini_unicorn', 'munchkin_cat', 'lop_bunny', 'hamster'],
    description: 'Đồ chơi lăn gỗ 7 sắc cầu vồng tạo âm thanh leng keng dịu êm.',
  },
  {
    id: 'toy_glow_star',
    name: 'Ngôi sao phát sáng',
    icon: '⭐',
    rarity: 'legendary',
    buyPriceCoins: 520,
    buyPriceGems: 4,
    requiredLevel: 7,
    happinessGain: 48,
    friendlinessGain: 22,
    xpBonus: 35,
    compatibleGroups: ['mythic', 'forest', 'dog', 'cat', 'meadow'],
    favoritePetIds: ['mini_dragon', 'mini_unicorn', 'kitsune', 'black_cat', 'snowy_owl'],
    description: 'Ngôi sao phép thuật lung linh tỏa ánh vàng ấm áp khắp căn phòng!',
    roomVisual: 'star',
  },
];

// ================= 20 MÓN PHỤ KIỆN (RENDER ĐÚNG VỊ TRÍ SVG) =================
export const PET_ACCESSORIES_CONFIG: PetAccessoryConfig[] = [
  // -- NECK --
  {
    id: 'acc_bell_collar',
    name: 'Vòng cổ chuông vàng',
    icon: '🔔',
    slot: 'neck',
    rarity: 'rare',
    buyPriceCoins: 420,
    requiredLevel: 1,
    friendlinessBonus: 15,
    biteChanceBonus: 0.12,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['yellow_dog', 'tabby_cat', 'calico_cat', 'kitsune'],
    description: 'Chiếc chuông vàng kêu leng keng đáng yêu trên cổ.',
  },
  {
    id: 'acc_red_bow',
    name: 'Nơ đỏ cổ điển',
    icon: '🎀',
    slot: 'neck',
    rarity: 'common',
    buyPriceCoins: 280,
    requiredLevel: 1,
    friendlinessBonus: 12,
    biteChanceBonus: 0.04,
    compatibleGroups: ['dog', 'cat', 'meadow', 'forest', 'mythic'],
    favoritePetIds: ['poodle', 'lop_bunny', 'persian_cat', 'munchkin_cat'],
    description: 'Nơ lụa đỏ pastel thắt gọn ngay dưới cằm bé.',
  },
  {
    id: 'acc_scarf',
    name: 'Khăn quàng caro',
    icon: '🧣',
    slot: 'neck',
    rarity: 'common',
    buyPriceCoins: 320,
    requiredLevel: 1,
    friendlinessBonus: 14,
    biteChanceBonus: 0.04,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['husky', 'snow_fox', 'corgi', 'penguin'],
    description: 'Khăn len caro đỏ nâu ấm áp chuẩn phong cách mùa thu.',
  },
  {
    id: 'acc_white_scarf',
    name: 'Khăn choàng cổ trắng',
    icon: '🤍',
    slot: 'neck',
    rarity: 'rare',
    buyPriceCoins: 390,
    requiredLevel: 2,
    friendlinessBonus: 16,
    compatibleGroups: ['cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['black_cat', 'snow_fox', 'alpaca', 'snowy_owl'],
    description: 'Khăn lụa trắng tinh khôi mềm mại bay nhẹ khi bước đi.',
  },
  {
    id: 'acc_pearl_necklace',
    name: 'Dây chuyền ngọc trai',
    icon: '📿',
    slot: 'neck',
    rarity: 'epic',
    buyPriceCoins: 680,
    requiredLevel: 4,
    friendlinessBonus: 22,
    compatibleGroups: ['cat', 'dog', 'mythic'],
    favoritePetIds: ['persian_cat', 'poodle', 'mini_unicorn', 'british_shorthair'],
    description: 'Chuỗi ngọc trai trắng ánh xà cừ sang trọng và dịu dàng.',
  },
  // -- FACE --
  {
    id: 'acc_sunglasses',
    name: 'Kính râm ngầu',
    icon: '🕶️',
    slot: 'face',
    rarity: 'rare',
    buyPriceCoins: 460,
    requiredLevel: 1,
    friendlinessBonus: 16,
    biteChanceBonus: 0.06,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['corgi', 'capybara', 'husky', 'penguin'],
    description: 'Cặp kính râm gọng sẫm cực chất cho những ngày đầy nắng.',
  },
  {
    id: 'acc_round_glasses',
    name: 'Kính tròn Nobita',
    icon: '👓',
    slot: 'face',
    rarity: 'common',
    buyPriceCoins: 310,
    requiredLevel: 1,
    friendlinessBonus: 14,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['snowy_owl', 'golden_retriever', 'red_panda', 'hamster'],
    description: 'Gọng kính tròn thanh mảnh khiến bé trông như học giả nhí.',
  },
  // -- HEAD --
  {
    id: 'acc_beanie',
    name: 'Mũ len beanie',
    icon: '🧶',
    slot: 'head',
    rarity: 'rare',
    buyPriceCoins: 490,
    requiredLevel: 2,
    friendlinessBonus: 18,
    biteChanceBonus: 0.06,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['husky', 'yellow_dog', 'penguin', 'hedgehog'],
    description: 'Mũ len kem pastel mềm ấm có quả bông nhỏ trên chóp.',
  },
  {
    id: 'acc_bamboo_headband',
    name: 'Băng đô lá tre (Panda)',
    icon: '🎋',
    slot: 'head',
    rarity: 'epic',
    buyPriceCoins: 620,
    requiredLevel: 3,
    friendlinessBonus: 24,
    compatibleGroups: ['forest', 'meadow'],
    favoritePetIds: ['panda', 'red_panda', 'koala', 'capybara'],
    description: 'Băng đô xanh lá mạ điểm hai lá trúc non cực hợp với Gấu Trúc!',
  },
  {
    id: 'acc_crown',
    name: 'Vương miện nhỏ',
    icon: '👑',
    slot: 'head',
    rarity: 'legendary',
    buyPriceCoins: 980,
    buyPriceGems: 5,
    requiredLevel: 5,
    friendlinessBonus: 30,
    biteChanceBonus: 0.1,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['mini_dragon', 'mini_unicorn', 'kitsune', 'persian_cat'],
    description: 'Vương miện vàng đính ngọc hồng bé xíu dành cho thú cưng hoàng gia.',
  },
  {
    id: 'acc_straw_hat',
    name: 'Nón rơm nông dân',
    icon: '👒',
    slot: 'head',
    rarity: 'common',
    buyPriceCoins: 340,
    requiredLevel: 1,
    friendlinessBonus: 15,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['yellow_dog', 'lop_bunny', 'capybara', 'alpaca'],
    description: 'Nón rơm vành rộng thắt ruy-băng đỏ chuẩn chất Nông Trại Ký Ức.',
  },
  {
    id: 'acc_party_hat',
    name: 'Mũ sinh nhật',
    icon: '🥳',
    slot: 'head',
    rarity: 'rare',
    buyPriceCoins: 380,
    requiredLevel: 2,
    friendlinessBonus: 18,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['corgi', 'hamster', 'guinea_pig', 'cockatiel'],
    description: 'Mũ chóp kẻ sọc pastel kèm quả pom-pom vàng vui nhộn.',
  },
  {
    id: 'acc_headphones',
    name: 'Tai nghe chụp tai',
    icon: '🎧',
    slot: 'head',
    rarity: 'epic',
    buyPriceCoins: 720,
    requiredLevel: 4,
    friendlinessBonus: 22,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['black_cat', 'husky', 'otter', 'squirrel'],
    description: 'Tai nghe mint pastel ôm khít đầu, cùng bé phiêu theo nhạc nông trại.',
  },
  {
    id: 'acc_ear_flower',
    name: 'Bông hoa cài tai',
    icon: '🌼',
    slot: 'head',
    rarity: 'common',
    buyPriceCoins: 240,
    requiredLevel: 1,
    friendlinessBonus: 12,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['lop_bunny', 'capybara', 'calico_cat', 'koala'],
    description: 'Đóa cúc trắng nhụy vàng xinh xắn cài nhẹ cạnh tai.',
  },
  {
    id: 'acc_laurel_wreath',
    name: 'Vòng nguyệt quế',
    icon: '🌿',
    slot: 'head',
    rarity: 'epic',
    buyPriceCoins: 760,
    requiredLevel: 5,
    friendlinessBonus: 24,
    compatibleGroups: ['mythic', 'forest', 'meadow', 'dog', 'cat'],
    favoritePetIds: ['mini_unicorn', 'snow_fox', 'kitsune', 'golden_retriever'],
    description: 'Vòng lá xanh ô liu thanh nhã tôn lên vẻ thần tiên của bé cưng.',
  },
  // -- BACK --
  {
    id: 'acc_mini_backpack',
    name: 'Ba lô mini',
    icon: '🎒',
    slot: 'back',
    rarity: 'rare',
    buyPriceCoins: 520,
    requiredLevel: 2,
    friendlinessBonus: 18,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow'],
    favoritePetIds: ['corgi', 'panda', 'red_panda', 'squirrel'],
    description: 'Chiếc ba lô nhỏ màu cam kem để đựng hạt dẻ và đồ ăn vặt.',
  },
  {
    id: 'acc_angel_wings',
    name: 'Cánh thiên thần',
    icon: '🪽',
    slot: 'back',
    rarity: 'legendary',
    buyPriceCoins: 950,
    buyPriceGems: 5,
    requiredLevel: 6,
    friendlinessBonus: 28,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['mini_unicorn', 'persian_cat', 'lop_bunny', 'snowy_owl'],
    description: 'Đôi cánh lông vũ trắng muốt mềm mại gắn gọn sau lưng.',
  },
  {
    id: 'acc_bat_wings',
    name: 'Cánh dơi nhỏ',
    icon: '🦇',
    slot: 'back',
    rarity: 'epic',
    buyPriceCoins: 690,
    requiredLevel: 4,
    friendlinessBonus: 22,
    biteChanceBonus: 0.08,
    compatibleGroups: ['cat', 'mythic', 'dog', 'forest'],
    favoritePetIds: ['black_cat', 'mini_dragon', 'kitsune', 'hedgehog'],
    description: 'Đôi cánh dơi tím than bé xíu siêu tinh nghịch.',
  },
  // -- BODY --
  {
    id: 'acc_yellow_raincoat',
    name: 'Áo mưa vàng',
    icon: '🧥',
    slot: 'body',
    rarity: 'rare',
    buyPriceCoins: 560,
    requiredLevel: 3,
    friendlinessBonus: 20,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow'],
    favoritePetIds: ['golden_retriever', 'corgi', 'penguin', 'otter'],
    description: 'Chiếc áo mưa vàng tươi cài cúc gỗ đáng yêu cho ngày mưa rào.',
  },
  {
    id: 'acc_pastel_sweater',
    name: 'Áo len sọc pastel',
    icon: '👕',
    slot: 'body',
    rarity: 'rare',
    buyPriceCoins: 540,
    requiredLevel: 2,
    friendlinessBonus: 20,
    compatibleGroups: ['dog', 'cat', 'forest', 'meadow', 'mythic'],
    favoritePetIds: ['poodle', 'munchkin_cat', 'alpaca', 'guinea_pig'],
    description: 'Áo len dệt kim sọc hồng - kem - xanh mint ấm áp cực xịn.',
  },
];

// Fast lookup helpers
export const PET_SPECIES_MAP = new Map<string, PetSpeciesConfig>(PET_SPECIES_CONFIG.map(p => [p.id, p]));
export const PET_FOODS_MAP = new Map<string, PetFoodConfig>(PET_FOODS_CONFIG.map(f => [f.id, f]));
export const PET_TOYS_MAP = new Map<string, PetToyConfig>(PET_TOYS_CONFIG.map(t => [t.id, t]));
export const PET_ACCESSORIES_MAP = new Map<string, PetAccessoryConfig>(PET_ACCESSORIES_CONFIG.map(a => [a.id, a]));

export function getPetSpecies(id?: string | null): PetSpeciesConfig {
  if (id && PET_SPECIES_MAP.has(id)) return PET_SPECIES_MAP.get(id)!;
  return PET_SPECIES_CONFIG[0];
}

export function getPetFood(id: string): PetFoodConfig | undefined {
  return PET_FOODS_MAP.get(id);
}

export function getPetToy(id: string): PetToyConfig | undefined {
  return PET_TOYS_MAP.get(id);
}

export function getPetAccessory(id: string): PetAccessoryConfig | undefined {
  return PET_ACCESSORIES_MAP.get(id);
}

export function isFoodFavoriteForPet(food: PetFoodConfig, pet: PetSpeciesConfig): boolean {
  return food.favoritePetIds.includes(pet.id);
}

export function isFoodCompatibleWithPet(food: PetFoodConfig, pet: PetSpeciesConfig): boolean {
  return food.favoritePetIds.includes(pet.id) || food.compatibleGroups.includes(pet.group);
}

export function isToyFavoriteForPet(toy: PetToyConfig, pet: PetSpeciesConfig): boolean {
  return toy.favoritePetIds.includes(pet.id);
}

export function isToyCompatibleWithPet(toy: PetToyConfig, pet: PetSpeciesConfig): boolean {
  return toy.favoritePetIds.includes(pet.id) || toy.compatibleGroups.includes(pet.group);
}

export function isAccessoryFavoriteForPet(acc: PetAccessoryConfig, pet: PetSpeciesConfig): boolean {
  return acc.favoritePetIds.includes(pet.id);
}

export function isAccessoryCompatibleWithPet(acc: PetAccessoryConfig, pet: PetSpeciesConfig): boolean {
  return acc.favoritePetIds.includes(pet.id) || acc.compatibleGroups.includes(pet.group);
}

export function createDefaultPetItemsState(): PetItemsState {
  return {
    foods: {
      pet_bone: 2,
      food_carrot: 1,
      food_pet_biscuit: 1,
    },
    toys: {
      toy_tennis_ball: 1,
      toy_yarn_ball: 1,
    },
    ownedAccessoryIds: [],
    equippedAccessoryIds: [],
    lastToyId: null,
  };
}

// --- Pet Leveling & 3 Growth Stages (Baby -> Teen -> Adult) ---
export const PET_GROWTH_STAGE_META: Record<
  PetGrowthStage,
  { label: string; shortLabel: string; rangeLabel: string; scale: number; headScale: number; badgeClass: string }
> = {
  baby: {
    label: 'Sơ sinh',
    shortLabel: 'Bé',
    rangeLabel: 'Lv.1 – Lv.4',
    scale: 0.72,
    headScale: 1.09,
    badgeClass: 'bg-pink-100 text-pink-800 border-pink-300',
  },
  teen: {
    label: 'Thiếu niên',
    shortLabel: 'Nhỏ',
    rangeLabel: 'Lv.5 – Lv.9',
    scale: 0.92,
    headScale: 1.03,
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
  },
  adult: {
    label: 'Trưởng thành',
    shortLabel: 'Lớn',
    rangeLabel: 'Lv.10+',
    scale: 1.12,
    headScale: 1.0,
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-400',
  },
};

export function getPetGrowthStage(petLevel: number): PetGrowthStage {
  if (petLevel >= 10) return 'adult';
  if (petLevel >= 5) return 'teen';
  return 'baby';
}

export function getPetExpForNextLevel(petLevel: number): number {
  const lvl = Math.max(1, Math.floor(petLevel));
  return 40 + (lvl - 1) * 25;
}

export function getPetSkillMultiplier(petLevel: number): number {
  const lvl = Math.max(1, Math.floor(petLevel));
  // Lv.1 = 1.00x, Lv.5 = 1.32x, Lv.10 = 1.72x, capped at 2.00x (Lv.14+)
  return Math.min(2.0, 1 + (lvl - 1) * 0.08);
}

export function getScaledPetSkillLabel(pet: PetSpeciesConfig, petLevel: number): string {
  const mult = getPetSkillMultiplier(petLevel);
  if (mult <= 1.001) return pet.skill.label;
  return pet.skill.label.replace(/\+?(\d+)%/g, (match, numStr) => {
    const base = parseInt(numStr, 10);
    if (Number.isNaN(base)) return match;
    const scaled = Math.round(base * mult);
    return `${match.startsWith('+') ? '+' : ''}${scaled}%`;
  });
}

export function createDefaultPetProgress(): PetProgressEntry {
  return {
    petLevel: 1,
    petExp: 0,
    growthStage: 'baby',
  };
}

