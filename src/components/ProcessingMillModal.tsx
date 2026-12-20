import React, { useEffect, useState } from 'react';
import { ActiveProcessingJob, InventoryItem, ProcessingMachineCategory } from '../types/game';
import { PROCESSING_MACHINES_CONFIG, PROCESSING_RECIPES, groupItemsByTier } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { ProgressionFilterBar, TierSectionHeader, UnlockFilterMode } from './ProgressionFilterBar';
import { Factory, Clock, Coins, Package, Sparkles, ArrowRight } from 'lucide-react';

interface ProcessingMillModalProps {
  job: ActiveProcessingJob | null;
  inventory: InventoryItem[];
  playerLevel: number;
  getIngredientCount: (itemType: 'crop' | 'product', itemId: string, name: string) => number;
  onStartProcessing: (recipeId: string) => boolean;
  onCollectJob: (sellImmediately: boolean) => { name: string; icon: string; xp: number; coins: number; sold: boolean } | null;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const ProcessingMillModal: React.FC<ProcessingMillModalProps> = ({
  job,
  inventory: _inventory,
  playerLevel,
  getIngredientCount,
  onStartProcessing,
  onCollectJob,
  onShowToast,
  onClose,
}) => {
  const [, setTick] = useState(0);
  const [selectedMachine, setSelectedMachine] = useState<ProcessingMachineCategory>('bakery');
  const [unlockMode, setUnlockMode] = useState<UnlockFilterMode>('unlocked');

  useEffect(() => {
    const id = window.setInterval(() => setTick(t => t + 1), 500);
    return () => window.clearInterval(id);
  }, []);

  const now = Date.now();
  const activeRecipe = job ? PROCESSING_RECIPES.find(r => r.id === job.recipeId) : null;
  const remainSec = job ? Math.max(0, Math.ceil((job.readyAt - now) / 1000)) : 0;
  const isReady = Boolean(job && (job.readyToCollect || remainSec === 0));
  const progressPct =
    job && activeRecipe
      ? Math.min(100, Math.max(0, ((now - job.startedAt) / (activeRecipe.processTime * 1000)) * 100))
      : 0;

  const currentMachine =
    PROCESSING_MACHINES_CONFIG.find(m => m.id === selectedMachine) ?? PROCESSING_MACHINES_CONFIG[0];

  const machineRecipes = PROCESSING_RECIPES.filter(r => (r.machine ?? 'bakery') === selectedMachine);
  const unlockedMachineRecipes = machineRecipes.filter(r => playerLevel >= r.requiredLevel);
  const visibleRecipes = unlockMode === 'unlocked' ? unlockedMachineRecipes : machineRecipes;
  const tierGroups = groupItemsByTier(visibleRecipes, r => r.requiredLevel);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4">
      <div className="bg-orange-50 rounded-3xl max-w-2xl w-full shadow-2xl border-4 border-orange-800 animate-fade-in flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b-2 border-orange-200 bg-gradient-to-b from-amber-100 to-orange-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-orange-600 border-2 border-orange-950 rounded-2xl flex items-center justify-center shadow-[0_3px_0_#431407]">
              <Factory className="text-white" size={22} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-orange-950 leading-tight truncate">
                Nhà Máy Chế Biến (4 Dây Chuyền)
              </h2>
              <p className="text-[11px] font-bold text-orange-800 truncate">
                Giá bán cao hơn nguyên liệu gốc ~35% · Mở dần theo Level
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 text-orange-900 hover:bg-orange-200 font-black text-base bg-white w-9 h-9 rounded-full flex items-center justify-center border-2 border-orange-800 transition"
          >
            ✕
          </button>
        </div>

        {/* 4 Dedicated Machine Tabs */}
        <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-3.5 py-2.5 bg-orange-100/90 border-b border-orange-200">
          {PROCESSING_MACHINES_CONFIG.map(machine => {
            const active = selectedMachine === machine.id;
            const total = PROCESSING_RECIPES.filter(r => (r.machine ?? 'bakery') === machine.id).length;
            const unlocked = PROCESSING_RECIPES.filter(
              r => (r.machine ?? 'bakery') === machine.id && playerLevel >= r.requiredLevel
            ).length;
            return (
              <button
                key={machine.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSelectedMachine(machine.id);
                }}
                className={`px-2.5 py-2 rounded-2xl text-[11px] font-black border-2 transition flex flex-col items-center gap-0.5 leading-tight ${
                  active
                    ? 'bg-orange-500 text-white border-orange-900 shadow-[0_3px_0_#7c2d12]'
                    : 'bg-white text-orange-950 border-orange-300 hover:bg-orange-50'
                }`}
              >
                <span className="text-lg leading-none">{machine.icon}</span>
                <span className="truncate max-w-full">{machine.shortName}</span>
                <span
                  className={`text-[9.5px] px-1.5 rounded-full tabular-nums ${
                    active ? 'bg-white/25 text-white' : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  {unlocked}/{total} mở
                </span>
              </button>
            );
          })}
        </div>

        {/* Machine description + Progressive Unlock Toggle */}
        <div className="shrink-0 px-4 pt-2.5 pb-2 space-y-2 bg-orange-50/90 border-b border-orange-200/80">
          <div className="flex items-center gap-2 text-xs font-bold text-orange-900">
            <span className="text-base">{currentMachine.icon}</span>
            <span className="font-black">{currentMachine.name}:</span>
            <span className="text-orange-800/85 truncate">{currentMachine.description}</span>
          </div>
          <ProgressionFilterBar
            mode={unlockMode}
            onModeChange={setUnlockMode}
            playerLevel={playerLevel}
            unlockedCount={unlockedMachineRecipes.length}
            totalCount={machineRecipes.length}
            compact
            tone="mill"
          />
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5 space-y-4">
          {/* Active Machine Status */}
          {job && activeRecipe && (
            <div className="bg-white border-3 border-orange-400 rounded-2xl p-3.5 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 bg-orange-100 border-2 border-orange-300 rounded-2xl flex items-center justify-center text-4xl shrink-0">
                  {activeRecipe.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-base font-black text-orange-950">{activeRecipe.name}</h3>
                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded-full ${
                        isReady ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isReady ? '✨ Đã xong!' : `⏳ Còn ${remainSec}s`}
                    </span>
                  </div>
                  <div className="mt-2 h-3 bg-orange-100 rounded-full overflow-hidden border border-orange-300">
                    <div
                      className={`h-full transition-all duration-300 ${isReady ? 'bg-emerald-500' : 'bg-orange-500'}`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {isReady && (
                <div className="mt-3.5 flex gap-2.5">
                  <button
                    onClick={() => {
                      const res = onCollectJob(false);
                      if (res) {
                        soundService.playHarvest();
                        onShowToast(`Đã cất x1 ${res.name} vào Túi đồ (+${res.xp} XP)!`, 'success');
                      }
                    }}
                    className="flex-1 bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-black py-2.5 rounded-2xl border-2 border-sky-900 shadow-[0_3px_0_#0c4a6e] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition"
                  >
                    <Package size={16} /> Cất vào Túi đồ
                  </button>
                  <button
                    onClick={() => {
                      const res = onCollectJob(true);
                      if (res) {
                        soundService.playCoin();
                        soundService.playHarvest();
                        onShowToast(
                          `Đã bán ${res.name}: +${res.coins.toLocaleString()} 🪙 (+${res.xp} XP)!`,
                          'success'
                        );
                      }
                    }}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-black py-2.5 rounded-2xl border-2 border-emerald-900 shadow-[0_3px_0_#065f46] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition"
                  >
                    <Coins size={16} /> Bán luôn ({activeRecipe.sellPrice.toLocaleString()} 🪙)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tier-grouped Recipes */}
          {tierGroups.length === 0 ? (
            <div className="text-center py-10 px-4 bg-white rounded-2xl border-2 border-dashed border-orange-300 space-y-2">
              <div className="text-3xl">{currentMachine.icon}</div>
              <p className="text-sm font-black text-orange-950">
                Chưa có công thức nào mở khóa trong {currentMachine.shortName} ở Lv.{playerLevel}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setUnlockMode('all');
                }}
                className="px-4 py-1.5 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-900 border border-orange-400 text-xs font-black"
              >
                Xem tất cả công thức
              </button>
            </div>
          ) : (
            tierGroups.map(({ tier, items }) => (
              <section key={tier.id} className="space-y-2.5">
                <TierSectionHeader tier={tier} playerLevel={playerLevel} count={items.length} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map(recipe => {
                    const meetsLevel = playerLevel >= recipe.requiredLevel;
                    const hasAll = recipe.ingredients.every(
                      ing => getIngredientCount(ing.itemType, ing.itemId, ing.name) >= ing.quantity
                    );
                    const canCraft = !job && meetsLevel && hasAll;

                    return (
                      <div
                        key={recipe.id}
                        className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between shadow-sm transition ${
                          meetsLevel
                            ? 'bg-white border-orange-200 hover:border-orange-400'
                            : 'bg-slate-100 border-slate-300 opacity-65'
                        }`}
                      >
                        <div>
                          {/* Visual Flow: Ingredients -> Product */}
                          <div className="flex items-center justify-between gap-2 bg-orange-50/75 border border-orange-200/80 rounded-xl px-2.5 py-2 mb-2.5">
                            <div className="flex flex-wrap gap-1 min-w-0">
                              {recipe.ingredients.map((ing, idx) => {
                                const owned = getIngredientCount(ing.itemType, ing.itemId, ing.name);
                                const enough = owned >= ing.quantity;
                                return (
                                  <span
                                    key={idx}
                                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-md border whitespace-nowrap tabular-nums ${
                                      enough
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                        : 'bg-rose-50 text-rose-700 border-rose-200'
                                    }`}
                                    title={`${ing.name}: ${owned}/${ing.quantity}`}
                                  >
                                    {ing.icon} {owned}/{ing.quantity}
                                  </span>
                                );
                              })}
                            </div>
                            <ArrowRight size={14} className="text-orange-600 shrink-0" />
                            <div className="shrink-0 w-10 h-10 bg-white border-2 border-orange-300 rounded-xl flex items-center justify-center text-2xl shadow-sm">
                              {recipe.icon}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="font-black text-orange-950 text-sm">{recipe.name}</h4>
                            <span
                              className={`text-[10px] font-black px-1.5 py-0.5 rounded-md border ${
                                meetsLevel
                                  ? 'bg-orange-100 text-orange-800 border-orange-200'
                                  : 'bg-rose-100 text-rose-700 border-rose-200'
                              }`}
                            >
                              {meetsLevel ? `Lv.${recipe.requiredLevel}` : `🔒 Mở ở Lv.${recipe.requiredLevel}`}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 font-medium leading-snug mt-0.5">
                            {recipe.ingredients.map(i => `${i.name} x${i.quantity}`).join(' + ')}
                          </p>

                          <div className="flex items-center gap-2.5 mt-2 text-[11px] font-extrabold text-orange-900 flex-wrap">
                            <span className="flex items-center gap-0.5">
                              <Clock size={11} /> {recipe.processTime}s
                            </span>
                            <span className="text-emerald-700 flex items-center gap-0.5">
                              <Sparkles size={11} /> {recipe.sellPrice.toLocaleString()} 🪙
                            </span>
                            <span className="text-amber-700">+{recipe.xpReward} XP</span>
                          </div>
                        </div>

                        <button
                          disabled={!canCraft}
                          onClick={() => {
                            const ok = onStartProcessing(recipe.id);
                            if (ok) {
                              soundService.playPlant();
                              onShowToast(`Bắt đầu chế biến ${recipe.name}!`, 'success');
                            } else if (job) {
                              onShowToast('Máy đang bận chế biến món khác!', 'info');
                            } else if (!meetsLevel) {
                              onShowToast(`Cần đạt Cấp ${recipe.requiredLevel}!`, 'error');
                            } else {
                              onShowToast('Chưa đủ nguyên liệu trong Túi đồ!', 'error');
                            }
                          }}
                          className={`mt-3 w-full py-2 rounded-xl text-xs font-black border-2 transition active:translate-y-0.5 ${
                            canCraft
                              ? 'bg-orange-500 hover:bg-orange-600 text-white border-orange-900 shadow-[0_3px_0_#7c2d12]'
                              : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {job
                            ? 'Máy đang chạy...'
                            : !meetsLevel
                            ? `🔒 Mở ở Lv.${recipe.requiredLevel}`
                            : !hasAll
                            ? 'Thiếu nguyên liệu'
                            : 'Chế biến ngay'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
