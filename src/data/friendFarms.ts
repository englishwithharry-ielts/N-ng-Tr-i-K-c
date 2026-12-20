import { FriendFarmSnapshot, SoilPlot, CareEventType } from '../types/game';
import { TOTAL_PLOTS } from './gameConfig';

function makeFriendPlots(
  unlockedCount: number,
  crops: Array<{ id: number; cropId: string; stage: number; careEvent?: CareEventType | null }>
): SoilPlot[] {
  const byId = new Map(crops.map(c => [c.id, c]));
  return Array.from({ length: TOTAL_PLOTS }, (_, i) => {
    const id = i + 1;
    const isUnlocked = id <= unlockedCount;
    const info = byId.get(id);
    const careEvent = info?.careEvent ?? null;
    return {
      id,
      isUnlocked,
      unlockCost: id * 500,
      requiredLevel: id <= 12 ? 1 : id <= 16 ? 3 : 5,
      cropId: isUnlocked && info ? info.cropId : null,
      plantedAt: isUnlocked && info ? Date.now() - 60000 : null,
      watered: careEvent !== 'dry',
      growthStage: isUnlocked && info ? info.stage : 0,
      careEvent: info && info.stage < 3 ? careEvent : null,
      growthElapsed: info ? (info.stage === 3 ? 999 : 15) : 0,
      stolenByMe: false,
    };
  });
}

export function createInitialFriendFarms(): Record<string, FriendFarmSnapshot> {
  const now = Date.now();
  return {
    f_1: {
      uid: 'f_1',
      name: 'Bà Xã Nông Trại',
      level: 12,
      avatar: '👩‍🌾',
      plots: makeFriendPlots(14, [
        { id: 1, cropId: 'strawberry', stage: 3 },
        { id: 2, cropId: 'watermelon', stage: 3 },
        { id: 3, cropId: 'sunflower', stage: 3 },
        { id: 4, cropId: 'carrot', stage: 2, careEvent: 'dry' },
        { id: 5, cropId: 'tomato', stage: 2, careEvent: 'weeds' },
        { id: 6, cropId: 'pumpkin', stage: 3 },
        { id: 7, cropId: 'corn', stage: 2, careEvent: 'pests' },
        { id: 8, cropId: 'cabbage', stage: 3 },
        { id: 9, cropId: 'rice', stage: 2, careEvent: 'dry' },
        { id: 10, cropId: 'strawberry', stage: 2 },
        { id: 11, cropId: 'potato', stage: 3 },
        { id: 12, cropId: 'sunflower', stage: 2, careEvent: 'weeds' },
      ]),
      animals: [
        { id: 'f1_a1', animalId: 'cow', name: 'Bò Sữa Bông', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
        { id: 'f1_a2', animalId: 'sheep', name: 'Cừu Mây', fed: true, fedAt: now - 60000, readyToCollect: false, readyAt: now + 90000 },
        { id: 'f1_a3', animalId: 'chicken', name: 'Gà Ta', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
        { id: 'f1_a4', animalId: 'rabbit', name: 'Thỏ Trắng', fed: true, fedAt: now - 60000, readyToCollect: false, readyAt: now + 60000 },
      ],
      fish: [
        { id: 'f1_fish1', fishId: 'koi', name: 'Cá Koi #1', releasedAt: now - 120000, readyAt: now, readyToCollect: true },
        { id: 'f1_fish2', fishId: 'carp', name: 'Cá chép vàng #2', releasedAt: now - 60000, readyAt: now + 60000, readyToCollect: false },
        { id: 'f1_fish3', fishId: 'dragon_carp', name: 'Cá chép rồng #3', releasedAt: now - 30000, readyAt: now + 120000, readyToCollect: false },
      ],
      guardDog: { breedId: 'corgi', name: 'Corgi Miu', foodLevel: 90, isGuarding: true, lastFedAt: now - 10000 },
      guardDogChance: 0.35,
    },
    f_2: {
      uid: 'f_2',
      name: 'Út Miền Tây',
      level: 8,
      avatar: '👧',
      plots: makeFriendPlots(12, [
        { id: 1, cropId: 'watermelon', stage: 3 },
        { id: 2, cropId: 'rice', stage: 3 },
        { id: 3, cropId: 'corn', stage: 2, careEvent: 'pests' },
        { id: 4, cropId: 'tomato', stage: 3 },
        { id: 5, cropId: 'carrot', stage: 2, careEvent: 'dry' },
        { id: 6, cropId: 'strawberry', stage: 3 },
        { id: 7, cropId: 'cabbage', stage: 2, careEvent: 'weeds' },
        { id: 8, cropId: 'potato', stage: 2 },
        { id: 9, cropId: 'sunflower', stage: 3 },
      ]),
      animals: [
        { id: 'f2_a1', animalId: 'duck', name: 'Vịt Cỏ', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
        { id: 'f2_a2', animalId: 'duck', name: 'Vịt Bầu', fed: true, fedAt: now - 60000, readyToCollect: false, readyAt: now + 60000 },
        { id: 'f2_a3', animalId: 'pig', name: 'Heo Con', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
      ],
      fish: [
        { id: 'f2_fish1', fishId: 'snakehead', name: 'Cá lóc đồng #1', releasedAt: now - 60000, readyAt: now, readyToCollect: true },
        { id: 'f2_fish2', fishId: 'tilapia', name: 'Cá rô phi #2', releasedAt: now - 30000, readyAt: now + 60000, readyToCollect: false },
      ],
      guardDog: { breedId: 'yellow_dog', name: 'Cún Vàng Út', foodLevel: 85, isGuarding: true, lastFedAt: now - 20000 },
      guardDogChance: 0.3,
    },
    f_3: {
      uid: 'f_3',
      name: 'Lão Nông Tri Điền',
      level: 15,
      avatar: '👨‍🌾',
      plots: makeFriendPlots(18, [
        { id: 1, cropId: 'rice', stage: 3 },
        { id: 2, cropId: 'rice', stage: 3 },
        { id: 3, cropId: 'pumpkin', stage: 3 },
        { id: 4, cropId: 'pumpkin', stage: 2, careEvent: 'weeds' },
        { id: 5, cropId: 'sunflower', stage: 3 },
        { id: 6, cropId: 'watermelon', stage: 3 },
        { id: 7, cropId: 'cabbage', stage: 2, careEvent: 'pests' },
        { id: 8, cropId: 'strawberry', stage: 3 },
        { id: 9, cropId: 'corn', stage: 2, careEvent: 'dry' },
        { id: 10, cropId: 'tomato', stage: 3 },
        { id: 11, cropId: 'carrot', stage: 2, careEvent: 'pests' },
        { id: 12, cropId: 'potato', stage: 3 },
        { id: 13, cropId: 'rice', stage: 2, careEvent: 'dry' },
        { id: 14, cropId: 'sunflower', stage: 3 },
      ]),
      animals: [
        { id: 'f3_a1', animalId: 'cow', name: 'Bò Đốm', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
        { id: 'f3_a2', animalId: 'cow', name: 'Bò Nâu', fed: true, fedAt: now - 60000, readyToCollect: false, readyAt: now + 120000 },
        { id: 'f3_a3', animalId: 'sheep', name: 'Cừu Bông', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
        { id: 'f3_a4', animalId: 'pig', name: 'Heo Sữa', fed: true, fedAt: now - 60000, readyToCollect: false, readyAt: now + 80000 },
        { id: 'f3_a5', animalId: 'chicken', name: 'Gà Trống', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
      ],
      fish: [
        { id: 'f3_fish1', fishId: 'dragon_carp', name: 'Cá chép rồng #1', releasedAt: now - 120000, readyAt: now, readyToCollect: true },
        { id: 'f3_fish2', fishId: 'koi', name: 'Cá Koi #2', releasedAt: now - 60000, readyAt: now, readyToCollect: true },
        { id: 'f3_fish3', fishId: 'carp', name: 'Cá chép vàng #3', releasedAt: now - 30000, readyAt: now + 60000, readyToCollect: false },
      ],
      guardDog: { breedId: 'husky', name: 'Husky Sói', foodLevel: 95, isGuarding: true, lastFedAt: now - 5000 },
      guardDogChance: 0.4,
    },
    f_4: {
      uid: 'f_4',
      name: 'Cô Ba Sài Gòn',
      level: 5,
      avatar: '👩‍🦰',
      plots: makeFriendPlots(8, [
        { id: 1, cropId: 'carrot', stage: 3 },
        { id: 2, cropId: 'tomato', stage: 3 },
        { id: 3, cropId: 'strawberry', stage: 2, careEvent: 'dry' },
        { id: 4, cropId: 'corn', stage: 2, careEvent: 'weeds' },
        { id: 5, cropId: 'potato', stage: 3 },
        { id: 6, cropId: 'carrot', stage: 2, careEvent: 'pests' },
      ]),
      animals: [
        { id: 'f4_a1', animalId: 'rabbit', name: 'Thỏ Ngọc', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
        { id: 'f4_a2', animalId: 'chicken', name: 'Gà Bông', fed: true, fedAt: now - 60000, readyToCollect: false, readyAt: now + 50000 },
      ],
      fish: [
        { id: 'f4_fish1', fishId: 'carp', name: 'Cá chép vàng #1', releasedAt: now - 30000, readyAt: now + 30000, readyToCollect: false },
      ],
      guardDog: { breedId: 'corgi', name: 'Bánh Quy', foodLevel: 80, isGuarding: true, lastFedAt: now - 30000 },
      guardDogChance: 0.32,
    },
  };
}

/**
 * Generates a playable fallback FriendFarmSnapshot for any accepted student friend
 * so "Ghé thăm" always works even if the friend's cloud farm hasn't been loaded yet.
 */
export function createFallbackFriendFarmSnapshot(friend: {
  uid: string;
  name: string;
  level: number;
  avatar?: string;
}): FriendFarmSnapshot {
  const now = Date.now();
  const lv = Math.max(1, Number(friend.level) || 1);
  const unlocked = Math.min(20, Math.max(6, 5 + Math.floor(lv / 2)));
  let hash = 0;
  for (let i = 0; i < friend.uid.length; i++) {
    hash = (hash * 31 + friend.uid.charCodeAt(i)) | 0;
  }
  const cropPool = ['carrot', 'tomato', 'corn', 'strawberry', 'sunflower', 'potato', 'cabbage'];
  const carePool: Array<CareEventType | null> = ['dry', 'weeds', 'pests', null];
  const crops: Array<{ id: number; cropId: string; stage: number; careEvent?: CareEventType | null }> = [];
  for (let id = 1; id <= unlocked; id++) {
    const pick = Math.abs(hash + id * 7) % cropPool.length;
    const isMature = (Math.abs(hash + id * 3) % 3) === 0;
    const care = isMature ? null : carePool[Math.abs(hash + id * 5) % carePool.length];
    crops.push({
      id,
      cropId: cropPool[pick],
      stage: isMature ? 3 : 2,
      careEvent: care,
    });
  }

  return {
    uid: friend.uid,
    name: friend.name || friend.uid,
    level: lv,
    avatar: friend.avatar || '🧑‍🌾',
    plots: makeFriendPlots(unlocked, crops),
    animals: [
      { id: `${friend.uid}_a1`, animalId: 'chicken', name: 'Gà Mái Mơ', fed: true, fedAt: now - 60000, readyToCollect: true, readyAt: now },
      { id: `${friend.uid}_a2`, animalId: 'cow', name: 'Bò Sữa Nhỏ', fed: true, fedAt: now - 60000, readyToCollect: false, readyAt: now + 60000 },
    ],
    fish: [
      { id: `${friend.uid}_fish1`, fishId: 'carp', name: 'Cá chép vàng #1', releasedAt: now - 60000, readyAt: now, readyToCollect: true },
    ],
    guardDog: { breedId: 'corgi', name: 'Cún Giữ Vườn', foodLevel: 85, isGuarding: true, lastFedAt: now - 30000 },
    guardDogChance: 0.3,
  };
}

/**
 * Converts a friend's real Google Sheets gameState into a clean visitable FriendFarmSnapshot.
 */
export function buildFriendFarmSnapshotFromCloud(
  friendUid: string,
  cloud: {
    name?: string;
    level?: number;
    gameState?: Partial<{
      profile: { name?: string; level?: number; avatar?: string };
      plots: SoilPlot[];
      animals: FriendFarmSnapshot['animals'];
      fishPond: FriendFarmSnapshot['fish'];
      guardDog: FriendFarmSnapshot['guardDog'];
    }> | null;
  },
  fallback: { name: string; level: number; avatar?: string }
): FriendFarmSnapshot {
  const gs = cloud.gameState;
  if (!gs || !Array.isArray(gs.plots) || gs.plots.length === 0) {
    return createFallbackFriendFarmSnapshot({
      uid: friendUid,
      name: cloud.name || fallback.name,
      level: cloud.level ?? fallback.level,
      avatar: fallback.avatar,
    });
  }
  const now = Date.now();
  return {
    uid: friendUid,
    name: gs.profile?.name || cloud.name || fallback.name,
    level: Number(gs.profile?.level ?? cloud.level ?? fallback.level) || 1,
    avatar: gs.profile?.avatar || fallback.avatar || '🧑‍🌾',
    plots: gs.plots.map(p => ({
      ...p,
      stolenByMe: false,
    })),
    animals: Array.isArray(gs.animals) ? gs.animals : [],
    fish: Array.isArray(gs.fishPond) ? gs.fishPond : [],
    guardDog: gs.guardDog ?? {
      breedId: 'corgi',
      name: 'Cún Giữ Vườn',
      foodLevel: 80,
      isGuarding: false,
      lastFedAt: now,
    },
    guardDogChance: gs.guardDog?.isGuarding ? 0.35 : 0,
  };
}
