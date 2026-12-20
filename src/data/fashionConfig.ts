import {
  EquippedOutfitState,
  FashionCategory,
  FashionItemConfig,
  FashionPattern,
  FashionRarity,
} from '../types/game';

export const FASHION_CATEGORIES: Array<{
  id: FashionCategory;
  label: string;
  shortLabel: string;
  icon: string;
  removable: boolean;
}> = [
  { id: 'hat', label: 'Nón', shortLabel: 'Nón', icon: '🧢', removable: true },
  { id: 'tshirt', label: 'Áo thun', shortLabel: 'Áo thun', icon: '👕', removable: false },
  { id: 'shirt', label: 'Áo sơ mi', shortLabel: 'Sơ mi', icon: '👔', removable: true },
  { id: 'jacket', label: 'Áo khoác', shortLabel: 'Áo khoác', icon: '🧥', removable: true },
  { id: 'pants', label: 'Quần & Váy', shortLabel: 'Quần', icon: '👖', removable: false },
  { id: 'socks', label: 'Vớ / Tất', shortLabel: 'Vớ', icon: '🧦', removable: true },
  { id: 'shoes', label: 'Giày', shortLabel: 'Giày', icon: '👟', removable: false },
  { id: 'accessory', label: 'Phụ kiện', shortLabel: 'Phụ kiện', icon: '👓', removable: true },
];

export const FASHION_RARITY_META: Record<FashionRarity, { label: string; badgeClass: string }> = {
  common: {
    label: 'Thường',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  },
  rare: {
    label: 'Hiếm',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-300',
  },
  special: {
    label: 'Đặc biệt',
    badgeClass: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300',
  },
};

export const STARTER_OWNED_OUTFITS: string[] = ['tshirt_01', 'pants_01', 'shoes_01'];

export const DEFAULT_EQUIPPED_OUTFIT: EquippedOutfitState = {
  hat: null,
  tshirt: 'tshirt_01',
  shirt: null,
  jacket: null,
  pants: 'pants_01',
  socks: null,
  shoes: 'shoes_01',
  accessory: null,
};

type ItemSeed = [
  name: string,
  style: string,
  primaryColor: string,
  secondaryColor: string,
  accentColor: string,
  pattern: FashionPattern,
  rarity: FashionRarity,
  priceCoins: number,
  requiredLevel: number,
  priceGems?: number,
  isStarter?: boolean,
];

function buildCategory(
  category: FashionCategory,
  prefix: string,
  seeds: ItemSeed[],
  descTemplate: (name: string) => string
): FashionItemConfig[] {
  return seeds.map((s, idx) => ({
    id: `${prefix}_${String(idx + 1).padStart(2, '0')}`,
    name: s[0],
    category,
    style: s[1],
    primaryColor: s[2],
    secondaryColor: s[3],
    accentColor: s[4],
    pattern: s[5],
    rarity: s[6],
    priceCoins: s[7],
    requiredLevel: s[8],
    priceGems: s[9],
    isStarter: s[10],
    description: descTemplate(s[0]),
  }));
}

// 1. NÓN (30 mẫu)
const HAT_ITEMS = buildCategory(
  'hat',
  'hat',
  [
    ['Nón rơm cổ điển', 'straw', '#f3c969', '#fae095', '#e14d43', 'solid', 'common', 120, 1],
    ['Nón rơm dải xanh', 'straw', '#f0c360', '#fff0b8', '#22a06b', 'solid', 'common', 150, 1],
    ['Nón lá Việt Nam', 'conical', '#f4dfa6', '#e6c675', '#d94c5b', 'solid', 'common', 180, 1],
    ['Nón lá thêu hoa', 'conical', '#f7e5b5', '#ebd08a', '#f472b6', 'floral', 'rare', 420, 3],
    ['Lưỡi trai đỏ trắng', 'cap', '#ef4444', '#ffffff', '#16a34a', 'solid', 'common', 160, 1],
    ['Lưỡi trai xanh biển', 'cap', '#2563eb', '#e0f2fe', '#facc15', 'sport', 'common', 190, 2],
    ['Lưỡi trai denim bụi', 'cap', '#4874a8', '#2f4e78', '#f6ad55', 'denim', 'common', 240, 2],
    ['Lưỡi trai đen năng động', 'cap', '#2b303a', '#4b5563', '#f43f5e', 'stripe', 'common', 260, 3],
    ['Mũ len beanie kem', 'beanie', '#f5e8d2', '#e0ccb0', '#b88b61', 'knit', 'common', 220, 2],
    ['Mũ len beanie đỏ đô', 'beanie', '#9e2a3b', '#751c29', '#fde68a', 'knit', 'common', 260, 3],
    ['Mũ len beanie rêu', 'beanie', '#4a7c59', '#31573c', '#d8f3dc', 'knit', 'rare', 360, 4],
    ['Mũ len quả bông hồng', 'beanie_pom', '#f497b6', '#f9c6d8', '#ffffff', 'knit', 'rare', 440, 4],
    ['Mũ beret nâu vintage', 'beret', '#8a5a3c', '#633c24', '#e8cba8', 'solid', 'rare', 420, 4],
    ['Mũ beret caro đỏ', 'beret', '#c53030', '#7f1d1d', '#fde68a', 'plaid', 'rare', 520, 5],
    ['Mũ beret họa sĩ kem', 'beret', '#f7ede2', '#e2d1be', '#9b2226', 'solid', 'rare', 480, 5],
    ['Mũ bucket trắng', 'bucket', '#faf7f0', '#e5dec9', '#64748b', 'solid', 'common', 250, 2],
    ['Mũ bucket hoa nhí', 'bucket', '#fff1f2', '#fecdd3', '#84cc16', 'floral', 'rare', 490, 5],
    ['Mũ bucket bò sữa', 'bucket', '#fafafa', '#262626', '#fda4af', 'cow', 'rare', 560, 6],
    ['Mũ bucket sọc cầu vồng', 'bucket', '#60a5fa', '#fde047', '#f472b6', 'stripe', 'rare', 600, 6],
    ['Mũ tai thỏ trắng', 'bunny', '#ffffff', '#fce7f3', '#f472b6', 'solid', 'special', 980, 6, 12],
    ['Mũ tai thỏ dâu tây', 'bunny', '#fda4af', '#fff1f2', '#e11d48', 'strawberry', 'special', 1150, 8, 15],
    ['Mũ tai gấu nâu ấm', 'bear', '#9c6644', '#e6ccb2', '#6f4518', 'solid', 'special', 1050, 7, 14],
    ['Mũ tai gấu mật ong', 'bear', '#d4a373', '#faedcd', '#bc6c25', 'solid', 'special', 1180, 8, 16],
    ['Mũ cao bồi miền Tây', 'cowboy', '#92542b', '#633518', '#facc15', 'solid', 'rare', 680, 7],
    ['Mũ cao bồi da đen', 'cowboy', '#2d3138', '#15181c', '#d4af37', 'star', 'special', 1200, 9, 15],
    ['Mũ phù thủy tím đêm', 'witch', '#5b21b6', '#3b0764', '#facc15', 'star', 'special', 1450, 10, 20],
    ['Vương miện hoàng gia', 'crown', '#facc15', '#eab308', '#ef4444', 'solid', 'special', 2200, 12, 35],
    ['Băng đô thể thao đỏ', 'headband', '#ef4444', '#ffffff', '#facc15', 'stripe', 'common', 200, 2],
    ['Nón phi công da nâu', 'aviator', '#7c4a2d', '#e5e7eb', '#38bdf8', 'solid', 'special', 1280, 9, 18],
    ['Mũ đầu bếp trắng tinh', 'chef', '#ffffff', '#e5e7eb', '#cbd5e1', 'solid', 'rare', 620, 6],
  ],
  name => `${name} phối cùng nhân vật siêu nổi bật!`
);

// 2. ÁO THUN (30 mẫu)
const TSHIRT_ITEMS = buildCategory(
  'tshirt',
  'tshirt',
  [
    ['Áo thun trắng cơ bản', 'tee', '#ffffff', '#e5e7eb', '#cbd5e1', 'solid', 'common', 0, 1, undefined, true],
    ['Áo thun hồng pastel', 'tee', '#fbcfe8', '#f472b6', '#ffffff', 'solid', 'common', 110, 1],
    ['Áo thun xanh bạc hà', 'tee', '#a7f3d0', '#34d399', '#ffffff', 'solid', 'common', 110, 1],
    ['Áo thun vàng bơ', 'tee', '#fef08a', '#eab308', '#ffffff', 'solid', 'common', 120, 1],
    ['Áo thun xanh trời', 'tee', '#bae6fd', '#38bdf8', '#ffffff', 'solid', 'common', 120, 1],
    ['Áo thun tím oải hương', 'tee', '#ddd6fe', '#8b5cf6', '#ffffff', 'solid', 'common', 130, 1],
    ['Áo thun cam đào', 'tee', '#fed7aa', '#fb923c', '#ffffff', 'solid', 'common', 130, 2],
    ['Áo thun sọc ngang đỏ', 'tee', '#ffffff', '#ef4444', '#fee2e2', 'stripe', 'common', 180, 2],
    ['Áo thun sọc xanh hải quân', 'tee', '#f8fafc', '#1e3a8a', '#93c5fd', 'stripe', 'common', 190, 2],
    ['Áo thun sọc vàng mật', 'tee', '#fffbeb', '#f59e0b', '#fef3c7', 'stripe', 'common', 200, 2],
    ['Áo thun in gà con', 'tee', '#fef9c3', '#facc15', '#ea580c', 'chicken', 'rare', 340, 3],
    ['Áo thun in cà rốt', 'tee', '#fff7ed', '#f97316', '#22c55e', 'carrot', 'rare', 360, 3],
    ['Áo thun in mèo trắng', 'tee', '#fce7f3', '#ffffff', '#f43f5e', 'cat', 'rare', 390, 4],
    ['Áo thun in lá xanh', 'tee', '#ecfdf5', '#16a34a', '#86efac', 'leaf', 'rare', 380, 4],
    ['Áo thun in tim đỏ', 'tee', '#fff1f2', '#e11d48', '#fda4af', 'heart', 'rare', 400, 4],
    ['Áo thun in sao vàng', 'tee', '#1e293b', '#facc15', '#38bdf8', 'star', 'rare', 430, 5],
    ['Áo thể thao số 10', 'sport', '#2563eb', '#ffffff', '#facc15', 'sport', 'rare', 460, 5],
    ['Áo thể thao đỏ rực', 'sport', '#dc2626', '#fef08a', '#ffffff', 'sport', 'rare', 460, 5],
    ['Áo thể thao xanh ngọc', 'sport', '#0d9488', '#ffffff', '#5eead4', 'sport', 'rare', 480, 6],
    ['Áo tie-dye cầu vồng', 'tee', '#60a5fa', '#f472b6', '#fde047', 'tie_dye', 'special', 860, 7, 10],
    ['Áo tie-dye biển cả', 'tee', '#0284c7', '#2dd4bf', '#a7f3d0', 'tie_dye', 'special', 880, 7, 10],
    ['Áo tie-dye hoàng hôn', 'tee', '#fb7185', '#fb923c', '#fde047', 'tie_dye', 'special', 920, 8, 12],
    ['Áo tay dài kem ấm', 'long_tee', '#f5ebe0', '#d5bdaf', '#9c6644', 'solid', 'common', 240, 3],
    ['Áo tay dài xanh rêu', 'long_tee', '#588157', '#3a5a40', '#dad7cd', 'solid', 'common', 260, 3],
    ['Áo tay dài sọc đen', 'long_tee', '#f8fafc', '#1f2937', '#9ca3af', 'stripe', 'rare', 390, 4],
    ['Áo croptop dâu ngọt', 'croptop', '#fda4af', '#fff1f2', '#e11d48', 'strawberry', 'rare', 520, 5],
    ['Áo croptop bò sữa', 'croptop', '#ffffff', '#171717', '#fbcfe8', 'cow', 'special', 780, 6, 8],
    ['Áo raglan tay đỏ', 'raglan', '#ffffff', '#dc2626', '#fecaca', 'raglan', 'rare', 420, 4],
    ['Áo raglan tay xanh', 'raglan', '#f8fafc', '#2563eb', '#bfdbfe', 'raglan', 'rare', 420, 4],
    ['Áo raglan tay đen', 'raglan', '#f3f4f6', '#111827', '#facc15', 'raglan', 'special', 760, 7, 9],
  ],
  name => `${name} thoáng mát, hợp đi làm nông mỗi ngày.`
);

// 3. ÁO SƠ MI (30 mẫu)
const SHIRT_ITEMS = buildCategory(
  'shirt',
  'shirt',
  [
    ['Sơ mi trắng học sinh', 'classic', '#ffffff', '#e2e8f0', '#94a3b8', 'solid', 'common', 220, 2],
    ['Sơ mi xanh dương nhạt', 'classic', '#dbeafe', '#93c5fd', '#1d4ed8', 'solid', 'common', 240, 2],
    ['Sơ mi hồng phấn', 'classic', '#ffe4e6', '#fda4af', '#be123c', 'solid', 'common', 240, 2],
    ['Sơ mi caro đỏ đen', 'classic', '#dc2626', '#1f2937', '#fecaca', 'plaid', 'common', 300, 3],
    ['Sơ mi caro xanh trắng', 'classic', '#2563eb', '#ffffff', '#bfdbfe', 'plaid', 'common', 300, 3],
    ['Sơ mi caro nâu ấm', 'classic', '#92400e', '#fef3c7', '#451a03', 'plaid', 'common', 320, 3],
    ['Sơ mi caro xanh rêu', 'classic', '#3f6212', '#ecfccb', '#1a2e05', 'plaid', 'rare', 420, 4],
    ['Sơ mi caro vàng kem', 'classic', '#ca8a04', '#fef9c3', '#713f12', 'plaid', 'rare', 420, 4],
    ['Sơ mi caro tím pastel', 'classic', '#a78bfa', '#f5f3ff', '#5b21b6', 'plaid', 'rare', 460, 5],
    ['Sơ mi linen màu be', 'linen', '#ede0d4', '#ddb892', '#7f5539', 'solid', 'common', 310, 3],
    ['Sơ mi linen kem sữa', 'linen', '#faf3e0', '#e6d5b8', '#a68a64', 'solid', 'common', 310, 3],
    ['Sơ mi linen xanh rêu', 'linen', '#6b8e78', '#4f6d5a', '#e8f1ec', 'solid', 'rare', 450, 4],
    ['Sơ mi linen đất nung', 'linen', '#c97a5d', '#a05a41', '#f9eae1', 'solid', 'rare', 470, 5],
    ['Sơ mi hoa nhí kem', 'floral', '#fffaf0', '#f472b6', '#84cc16', 'floral', 'rare', 520, 5],
    ['Sơ mi hoa nhí xanh', 'floral', '#f0f9ff', '#38bdf8', '#facc15', 'floral', 'rare', 520, 5],
    ['Sơ mi hoa nhí tím', 'floral', '#faf5ff', '#a855f7', '#4ade80', 'floral', 'rare', 540, 6],
    ['Sơ mi denim xanh nhạt', 'denim', '#6b9ac4', '#406e99', '#f5e6cc', 'denim', 'rare', 560, 6],
    ['Sơ mi denim xanh đậm', 'denim', '#355c7d', '#1f3a52', '#e8b954', 'denim', 'rare', 590, 6],
    ['Sơ mi denim xám khói', 'denim', '#64748b', '#334155', '#e2e8f0', 'denim', 'rare', 590, 7],
    ['Sơ mi Hawaii nhiệt đới', 'hawaii', '#0ea5e9', '#fde047', '#fb7185', 'hawaii', 'special', 890, 7, 10],
    ['Sơ mi Hawaii xanh lá', 'hawaii', '#16a34a', '#fef08a', '#f97316', 'hawaii', 'special', 890, 7, 10],
    ['Sơ mi Hawaii san hô', 'hawaii', '#fb7185', '#fef3c7', '#2dd4bf', 'hawaii', 'special', 940, 8, 12],
    ['Sơ mi cổ trụ trắng', 'mandarin', '#fafafa', '#cbd5e1', '#b45309', 'solid', 'rare', 490, 5],
    ['Sơ mi cổ trụ xanh than', 'mandarin', '#1e3a5f', '#0f172a', '#d4af37', 'solid', 'special', 820, 8, 9],
    ['Sơ mi cổ trụ đỏ gấm', 'mandarin', '#991b1b', '#7f1d1d', '#facc15', 'dots', 'special', 990, 9, 14],
    ['Sơ mi tay ngắn sọc xanh', 'short', '#ffffff', '#0284c7', '#bae6fd', 'stripe', 'common', 280, 3],
    ['Sơ mi tay ngắn chấm bi', 'short', '#fefce8', '#78350f', '#f59e0b', 'dots', 'common', 300, 3],
    ['Sơ mi tay ngắn dưa hấu', 'short', '#fff1f2', '#22c55e', '#ef4444', 'watermelon', 'rare', 580, 6],
    ['Sơ mi tay ngắn tim nhỏ', 'short', '#fff5f7', '#ec4899', '#fbcfe8', 'heart', 'rare', 580, 6],
    ['Sơ mi cổ điển quý tộc', 'classic', '#fefce8', '#d4af37', '#7c2d12', 'check', 'special', 1250, 10, 16],
  ],
  name => `${name} lịch sự, khoác ngoài áo thun rất xinh.`
);

// 4. ÁO KHOÁC (30 mẫu)
const JACKET_ITEMS = buildCategory(
  'jacket',
  'jacket',
  [
    ['Cardigan len kem', 'cardigan', '#f5ebe0', '#d5bdaf', '#8c6a52', 'knit', 'common', 340, 2],
    ['Cardigan len nâu gỗ', 'cardigan', '#9c6644', '#7f4f24', '#ede0d4', 'knit', 'common', 360, 3],
    ['Cardigan len hồng đào', 'cardigan', '#f7b2c4', '#e07a96', '#fff0f3', 'knit', 'rare', 480, 4],
    ['Cardigan len xanh sage', 'cardigan', '#98b49c', '#6c8a71', '#f4f7f2', 'knit', 'rare', 480, 4],
    ['Cardigan len tím nhạt', 'cardigan', '#c4b5fd', '#8b5cf6', '#faf5ff', 'knit', 'rare', 510, 5],
    ['Hoodie nỉ xám sáng', 'hoodie', '#cbd5e1', '#94a3b8', '#ffffff', 'solid', 'common', 380, 3],
    ['Hoodie nỉ xanh rêu', 'hoodie', '#4d7c5b', '#2f523a', '#fef08a', 'solid', 'common', 400, 3],
    ['Hoodie nỉ hồng dâu', 'hoodie', '#f472b6', '#be185d', '#fce7f3', 'heart', 'rare', 540, 4],
    ['Hoodie nỉ đen cá tính', 'hoodie', '#27272a', '#09090b', '#facc15', 'star', 'rare', 560, 5],
    ['Hoodie nỉ vàng mật', 'hoodie', '#f59e0b', '#b45309', '#fffbeb', 'solid', 'rare', 520, 4],
    ['Bomber đỏ trắng trường học', 'bomber', '#dc2626', '#fefce8', '#991b1b', 'sport', 'rare', 640, 5],
    ['Bomber xanh đen varsity', 'bomber', '#1e3a8a', '#f8fafc', '#facc15', 'sport', 'rare', 680, 6],
    ['Bomber rêu phi công', 'bomber', '#556b2f', '#3b4a20', '#f97316', 'solid', 'rare', 660, 6],
    ['Bomber đen hồng', 'bomber', '#1f2937', '#f472b6', '#ffffff', 'stripe', 'special', 980, 8, 12],
    ['Áo khoác denim cổ điển', 'denim', '#4e79a7', '#2f4e70', '#f6ad55', 'denim', 'rare', 620, 5],
    ['Áo khoác denim trắng', 'denim', '#f1f5f9', '#cbd5e1', '#64748b', 'denim', 'rare', 640, 6],
    ['Áo khoác denim đen', 'denim', '#334155', '#0f172a', '#e2e8f0', 'denim', 'special', 940, 7, 10],
    ['Blazer đồng phục xanh', 'blazer', '#1e3a5f', '#0f2540', '#facc15', 'solid', 'rare', 720, 6],
    ['Blazer đồng phục caro', 'blazer', '#78350f', '#fde68a', '#451a03', 'plaid', 'special', 1050, 8, 14],
    ['Blazer hồng tiểu thư', 'blazer', '#f9a8d4', '#be185d', '#ffffff', 'solid', 'special', 1120, 9, 15],
    ['Áo phao mùa đông đỏ', 'puffer', '#ef4444', '#991b1b', '#f8fafc', 'stripe', 'rare', 760, 7],
    ['Áo phao mùa đông xanh', 'puffer', '#38bdf8', '#0284c7', '#e0f2fe', 'stripe', 'rare', 760, 7],
    ['Áo phao tuyết trắng', 'puffer', '#f8fafc', '#cbd5e1', '#38bdf8', 'stripe', 'special', 1200, 9, 16],
    ['Áo choàng mưa vàng', 'raincoat', '#facc15', '#ca8a04', '#fef9c3', 'solid', 'rare', 690, 5],
    ['Áo choàng mưa xanh ngọc', 'raincoat', '#2dd4bf', '#0f766e', '#ccfbf1', 'dots', 'rare', 720, 6],
    ['Áo khoác gió cam năng động', 'windbreaker', '#fb923c', '#ffffff', '#1d4ed8', 'sport', 'rare', 610, 5],
    ['Áo khoác gió tím neon', 'windbreaker', '#7c3aed', '#22d3ee', '#ffffff', 'sport', 'special', 980, 8, 12],
    ['Gile len caro nâu', 'vest', '#8d6e63', '#f5e8d2', '#4e342e', 'check', 'common', 390, 3],
    ['Gile len xanh navy', 'vest', '#1e40af', '#ffffff', '#ef4444', 'knit', 'rare', 520, 4],
    ['Gile len hoa cúc', 'vest', '#fde68a', '#f59e0b', '#ffffff', 'floral', 'special', 920, 7, 10],
  ],
  name => `${name} giữ ấm và tạo điểm nhấn thời trang cực chất.`
);

// 5. QUẦN & VÁY (30 mẫu)
const PANTS_ITEMS = buildCategory(
  'pants',
  'pants',
  [
    ['Quần dài nâu cơ bản', 'trousers', '#8d6e63', '#5d4037', '#a1887f', 'solid', 'common', 0, 1, undefined, true],
    ['Quần yếm denim xanh', 'overalls', '#3f73b5', '#2c5891', '#facc15', 'denim', 'common', 200, 1],
    ['Quần yếm denim nhạt', 'overalls', '#6ea4d9', '#4a7eb0', '#fde047', 'denim', 'common', 230, 2],
    ['Quần yếm kaki nâu', 'overalls', '#b08968', '#7f5539', '#fef08a', 'solid', 'common', 250, 2],
    ['Quần yếm hồng pastel', 'overalls', '#f497b6', '#c96285', '#ffffff', 'solid', 'rare', 430, 4],
    ['Quần yếm đen cá tính', 'overalls', '#2b303a', '#15181e', '#f59e0b', 'denim', 'rare', 460, 4],
    ['Quần short kaki kem', 'shorts', '#e6ccb2', '#b08968', '#7f5539', 'solid', 'common', 180, 1],
    ['Quần short kaki xanh', 'shorts', '#52796f', '#354f52', '#cad2c5', 'solid', 'common', 190, 2],
    ['Quần short jean rách', 'shorts', '#5b8ec4', '#39628f', '#f8fafc', 'denim', 'common', 240, 2],
    ['Quần đùi hoa nhiệt đới', 'shorts', '#0ea5e9', '#fde047', '#fb7185', 'floral', 'rare', 380, 3],
    ['Quần đùi dưa hấu', 'shorts', '#16a34a', '#ef4444', '#fef2f2', 'watermelon', 'rare', 410, 4],
    ['Quần jean ống suông', 'jeans', '#3b6ea5', '#23466d', '#e8b954', 'denim', 'common', 260, 2],
    ['Quần jean xanh nhạt', 'jeans', '#7ba7d4', '#4d77a3', '#ffffff', 'denim', 'common', 280, 3],
    ['Quần jean đen tuyền', 'jeans', '#27272a', '#111827', '#9ca3af', 'denim', 'common', 300, 3],
    ['Quần tây xanh navy', 'trousers', '#1e3a5f', '#0f2238', '#94a3b8', 'solid', 'common', 310, 3],
    ['Quần tây xám thanh lịch', 'trousers', '#64748b', '#475569', '#e2e8f0', 'solid', 'common', 320, 4],
    ['Quần jogger xám thể thao', 'jogger', '#94a3b8', '#64748b', '#ffffff', 'sport', 'common', 300, 3],
    ['Quần jogger đen sọc', 'jogger', '#1f2937', '#ffffff', '#ef4444', 'stripe', 'rare', 460, 5],
    ['Quần jogger rêu bụi', 'jogger', '#4f6d5a', '#354f3e', '#fde68a', 'solid', 'rare', 470, 5],
    ['Quần caro nâu học sinh', 'trousers', '#9a6b49', '#f5e6d3', '#5a3821', 'plaid', 'rare', 480, 4],
    ['Quần caro xanh đỏ', 'trousers', '#1e40af', '#dc2626', '#fef3c7', 'plaid', 'rare', 510, 5],
    ['Quần lửng kem năng động', 'capri', '#ede0d4', '#c9b199', '#7f5539', 'solid', 'common', 260, 3],
    ['Quần lửng denim bụi', 'capri', '#4f7cac', '#315375', '#facc15', 'denim', 'rare', 420, 4],
    ['Váy xếp ly hồng phấn', 'skirt', '#f9a8d4', '#db2777', '#ffffff', 'solid', 'rare', 520, 4],
    ['Váy xếp ly caro đỏ', 'skirt', '#b91c1c', '#fef2f2', '#1f2937', 'plaid', 'rare', 580, 5],
    ['Váy xếp ly xanh navy', 'skirt', '#1e3a8a', '#172554', '#facc15', 'stripe', 'rare', 560, 5],
    ['Váy xếp ly tím oải hương', 'skirt', '#c4b5fd', '#7c3aed', '#faf5ff', 'solid', 'special', 840, 7, 10],
    ['Váy yếm denim cổ điển', 'overall_skirt', '#4176b0', '#29507a', '#fde047', 'denim', 'rare', 620, 6],
    ['Váy yếm hoa nhí kem', 'overall_skirt', '#fef3c7', '#f472b6', '#4ade80', 'floral', 'special', 980, 8, 12],
    ['Váy yếm dâu tây hồng', 'overall_skirt', '#fda4af', '#fff1f2', '#e11d48', 'strawberry', 'special', 1120, 9, 15],
  ],
  name => `${name} vừa vặn, chạy nhảy trên nông trại siêu thoải mái.`
);

// 6. VỚ / TẤT (30 mẫu)
const SOCKS_ITEMS = buildCategory(
  'socks',
  'socks',
  [
    ['Vớ trắng cổ cao', 'high', '#ffffff', '#e2e8f0', '#cbd5e1', 'solid', 'common', 70, 1],
    ['Vớ trắng cổ ngắn', 'ankle', '#ffffff', '#e5e7eb', '#94a3b8', 'solid', 'common', 60, 1],
    ['Vớ đen cổ cao', 'high', '#27272a', '#09090b', '#71717a', 'solid', 'common', 80, 1],
    ['Vớ sọc đỏ thể thao', 'high', '#ffffff', '#ef4444', '#fee2e2', 'stripe', 'common', 110, 2],
    ['Vớ sọc xanh dương', 'high', '#ffffff', '#2563eb', '#bfdbfe', 'stripe', 'common', 110, 2],
    ['Vớ sọc xanh lá', 'high', '#ffffff', '#16a34a', '#bbf7d0', 'stripe', 'common', 110, 2],
    ['Vớ sọc vàng đen', 'high', '#facc15', '#171717', '#fef08a', 'stripe', 'common', 140, 2],
    ['Vớ sọc cầu vồng', 'high', '#ffffff', '#ec4899', '#38bdf8', 'stripe', 'rare', 260, 4],
    ['Vớ dâu tây hồng', 'high', '#fff1f2', '#e11d48', '#22c55e', 'strawberry', 'rare', 280, 4],
    ['Vớ bò sữa đen trắng', 'high', '#fafafa', '#171717', '#fda4af', 'cow', 'rare', 300, 4],
    ['Vớ dưa hấu mùa hè', 'high', '#dcfce7', '#ef4444', '#16a34a', 'watermelon', 'rare', 300, 5],
    ['Vớ hình mèo đáng yêu', 'high', '#fef3c7', '#78350f', '#f472b6', 'cat', 'rare', 320, 5],
    ['Vớ hình tim đỏ', 'high', '#fff5f7', '#e11d48', '#fda4af', 'heart', 'rare', 280, 4],
    ['Vớ hình sao đêm', 'high', '#1e293b', '#facc15', '#38bdf8', 'star', 'rare', 320, 5],
    ['Vớ lưới đen thời trang', 'high', '#334155', '#0f172a', '#94a3b8', 'fishnet', 'special', 540, 7, 6],
    ['Vớ lưới trắng tinh', 'high', '#e2e8f0', '#94a3b8', '#ffffff', 'fishnet', 'special', 540, 7, 6],
    ['Vớ len ấm nâu kem', 'knit', '#d6c0a6', '#a47e5c', '#fff7ed', 'knit', 'common', 160, 3],
    ['Vớ len ấm đỏ Noel', 'knit', '#dc2626', '#ffffff', '#16a34a', 'knit', 'rare', 340, 5],
    ['Vớ len ấm xanh rêu', 'knit', '#52796f', '#cad2c5', '#354f52', 'knit', 'common', 180, 3],
    ['Vớ len ấm cam bí ngô', 'knit', '#ea580c', '#fed7aa', '#7c2d12', 'knit', 'rare', 290, 4],
    ['Vớ pastel hồng phấn', 'ankle', '#fbcfe8', '#f472b6', '#ffffff', 'dots', 'common', 120, 2],
    ['Vớ pastel xanh trời', 'ankle', '#bae6fd', '#38bdf8', '#ffffff', 'dots', 'common', 120, 2],
    ['Vớ pastel tím nhạt', 'ankle', '#ddd6fe', '#8b5cf6', '#ffffff', 'dots', 'common', 120, 2],
    ['Vớ pastel bạc hà', 'ankle', '#a7f3d0', '#10b981', '#ffffff', 'dots', 'common', 120, 2],
    ['Vớ pastel vàng bơ', 'ankle', '#fef08a', '#eab308', '#ffffff', 'dots', 'common', 130, 2],
    ['Vớ caro nâu học đường', 'high', '#f5e8d2', '#8d5b34', '#4e2c19', 'plaid', 'rare', 290, 4],
    ['Vớ chấm bi đen trắng', 'high', '#1f2937', '#ffffff', '#f472b6', 'dots', 'common', 150, 3],
    ['Vớ hoa cúc vàng', 'high', '#fefce8', '#facc15', '#4ade80', 'floral', 'rare', 340, 5],
    ['Vớ cà rốt nông trại', 'high', '#fff7ed', '#f97316', '#22c55e', 'carrot', 'special', 580, 6, 7],
    ['Vớ gà con lấp lánh', 'high', '#fef9c3', '#f59e0b', '#fb7185', 'chicken', 'special', 620, 7, 8],
  ],
  name => `${name} tạo điểm nhấn đáng yêu dưới ống quần.`
);

// 7. GIÀY (30 mẫu)
const SHOES_ITEMS = buildCategory(
  'shoes',
  'shoes',
  [
    ['Giày bata cũ cơ bản', 'bata', '#a89f91', '#78716c', '#e7e5e4', 'solid', 'common', 0, 1, undefined, true],
    ['Ủng đi ruộng vàng', 'boots', '#eab308', '#a16207', '#fef08a', 'solid', 'common', 190, 1],
    ['Ủng đi ruộng xanh rêu', 'boots', '#3f6212', '#1a2e05', '#bef264', 'solid', 'common', 200, 1],
    ['Ủng đi ruộng đỏ dâu', 'boots', '#dc2626', '#7f1d1d', '#fecaca', 'dots', 'common', 220, 2],
    ['Ủng đi ruộng xanh dương', 'boots', '#2563eb', '#1e3a8a', '#bae6fd', 'solid', 'common', 220, 2],
    ['Dép tổ ong huyền thoại', 'slipper', '#f5e6be', '#d6c28e', '#9c8652', 'dots', 'common', 120, 1],
    ['Dép tổ ong hồng', 'slipper', '#fbcfe8', '#f472b6', '#be185d', 'dots', 'common', 140, 2],
    ['Dép tổ ong xanh lá', 'slipper', '#86efac', '#22c55e', '#15803d', 'dots', 'common', 140, 2],
    ['Dép quai hậu nâu', 'sandal', '#8d552e', '#5c3419', '#f5d9a8', 'solid', 'common', 180, 2],
    ['Dép quai hậu đen', 'sandal', '#334155', '#0f172a', '#cbd5e1', 'solid', 'common', 190, 2],
    ['Dép quai hậu kem', 'sandal', '#ede0d4', '#b08968', '#7f5539', 'solid', 'common', 200, 2],
    ['Sneaker trắng tinh', 'sneaker', '#ffffff', '#cbd5e1', '#e2e8f0', 'solid', 'common', 280, 3],
    ['Sneaker đỏ trắng', 'sneaker', '#ef4444', '#ffffff', '#991b1b', 'sport', 'rare', 480, 4],
    ['Sneaker xanh biển', 'sneaker', '#2563eb', '#ffffff', '#facc15', 'sport', 'rare', 480, 4],
    ['Sneaker đen cam', 'sneaker', '#1f2937', '#f97316', '#ffffff', 'sport', 'rare', 520, 5],
    ['Sneaker tím pastel', 'sneaker', '#c4b5fd', '#ffffff', '#7c3aed', 'solid', 'rare', 540, 5],
    ['Sneaker hồng dâu', 'sneaker', '#f472b6', '#ffffff', '#be185d', 'heart', 'rare', 560, 6],
    ['Bata vải xanh navy', 'bata', '#1e3a8a', '#f8fafc', '#93c5fd', 'solid', 'common', 220, 2],
    ['Bata vải đỏ gạch', 'bata', '#b91c1c', '#f5f5f4', '#fecaca', 'solid', 'common', 230, 2],
    ['Bata vải caro đen trắng', 'bata', '#171717', '#ffffff', '#9ca3af', 'check', 'rare', 420, 4],
    ['Boots cổ thấp nâu da', 'ankle_boots', '#7f4f24', '#432818', '#ddb892', 'solid', 'rare', 620, 5],
    ['Boots cổ thấp đen bóng', 'ankle_boots', '#18181b', '#09090b', '#a1a1aa', 'solid', 'rare', 660, 6],
    ['Boots cổ thấp kem sữa', 'ankle_boots', '#ede0d4', '#b08968', '#fffaf0', 'solid', 'rare', 680, 6],
    ['Giày lười loafer nâu', 'loafer', '#6f4518', '#3c240d', '#facc15', 'solid', 'rare', 590, 5],
    ['Giày lười loafer đen', 'loafer', '#27272a', '#09090b', '#d4d4d8', 'solid', 'rare', 620, 6],
    ['Giày Mary Jane đen', 'maryjane', '#1e1b24', '#000000', '#f472b6', 'solid', 'rare', 640, 6],
    ['Giày Mary Jane đỏ rượu', 'maryjane', '#881337', '#4c0519', '#fda4af', 'solid', 'special', 980, 8, 12],
    ['Giày Mary Jane trắng kem', 'maryjane', '#faf7f2', '#d6c7b2', '#facc15', 'solid', 'special', 1020, 8, 12],
    ['Giày trượt patin xanh', 'skate', '#38bdf8', '#0284c7', '#facc15', 'star', 'special', 1350, 9, 18],
    ['Giày trượt patin hồng', 'skate', '#f472b6', '#be185d', '#fde047', 'star', 'special', 1380, 10, 18],
  ],
  name => `${name} êm chân suốt ngày dài chăm sóc nông trại.`
);

// 8. PHỤ KIỆN (30 mẫu)
const ACCESSORY_ITEMS = buildCategory(
  'accessory',
  'acc',
  [
    ['Kính tròn Nobita đen', 'glasses_round', '#1f2937', '#e0f2fe', '#9ca3af', 'solid', 'common', 200, 1],
    ['Kính tròn gọng vàng', 'glasses_round', '#ca8a04', '#fef9c3', '#fde047', 'solid', 'rare', 420, 3],
    ['Kính tròn gọng hồng', 'glasses_round', '#ec4899', '#fce7f3', '#f472b6', 'solid', 'rare', 420, 3],
    ['Kính râm đen ngầu', 'sunglasses', '#111827', '#334155', '#e2e8f0', 'solid', 'common', 260, 2],
    ['Kính râm phi công', 'sunglasses', '#451a03', '#b45309', '#facc15', 'solid', 'rare', 480, 4],
    ['Kính râm trái tim hồng', 'sunglasses_heart', '#e11d48', '#fda4af', '#ffffff', 'heart', 'special', 840, 6, 10],
    ['Khăn quàng caro đỏ', 'scarf', '#dc2626', '#7f1d1d', '#fde68a', 'plaid', 'common', 240, 2],
    ['Khăn quàng caro xanh', 'scarf', '#2563eb', '#1e3a8a', '#e0f2fe', 'plaid', 'common', 240, 2],
    ['Khăn quàng vàng ấm', 'scarf', '#facc15', '#b45309', '#fffbeb', 'stripe', 'common', 220, 2],
    ['Khăn quàng bạc hà', 'scarf', '#5eead4', '#0f766e', '#ffffff', 'stripe', 'common', 220, 2],
    ['Khăn quàng hồng pastel', 'scarf', '#f9a8d4', '#be185d', '#fff1f2', 'solid', 'rare', 380, 3],
    ['Ba lô vàng học sinh', 'backpack', '#facc15', '#ca8a04', '#fef9c3', 'solid', 'common', 340, 2],
    ['Ba lô hồng tai thỏ', 'backpack', '#f472b6', '#be185d', '#ffffff', 'solid', 'rare', 620, 5],
    ['Ba lô xanh rêu dã ngoại', 'backpack', '#4d7c5b', '#2f523a', '#d4a373', 'solid', 'rare', 580, 5],
    ['Ba lô đen năng động', 'backpack', '#27272a', '#09090b', '#f43f5e', 'stripe', 'rare', 640, 6],
    ['Túi đeo chéo da nâu', 'satchel', '#b46b38', '#78350f', '#facc15', 'solid', 'common', 280, 2],
    ['Túi vải hoa hướng dương', 'basket', '#f5d9a8', '#b08968', '#facc15', 'floral', 'rare', 460, 4],
    ['Túi đeo chéo dâu tây', 'satchel', '#fda4af', '#be185d', '#22c55e', 'strawberry', 'rare', 520, 5],
    ['Dây chuyền ngọc trai', 'necklace', '#ffffff', '#e2e8f0', '#fde68a', 'dots', 'rare', 490, 4],
    ['Dây chuyền trái tim', 'necklace', '#facc15', '#e11d48', '#fecdd3', 'heart', 'rare', 520, 5],
    ['Đồng hồ tay nâu cổ điển', 'watch', '#854d27', '#fef3c7', '#facc15', 'solid', 'common', 250, 3],
    ['Đồng hồ thông minh đen', 'watch', '#1f2937', '#38bdf8', '#e2e8f0', 'solid', 'rare', 490, 5],
    ['Tai nghe chụp tai trắng', 'headphones', '#f8fafc', '#94a3b8', '#38bdf8', 'solid', 'rare', 620, 6],
    ['Tai nghe mèo hồng', 'headphones', '#f472b6', '#ffffff', '#be185d', 'cat', 'special', 1080, 8, 14],
    ['Kẹp tóc hoa anh đào', 'hairpin', '#fda4af', '#fde047', '#f43f5e', 'floral', 'common', 180, 1],
    ['Kẹp tóc sao vàng', 'hairpin', '#facc15', '#fef9c3', '#ca8a04', 'star', 'common', 190, 2],
    ['Cánh thiên thần trắng', 'wings', '#ffffff', '#dbeafe', '#facc15', 'solid', 'special', 1950, 10, 30],
    ['Cánh tiên bướm hồng', 'wings', '#f9a8d4', '#fbcfe8', '#fde047', 'dots', 'special', 2100, 12, 32],
    ['Bong bóng đỏ cầm tay', 'balloon', '#ef4444', '#fca5a5', '#78350f', 'solid', 'special', 980, 7, 12],
    ['Bong bóng sao vàng bay', 'balloon', '#facc15', '#fef08a', '#9ca3af', 'star', 'special', 1120, 8, 15],
  ],
  name => `${name} tạo điểm nhấn thần thái riêng cho nhân vật.`
);

export const FASHION_ITEMS: FashionItemConfig[] = [
  ...HAT_ITEMS,
  ...TSHIRT_ITEMS,
  ...SHIRT_ITEMS,
  ...JACKET_ITEMS,
  ...PANTS_ITEMS,
  ...SOCKS_ITEMS,
  ...SHOES_ITEMS,
  ...ACCESSORY_ITEMS,
];

export const FASHION_BY_ID: Record<string, FashionItemConfig> = Object.fromEntries(
  FASHION_ITEMS.map(item => [item.id, item])
);

export function getFashionItemsByCategory(category: FashionCategory): FashionItemConfig[] {
  return FASHION_ITEMS.filter(item => item.category === category);
}

export function getFashionItem(id?: string | null): FashionItemConfig | null {
  if (!id) return null;
  return FASHION_BY_ID[id] ?? null;
}

export function normalizeEquippedOutfit(
  input?: Partial<EquippedOutfitState> | null
): EquippedOutfitState {
  const safe: EquippedOutfitState = { ...DEFAULT_EQUIPPED_OUTFIT };
  if (!input || typeof input !== 'object') return safe;
  for (const cat of FASHION_CATEGORIES) {
    const val = input[cat.id];
    if (val === null) {
      safe[cat.id] = cat.removable ? null : DEFAULT_EQUIPPED_OUTFIT[cat.id];
    } else if (typeof val === 'string' && FASHION_BY_ID[val]?.category === cat.id) {
      safe[cat.id] = val;
    }
  }
  return safe;
}
