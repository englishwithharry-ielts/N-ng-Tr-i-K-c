import {
  HouseRoomConfig,
  HouseFurnitureConfig,
  HouseDecorState,
  HouseFloorId,
  WallPatternId,
  HouseItemStyleOption,
  Rarity,
  HouseItemAnimation,
} from '../types/game';

export const HOUSE_ROOMS_CONFIG: HouseRoomConfig[] = [
  {
    id: 'living',
    name: 'Phòng Khách & Thú Cưng',
    shortName: 'Phòng Khách',
    icon: '🛋️',
    requiredLevel: 1,
    defaultWallColor: '#fbf3e7',
    defaultWallPattern: 'stripes',
    defaultFloorId: 'light_oak',
    description: 'Không gian ấm cúng đón nắng để thư giãn và vuốt ve bé cưng.',
  },
  {
    id: 'kitchen',
    name: 'Nhà Bếp & Bàn Ăn',
    shortName: 'Nhà Bếp',
    icon: '🍳',
    requiredLevel: 5,
    defaultWallColor: '#f8f2e4',
    defaultWallPattern: 'brick',
    defaultFloorId: 'vintage_tile',
    description: 'Căn bếp thơm mùi bánh mới và trà nóng kiểu Nhật.',
  },
  {
    id: 'bedroom',
    name: 'Phòng Ngủ Ấm Áp',
    shortName: 'Phòng Ngủ',
    icon: '🛏️',
    requiredLevel: 10,
    defaultWallColor: '#f4edf2',
    defaultWallPattern: 'floral',
    defaultFloorId: 'walnut',
    description: 'Góc nghỉ ngơi dịu êm với ánh đèn sao vàng ấm áp.',
  },
  {
    id: 'bathroom',
    name: 'Phòng Tắm & Spa Thư Giãn',
    shortName: 'Phòng Tắm',
    icon: '🛁',
    requiredLevel: 15,
    defaultWallColor: '#eaf4f5',
    defaultWallPattern: 'brick',
    defaultFloorId: 'vintage_tile',
    description: 'Spa tại gia đầy nến thơm, tinh dầu và bồn tắm ấm.',
  },
  {
    id: 'balcony',
    name: 'Ban Công / Vườn Nhỏ',
    shortName: 'Ban Công',
    icon: '🌿',
    requiredLevel: 20,
    defaultWallColor: '#dff0f6',
    defaultWallPattern: 'solid',
    defaultFloorId: 'deck_wood',
    description: 'Góc trời thoáng gió đầy hoa leo, xích đu và chuông gió.',
  },
];

export const WALL_COLORS: Array<{ id: string; label: string; color: string }> = [
  { id: 'cream', label: 'Kem sữa', color: '#fbf3e7' },
  { id: 'butter', label: 'Vàng bơ', color: '#fdf3d3' },
  { id: 'blush', label: 'Hồng phấn', color: '#f9e6e8' },
  { id: 'sage', label: 'Xanh lá xô', color: '#e6f0e4' },
  { id: 'mist', label: 'Xanh mây', color: '#e4f0f7' },
  { id: 'lavender', label: 'Tím oải hương', color: '#efe9f7' },
  { id: 'peach', label: 'Cam đào', color: '#fbeae0' },
  { id: 'sand', label: 'Be cát ấm', color: '#efe2ce' },
];

export const WALL_PATTERNS: Array<{ id: WallPatternId; label: string; icon: string }> = [
  { id: 'solid', label: 'Trơn pastel', icon: '🎨' },
  { id: 'stripes', label: 'Sọc dọc', icon: '💈' },
  { id: 'plaid', label: 'Kẻ caro', icon: '🏁' },
  { id: 'floral', label: 'Hoa nhí', icon: '🌼' },
  { id: 'brick', label: 'Gạch trắng', icon: '🧱' },
];

export const FLOOR_STYLES: Array<{ id: HouseFloorId; label: string; color: string; accent: string }> = [
  { id: 'light_oak', label: 'Gỗ sáng', color: '#e2c3a0', accent: '#b79067' },
  { id: 'walnut', label: 'Gỗ óc chó', color: '#a87d5a', accent: '#755035' },
  { id: 'vintage_tile', label: 'Gạch bông vintage', color: '#eee6d8', accent: '#8ca9a5' },
  { id: 'fluffy_carpet', label: 'Thảm lông kem', color: '#f6eee4', accent: '#dfd0be' },
  { id: 'terracotta', label: 'Gạch đất nung', color: '#d79e7e', accent: '#a86b4c' },
  { id: 'deck_wood', label: 'Sàn gỗ ngoài trời', color: '#c89b6e', accent: '#8e633b' },
];

// Compact helper to define crisp 2-3 style variants per item
function st(
  a: [string, string, string, number?],
  b: [string, string, string, number?],
  c?: [string, string, string, number?]
): HouseItemStyleOption[] {
  const list: HouseItemStyleOption[] = [
    { id: 's1', label: a[0], color: a[1], accent: a[2], priceMultiplier: a[3] ?? 1 },
    { id: 's2', label: b[0], color: b[1], accent: b[2], priceMultiplier: b[3] ?? 1.15 },
  ];
  if (c) {
    list.push({ id: 's3', label: c[0], color: c[1], accent: c[2], priceMultiplier: c[3] ?? 1.3 });
  }
  return list;
}

type RawItem = {
  id: string;
  name: string;
  icon: string;
  cat: string;
  x: number;
  y: number;
  sc?: number;
  layer?: HouseFurnitureConfig['layer'];
  lv?: number;
  price: number;
  rarity?: Rarity;
  bonus?: number;
  anim?: HouseItemAnimation;
  shape: string;
  styles: HouseItemStyleOption[];
  desc: string;
};

function mapRoom(roomId: HouseFurnitureConfig['roomId'], defaultLv: number, items: RawItem[]): HouseFurnitureConfig[] {
  return items.map(it => ({
    id: it.id,
    roomId,
    name: it.name,
    icon: it.icon,
    category: it.cat,
    x: it.x,
    y: it.y,
    scale: it.sc ?? 1,
    layer: it.layer ?? 'mid',
    requiredLevel: it.lv ?? defaultLv,
    basePrice: it.price,
    rarity: it.rarity ?? (it.price >= 1200 ? 'special' : it.price >= 550 ? 'rare' : 'common'),
    friendlinessBonus: it.bonus ?? Math.max(1, Math.round(it.price / 220)),
    animation: it.anim,
    shape: it.shape,
    styles: it.styles,
    description: it.desc,
  }));
}

// =====================================================================
// 1. PHÒNG KHÁCH & THÚ CƯNG (Lv.1) — 30 món
// =====================================================================
const LIVING_ITEMS = mapRoom('living', 1, [
  { id: 'lv_sofa', name: 'Sofa êm ái', icon: '🛋️', cat: 'Nội thất chính', x: 500, y: 348, layer: 'back', price: 0, shape: 'sofa', styles: st(['Kem sữa', '#f7eedf', '#b59575'], ['Xanh xô', '#cfe0d4', '#6d8a75'], ['Hồng đào', '#f6d5d8', '#b57b81']), desc: 'Ghế sofa dài tối giản phong cách Nhật Bản.' },
  { id: 'lv_tea_table', name: 'Bàn trà gỗ thấp', icon: '🪵', cat: 'Nội thất chính', x: 500, y: 498, layer: 'front', price: 220, shape: 'tea_table', styles: st(['Gỗ sồi', '#e2c099', '#9c7249'], ['Gỗ óc chó', '#a97e59', '#6e4c30'], ['Trắng kem', '#f6efe4', '#b89f82']), desc: 'Bàn trà nhỏ xinh đặt trước ghế sofa.' },
  { id: 'lv_rug', name: 'Thảm trải sàn', icon: '🧶', cat: 'Thảm & Đệm', x: 500, y: 462, layer: 'floor', price: 180, shape: 'rug', styles: st(['Cói dệt', '#e5c89f', '#b38d62'], ['Lông trắng', '#fffaf2', '#dfd0bd'], ['Hồng pastel', '#f4d3d6', '#c59296']), desc: 'Thảm tròn mềm mại dưới chân sofa.' },
  { id: 'lv_tv', name: 'TV màn hình mỏng', icon: '📺', cat: 'Điện tử', x: 792, y: 336, layer: 'back', price: 980, shape: 'tv', styles: st(['Khung đen', '#464a52', '#d7b48d'], ['Trắng sữa', '#ebe6df', '#c49d74']), desc: 'Tivi kèm kệ gỗ tối giản cho buổi tối xem phim.' },
  { id: 'lv_bookshelf', name: 'Kệ sách gỗ có mèo ngủ', icon: '📚', cat: 'Nội thất chính', x: 686, y: 284, layer: 'back', price: 650, shape: 'bookshelf', styles: st(['Gỗ mật', '#d9b38c', '#8a6544'], ['Gỗ trầm', '#9e7654', '#5c4028'], ['Trắng kem', '#f3eadf', '#b0967b']), desc: 'Kệ gỗ 3 tầng ấm áp có bé mèo nhỏ cuộn tròn.' },
  { id: 'lv_floor_lamp', name: 'Đèn đứng chụp vải', icon: '🪔', cat: 'Ánh sáng', x: 896, y: 284, layer: 'back', price: 480, anim: 'glow', shape: 'floor_lamp', styles: st(['Vàng ấm', '#fff4d8', '#8a6544'], ['Hồng dịu', '#fde3e7', '#9e716b'], ['Xanh bạc hà', '#dff0e8', '#6f877b']), desc: 'Tỏa ánh đèn vàng dịu nhẹ khi trời chuyển tối.' },
  { id: 'lv_wall_clock', name: 'Đồng hồ treo tường', icon: '🕰️', cat: 'Treo tường', x: 364, y: 126, layer: 'wall', price: 320, anim: 'clock', shape: 'wall_clock', styles: st(['Gỗ sáng', '#fff9ee', '#9c7249'], ['Đồng cổ', '#fdf0cf', '#a67b32']), desc: 'Đồng hồ kim tròn chạy tích tắc êm tai.' },
  { id: 'lv_art', name: 'Tranh nghệ thuật', icon: '🖼️', cat: 'Treo tường', x: 500, y: 132, layer: 'wall', price: 420, shape: 'art_frame', styles: st(['Núi Phú Sĩ', '#dfeff5', '#89a1b5'], ['Hoa anh đào', '#f9e6ea', '#de90a1'], ['Hoàng hôn', '#f9dec4', '#d88c66']), desc: 'Bức tranh màu nước điểm xuyết bức tường phòng khách.' },
  { id: 'lv_vase', name: 'Bình hoa tươi', icon: '🏺', cat: 'Trang trí', x: 528, y: 458, sc: 0.72, layer: 'front', price: 190, shape: 'vase', styles: st(['Gốm kem', '#f4ebe0', '#e5a3ad'], ['Xanh men', '#cde0e2', '#f7cf6c'], ['Đất nung', '#d79b7c', '#fff3e0']), desc: 'Bình hoa tulip nhỏ đặt xinh trên bàn trà.' },
  { id: 'lv_curtain', name: 'Rèm cửa voan bay', icon: '🪟', cat: 'Treo tường', x: 205, y: 176, sc: 0.9, layer: 'wall', price: 280, anim: 'breeze', shape: 'curtain', styles: st(['Voan trắng', '#fffcf7', '#d5c0a8'], ['Hồng sữa', '#fae8ea', '#cba5a8'], ['Xanh kem', '#e5f0ed', '#9fb3ad']), desc: 'Rèm vải nhẹ nhàng đung đưa theo làn gió.' },
  { id: 'lv_shoe_rack', name: 'Tủ giày nhỏ', icon: '🥿', cat: 'Nội thất chính', x: 64, y: 342, sc: 0.9, layer: 'back', price: 360, shape: 'cabinet', styles: st(['Gỗ sồi', '#e0be98', '#9c7249'], ['Trắng sữa', '#f5efe6', '#baa289']), desc: 'Tủ gỗ thấp gọn gàng cạnh cửa ra vào.' },
  { id: 'lv_beanbag', name: 'Ghế lười thư giãn', icon: '🛋️', cat: 'Thảm & Đệm', x: 256, y: 446, layer: 'mid', price: 460, shape: 'beanbag', styles: st(['Cam đất', '#e7aa89', '#b87654'], ['Xám tro', '#c9ccd1', '#888e96'], ['Vàng mù tạt', '#edd07b', '#b5943c']), desc: 'Ghế hạt xốp êm ru để ngả lưng đọc sách.' },
  { id: 'lv_piano', name: 'Đàn piano gỗ nhỏ', icon: '🎹', cat: 'Trang trí', x: 848, y: 408, layer: 'back', lv: 3, price: 1450, shape: 'piano', styles: st(['Gỗ nâu', '#8f5e3b', '#52341f'], ['Đen bóng', '#3d3c42', '#232226'], ['Trắng ngà', '#f6efe4', '#b8a58e']), desc: 'Chiếc đàn upright mang giai điệu êm dịu cho cả nhà.' },
  { id: 'lv_speaker', name: 'Loa vintage', icon: '📻', cat: 'Điện tử', x: 742, y: 406, sc: 0.78, layer: 'mid', price: 540, shape: 'speaker', styles: st(['Nâu cổ', '#b88358', '#6b472b'], ['Xanh retro', '#8eb4ae', '#557570']), desc: 'Loa bluetooth vỏ gỗ kiểu cổ điển.' },
  { id: 'lv_monstera', name: 'Cây Monstera lớn', icon: '🌿', cat: 'Cây xanh', x: 916, y: 432, layer: 'mid', price: 420, shape: 'monstera', styles: st(['Chậu gốm', '#f3e9dc', '#7ca577'], ['Chậu đất nung', '#d7997a', '#6f976a']), desc: 'Tán lá xẻ nhiệt đới xanh mướt.' },
  { id: 'lv_snake_plant', name: 'Cây lưỡi hổ', icon: '🪴', cat: 'Cây xanh', x: 136, y: 422, layer: 'mid', price: 240, shape: 'snake_plant', styles: st(['Chậu kem', '#efe2d2', '#7ea479'], ['Chậu xanh', '#cfe2df', '#689165']), desc: 'Cây xanh nhỏ dễ chăm lọc sạch không khí.' },
  { id: 'lv_lucky_cat', name: 'Mèo thần tài vẫy tay', icon: '🐱', cat: 'Trang trí', x: 686, y: 180, sc: 0.7, layer: 'back', price: 390, anim: 'sway', shape: 'lucky_cat', styles: st(['Trắng may mắn', '#fffaf3', '#e06760'], ['Vàng tài lộc', '#fce38a', '#c97e2a']), desc: 'Chú mèo gốm vẫy tay đón tài lộc.' },
  { id: 'lv_aquarium', name: 'Bể cá cảnh mini', icon: '🐠', cat: 'Trang trí', x: 266, y: 386, sc: 0.9, layer: 'back', lv: 2, price: 880, anim: 'fish', shape: 'aquarium', styles: st(['Khung gỗ sáng', '#a7dced', '#d6b087'], ['Khung đen', '#9bd2e6', '#4a5058']), desc: 'Bể kính trong veo có cá vàng bơi lội tung tăng.' },
  { id: 'lv_pet_bed', name: 'Đệm tròn thú cưng', icon: '🌸', cat: 'Thảm & Đệm', x: 500, y: 454, layer: 'floor', price: 0, shape: 'pet_bed', styles: st(['Hồng pastel', '#f2c6c9', '#ba8488'], ['Bánh quy', '#eed2b4', '#a87e59'], ['Xanh sữa', '#cfe2eb', '#7c9bab']), desc: 'Đệm tròn êm ái nơi thú cưng hay cuộn ngủ.' },
  { id: 'lv_scratch_post', name: 'Trụ cào móng', icon: '🐾', cat: 'Thú cưng', x: 188, y: 416, layer: 'mid', price: 380, shape: 'scratch_post', styles: st(['Gỗ dây thừng', '#d8b489', '#efe5d6'], ['Xám kem', '#c8c4be', '#e5c6b8']), desc: 'Trụ cào sợi sisal bền chắc cho mèo & thú cưng.' },
  { id: 'lv_auto_feeder', name: 'Bát ăn tự động', icon: '🥣', cat: 'Thú cưng', x: 356, y: 484, layer: 'front', price: 340, shape: 'feeder', styles: st(['Kem sữa', '#f4ebe0', '#c79f78'], ['Xanh nhạt', '#d9ebf0', '#7ca0ab']), desc: 'Bát ăn thông minh tự châm hạt sạch sẽ.' },
  { id: 'lv_water_tray', name: 'Khay nước mát', icon: '💧', cat: 'Thú cưng', x: 644, y: 484, layer: 'front', price: 180, shape: 'water_bowl', styles: st(['Gốm xanh', '#cce6ef', '#7baec0'], ['Gốm trắng', '#f8f5ef', '#b8c4c9']), desc: 'Khay nước trong vắt luôn đầy ắp.' },
  { id: 'lv_rubber_ball', name: 'Bóng cao su đồ chơi', icon: '🎾', cat: 'Thú cưng', x: 404, y: 512, layer: 'front', price: 120, anim: 'sway', shape: 'ball', styles: st(['Vàng chanh', '#f6d96a', '#fff6cc'], ['Đỏ dâu', '#ec7d7d', '#ffd4d4'], ['Xanh ngọc', '#7fd1c7', '#d8f6f2']), desc: 'Quả bóng nhỏ lăn tròn vui nhộn.' },
  { id: 'lv_pet_house', name: 'Nhà gỗ thú cưng', icon: '🏠', cat: 'Thú cưng', x: 84, y: 468, layer: 'mid', price: 720, shape: 'pet_house', styles: st(['Gỗ mái đỏ', '#e5bc90', '#cc6b5c'], ['Gỗ mái xanh', '#e5bc90', '#7da292']), desc: 'Ngôi nhà nhỏ xíu mái nghiêng riêng cho bé.' },
  { id: 'lv_throw_pillow', name: 'Gối tựa họa tiết', icon: '🛋️', cat: 'Thảm & Đệm', x: 584, y: 360, sc: 0.78, layer: 'mid', price: 140, shape: 'pillow', styles: st(['Hoa hồng', '#f5cdd2', '#c78a92'], ['Xanh sọc', '#c5dbe3', '#6f93a0'], ['Vàng bơ', '#f6e1a2', '#c7a455']), desc: 'Gối ôm vuông mềm mại đặt trên ghế sofa.' },
  { id: 'lv_coat_rack', name: 'Giá treo đồ gỗ', icon: '🧥', cat: 'Nội thất chính', x: 948, y: 398, layer: 'back', price: 330, shape: 'coat_rack', styles: st(['Gỗ sáng', '#c79a6b', '#87613d'], ['Nâu sẫm', '#8d6442', '#523620']), desc: 'Cây treo mũ, túi vải gọn gàng.' },
  { id: 'lv_air_purifier', name: 'Máy lọc không khí', icon: '🌬️', cat: 'Điện tử', x: 952, y: 458, layer: 'mid', price: 760, shape: 'purifier', styles: st(['Trắng tinh', '#f6f6f4', '#b4bec2'], ['Hồng sữa', '#f7e6e8', '#c9a6aa']), desc: 'Giữ bầu không khí trong phòng luôn dịu nhẹ.' },
  { id: 'lv_candle', name: 'Nến thơm thư giãn', icon: '🕯️', cat: 'Ánh sáng', x: 468, y: 458, sc: 0.65, layer: 'front', price: 160, anim: 'glow', shape: 'candle', styles: st(['Hương vani', '#fff4d6', '#d8a65a'], ['Oải hương', '#eadcf2', '#9c7eb0'], ['Hoa hồng', '#fae1e5', '#d98a96']), desc: 'Ánh nến lung linh mang hương thơm dịu.' },
  { id: 'lv_fairy_lights', name: 'Đèn dây đom đóm', icon: '✨', cat: 'Ánh sáng', x: 500, y: 70, layer: 'wall', price: 350, anim: 'glow', shape: 'fairy_lights', styles: st(['Vàng ấm', '#fff2b3', '#d8ad62'], ['Hồng mơ', '#ffd9e0', '#d18b98']), desc: 'Dây đèn nhỏ nhấp nháy ấm áp dọc trần nhà.' },
  { id: 'lv_ceiling_fan', name: 'Quạt trần cánh gỗ', icon: '🌀', cat: 'Ánh sáng', x: 500, y: 26, layer: 'ceiling', price: 690, anim: 'spin', shape: 'ceiling_fan', styles: st(['Gỗ sáng', '#d8b087', '#8c6642'], ['Trắng kem', '#f4ede2', '#b8a086']), desc: 'Cánh quạt trần quay nhẹ tạo gió mát lành.' },
]);

// =====================================================================
// 2. NHÀ BẾP & BÀN ĂN (Lv.5) — 30 món
// =====================================================================
const KITCHEN_ITEMS = mapRoom('kitchen', 5, [
  { id: 'kt_fridge', name: 'Tủ lạnh retro', icon: '🧊', cat: 'Thiết bị', x: 78, y: 282, sc: 0.96, layer: 'back', price: 1150, shape: 'fridge', styles: st(['Xanh mint', '#c7e3de', '#6f9690'], ['Kem sữa', '#f7f0e2', '#b89f82'], ['Hồng phấn', '#f6d6da', '#b88188']), desc: 'Tủ lạnh bo góc cổ điển dung tích lớn.' },
  { id: 'kt_stove', name: 'Bếp gas / từ đôi', icon: '🔥', cat: 'Thiết bị', x: 378, y: 328, layer: 'back', price: 890, shape: 'stove', styles: st(['Trắng kem', '#f2ede4', '#5c5550'], ['Xám đá', '#c8ccd0', '#484d52']), desc: 'Bếp nấu sạch sẽ kèm lò nướng phía dưới.' },
  { id: 'kt_oven', name: 'Lò nướng bánh', icon: '🥐', cat: 'Thiết bị', x: 378, y: 344, sc: 0.92, layer: 'mid', price: 780, anim: 'glow', shape: 'oven', styles: st(['Be cổ điển', '#e8d8c4', '#c97e38'], ['Xanh đậm', '#6e8c92', '#d99848']), desc: 'Lò nướng tỏa ánh vàng ấm mỗi mẻ bánh.' },
  { id: 'kt_microwave', name: 'Lò vi sóng', icon: '🎛️', cat: 'Thiết bị', x: 212, y: 276, sc: 0.8, layer: 'mid', price: 520, shape: 'microwave', styles: st(['Trắng sữa', '#f7f2e9', '#9c8e80'], ['Xanh pastel', '#d3e5e8', '#7d9ca1']), desc: 'Hâm nóng đồ ăn nhanh gọn tiện lợi.' },
  { id: 'kt_sink', name: 'Bồn rửa chén', icon: '🚰', cat: 'Nội thất', x: 580, y: 328, layer: 'back', price: 660, shape: 'sink', styles: st(['Sứ trắng', '#f8f8f6', '#b8a28c'], ['Đá kem', '#ede4d8', '#997a5e']), desc: 'Bồn rửa gốm sâu lòng kèm vòi cong inox.' },
  { id: 'kt_dining_table', name: 'Bàn ăn gỗ ấm', icon: '🍽️', cat: 'Bàn ăn', x: 706, y: 456, layer: 'mid', price: 740, shape: 'dining_table', styles: st(['Gỗ sồi', '#e2c099', '#9c7249'], ['Gỗ óc chó', '#a87d5a', '#66452c'], ['Trắng kem', '#f6efe4', '#b8a086']), desc: 'Chiếc bàn ăn gia đình rộng rãi ấm cúng.' },
  { id: 'kt_dining_chair', name: 'Ghế ăn đệm vải', icon: '🪑', cat: 'Bàn ăn', x: 586, y: 488, layer: 'mid', price: 240, shape: 'chair', styles: st(['Gỗ sồi', '#d8b489', '#efe5d6'], ['Xanh xô', '#b8cfc2', '#6d8a75']), desc: 'Ghế tựa cong êm ái đồng bộ với bàn ăn.' },
  { id: 'kt_coffee', name: 'Máy pha cà phê', icon: '☕', cat: 'Thiết bị', x: 706, y: 276, sc: 0.82, layer: 'mid', price: 640, shape: 'coffee_maker', styles: st(['Đen retro', '#4c4946', '#c8a16b'], ['Kem sữa', '#f2e8da', '#b88652'], ['Đỏ gạch', '#c96f62', '#f2e4d8']), desc: 'Pha những tách latte thơm phức buổi sáng.' },
  { id: 'kt_blender', name: 'Máy xay sinh tố', icon: '🧃', cat: 'Thiết bị', x: 772, y: 276, sc: 0.78, layer: 'mid', price: 320, shape: 'blender', styles: st(['Hồng sữa', '#f2c6cb', '#e2eff2'], ['Xanh mint', '#c3e2dc', '#e2eff2']), desc: 'Xay nước ép trái cây tươi ngon mỗi ngày.' },
  { id: 'kt_spice_rack', name: 'Kệ gia vị gỗ', icon: '🧂', cat: 'Trang trí', x: 444, y: 218, sc: 0.84, layer: 'wall', price: 190, shape: 'shelf_small', styles: st(['Gỗ sáng', '#dbb990', '#e58e73'], ['Trắng sữa', '#f4ede2', '#82ab88']), desc: 'Hàng lọ gia vị thủy tinh nắp gỗ xinh xắn.' },
  { id: 'kt_rice_cooker', name: 'Nồi cơm điện', icon: '🍚', cat: 'Thiết bị', x: 316, y: 276, sc: 0.78, layer: 'mid', price: 420, shape: 'rice_cooker', styles: st(['Trắng tròn', '#f7f4ef', '#d4b48c'], ['Hồng đào', '#f6d5d8', '#c9979c']), desc: 'Nồi cơm bo tròn đáng yêu kiểu Nhật.' },
  { id: 'kt_knife_set', name: 'Bộ dao thớt gỗ', icon: '🔪', cat: 'Dụng cụ', x: 462, y: 276, sc: 0.78, layer: 'mid', price: 160, shape: 'utensil_box', styles: st(['Gỗ tre', '#deb887', '#8c6642'], ['Gỗ nâu', '#a67b56', '#5e422b']), desc: 'Thớt gỗ dày cùng bộ dao sắc gọn gàng.' },
  { id: 'kt_teapot', name: 'Ấm trà gốm sứ', icon: '🫖', cat: 'Dụng cụ', x: 706, y: 414, sc: 0.8, layer: 'front', price: 210, shape: 'teapot', styles: st(['Trắng hoa', '#faf5ee', '#8ca9a5'], ['Vàng bơ', '#f6e09e', '#c79c4c']), desc: 'Bộ ấm trà nóng đặt giữa bàn ăn.' },
  { id: 'kt_mat', name: 'Thảm lót bếp dài', icon: '🧶', cat: 'Nội thất', x: 480, y: 406, layer: 'floor', price: 230, shape: 'rug_long', styles: st(['Kẻ caro be', '#ebd7bc', '#b8946d'], ['Xanh xô', '#cfe0d4', '#7a9e82']), desc: 'Thảm vải êm chân đặt dọc khu bồn rửa.' },
  { id: 'kt_pendant', name: 'Đèn thả trần bàn ăn', icon: '💡', cat: 'Ánh sáng', x: 706, y: 82, layer: 'ceiling', price: 460, anim: 'glow', shape: 'pendant_lamp', styles: st(['Chụp kem', '#fff2cf', '#b58d60'], ['Chụp xanh', '#cde0d8', '#7d998d']), desc: 'Đèn chao thả ánh sáng vàng ấm xuống mâm cơm.' },
  { id: 'kt_fruit_basket', name: 'Giỏ trái cây tươi', icon: '🧺', cat: 'Trang trí', x: 758, y: 414, sc: 0.8, layer: 'front', price: 180, shape: 'fruit_basket', styles: st(['Giỏ mây', '#dbb484', '#e86f5c'], ['Đĩa gốm', '#f5ede2', '#f0a83a']), desc: 'Giỏ đan đầy táo, cam và chuối chín.' },
  { id: 'kt_cupboard', name: 'Tủ chén kính mờ', icon: '🗄️', cat: 'Nội thất', x: 884, y: 282, sc: 0.96, layer: 'back', price: 920, shape: 'cupboard', styles: st(['Gỗ sồi', '#e0be98', '#9c7249'], ['Xanh xô', '#cfe0d4', '#6d8a75']), desc: 'Tủ bát đĩa nhiều ngăn với cửa kính lùa.' },
  { id: 'kt_clock', name: 'Đồng hồ quả lắc', icon: '🕰️', cat: 'Treo tường', x: 186, y: 132, sc: 0.86, layer: 'wall', price: 440, anim: 'clock', shape: 'wall_clock', styles: st(['Gỗ cổ điển', '#f6ead2', '#8c5e3a'], ['Trắng viền đồng', '#fffdf8', '#b88d48']), desc: 'Đồng hồ treo tường kiểu cũ mang nhịp chậm rãi.' },
  { id: 'kt_herbs', name: 'Chậu thảo mộc nhỏ', icon: '🌱', cat: 'Cây xanh', x: 506, y: 276, sc: 0.68, layer: 'mid', price: 170, shape: 'herb_pot', styles: st(['Húng quế', '#e3c09d', '#6fa166'], ['Bạc hà', '#ece4d8', '#7cb394']), desc: 'Chậu rau thơm đặt cạnh ô cửa sáng.' },
  { id: 'kt_toaster', name: 'Máy nướng bánh mì', icon: '🍞', cat: 'Thiết bị', x: 274, y: 276, sc: 0.78, layer: 'mid', price: 340, shape: 'toaster', styles: st(['Kem sữa', '#f7f0e2', '#b8a086'], ['Xanh baby', '#c8e0eb', '#6e90a0']), desc: 'Lát bánh mì giòn rụm cho bữa sáng ngọt ngào.' },
  { id: 'kt_cake_tray', name: 'Khay bánh ngọt', icon: '🍰', cat: 'Trang trí', x: 654, y: 414, sc: 0.78, layer: 'front', price: 290, shape: 'cake_stand', styles: st(['Bánh dâu', '#fffaf3', '#e58e9b'], ['Bánh matcha', '#fffaf3', '#8fb37f']), desc: 'Khay sứ có mái kính đựng bánh kem dâu.' },
  { id: 'kt_water_disp', name: 'Bình nước lọc gỗ', icon: '🚰', cat: 'Thiết bị', x: 958, y: 406, sc: 0.78, layer: 'back', price: 480, shape: 'water_disp', styles: st(['Trắng gỗ', '#f4f2ee', '#b8946e'], ['Xanh nhạt', '#d6e9ee', '#7ea1aa']), desc: 'Cây nước nóng lạnh tiện lợi.' },
  { id: 'kt_trash_bin', name: 'Thùng rác vintage', icon: '🗑️', cat: 'Dụng cụ', x: 144, y: 412, sc: 0.72, layer: 'mid', price: 190, shape: 'trash_bin', styles: st(['Xanh nhạt', '#d2e2df', '#8aa39f'], ['Trắng kem', '#f2ece2', '#baa894']), desc: 'Thùng rác đạp chân nhỏ gọn kín mùi.' },
  { id: 'kt_apron', name: 'Tạp dề treo tường', icon: '👗', cat: 'Treo tường', x: 832, y: 166, sc: 0.8, layer: 'wall', price: 130, shape: 'apron', styles: st(['Kẻ caro nâu', '#e8d5bd', '#9c7249'], ['Hồng pastel', '#f7dfe2', '#c78c93']), desc: 'Chiếc tạp dề vải linen treo gọn trên móc gỗ.' },
  { id: 'kt_pan_rack', name: 'Giá treo chảo đồng', icon: '🍳', cat: 'Treo tường', x: 378, y: 154, sc: 0.9, layer: 'wall', price: 290, shape: 'pan_rack', styles: st(['Đồng ấm', '#c88c5c', '#5e4636'], ['Đen sắt', '#54504d', '#b88d68']), desc: 'Bộ chảo nhỏ treo gọn ngay trên bếp nấu.' },
  { id: 'kt_food_art', name: 'Tranh ẩm thực', icon: '🖼️', cat: 'Treo tường', x: 742, y: 138, sc: 0.76, layer: 'wall', price: 260, shape: 'art_frame', styles: st(['Bánh mì', '#fbf1dc', '#d49a5a'], ['Trái cây', '#f9ecea', '#d97a72']), desc: 'Tranh vẽ tay chủ đề bánh ngọt & cà phê.' },
  { id: 'kt_under_light', name: 'Đèn hắt tủ bếp', icon: '✨', cat: 'Ánh sáng', x: 264, y: 234, layer: 'wall', price: 310, anim: 'glow', shape: 'light_strip', styles: st(['Vàng nắng', '#fff4be', '#e0b35a'], ['Trắng ấm', '#fffaf0', '#d8cdb8']), desc: 'Dải đèn LED dịu chiếu sáng mặt bếp.' },
  { id: 'kt_curtain', name: 'Rèm cửa sổ bếp', icon: '🪟', cat: 'Treo tường', x: 580, y: 156, sc: 0.84, layer: 'wall', price: 240, anim: 'breeze', shape: 'curtain', styles: st(['Caro trắng', '#fffaf2', '#c8a98a'], ['Xanh lá nhẹ', '#e5f0e6', '#8eb093']), desc: 'Rèm ngắn bay nhè nhẹ trên bồn rửa.' },
  { id: 'kt_bar_stool', name: 'Ghế bar cao', icon: '🪑', cat: 'Bàn ăn', x: 822, y: 492, layer: 'front', price: 310, shape: 'bar_stool', styles: st(['Gỗ sáng', '#e2c099', '#8c6541'], ['Đệm kem', '#f4ebe0', '#997a5e']), desc: 'Ghế đẩu gỗ cao gọn gàng cạnh bàn.' },
  { id: 'kt_food_cart', name: 'Xe đẩy thức ăn', icon: '🛒', cat: 'Nội thất', x: 400, y: 486, sc: 0.95, layer: 'mid', price: 540, shape: 'cart', styles: st(['Gỗ sồi', '#e0be98', '#8c6541'], ['Xanh xô', '#cfe0d4', '#6d8a75']), desc: 'Xe đẩy 2 tầng có bánh xe đựng trà bánh.' },
]);

// =====================================================================
// 3. PHÒNG NGỦ ẤM ÁP (Lv.10) — 30 món
// =====================================================================
const BEDROOM_ITEMS = mapRoom('bedroom', 10, [
  { id: 'br_bed', name: 'Giường ngủ gỗ ấm', icon: '🛏️', cat: 'Nội thất chính', x: 500, y: 356, layer: 'back', price: 1200, shape: 'bed', styles: st(['Ga kem sữa', '#faf2e6', '#c8a586'], ['Hồng đào', '#f6dadf', '#c78c96'], ['Xanh mây', '#d4e5ee', '#7ea1b4']), desc: 'Giường gỗ rộng với chăn bông phồng mềm.' },
  { id: 'br_wardrobe', name: 'Tủ quần áo lớn', icon: '🚪', cat: 'Nội thất chính', x: 78, y: 276, sc: 0.94, layer: 'back', price: 1080, shape: 'wardrobe', styles: st(['Gỗ sáng', '#e0be98', '#9c7249'], ['Trắng ngà', '#f6efe4', '#b8a086']), desc: 'Tủ áo 2 cánh có hộc kéo đồ tiện dụng.' },
  { id: 'br_vanity', name: 'Bàn trang điểm', icon: '💄', cat: 'Nội thất chính', x: 832, y: 396, sc: 0.96, layer: 'back', price: 780, shape: 'vanity', styles: st(['Gỗ hồng kem', '#f4e8dc', '#c9a68c'], ['Trắng sứ', '#fbf8f3', '#b8a696']), desc: 'Bàn gương tròn xinh xắn để chăm sóc da.' },
  { id: 'br_night_lamp', name: 'Đèn ngủ ấm áp', icon: '🪔', cat: 'Ánh sáng', x: 310, y: 308, sc: 0.72, layer: 'mid', price: 290, anim: 'glow', shape: 'table_lamp', styles: st(['Vàng mật', '#fff2c2', '#b88d58'], ['Hồng kem', '#fde2e6', '#c78c94']), desc: 'Ánh đèn dịu mắt ru giấc ngủ sâu.' },
  { id: 'br_alarm', name: 'Đồng hồ báo thức', icon: '⏰', cat: 'Treo tường', x: 686, y: 308, sc: 0.56, layer: 'mid', price: 180, anim: 'clock', shape: 'wall_clock', styles: st(['Trắng retro', '#fff9ee', '#d97a72'], ['Xanh mint', '#e4f2ef', '#6f9c92']), desc: 'Chiếc đồng hồ nhỏ xinh đầu giường.' },
  { id: 'br_rug', name: 'Thảm lông mềm', icon: '🧶', cat: 'Thảm & Đệm', x: 500, y: 472, layer: 'floor', price: 420, shape: 'rug', styles: st(['Kem mây', '#fffaf2', '#dfd0bd'], ['Hồng phấn', '#f8dfe2', '#cca0a6']), desc: 'Thảm lông dày ấm áp dưới bàn chân sáng sớm.' },
  { id: 'br_blackout', name: 'Rèm cản sáng', icon: '🪟', cat: 'Treo tường', x: 277, y: 166, sc: 0.82, layer: 'wall', price: 340, anim: 'breeze', shape: 'curtain', styles: st(['Be dịu', '#ede0cf', '#a68768'], ['Xám khói', '#d8dbe0', '#8c929c']), desc: 'Rèm dày giúp căn phòng luôn dịu mát.' },
  { id: 'br_mirror', name: 'Gương đứng toàn thân', icon: '🪞', cat: 'Trang trí', x: 208, y: 396, sc: 0.92, layer: 'back', price: 540, shape: 'standing_mirror', styles: st(['Khung gỗ sồi', '#d8b489', '#e5f2f7'], ['Khung đồng', '#d4ae6a', '#e5f2f7']), desc: 'Gương vòm viền gỗ phong cách Hàn Quốc.' },
  { id: 'br_desk', name: 'Bàn học gỗ sồi', icon: '📚', cat: 'Nội thất chính', x: 796, y: 482, sc: 0.96, layer: 'mid', price: 680, shape: 'desk', styles: st(['Gỗ sáng', '#e2c099', '#9c7249'], ['Trắng kem', '#f6efe4', '#b8a086']), desc: 'Góc đọc sách và viết nhật ký yên tĩnh.' },
  { id: 'br_chair', name: 'Ghế xoay êm', icon: '🪑', cat: 'Nội thất chính', x: 786, y: 506, layer: 'front', price: 360, shape: 'chair', styles: st(['Hồng pastel', '#f2ced2', '#8c655c'], ['Xanh xô', '#c7ddd2', '#647d71']), desc: 'Ghế ngồi thoải mái cho bàn học.' },
  { id: 'br_bookshelf', name: 'Giá sách nhỏ', icon: '📖', cat: 'Nội thất chính', x: 936, y: 284, sc: 0.76, layer: 'back', price: 480, shape: 'bookshelf', styles: st(['Gỗ mật', '#d9b38c', '#8a6544'], ['Trắng kem', '#f4ede2', '#b0967b']), desc: 'Giá sách nhỏ xếp truyện và sổ tay.' },
  { id: 'br_teddy', name: 'Gấu bông ôm ngủ', icon: '🧸', cat: 'Trang trí', x: 430, y: 332, sc: 0.68, layer: 'mid', price: 290, shape: 'teddy', styles: st(['Nâu sữa', '#cfa37e', '#7d5638'], ['Trắng kem', '#faf2e6', '#b8967a']), desc: 'Chú gấu bông mềm mại tựa đầu giường.' },
  { id: 'br_diffuser', name: 'Máy khuếch tán tinh dầu', icon: '🫧', cat: 'Ánh sáng', x: 724, y: 308, sc: 0.58, layer: 'mid', price: 380, anim: 'glow', shape: 'candle', styles: st(['Gốm trắng', '#f8f5ef', '#b8d0d6'], ['Gỗ sáng', '#e3c4a2', '#e8d8c0']), desc: 'Phun sương nhẹ mang hương oải hương dễ ngủ.' },
  { id: 'br_wall_art', name: 'Tranh treo đầu giường', icon: '🖼️', cat: 'Treo tường', x: 500, y: 122, layer: 'wall', price: 390, shape: 'art_frame', styles: st(['Trăng sao', '#dce4f0', '#6d7fa3'], ['Cỏ hoa', '#eaf2e6', '#85a67c']), desc: 'Tranh canvas tối giản trên đầu giường.' },
  { id: 'br_nightstand', name: 'Tủ đầu giường', icon: '🗄️', cat: 'Nội thất chính', x: 312, y: 356, sc: 0.84, layer: 'back', price: 310, shape: 'cabinet', styles: st(['Gỗ sồi', '#e0be98', '#9c7249'], ['Trắng sữa', '#f5efe6', '#baa289']), desc: 'Tủ nhỏ đặt đèn ngủ và ly nước.' },
  { id: 'br_bolster', name: 'Gối ôm dài', icon: '🛌', cat: 'Thảm & Đệm', x: 560, y: 326, sc: 0.84, layer: 'mid', price: 180, shape: 'pillow', styles: st(['Kem sữa', '#f8efe2', '#c8a88a'], ['Xanh mây', '#cfe2ed', '#7a9ab0']), desc: 'Gối ôm mềm cho những giấc ngủ ngon.' },
  { id: 'br_blanket', name: 'Chăn len đan tay', icon: '🧶', cat: 'Thảm & Đệm', x: 500, y: 396, layer: 'mid', price: 280, shape: 'blanket', styles: st(['Len kem', '#f4e6d2', '#c8a882'], ['Len đào', '#f6d2cc', '#c98e86']), desc: 'Chăn len dày gấp gọn cuối giường.' },
  { id: 'br_star_lights', name: 'Đèn dây hình sao', icon: '⭐', cat: 'Ánh sáng', x: 500, y: 68, layer: 'wall', price: 360, anim: 'glow', shape: 'fairy_lights', styles: st(['Sao vàng', '#fff2b3', '#e0b35a'], ['Sao tím', '#eadcf7', '#9e80b8']), desc: 'Dây sao sáng dịu như bầu trời đêm.' },
  { id: 'br_window_plant', name: 'Cây nhỏ cạnh cửa sổ', icon: '🪴', cat: 'Cây xanh', x: 152, y: 406, sc: 0.82, layer: 'mid', price: 220, shape: 'snake_plant', styles: st(['Chậu gốm', '#efe2d2', '#7ea479'], ['Chậu hồng', '#f4dce0', '#7ca379']), desc: 'Cây xanh xinh đón nắng sớm.' },
  { id: 'br_laundry', name: 'Giỏ đồ giặt mây', icon: '🧺', cat: 'Trang trí', x: 72, y: 452, sc: 0.9, layer: 'mid', price: 210, shape: 'basket', styles: st(['Mây tự nhiên', '#dbb484', '#a87e4c'], ['Trắng kem', '#f2ece2', '#c2b29e']), desc: 'Giỏ đan mây gọn gàng đựng đồ ngủ.' },
  { id: 'br_candle', name: 'Nến thơm phòng ngủ', icon: '🕯️', cat: 'Ánh sáng', x: 864, y: 317, sc: 0.66, layer: 'mid', price: 170, anim: 'glow', shape: 'candle', styles: st(['Gỗ đàn hương', '#f8ebd4', '#c9975a'], ['Hoa nhài', '#fffaf0', '#d8c3a5']), desc: 'Hương thơm dịu nhẹ giúp thư giãn tinh thần.' },
  { id: 'br_vinyl', name: 'Máy nghe nhạc đĩa than', icon: '💿', cat: 'Trang trí', x: 690, y: 384, sc: 0.78, layer: 'back', lv: 12, price: 890, anim: 'spin', shape: 'vinyl', styles: st(['Gỗ vintage', '#b88358', '#3c3a40'], ['Xanh retro', '#9ab8b5', '#3c3a40']), desc: 'Chiếc đĩa vinyl xoay đều phát nhạc du dương.' },
  { id: 'br_pinboard', name: 'Bảng ghim kỷ niệm', icon: '📌', cat: 'Treo tường', x: 754, y: 158, layer: 'wall', price: 230, shape: 'pinboard', styles: st(['Gỗ bần', '#d4ad7d', '#8c6642'], ['Vải lanh', '#ebe2d4', '#a69682']), desc: 'Ghim ảnh polaroid và ghi chú dễ thương.' },
  { id: 'br_fan', name: 'Quạt đứng pastel', icon: '🌀', cat: 'Trang trí', x: 358, y: 454, layer: 'mid', price: 420, anim: 'spin', shape: 'standing_fan', styles: st(['Xanh mint', '#cfe3dc', '#6b9487'], ['Trắng kem', '#f4efe6', '#baa894']), desc: 'Cánh quạt quay êm ru trong trưa hè.' },
  { id: 'br_ac', name: 'Điều hòa mini', icon: '❄️', cat: 'Treo tường', x: 820, y: 82, layer: 'wall', lv: 12, price: 1350, shape: 'ac_unit', styles: st(['Trắng tinh', '#f8f8f6', '#c5cdd1'], ['Kem ấm', '#f4ede4', '#c5b9a8']), desc: 'Điều hòa tiết kiệm điện giữ phòng luôn mát.' },
  { id: 'br_shoe_shelf', name: 'Kệ giày nhỏ', icon: '👟', cat: 'Nội thất chính', x: 942, y: 446, sc: 0.78, layer: 'mid', price: 280, shape: 'cabinet', styles: st(['Gỗ sáng', '#e0be98', '#9c7249'], ['Nâu gỗ', '#a67b56', '#66452c']), desc: 'Kệ nhỏ để dép bông đi trong phòng.' },
  { id: 'br_jewelry', name: 'Hộp trang sức gỗ', icon: '💍', cat: 'Trang trí', x: 796, y: 317, sc: 0.66, layer: 'mid', price: 320, shape: 'utensil_box', styles: st(['Gỗ hồng', '#e8c4c8', '#b57b82'], ['Gỗ sồi', '#dfc099', '#9c7249']), desc: 'Hộp đựng nhẫn và kẹp tóc nhỏ.' },
  { id: 'br_canopy', name: 'Rèm ngủ màn tuyn', icon: '🛏️', cat: 'Treo tường', x: 500, y: 184, layer: 'wall', price: 560, anim: 'breeze', shape: 'canopy', styles: st(['Trắng mây', '#fffdf9', '#dfd2c0'], ['Hồng sương', '#fbecef', '#d9a7b0']), desc: 'Màn voan buông nhẹ lãng mạn trên đầu giường.' },
  { id: 'br_pet_cushion', name: 'Đệm phụ thú cưng', icon: '🐾', cat: 'Thảm & Đệm', x: 248, y: 504, sc: 0.85, layer: 'floor', price: 260, shape: 'pet_bed', styles: st(['Kem sữa', '#f6eee4', '#b89f82'], ['Xanh xô', '#d2e2d6', '#72917b']), desc: 'Chỗ ngủ ấm ngay cạnh giường chủ nhân.' },
  { id: 'br_star_jar', name: 'Hũ thủy tinh sao', icon: '🌟', cat: 'Ánh sáng', x: 340, y: 308, sc: 0.56, layer: 'mid', price: 240, anim: 'glow', shape: 'star_jar', styles: st(['Vàng sao', '#fff4ba', '#d9b14c'], ['Xanh cực quang', '#d2f0f5', '#68b0bf']), desc: 'Chiếc lọ phát sáng dịu lung linh mỗi đêm.' },
]);

// =====================================================================
// 4. PHÒNG TẮM & SPA THƯ GIÃN (Lv.15) — 30 món
// =====================================================================
const BATHROOM_ITEMS = mapRoom('bathroom', 15, [
  { id: 'ba_tub', name: 'Bồn tắm chân đồng', icon: '🛁', cat: 'Nội thất chính', x: 376, y: 378, layer: 'back', price: 1400, shape: 'bathtub', styles: st(['Trắng sứ', '#fffdf9', '#c9a66b'], ['Hồng pastel', '#f9e3e6', '#b88d68'], ['Xanh ngọc', '#d7ecea', '#6d9994']), desc: 'Bồn tắm sâu ngâm nước ấm thư giãn cuối ngày.' },
  { id: 'ba_shower', name: 'Vòi sen cây inox', icon: '🚿', cat: 'Nội thất chính', x: 232, y: 208, layer: 'wall', price: 620, shape: 'shower', styles: st(['Bạc sáng', '#dce2e6', '#8d9ba3'], ['Vàng đồng', '#e6c88a', '#9c7838']), desc: 'Vòi hoa sen phun mưa êm dịu.' },
  { id: 'ba_sink', name: 'Lavabo gốm kem', icon: '🚰', cat: 'Nội thất chính', x: 742, y: 328, layer: 'back', price: 720, shape: 'sink', styles: st(['Gốm trắng', '#fbfaf7', '#b89f82'], ['Xanh pastel', '#dbeceb', '#7ba3a0']), desc: 'Chậu rửa mặt sạch sẽ kèm tủ gỗ dưới.' },
  { id: 'ba_mirror', name: 'Gương soi viền gỗ', icon: '🪞', cat: 'Treo tường', x: 742, y: 208, sc: 0.66, layer: 'wall', price: 360, shape: 'standing_mirror', styles: st(['Khung sồi', '#d8b489', '#e2f2f7'], ['Trắng kem', '#f4ede2', '#e2f2f7']), desc: 'Gương tròn sáng bóng trên bồn rửa.' },
  { id: 'ba_med_cab', name: 'Tủ thuốc treo tường', icon: '🗄️', cat: 'Treo tường', x: 554, y: 156, sc: 0.74, layer: 'wall', price: 390, shape: 'cabinet', styles: st(['Trắng sữa', '#f7f4ee', '#9eb5b3'], ['Gỗ sáng', '#e0be98', '#9c7249']), desc: 'Tủ nhỏ cất đồ dùng cá nhân ngăn nắp.' },
  { id: 'ba_towel_rack', name: 'Kệ khăn bông', icon: '🧺', cat: 'Trang trí', x: 916, y: 252, layer: 'back', price: 290, shape: 'towel_rack', styles: st(['Khăn trắng', '#fffdf9', '#a6825c'], ['Khăn xanh xô', '#d5e6dc', '#8c6b49']), desc: 'Giá gỗ treo khăn tắm dày mềm.' },
  { id: 'ba_mat', name: 'Thảm chống trượt', icon: '🧶', cat: 'Thảm & Đệm', x: 376, y: 458, layer: 'floor', price: 190, shape: 'rug_long', styles: st(['Kem sữa', '#f5ede2', '#b8a28c'], ['Xanh biển nhạt', '#d2e5eb', '#7c9eab']), desc: 'Thảm thấm nước nhanh trước bồn tắm.' },
  { id: 'ba_washer', name: 'Máy giặt cửa trước', icon: '🧺', cat: 'Thiết bị', x: 92, y: 344, layer: 'back', price: 1180, anim: 'spin', shape: 'washer', styles: st(['Trắng tinh', '#f8f8f6', '#98c4d1'], ['Be ấm', '#f0e7da', '#b0a292']), desc: 'Lồng giặt xoay tròn hoạt hình sinh động.' },
  { id: 'ba_laundry_bin', name: 'Giỏ quần áo bẩn', icon: '🧺', cat: 'Trang trí', x: 184, y: 456, sc: 0.9, layer: 'mid', price: 210, shape: 'basket', styles: st(['Mây sáng', '#dbb484', '#a87e4c'], ['Xám vải', '#c8ccd0', '#7e848c']), desc: 'Giỏ mây có nắp đặt gọn góc phòng.' },
  { id: 'ba_toilet', name: 'Bồn cầu sứ trắng', icon: '🚽', cat: 'Nội thất chính', x: 904, y: 418, layer: 'back', price: 540, shape: 'toilet', styles: st(['Trắng sứ', '#fffdf9', '#d2dce0'], ['Kem sữa', '#f8f2e6', '#c9beae']), desc: 'Thiết kế gọn gàng sạch sẽ.' },
  { id: 'ba_plant', name: 'Cây ưa ẩm xanh mát', icon: '🌿', cat: 'Cây xanh', x: 532, y: 418, sc: 0.86, layer: 'mid', price: 260, shape: 'monstera', styles: st(['Chậu gốm', '#f3e9dc', '#78a37c'], ['Chậu xanh', '#d2e6e2', '#689674']), desc: 'Cây lá xanh thanh lọc hơi ẩm phòng tắm.' },
  { id: 'ba_candle', name: 'Nến thơm spa', icon: '🕯️', cat: 'Ánh sáng', x: 282, y: 346, sc: 0.64, layer: 'mid', price: 180, anim: 'glow', shape: 'candle', styles: st(['Sả chanh', '#f6f0d0', '#b8ad62'], ['Oải hương', '#eadcf2', '#9c7eb0']), desc: 'Ánh nến lung linh cho giờ ngâm bồn thư giãn.' },
  { id: 'ba_oil', name: 'Tinh dầu tắm thảo mộc', icon: '🧴', cat: 'Đồ Spa', x: 438, y: 346, sc: 0.62, layer: 'mid', price: 190, shape: 'bottle', styles: st(['Mật ong', '#f4d98e', '#b88b3a'], ['Bạc hà', '#cbe8df', '#5f9c88']), desc: 'Vài giọt tinh dầu giúp da mịn màng.' },
  { id: 'ba_soap', name: 'Xà phòng bọt hoa', icon: '🫧', cat: 'Đồ Spa', x: 696, y: 272, sc: 0.62, layer: 'mid', price: 140, shape: 'bottle', styles: st(['Hồng hoa', '#f9dde2', '#c78a94'], ['Xanh sữa', '#d8ecf2', '#7ba4b0']), desc: 'Bọt xà phòng thơm tho tạo bọt mịn.' },
  { id: 'ba_brush', name: 'Bàn chải gỗ tre', icon: '🪥', cat: 'Đồ Spa', x: 786, y: 272, sc: 0.6, layer: 'mid', price: 110, shape: 'utensil_box', styles: st(['Tre tự nhiên', '#e2c092', '#8c6a42'], ['Trắng xanh', '#e6f0f0', '#6d9191']), desc: 'Đôi bàn chải tre thân thiện môi trường.' },
  { id: 'ba_cup', name: 'Cốc súc miệng gốm', icon: '🥛', cat: 'Đồ Spa', x: 814, y: 272, sc: 0.62, layer: 'mid', price: 120, shape: 'cup', styles: st(['Sứ kem', '#f8f3eb', '#b8a086'], ['Xanh pastel', '#d5e6e8', '#7d9ca0']), desc: 'Chiếc cốc gốm nhỏ xinh đặt cạnh bồn rửa.' },
  { id: 'ba_heater_lamp', name: 'Đèn sưởi / đèn ấm', icon: '💡', cat: 'Ánh sáng', x: 500, y: 78, layer: 'ceiling', price: 480, anim: 'glow', shape: 'pendant_lamp', styles: st(['Vàng ấm', '#ffe9b3', '#b88a42'], ['Trắng dịu', '#fffaf0', '#c9baa0']), desc: 'Giữ không khí phòng tắm luôn ấm áp.' },
  { id: 'ba_robe_hook', name: 'Móc treo áo choàng', icon: '👘', cat: 'Treo tường', x: 852, y: 158, sc: 0.78, layer: 'wall', price: 210, shape: 'apron', styles: st(['Áo trắng', '#fffcf7', '#b8a28c'], ['Áo hồng', '#f7e0e4', '#c9939b']), desc: 'Áo choàng tắm bông xù treo gọn trên tường.' },
  { id: 'ba_stool', name: 'Ghế gỗ nhỏ spa', icon: '🪑', cat: 'Nội thất chính', x: 652, y: 486, sc: 0.82, layer: 'front', price: 220, shape: 'bar_stool', styles: st(['Gỗ tuyết tùng', '#e2c099', '#9c7249'], ['Nâu ấm', '#a87d5a', '#66452c']), desc: 'Ghế gỗ thấp chuẩn kiểu phòng tắm Nhật.' },
  { id: 'ba_sponge', name: 'Bọt biển tắm tự nhiên', icon: '🧽', cat: 'Đồ Spa', x: 324, y: 346, sc: 0.62, layer: 'mid', price: 110, shape: 'pillow', styles: st(['Vàng bơ', '#f6e1a2', '#c9a854'], ['Hồng sữa', '#f6d5d8', '#c78c92']), desc: 'Bông tắm mềm mại tạo bọt bồng bềnh.' },
  { id: 'ba_shampoo', name: 'Bình dầu gội vòi nhấn', icon: '🧴', cat: 'Đồ Spa', x: 468, y: 346, sc: 0.6, layer: 'mid', price: 150, shape: 'bottle', styles: st(['Nâu hổ phách', '#c99156', '#704920'], ['Trắng sữa', '#f7f4ee', '#9eb5b3']), desc: 'Bộ dầu gội xả hương hoa cúc.' },
  { id: 'ba_curtain', name: 'Rèm tắm chống nước', icon: '🪟', cat: 'Treo tường', x: 404, y: 162, sc: 0.85, layer: 'wall', price: 290, anim: 'breeze', shape: 'curtain', styles: st(['Trắng mờ', '#f6fbfb', '#b8cdd0'], ['Sọc xanh', '#e0f0f2', '#82aeb5']), desc: 'Rèm tắm nhẹ nhàng bay khi mở cửa sổ.' },
  { id: 'ba_sea_art', name: 'Tranh biển cả', icon: '🖼️', cat: 'Treo tường', x: 220, y: 132, sc: 0.78, layer: 'wall', price: 320, shape: 'art_frame', styles: st(['Sóng biển', '#cfe6f0', '#5a8fa6'], ['Vỏ sò', '#f6ece2', '#c99c80']), desc: 'Bức tranh mang hương gió biển mát lành.' },
  { id: 'ba_corner_shelf', name: 'Kệ góc gỗ nhỏ', icon: '📚', cat: 'Trang trí', x: 632, y: 224, sc: 0.72, layer: 'wall', price: 240, shape: 'shelf_small', styles: st(['Gỗ sáng', '#dbb990', '#9c7249'], ['Trắng kem', '#f4ede2', '#b0a292']), desc: 'Kệ nhỏ cất khăn mặt và lọ dưỡng da.' },
  { id: 'ba_scale', name: 'Cân sức khỏe', icon: '⚖️', cat: 'Thiết bị', x: 742, y: 482, sc: 0.78, layer: 'floor', price: 260, shape: 'scale', styles: st(['Trắng kính', '#f8f9fa', '#a8b8c0'], ['Gỗ tre', '#e0c094', '#8c6b42']), desc: 'Chiếc cân điện tử mỏng đẹp cạnh lavabo.' },
  { id: 'ba_hairdryer', name: 'Máy sấy tóc', icon: '💨', cat: 'Thiết bị', x: 666, y: 272, sc: 0.62, layer: 'mid', price: 310, shape: 'cup', styles: st(['Hồng pastel', '#f4ccd2', '#9c6d74'], ['Xám kem', '#d8d8d6', '#7a7a78']), desc: 'Máy sấy ion âm giữ tóc suôn mượt.' },
  { id: 'ba_trash', name: 'Thùng rác mini', icon: '🗑️', cat: 'Trang trí', x: 826, y: 446, sc: 0.68, layer: 'mid', price: 140, shape: 'trash_bin', styles: st(['Trắng kem', '#f4eee4', '#b8a28c'], ['Xanh mint', '#d2e6e2', '#7da39b']), desc: 'Thùng rác nhỏ nắp bật êm.' },
  { id: 'ba_duck', name: 'Vịt cao su tắm', icon: '🦆', cat: 'Đồ Spa', x: 384, y: 336, sc: 0.58, layer: 'mid', price: 130, anim: 'sway', shape: 'duck_toy', styles: st(['Vàng tươi', '#ffe066', '#e08b32'], ['Hồng dễ thương', '#f9c2d0', '#d97a92']), desc: 'Chú vịt cao su bồng bềnh dễ thương trong bồn.' },
  { id: 'ba_foot_basin', name: 'Chậu ngâm chân gỗ', icon: '🪣', cat: 'Đồ Spa', x: 488, y: 492, sc: 0.8, layer: 'front', price: 280, shape: 'basin', styles: st(['Gỗ pơ mu', '#d6aa7c', '#7d5634'], ['Sứ trắng', '#f8f5ef', '#b8c4c9']), desc: 'Chậu gỗ ngâm chân thảo dược ấm áp.' },
  { id: 'ba_vent', name: 'Ô thông gió xoay', icon: '🌀', cat: 'Treo tường', x: 936, y: 94, sc: 0.78, layer: 'wall', price: 320, anim: 'spin', shape: 'vent_fan', styles: st(['Trắng kem', '#f4f2ee', '#b0bab8'], ['Xám sáng', '#dce0e2', '#8a9498']), desc: 'Cánh quạt thông gió quay đều giữ phòng khô ráo.' },
]);

// =====================================================================
// 5. BAN CÔNG / VƯỜN NHỎ (Lv.20) — 30 món
// =====================================================================
const BALCONY_ITEMS = mapRoom('balcony', 20, [
  { id: 'bc_tea_set', name: 'Bộ bàn ghế trà', icon: '☕', cat: 'Bàn ghế', x: 548, y: 456, layer: 'mid', price: 920, shape: 'dining_table', styles: st(['Mây tự nhiên', '#e2c299', '#9c7249'], ['Sắt trắng', '#f6f4ef', '#9ca8a6']), desc: 'Góc uống trà chiều lộng gió trên ban công.' },
  { id: 'bc_swing', name: 'Xích đu mây treo', icon: '🪑', cat: 'Bàn ghế', x: 204, y: 274, layer: 'mid', price: 1450, anim: 'sway', shape: 'swing', styles: st(['Mây kem', '#dfc096', '#f4dde0'], ['Nâu gỗ', '#b88b62', '#e8efe2']), desc: 'Chiếc xích đu mây đung đưa êm ái đón gió.' },
  { id: 'bc_hammock', name: 'Võng nghỉ trưa', icon: '🛌', cat: 'Bàn ghế', x: 760, y: 318, layer: 'back', price: 1120, anim: 'sway', shape: 'hammock', styles: st(['Vải kem', '#f7eee2', '#b8946e'], ['Sọc xanh', '#d6e8eb', '#789fa8']), desc: 'Võng vải bố rộng rãi đung đưa nhẹ nhàng.' },
  { id: 'bc_vine', name: 'Dàn hoa leo', icon: '🌺', cat: 'Cây hoa', x: 500, y: 84, layer: 'wall', price: 540, shape: 'vine_arch', styles: st(['Hoa hồng', '#7fa879', '#f2a4b4'], ['Hoa giấy', '#7fa879', '#ec8fa6']), desc: 'Dàn lá xanh rủ hoa rực rỡ khung trời.' },
  { id: 'bc_rose', name: 'Chậu hoa hồng', icon: '🌹', cat: 'Cây hoa', x: 96, y: 416, layer: 'mid', price: 290, shape: 'flower_pot', styles: st(['Hồng phấn', '#d89b7c', '#f29cad'], ['Vàng kem', '#e5c8a2', '#f7d979']), desc: 'Chậu hồng nở rộ tỏa hương thơm ngát.' },
  { id: 'bc_cactus', name: 'Chậu xương rồng', icon: '🌵', cat: 'Cây hoa', x: 326, y: 412, sc: 0.8, layer: 'mid', price: 180, shape: 'cactus', styles: st(['Chậu đất nung', '#d7997a', '#7da878'], ['Chậu kem', '#f2e8dc', '#6c9967']), desc: 'Xương rồng nhỏ xinh ưa nắng ban mai.' },
  { id: 'bc_succulent', name: 'Chậu sen đá', icon: '🪴', cat: 'Cây hoa', x: 548, y: 414, sc: 0.64, layer: 'front', price: 170, shape: 'herb_pot', styles: st(['Xanh ngọc', '#efe2d2', '#82b3a1'], ['Tím nhạt', '#f2e8e0', '#a999b8']), desc: 'Sen đá tròn đầy tượng trưng cho may mắn.' },
  { id: 'bc_wind_chime', name: 'Chuông gió thủy tinh', icon: '🎐', cat: 'Treo tường', x: 356, y: 128, layer: 'ceiling', price: 260, anim: 'sway', shape: 'wind_chime', styles: st(['Xanh biển', '#bfe6f2', '#e07d78'], ['Hồng đào', '#f9d8de', '#e0b35a']), desc: 'Chuông gió Furin ngân vang khẽ trong gió.' },
  { id: 'bc_lanterns', name: 'Đèn lồng dây ấm', icon: '🏮', cat: 'Ánh sáng', x: 500, y: 74, layer: 'ceiling', price: 420, anim: 'glow', shape: 'fairy_lights', styles: st(['Vàng nắng', '#fff2b3', '#e0a642'], ['Cam ấm', '#ffd7b3', '#d97e42']), desc: 'Chuỗi đèn tròn ấm áp thắp sáng trời đêm.' },
  { id: 'bc_solar_lamp', name: 'Đèn năng lượng mặt trời', icon: '💡', cat: 'Ánh sáng', x: 924, y: 368, layer: 'mid', price: 360, anim: 'glow', shape: 'floor_lamp', styles: st(['Đồng ấm', '#fff2c2', '#9c7842'], ['Đen nhỏ', '#fff2c2', '#4c4e52']), desc: 'Tự sáng lên lung linh khi hoàng hôn buông.' },
  { id: 'bc_grass_rug', name: 'Thảm cỏ nhân tạo', icon: '🟩', cat: 'Thảm & Sàn', x: 500, y: 472, layer: 'floor', price: 380, shape: 'rug', styles: st(['Cỏ xanh non', '#96c982', '#6ea35b'], ['Cỏ mùa thu', '#c8c47a', '#9c9652']), desc: 'Thảm cỏ êm xanh tạo cảm giác như công viên.' },
  { id: 'bc_plant_shelf', name: 'Kệ cây gỗ bậc thang', icon: '🪴', cat: 'Cây hoa', x: 874, y: 294, layer: 'back', price: 520, shape: 'bookshelf', styles: st(['Gỗ sồi', '#d9b38c', '#8a6544'], ['Trắng kem', '#f4ede2', '#b0967b']), desc: 'Kệ bậc thang bày được nhiều chậu cây nhỏ.' },
  { id: 'bc_watering_can', name: 'Bình tưới nước vintage', icon: '🚿', cat: 'Trang trí', x: 422, y: 478, sc: 0.72, layer: 'front', price: 180, shape: 'teapot', styles: st(['Xanh cổ điển', '#98bab6', '#5e7e7a'], ['Vàng đồng', '#dfc07c', '#9c7d3c']), desc: 'Bình tưới vòi dài xinh xắn chăm hoa.' },
  { id: 'bc_outdoor_bag', name: 'Ghế lười ngoài trời', icon: '🛋️', cat: 'Bàn ghế', x: 326, y: 468, layer: 'mid', price: 480, shape: 'beanbag', styles: st(['Xanh dương', '#b8d4e3', '#6e94a8'], ['Be cát', '#e8d8c4', '#a89278']), desc: 'Ghế lười vải chống thấm ngồi ngắm mây.' },
  { id: 'bc_umbrella', name: 'Dù che nắng pastel', icon: '☂️', cat: 'Trang trí', x: 644, y: 204, layer: 'back', price: 780, shape: 'umbrella', styles: st(['Kem sọc', '#fff7e8', '#d99e7c'], ['Xanh xô', '#d8eae2', '#7da393']), desc: 'Chiếc dù lớn che nắng dịu trưa hè.' },
  { id: 'bc_birdcage', name: 'Lồng chim trang trí', icon: '🕊️', cat: 'Trang trí', x: 822, y: 164, layer: 'ceiling', price: 340, anim: 'sway', shape: 'wind_chime', styles: st(['Trắng vintage', '#f8f5ef', '#b8a898'], ['Đồng cổ', '#d6b67c', '#8c6e3c']), desc: 'Lồng chim cổ điển kết hợp hoa giả tinh tế.' },
  { id: 'bc_bonsai', name: 'Chậu bonsai nghệ thuật', icon: '🌳', cat: 'Cây hoa', x: 706, y: 422, sc: 0.9, layer: 'mid', lv: 22, price: 960, shape: 'monstera', styles: st(['Chậu men xanh', '#b8d0d6', '#5e8c5a'], ['Chậu đất nung', '#d49a7c', '#6a965f']), desc: 'Cây bonsai uốn dáng thanh tịnh.' },
  { id: 'bc_bbq', name: 'Bếp nướng BBQ mini', icon: '🍖', cat: 'Trang trí', x: 938, y: 454, layer: 'mid', lv: 22, price: 890, anim: 'glow', shape: 'bbq', styles: st(['Đen retro', '#4c4c52', '#e87d42'], ['Đỏ gạch', '#c96256', '#f2a154']), desc: 'Tổ chức tiệc nướng nhỏ vui vẻ cuối tuần.' },
  { id: 'bc_pillow', name: 'Gối ngoài trời', icon: '🛋️', cat: 'Bàn ghế', x: 204, y: 312, sc: 0.65, layer: 'mid', price: 150, shape: 'pillow', styles: st(['Cam mơ', '#f7ceb8', '#c98866'], ['Xanh biển', '#c4dfe8', '#6e99a8']), desc: 'Gối tựa êm đặt trên xích đu mây.' },
  { id: 'bc_picnic', name: 'Thảm dã ngoại caro', icon: '🧺', cat: 'Thảm & Sàn', x: 690, y: 472, layer: 'floor', price: 290, shape: 'rug_long', styles: st(['Caro hồng', '#f8dce0', '#d18e98'], ['Caro vàng', '#f8ebc2', '#c9a652']), desc: 'Thảm picnic nhỏ cho buổi đọc sách ngoài trời.' },
  { id: 'bc_telescope', name: 'Kính thiên văn mini', icon: '🔭', cat: 'Trang trí', x: 114, y: 482, layer: 'mid', lv: 23, price: 1180, shape: 'telescope', styles: st(['Trắng đồng', '#f6f4ef', '#b89452'], ['Xanh đêm', '#5e708a', '#d8b46e']), desc: 'Ngắm trăng và các vì sao mỗi tối.' },
  { id: 'bc_fence', name: 'Hàng rào gỗ trắng', icon: '🪵', cat: 'Treo tường', x: 500, y: 318, layer: 'wall', price: 320, shape: 'white_fence', styles: st(['Trắng kem', '#fffaf2', '#c9b8a2'], ['Gỗ sáng', '#e3c4a0', '#9c7249']), desc: 'Lan can gỗ xinh xắn quanh ban công.' },
  { id: 'bc_clock', name: 'Đồng hồ ngoài trời', icon: '🕰️', cat: 'Treo tường', x: 690, y: 136, sc: 0.82, layer: 'wall', price: 350, anim: 'clock', shape: 'wall_clock', styles: st(['Gỗ cổ', '#f6ead2', '#8c5e3a'], ['Sắt đen', '#f6f4ef', '#4c4e52']), desc: 'Đồng hồ chống ẩm kiểu ga tàu châu Âu.' },
  { id: 'bc_book_rack', name: 'Kệ sách chống nước', icon: '📚', cat: 'Trang trí', x: 64, y: 312, sc: 0.72, layer: 'back', price: 420, shape: 'cabinet', styles: st(['Gỗ tếch', '#c9986a', '#825b37'], ['Xanh xô', '#c8ddd2', '#648573']), desc: 'Kệ nhỏ cất tạp chí & sổ tay ngoài trời.' },
  { id: 'bc_lavender', name: 'Chậu hoa oải hương', icon: '🪻', cat: 'Cây hoa', x: 444, y: 408, sc: 0.82, layer: 'mid', price: 240, shape: 'flower_pot', styles: st(['Tím mộng mơ', '#efe2d2', '#a88ec9'], ['Hồng tím', '#f2e4e8', '#c48db8']), desc: 'Mùi hương oải hương nhẹ bay theo gió.' },
  { id: 'bc_jar_water', name: 'Chum nước nhỏ', icon: '🏺', cat: 'Trang trí', x: 838, y: 454, sc: 0.82, layer: 'mid', price: 360, shape: 'basin', styles: st(['Gốm nâu', '#b8835c', '#98ced9'], ['Men xanh', '#a6cac8', '#c8eef2']), desc: 'Chum gốm thả cánh hoa xinh xắn.' },
  { id: 'bc_wood_step', name: 'Bậc gỗ trang trí', icon: '🪵', cat: 'Thảm & Sàn', x: 162, y: 492, layer: 'floor', price: 210, shape: 'rug_long', styles: st(['Gỗ sồi', '#d8b489', '#8c6642'], ['Gỗ óc chó', '#a67b56', '#5e422b']), desc: 'Tấm lót bậc gỗ đặt cạnh xích đu.' },
  { id: 'bc_ceramic_cat', name: 'Mèo gốm trang trí', icon: '🐈', cat: 'Trang trí', x: 612, y: 488, sc: 0.74, layer: 'front', price: 280, shape: 'lucky_cat', styles: st(['Trắng sữa', '#fffaf3', '#e09a86'], ['Xám tro', '#c8ccd0', '#7e848c']), desc: 'Chú mèo gốm bé xinh tắm nắng.' },
  { id: 'bc_hand_fan', name: 'Quạt cầm tay trang trí', icon: '🪭', cat: 'Treo tường', x: 118, y: 170, sc: 0.82, layer: 'wall', price: 160, shape: 'hand_fan', styles: st(['Hoa đào', '#fae3e6', '#c78a94'], ['Xanh tre', '#e2f0e6', '#6b9478']), desc: 'Chiếc quạt giấy Nhật Bản xinh xắn.' },
  { id: 'bc_birdhouse', name: 'Chuồng chim nhỏ', icon: '🏠', cat: 'Trang trí', x: 924, y: 204, layer: 'back', price: 340, shape: 'pet_house', styles: st(['Gỗ mái xanh', '#e6c59c', '#7da393'], ['Gỗ mái đỏ', '#e6c59c', '#cf7468']), desc: 'Ngôi nhà nhỏ đón chim sẻ ghé thăm.' },
]);

export const HOUSE_FURNITURE_CONFIG: HouseFurnitureConfig[] = [
  ...LIVING_ITEMS,
  ...KITCHEN_ITEMS,
  ...BEDROOM_ITEMS,
  ...BATHROOM_ITEMS,
  ...BALCONY_ITEMS,
];

export function getRoomFurniture(roomId: HouseFurnitureConfig['roomId']): HouseFurnitureConfig[] {
  return HOUSE_FURNITURE_CONFIG.filter(item => item.roomId === roomId);
}

export function createDefaultHouseDecorState(): HouseDecorState {
  return {
    ownedItems: {
      lv_sofa: ['s1'],
      lv_pet_bed: ['s1'],
      lv_curtain: ['s1'],
      lv_rug: ['s1'],
    },
    rooms: {
      living: {
        wallColor: '#fbf3e7',
        wallPattern: 'stripes',
        floorId: 'light_oak',
        placedItems: {
          lv_sofa: 's1',
          lv_pet_bed: 's1',
          lv_curtain: 's1',
          lv_rug: 's1',
        },
      },
      kitchen: {
        wallColor: '#f8f2e4',
        wallPattern: 'brick',
        floorId: 'vintage_tile',
        placedItems: {},
      },
      bedroom: {
        wallColor: '#f4edf2',
        wallPattern: 'floral',
        floorId: 'walnut',
        placedItems: {},
      },
      bathroom: {
        wallColor: '#eaf4f5',
        wallPattern: 'brick',
        floorId: 'vintage_tile',
        placedItems: {},
      },
      balcony: {
        wallColor: '#dff0f6',
        wallPattern: 'solid',
        floorId: 'deck_wood',
        placedItems: {},
      },
    },
  };
}
