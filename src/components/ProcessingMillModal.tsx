import React, { useEffect, useState } from 'react';
import {
  ActiveProcessingJob,
  InventoryItem,
  ProcessingMachineCategory,
  ProcessingRecipe,
  RecipeStepConfig,
  StepStarRating,
} from '../types/game';
import {
  FACTORY_LEVELS_CONFIG,
  PROCESSING_MACHINES_CONFIG,
  PROCESSING_RECIPES,
  getFactoryLevelConfig,
  getRecipeSteps,
  groupItemsByTier,
} from '../data/gameConfig';
import { soundService } from '../services/sound';
import { ProgressionFilterBar, TierSectionHeader, UnlockFilterMode } from './ProgressionFilterBar';
import { FactoryMiniGame } from './ProcessingMiniGames';
import {
  Factory,
  Clock,
  Coins,
  Gem,
  Package,
  Sparkles,
  ArrowRight,
  ArrowUpCircle,
  CheckCircle2,
  X,
} from 'lucide-react';

interface ProcessingMillModalProps {
  factoryLevel: number;
  factoryQueue: ActiveProcessingJob[];
  inventory: InventoryItem[];
  playerLevel: number;
  playerCoins: number;
  playerGems: number;
  getIngredientCount: (itemType: 'crop' | 'product', itemId: string, name: string) => number;
  onUpgradeFactory: () => { ok: boolean; newLevel?: number; reason?: string };
  onStartProcessing: (recipeId: string) => ActiveProcessingJob | null;
  onCompleteStep?: (
    jobId: string,
    stepIndex: number,
    stars: StepStarRating
  ) => {
    ok: boolean;
    waitSec: number;
    bonusXp: number;
    isFinalStep: boolean;
    isPremiumQuality: boolean;
    stepName?: string;
  };
  onCompletePrep: (jobId: string) => { ok: boolean; waitSec: number };
  onCompleteCook: (jobId: string, perfect: boolean) => { ok: boolean; waitSec: number; bonusXp: number };
  onCollectJobById: (
    jobId: string,
    sellImmediately: boolean
  ) => {
    name: string;
    icon: string;
    count: number;
    isDouble: boolean;
    isPerfect: boolean;
    xp: number;
    coins: number;
    sold: boolean;
  } | null;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

interface ResolvedJobState {
  steps: RecipeStepConfig[];
  curIdx: number;
  isWaiting: boolean;
  isReady: boolean;
  remainSec: number;
  waitSec: number;
  currentStep: RecipeStepConfig | null;
  stepScores: StepStarRating[];
  isPremium: boolean;
}

function resolveJobState(
  job: ActiveProcessingJob,
  recipe: ProcessingRecipe,
  now: number,
  speedBonusPct: number
): ResolvedJobState {
  const steps = getRecipeSteps(recipe, speedBonusPct);
  const totalSteps = steps.length;
  const stepScores: StepStarRating[] = Array.isArray(job.stepScores) ? job.stepScores : [];
  const isModern = typeof job.activeStepIndex === 'number' || typeof job.isWaitingStep === 'boolean';

  let curIdx = typeof job.activeStepIndex === 'number' ? job.activeStepIndex : 0;
  let isWaiting = Boolean(job.isWaitingStep);
  let isReady = Boolean(job.readyToCollect || job.currentStep === 'pack_ready');

  if (!isModern) {
    // Legacy save compatibility
    if (job.currentStep === 'prep_game') {
      curIdx = 0;
      isWaiting = false;
      isReady = false;
    } else if (job.currentStep === 'prep_wait') {
      curIdx = 0;
      isWaiting = true;
      isReady = false;
    } else if (job.currentStep === 'cook_game') {
      curIdx = Math.min(1, totalSteps - 1);
      isWaiting = false;
      isReady = false;
    } else if (job.currentStep === 'cook_wait') {
      curIdx = totalSteps - 1;
      isWaiting = true;
      isReady = false;
    } else if (job.readyToCollect || now >= job.readyAt) {
      curIdx = totalSteps;
      isWaiting = false;
      isReady = true;
    }
  }

  let remainSec = 0;
  const endTs = job.stepEndTime ?? job.readyAt;
  if (isWaiting && !isReady) {
    if (now >= endTs) {
      // Wait expired — auto-advance visually
      isWaiting = false;
      curIdx = curIdx + 1;
      if (curIdx >= totalSteps) {
        isReady = true;
      }
    } else {
      remainSec = Math.max(1, Math.ceil((endTs - now) / 1000));
    }
  }

  if (curIdx >= totalSteps) {
    isReady = true;
    isWaiting = false;
  }

  const currentStep = !isReady && curIdx < totalSteps ? steps[curIdx] : null;
  const waitSec = currentStep?.waitSeconds ?? (job.cookDurationSec || 15);
  const isPremium = Boolean(job.isPremiumQuality || job.cookPerfect);

  return {
    steps,
    curIdx,
    isWaiting,
    isReady,
    remainSec,
    waitSec,
    currentStep,
    stepScores,
    isPremium,
  };
}

const MiniStars: React.FC<{ count: number; max?: number }> = ({ count, max = 3 }) => (
  <span className="inline-flex items-center gap-[1px] text-[9.5px] leading-none">
    {Array.from({ length: max }).map((_, i) => (
      <span key={i} className={i < count ? 'opacity-100' : 'opacity-25 grayscale'}>
        ⭐
      </span>
    ))}
  </span>
);

export const ProcessingMillModal: React.FC<ProcessingMillModalProps> = ({
  factoryLevel,
  factoryQueue,
  inventory: _inventory,
  playerLevel,
  playerCoins,
  playerGems,
  getIngredientCount,
  onUpgradeFactory,
  onStartProcessing,
  onCompleteStep,
  onCompletePrep,
  onCompleteCook,
  onCollectJobById,
  onShowToast,
  onClose,
}) => {
  const [, setTick] = useState(0);
  const [selectedMachine, setSelectedMachine] = useState<ProcessingMachineCategory>('bakery');
  const [unlockMode, setUnlockMode] = useState<UnlockFilterMode>('unlocked');
  const [showUpgradePanel, setShowUpgradePanel] = useState(false);

  // Active interactive overlay state
  const [activeGameJobId, setActiveGameJobId] = useState<string | null>(null);
  const [activeGameMode, setActiveGameMode] = useState<'play_step' | 'pack_ready' | null>(null);
  const [playingStepIndex, setPlayingStepIndex] = useState<number>(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick(t => t + 1), 400);
    return () => window.clearInterval(id);
  }, []);

  const now = Date.now();
  const factoryCfg = getFactoryLevelConfig(factoryLevel);
  const nextFactoryCfg =
    factoryLevel < 5 ? FACTORY_LEVELS_CONFIG.find(c => c.level === factoryLevel + 1) ?? null : null;
  const slots = factoryCfg.slots;
  const queueFull = factoryQueue.length >= slots;

  const openStepOverlay = (job: ActiveProcessingJob, stepIdx: number) => {
    soundService.playClick();
    setActiveGameJobId(job.id);
    setPlayingStepIndex(stepIdx);
    setActiveGameMode('play_step');
  };

  const openPackOverlay = (job: ActiveProcessingJob) => {
    soundService.playClick();
    setActiveGameJobId(job.id);
    setActiveGameMode('pack_ready');
  };

  const closeOverlay = () => {
    setActiveGameJobId(null);
    setActiveGameMode(null);
  };

  const handleStepComplete = (
    job: ActiveProcessingJob,
    recipe: ProcessingRecipe,
    stepIdx: number,
    stars: StepStarRating
  ) => {
    let waitSec = 10;
    let bonusXp = stars === 3 ? 12 : stars === 2 ? 6 : 2;
    let isFinalStep = false;
    let isPremiumQuality = false;
    let stepName = recipe.steps?.[stepIdx]?.stepName ?? `Bước ${stepIdx + 1}`;

    if (onCompleteStep) {
      const res = onCompleteStep(job.id, stepIdx, stars);
      if (res.ok) {
        waitSec = res.waitSec;
        bonusXp = res.bonusXp;
        isFinalStep = res.isFinalStep;
        isPremiumQuality = res.isPremiumQuality;
        if (res.stepName) stepName = res.stepName;
      }
    } else if (stepIdx === 0) {
      const res = onCompletePrep(job.id);
      waitSec = res.waitSec;
      bonusXp = 0;
    } else {
      const res = onCompleteCook(job.id, stars === 3);
      waitSec = res.waitSec;
      bonusXp = res.bonusXp;
      isFinalStep = true;
      isPremiumQuality = stars === 3;
    }

    const starLabel = stars === 3 ? 'Hoàn hảo ⭐⭐⭐' : stars === 2 ? 'Tốt ⭐⭐' : 'Đạt ⭐';
    if (isFinalStep && isPremiumQuality) {
      onShowToast(
        `${stepName}: ${starLabel} (+${bonusXp} XP) · 👑 Đạt Thượng Hạng (+20% Vàng & XP)! Chờ ${waitSec}s để đóng gói.`,
        'success'
      );
    } else if (isFinalStep) {
      onShowToast(
        `${stepName}: ${starLabel} (+${bonusXp} XP) · Chờ ${waitSec}s để hoàn tất ${recipe.name}!`,
        stars >= 2 ? 'success' : 'info'
      );
    } else {
      onShowToast(
        `${stepName}: ${starLabel} (+${bonusXp} XP) · Chờ ${waitSec}s rồi chuyển sang công đoạn tiếp theo.`,
        stars >= 2 ? 'success' : 'info'
      );
    }

    closeOverlay();
  };

  const handleCollectWithFeedback = (jobId: string, sellImmediately: boolean) => {
    const res = onCollectJobById(jobId, sellImmediately);
    if (!res) return;
    closeOverlay();
    soundService.playHarvest();
    if (sellImmediately) soundService.playCoin();
    const bonusTags: string[] = [];
    if (res.isDouble) bonusTags.push('x2 SẢN PHẨM! 🎉');
    if (res.isPerfect) bonusTags.push('👑 Thượng Hạng +20%');
    const suffix = bonusTags.length > 0 ? ` (${bonusTags.join(' · ')})` : '';
    if (sellImmediately) {
      onShowToast(
        `Đã bán x${res.count} ${res.name}: +${res.coins.toLocaleString()} 🪙 (+${res.xp} XP)${suffix}`,
        'success'
      );
    } else {
      onShowToast(`Đã cất x${res.count} ${res.name} vào Túi đồ (+${res.xp} XP)${suffix}`, 'success');
    }
  };

  const currentMachine =
    PROCESSING_MACHINES_CONFIG.find(m => m.id === selectedMachine) ?? PROCESSING_MACHINES_CONFIG[0];
  const machineRecipes = PROCESSING_RECIPES.filter(r => (r.machine ?? 'bakery') === selectedMachine);
  const unlockedMachineRecipes = machineRecipes.filter(r => playerLevel >= r.requiredLevel);
  const visibleRecipes = unlockMode === 'unlocked' ? unlockedMachineRecipes : machineRecipes;
  const tierGroups = groupItemsByTier(visibleRecipes, r => r.requiredLevel);

  const activeGameJob = activeGameJobId ? factoryQueue.find(j => j.id === activeGameJobId) ?? null : null;
  const activeGameRecipe = activeGameJob
    ? PROCESSING_RECIPES.find(r => r.id === activeGameJob.recipeId) ?? null
    : null;
  const activeGameState =
    activeGameJob && activeGameRecipe
      ? resolveJobState(activeGameJob, activeGameRecipe, now, factoryCfg.speedBonusPct)
      : null;

  const playingStepConfig =
    activeGameState && playingStepIndex < activeGameState.steps.length
      ? activeGameState.steps[playingStepIndex]
      : activeGameState?.currentStep ?? null;

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4">
      <div className="bg-orange-50 rounded-3xl max-w-3xl w-full shadow-2xl border-4 border-orange-800 animate-fade-in flex flex-col max-h-[90vh] overflow-hidden relative">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b-2 border-orange-200 bg-gradient-to-b from-amber-100 to-orange-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-orange-600 border-2 border-orange-950 rounded-2xl flex items-center justify-center shadow-[0_3px_0_#431407]">
              <Factory className="text-white" size={21} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-xl font-black text-orange-950 leading-tight truncate">
                  Nhà Máy Chế Biến · Lv.{factoryLevel}
                </h2>
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-orange-600 text-white tabular-nums">
                  {factoryQueue.length}/{slots} ô
                </span>
              </div>
              <p className="text-[10.5px] sm:text-[11px] font-bold text-orange-800 truncate">
                {factoryCfg.label} · Tốc độ +{factoryCfg.speedBonusPct}% · Tỷ lệ x2: {factoryCfg.doubleChancePct}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowUpgradePanel(v => !v);
              }}
              className={`px-3 py-2 rounded-2xl text-xs font-black border-2 transition flex items-center gap-1 shadow-[0_2px_0_rgba(124,45,18,0.45)] active:translate-y-0.5 ${
                showUpgradePanel
                  ? 'bg-amber-600 text-white border-amber-900'
                  : 'bg-gradient-to-b from-yellow-300 to-amber-400 text-amber-950 border-amber-800 hover:brightness-105'
              }`}
            >
              <ArrowUpCircle size={15} />
              <span className="hidden sm:inline">{factoryLevel >= 5 ? 'Tối đa' : 'Nâng cấp'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 text-orange-900 hover:bg-orange-200 font-black text-base bg-white w-9 h-9 rounded-full flex items-center justify-center border-2 border-orange-800 transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Upgrade Panel (All 5 Factory Levels) */}
        {showUpgradePanel && (
          <div className="shrink-0 px-4 py-3 bg-gradient-to-b from-amber-50 to-orange-100/90 border-b-2 border-orange-300 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-xs font-black text-orange-950">
                ⚙️ Lộ trình nâng cấp Nhà Máy (Lv.1 → Lv.5)
              </div>
              <div className="flex items-center gap-2 text-[11px] font-extrabold">
                <span className="bg-white border border-amber-400 text-amber-900 px-2 py-0.5 rounded-full flex items-center gap-1 tabular-nums">
                  <Coins size={12} className="text-amber-500" /> {playerCoins.toLocaleString()}
                </span>
                <span className="bg-white border border-sky-400 text-sky-900 px-2 py-0.5 rounded-full flex items-center gap-1 tabular-nums">
                  <Gem size={12} className="text-sky-500" /> {playerGems}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {FACTORY_LEVELS_CONFIG.map(lvl => {
                const isUnlocked = factoryLevel >= lvl.level;
                const isNext = nextFactoryCfg?.level === lvl.level;
                const meetsLevel = playerLevel >= lvl.requiredLevel;
                const meetsCoins = playerCoins >= lvl.costCoins;
                const meetsGems = playerGems >= lvl.costGems;
                const canUpgrade = isNext && meetsLevel && meetsCoins && meetsGems;

                return (
                  <div
                    key={lvl.level}
                    className={`rounded-2xl p-2.5 border-2 flex flex-col justify-between text-[10.5px] ${
                      isUnlocked
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : isNext
                        ? 'bg-white border-amber-500 shadow-sm text-orange-950'
                        : 'bg-white/70 border-orange-200 text-slate-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between font-black">
                        <span>Lv.{lvl.level}</span>
                        {isUnlocked && <span className="text-[9px] text-emerald-700">✓ Đã mở</span>}
                      </div>
                      <div className="mt-1 font-extrabold">{lvl.slots} ô chế biến</div>
                      <div className="text-[9.5px] font-semibold">Tốc độ: +{lvl.speedBonusPct}%</div>
                      <div className="text-[9.5px] font-semibold">Tỷ lệ x2: {lvl.doubleChancePct}%</div>
                    </div>

                    {!isUnlocked && (
                      <div className="mt-2 pt-1.5 border-t border-orange-200 space-y-0.5 text-[9.5px] font-bold">
                        <div className={meetsLevel ? 'text-emerald-700' : 'text-rose-600'}>
                          Cấp NV: Lv.{lvl.requiredLevel}
                        </div>
                        <div className={meetsCoins ? 'text-emerald-700' : 'text-rose-600'}>
                          {lvl.costCoins.toLocaleString()} 🪙
                        </div>
                        {lvl.costGems > 0 && (
                          <div className={meetsGems ? 'text-emerald-700' : 'text-rose-600'}>
                            {lvl.costGems} 💎
                          </div>
                        )}
                        {isNext && (
                          <button
                            type="button"
                            disabled={!canUpgrade}
                            onClick={() => {
                              const res = onUpgradeFactory();
                              if (res.ok) {
                                soundService.playCoin();
                                soundService.playHarvest();
                                onShowToast(
                                  `Nâng cấp Nhà Máy lên Lv.${res.newLevel}! Đã mở thêm ô sản xuất.`,
                                  'success'
                                );
                              } else {
                                onShowToast(res.reason ?? 'Chưa đủ điều kiện nâng cấp!', 'error');
                              }
                            }}
                            className={`mt-1 w-full py-1 rounded-xl text-[10px] font-black border transition ${
                              canUpgrade
                                ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-800 shadow-[0_2px_0_#065f46]'
                                : 'bg-stone-200 text-stone-500 border-stone-300 cursor-not-allowed'
                            }`}
                          >
                            Nâng cấp ngay
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4 Dedicated Machine Tabs */}
        <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-3.5 py-2 bg-orange-100/90 border-b border-orange-200">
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
                className={`px-2 py-1.5 rounded-2xl text-[11px] font-black border-2 transition flex flex-col items-center gap-0.5 leading-tight ${
                  active
                    ? 'bg-orange-500 text-white border-orange-900 shadow-[0_3px_0_#7c2d12]'
                    : 'bg-white text-orange-950 border-orange-300 hover:bg-orange-50'
                }`}
              >
                <span className="text-base leading-none">{machine.icon}</span>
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

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3.5">
          {/* Active Queue Slots Grid */}
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-xs font-black text-orange-950 uppercase tracking-wide">
                Dây chuyền đang chạy ({factoryQueue.length}/{slots} ô)
              </h3>
              <span className="text-[10.5px] font-bold text-orange-700">
                Công đoạn riêng theo món · Đạt đa số 3⭐ nhận 👑 Thượng Hạng (+20%)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {(() => {
                const slotJobs: Array<ActiveProcessingJob | null> = Array.from({ length: slots }, () => null);
                const unassigned: ActiveProcessingJob[] = [];
                for (const j of factoryQueue) {
                  if (
                    typeof j.slotIndex === 'number' &&
                    j.slotIndex >= 0 &&
                    j.slotIndex < slots &&
                    !slotJobs[j.slotIndex]
                  ) {
                    slotJobs[j.slotIndex] = j;
                  } else {
                    unassigned.push(j);
                  }
                }
                for (let i = 0; i < slots && unassigned.length > 0; i++) {
                  if (!slotJobs[i]) slotJobs[i] = unassigned.shift() ?? null;
                }
                return slotJobs;
              })().map((slotJob, slotIdx) => {
                if (!slotJob) {
                  return (
                    <div
                      key={`empty-${slotIdx}`}
                      className="rounded-2xl border-2 border-dashed border-orange-300 bg-white/70 p-3 flex items-center gap-2.5 text-orange-700/80 min-h-[88px]"
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-sm font-black text-orange-500 shrink-0">
                        #{slotIdx + 1}
                      </div>
                      <div className="text-[11px] font-bold leading-snug">
                        Ô trống — Chọn công thức bên dưới để bắt đầu!
                      </div>
                    </div>
                  );
                }

                const recipe = PROCESSING_RECIPES.find(r => r.id === slotJob.recipeId);
                if (!recipe) return null;
                const state = resolveJobState(slotJob, recipe, now, factoryCfg.speedBonusPct);
                const totalSteps = state.steps.length;
                const pct = state.isWaiting
                  ? Math.min(100, Math.max(4, ((state.waitSec - state.remainSec) / Math.max(1, state.waitSec)) * 100))
                  : 100;

                return (
                  <div
                    key={slotJob.id}
                    className={`rounded-2xl border-2 p-3 bg-white shadow-sm flex flex-col justify-between gap-2 ${
                      !state.isWaiting
                        ? 'border-amber-500 ring-2 ring-amber-200/80'
                        : 'border-orange-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-11 h-11 rounded-xl bg-orange-100 border border-orange-300 flex items-center justify-center text-2xl shrink-0">
                        {recipe.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-black text-xs text-orange-950 truncate">{recipe.name}</h4>
                          <span className="text-[9.5px] font-black text-orange-500 shrink-0">#{slotIdx + 1}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-1 flex-wrap">
                          {state.isReady ? (
                            <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md border bg-emerald-100 text-emerald-800 border-emerald-400">
                              ✓ Sẵn sàng đóng gói
                            </span>
                          ) : state.isWaiting ? (
                            <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md border bg-sky-100 text-sky-800 border-sky-300">
                              {state.currentStep?.icon ?? '⏳'} Chờ bước {state.curIdx + 1}/{totalSteps}
                            </span>
                          ) : (
                            <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md border bg-amber-100 text-amber-800 border-amber-300">
                              {state.currentStep?.icon} Bước {state.curIdx + 1}/{totalSteps}: {state.currentStep?.stepName}
                            </span>
                          )}

                          {state.isPremium && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-yellow-500 text-white">
                              👑 Thượng Hạng
                            </span>
                          )}
                        </div>

                        {/* Earned step stars progress */}
                        {state.stepScores.length > 0 && (
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            {state.steps.map((s, idx) => {
                              const sc = state.stepScores[idx];
                              return (
                                <span
                                  key={`${slotJob.id}-st-${idx}`}
                                  title={`${s.stepName}${sc ? `: ${sc} sao` : ''}`}
                                  className={`inline-flex items-center gap-0.5 text-[9px] font-bold px-1 py-0.5 rounded ${
                                    sc ? 'bg-amber-50 border border-amber-200 text-amber-900' : 'text-stone-400'
                                  }`}
                                >
                                  <span>{s.icon}</span>
                                  {sc ? <MiniStars count={sc} max={3} /> : <span className="text-[8px]">•</span>}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {state.isWaiting ? (
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-extrabold text-orange-800 mb-1">
                          <span>Đang hoàn tất: {state.currentStep?.stepName ?? 'chế biến'}...</span>
                          <span className="tabular-nums">{state.remainSec}s</span>
                        </div>
                        <div className="h-2 bg-orange-100 rounded-full overflow-hidden border border-orange-200">
                          <div
                            className="h-full bg-gradient-to-r from-sky-400 to-orange-500 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ) : state.isReady ? (
                      <button
                        type="button"
                        onClick={() => openPackOverlay(slotJob)}
                        className="w-full py-1.5 rounded-xl text-xs font-black bg-gradient-to-b from-emerald-500 to-green-600 text-white border-2 border-emerald-900 shadow-[0_2px_0_#065f46] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 size={14} /> Đóng gói & nhận hàng
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openStepOverlay(slotJob, state.curIdx)}
                        className="w-full py-1.5 rounded-xl text-xs font-black bg-gradient-to-b from-amber-400 to-orange-500 text-white border-2 border-orange-900 shadow-[0_2px_0_#7c2d12] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <span>{state.currentStep?.icon ?? '✨'}</span>
                        <span>
                          Bước {state.curIdx + 1}: {state.currentStep?.stepName}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Machine description + Progressive Unlock Toggle */}
          <div className="pt-1 space-y-2 border-t border-orange-200">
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

          {/* Tier-grouped Recipes */}
          {tierGroups.length === 0 ? (
            <div className="text-center py-8 px-4 bg-white rounded-2xl border-2 border-dashed border-orange-300 space-y-2">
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
                    const canCraft = !queueFull && meetsLevel && hasAll;
                    const recipeSteps = getRecipeSteps(recipe, factoryCfg.speedBonusPct);
                    const totalWaitSec = recipeSteps.reduce((acc, s) => acc + s.waitSeconds, 0);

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

                          {/* Bespoke recipe step pipeline */}
                          <div className="mt-2 flex items-center gap-1 flex-wrap bg-amber-50/90 border border-amber-200 rounded-xl px-2 py-1">
                            {recipeSteps.map((s, idx) => (
                              <React.Fragment key={`${recipe.id}-pipe-${idx}`}>
                                <span
                                  className="text-[10px] font-extrabold text-orange-900 whitespace-nowrap"
                                  title={`${s.stepName} (${s.waitSeconds}s)`}
                                >
                                  {s.icon} {s.stepName}
                                </span>
                                {idx < recipeSteps.length - 1 && (
                                  <span className="text-[9px] text-orange-400 font-black">→</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>

                          <div className="flex items-center gap-2.5 mt-2 text-[11px] font-extrabold text-orange-900 flex-wrap">
                            <span className="flex items-center gap-0.5" title="Tổng thời gian chờ các công đoạn">
                              <Clock size={11} /> {totalWaitSec}s ({recipeSteps.length} bước)
                            </span>
                            <span className="text-emerald-700 flex items-center gap-0.5">
                              <Sparkles size={11} /> {recipe.sellPrice.toLocaleString()} 🪙
                            </span>
                            <span className="text-amber-700">+{recipe.xpReward} XP</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!canCraft}
                          onClick={() => {
                            const createdJob = onStartProcessing(recipe.id);
                            if (createdJob) {
                              soundService.playPlant();
                              openStepOverlay(createdJob, 0);
                            } else if (queueFull) {
                              onShowToast('Tất cả ô sản xuất đều đang bận! Nâng cấp Nhà Máy để mở thêm ô.', 'info');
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
                          {queueFull
                            ? `Đầy ${slots}/${slots} ô sản xuất`
                            : !meetsLevel
                            ? `🔒 Mở ở Lv.${recipe.requiredLevel}`
                            : !hasAll
                            ? 'Thiếu nguyên liệu'
                            : `Bắt đầu (${recipeSteps[0].icon} ${recipeSteps[0].stepName})`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        {/* Bespoke Multi-Step Mini-Game & Packing Overlay */}
        {activeGameMode && activeGameJob && activeGameRecipe && activeGameState && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
            <div className="w-full max-w-md bg-[#fffaf0] border-4 border-orange-800 rounded-3xl shadow-2xl overflow-hidden animate-fade-in max-h-[86vh] flex flex-col">
              <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-gradient-to-b from-amber-200 to-orange-200 border-b-2 border-orange-400">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-2xl">{activeGameRecipe.icon}</span>
                  <div className="min-w-0">
                    <h3 className="font-black text-sm text-orange-950 truncate">{activeGameRecipe.name}</h3>
                    <p className="text-[10.5px] font-bold text-orange-800 truncate">
                      {activeGameMode === 'play_step' && playingStepConfig
                        ? `Bước ${playingStepIndex + 1}/${activeGameState.steps.length} · ${playingStepConfig.icon} ${playingStepConfig.stepName}`
                        : `Hoàn tất · Đóng gói thành phẩm`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeOverlay}
                  className="w-8 h-8 rounded-full bg-white border-2 border-orange-800 text-orange-900 flex items-center justify-center hover:bg-orange-100 shrink-0"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Step Mini-Game */}
              {activeGameMode === 'play_step' && playingStepConfig && (
                <div className="flex-1 min-h-0 overflow-y-auto p-4">
                  <FactoryMiniGame
                    recipe={activeGameRecipe}
                    step={playingStepConfig}
                    stepIndex={playingStepIndex}
                    totalSteps={activeGameState.steps.length}
                    onComplete={stars =>
                      handleStepComplete(activeGameJob, activeGameRecipe, playingStepIndex, stars)
                    }
                  />
                </div>
              )}

              {/* Final Packing & Quality Summary */}
              {activeGameMode === 'pack_ready' && (
                <div className="p-5 text-center space-y-4 overflow-y-auto">
                  <div className="relative mx-auto w-28 h-28 rounded-3xl bg-gradient-to-b from-emerald-50 to-amber-100 border-3 border-emerald-500 flex items-center justify-center shadow-md">
                    <span className="text-6xl leading-none">{activeGameRecipe.icon}</span>
                    {activeGameState.isPremium && (
                      <span className="absolute -top-2.5 -right-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-[9.5px] font-black px-2 py-0.5 rounded-full border-2 border-white shadow">
                        👑 Thượng Hạng +20%
                      </span>
                    )}
                  </div>

                  {/* Step star breakdown */}
                  {activeGameState.stepScores.length > 0 && (
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      {activeGameState.steps.map((s, idx) => {
                        const sc = activeGameState.stepScores[idx] ?? 2;
                        return (
                          <div
                            key={`summary-${idx}`}
                            className="bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-1 flex flex-col items-center gap-0.5"
                          >
                            <span className="text-[10px] font-black text-orange-950">
                              {s.icon} {s.stepName}
                            </span>
                            <MiniStars count={sc} max={3} />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div>
                    <h4 className="text-lg font-black text-orange-950">
                      {activeGameRecipe.name}
                      {activeGameState.isPremium && (
                        <span className="text-amber-600 text-sm"> (Thượng Hạng)</span>
                      )}
                    </h4>
                    <p className="text-xs font-bold text-orange-800 mt-1">
                      Giá bán dự kiến:{' '}
                      <strong className="text-emerald-700">
                        {Math.round(
                          activeGameRecipe.sellPrice * (activeGameState.isPremium ? 1.2 : 1)
                        ).toLocaleString()}{' '}
                        🪙
                      </strong>{' '}
                      · +{Math.round(activeGameRecipe.xpReward * (activeGameState.isPremium ? 1.2 : 1))} XP
                    </p>
                    {factoryCfg.doubleChancePct > 0 && (
                      <p className="text-[11px] font-extrabold text-amber-700 mt-1">
                        ✨ Nhà máy Lv.{factoryLevel}: có {factoryCfg.doubleChancePct}% cơ hội nhận x2 sản phẩm!
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleCollectWithFeedback(activeGameJob.id, false)}
                      className="flex-1 bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-black py-3 rounded-2xl border-2 border-sky-900 shadow-[0_3px_0_#0c4a6e] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition"
                    >
                      <Package size={16} /> Cất vào Túi đồ
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCollectWithFeedback(activeGameJob.id, true)}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-black py-3 rounded-2xl border-2 border-emerald-900 shadow-[0_3px_0_#065f46] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition"
                    >
                      <Coins size={16} /> Bán luôn
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
