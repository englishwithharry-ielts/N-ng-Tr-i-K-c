import React, { useEffect, useRef, useState } from 'react';
import { ActiveProcessingJob, InventoryItem, ProcessingMachineCategory } from '../types/game';
import {
  FACTORY_LEVELS_CONFIG,
  PROCESSING_MACHINES_CONFIG,
  PROCESSING_RECIPES,
  getFactoryLevelConfig,
  getRecipeStageDurations,
  groupItemsByTier,
} from '../data/gameConfig';
import { soundService } from '../services/sound';
import { ProgressionFilterBar, TierSectionHeader, UnlockFilterMode } from './ProgressionFilterBar';
import {
  Factory,
  Clock,
  Coins,
  Gem,
  Package,
  Sparkles,
  ArrowRight,
  ArrowUpCircle,
  ChefHat,
  Flame,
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

const COOK_GREEN_MIN = 38;
const COOK_GREEN_MAX = 66;

type ResolvedStep = 'prep_game' | 'prep_wait' | 'cook_game' | 'cook_wait' | 'pack_ready';

function resolveJobStep(job: ActiveProcessingJob, now: number): ResolvedStep {
  const step = job.currentStep;
  if (!step) {
    return job.readyToCollect || now >= job.readyAt ? 'pack_ready' : 'cook_wait';
  }
  if (step === 'prep_wait' && job.stepEndTime && now >= job.stepEndTime) {
    return 'cook_game';
  }
  if (step === 'cook_wait' && (job.stepEndTime ? now >= job.stepEndTime : now >= job.readyAt)) {
    return 'pack_ready';
  }
  return step;
}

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

  // Active mini-game overlay state
  const [activeGameJobId, setActiveGameJobId] = useState<string | null>(null);
  const [activeGameMode, setActiveGameMode] = useState<'prep_game' | 'cook_game' | 'pack_ready' | null>(null);

  // Stage 1: Prep mini-game state
  const [prepPct, setPrepPct] = useState(0);
  const [isHoldingPrep, setIsHoldingPrep] = useState(false);
  const [prepPulse, setPrepPulse] = useState(false);
  const [prepSparkles, setPrepSparkles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const prepFinishedRef = useRef(false);
  const lastSwipeAtRef = useRef(0);

  // Stage 2: Cook temperature gauge state
  const [needlePos, setNeedlePos] = useState(12);
  const [cookLocked, setCookLocked] = useState(false);
  const [cookResult, setCookResult] = useState<{ perfect: boolean; stoppedAt: number } | null>(null);
  const cookDirRef = useRef(1);
  const cookPosRef = useRef(12);
  const cookLastTsRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setTick(t => t + 1), 400);
    return () => window.clearInterval(id);
  }, []);

  // Hold-to-prep interval (fills 0 -> 100 in ~3.4s)
  useEffect(() => {
    if (activeGameMode !== 'prep_game' || !isHoldingPrep || prepFinishedRef.current) return;
    const id = window.setInterval(() => {
      setPrepPct(prev => Math.min(100, prev + 3.2));
    }, 100);
    return () => window.clearInterval(id);
  }, [activeGameMode, isHoldingPrep]);

  // Complete Stage 1 when reaching 100%
  useEffect(() => {
    if (activeGameMode !== 'prep_game' || !activeGameJobId) return;
    if (prepPct >= 100 && !prepFinishedRef.current) {
      prepFinishedRef.current = true;
      setIsHoldingPrep(false);
      soundService.playHarvest();
      const res = onCompletePrep(activeGameJobId);
      const job = factoryQueue.find(j => j.id === activeGameJobId);
      const recipe = job ? PROCESSING_RECIPES.find(r => r.id === job.recipeId) : null;
      if (res.ok) {
        onShowToast(
          `Sơ chế xong ${recipe?.name ?? 'nguyên liệu'}! Chờ ${res.waitSec}s rồi quay lại canh nhiệt nhé.`,
          'success'
        );
      }
      window.setTimeout(() => {
        setActiveGameJobId(null);
        setActiveGameMode(null);
        setPrepPct(0);
        prepFinishedRef.current = false;
      }, 420);
    }
  }, [prepPct, activeGameMode, activeGameJobId, onCompletePrep, factoryQueue, onShowToast]);

  // Stage 2: Smooth needle animation using requestAnimationFrame
  useEffect(() => {
    if (activeGameMode !== 'cook_game' || cookLocked) return;
    let rafId = 0;
    cookLastTsRef.current = null;
    const speed = 78; // percent per second

    const step = (ts: number) => {
      if (cookLastTsRef.current === null) {
        cookLastTsRef.current = ts;
      }
      const dt = Math.min(0.05, (ts - cookLastTsRef.current) / 1000);
      cookLastTsRef.current = ts;

      let next = cookPosRef.current + cookDirRef.current * speed * dt;
      if (next >= 96) {
        next = 96;
        cookDirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        cookDirRef.current = 1;
      }
      cookPosRef.current = next;
      setNeedlePos(next);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeGameMode, cookLocked]);

  const now = Date.now();
  const factoryCfg = getFactoryLevelConfig(factoryLevel);
  const nextFactoryCfg =
    factoryLevel < 5 ? FACTORY_LEVELS_CONFIG.find(c => c.level === factoryLevel + 1) ?? null : null;
  const slots = factoryCfg.slots;
  const queueFull = factoryQueue.length >= slots;

  const openMiniGameForJob = (job: ActiveProcessingJob, mode: 'prep_game' | 'cook_game' | 'pack_ready') => {
    soundService.playClick();
    setActiveGameJobId(job.id);
    setActiveGameMode(mode);
    if (mode === 'prep_game') {
      setPrepPct(0);
      setIsHoldingPrep(false);
      prepFinishedRef.current = false;
      setPrepSparkles([]);
    } else if (mode === 'cook_game') {
      cookPosRef.current = 10;
      cookDirRef.current = 1;
      setNeedlePos(10);
      setCookLocked(false);
      setCookResult(null);
    }
  };

  const closeMiniGame = () => {
    setIsHoldingPrep(false);
    setActiveGameJobId(null);
    setActiveGameMode(null);
    setCookLocked(false);
    setCookResult(null);
  };

  const bumpPrepProgress = (amount: number, clientX?: number, clientY?: number) => {
    if (prepFinishedRef.current) return;
    setPrepPct(prev => Math.min(100, prev + amount));
    setPrepPulse(true);
    window.setTimeout(() => setPrepPulse(false), 110);
    soundService.playClick();
    if (clientX !== undefined && clientY !== undefined) {
      const id = Date.now() + Math.random();
      setPrepSparkles(prev => [...prev.slice(-6), { id, x: (Math.random() - 0.5) * 90, y: (Math.random() - 0.5) * 50 }]);
      window.setTimeout(() => {
        setPrepSparkles(prev => prev.filter(s => s.id !== id));
      }, 450);
    }
  };

  const handleStopCookNeedle = () => {
    if (!activeGameJobId || cookLocked) return;
    const stoppedAt = cookPosRef.current;
    const perfect = stoppedAt >= COOK_GREEN_MIN && stoppedAt <= COOK_GREEN_MAX;
    setCookLocked(true);
    setCookResult({ perfect, stoppedAt });
    if (perfect) {
      soundService.playCoin();
      soundService.playHarvest();
    } else {
      soundService.playClick();
    }
    const res = onCompleteCook(activeGameJobId, perfect);
    if (res.ok) {
      if (perfect) {
        onShowToast(
          `Canh nhiệt hoàn hảo! (+${res.bonusXp} XP ngay, +20% XP & +10% giá bán khi xong · chờ ${res.waitSec}s)`,
          'success'
        );
      } else {
        onShowToast(`Lệch nhiệt nhẹ — món vẫn đang nấu chín (${res.waitSec}s)!`, 'info');
      }
    }
    window.setTimeout(() => {
      closeMiniGame();
    }, 1050);
  };

  const handleCollectWithFeedback = (jobId: string, sellImmediately: boolean) => {
    const res = onCollectJobById(jobId, sellImmediately);
    if (!res) return;
    closeMiniGame();
    soundService.playHarvest();
    if (sellImmediately) soundService.playCoin();
    const bonusTags: string[] = [];
    if (res.isDouble) bonusTags.push('x2 SẢN PHẨM! 🎉');
    if (res.isPerfect) bonusTags.push('Chuẩn nhiệt +10%');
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
                      <div className="text-[9.5px] font-semibold">
                        Tốc độ: +{lvl.speedBonusPct}%
                      </div>
                      <div className="text-[9.5px] font-semibold">
                        Tỷ lệ x2: {lvl.doubleChancePct}%
                      </div>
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
                Quy trình 3 bước: 🔪 Sơ chế → 🔥 Canh nhiệt → 📦 Đóng gói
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
                      className="rounded-2xl border-2 border-dashed border-orange-300 bg-white/70 p-3 flex items-center gap-2.5 text-orange-700/80 min-h-[82px]"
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
                const step = resolveJobStep(slotJob, now);
                const endTs = slotJob.stepEndTime ?? slotJob.readyAt;
                const remainSec = Math.max(0, Math.ceil((endTs - now) / 1000));
                const stageTotalSec =
                  step === 'prep_wait'
                    ? slotJob.prepDurationSec ?? 20
                    : slotJob.cookDurationSec ?? 45;
                const pct =
                  step === 'prep_wait' || step === 'cook_wait'
                    ? Math.min(100, Math.max(4, ((stageTotalSec - remainSec) / Math.max(1, stageTotalSec)) * 100))
                    : 100;

                const stepBadge =
                  step === 'prep_game'
                    ? { label: 'Bước 1/3: Sơ chế', cls: 'bg-amber-100 text-amber-800 border-amber-300' }
                    : step === 'prep_wait'
                    ? { label: 'Đang chờ sơ chế', cls: 'bg-sky-100 text-sky-800 border-sky-300' }
                    : step === 'cook_game'
                    ? { label: 'Bước 2/3: Canh nhiệt', cls: 'bg-rose-100 text-rose-800 border-rose-300' }
                    : step === 'cook_wait'
                    ? { label: 'Đang nấu chín', cls: 'bg-orange-100 text-orange-800 border-orange-300' }
                    : { label: 'Bước 3/3: Đóng gói!', cls: 'bg-emerald-100 text-emerald-800 border-emerald-400' };

                return (
                  <div
                    key={slotJob.id}
                    className={`rounded-2xl border-2 p-3 bg-white shadow-sm flex flex-col justify-between gap-2 ${
                      step === 'prep_game' || step === 'cook_game' || step === 'pack_ready'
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
                          <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-md border ${stepBadge.cls}`}>
                            {stepBadge.label}
                          </span>
                          {slotJob.cookPerfect && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-emerald-500 text-white">
                              Chuẩn nhiệt +10%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {step === 'prep_wait' || step === 'cook_wait' ? (
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-extrabold text-orange-800 mb-1">
                          <span>{step === 'prep_wait' ? 'Nghỉ nguyên liệu...' : 'Đang nấu...'}</span>
                          <span className="tabular-nums">{remainSec}s</span>
                        </div>
                        <div className="h-2 bg-orange-100 rounded-full overflow-hidden border border-orange-200">
                          <div
                            className={`h-full transition-all duration-300 ${
                              step === 'prep_wait' ? 'bg-sky-500' : 'bg-orange-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ) : step === 'prep_game' ? (
                      <button
                        type="button"
                        onClick={() => openMiniGameForJob(slotJob, 'prep_game')}
                        className="w-full py-1.5 rounded-xl text-xs font-black bg-gradient-to-b from-amber-400 to-orange-500 text-white border-2 border-orange-900 shadow-[0_2px_0_#7c2d12] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <ChefHat size={14} /> Bước 1: Sơ chế ngay
                      </button>
                    ) : step === 'cook_game' ? (
                      <button
                        type="button"
                        onClick={() => openMiniGameForJob(slotJob, 'cook_game')}
                        className="w-full py-1.5 rounded-xl text-xs font-black bg-gradient-to-b from-rose-500 to-red-600 text-white border-2 border-red-900 shadow-[0_2px_0_#7f1d1d] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <Flame size={14} /> Bước 2: Canh nhiệt!
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openMiniGameForJob(slotJob, 'pack_ready')}
                        className="w-full py-1.5 rounded-xl text-xs font-black bg-gradient-to-b from-emerald-500 to-green-600 text-white border-2 border-emerald-900 shadow-[0_2px_0_#065f46] active:translate-y-0.5 flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 size={14} /> Bước 3: Đóng gói & nhận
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
                    const { prepDurationSec, cookDurationSec } = getRecipeStageDurations(
                      recipe,
                      factoryCfg.speedBonusPct
                    );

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

                          <div className="flex items-center gap-2.5 mt-2 text-[11px] font-extrabold text-orange-900 flex-wrap">
                            <span className="flex items-center gap-0.5" title="Thời gian chờ sơ chế + nấu">
                              <Clock size={11} /> {prepDurationSec}s + {cookDurationSec}s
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
                              openMiniGameForJob(createdJob, 'prep_game');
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
                            : 'Bắt đầu (Bước 1: Sơ chế)'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        {/* 3-Stage Interactive Mini-Game Overlay */}
        {activeGameMode && activeGameJob && activeGameRecipe && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#fffaf0] border-4 border-orange-800 rounded-3xl shadow-2xl overflow-hidden animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-b from-amber-200 to-orange-200 border-b-2 border-orange-400">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-2xl">{activeGameRecipe.icon}</span>
                  <div className="min-w-0">
                    <h3 className="font-black text-sm text-orange-950 truncate">{activeGameRecipe.name}</h3>
                    <p className="text-[10.5px] font-bold text-orange-800">
                      {activeGameMode === 'prep_game'
                        ? 'Bước 1/3 · Sơ chế nguyên liệu'
                        : activeGameMode === 'cook_game'
                        ? 'Bước 2/3 · Canh nhiệt hoàn hảo'
                        : 'Bước 3/3 · Đóng gói thành phẩm'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeMiniGame}
                  className="w-8 h-8 rounded-full bg-white border-2 border-orange-800 text-orange-900 flex items-center justify-center hover:bg-orange-100"
                >
                  <X size={15} />
                </button>
              </div>

              {/* STAGE 1: PREP MINI-GAME */}
              {activeGameMode === 'prep_game' && (
                <div className="p-5 text-center space-y-4">
                  <p className="text-xs font-bold text-orange-900 leading-relaxed">
                    Chạm liên tục, vuốt ngang trên tô hoặc nhấn giữ nút bên dưới để sơ chế đạt <strong>100%</strong>!
                  </p>

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={e => bumpPrepProgress(11, e.clientX, e.clientY)}
                    onPointerMove={e => {
                      if (e.buttons === 1) {
                        const t = Date.now();
                        if (t - lastSwipeAtRef.current > 85) {
                          lastSwipeAtRef.current = t;
                          bumpPrepProgress(5.5, e.clientX, e.clientY);
                        }
                      }
                    }}
                    className={`relative mx-auto w-44 h-44 rounded-full bg-gradient-to-b from-amber-100 to-orange-200 border-4 border-orange-500 shadow-inner flex flex-col items-center justify-center cursor-pointer select-none transition-transform touch-none ${
                      prepPulse || isHoldingPrep ? 'scale-95' : 'scale-100'
                    }`}
                  >
                    <span className="text-6xl leading-none drop-shadow">{activeGameRecipe.icon}</span>
                    <span className="mt-1.5 text-sm font-black text-orange-950 tabular-nums">
                      🔪 {Math.round(prepPct)}%
                    </span>
                    {prepSparkles.map(sp => (
                      <span
                        key={sp.id}
                        className="absolute text-xl pointer-events-none animate-ping"
                        style={{
                          transform: `translate(${sp.x}px, ${sp.y}px)`,
                        }}
                      >
                        ✨
                      </span>
                    ))}
                  </div>

                  <div className="h-3.5 bg-orange-100 rounded-full overflow-hidden border-2 border-orange-300">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-150"
                      style={{ width: `${prepPct}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    onPointerDown={() => setIsHoldingPrep(true)}
                    onPointerUp={() => setIsHoldingPrep(false)}
                    onPointerLeave={() => setIsHoldingPrep(false)}
                    onPointerCancel={() => setIsHoldingPrep(false)}
                    onClick={() => bumpPrepProgress(6)}
                    className="w-full py-3 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white font-black text-sm border-2 border-orange-900 shadow-[0_3px_0_#7c2d12] active:translate-y-0.5 select-none"
                  >
                    {isHoldingPrep ? 'Đang sơ chế... ✨' : 'Chạm nhanh hoặc Nhấn giữ để trộn'}
                  </button>
                </div>
              )}

              {/* STAGE 2: COOK TEMPERATURE TIMING BAR */}
              {activeGameMode === 'cook_game' && (
                <div className="p-5 text-center space-y-4">
                  <p className="text-xs font-bold text-orange-900 leading-relaxed">
                    Dừng kim đúng vào <strong className="text-emerald-700">vùng xanh lá</strong> để nhận thưởng <strong>+10 XP ngay</strong>, <strong>+20% XP</strong> và <strong>+10% giá bán</strong>!
                  </p>

                  <div className="relative h-12 rounded-2xl bg-gradient-to-r from-sky-300 via-amber-200 to-rose-400 border-3 border-orange-900 overflow-hidden shadow-inner">
                    {/* Green Target Zone */}
                    <div
                      className="absolute top-0 bottom-0 bg-emerald-500/85 border-x-2 border-white flex items-center justify-center"
                      style={{
                        left: `${COOK_GREEN_MIN}%`,
                        width: `${COOK_GREEN_MAX - COOK_GREEN_MIN}%`,
                      }}
                    >
                      <span className="text-[10px] font-black text-white drop-shadow uppercase">
                        Chuẩn
                      </span>
                    </div>

                    {/* Moving Needle */}
                    <div
                      className="absolute top-0 bottom-0 w-1.5 -ml-[3px] bg-white border border-orange-950 shadow-[0_0_8px_rgba(0,0,0,0.45)]"
                      style={{ left: `${needlePos}%` }}
                    >
                      <div className="w-4 h-4 -ml-[5px] -mt-2 rounded-full bg-orange-950 border-2 border-white" />
                    </div>
                  </div>

                  {cookResult ? (
                    <div
                      className={`py-3 px-4 rounded-2xl border-2 font-black text-sm ${
                        cookResult.perfect
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                          : 'bg-amber-100 border-amber-400 text-amber-900'
                      }`}
                    >
                      {cookResult.perfect
                        ? '🔥 Hoàn hảo! +10 XP ngay & +10% giá bán!'
                        : '😅 Lệch nhiệt nhẹ — món vẫn đang nấu chín!'}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStopCookNeedle}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-rose-500 to-red-600 text-white font-black text-base border-2 border-red-950 shadow-[0_4px_0_#7f1d1d] active:translate-y-0.5 flex items-center justify-center gap-2"
                    >
                      <Flame size={18} /> Dừng nhiệt!
                    </button>
                  )}
                </div>
              )}

              {/* STAGE 3: PACKING & HARVEST */}
              {activeGameMode === 'pack_ready' && (
                <div className="p-5 text-center space-y-4">
                  <div className="relative mx-auto w-28 h-28 rounded-3xl bg-gradient-to-b from-emerald-50 to-amber-100 border-3 border-emerald-500 flex items-center justify-center shadow-md">
                    <span className="text-6xl leading-none">{activeGameRecipe.icon}</span>
                    {activeGameJob.cookPerfect && (
                      <span className="absolute -top-2 -right-2 bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-white shadow">
                        Chuẩn +10%
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-lg font-black text-orange-950">{activeGameRecipe.name}</h4>
                    <p className="text-xs font-bold text-orange-800 mt-1">
                      Giá bán dự kiến:{' '}
                      <strong className="text-emerald-700">
                        {Math.round(
                          activeGameRecipe.sellPrice * (activeGameJob.cookPerfect ? 1.1 : 1)
                        ).toLocaleString()}{' '}
                        🪙
                      </strong>{' '}
                      · +{Math.round(activeGameRecipe.xpReward * (activeGameJob.cookPerfect ? 1.2 : 1))} XP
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
