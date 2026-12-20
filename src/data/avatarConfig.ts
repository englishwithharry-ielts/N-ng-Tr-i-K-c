import {
  AvatarBagId,
  AvatarConfig,
  AvatarEyeColorId,
  AvatarEyeId,
  AvatarHairColorId,
  AvatarHairStyleId,
  AvatarHatId,
  AvatarMouthId,
  AvatarNoseId,
  AvatarOutfitId,
  AvatarScarfId,
  AvatarSkinId,
} from '../types/game';

export interface AvatarSkinOption {
  id: AvatarSkinId;
  label: string;
  base: string;
  shade: string;
  blush: string;
}

export interface AvatarColorOption<T extends string = string> {
  id: T;
  label: string;
  base: string;
  shade: string;
  highlight: string;
}

export interface AvatarSimpleOption<T extends string = string> {
  id: T;
  label: string;
  hint?: string;
}

// 6 Natural Skin Tones
export const AVATAR_SKINS: AvatarSkinOption[] = [
  { id: 'fair', label: 'Trắng sứ', base: '#ffede0', shade: '#f3cfba', blush: '#f9a8b8' },
  { id: 'ivory', label: 'Trắng kem', base: '#fde2cc', shade: '#e9bea0', blush: '#f6a2b2' },
  { id: 'peach', label: 'Hồng hào', base: '#ffd4b5', shade: '#e7ab88', blush: '#f394a6' },
  { id: 'warm', label: 'Vàng ấm', base: '#f0be92', shade: '#d49566', blush: '#e68884' },
  { id: 'tan', label: 'Nắng mật', base: '#d9a172', shade: '#b7794a', blush: '#d47468' },
  { id: 'bronze', label: 'Nâu khỏe', base: '#b0744b', shade: '#87502e', blush: '#bc6052' },
];

// 8 Eye Styles
export const AVATAR_EYES: AvatarSimpleOption<AvatarEyeId>[] = [
  { id: 'sparkle', label: 'Tròn lấp lánh' },
  { id: 'happy', label: 'Mắt cười' },
  { id: 'monolid', label: 'Mí lót dịu' },
  { id: 'cool', label: 'Lạnh lùng' },
  { id: 'gentle', label: 'Hiền hòa' },
  { id: 'wink', label: 'Nháy mắt' },
  { id: 'star', label: 'Mắt sao' },
  { id: 'sleepy', label: 'Mơ màng' },
];

// 8 Eye Colors
export const AVATAR_EYE_COLORS: AvatarColorOption<AvatarEyeColorId>[] = [
  { id: 'dark_brown', label: 'Nâu trầm', base: '#4a3123', shade: '#2a1a12', highlight: '#7a523c' },
  { id: 'black', label: 'Đen láy', base: '#25262e', shade: '#101116', highlight: '#4b4e5e' },
  { id: 'amber', label: 'Hổ phách', base: '#c47b27', shade: '#7c4810', highlight: '#f2b85e' },
  { id: 'hazel', label: 'Nâu rêu', base: '#7d6b38', shade: '#4c3f1d', highlight: '#b09b5c' },
  { id: 'ocean', label: 'Xanh biển', base: '#2b6cb0', shade: '#193d6b', highlight: '#63b3ed' },
  { id: 'emerald', label: 'Lục bảo', base: '#2f855a', shade: '#1a4f35', highlight: '#68d391' },
  { id: 'violet', label: 'Tím ngọc', base: '#6b46c1', shade: '#3c2473', highlight: '#b794f4' },
  { id: 'rose', label: 'Hồng ngọc', base: '#b83260', shade: '#701836', highlight: '#f687b3' },
];

// 6 Small Nose Styles
export const AVATAR_NOSES: AvatarSimpleOption<AvatarNoseId>[] = [
  { id: 'dot', label: 'Chấm nhỏ' },
  { id: 'soft', label: 'Uốn mềm' },
  { id: 'button', label: 'Cúc tròn' },
  { id: 'line', label: 'Nét thẳng' },
  { id: 'tiny_v', label: 'Chữ V nhẹ' },
  { id: 'round', label: 'Hồng phớt' },
];

// 8 Mouth Styles
export const AVATAR_MOUTHS: AvatarSimpleOption<AvatarMouthId>[] = [
  { id: 'smile', label: 'Cười tươi' },
  { id: 'soft_smile', label: 'Cười mỉm' },
  { id: 'grin', label: 'Cười hở răng' },
  { id: 'pout', label: 'Chu môi' },
  { id: 'cat', label: 'Miệng mèo' },
  { id: 'calm', label: 'Dịu dàng' },
  { id: 'oh', label: 'Ngạc nhiên' },
  { id: 'smirk', label: 'Cười tinh nghịch' },
];

// 10 Diverse Hair Styles
export const AVATAR_HAIR_STYLES: AvatarSimpleOption<AvatarHairStyleId>[] = [
  { id: 'short', label: 'Tóc ngắn' },
  { id: 'side_bangs', label: 'Mái xéo' },
  { id: 'curly', label: 'Xoăn bồng' },
  { id: 'layered', label: 'Layered' },
  { id: 'long', label: 'Tóc dài' },
  { id: 'ponytail', label: 'Buộc cao' },
  { id: 'bun', label: 'Búi củ tỏi' },
  { id: 'spiky', label: 'Cá tính' },
  { id: 'bob', label: 'Tóc bob' },
  { id: 'twintails', label: 'Hai chùm' },
];

// 12 Hair Colors
export const AVATAR_HAIR_COLORS: AvatarColorOption<AvatarHairColorId>[] = [
  { id: 'black', label: 'Đen tuyền', base: '#2c303a', shade: '#171a21', highlight: '#52596b' },
  { id: 'blue_black', label: 'Xanh đen', base: '#1e2c44', shade: '#101829', highlight: '#45608a' },
  { id: 'espresso', label: 'Nâu đậm', base: '#4a2f22', shade: '#2b1911', highlight: '#734d39' },
  { id: 'chestnut', label: 'Nâu hạt dẻ', base: '#7c4a2d', shade: '#4e2c19', highlight: '#a96b45' },
  { id: 'auburn', label: 'Đỏ đồng', base: '#a8422d', shade: '#732617', highlight: '#d46b4e' },
  { id: 'honey', label: 'Vàng mật ong', base: '#d99a38', shade: '#a66b18', highlight: '#f3cb74' },
  { id: 'caramel', label: 'Nâu caramel', base: '#b87a44', shade: '#855024', highlight: '#dfa670' },
  { id: 'ash_grey', label: 'Xám khói', base: '#808794', shade: '#525863', highlight: '#b8bec9' },
  { id: 'sakura', label: 'Hồng pastel', base: '#e895b0', shade: '#bd5f80', highlight: '#f9cad9' },
  { id: 'lavender', label: 'Tím oải hương', base: '#967ec7', shade: '#614a8f', highlight: '#c4b0ea' },
  { id: 'sky', label: 'Xanh trời', base: '#5596d1', shade: '#2e6499', highlight: '#93c8f5' },
  { id: 'mint', label: 'Xanh bạc hà', base: '#57a99a', shade: '#317368', highlight: '#92d4c8' },
];

export const AVATAR_OUTFITS: AvatarSimpleOption<AvatarOutfitId>[] = [
  { id: 'tee_overalls', label: 'Yếm denim' },
  { id: 'striped_tee', label: 'Áo sọc & yếm' },
  { id: 'plaid_shirt', label: 'Sơ mi caro' },
  { id: 'hoodie_farm', label: 'Áo hoodie' },
  { id: 'dress_apron', label: 'Váy tạp dề' },
];

export const AVATAR_SHIRT_COLORS: Array<{ id: string; label: string; color: string }> = [
  { id: '#ffffff', label: 'Trắng trơn', color: '#ffffff' },
  { id: '#ef5350', label: 'Đỏ dâu', color: '#ef5350' },
  { id: '#3b82f6', label: 'Xanh biển', color: '#3b82f6' },
  { id: '#22c55e', label: 'Xanh lá', color: '#22c55e' },
  { id: '#f59e0b', label: 'Vàng nắng', color: '#f59e0b' },
  { id: '#ec4899', label: 'Hồng phấn', color: '#ec4899' },
  { id: '#8b5cf6', label: 'Tím nhạt', color: '#8b5cf6' },
  { id: '#14b8a6', label: 'Xanh ngọc', color: '#14b8a6' },
];

export const AVATAR_HATS: AvatarSimpleOption<AvatarHatId>[] = [
  { id: 'none', label: 'Không đội' },
  { id: 'straw', label: 'Nón rơm' },
  { id: 'cap', label: 'Mũ lưỡi trai' },
  { id: 'sunhat', label: 'Mũ hoa nhỏ' },
];

export const AVATAR_SCARVES: AvatarSimpleOption<AvatarScarfId>[] = [
  { id: 'none', label: 'Không quàng' },
  { id: 'red', label: 'Khăn đỏ' },
  { id: 'gold', label: 'Khăn vàng' },
  { id: 'mint', label: 'Khăn bạc hà' },
];

export const AVATAR_BAGS: AvatarSimpleOption<AvatarBagId>[] = [
  { id: 'none', label: 'Không đeo' },
  { id: 'satchel', label: 'Túi đeo chéo' },
  { id: 'basket', label: 'Túi vải hoa' },
];

// Starter default farmer appearance: plain white tee, brown pants, worn shoes, zero premium accessories
export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  skin: 'peach',
  eyes: 'sparkle',
  eyeColor: 'dark_brown',
  nose: 'soft',
  mouth: 'smile',
  blush: true,
  freckles: false,
  hairStyle: 'side_bangs',
  hairColor: 'chestnut',
  outfit: 'tee_overalls',
  shirtColor: '#ffffff',
  hat: 'none',
  scarf: 'none',
  bag: 'none',
};

export function normalizeAvatarConfig(input?: Partial<AvatarConfig> | null): AvatarConfig {
  if (!input || typeof input !== 'object') return { ...DEFAULT_AVATAR_CONFIG };
  const validSkin = AVATAR_SKINS.some(s => s.id === input.skin) ? input.skin! : DEFAULT_AVATAR_CONFIG.skin;
  const validEyes = AVATAR_EYES.some(e => e.id === input.eyes) ? input.eyes! : DEFAULT_AVATAR_CONFIG.eyes;
  const validEyeColor = AVATAR_EYE_COLORS.some(c => c.id === input.eyeColor)
    ? input.eyeColor!
    : DEFAULT_AVATAR_CONFIG.eyeColor!;
  const validNose = AVATAR_NOSES.some(n => n.id === input.nose) ? input.nose! : DEFAULT_AVATAR_CONFIG.nose!;
  const validMouth = AVATAR_MOUTHS.some(m => m.id === input.mouth) ? input.mouth! : DEFAULT_AVATAR_CONFIG.mouth;
  const validHairStyle = AVATAR_HAIR_STYLES.some(h => h.id === input.hairStyle)
    ? input.hairStyle!
    : DEFAULT_AVATAR_CONFIG.hairStyle;
  const validHairColor = AVATAR_HAIR_COLORS.some(h => h.id === input.hairColor)
    ? input.hairColor!
    : DEFAULT_AVATAR_CONFIG.hairColor;
  const validOutfit = AVATAR_OUTFITS.some(o => o.id === input.outfit) ? input.outfit! : DEFAULT_AVATAR_CONFIG.outfit;
  const validHat = AVATAR_HATS.some(h => h.id === input.hat) ? input.hat! : DEFAULT_AVATAR_CONFIG.hat;
  const validScarf = AVATAR_SCARVES.some(s => s.id === input.scarf) ? input.scarf! : DEFAULT_AVATAR_CONFIG.scarf;
  const validBag = AVATAR_BAGS.some(b => b.id === input.bag) ? input.bag! : DEFAULT_AVATAR_CONFIG.bag;
  const shirtColor =
    typeof input.shirtColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(input.shirtColor)
      ? input.shirtColor
      : DEFAULT_AVATAR_CONFIG.shirtColor;

  return {
    skin: validSkin,
    eyes: validEyes,
    eyeColor: validEyeColor,
    nose: validNose,
    mouth: validMouth,
    blush: typeof input.blush === 'boolean' ? input.blush : true,
    freckles: typeof input.freckles === 'boolean' ? input.freckles : false,
    hairStyle: validHairStyle,
    hairColor: validHairColor,
    outfit: validOutfit,
    shirtColor,
    hat: validHat,
    scarf: validScarf,
    bag: validBag,
  };
}

// Randomizes face/hair only while keeping locked starter clothing
export function randomAvatarFaceConfig(keep?: Partial<AvatarConfig>): AvatarConfig {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  return {
    skin: pick(AVATAR_SKINS).id,
    eyes: pick(AVATAR_EYES).id,
    eyeColor: pick(AVATAR_EYE_COLORS).id,
    nose: pick(AVATAR_NOSES).id,
    mouth: pick(AVATAR_MOUTHS).id,
    blush: Math.random() > 0.25,
    freckles: Math.random() > 0.65,
    hairStyle: pick(AVATAR_HAIR_STYLES).id,
    hairColor: pick(AVATAR_HAIR_COLORS).id,
    outfit: keep?.outfit ?? 'tee_overalls',
    shirtColor: keep?.shirtColor ?? '#ffffff',
    hat: 'none',
    scarf: 'none',
    bag: 'none',
  };
}

export function getSkinOption(id: AvatarSkinId): AvatarSkinOption {
  return AVATAR_SKINS.find(s => s.id === id) ?? AVATAR_SKINS[2];
}

export function getHairColorOption(id: AvatarHairColorId): AvatarColorOption<AvatarHairColorId> {
  return AVATAR_HAIR_COLORS.find(c => c.id === id) ?? AVATAR_HAIR_COLORS[3];
}

export function getEyeColorOption(id?: AvatarEyeColorId): AvatarColorOption<AvatarEyeColorId> {
  return AVATAR_EYE_COLORS.find(c => c.id === id) ?? AVATAR_EYE_COLORS[0];
}
