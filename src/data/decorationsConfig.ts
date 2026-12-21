import {
  FarmDecorationsState,
  FenceStyle,
  HouseRoofStyle,
  PetRugStyle,
} from '../types/game';

export const DEFAULT_FARM_DECORATIONS: FarmDecorationsState = {
  roofStyle: 'classic_red',
  fenceStyle: 'rustic_wood',
  petRugStyle: 'plain_cream',
};

export interface RoofPaletteOption {
  id: HouseRoofStyle;
  name: string;
  swatch: string;
  top: string;
  shadow: string;
  highlight: string;
  stroke: string;
}

export const HOUSE_ROOF_OPTIONS: RoofPaletteOption[] = [
  {
    id: 'classic_red',
    name: 'Đỏ ngói',
    swatch: '#f04438',
    top: '#f04438',
    shadow: '#9e1b14',
    highlight: '#fda29b',
    stroke: '#4d120c',
  },
  {
    id: 'mint_green',
    name: 'Xanh mint',
    swatch: '#4db6ac',
    top: '#52c4b8',
    shadow: '#2b7a73',
    highlight: '#b2ebe4',
    stroke: '#1e4d48',
  },
  {
    id: 'cream_gold',
    name: 'Vàng kem',
    swatch: '#f4c55b',
    top: '#f5cc6c',
    shadow: '#b78328',
    highlight: '#fff0c2',
    stroke: '#6c4912',
  },
  {
    id: 'pastel_pink',
    name: 'Hồng pastel',
    swatch: '#f497b6',
    top: '#f5a3be',
    shadow: '#b55679',
    highlight: '#ffd6e5',
    stroke: '#6d2f47',
  },
];

export interface FencePaletteOption {
  id: FenceStyle;
  name: string;
  swatch: string;
  railTop: string;
  railBot: string;
  post: string;
  postHi: string;
  cap: string;
  stroke: string;
}

export const FENCE_STYLE_OPTIONS: FencePaletteOption[] = [
  {
    id: 'rustic_wood',
    name: 'Gỗ mộc',
    swatch: '#b9783e',
    railTop: '#b9783e',
    railBot: '#a66732',
    post: '#9c602e',
    postHi: '#c98b51',
    cap: '#d19358',
    stroke: '#4a2810',
  },
  {
    id: 'classic_white',
    name: 'Trắng cổ điển',
    swatch: '#f5f0e6',
    railTop: '#f8f5ef',
    railBot: '#e8e2d5',
    post: '#f3eee4',
    postHi: '#ffffff',
    cap: '#fffdf9',
    stroke: '#7c7365',
  },
  {
    id: 'green_bamboo',
    name: 'Tre xanh',
    swatch: '#65a34e',
    railTop: '#7cb356',
    railBot: '#61933f',
    post: '#5c8c3d',
    postHi: '#95c96e',
    cap: '#a8d67e',
    stroke: '#2e4d1c',
  },
];

export interface PetRugOption {
  id: PetRugStyle;
  name: string;
  swatch: string;
  outerFill: string;
  outerStroke: string;
  innerFill: string;
  innerStroke: string;
  pattern: 'plain' | 'check' | 'grass';
}

export const PET_RUG_OPTIONS: PetRugOption[] = [
  {
    id: 'plain_cream',
    name: 'Kem trơn',
    swatch: '#f7ebd4',
    outerFill: '#edd8b6',
    outerStroke: '#c9a678',
    innerFill: '#fbf3e4',
    innerStroke: '#dfbe92',
    pattern: 'plain',
  },
  {
    id: 'pastel_check',
    name: 'Caro pastel',
    swatch: '#f6d5d9',
    outerFill: '#f6d5d9',
    outerStroke: '#d8a2a8',
    innerFill: '#fbe7ea',
    innerStroke: '#e8bfc4',
    pattern: 'check',
  },
  {
    id: 'green_grass',
    name: 'Cỏ xanh',
    swatch: '#a7d7a9',
    outerFill: '#8ac28e',
    outerStroke: '#578a5b',
    innerFill: '#bce3bd',
    innerStroke: '#7eb681',
    pattern: 'grass',
  },
];

export function getRoofPalette(style?: HouseRoofStyle): RoofPaletteOption {
  return HOUSE_ROOF_OPTIONS.find(o => o.id === style) ?? HOUSE_ROOF_OPTIONS[0];
}

export function getFencePalette(style?: FenceStyle): FencePaletteOption {
  return FENCE_STYLE_OPTIONS.find(o => o.id === style) ?? FENCE_STYLE_OPTIONS[0];
}

export function getPetRugPalette(style?: PetRugStyle): PetRugOption {
  return PET_RUG_OPTIONS.find(o => o.id === style) ?? PET_RUG_OPTIONS[0];
}
