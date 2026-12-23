import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { PetMiniGameId, PetGrowthStage } from '../types/game';
import { PetSpeciesConfig, PetMiniGameDifficulty, PetMiniGameRank } from '../data/petsConfig';
import { PetSpriteArt, PetMood } from './PetSpriteArt';
import { soundService } from '../services/sound';

interface MiniGameCompleteResult {
  rewarded: boolean;
  failed?: boolean;
  coins: number;
  xp: number;
  petExpGain?: number;
  petLeveledUp?: boolean;
  petNewLevel?: number;
  friendlinessGain: number;
  happinessGain: number;
  remaining: number;
}

interface PetMiniGamesModalProps {
  gameId: PetMiniGameId;
  pet: PetSpeciesConfig;
  equippedIds: string[];
  growthStage?: PetGrowthStage;
  remainingPlays: number;
  onComplete: (
    gameId: PetMiniGameId,
    difficulty: PetMiniGameDifficulty,
    rank: PetMiniGameRank
  ) => MiniGameCompleteResult;
  onClose: () => void;
}

const GAME_META: Record<PetMiniGameId, { title: string; icon: string; subtitle: string }> = {
  petting: {
    title: 'Vuốt Ve & Nựng',
    icon: '💖',
    subtitle: 'Chạm giữ và xoa đúng vùng bé thích để tim bay — tránh xoa khi bé lắc đầu!',
  },
  nail_trim: {
    title: 'Tìm Bóng Giấu Hộp',
    icon: '🎁',
    subtitle: 'Quan sát quả bóng giấu dưới hộp và đoán đúng qua 3 vòng tráo vị trí!',
  },
  bath: {
    title: 'Tắm Bọt Xà Phòng',
    icon: '🫧',
    subtitle: 'Kỳ cọ sạch mọi vết bùn trên người bé rồi bấm “Xả nước” cho bé sáng bóng!',
  },
};

const DIFF_META: Record<PetMiniGameDifficulty, { label: string; multLabel: string; color: string }> = {
  easy: { label: 'Dễ', multLabel: 'x1.0 thưởng', color: 'bg-emerald-100 text-emerald-800 border-emerald-400' },
  medium: { label: 'Vừa', multLabel: 'x1.45 thưởng', color: 'bg-amber-100 text-amber-900 border-amber-400' },
  hard: { label: 'Khó', multLabel: 'x2.0 thưởng', color: 'bg-rose-100 text-rose-800 border-rose-400' },
};

type PetZoneId = 'head' | 'cheek_l' | 'cheek_r';

const PET_ZONE_INFO: Record<PetZoneId, { label: string; x: number; y: number; rx: number; ry: number }> = {
  head: { label: 'Đỉnh đầu', x: 50, y: 26, rx: 17, ry: 11 },
  cheek_l: { label: 'Má trái', x: 27, y: 50, rx: 12, ry: 11 },
  cheek_r: { label: 'Má phải', x: 73, y: 50, rx: 12, ry: 11 },
};

interface Particle {
  id: number;
  x: number;
  y: number;
  glyph: string;
}

interface MudSmudge {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  radius: string;
  hp: number;
  maxHp: number;
}

interface FoamPuff {
  id: number;
  x: number;
  y: number;
  size: number;
}

type BodyReaction = 'idle' | 'happy' | 'tilt' | 'shake';

function gradeFromPercent(pct: number): PetMiniGameRank {
  if (pct >= 95) return 'S';
  if (pct >= 85) return 'A';
  if (pct >= 65) return 'B';
  if (pct >= 40) return 'C';
  return 'F';
}

function getRankBadgeMeta(rank: PetMiniGameRank): {
  title: string;
  subtitle: string;
  className: string;
  multNote: string;
} {
  switch (rank) {
    case 'S':
      return {
        title: 'XUẤT SẮC',
        subtitle: 'Bé mê tít bạn luôn rồi! 💖',
        className: 'bg-gradient-to-b from-amber-300 to-orange-400 text-amber-950 border-amber-700',
        multNote: '100% + thưởng thêm 20%',
      };
    case 'A':
      return {
        title: 'TUYỆT VỜI',
        subtitle: 'Bé rất vui khi chơi cùng bạn!',
        className: 'bg-gradient-to-b from-emerald-200 to-emerald-400 text-emerald-950 border-emerald-700',
        multNote: 'Nhận 100% thưởng chuẩn',
      };
    case 'B':
      return {
        title: 'KHÁ TỐT',
        subtitle: 'Bé thích lắm, cố thêm chút nữa lên hạng A nhé!',
        className: 'bg-gradient-to-b from-sky-200 to-sky-400 text-sky-950 border-sky-700',
        multNote: 'Nhận 65% thưởng chuẩn',
      };
    case 'C':
      return {
        title: 'CƠ BẢN',
        subtitle: 'Bé mới vui nhẹ thôi, lần sau tương tác đều hơn nhé!',
        className: 'bg-gradient-to-b from-stone-200 to-stone-300 text-stone-800 border-stone-500',
        multNote: 'Nhận 30% thưởng chuẩn',
      };
    case 'F':
    default:
      return {
        title: 'CHƯA ĐẠT',
        subtitle: 'Bé vẫn chưa vui lắm, thử lại cùng bé nhé!',
        className: 'bg-gradient-to-b from-rose-200 to-rose-400 text-rose-950 border-rose-700',
        multNote: '0 thưởng · KHÔNG trừ lượt hôm nay',
      };
  }
}

const MUD_TEMPLATES: Array<Omit<MudSmudge, 'id' | 'hp' | 'maxHp'>> = [
  { x: 30, y: 31, w: 38, h: 24, rotate: -18, radius: '62% 38% 55% 45% / 50% 60% 40% 50%' },
  { x: 70, y: 32, w: 36, h: 22, rotate: 14, radius: '42% 58% 48% 52% / 58% 42% 56% 44%' },
  { x: 36, y: 69, w: 46, h: 26, rotate: -8, radius: '58% 42% 62% 38% / 44% 56% 44% 56%' },
  { x: 64, y: 71, w: 42, h: 24, rotate: 12, radius: '48% 52% 40% 60% / 52% 48% 58% 42%' },
  { x: 50, y: 78, w: 40, h: 22, rotate: 4, radius: '60% 40% 50% 50% / 46% 54% 46% 54%' },
  { x: 25, y: 58, w: 32, h: 24, rotate: -24, radius: '50% 50% 62% 38% / 42% 58% 48% 52%' },
  { x: 75, y: 58, w: 32, h: 22, rotate: 20, radius: '44% 56% 42% 58% / 56% 44% 52% 48%' },
];

const SHELL_SLOTS = [17, 50, 83]; // percentage left for 3 boxes
const ROUND_TOYS = ['🎾', '🦴', '🧶'];

export const PetMiniGamesModal: React.FC<PetMiniGamesModalProps> = ({
  gameId,
  pet,
  equippedIds,
  growthStage,
  remainingPlays,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'summary'>('intro');
  const [difficulty, setDifficulty] = useState<PetMiniGameDifficulty>('easy');
  const [mood, setMood] = useState<PetMood>('normal');
  const [reaction, setReaction] = useState<BodyReaction>('idle');
  const reactionTimerRef = useRef<number | null>(null);

  const [particles, setParticles] = useState<Particle[]>([]);
  const particleIdRef = useRef(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Result state
  const [completionPct, setCompletionPct] = useState(0);
  const [resultRank, setResultRank] = useState<PetMiniGameRank>('F');
  const [rewardInfo, setRewardInfo] = useState<MiniGameCompleteResult | null>(null);
  const completedRef = useRef(false);

  // === Game 1: Petting (Hold & Drag/Rub favorite zone) ===
  const [petMoodMeter, setPetMoodMeter] = useState(0);
  const [petCombo, setPetCombo] = useState(0);
  const [petTimeLeft, setPetTimeLeft] = useState(20);
  const [favZone, setFavZone] = useState<PetZoneId>('head');
  const [isShy, setIsShy] = useState(false);
  const [petHint, setPetHint] = useState('Chạm giữ và xoa nhẹ lên người bé!');
  const isPointerDownRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastSoundRef = useRef(0);
  const petMoodRef = useRef(0);
  const favZoneRef = useRef<PetZoneId>('head');
  const isShyRef = useRef(false);
  const shyElapsedRef = useRef(0);

  // === Game 2: Bath (Organic mud smudges + Rinse step) ===
  const [bathTimeLeft, setBathTimeLeft] = useState(28);
  const [mudSpots, setMudSpots] = useState<MudSmudge[]>([]);
  const [foamPuffs, setFoamPuffs] = useState<FoamPuff[]>([]);
  const [bathStep, setBathStep] = useState<'scrub' | 'rinse' | 'rinsing' | 'done'>('scrub');
  const foamIdRef = useRef(0);
  const bathScrubRef = useRef(0);
  const mudSpotsRef = useRef<MudSmudge[]>([]);
  const bathStepRef = useRef<'scrub' | 'rinse' | 'rinsing' | 'done'>('scrub');

  // === Game 3: Shell Game (Tìm Bóng Giấu Hộp — key 'nail_trim') ===
  const [shellRound, setShellRound] = useState(1); // 1..3
  const [shellWins, setShellWins] = useState(0);
  const [shellStep, setShellStep] = useState<'reveal' | 'shuffling' | 'pick' | 'result'>('reveal');
  const [toyCupIdx, setToyCupIdx] = useState(1); // which cup id (0..2) hides the toy
  const [cupSlotMap, setCupSlotMap] = useState<number[]>([0, 1, 2]); // cupSlotMap[cupId] = slotIndex (0..2)
  const [liftedCups, setLiftedCups] = useState<number[]>([]);
  const [pickedCup, setPickedCup] = useState<number | null>(null);
  const [shellStatus, setShellStatus] = useState('Nhớ kỹ vị trí đồ chơi nhé!');
  const shellTimersRef = useRef<number[]>([]);

  const clearShellTimers = useCallback(() => {
    shellTimersRef.current.forEach(t => window.clearTimeout(t));
    shellTimersRef.current = [];
  }, []);

  const triggerReaction = useCallback((next: BodyReaction, durationMs = 460) => {
    setReaction(next);
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => {
      setReaction('idle');
    }, durationMs);
  }, []);

  const spawnParticle = useCallback((x: number, y: number, glyph: string) => {
    const id = ++particleIdRef.current;
    const jitterX = (Math.random() - 0.5) * 6;
    const jitterY = (Math.random() - 0.5) * 4;
    setParticles(prev => [
      ...prev.slice(-13),
      { id, x: Math.max(8, Math.min(92, x + jitterX)), y: Math.max(10, Math.min(90, y + jitterY)), glyph },
    ]);
    window.setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 850);
  }, []);

  const playThrottledSound = useCallback((type: 'water' | 'click' | 'coin' | 'plant', minGapMs = 150) => {
    const now = Date.now();
    if (now - lastSoundRef.current < minGapMs) return;
    lastSoundRef.current = now;
    if (type === 'water') soundService.playWater();
    else if (type === 'coin') soundService.playCoin();
    else if (type === 'plant') soundService.playPlant();
    else soundService.playClick();
  }, []);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      clearShellTimers();
    };
  }, [clearShellTimers]);

  const finishGame = useCallback(
    (pctInput: number) => {
      if (completedRef.current) return;
      completedRef.current = true;
      clearShellTimers();
      isPointerDownRef.current = false;

      const pct = Math.max(0, Math.min(100, Math.round(pctInput)));
      const rank = gradeFromPercent(pct);
      setCompletionPct(pct);
      setResultRank(rank);

      const res = onComplete(gameId, difficulty, rank);
      setRewardInfo(res);

      if (rank === 'S' || rank === 'A' || rank === 'B') {
        setMood('happy');
        triggerReaction('happy', 900);
        soundService.playLevelUp();
        confetti({
          particleCount: rank === 'S' ? 75 : rank === 'A' ? 50 : 30,
          spread: 70,
          origin: { y: 0.6 },
        });
      } else if (rank === 'C') {
        setMood('normal');
        soundService.playCoin();
      } else {
        setMood('frown');
        triggerReaction('tilt', 700);
        soundService.playPlant();
      }

      setPhase('summary');
    },
    [clearShellTimers, difficulty, gameId, onComplete, triggerReaction]
  );

  // Sync refs
  useEffect(() => {
    petMoodRef.current = petMoodMeter;
  }, [petMoodMeter]);
  useEffect(() => {
    favZoneRef.current = favZone;
  }, [favZone]);
  useEffect(() => {
    isShyRef.current = isShy;
  }, [isShy]);
  useEffect(() => {
    mudSpotsRef.current = mudSpots;
  }, [mudSpots]);
  useEffect(() => {
    bathStepRef.current = bathStep;
  }, [bathStep]);

  const startShellRound = useCallback(
    (roundNum: number) => {
      clearShellTimers();
      const startToyCup = Math.floor(Math.random() * 3);
      setShellRound(roundNum);
      setToyCupIdx(startToyCup);
      setCupSlotMap([0, 1, 2]);
      setPickedCup(null);
      setLiftedCups([startToyCup]);
      setShellStep('reveal');
      setShellStatus(`Vòng ${roundNum}/3 · Nhớ kỹ đồ chơi dưới hộp nhé!`);
      setMood('normal');

      const swapCount = difficulty === 'easy' ? 4 + roundNum : difficulty === 'medium' ? 6 + roundNum : 8 + roundNum;
      const swapDelay = difficulty === 'easy' ? 420 : difficulty === 'medium' ? 320 : 250;

      // 1. Lower box after reveal
      const tClose = window.setTimeout(() => {
        setLiftedCups([]);
        setShellStep('shuffling');
        setShellStatus('Đang tráo vị trí... 👀');

        // 2. Schedule swaps
        let currentMap = [0, 1, 2];
        for (let i = 0; i < swapCount; i++) {
          const tSwap = window.setTimeout(() => {
            const a = Math.floor(Math.random() * 3);
            let b = Math.floor(Math.random() * 3);
            if (b === a) b = (a + 1) % 3;
            const next = [...currentMap];
            const tmp = next[a];
            next[a] = next[b];
            next[b] = tmp;
            currentMap = next;
            setCupSlotMap(next);
            soundService.playClick();
          }, 340 + i * swapDelay);
          shellTimersRef.current.push(tSwap);
        }

        // 3. Ready to pick
        const tPick = window.setTimeout(() => {
          setShellStep('pick');
          setShellStatus('Đồ chơi đang ở hộp nào? Chạm chọn nhé!');
          triggerReaction('tilt', 500);
        }, 380 + swapCount * swapDelay + 120);
        shellTimersRef.current.push(tPick);
      }, 1050);

      shellTimersRef.current.push(tClose);
    },
    [clearShellTimers, difficulty, triggerReaction]
  );

  const startGame = () => {
    soundService.playClick();
    completedRef.current = false;
    setRewardInfo(null);
    setParticles([]);
    setReaction('idle');
    setMood('normal');
    isPointerDownRef.current = false;
    lastPointerRef.current = null;

    if (gameId === 'petting') {
      const dur = difficulty === 'easy' ? 22 : difficulty === 'medium' ? 20 : 18;
      setPetMoodMeter(0);
      petMoodRef.current = 0;
      setPetCombo(0);
      setPetTimeLeft(dur);
      setFavZone('head');
      favZoneRef.current = 'head';
      setIsShy(false);
      isShyRef.current = false;
      shyElapsedRef.current = 0;
      setPetHint('Chạm giữ và xoa nhẹ vào vùng phát sáng nhé!');
    } else if (gameId === 'bath') {
      const dur = difficulty === 'easy' ? 30 : difficulty === 'medium' ? 26 : 22;
      const count = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 6 : 7;
      const hp = difficulty === 'easy' ? 45 : difficulty === 'medium' ? 55 : 65;
      const spots: MudSmudge[] = MUD_TEMPLATES.slice(0, count).map((tpl, idx) => ({
        ...tpl,
        id: idx + 1,
        hp,
        maxHp: hp,
      }));
      setBathTimeLeft(dur);
      setMudSpots(spots);
      mudSpotsRef.current = spots;
      setFoamPuffs([]);
      setBathStep('scrub');
      bathStepRef.current = 'scrub';
      bathScrubRef.current = 0;
    } else {
      setShellWins(0);
      startShellRound(1);
    }

    setPhase('playing');
  };

  // === Game 1 timer & shy cycle ===
  useEffect(() => {
    if (phase !== 'playing' || gameId !== 'petting') return;
    const shyInterval = difficulty === 'easy' ? 6.5 : difficulty === 'medium' ? 5.5 : 4.5;
    const timer = window.setInterval(() => {
      setPetTimeLeft(prev => {
        const next = Math.max(0, prev - 0.2);
        if (next <= 0) {
          finishGame(petMoodRef.current);
        }
        return next;
      });

      shyElapsedRef.current += 0.2;
      if (!isShyRef.current && shyElapsedRef.current >= shyInterval) {
        shyElapsedRef.current = 0;
        setIsShy(true);
        isShyRef.current = true;
        setMood('startled');
        triggerReaction('shake', 650);
        setPetHint('Bé đang lắc đầu! Ngừng tay 1 chút nhé...');
        window.setTimeout(() => {
          setIsShy(false);
          isShyRef.current = false;
          setMood(petMoodRef.current >= 50 ? 'happy' : 'normal');
          setPetHint(`Bé thích được xoa ở ${PET_ZONE_INFO[favZoneRef.current].label} 💖`);
        }, 1250);
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [difficulty, finishGame, gameId, phase, triggerReaction]);

  // === Game 2 timer ===
  useEffect(() => {
    if (phase !== 'playing' || gameId !== 'bath') return;
    const timer = window.setInterval(() => {
      if (bathStepRef.current === 'rinsing' || bathStepRef.current === 'done') return;
      setBathTimeLeft(prev => {
        const next = Math.max(0, prev - 0.25);
        if (next <= 0) {
          const list = mudSpotsRef.current;
          const totalMax = list.reduce((s, m) => s + m.maxHp, 0) || 1;
          const totalCleaned = list.reduce((s, m) => s + (m.maxHp - Math.max(0, m.hp)), 0);
          const scrubPct = (totalCleaned / totalMax) * 80;
          finishGame(scrubPct);
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [finishGame, gameId, phase]);

  // === Pointer handler for Game 1 (Petting) ===
  const getRelPct = (e: React.PointerEvent): { x: number; y: number } | null => {
    const el = stageRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  };

  const handlePettingRub = (x: number, y: number, speed: number) => {
    if (phase !== 'playing' || gameId !== 'petting') return;

    if (isShyRef.current) {
      setPetCombo(0);
      setPetMoodMeter(prev => Math.max(0, prev - 1.6));
      spawnParticle(x, y, '💦');
      triggerReaction('shake', 320);
      setPetHint('Khoan đã! Đợi bé hết lắc đầu nhé!');
      playThrottledSound('plant', 220);
      return;
    }

    // Too erratic / rough scratching
    if (speed > 2.3) {
      setPetCombo(0);
      setMood('startled');
      triggerReaction('shake', 300);
      spawnParticle(x, y, '💢');
      setPetHint('Nhẹ tay thôi! Xoa từ từ bé mới thích.');
      return;
    }

    // Check distance to pet's body vs favorite zone
    const z = PET_ZONE_INFO[favZoneRef.current];
    const inFav = Math.hypot((x - z.x) / z.rx, (y - z.y) / z.ry) <= 1.25;
    const onPet = Math.hypot((x - 50) / 34, (y - 52) / 36) <= 1.08;
    if (!onPet && !inFav) return;

    const gain = inFav
      ? difficulty === 'easy'
        ? 4.4
        : difficulty === 'medium'
        ? 3.8
        : 3.3
      : 1.0;

    setPetCombo(c => (inFav ? Math.min(25, c + 1) : c));
    setPetMoodMeter(prev => {
      const next = Math.min(100, prev + gain);
      petMoodRef.current = next;

      // Rotate favorite zone smoothly at 34% and 68%
      if (prev < 34 && next >= 34) {
        const nextZone: PetZoneId = favZoneRef.current === 'head' ? 'cheek_r' : 'head';
        setFavZone(nextZone);
        favZoneRef.current = nextZone;
        setPetHint(`Bé muốn được nựng ${PET_ZONE_INFO[nextZone].label} rồi!`);
        triggerReaction('tilt', 500);
      } else if (prev < 68 && next >= 68) {
        setFavZone('cheek_l');
        favZoneRef.current = 'cheek_l';
        setPetHint('Nựng thêm má trái là bé mê tít luôn!');
        triggerReaction('tilt', 500);
      }

      if (next >= 100) {
        window.setTimeout(() => finishGame(100), 120);
      }
      return next;
    });

    if (inFav) {
      setMood('happy');
      triggerReaction('happy', 380);
      spawnParticle(x, y, Math.random() > 0.3 ? '❤️' : '✨');
      playThrottledSound('coin', 240);
    } else {
      spawnParticle(x, y, '✨');
      playThrottledSound('click', 260);
    }
  };

  // === Pointer handler for Game 2 (Bath Scrubbing) ===
  const handleBathScrub = (x: number, y: number, power = 14) => {
    if (phase !== 'playing' || gameId !== 'bath' || bathStepRef.current !== 'scrub') return;

    let hitAny = false;
    const updated = mudSpotsRef.current.map(spot => {
      if (spot.hp <= 0) return spot;
      const dist = Math.hypot((x - spot.x) / 14, (y - spot.y) / 14);
      if (dist <= 1.25) {
        hitAny = true;
        return { ...spot, hp: Math.max(0, spot.hp - power) };
      }
      return spot;
    });

    if (hitAny) {
      mudSpotsRef.current = updated;
      setMudSpots(updated);
      spawnParticle(x, y, Math.random() > 0.35 ? '🫧' : '✨');
      triggerReaction('happy', 300);
      playThrottledSound('water', 200);

      // Add light foam patch where scrubbed
      bathScrubRef.current += 1;
      if (bathScrubRef.current % 2 === 0) {
        const fid = ++foamIdRef.current;
        setFoamPuffs(prev => [
          ...prev.slice(-16),
          { id: fid, x: Math.max(18, Math.min(82, x)), y: Math.max(20, Math.min(84, y)), size: 18 + Math.random() * 14 },
        ]);
      }

      if (updated.every(m => m.hp <= 0)) {
        setBathStep('rinse');
        bathStepRef.current = 'rinse';
        setMood('happy');
        triggerReaction('happy', 650);
        soundService.playHarvest();
      }
    } else if (Math.hypot((x - 50) / 34, (y - 54) / 36) <= 1.05) {
      spawnParticle(x, y, '🫧');
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent) => {
    const pos = getRelPct(e);
    if (!pos) return;
    isPointerDownRef.current = true;
    lastPointerRef.current = { x: pos.x, y: pos.y, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);

    if (gameId === 'petting') {
      handlePettingRub(pos.x, pos.y, 0.5);
    } else if (gameId === 'bath') {
      handleBathScrub(pos.x, pos.y, 18);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDownRef.current) return;
    const pos = getRelPct(e);
    if (!pos) return;
    const now = performance.now();
    const prev = lastPointerRef.current;
    if (prev) {
      const dist = Math.hypot(pos.x - prev.x, pos.y - prev.y);
      if (dist < 2.2) return;
      const dt = Math.max(8, now - prev.t);
      const speed = dist / (dt * 0.1);
      lastPointerRef.current = { x: pos.x, y: pos.y, t: now };
      if (gameId === 'petting') {
        handlePettingRub(pos.x, pos.y, speed);
      } else if (gameId === 'bath') {
        handleBathScrub(pos.x, pos.y, 14);
      }
    } else {
      lastPointerRef.current = { x: pos.x, y: pos.y, t: now };
    }
  };

  const handleStagePointerUp = () => {
    isPointerDownRef.current = false;
    lastPointerRef.current = null;
  };

  const handleRinseWater = () => {
    if (bathStep !== 'rinse') return;
    setBathStep('rinsing');
    bathStepRef.current = 'rinsing';
    soundService.playWater();
    triggerReaction('happy', 1000);
    setMood('bath_clean');

    // Cascade wash particles
    for (let i = 0; i < 8; i++) {
      window.setTimeout(() => {
        spawnParticle(18 + i * 9, 25 + (i % 3) * 14, i % 2 === 0 ? '💧' : '✨');
      }, i * 90);
    }

    window.setTimeout(() => {
      setFoamPuffs([]);
      setBathStep('done');
      bathStepRef.current = 'done';
      finishGame(100);
    }, 1150);
  };

  // === Game 3 (Shell Game) pick handler ===
  const handlePickCup = (cupId: number) => {
    if (phase !== 'playing' || gameId !== 'nail_trim' || shellStep !== 'pick') return;
    setShellStep('result');
    setPickedCup(cupId);
    const isWin = cupId === toyCupIdx;
    setLiftedCups(isWin ? [cupId] : [cupId, toyCupIdx]);

    const nextWins = shellWins + (isWin ? 1 : 0);
    setShellWins(nextWins);

    if (isWin) {
      soundService.playHarvest();
      setMood('happy');
      triggerReaction('happy', 750);
      setShellStatus(`Chính xác! Đồ chơi nằm ngay dưới hộp này! 🎉`);
      const slotPct = SHELL_SLOTS[cupSlotMap[cupId]];
      spawnParticle(slotPct, 52, '🎉');
      spawnParticle(slotPct - 6, 46, '✨');
      spawnParticle(slotPct + 6, 46, '✨');
    } else {
      soundService.playPlant();
      setMood('frown');
      triggerReaction('tilt', 650);
      setShellStatus('Ôi trượt rồi! Đồ chơi ở hộp kia kìa!');
    }

    const tNext = window.setTimeout(() => {
      if (shellRound >= 3) {
        let pct = 0;
        if (nextWins === 3) pct = difficulty === 'easy' ? 92 : 98;
        else if (nextWins === 2) pct = 75;
        else if (nextWins === 1) pct = 45;
        else pct = 0;
        finishGame(pct);
      } else {
        startShellRound(shellRound + 1);
      }
    }, 1250);
    shellTimersRef.current.push(tNext);
  };

  const reactionClass =
    reaction === 'happy'
      ? 'animate-pet-happy'
      : reaction === 'tilt'
      ? 'animate-pet-tilt'
      : reaction === 'shake'
      ? 'animate-pet-shake'
      : '';

  const totalMudMax = mudSpots.reduce((s, m) => s + m.maxHp, 0) || 1;
  const totalMudCleaned = mudSpots.reduce((s, m) => s + (m.maxHp - Math.max(0, m.hp)), 0);
  const bathCleanPct = mudSpots.length === 0 ? 0 : Math.round((totalMudCleaned / totalMudMax) * 100);
  const mudLeftCount = mudSpots.filter(m => m.hp > 0).length;

  const meta = GAME_META[gameId];
  const rankMeta = getRankBadgeMeta(resultRank);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-lg bg-[#fffaf2] border-4 border-[#c69f7b] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-[#fcead5] to-[#f4dec4] border-b-2 border-[#dfc2a4]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-2xl leading-none">{meta.icon}</span>
            <div className="min-w-0">
              <h3 className="font-black text-sm sm:text-base text-[#5c3d26] truncate">{meta.title}</h3>
              <p className="text-[11px] font-bold text-[#8c6747] truncate">
                {pet.shortName} · Còn {remainingPlays}/3 lượt thưởng hôm nay
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white border-2 border-[#c9a37d] text-[#64422a] font-black hover:bg-rose-50 transition shrink-0"
            aria-label="Đóng mini-game"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-3">
          {phase === 'intro' && (
            <>
              <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-[#fef4e6] to-[#f6e3cb] border-2 border-[#e3c8ab] rounded-3xl py-4">
                <PetSpriteArt
                  breed={pet}
                  equippedIds={equippedIds}
                  mood="happy"
                  growthStage={growthStage}
                  className="w-36 h-36 sm:w-40 sm:h-40"
                />
                <p className="mt-1 px-5 text-center text-xs font-bold text-[#6e4c30] leading-snug">
                  {meta.subtitle}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-black text-[#7a543e] mb-1.5 uppercase tracking-wide">
                  Chọn độ khó
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['easy', 'medium', 'hard'] as PetMiniGameDifficulty[]).map(d => {
                    const active = difficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setDifficulty(d);
                        }}
                        className={`p-2.5 rounded-2xl border-2 text-center transition active:translate-y-0.5 ${
                          active
                            ? `${DIFF_META[d].color} shadow-sm scale-[1.02]`
                            : 'bg-white border-[#e5d2ba] text-[#7c583c] hover:bg-[#fff7eb]'
                        }`}
                      >
                        <div className="font-black text-sm">{DIFF_META[d].label}</div>
                        <div className="text-[10px] font-bold opacity-85">{DIFF_META[d].multLabel}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#f9eedc] border border-[#dfc3a0] rounded-2xl px-3.5 py-2.5 text-[11px] font-bold text-[#6e4b2e] leading-snug">
                <span>🎯 Thang điểm thưởng: </span>
                <span className="text-rose-700">Dưới 40% (F): 0 thưởng</span> ·{' '}
                <span>40–64% (C): 30%</span> ·{' '}
                <span>65–84% (B): 65%</span> ·{' '}
                <span className="text-emerald-700">85–94% (A): 100%</span> ·{' '}
                <span className="text-amber-700">95%+ (S): 120%</span>
              </div>

              <button
                type="button"
                onClick={startGame}
                className="w-full py-3 rounded-2xl border-2 border-emerald-700 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-sm shadow-[0_3px_0_#065f46] active:translate-y-0.5 transition"
              >
                Bắt đầu chơi cùng {pet.shortName}!
              </button>
            </>
          )}

          {phase === 'playing' && (
            <>
              {/* Compact HUD Bar */}
              <div className="flex items-center justify-between gap-2 text-xs font-black text-[#5c3d26]">
                {gameId === 'petting' && (
                  <>
                    <div className="flex items-center gap-2 bg-white border border-[#dfc2a4] px-2.5 py-1 rounded-xl tabular-nums">
                      <span>💖 {Math.round(petMoodMeter)}%</span>
                      {petCombo > 1 && <span className="text-rose-600">x{petCombo}</span>}
                    </div>
                    <div className="bg-amber-100 border border-amber-400 text-amber-950 px-2.5 py-1 rounded-xl tabular-nums">
                      ⏱ {petTimeLeft.toFixed(0)}s
                    </div>
                  </>
                )}
                {gameId === 'bath' && (
                  <>
                    <div className="bg-white border border-[#dfc2a4] px-2.5 py-1 rounded-xl tabular-nums">
                      🫧 Sạch {bathCleanPct}% {mudLeftCount > 0 ? `(còn ${mudLeftCount} vết)` : '· Sẵn sàng xả nước!'}
                    </div>
                    <div className="bg-sky-100 border border-sky-400 text-sky-900 px-2.5 py-1 rounded-xl tabular-nums">
                      ⏱ {bathTimeLeft.toFixed(0)}s
                    </div>
                  </>
                )}
                {gameId === 'nail_trim' && (
                  <>
                    <div className="bg-white border border-[#dfc2a4] px-2.5 py-1 rounded-xl tabular-nums">
                      🎁 Vòng {shellRound}/3
                    </div>
                    <div className="bg-emerald-100 border border-emerald-400 text-emerald-900 px-2.5 py-1 rounded-xl tabular-nums">
                      Đoán đúng: {shellWins}/3
                    </div>
                  </>
                )}
              </div>

              {/* Mood/Clean Progress Bar for petting & bath */}
              {(gameId === 'petting' || gameId === 'bath') && (
                <div className="w-full h-3 rounded-full bg-[#ecdac2] border border-[#cfa982] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      gameId === 'petting'
                        ? 'bg-gradient-to-r from-pink-400 to-rose-500'
                        : 'bg-gradient-to-r from-sky-400 to-emerald-400'
                    }`}
                    style={{ width: `${gameId === 'petting' ? petMoodMeter : bathCleanPct}%` }}
                  />
                </div>
              )}

              {/* === INTERACTIVE PLAY STAGE === */}
              {gameId === 'petting' && (
                <div
                  ref={stageRef}
                  onPointerDown={handleStagePointerDown}
                  onPointerMove={handleStagePointerMove}
                  onPointerUp={handleStagePointerUp}
                  onPointerCancel={handleStagePointerUp}
                  onPointerLeave={handleStagePointerUp}
                  className={`relative h-[300px] sm:h-[320px] rounded-3xl border-2 overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing flex items-center justify-center transition-colors ${
                    isShy
                      ? 'bg-gradient-to-b from-amber-50 to-orange-100 border-amber-400'
                      : 'bg-gradient-to-b from-[#fff5ea] to-[#fae3cf] border-[#dfbe9b]'
                  }`}
                >
                  {/* Soft floor shadow */}
                  <div className="absolute bottom-7 left-1/2 -translate-x-1/2 w-40 h-7 rounded-full bg-[#7c5334]/18 blur-[3px] pointer-events-none" />

                  {/* Pet Sprite (clean, unobstructed face!) */}
                  <div className={`relative z-10 pointer-events-none ${reactionClass}`}>
                    <PetSpriteArt
                      breed={pet}
                      equippedIds={equippedIds}
                      mood={mood}
                      growthStage={growthStage}
                      className="w-48 h-48 sm:w-52 sm:h-52"
                    />
                  </div>

                  {/* Subtle favorite-zone glow indicator (positioned softly on crown/side, never opaque over face) */}
                  {!isShy && (() => {
                    const z = PET_ZONE_INFO[favZone];
                    return (
                      <div
                        className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                        style={{ left: `${z.x}%`, top: `${z.y}%` }}
                      >
                        <div className="w-16 h-11 rounded-full bg-pink-300/22 border-2 border-dashed border-pink-400/75 animate-pulse" />
                        <span className="mt-0.5 text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-white/90 text-rose-700 border border-pink-300 shadow-sm whitespace-nowrap">
                          ✨ {z.label}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Shy head-shake banner at top (never blocking pet's face) */}
                  {isShy && (
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-black shadow-md whitespace-nowrap">
                      ✋ Bé đang lắc đầu! Ngừng tay chút nha
                    </div>
                  )}

                  {/* Finger-position Particles */}
                  {particles.map(p => (
                    <span
                      key={p.id}
                      className="animate-pet-particle absolute z-30 pointer-events-none text-2xl -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                      {p.glyph}
                    </span>
                  ))}

                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none px-3 py-1 rounded-full bg-white/88 border border-[#e3c6a3] text-[11px] font-extrabold text-[#6e4a2b] shadow-sm whitespace-nowrap max-w-[92%] truncate">
                    {petHint}
                  </div>
                </div>
              )}

              {gameId === 'bath' && (
                <div
                  ref={stageRef}
                  onPointerDown={handleStagePointerDown}
                  onPointerMove={handleStagePointerMove}
                  onPointerUp={handleStagePointerUp}
                  onPointerCancel={handleStagePointerUp}
                  onPointerLeave={handleStagePointerUp}
                  className="relative h-[300px] sm:h-[320px] rounded-3xl border-2 border-sky-300 bg-gradient-to-b from-[#e6f7ff] via-[#dff3ff] to-[#c9ebff] overflow-hidden touch-none select-none cursor-crosshair flex items-center justify-center"
                >
                  {/* Cozy bathtub rim at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-b from-[#ffffff]/60 to-[#bfe6ff]/80 border-t-2 border-white/80 pointer-events-none" />

                  {/* Pet Sprite */}
                  <div className={`relative z-10 pointer-events-none ${reactionClass}`}>
                    <PetSpriteArt
                      breed={pet}
                      equippedIds={equippedIds}
                      mood={mood}
                      growthStage={growthStage}
                      className="w-48 h-48 sm:w-52 sm:h-52"
                    />
                  </div>

                  {/* Organic soft mud/dust smudges directly on/around pet silhouette (NO brown x3 circles!) */}
                  {mudSpots.map(spot => {
                    const ratio = Math.max(0, spot.hp / spot.maxHp);
                    if (ratio <= 0) return null;
                    return (
                      <div
                        key={spot.id}
                        className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150"
                        style={{
                          left: `${spot.x}%`,
                          top: `${spot.y}%`,
                          width: `${spot.w}px`,
                          height: `${spot.h}px`,
                          opacity: Math.max(0.18, ratio * 0.85),
                          borderRadius: spot.radius,
                          transform: `translate(-50%, -50%) rotate(${spot.rotate}deg) scale(${0.7 + ratio * 0.3})`,
                          background:
                            'radial-gradient(ellipse at 35% 35%, rgba(138, 92, 54, 0.85) 0%, rgba(102, 64, 34, 0.72) 60%, rgba(84, 52, 28, 0) 100%)',
                          filter: 'blur(0.6px)',
                        }}
                      />
                    );
                  })}

                  {/* Soft white soap foam puffs created where scrubbed */}
                  {foamPuffs.map(puff => (
                    <div
                      key={puff.id}
                      className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/85 shadow-[inset_0_-2px_4px_rgba(147,197,253,0.5)] border border-white"
                      style={{
                        left: `${puff.x}%`,
                        top: `${puff.y}%`,
                        width: `${puff.size}px`,
                        height: `${puff.size}px`,
                      }}
                    />
                  ))}

                  {/* Water cascade rinse animation */}
                  {bathStep === 'rinsing' && (
                    <div
                      className="animate-rinse-cascade absolute inset-0 z-30 pointer-events-none"
                      style={{
                        background:
                          'repeating-linear-gradient(90deg, rgba(186,230,253,0.55) 0px, rgba(125,211,252,0.18) 16px, rgba(224,242,254,0.65) 28px)',
                      }}
                    />
                  )}

                  {/* Particles */}
                  {particles.map(p => (
                    <span
                      key={p.id}
                      className="animate-pet-particle absolute z-30 pointer-events-none text-2xl -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                      {p.glyph}
                    </span>
                  ))}

                  {/* Scrub hint or Rinse Water button */}
                  {bathStep === 'scrub' && (
                    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3 py-1 rounded-full bg-white/90 border border-sky-300 text-[11px] font-extrabold text-sky-900 shadow-sm whitespace-nowrap">
                      🧼 Kéo ngón tay chà sạch các vệt bùn trên người bé!
                    </div>
                  )}

                  {bathStep === 'rinse' && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRinseWater();
                      }}
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 z-50 pointer-events-auto px-5 py-2.5 rounded-2xl border-2 border-sky-700 bg-gradient-to-b from-sky-400 to-sky-600 text-white font-black text-sm shadow-[0_3px_0_#0369a1] hover:brightness-105 active:translate-y-0.5 transition cursor-pointer whitespace-nowrap"
                    >
                      🚿 Xả nước ngay!
                    </button>
                  )}
                </div>
              )}

              {gameId === 'nail_trim' && (
                <div className="relative h-[300px] sm:h-[320px] rounded-3xl border-2 border-[#dfbe9b] bg-gradient-to-b from-[#fff7eb] via-[#fbead5] to-[#e9caa6] overflow-hidden select-none">
                  {/* Pet peeking happily above the table */}
                  <div className={`absolute top-2 left-1/2 -translate-x-1/2 z-10 pointer-events-none ${reactionClass}`}>
                    <PetSpriteArt
                      breed={pet}
                      equippedIds={equippedIds}
                      mood={mood}
                      growthStage={growthStage}
                      className="w-28 h-28 sm:w-32 sm:h-32"
                    />
                  </div>

                  {/* Wooden tabletop surface */}
                  <div className="absolute bottom-0 left-0 right-0 h-[56%] bg-gradient-to-b from-[#e4be93] to-[#c79563] border-t-4 border-[#ab7542]" />

                  {/* 3 Smoothly-shuffling Gift Boxes */}
                  {[0, 1, 2].map(cupId => {
                    const slotIndex = cupSlotMap[cupId];
                    const leftPct = SHELL_SLOTS[slotIndex];
                    const isLifted = liftedCups.includes(cupId);
                    const hasToy = cupId === toyCupIdx;
                    const isWrongPick = shellStep === 'result' && pickedCup === cupId && !hasToy;
                    const isRightPick = shellStep === 'result' && hasToy;
                    const transMs = difficulty === 'easy' ? 300 : difficulty === 'medium' ? 230 : 175;

                    return (
                      <div
                        key={cupId}
                        className="absolute bottom-14 -translate-x-1/2 w-24 h-28 flex items-end justify-center z-20"
                        style={{
                          left: `${leftPct}%`,
                          transition: `left ${transMs}ms ease-in-out`,
                        }}
                      >
                        {/* Toy underneath box */}
                        {hasToy && (
                          <div className="absolute bottom-2 text-4xl drop-shadow-md pointer-events-none">
                            {ROUND_TOYS[(shellRound - 1) % ROUND_TOYS.length]}
                          </div>
                        )}

                        {/* Clickable Gift Cup / Box */}
                        <button
                          type="button"
                          disabled={shellStep !== 'pick'}
                          onClick={() => handlePickCup(cupId)}
                          className={`relative w-20 h-22 sm:w-22 sm:h-24 rounded-t-3xl rounded-b-xl border-3 flex flex-col items-center justify-center shadow-lg transition-transform duration-300 ${
                            isRightPick
                              ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 border-emerald-800'
                              : isWrongPick
                              ? 'bg-gradient-to-b from-rose-300 to-rose-500 border-rose-800'
                              : 'bg-gradient-to-b from-[#ffb470] to-[#e67e3e] border-[#9e491b]'
                          } ${shellStep === 'pick' ? 'cursor-pointer hover:brightness-105 active:scale-95' : 'cursor-default'}`}
                          style={{
                            transform: isLifted ? 'translateY(-52px)' : 'translateY(0px)',
                          }}
                          aria-label={`Hộp số ${cupId + 1}`}
                        >
                          <div className="w-full h-3 bg-[#fff3d4]/80 rounded-sm absolute top-5" />
                          <div className="h-full w-3 bg-[#fff3d4]/80 rounded-sm" />
                          <span className="absolute -top-3 text-xl">🎀</span>
                        </button>
                      </div>
                    );
                  })}

                  {/* Particles */}
                  {particles.map(p => (
                    <span
                      key={p.id}
                      className="animate-pet-particle absolute z-30 pointer-events-none text-2xl -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                      {p.glyph}
                    </span>
                  ))}

                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1 rounded-full bg-white/92 border border-[#cfa77e] text-xs font-extrabold text-[#5c3d26] shadow-sm whitespace-nowrap max-w-[92%] truncate">
                    {shellStatus}
                  </div>
                </div>
              )}
            </>
          )}

          {phase === 'summary' && (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className={`px-4 py-1.5 rounded-full border-2 font-black text-sm shadow-sm ${rankMeta.className}`}>
                HẠNG {resultRank} · {rankMeta.title}
              </div>

              <div className={reactionClass}>
                <PetSpriteArt
                  breed={pet}
                  equippedIds={equippedIds}
                  mood={mood}
                  growthStage={growthStage}
                  className="w-32 h-32"
                />
              </div>

              <div>
                <p className="font-black text-base text-[#5c3d26]">{rankMeta.subtitle}</p>
                <p className="text-xs font-bold text-[#8a6544] mt-0.5 tabular-nums">
                  Mức độ hoàn thành: <span className="text-[#5c3d26]">{completionPct}%</span> · {rankMeta.multNote}
                </p>
              </div>

              {rewardInfo && resultRank !== 'F' && rewardInfo.rewarded ? (
                <div className="w-full grid grid-cols-2 gap-2 text-xs font-black">
                  <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-2.5">
                    🪙 +{rewardInfo.coins} Vàng
                  </div>
                  <div className="bg-sky-50 border border-sky-300 text-sky-900 rounded-2xl p-2.5">
                    ⭐ +{rewardInfo.xp} XP nông trại
                  </div>
                  <div className="bg-pink-50 border border-pink-300 text-pink-900 rounded-2xl p-2.5">
                    💖 +{rewardInfo.happinessGain} Độ vui
                  </div>
                  <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl p-2.5">
                    🤝 +{rewardInfo.friendlinessGain} Thân thiết
                  </div>
                  {(rewardInfo.petExpGain ?? 0) > 0 && (
                    <div className="col-span-2 bg-violet-50 border border-violet-300 text-violet-900 rounded-2xl p-2">
                      🐾 +{rewardInfo.petExpGain} XP thú cưng
                      {rewardInfo.petLeveledUp ? ` · Lên cấp ${rewardInfo.petNewLevel}! 🎉` : ''}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full bg-[#f8efe2] border border-[#dec4a4] rounded-2xl p-3 text-xs font-bold text-[#6e4b2e]">
                  {resultRank === 'F'
                    ? 'Lượt chơi này nhận 0 Vàng / 0 XP và KHÔNG bị trừ lượt thưởng hôm nay. Hãy chơi lại cùng bé nhé!'
                    : 'Hôm nay bạn đã hết 3 lượt nhận thưởng của trò này rồi, chơi vui tiếp cùng bé nhé!'}
                </div>
              )}

              <div className="w-full flex items-center gap-2.5 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onClose();
                  }}
                  className="flex-1 py-2.5 rounded-2xl border-2 border-[#c9a37d] bg-white hover:bg-[#fff6eb] text-[#5c3d26] font-black text-xs transition"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={startGame}
                  className="flex-1 py-2.5 rounded-2xl border-2 border-emerald-700 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-xs shadow-[0_3px_0_#065f46] active:translate-y-0.5 transition"
                >
                  {resultRank === 'F' ? 'Thử lại cùng bé' : 'Chơi lại'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
