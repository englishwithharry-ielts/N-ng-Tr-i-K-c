import { FriendFarmSnapshot, SoilPlot, CareEventType, FarmDecorationsState } from '../types/game';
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
  return {};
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
    pondAlgae: 45,
    pondTheme: 'classic',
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
      pondAlgae: number;
      pondTheme: FriendFarmSnapshot['pondTheme'];
      guardDog: FriendFarmSnapshot['guardDog'];
      decorations: FarmDecorationsState;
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
    pondAlgae: typeof gs.pondAlgae === 'number' && Number.isFinite(gs.pondAlgae)
      ? Math.min(100, Math.max(0, gs.pondAlgae))
      : 20,
    pondTheme: gs.pondTheme ?? 'classic',
    guardDog: gs.guardDog ?? {
      breedId: 'corgi',
      name: 'Cún Giữ Vườn',
      foodLevel: 80,
      isGuarding: false,
      lastFedAt: now,
    },
    guardDogChance: gs.guardDog?.isGuarding ? 0.35 : 0,
    decorations: gs.decorations,
  };
}
