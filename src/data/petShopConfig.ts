import { PET_SPECIES_CONFIG, PetGroup } from './petsConfig';

export type PetOutfitSlot = 'hat' | 'outfit' | 'shoes' | 'glasses';

export interface PetColorSwatch {
  id: string;
  label: string;
  hex: string;
}

export const PET_COLOR_SWATCHES: PetColorSwatch[] = [
  { id: 'coral', label: 'San hô', hex: '#f07167' },
  { id: 'rose', label: 'Hồng phấn', hex: '#f48fb1' },
  { id: 'butter', label: 'Vàng bơ', hex: '#f6d55c' },
  { id: 'peach', label: 'Cam đào', hex: '#f4a261' },
  { id: 'mint', label: 'Xanh bạc hà', hex: '#76c7a8' },
  { id: 'sky', label: 'Xanh da trời', hex: '#63b3ed' },
  { id: 'lavender', label: 'Tím oải hương', hex: '#b39ddb' },
  { id: 'cream', label: 'Kem sữa', hex: '#f8efe4' },
  { id: 'caramel', label: 'Nâu caramel', hex: '#b87d4b' },
  { id: 'espresso', label: 'Nâu đậm', hex: '#5c4033' },
  { id: 'slate', label: 'Xám khói', hex: '#78909c' },
  { id: 'midnight', label: 'Đen tuyền', hex: '#374151' },
];

export const PET_OUTFIT_SLOTS: Array<{ id: PetOutfitSlot; label: string; icon: string }> = [
  { id: 'hat', label: 'Mũ', icon: '🎩' },
  { id: 'outfit', label: 'Bộ đồ', icon: '👕' },
  { id: 'shoes', label: 'Giày', icon: '👟' },
  { id: 'glasses', label: 'Kính', icon: '🕶️' },
];

export interface PetHairstyleConfig {
  id: string;
  petId: string;
  styleIndex: number; // 0..5
  name: string;
  icon: string;
  priceCoins: number;
  defaultColor: string;
}

export interface PetOutfitItemConfig {
  id: string;
  /** 'all' for shared coin outfits, or species id for Signature items */
  petId: string;
  slot: PetOutfitSlot;
  styleIndex: number; // 0..5 (6 styles/slot)
  name: string;
  icon: string;
  priceCoins: number;
  priceGems?: number;
  defaultColor: string;
  description: string;
  isSignature?: boolean;
  signatureSetId?: string;
  questKey?: string;
}

export interface PetSignatureSetConfig {
  id: string;
  petId: string;
  name: string;
  questKey: string;
  icon: string;
  themeColor: string;
  accentColor: string;
  description: string;
  items: {
    hat: PetOutfitItemConfig;
    outfit: PetOutfitItemConfig;
    shoes: PetOutfitItemConfig;
    glasses: PetOutfitItemConfig;
  };
}

export interface PetCustomizationEntry {
  hairstyleId?: string | null;
  hairColor?: string;
  furColor?: string | null;
  equippedBySlot: Partial<Record<PetOutfitSlot, string>>;
  slotColors: Partial<Record<PetOutfitSlot, string>>;
}

export interface PetShopState {
  ownedItemIds: string[];
  ownedHairstyleIds: string[];
  ownedFurColors: Record<string, string[]>; // petId -> owned hex list
  /** Signature set IDs unlocked via quests/events (never sold for coins/gems) */
  unlockedSignatureIds: string[];
  customizations: Record<string, PetCustomizationEntry>;
}

const HAIR_TEMPLATES: Array<{ suffix: string; name: string; icon: string; price: number }> = [
  { suffix: 'tuft', name: 'Mái tơ xù', icon: '✨', price: 0 },
  { suffix: 'curl', name: 'Xoăn bồng bềnh', icon: '🌀', price: 220 },
  { suffix: 'bob', name: 'Tóc bob dễ thương', icon: '💇', price: 320 },
  { suffix: 'spiky', name: 'Mái nhọn tinh nghịch', icon: '⚡', price: 360 },
  { suffix: 'twin', name: 'Búi đôi kẹo ngọt', icon: '🎀', price: 420 },
  { suffix: 'wave', name: 'Sóng nhẹ lãng tử', icon: '🌊', price: 480 },
];

/**
 * 6 shared outfit styles per slot (coins-purchasable, usable by ALL pets, color-customizable).
 */
const SHARED_SLOT_TEMPLATES: Record<
  PetOutfitSlot,
  Array<{ code: string; name: string; icon: string; price: number; defaultColor: string; desc: string }>
> = {
  hat: [
    { code: 'beanie', name: 'Mũ len quả bông', icon: '🧶', price: 240, defaultColor: '#f07167', desc: 'Mũ len mềm giữ ấm đôi tai, phối được nhiều màu.' },
    { code: 'straw', name: 'Mũ rơm nông trại', icon: '👒', price: 260, defaultColor: '#f6d55c', desc: 'Che nắng rực rỡ cho mọi bé đi dạo ngoài đồng.' },
    { code: 'cap', name: 'Mũ lưỡi trai', icon: '🧢', price: 280, defaultColor: '#63b3ed', desc: 'Năng động, dễ phối khi chạy theo chủ.' },
    { code: 'bow', name: 'Nơ tai lụa to', icon: '🎀', price: 300, defaultColor: '#f48fb1', desc: 'Nơ lụa buộc lệch xinh xắn cho mọi loài thú.' },
    { code: 'beret', name: 'Mũ nồi họa sĩ', icon: '🎨', price: 340, defaultColor: '#b39ddb', desc: 'Phong cách nghệ sĩ Pháp thanh lịch.' },
    { code: 'flower', name: 'Vòng hoa cúc', icon: '🌼', price: 380, defaultColor: '#76c7a8', desc: 'Kết từ hoa tươi ngoài vườn, đổi màu tự do.' },
  ],
  outfit: [
    { code: 'tee', name: 'Áo thun trơn', icon: '👕', price: 260, defaultColor: '#63b3ed', desc: 'Thoáng mát mặc hàng ngày, chọn màu tự do.' },
    { code: 'hoodie', name: 'Áo hoodie mềm', icon: '🧥', price: 420, defaultColor: '#f4a261', desc: 'Có mũ ấm áp êm ái cho ngày se lạnh.' },
    { code: 'overalls', name: 'Yếm nông dân', icon: '👖', price: 460, defaultColor: '#76c7a8', desc: 'Đúng chất phụ tá chăm vườn đáng yêu.' },
    { code: 'sweater', name: 'Áo len kẻ sọc', icon: '🧶', price: 440, defaultColor: '#f07167', desc: 'Dệt kim mềm mại, đổi màu tươi sáng.' },
    { code: 'dress', name: 'Váy xếp ly', icon: '👗', price: 500, defaultColor: '#f48fb1', desc: 'Xòe nhẹ nhàng khi chạy nhảy quanh trại.' },
    { code: 'raincoat', name: 'Áo mưa bóng', icon: '☔', price: 480, defaultColor: '#f6d55c', desc: 'Rực rỡ, chống ướt cả những ngày mưa.' },
  ],
  shoes: [
    { code: 'sneaker', name: 'Giày thể thao', icon: '👟', price: 220, defaultColor: '#f07167', desc: 'Bật nhảy nhẹ nhàng không mỏi chân.' },
    { code: 'boot', name: 'Ủng đi mưa', icon: '👢', price: 260, defaultColor: '#f6d55c', desc: 'Lội vườn bùn vẫn sạch bong.' },
    { code: 'slipper', name: 'Dép bông êm', icon: '🩴', price: 240, defaultColor: '#f48fb1', desc: 'Mềm mại khi nghỉ trong nhà thú cưng.' },
    { code: 'sandal', name: 'Sandal mùa hè', icon: '👡', price: 230, defaultColor: '#76c7a8', desc: 'Thoáng mát năng động ngày nắng.' },
    { code: 'sock', name: 'Tất sọc cổ cao', icon: '🧦', price: 190, defaultColor: '#b39ddb', desc: 'Giữ ấm bàn chân nhỏ xíu.' },
    { code: 'bell', name: 'Giày lục lạc', icon: '🔔', price: 320, defaultColor: '#63b3ed', desc: 'Kêu leng keng khi bám theo chủ nhân.' },
  ],
  glasses: [
    { code: 'round', name: 'Kính tròn trí thức', icon: '👓', price: 220, defaultColor: '#5c4033', desc: 'Gọng mảnh tròn dễ thương.' },
    { code: 'sun', name: 'Kính râm phi công', icon: '🕶️', price: 280, defaultColor: '#374151', desc: 'Chắn nắng sành điệu giữa trưa.' },
    { code: 'heart', name: 'Kính trái tim', icon: '💗', price: 320, defaultColor: '#f48fb1', desc: 'Ngọt ngào tỏa sáng đầy năng lượng.' },
    { code: 'star', name: 'Kính ngôi sao', icon: '⭐', price: 360, defaultColor: '#f6d55c', desc: 'Nổi bật như ngôi sao nhỏ.' },
    { code: 'square', name: 'Kính vuông retro', icon: '🤓', price: 260, defaultColor: '#78909c', desc: 'Cổ điển thanh lịch dễ phối.' },
    { code: 'flower', name: 'Kính hoa cúc', icon: '🌸', price: 340, defaultColor: '#f07167', desc: 'Tươi tắn mang sắc xuân.' },
  ],
};

/**
 * Shared coin-purchasable catalog (6 items per slot, 24 total).
 */
export const SHARED_PET_OUTFIT_CATALOG: PetOutfitItemConfig[] = PET_OUTFIT_SLOTS.flatMap(slot =>
  SHARED_SLOT_TEMPLATES[slot.id].map((tpl, idx) => ({
    id: `common_${slot.id}_${tpl.code}`,
    petId: 'all',
    slot: slot.id,
    styleIndex: idx,
    name: tpl.name,
    icon: tpl.icon,
    priceCoins: tpl.price,
    defaultColor: tpl.defaultColor,
    description: tpl.desc,
    isSignature: false,
  }))
);

export function getSharedPetOutfitCatalog(slot: PetOutfitSlot): PetOutfitItemConfig[] {
  return SHARED_PET_OUTFIT_CATALOG.filter(i => i.slot === slot);
}

/**
 * 6 curated Signature theme blueprints per pet group (never sold for coins/gems; unlocked via quests/events).
 */
interface SignatureThemeTemplate {
  slug: string;
  title: string;
  icon: string;
  themeColor: string;
  accentColor: string;
  hatName: string;
  hatIcon: string;
  outfitName: string;
  outfitIcon: string;
  shoesName: string;
  shoesIcon: string;
  glassesName: string;
  glassesIcon: string;
  desc: string;
}

const SIGNATURE_THEMES_BY_GROUP: Record<PetGroup, SignatureThemeTemplate[]> = {
  dog: [
    { slug: 'royal', title: 'Hoàng Gia Canh Gác', icon: '👑', themeColor: '#eab308', accentColor: '#fef08a', hatName: 'Vương miện vàng', hatIcon: '👑', outfitName: 'Áo choàng vệ sĩ', outfitIcon: '🦸', shoesName: 'Hài thêu chỉ vàng', shoesIcon: '✨', glassesName: 'Kính một mắt quý tộc', glassesIcon: '🧐', desc: 'Bộ lễ phục hoàng gia dành riêng cho cún canh vườn.' },
    { slug: 'matsuri', title: 'Lễ Hội Mùa Hè', icon: '🏮', themeColor: '#ef4444', accentColor: '#fecaca', hatName: 'Băng đô lễ hội', hatIcon: '🎀', outfitName: 'Yukata pháo hoa', outfitIcon: '👘', shoesName: 'Guốc gỗ mini', shoesIcon: '🩴', glassesName: 'Kính sao đêm', glassesIcon: '⭐', desc: 'Trang phục rực rỡ trong đêm hội mùa hè.' },
    { slug: 'detective', title: 'Thám Tử Nông Trại', icon: '🕵️', themeColor: '#92400e', accentColor: '#fde68a', hatName: 'Mũ thám tử', hatIcon: '🧢', outfitName: 'Áo khoác dạ nâu', outfitIcon: '🧥', shoesName: 'Giày da cổ điển', shoesIcon: '🥿', glassesName: 'Kính lúp trí thức', glassesIcon: '👓', desc: 'Sẵn sàng truy tìm thủ phạm hái trộm vườn!' },
    { slug: 'pilot', title: 'Phi Công Bầu Trời', icon: '✈️', themeColor: '#0284c7', accentColor: '#bae6fd', hatName: 'Mũ phi công', hatIcon: '🧢', outfitName: 'Áo bay da xanh', outfitIcon: '🧥', shoesName: 'Ủng không gian', shoesIcon: '👢', glassesName: 'Kính chắn gió', glassesIcon: '🥽', desc: 'Lướt gió băng qua mọi cánh đồng.' },
    { slug: 'chef', title: 'Phụ Bếp Vui Vẻ', icon: '👨‍🍳', themeColor: '#f97316', accentColor: '#ffedd5', hatName: 'Mũ đầu bếp phồng', hatIcon: '👨‍🍳', outfitName: 'Tạp dề bếp trưởng', outfitIcon: '👕', shoesName: 'Giày bếp trắng', shoesIcon: '👟', glassesName: 'Kính tròn ấm áp', glassesIcon: '👓', desc: 'Trợ lý đắc lực của Nhà Hàng Vui Vẻ.' },
    { slug: 'starlight', title: 'Hiệp Sĩ Ánh Sao', icon: '🌟', themeColor: '#6366f1', accentColor: '#c7d2fe', hatName: 'Mũ chóp ánh sao', hatIcon: '🧙', outfitName: 'Áo choàng ngân hà', outfitIcon: '🦸', shoesName: 'Giày trượt sao băng', shoesIcon: '⛸️', glassesName: 'Kính lấp lánh', glassesIcon: '⭐', desc: 'Phần thưởng sự kiện đặc biệt đêm đầy sao.' },
  ],
  cat: [
    { slug: 'witch', title: 'Phù Thủy Ánh Trăng', icon: '🧙', themeColor: '#7c3aed', accentColor: '#ddd6fe', hatName: 'Mũ phù thủy sao', hatIcon: '🧙', outfitName: 'Áo choàng tím huyền', outfitIcon: '🦸', shoesName: 'Hài bóng đêm', shoesIcon: '🥿', glassesName: 'Kính mắt mèo ánh trăng', glassesIcon: '🐱', desc: 'Bộ phép thuật bí ẩn chỉ dành cho mèo.' },
    { slug: 'tea', title: 'Tiệc Trà Quý Cô', icon: '🍵', themeColor: '#ec4899', accentColor: '#fbcfe8', hatName: 'Nơ ren tiểu thư', hatIcon: '🎀', outfitName: 'Váy trà chiều', outfitIcon: '👗', shoesName: 'Giày búp bê ngọc', shoesIcon: '🥿', glassesName: 'Kính trái tim hồng', glassesIcon: '💗', desc: 'Thanh lịch trong buổi tiệc trà sân vườn.' },
    { slug: 'sakura', title: 'Hoa Anh Đào Xuân', icon: '🌸', themeColor: '#f472b6', accentColor: '#fce7f3', hatName: 'Vòng hoa anh đào', hatIcon: '🌸', outfitName: 'Kimono cánh hoa', outfitIcon: '👘', shoesName: 'Dép hoa đào', shoesIcon: '🩴', glassesName: 'Kính cánh hoa', glassesIcon: '🌸', desc: 'Dịu dàng sắc xuân từ sự kiện hoa nở.' },
    { slug: 'fisher', title: 'Thợ Câu Bạc Tỷ', icon: '🎣', themeColor: '#0ea5e9', accentColor: '#e0f2fe', hatName: 'Mũ tai bèo biển', hatIcon: '👒', outfitName: 'Áo gile câu cá', outfitIcon: '🦺', shoesName: 'Ủng bến tàu', shoesIcon: '👢', glassesName: 'Kính râm biển xanh', glassesIcon: '🕶️', desc: 'Chuyên gia săn cá hiếm bên ao.' },
    { slug: 'noble', title: 'Quý Tộc Nhung Đỏ', icon: '💎', themeColor: '#be123c', accentColor: '#fecdd3', hatName: 'Vương miện hồng ngọc', hatIcon: '👑', outfitName: 'Gile quý tộc', outfitIcon: '🦺', shoesName: 'Hài thêu chỉ vàng', shoesIcon: '✨', glassesName: 'Kính một mắt', glassesIcon: '🧐', desc: 'Tỏa sáng kiêu sa như hoàng gia.' },
    { slug: 'pixel', title: 'Idol Pixel Neon', icon: '🎮', themeColor: '#14b8a6', accentColor: '#99f6e4', hatName: 'Mũ tai nghe idol', hatIcon: '🧢', outfitName: 'Hoodie neon cá tính', outfitIcon: '🧥', shoesName: 'Giày trượt mini', shoesIcon: '⛸️', glassesName: 'Kính pixel vui nhộn', glassesIcon: '🎮', desc: 'Phong cách hiện đại mở qua thử thách.' },
  ],
  forest: [
    { slug: 'autumn', title: 'Lá Phong Mùa Thu', icon: '🍁', themeColor: '#ea580c', accentColor: '#fed7aa', hatName: 'Vòng lá phong', hatIcon: '🍁', outfitName: 'Áo len thu ấm', outfitIcon: '🧶', shoesName: 'Ủng da lá vàng', shoesIcon: '👢', glassesName: 'Kính gỗ cổ điển', glassesIcon: '🤓', desc: 'Rực rỡ sắc thu trong khu rừng nhỏ.' },
    { slug: 'ranger', title: 'Kiểm Lâm Rừng Sâu', icon: '🌲', themeColor: '#15803d', accentColor: '#bbf7d0', hatName: 'Mũ kiểm lâm', hatIcon: '👒', outfitName: 'Áo khoác thám hiểm', outfitIcon: '🧥', shoesName: 'Ủng leo núi', shoesIcon: '👢', glassesName: 'Kính phiêu lưu', glassesIcon: '🥽', desc: 'Người bảo vệ những tán thông xanh.' },
    { slug: 'bamboo', title: 'Võ Sĩ Rừng Trúc', icon: '🎋', themeColor: '#059669', accentColor: '#a7f3d0', hatName: 'Nón lá tre xanh', hatIcon: '👒', outfitName: 'Võ phục rừng trúc', outfitIcon: '👘', shoesName: 'Giày vải mộc', shoesIcon: '👟', glassesName: 'Kính tre thanh tao', glassesIcon: '👓', desc: 'Trang phục biểu tượng của cư dân rừng.' },
    { slug: 'berry', title: 'Tiệc Dâu Rừng Ngọt', icon: '🍓', themeColor: '#e11d48', accentColor: '#fecdd3', hatName: 'Mũ nồi dâu tây', hatIcon: '🎨', outfitName: 'Yếm quả mọng', outfitIcon: '👖', shoesName: 'Giày bông đỏ', shoesIcon: '🩴', glassesName: 'Kính trái tim mọng', glassesIcon: '💗', desc: 'Ngọt ngào như mùa hái dâu rừng.' },
    { slug: 'lantern', title: 'Đêm Đèn Lồng Rừng', icon: '✨', themeColor: '#ca8a04', accentColor: '#fef08a', hatName: 'Vương miện đom đóm', hatIcon: '👑', outfitName: 'Áo choàng ánh vàng', outfitIcon: '🦸', shoesName: 'Giày lục lạc nhỏ', shoesIcon: '🔔', glassesName: 'Kính ánh sao', glassesIcon: '⭐', desc: 'Lấp lánh trong lễ hội đom đóm.' },
    { slug: 'snow', title: 'Sứ Giả Tuyết Trắng', icon: '❄️', themeColor: '#38bdf8', accentColor: '#e0f2fe', hatName: 'Mũ len bông tuyết', hatIcon: '🧶', outfitName: 'Áo choàng mùa đông', outfitIcon: '🧥', shoesName: 'Giày trượt băng', shoesIcon: '⛸️', glassesName: 'Kính băng tinh', glassesIcon: '🥽', desc: 'Bộ sự kiện mùa đông hiếm có.' },
  ],
  meadow: [
    { slug: 'spring', title: 'Đồng Hoa Nắng Mới', icon: '🌼', themeColor: '#65a30d', accentColor: '#d9f99d', hatName: 'Vòng hoa đồng nội', hatIcon: '🌼', outfitName: 'Váy hoa cúc', outfitIcon: '👗', shoesName: 'Dép cỏ mềm', shoesIcon: '👡', glassesName: 'Kính hoa xuân', glassesIcon: '🌸', desc: 'Trong trẻo như buổi sáng trên đồng cỏ.' },
    { slug: 'picnic', title: 'Dã Ngoại Giỏ Mây', icon: '🧺', themeColor: '#d97706', accentColor: '#fde68a', hatName: 'Mũ rơm rộng vành', hatIcon: '👒', outfitName: 'Yếm caro ấm áp', outfitIcon: '👖', shoesName: 'Giày lười da mềm', shoesIcon: '🥿', glassesName: 'Kính vuông retro', glassesIcon: '🤓', desc: 'Sẵn sàng cho buổi picnic cuối tuần.' },
    { slug: 'onsen', title: 'Suối Nước Nóng', icon: '♨️', themeColor: '#f59e0b', accentColor: '#fef3c7', hatName: 'Khăn đội suối ấm', hatIcon: '🎀', outfitName: 'Yukata thư giãn', outfitIcon: '👘', shoesName: 'Guốc gỗ onsen', shoesIcon: '🩴', glassesName: 'Kính tròn hơi ấm', glassesIcon: '👓', desc: 'Bình yên thư thái như trên suối khoáng.' },
    { slug: 'bakery', title: 'Tiệm Bánh Mật Ong', icon: '🧁', themeColor: '#fb7185', accentColor: '#ffe4e6', hatName: 'Mũ bánh kem', hatIcon: '👨‍🍳', outfitName: 'Tạp dề ngọt ngào', outfitIcon: '👗', shoesName: 'Giày kem sữa', shoesIcon: '👟', glassesName: 'Kính kẹo tim', glassesIcon: '💗', desc: 'Mùi thơm dịu nhẹ từ tiệm bánh.' },
    { slug: 'river', title: 'Thủy Thủ Dòng Sông', icon: '⛵', themeColor: '#0284c7', accentColor: '#bae6fd', hatName: 'Mũ thủy thủ', hatIcon: '🧢', outfitName: 'Áo sọc đại dương', outfitIcon: '👕', shoesName: 'Ủng xanh lam', shoesIcon: '👢', glassesName: 'Kính râm lướt sóng', glassesIcon: '🕶️', desc: 'Dành riêng cho những bé mê bơi lội.' },
    { slug: 'cloud', title: 'Mây Bông Thiên Thần', icon: '☁️', themeColor: '#a78bfa', accentColor: '#ede9fe', hatName: 'Vương miện mây trắng', hatIcon: '👑', outfitName: 'Áo len bông bồng bềnh', outfitIcon: '🧶', shoesName: 'Hài ánh trăng', shoesIcon: '✨', glassesName: 'Kính sao pastel', glassesIcon: '⭐', desc: 'Mềm mại như dạo chơi trên mây.' },
  ],
  mythic: [
    { slug: 'celestial', title: 'Thiên Hà Lấp Lánh', icon: '🌌', themeColor: '#4f46e5', accentColor: '#c7d2fe', hatName: 'Vương miện sao trời', hatIcon: '👑', outfitName: 'Áo choàng ngân hà', outfitIcon: '🦸', shoesName: 'Hài bụi sao', shoesIcon: '✨', glassesName: 'Kính tinh tú', glassesIcon: '⭐', desc: 'Ánh sáng nhiệm màu của vũ trụ.' },
    { slug: 'aurora', title: 'Cực Quang Huyền Ảo', icon: '🌈', themeColor: '#06b6d4', accentColor: '#cffafe', hatName: 'Mũ chóp cực quang', hatIcon: '🧙', outfitName: 'Lễ phục cầu vồng', outfitIcon: '👘', shoesName: 'Giày trượt ánh sáng', shoesIcon: '⛸️', glassesName: 'Kính lăng kính', glassesIcon: '🥽', desc: 'Màu sắc hiếm từ sự kiện cực quang.' },
    { slug: 'sun', title: 'Thần Mặt Trời', icon: '☀️', themeColor: '#f59e0b', accentColor: '#fef08a', hatName: 'Vòng nguyệt quế vàng', hatIcon: '🌼', outfitName: 'Áo giáp nắng mai', outfitIcon: '🦺', shoesName: 'Hài vàng rực', shoesIcon: '✨', glassesName: 'Kính hoàng kim', glassesIcon: '🕶️', desc: 'Sưởi ấm toàn bộ nông trại ký ức.' },
    { slug: 'moon', title: 'Sứ Giả Trăng Non', icon: '🌙', themeColor: '#8b5cf6', accentColor: '#ddd6fe', hatName: 'Mũ trăng khuyết', hatIcon: '🧙', outfitName: 'Áo dài mộng mơ', outfitIcon: '👗', shoesName: 'Giày lục lạc bạc', shoesIcon: '🔔', glassesName: 'Kính mắt mèo bạc', glassesIcon: '🐱', desc: 'Nhẹ nhàng canh giữ giấc ngủ đêm.' },
    { slug: 'imperial', title: 'Hoàng Tộc Cổ Tích', icon: '🏰', themeColor: '#e11d48', accentColor: '#fecdd3', hatName: 'Vương miện pha lê', hatIcon: '👑', outfitName: 'Lễ phục hoàng cung', outfitIcon: '🦺', shoesName: 'Hài thêu ngọc', shoesIcon: '🥿', glassesName: 'Kính một mắt quý tộc', glassesIcon: '🧐', desc: 'Huy hoàng bậc nhất trong truyền thuyết.' },
    { slug: 'festival', title: 'Lễ Hội Phép Màu', icon: '🎆', themeColor: '#10b981', accentColor: '#a7f3d0', hatName: 'Nơ phép thuật', hatIcon: '🎀', outfitName: 'Yukata pháo hoa sao', outfitIcon: '👘', shoesName: 'Giày phát sáng', shoesIcon: '👟', glassesName: 'Kính trái tim sao', glassesIcon: '💗', desc: 'Chỉ mở khóa trong dịp lễ đặc biệt.' },
  ],
};

function buildSignatureSetsForSpecies(petId: string): PetSignatureSetConfig[] {
  const species = PET_SPECIES_CONFIG.find(p => p.id === petId);
  if (!species) return [];
  const templates = SIGNATURE_THEMES_BY_GROUP[species.group] ?? SIGNATURE_THEMES_BY_GROUP.dog;

  return templates.map((tpl, idx) => {
    const setId = `sig_${petId}_${tpl.slug}`;
    const questKey = `quest_pet_sig_${petId}_${tpl.slug}`;
    const mkItem = (slot: PetOutfitSlot, name: string, icon: string): PetOutfitItemConfig => ({
      id: `${setId}_${slot}`,
      petId,
      slot,
      styleIndex: idx,
      name,
      icon,
      priceCoins: 0,
      defaultColor: tpl.themeColor,
      description: `${tpl.desc} (Signature ${species.shortName})`,
      isSignature: true,
      signatureSetId: setId,
      questKey,
    });
    return {
      id: setId,
      petId,
      name: `${tpl.title} · ${species.shortName}`,
      questKey,
      icon: tpl.icon,
      themeColor: tpl.themeColor,
      accentColor: tpl.accentColor,
      description: tpl.desc,
      items: {
        hat: mkItem('hat', tpl.hatName, tpl.hatIcon),
        outfit: mkItem('outfit', tpl.outfitName, tpl.outfitIcon),
        shoes: mkItem('shoes', tpl.shoesName, tpl.shoesIcon),
        glasses: mkItem('glasses', tpl.glassesName, tpl.glassesIcon),
      },
    };
  });
}

/**
 * Full Signature catalog: EXACTLY 6 Signature sets for EVERY pet species.
 */
export const PET_SIGNATURE_SETS: PetSignatureSetConfig[] = PET_SPECIES_CONFIG.flatMap(sp =>
  buildSignatureSetsForSpecies(sp.id)
);

const SIGNATURE_SET_BY_ID = new Map<string, PetSignatureSetConfig>(
  PET_SIGNATURE_SETS.map(s => [s.id, s])
);

const SIGNATURE_ITEM_BY_ID = new Map<string, PetOutfitItemConfig>();
for (const set of PET_SIGNATURE_SETS) {
  SIGNATURE_ITEM_BY_ID.set(set.items.hat.id, set.items.hat);
  SIGNATURE_ITEM_BY_ID.set(set.items.outfit.id, set.items.outfit);
  SIGNATURE_ITEM_BY_ID.set(set.items.shoes.id, set.items.shoes);
  SIGNATURE_ITEM_BY_ID.set(set.items.glasses.id, set.items.glasses);
}

export function getSignatureSetsForSpecies(petId: string): PetSignatureSetConfig[] {
  return PET_SIGNATURE_SETS.filter(s => s.petId === petId);
}

export function findSignatureSetById(setId: string): PetSignatureSetConfig | undefined {
  return SIGNATURE_SET_BY_ID.get(setId);
}

const SIGNATURE_FILE_PET_SLUG_MAP: Record<string, string> = {
  // Nhóm Chó
  shiba: 'shiba-vang',
  corgi: 'corgi-mong-to',
  shepherd: 'becgie-canh-gac',
  poodle: 'poodle-nau',
  husky: 'husky-tuyet',
  golden_retriever: 'golden-retriever',

  // Nhóm Mèo
  tabby_cat: 'meo-muop',
  british_shorthair: 'meo-anh-long-ngan',
  calico_cat: 'meo-tam-the',
  munchkin_cat: 'meo-munchkin',
  persian_cat: 'meo-ba-tu',
  black_cat: 'meo-mun',

  // Nhóm Rừng & Đáng Yêu
  panda: 'gau-truc-panda',
  red_panda: 'gau-truc-do',
  snow_fox: 'cao-tuyet',
  squirrel: 'soc-bong',
  hedgehog: 'nhim-kieng',
  koala: 'gau-koala',

  // Nhóm Đồng Cỏ
  lop_rabbit: 'tho-trang',
  hamster: 'hamster',
  guinea_pig: 'chuot-lang',
  capybara: 'capybara',
  river_otter: 'rai-ca',
  alpaca: 'alpaca',

  // Nhóm Chim & Thần Thoại
  cockatiel: 'vet-cockatiel',
  penguin: 'chim-canh-cut',
  snowy_owl: 'cu-tuyet',
  mini_dragon: 'rong-con',
  mini_unicorn: 'ky-lan',
  kitsune: 'cuu-vi-ho',
};

export function getPetSignatureImageUrl(setId: string, petId?: string): string {
  const raw = setId.trim();
  if (petId && SIGNATURE_FILE_PET_SLUG_MAP[petId]) {
    const prefix = `sig_${petId}_`;
    if (raw.startsWith(prefix)) {
      const theme = raw.slice(prefix.length);
      return `./assets/pets/signatures/sig_${SIGNATURE_FILE_PET_SLUG_MAP[petId]}_${theme}.png`;
    }
  }
  return `./assets/pets/signatures/${raw}.png`;
}

export function getPetSignatureImageCandidates(setId: string, petId?: string): string[] {
  const primary = getPetSignatureImageUrl(setId, petId);
  const raw = setId.trim();
  const candidates = [primary];

  if (petId) {
    const prefix = `sig_${petId}_`;
    if (raw.startsWith(prefix)) {
      const theme = raw.slice(prefix.length);
      const mappedSlug = SIGNATURE_FILE_PET_SLUG_MAP[petId] ?? petId.replace(/_/g, '-');
      candidates.push(`./assets/pets/signatures/sig_${mappedSlug}_${theme}.png`);
      candidates.push(`./assets/pets/signatures/sig_${petId.replace(/_/g, '-')}_${theme}.png`);
    }
  }

  candidates.push(`./assets/pets/signatures/${raw.replace(/_/g, '-')}.png`);
  return Array.from(new Set(candidates));
}
export function getPetCommonOutfitImageUrl(itemId: string, petId?: string): string {
  const raw = itemId.trim();
  const slug = petId ? SIGNATURE_FILE_PET_SLUG_MAP[petId] ?? petId.replace(/_/g, '-') : 'shared';
  return `./assets/pets/outfits/${slug}/${raw}.png`;
}

export function getPetCommonOutfitImageCandidates(itemId: string, petId?: string): string[] {
  const raw = itemId.trim();
  const candidates: string[] = [];

  if (petId) {
    const mappedSlug = SIGNATURE_FILE_PET_SLUG_MAP[petId];
    if (mappedSlug) {
      candidates.push(`./assets/pets/outfits/${mappedSlug}/${raw}.png`);
    }
    candidates.push(`./assets/pets/outfits/${petId.replace(/_/g, '-')}/${raw}.png`);
  }

  // Fallback về thư mục dùng chung nếu bé này chưa có ảnh riêng
  candidates.push(`./assets/pets/outfits/shared/${raw}.png`);
  return Array.from(new Set(candidates));
}
/**
 * Single universal quick pet food sold in Shop (short-term fullness).
 * Processed full-day foods are crafted in the Processing Mill instead.
 */
export const UNIVERSAL_PET_FOOD_ID = 'pet_universal_kibble';

export const UNIVERSAL_PET_FOOD_CONFIG = {
  id: UNIVERSAL_PET_FOOD_ID,
  name: 'Hạt Ăn Nhanh Đa Năng',
  icon: '🥣',
  buyPriceCoins: 120,
  requiredLevel: 1,
  hungerGain: 32,
  happinessGain: 12,
  friendlinessGain: 3,
  guardHours: 2,
  xpBonus: 8,
  description: 'Đồ ăn đa năng duy nhất bán ở cửa hàng — no ngắn hạn (2g), dùng được cho mọi thú cưng.',
};

export interface PetMillRecipeMeta {
  recipeId: string;
  targetGroups: PetGroup[];
  fullDayLabel: string;
  hungerGain: number;
  happinessGain: number;
  guardHours: number;
}

export const PET_MILL_RECIPE_META: PetMillRecipeMeta[] = [
  { recipeId: 'fm_pet_basic', targetGroups: [], fullDayLabel: 'No cả ngày (12g)', hungerGain: 100, happinessGain: 35, guardHours: 12 },
  { recipeId: 'fm_pet_treat', targetGroups: ['cat', 'meadow'], fullDayLabel: 'No trọn ngày (16g) + 100% vui', hungerGain: 100, happinessGain: 100, guardHours: 16 },
  { recipeId: 'fm_pet_dog_feast', targetGroups: ['dog', 'forest'], fullDayLabel: 'No cả ngày (20g) cho Chó & Rừng', hungerGain: 100, happinessGain: 65, guardHours: 20 },
  { recipeId: 'fm_pet_mythic_elixir', targetGroups: ['mythic'], fullDayLabel: 'No trọn 24g cho Chim & Thần Thoại', hungerGain: 100, happinessGain: 100, guardHours: 24 },
];

export function getPetHairstylesForSpecies(petId: string): PetHairstyleConfig[] {
  const species = PET_SPECIES_CONFIG.find(p => p.id === petId);
  const short = species?.shortName ?? petId;
  return HAIR_TEMPLATES.map((t, idx) => ({
    id: `hair_${petId}_${t.suffix}`,
    petId,
    styleIndex: idx,
    name: `${t.name} (${short})`,
    icon: t.icon,
    priceCoins: t.price,
    defaultColor: PET_COLOR_SWATCHES[(idx * 2) % PET_COLOR_SWATCHES.length].hex,
  }));
}

/**
 * Returns the 6 shared coin-purchasable items for the given slot.
 * Kept named `getPetOutfitCatalogForSpecies` for backward compatibility.
 */
export function getPetOutfitCatalogForSpecies(
  _petId: string,
  slot: PetOutfitSlot
): PetOutfitItemConfig[] {
  return getSharedPetOutfitCatalog(slot);
}

export function getAllPetOutfitItemsForSpecies(_petId: string): PetOutfitItemConfig[] {
  return SHARED_PET_OUTFIT_CATALOG;
}

export function findPetOutfitItemById(itemId: string): PetOutfitItemConfig | undefined {
  if (!itemId) return undefined;
  const shared = SHARED_PET_OUTFIT_CATALOG.find(i => i.id === itemId);
  if (shared) return shared;
  return SIGNATURE_ITEM_BY_ID.get(itemId);
}

export function findPetHairstyleById(hairId: string): PetHairstyleConfig | undefined {
  for (const pet of PET_SPECIES_CONFIG) {
    const found = getPetHairstylesForSpecies(pet.id).find(h => h.id === hairId);
    if (found) return found;
  }
  return undefined;
}

export function createDefaultPetShopState(): PetShopState {
  return {
    ownedItemIds: [],
    ownedHairstyleIds: [],
    ownedFurColors: {},
    unlockedSignatureIds: [],
    customizations: {},
  };
}

/**
 * Safe customization reader with legacy fallback:
 * Any previously equipped item ID that no longer exists in the 6 shared styles
 * or unlocked Signature sets is safely dropped (falls back to none).
 */
export function getOrCreatePetCustomization(
  shop: PetShopState | undefined,
  petId: string
): PetCustomizationEntry {
  const existing = shop?.customizations?.[petId];
  const unlockedSet = new Set(shop?.unlockedSignatureIds ?? []);
  const sanitizedEquipped: Partial<Record<PetOutfitSlot, string>> = {};
  const rawEquipped = existing?.equippedBySlot ?? {};

  for (const slot of ['hat', 'outfit', 'shoes', 'glasses'] as PetOutfitSlot[]) {
    const itemId = rawEquipped[slot];
    if (!itemId) continue;
    const item = findPetOutfitItemById(itemId);
    if (!item) continue; // Legacy removed item -> fallback safely to none
    if (item.isSignature && (!item.signatureSetId || !unlockedSet.has(item.signatureSetId))) {
      continue; // Locked signature -> fallback safely to none
    }
    if (item.petId !== 'all' && item.petId !== petId) continue;
    sanitizedEquipped[slot] = itemId;
  }

  return {
    hairstyleId:
      existing?.hairstyleId && findPetHairstyleById(existing.hairstyleId)
        ? existing.hairstyleId
        : null,
    hairColor: existing?.hairColor ?? '#f4a261',
    furColor: existing?.furColor ?? null,
    equippedBySlot: sanitizedEquipped,
    slotColors: { ...(existing?.slotColors ?? {}) },
  };
}

export function sanitizePetShopState(shop: PetShopState | undefined): PetShopState {
  const safe: PetShopState = {
    ownedItemIds: Array.isArray(shop?.ownedItemIds)
      ? shop!.ownedItemIds.filter(id => Boolean(findPetOutfitItemById(id)))
      : [],
    ownedHairstyleIds: Array.isArray(shop?.ownedHairstyleIds)
      ? shop!.ownedHairstyleIds.filter(id => Boolean(findPetHairstyleById(id)))
      : [],
    ownedFurColors:
      shop?.ownedFurColors && typeof shop.ownedFurColors === 'object' ? { ...shop.ownedFurColors } : {},
    unlockedSignatureIds: Array.isArray(shop?.unlockedSignatureIds)
      ? Array.from(new Set(shop!.unlockedSignatureIds.filter(id => SIGNATURE_SET_BY_ID.has(id))))
      : [],
    customizations: {},
  };

  if (shop?.customizations && typeof shop.customizations === 'object') {
    for (const petId of Object.keys(shop.customizations)) {
      safe.customizations[petId] = getOrCreatePetCustomization(
        { ...safe, customizations: shop.customizations },
        petId
      );
    }
  }
  return safe;
}

export function doesPetMillRecipeMatchOwnedPets(
  recipeId: string,
  ownedPetIds: string[]
): boolean {
  const meta = PET_MILL_RECIPE_META.find(m => m.recipeId === recipeId);
  if (!meta) return false;
  if (meta.targetGroups.length === 0) return ownedPetIds.length > 0;
  const ownedGroups = new Set(
    ownedPetIds
      .map(id => PET_SPECIES_CONFIG.find(p => p.id === id)?.group)
      .filter((g): g is PetGroup => Boolean(g))
  );
  return meta.targetGroups.some(g => ownedGroups.has(g));
}

// ===== Multi-Room Pet House & Exclusive Role Helpers =====
export const PET_ROOM_CAPACITY = 1;
export const PET_ROOM_UNLOCK_STEP = 10;
export const MAX_PET_CUSTOM_NAME_LEN = 20;
export const MAX_ROOM_CUSTOM_NAME_LEN = 18;

export function sanitizePetCustomNames(raw: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (!raw || typeof raw !== 'object') return result;
  for (const [petId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof petId !== 'string' || !petId.trim()) continue;
    if (typeof value !== 'string') continue;
    const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, MAX_PET_CUSTOM_NAME_LEN);
    if (cleaned.length > 0) {
      result[petId] = cleaned;
    }
  }
  return result;
}

export function sanitizeRoomCustomNames(raw: unknown): Record<number, string> {
  const result: Record<number, string> = {};
  if (!raw || typeof raw !== 'object') return result;
  for (const [roomKey, value] of Object.entries(raw as Record<string, unknown>)) {
    const roomNum = Math.floor(Number(roomKey));
    if (!Number.isFinite(roomNum) || roomNum < 1) continue;
    if (typeof value !== 'string') continue;
    const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, MAX_ROOM_CUSTOM_NAME_LEN);
    if (cleaned.length > 0) {
      result[roomNum] = cleaned;
    }
  }
  return result;
}

export function getPetDisplayName(
  petId: string,
  defaultName: string,
  petCustomNames?: Record<string, string>
): string {
  const custom = petCustomNames?.[petId];
  if (typeof custom === 'string' && custom.trim().length > 0) {
    return custom.trim();
  }
  return defaultName;
}

export function getRoomDisplayName(
  roomNumber: number,
  roomCustomNames?: Record<number, string>
): string {
  const custom = roomCustomNames?.[roomNumber];
  if (typeof custom === 'string' && custom.trim().length > 0) {
    return custom.trim();
  }
  return `Phòng ${roomNumber}`;
}

export function getUnlockedPetRoomCount(playerLevel: number): number {
  const lvl = Math.max(1, Math.floor(playerLevel || 1));
  return Math.max(1, 1 + Math.floor(lvl / PET_ROOM_UNLOCK_STEP));
}

export function getPetRoomUnlockLevel(roomNumber: number): number {
  if (roomNumber <= 1) return 1;
  return (roomNumber - 1) * PET_ROOM_UNLOCK_STEP;
}

export interface PetRoomMigrationResult {
  assignments: Record<string, number>;
  migrated: boolean;
  movedCount: number;
  mainPetId: string | null;
}

/**
 * Migrates legacy multi-pet-per-room saves to strictly 1 pet per room.
 * Keeps the first pet in Room 1 (and in each valid room), redistributes overflow
 * into empty unlocked rooms first, and leaves any remaining pets in Kho/collection.
 */
export function migratePetRoomAssignments(
  ownedPets: string[],
  existing: Record<string, number> | undefined,
  unlockedRooms: number
): PetRoomMigrationResult {
  const uniqueOwned = Array.from(new Set(ownedPets));
  const safeUnlocked = Math.max(1, Math.floor(unlockedRooms || 1));
  const roomCounts: Record<number, number> = {};
  const result: Record<string, number> = {};
  const overflow: string[] = [];
  let migrated = false;

  if (existing && typeof existing === 'object') {
    for (const petId of uniqueOwned) {
      const raw = existing[petId];
      if (typeof raw !== 'number' || !Number.isFinite(raw)) continue;
      const room = Math.floor(raw);
      if (room < 1 || room > safeUnlocked) {
        overflow.push(petId);
        migrated = true;
        continue;
      }
      const count = roomCounts[room] ?? 0;
      if (count >= PET_ROOM_CAPACITY) {
        overflow.push(petId);
        migrated = true;
        continue;
      }
      result[petId] = room;
      roomCounts[room] = count + 1;
    }

    // Redistribute overflowing pets into empty unlocked rooms; rest stay in Kho
    for (const petId of overflow) {
      for (let r = 1; r <= safeUnlocked; r++) {
        if ((roomCounts[r] ?? 0) < PET_ROOM_CAPACITY) {
          result[petId] = r;
          roomCounts[r] = (roomCounts[r] ?? 0) + 1;
          break;
        }
      }
    }
  } else {
    let currentRoom = 1;
    for (const petId of uniqueOwned) {
      while (currentRoom <= safeUnlocked && (roomCounts[currentRoom] ?? 0) >= PET_ROOM_CAPACITY) {
        currentRoom += 1;
      }
      if (currentRoom > safeUnlocked) break;
      result[petId] = currentRoom;
      roomCounts[currentRoom] = (roomCounts[currentRoom] ?? 0) + 1;
    }
  }

  let mainPetId: string | null = null;
  for (const [petId, room] of Object.entries(result)) {
    if (room === 1) {
      mainPetId = petId;
      break;
    }
  }

  return {
    assignments: result,
    migrated,
    movedCount: overflow.length,
    mainPetId,
  };
}

export function normalizePetRoomAssignments(
  ownedPets: string[],
  existing: Record<string, number> | undefined,
  unlockedRooms: number
): Record<string, number> {
  return migratePetRoomAssignments(ownedPets, existing, unlockedRooms).assignments;
}
