import React, { useState, useMemo } from 'react';
import { BarnZoneId, FarmAnimal, FriendFarmSnapshot } from '../types/game';
import {
  ANIMALS_CONFIG,
  BARN_BREED_CONFIG,
  BARN_ZONES_CONFIG,
  FEEDS_CONFIG,
  getAnimalAdultFeedsRequired,
  getAnimalVariant,
  getAnimalVariantRarityMeta,
  getBarnZoneForAnimal,
} from '../data/gameConfig';
import { soundService } from '../services/sound';

interface FriendBarnModalProps {
  friend: FriendFarmSnapshot;
  myAnimals: FarmAnimal[];
  feedInventory: Record<string, number>;
  playerCoins: number;
  helpRemainingToday: number;
  getRemainingBreeds: (zoneId: BarnZoneId) => number;
  onHelpFriendBarn: (
    friendUid: string,
    kind: 'clean' | 'bug'
  ) => { ok: boolean; coins: number; xp: number; remainingToday: number; reason?: string };
  onCoBreed: (params: {
    zoneId: BarnZoneId;
    parentAId: string;
    friendUid: string;
    friendName: string;
    friendParentId: string;
    friendParentName: string;
    friendParentAnimalId: string;
    friendParentVariantId?: string;
  }) => { ok: boolean; remainingToday?: number; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

function isAnimalAdult(a: FarmAnimal): boolean {
  const req = getAnimalAdultFeedsRequired(a.animalId);
  const gf = Math.max(a.harvestCount ?? 0, a.growthFeedCount ?? (a.growthStage === 'adult' ? req : 0));
  return a.growthStage === 'adult' || gf >= req;
}

export const FriendBarnModal: React.FC<FriendBarnModalProps> = ({
  friend,
  myAnimals,
  feedInventory,
  playerCoins,
  helpRemainingToday,
  getRemainingBreeds,
  onHelpFriendBarn,
  onCoBreed,
  onShowToast,
  onClose,
}) => {
  const [activeZone, setActiveZone] = useState<BarnZoneId>('poultry');
  const [selectedFriendAnimal, setSelectedFriendAnimal] = useState<FarmAnimal | null>(null);
  const [selectedMyParentId, setSelectedMyParentId] = useState<string>('');

  const zoneCfg = BARN_ZONES_CONFIG.find(z => z.id === activeZone) ?? BARN_ZONES_CONFIG[0];
  const breedCfg = BARN_BREED_CONFIG[activeZone];
  const feedCfg = FEEDS_CONFIG.find(f => f.id === breedCfg.feedId);
  const feedStock = feedInventory[breedCfg.feedId] ?? 0;
  const breedsLeft = getRemainingBreeds(activeZone);

  const friendZoneAnimals = useMemo(
    () => (friend.animals ?? []).filter(a => getBarnZoneForAnimal(a.animalId) === activeZone),
    [friend.animals, activeZone]
  );

  const myAdultOptions = useMemo(
    () =>
      myAnimals.filter(
        a => getBarnZoneForAnimal(a.animalId) === activeZone && isAnimalAdult(a)
      ),
    [myAnimals, activeZone]
  );

  const handleHelp = (kind: 'clean' | 'bug') => {
    const res = onHelpFriendBarn(friend.uid, kind);
    if (res.ok) {
      soundService.playCoin();
      onShowToast(
        kind === 'clean'
          ? `Đã dọn chuồng hộ ${friend.name}! +${res.coins} 🪙, +${res.xp} XP & gửi quà 20 🪙!`
          : `Đã bắt bọ giúp chuồng ${friend.name}! +${res.coins} 🪙, +${res.xp} XP & gửi quà 20 🪙!`,
        'success'
      );
    } else {
      onShowToast(res.reason ?? 'Không thể giúp lúc này.', 'info');
    }
  };

  const handleConfirmCoBreed = () => {
    if (!selectedFriendAnimal || !selectedMyParentId) return;
    const res = onCoBreed({
      zoneId: activeZone,
      parentAId: selectedMyParentId,
      friendUid: friend.uid,
      friendName: friend.name,
      friendParentId: selectedFriendAnimal.id,
      friendParentName: selectedFriendAnimal.variantName || selectedFriendAnimal.name,
      friendParentAnimalId: selectedFriendAnimal.animalId,
      friendParentVariantId: selectedFriendAnimal.variantId,
    });
    if (res.ok) {
      soundService.playLevelUp();
      onShowToast(
        `Đã bắt đầu ấp giống lai cùng chuồng ${friend.name} (${breedCfg.durationMinutes} phút)! Bạn ấy nhận +50 🪙 cảm ơn.`,
        'success'
      );
      setSelectedFriendAnimal(null);
      setSelectedMyParentId('');
    } else {
      onShowToast(res.reason ?? 'Không thể ghép ké lúc này.', 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[86vh] bg-[#fffaf0] border-4 border-[#9a6b39] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-b from-[#e4a644] to-[#be7e22] px-4 py-3 border-b-2 border-[#8c5a18] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-black text-white text-sm sm:text-base truncate">
              🐄 Chuồng thú của {friend.name}
            </h3>
            <p className="text-[11px] font-bold text-amber-100">
              Dọn/Bắt bọ giúp còn: {helpRemainingToday}/3 lượt · Lai {zoneCfg.shortLabel}: {breedsLeft}/2 lượt
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-black text-sm border border-rose-800/50 shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Help Action Bar */}
        <div className="shrink-0 px-3.5 pt-3 pb-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={helpRemainingToday <= 0}
            onClick={() => handleHelp('clean')}
            className={`py-2 px-3 rounded-2xl text-xs font-black border-2 transition ${
              helpRemainingToday > 0
                ? 'bg-gradient-to-b from-sky-400 to-sky-500 text-white border-sky-800 shadow-[0_2px_0_#075985] active:translate-y-0.5 cursor-pointer'
                : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
            }`}
          >
            🧹 Dọn chuồng hộ
          </button>
          <button
            type="button"
            disabled={helpRemainingToday <= 0}
            onClick={() => handleHelp('bug')}
            className={`py-2 px-3 rounded-2xl text-xs font-black border-2 transition ${
              helpRemainingToday > 0
                ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-emerald-800 shadow-[0_2px_0_#065f46] active:translate-y-0.5 cursor-pointer'
                : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
            }`}
          >
            🐞 Bắt bọ giúp
          </button>
        </div>

        {/* Zone Switcher */}
        <div className="shrink-0 px-3.5 pb-2 flex items-center gap-1.5 overflow-x-auto">
          {BARN_ZONES_CONFIG.map(z => {
            const cnt = (friend.animals ?? []).filter(a => getBarnZoneForAnimal(a.animalId) === z.id).length;
            const active = z.id === activeZone;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setActiveZone(z.id);
                  setSelectedFriendAnimal(null);
                }}
                className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-black border transition ${
                  active
                    ? 'bg-amber-400 text-amber-950 border-amber-700'
                    : 'bg-white text-[#6e4624] border-[#d8b891]'
                }`}
              >
                {z.icon} {z.shortLabel} ({cnt})
              </button>
            );
          })}
        </div>

        {/* Animal List for Co-Breeding */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 pb-3.5 space-y-2">
          {!selectedFriendAnimal ? (
            friendZoneAnimals.length === 0 ? (
              <div className="bg-[#f8eed8] border border-[#dfc195] rounded-2xl p-4 text-center text-xs font-bold text-[#7c5633]">
                {friend.name} chưa nuôi bé nào trong {zoneCfg.label}.
              </div>
            ) : (
              friendZoneAnimals.map(a => {
                const cfg = ANIMALS_CONFIG.find(c => c.id === a.animalId);
                const variant = getAnimalVariant(a.variantId);
                const rarityMeta = getAnimalVariantRarityMeta(
                  a.variantRarity ?? variant?.rarity ?? 'common'
                );
                const adult = isAnimalAdult(a);
                return (
                  <div
                    key={a.id}
                    className={`rounded-2xl border-2 p-2.5 flex items-center justify-between gap-2 ${rarityMeta.borderClass}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="relative w-11 h-11 rounded-xl bg-white/90 border border-[#e3cba5] flex items-center justify-center text-2xl shrink-0"
                        style={{ filter: variant?.cssFilter && variant.cssFilter !== 'none' ? variant.cssFilter : undefined }}
                      >
                        {cfg?.icon ?? '🐾'}
                        {rarityMeta.showCrown && (
                          <span className="absolute -top-1.5 -right-1 text-[11px]">👑</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="font-black text-xs text-[#5b3416] truncate">
                            {a.variantName || a.name}
                          </span>
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${rarityMeta.badgeClass}`}>
                            {rarityMeta.label}
                          </span>
                        </div>
                        <p className="text-[10.5px] font-bold text-[#7a5a3a]">
                          {adult ? '✨ Trưởng thành 100%' : '🐣 Con non (chưa ghép được)'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!adult || breedsLeft <= 0}
                      onClick={() => {
                        soundService.playClick();
                        setSelectedFriendAnimal(a);
                        setSelectedMyParentId(myAdultOptions[0]?.id ?? '');
                      }}
                      className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border transition ${
                        adult && breedsLeft > 0
                          ? 'bg-gradient-to-b from-pink-400 to-rose-500 text-white border-rose-800 shadow-[0_2px_0_#9f1239] active:translate-y-0.5 cursor-pointer'
                          : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
                      }`}
                    >
                      💕 Ghép ké
                    </button>
                  </div>
                );
              })
            )
          ) : (
            <div className="bg-white border-2 border-pink-300 rounded-2xl p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-rose-800">
                  Ghép ké với {selectedFriendAnimal.variantName || selectedFriendAnimal.name}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFriendAnimal(null)}
                  className="text-[11px] font-bold text-[#7a5a3a] underline"
                >
                  Đổi bé khác
                </button>
              </div>

              <div className="text-[11px] font-bold text-[#6b4423] bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-2">
                Phí: <strong>{breedCfg.feeCoins} 🪙</strong> + <strong>1 {feedCfg?.icon} {feedCfg?.shortName}</strong> (còn {feedStock}) · Đợi nở: <strong>{breedCfg.durationMinutes} phút</strong> · {friend.name} nhận <strong>+50 🪙</strong> (không mất thú!).
              </div>

              <div>
                <p className="text-[11px] font-black text-[#5c3618] mb-1">
                  Chọn 1 bé trưởng thành trong chuồng bạn:
                </p>
                {myAdultOptions.length === 0 ? (
                  <p className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-2">
                    Bạn chưa có con vật trưởng thành 100% nào trong {zoneCfg.label}.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto">
                    {myAdultOptions.map(mine => {
                      const active = selectedMyParentId === mine.id;
                      const mVar = getAnimalVariant(mine.variantId);
                      return (
                        <button
                          key={mine.id}
                          type="button"
                          onClick={() => setSelectedMyParentId(mine.id)}
                          className={`text-left px-2.5 py-2 rounded-xl border-2 text-xs font-black transition flex items-center justify-between ${
                            active
                              ? 'bg-pink-100 border-pink-500 text-rose-900'
                              : 'bg-[#fffaf0] border-[#e3cba5] text-[#5b3416]'
                          }`}
                        >
                          <span className="truncate">{mine.variantName || mine.name}</span>
                          {mVar && mVar.rarity !== 'common' && (
                            <span className="text-[10px] text-amber-700 shrink-0">👑 {mVar.rarity === 'mythic' ? 'Thần Thoại' : mVar.rarity === 'rare' ? 'Hiếm' : 'Khá'}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={!selectedMyParentId || playerCoins < breedCfg.feeCoins || feedStock < 1 || breedsLeft <= 0}
                onClick={handleConfirmCoBreed}
                className={`w-full py-2.5 rounded-2xl text-xs font-black border-2 transition ${
                  selectedMyParentId && playerCoins >= breedCfg.feeCoins && feedStock >= 1 && breedsLeft > 0
                    ? 'bg-gradient-to-b from-pink-400 to-rose-500 text-white border-rose-800 shadow-[0_3px_0_#9f1239] active:translate-y-0.5 cursor-pointer'
                    : 'bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed'
                }`}
              >
                💕 Xác nhận ghép ké ({breedCfg.feeCoins} 🪙 + 1 cám)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
