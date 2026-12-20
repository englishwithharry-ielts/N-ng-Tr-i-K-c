import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { PetMiniGameId, PetGrowthStage } from '../types/game';
import { PetSpeciesConfig, PetMiniGameDifficulty, PetMiniGameRank } from '../data/petsConfig';
import { PetSpriteArt, PetMood } from './PetSpriteArt';
import { soundService } from '../services/sound';

interface MiniGameCompleteResult {
  rewarded: boolean;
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
    title: 'Vuốt Ve & Nựng Đúng Điểm',
    icon: '💖',
    subtitle: 'Chạm đúng nhịp vòng tròn thu nhỏ để đạt Perfect & Combo!',
  },
  nail_trim: {
    title: 'Cắt Móng & Chải Lông',
    icon: '✂️',
    subtitle: 'Thao tác khi bé bình tĩnh — tạm dừng ngay khi khung đỏ nháy!',
  },
  bath: {
    title: 'Tắm Bọt Xà Phòng Siêu Tốc',
    icon: '🫧',
    subtitle: 'Kỳ sạch mọi vết bẩn trong 25 giây & bấm bóng cầu vồng x2!',
  },
};

const DIFF_META: Record<PetMiniGameDifficulty, { label: string; multLabel: string; color: string }> = {
  easy: { label: 'Dễ', multLabel: 'x1.0 thưởng', color: 'bg-emerald-100 text-emerald-800 border-emerald-400' },
  medium: { label: 'Vừa', multLabel: 'x1.45 thưởng', color: 'bg-amber-100 text-amber-900 border-amber-400' },
  hard: { label: 'Khó', multLabel: 'x2.0 thưởng', color: 'bg-rose-100 text-rose-800 border-rose-400' },
};

interface FloatingFX {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface DirtSpot {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
}

interface RainbowBubble {
  id: number;
  x: number;
  y: number;
}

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
  const [fxList, setFxList] = useState<FloatingFX[]>([]);
  const fxIdRef = useRef(0);

  // Shared scoring
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [resultRank, setResultRank] = useState<PetMiniGameRank>('A');
  const [rewardInfo, setRewardInfo] = useState<MiniGameCompleteResult | null>(null);
  const completedRef = useRef(false);

  // === Game 1: Petting Rhythm ===
  const [petLives, setPetLives] = useState(3);
  const [petRound, setPetRound] = useState(0);
  const [spotPos, setSpotPos] = useState({ x: 50, y: 48 });
  const [ringScale, setRingScale] = useState(2.2); // shrinks 2.2 -> 0.55
  const petTotalRounds = difficulty === 'easy' ? 8 : difficulty === 'medium' ? 10 : 12;

  // === Game 2: Nail Trim Precision ===
  const [patience, setPatience] = useState(100);
  const [trimProgress, setTrimProgress] = useState(0);
  const [isFlinching, setIsFlinching] = useState(false);
  const [nailPos, setNailPos] = useState({ x: 46, y: 74 });
  const trimTarget = difficulty === 'easy' ? 8 : difficulty === 'medium' ? 11 : 14;

  // === Game 3: Bath Bubbles Action ===
  const [timeLeft, setTimeLeft] = useState(25);
  const [dirtSpots, setDirtSpots] = useState<DirtSpot[]>([]);
  const [bubbles, setBubbles] = useState<RainbowBubble[]>([]);
  const [x2Until, setX2Until] = useState(0);
  const bubbleIdRef = useRef(0);

  const pushFx = useCallback((x: number, y: number, text: string, color = '#e11d48') => {
    const id = ++fxIdRef.current;
    setFxList(prev => [...prev.slice(-8), { id, x, y, text, color }]);
    window.setTimeout(() => {
      setFxList(prev => prev.filter(item => item.id !== id));
    }, 650);
  }, []);

  const finishGame = useCallback(
    (finalScore: number, rank: PetMiniGameRank) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setResultRank(rank);
      setMood(rank === 'B' ? 'normal' : 'happy');
      const res = onComplete(gameId, difficulty, rank);
      setRewardInfo(res);
      setPhase('summary');
      try {
        soundService.playLevelUp();
      } catch {
        // ignore audio errors
      }
      if (rank === 'S' || rank === 'A') {
        try {
          confetti({
            particleCount: rank === 'S' ? 80 : 45,
            spread: 70,
            origin: { y: 0.55 },
            colors: ['#fbbf24', '#f472b6', '#86efac', '#7dd3fc'],
          });
        } catch {
          // ignore confetti errors
        }
      }
    },
    [difficulty, gameId, onComplete]
  );

  const startNewRoundSpot = useCallback(() => {
    setSpotPos({
      x: 28 + Math.random() * 44,
      y: 26 + Math.random() * 42,
    });
    setRingScale(2.3);
  }, []);

  const buildBathSpots = useCallback((diff: PetMiniGameDifficulty): DirtSpot[] => {
    const count = diff === 'easy' ? 7 : diff === 'medium' ? 10 : 13;
    const spots: DirtSpot[] = [];
    for (let i = 0; i < count; i++) {
      const hp = diff === 'hard' && i % 2 === 0 ? 3 : diff === 'medium' && i % 3 === 0 ? 2 : 1;
      spots.push({
        id: i + 1,
        x: 22 + Math.random() * 56,
        y: 24 + Math.random() * 50,
        hp,
        maxHp: hp,
      });
    }
    return spots;
  }, []);

  const startGame = (diff: PetMiniGameDifficulty = difficulty) => {
    setDifficulty(diff);
    completedRef.current = false;
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setRewardInfo(null);
    setFxList([]);
    setMood('normal');

    if (gameId === 'petting') {
      setPetLives(3);
      setPetRound(1);
      startNewRoundSpot();
    } else if (gameId === 'nail_trim') {
      setPatience(100);
      setTrimProgress(0);
      setIsFlinching(false);
      setNailPos({ x: 38 + Math.random() * 24, y: 60 + Math.random() * 18 });
    } else {
      setTimeLeft(25);
      setDirtSpots(buildBathSpots(diff));
      setBubbles([]);
      setX2Until(0);
    }

    setPhase('playing');
  };

  // === Game 1 Loop: Shrinking osu!-style rhythm ring ===
  useEffect(() => {
    if (phase !== 'playing' || gameId !== 'petting') return;
    const speed = difficulty === 'easy' ? 0.036 : difficulty === 'medium' ? 0.05 : 0.066;
    const timer = window.setInterval(() => {
      setRingScale(prev => {
        const next = prev - speed;
        if (next <= 0.45) {
          // Missed beat!
          setCombo(0);
          setMood('frown');
          window.setTimeout(() => setMood('normal'), 280);
          pushFx(spotPos.x, spotPos.y, 'Trễ nhịp!', '#dc2626');
          setPetLives(lives => {
            const left = lives - 1;
            if (left <= 0) {
              const rank: PetMiniGameRank = score >= 140 ? 'A' : 'B';
              window.setTimeout(() => finishGame(score, rank), 150);
            } else {
              setPetRound(r => {
                if (r >= petTotalRounds) {
                  const rank: PetMiniGameRank = score >= petTotalRounds * 22 ? 'S' : score >= petTotalRounds * 14 ? 'A' : 'B';
                  window.setTimeout(() => finishGame(score, rank), 150);
                  return r;
                }
                startNewRoundSpot();
                return r + 1;
              });
            }
            return left;
          });
          return 2.3;
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(timer);
  }, [phase, gameId, difficulty, petTotalRounds, pushFx, score, finishGame, spotPos.x, spotPos.y, startNewRoundSpot]);

  const handlePettingTap = (hitSpot: boolean) => {
    if (phase !== 'playing' || gameId !== 'petting') return;
    if (!hitSpot) {
      setCombo(0);
      setMood('startled');
      window.setTimeout(() => setMood('normal'), 260);
      pushFx(50, 50, 'Trượt!', '#dc2626');
      setPetLives(prev => {
        const left = prev - 1;
        if (left <= 0) {
          finishGame(score, score >= 120 ? 'A' : 'B');
        }
        return left;
      });
      return;
    }

    const dist = Math.abs(ringScale - 1.0);
    let gained = 10;
    let label = 'Good! +10';
    let color = '#0284c7';
    if (dist <= 0.28) {
      gained = 30;
      label = `Perfect! +${30 + combo * 4}`;
      color = '#db2777';
      setMood('happy');
      try {
        soundService.playHarvest();
      } catch {
        // ignore
      }
    } else if (dist <= 0.55) {
      gained = 18;
      label = `Great! +${18 + combo * 2}`;
      color = '#059669';
      setMood('happy');
    } else {
      gained = 10;
      label = 'Hơi sớm +10';
      color = '#d97706';
    }
    const nextCombo = combo + 1;
    const bonusScore = gained + combo * (dist <= 0.28 ? 4 : 2);
    const totalScore = score + bonusScore;
    setCombo(nextCombo);
    setMaxCombo(m => Math.max(m, nextCombo));
    setScore(totalScore);
    pushFx(spotPos.x, spotPos.y, label, color);
    window.setTimeout(() => setMood('normal'), 260);

    if (petRound >= petTotalRounds) {
      const perfectBar = petTotalRounds * 28;
      const rank: PetMiniGameRank =
        totalScore >= perfectBar ? 'S' : totalScore >= perfectBar * 0.6 ? 'A' : 'B';
      finishGame(totalScore, rank);
    } else {
      setPetRound(r => r + 1);
      startNewRoundSpot();
    }
  };

  // === Game 2 Loop: Nail trim patience + flinch ===
  useEffect(() => {
    if (phase !== 'playing' || gameId !== 'nail_trim') return;
    const drainPerTick = difficulty === 'easy' ? 0.5 : difficulty === 'medium' ? 0.72 : 0.95;
    const flinchChance = difficulty === 'easy' ? 0.08 : difficulty === 'medium' ? 0.12 : 0.16;

    const patienceTimer = window.setInterval(() => {
      setPatience(prev => {
        const next = Math.max(0, prev - drainPerTick);
        if (next <= 0) {
          const ratio = trimProgress / trimTarget;
          const rank: PetMiniGameRank = ratio >= 0.85 ? 'A' : 'B';
          window.setTimeout(() => finishGame(score, rank), 100);
        }
        return next;
      });
    }, 180);

    const flinchTimer = window.setInterval(() => {
      if (Math.random() < flinchChance) {
        setIsFlinching(true);
        setMood('frown');
        const duration = difficulty === 'easy' ? 1100 : difficulty === 'medium' ? 1300 : 1450;
        window.setTimeout(() => {
          setIsFlinching(false);
          setMood('normal');
          setNailPos({ x: 28 + Math.random() * 44, y: 48 + Math.random() * 30 });
        }, duration);
      }
    }, 1050);

    return () => {
      window.clearInterval(patienceTimer);
      window.clearInterval(flinchTimer);
    };
  }, [phase, gameId, difficulty, finishGame, score, trimProgress, trimTarget]);

  const handleTrimClick = () => {
    if (phase !== 'playing' || gameId !== 'nail_trim') return;
    if (isFlinching) {
      setCombo(0);
      setPatience(p => Math.max(0, p - 18));
      setMood('startled');
      pushFx(nailPos.x, nailPos.y, 'Giật mình! -18%', '#dc2626');
      try {
        soundService.playClick();
      } catch {
        // ignore
      }
      return;
    }

    const nextProg = trimProgress + 1;
    const nextCombo = combo + 1;
    const nextScore = score + 22 + combo * 3;
    setTrimProgress(nextProg);
    setCombo(nextCombo);
    setMaxCombo(m => Math.max(m, nextCombo));
    setScore(nextScore);
    setPatience(p => Math.min(100, p + 4));
    setMood('happy');
    pushFx(nailPos.x, nailPos.y, `Xinh! +${22 + combo * 3}`, '#059669');
    window.setTimeout(() => setMood('normal'), 200);
    setNailPos({ x: 26 + Math.random() * 48, y: 42 + Math.random() * 36 });

    if (nextProg >= trimTarget) {
      const rank: PetMiniGameRank = patience >= 55 ? 'S' : patience >= 30 ? 'A' : 'B';
      finishGame(nextScore, rank);
    }
  };

  // === Game 3 Loop: 25s Bath Scrub + Rainbow x2 bubbles ===
  useEffect(() => {
    if (phase !== 'playing' || gameId !== 'bath') return;

    const timer = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          const rank: PetMiniGameRank = dirtSpots.length === 0 ? 'S' : score >= 140 ? 'A' : 'B';
          window.setTimeout(() => finishGame(score, rank), 100);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const bubbleTimer = window.setInterval(() => {
      if (Math.random() < 0.55) {
        const id = ++bubbleIdRef.current;
        setBubbles(prev => [
          ...prev.slice(-3),
          { id, x: 18 + Math.random() * 64, y: 20 + Math.random() * 52 },
        ]);
        window.setTimeout(() => {
          setBubbles(prev => prev.filter(b => b.id !== id));
        }, 2800);
      }
    }, 2400);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(bubbleTimer);
    };
  }, [phase, gameId, dirtSpots.length, finishGame, score]);

  const isX2Active = Date.now() < x2Until;

  const handleScrubDirt = (spotId: number, x: number, y: number) => {
    if (phase !== 'playing' || gameId !== 'bath') return;
    const mult = Date.now() < x2Until ? 2 : 1;
    let remainingAfter = dirtSpots.length;
    setDirtSpots(prev => {
      const next = prev
        .map(s => (s.id === spotId ? { ...s, hp: s.hp - 1 } : s))
        .filter(s => s.hp > 0);
      remainingAfter = next.length;
      return next;
    });
    const pts = 20 * mult;
    const nextScore = score + pts;
    setScore(nextScore);
    setCombo(c => {
      const nc = c + 1;
      setMaxCombo(m => Math.max(m, nc));
      return nc;
    });
    setMood('bath_clean');
    pushFx(x, y, mult === 2 ? `x2! +${pts}` : `Sạch! +${pts}`, mult === 2 ? '#9333ea' : '#0284c7');
    try {
      soundService.playClick();
    } catch {
      // ignore
    }

    if (remainingAfter === 0) {
      const bonus = timeLeft * 8;
      const total = nextScore + bonus;
      const rank: PetMiniGameRank = timeLeft >= 10 ? 'S' : timeLeft >= 5 ? 'A' : 'B';
      finishGame(total, rank);
    }
  };

  const handlePopRainbowBubble = (bubble: RainbowBubble) => {
    setBubbles(prev => prev.filter(b => b.id !== bubble.id));
    setX2Until(Date.now() + 5000);
    setScore(s => s + 35);
    pushFx(bubble.x, bubble.y, 'Cầu vồng x2! (5s)', '#db2777');
    try {
      soundService.playHarvest();
    } catch {
      // ignore
    }
  };

  const meta = GAME_META[gameId];

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#4e3828]/55 backdrop-blur-[3px] flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[96dvh] bg-[#fffaf2] border-[3px] border-[#c69f7b] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-2.5 bg-[#f7e7d3] border-b-2 border-[#dfc2a4] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl shrink-0">{meta.icon}</span>
            <div className="min-w-0">
              <h3 className="font-black text-[#64422a] text-sm sm:text-base truncate">{meta.title}</h3>
              <p className="text-[11px] font-semibold text-[#8c6747] truncate">
                Cùng bé {pet.shortName} · Còn {remainingPlays} lượt thưởng hôm nay
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border-2 border-[#d4b08c] text-[#7a543e] font-black hover:bg-[#fee2e2] whitespace-nowrap shrink-0"
            aria-label="Đóng mini-game"
          >
            ✕
          </button>
        </div>

        {/* INTRO: Difficulty Selector */}
        {phase === 'intro' && (
          <div className="p-4 sm:p-5 flex flex-col items-center gap-3 overflow-y-auto">
            <div className="w-32 h-32 rounded-full bg-gradient-to-b from-[#fef4e6] to-[#f4e0c8] border-2 border-[#e0c2a2] flex items-center justify-center">
              <PetSpriteArt breed={pet} equippedIds={equippedIds} growthStage={growthStage} mood="happy" width={116} height={108} />
            </div>
            <p className="text-center text-xs sm:text-sm font-semibold text-[#7a543e] max-w-md leading-relaxed">
              {meta.subtitle}
            </p>
            <div className="grid grid-cols-3 gap-2.5 w-full max-w-md">
              {(['easy', 'medium', 'hard'] as PetMiniGameDifficulty[]).map(diff => {
                const dm = DIFF_META[diff];
                const active = difficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`rounded-2xl p-2.5 border-2 text-center transition ${
                      active
                        ? `${dm.color} scale-[1.03] shadow-sm`
                        : 'bg-white border-[#e4ccb2] text-[#7a543e] hover:bg-[#fff6eb]'
                    }`}
                  >
                    <div className="font-black text-sm">{dm.label}</div>
                    <div className="text-[10px] font-bold opacity-85">{dm.multLabel}</div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => startGame(difficulty)}
              className="mt-1 px-8 py-2.5 rounded-2xl bg-[#f08b7e] hover:bg-[#e57365] text-white font-black text-sm border-2 border-[#c25b4e] shadow-[0_3px_0_#c25b4e] active:translate-y-0.5 whitespace-nowrap shrink-0"
            >
              ▶ Bắt đầu chơi
            </button>
          </div>
        )}

        {/* PLAYING STAGE */}
        {phase === 'playing' && (
          <div className="p-3 flex flex-col gap-2.5 flex-1 min-h-0">
            {/* Compact HUD */}
            <div className="flex items-center justify-between gap-2 text-xs font-black text-[#64422a] bg-[#f8ecdc] px-3 py-1.5 rounded-xl border border-[#e3c8ab]">
              <span className="tabular-nums">⭐ {score}</span>
              <span className="tabular-nums text-pink-700">🔥 Combo {combo}</span>
              {gameId === 'petting' && (
                <span className="tabular-nums">
                  {Array.from({ length: 3 }).map((_, idx) => (idx < petLives ? '❤️' : '🤍'))} · {petRound}/{petTotalRounds}
                </span>
              )}
              {gameId === 'nail_trim' && (
                <span className="tabular-nums">
                  ✂️ {trimProgress}/{trimTarget} · {Math.round(patience)}%
                </span>
              )}
              {gameId === 'bath' && (
                <span className={`tabular-nums ${timeLeft <= 7 ? 'text-rose-600' : ''}`}>
                  ⏱️ {timeLeft}s · Bẩn: {dirtSpots.length}
                  {isX2Active ? ' · x2!' : ''}
                </span>
              )}
            </div>

            {gameId === 'nail_trim' && (
              <div className="w-full h-2.5 rounded-full bg-[#e8d2ba] overflow-hidden border border-[#d4b08c]">
                <div
                  className={`h-full transition-all duration-150 ${
                    isFlinching ? 'bg-rose-500' : patience > 45 ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${patience}%` }}
                />
              </div>
            )}

            {/* Interactive Canvas */}
            <div
              className={`relative w-full h-[260px] sm:h-[300px] rounded-2xl border-2 overflow-hidden select-none touch-none transition-colors duration-150 ${
                gameId === 'nail_trim' && isFlinching
                  ? 'bg-rose-100/90 border-rose-500 ring-4 ring-rose-300/60'
                  : 'bg-gradient-to-b from-[#fff4e4] via-[#fcecd7] to-[#e9cfb2] border-[#d6b28d]'
              }`}
              onClick={() => {
                if (gameId === 'petting') handlePettingTap(false);
              }}
            >
              {/* Soft rug under pet */}
              <div className="absolute left-1/2 bottom-4 -translate-x-1/2 w-56 h-12 rounded-full bg-[#f3d1d1]/75 border-2 border-[#e0b2b2]" />

              {/* Center Pet */}
              <div className="absolute left-1/2 bottom-6 -translate-x-1/2 pointer-events-none">
                <PetSpriteArt
                  breed={pet}
                  equippedIds={equippedIds}
                  growthStage={growthStage}
                  mood={mood}
                  width={180}
                  height={166}
                />
              </div>

              {/* Game 1: Rhythm Target */}
              {gameId === 'petting' && (
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    handlePettingTap(true);
                  }}
                  style={{ left: `${spotPos.x}%`, top: `${spotPos.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center rounded-full"
                  aria-label="Chạm đúng nhịp"
                >
                  <span
                    className="absolute inset-0 rounded-full border-[4px] border-pink-500 pointer-events-none"
                    style={{ transform: `scale(${ringScale})` }}
                  />
                  <span className="w-12 h-12 rounded-full bg-white/90 border-[3px] border-amber-400 shadow-md flex items-center justify-center text-xl">
                    💖
                  </span>
                </button>
              )}

              {/* Game 2: Nail Trim Spot & Warning */}
              {gameId === 'nail_trim' && (
                <>
                  {isFlinching && (
                    <div className="absolute top-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-rose-600 text-white font-black text-xs shadow whitespace-nowrap">
                      ⚠️ Bé đang giật mình! Khoan bấm!
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      handleTrimClick();
                    }}
                    style={{ left: `${nailPos.x}%`, top: `${nailPos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-[3px] flex items-center justify-center text-2xl shadow-md transition active:scale-90 ${
                      isFlinching
                        ? 'bg-rose-200 border-rose-600 animate-pulse'
                        : 'bg-emerald-100 border-emerald-500 hover:scale-105'
                    }`}
                    aria-label="Cắt móng / chải lông"
                  >
                    {isFlinching ? '✋' : '✂️'}
                  </button>
                </>
              )}

              {/* Game 3: Dirt spots + Rainbow x2 bubbles */}
              {gameId === 'bath' && (
                <>
                  {dirtSpots.map(spot => (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        handleScrubDirt(spot.id, spot.x, spot.y);
                      }}
                      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#8d6748]/85 border-2 border-[#5c4028] text-white font-black text-xs flex items-center justify-center shadow hover:scale-110 active:scale-90 transition"
                      aria-label="Kỳ vết bẩn"
                    >
                      {spot.hp > 1 ? `x${spot.hp}` : '🧽'}
                    </button>
                  ))}
                  {bubbles.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        handlePopRainbowBubble(b);
                      }}
                      style={{ left: `${b.x}%`, top: `${b.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-pink-300 via-yellow-200 to-sky-300 border-2 border-white shadow-lg flex items-center justify-center text-sm font-black text-purple-900 animate-bounce"
                      aria-label="Bóng cầu vồng x2"
                    >
                      x2
                    </button>
                  ))}
                </>
              )}

              {/* Floating Score FX */}
              {fxList.map(fx => (
                <div
                  key={fx.id}
                  style={{ left: `${fx.x}%`, top: `${fx.y}%`, color: fx.color }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 font-black text-xs sm:text-sm pointer-events-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.95)] whitespace-nowrap animate-bounce"
                >
                  {fx.text}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUMMARY */}
        {phase === 'summary' && (
          <div className="p-5 flex flex-col items-center gap-3 text-center">
            <div
              className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center shadow-md ${
                resultRank === 'S'
                  ? 'bg-amber-100 border-amber-500 text-amber-900'
                  : resultRank === 'A'
                  ? 'bg-sky-100 border-sky-500 text-sky-900'
                  : 'bg-stone-100 border-stone-400 text-stone-800'
              }`}
            >
              <span className="text-[10px] font-black uppercase">Hạng</span>
              <span className="text-4xl font-black leading-none">{resultRank}</span>
            </div>

            <div className="text-base font-black text-[#64422a]">
              {resultRank === 'S'
                ? 'Xuất sắc! Bé mê tít bạn luôn!'
                : resultRank === 'A'
                ? 'Làm tốt lắm! Bé rất vui vẻ!'
                : 'Cố thêm chút nữa lần sau nhé!'}
            </div>

            <div className="flex items-center gap-3 text-xs font-black text-[#7a543e] bg-[#f7e9d8] px-4 py-1.5 rounded-xl border border-[#e0c3a5] tabular-nums">
              <span>⭐ {score} điểm</span>
              <span>🔥 Max Combo {maxCombo}</span>
              <span>{DIFF_META[difficulty].label}</span>
            </div>

            {rewardInfo?.rewarded ? (
              <div className="w-full max-w-md space-y-2">
                {rewardInfo.petLeveledUp && rewardInfo.petNewLevel && (
                  <div className="bg-gradient-to-r from-pink-100 via-amber-100 to-pink-100 border-2 border-amber-400 rounded-2xl px-3 py-2 text-xs font-black text-amber-900">
                    🎉 Bé {pet.shortName} đã lên cấp Lv.{rewardInfo.petNewLevel}! Kỹ năng nội tại mạnh hơn rồi!
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-black">
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-2 text-amber-900 tabular-nums">
                    +{rewardInfo.coins} 🪙
                  </div>
                  <div className="bg-sky-50 border border-sky-300 rounded-xl p-2 text-sky-900 tabular-nums">
                    +{rewardInfo.xp} XP
                  </div>
                  <div className="bg-violet-50 border border-violet-300 rounded-xl p-2 text-violet-900 tabular-nums">
                    +{rewardInfo.petExpGain ?? 0} XP bé
                  </div>
                  <div className="bg-pink-50 border border-pink-300 rounded-xl p-2 text-pink-900 tabular-nums">
                    +{rewardInfo.friendlinessGain} ❤️
                  </div>
                  <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-2 text-emerald-900 tabular-nums">
                    +{rewardInfo.happinessGain} 😊
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                Hôm nay đã hết lượt nhận thưởng trò này (vẫn chơi thư giãn thoải mái!)
              </p>
            )}

            <div className="flex items-center gap-2.5 mt-1">
              <button
                type="button"
                onClick={() => startGame(difficulty)}
                className="px-5 py-2 rounded-2xl bg-[#f08b7e] hover:bg-[#e57365] text-white font-black text-xs sm:text-sm border-2 border-[#c25b4e] whitespace-nowrap shrink-0"
              >
                🔄 Chơi lại
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-2xl bg-white hover:bg-[#fdf1e2] text-[#64422a] font-black text-xs sm:text-sm border-2 border-[#d4b08c] whitespace-nowrap shrink-0"
              >
                Về phòng
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
