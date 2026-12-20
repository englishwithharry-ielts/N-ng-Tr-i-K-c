import React, { useEffect, useRef, useState } from 'react';
import {
  ProcessingRecipe,
  RecipeStepConfig,
  StepStarRating,
} from '../types/game';
import { soundService } from '../services/sound';

export interface FactoryMiniGameProps {
  recipe: ProcessingRecipe;
  step: RecipeStepConfig;
  stepIndex: number;
  totalSteps: number;
  onComplete: (stars: StepStarRating) => void;
}

const STAR_LABELS: Record<StepStarRating, { text: string; cls: string }> = {
  3: { text: 'Hoàn hảo!', cls: 'bg-amber-100 border-amber-500 text-amber-900' },
  2: { text: 'Tốt!', cls: 'bg-emerald-100 border-emerald-500 text-emerald-900' },
  1: { text: 'Đạt!', cls: 'bg-sky-100 border-sky-400 text-sky-900' },
};

const StarsRow: React.FC<{ stars: StepStarRating }> = ({ stars }) => (
  <span className="inline-flex items-center gap-0.5 text-lg leading-none" aria-label={`${stars} sao`}>
    {[1, 2, 3].map(n => (
      <span key={n} className={n <= stars ? 'opacity-100 scale-105' : 'opacity-25 grayscale'}>
        ⭐
      </span>
    ))}
  </span>
);

/** Reusable result banner shown briefly when a mini-game finishes */
const ResultBanner: React.FC<{ stars: StepStarRating; detail?: string }> = ({ stars, detail }) => {
  const meta = STAR_LABELS[stars];
  return (
    <div className={`py-2.5 px-4 rounded-2xl border-2 font-black text-sm flex items-center justify-center gap-2 animate-fade-in ${meta.cls}`}>
      <StarsRow stars={stars} />
      <span>{detail || meta.text}</span>
    </div>
  );
};

// ============================================================================
// 1. CIRCULAR STIR (Nhào bột / Đánh kem / Khuấy nồi / Nghiền mịn)
// ============================================================================
const StirMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const [pct, setPct] = useState(0);
  const [angle, setAngle] = useState(0);
  const [active, setActive] = useState(false);
  const [puffs, setPuffs] = useState<Array<{ id: number; x: number; y: number; emoji: string }>>([]);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);

  const bowlRef = useRef<HTMLDivElement>(null);
  const prevAngleRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const progressRef = useRef(0);
  const lastSoundRef = useRef(0);

  const isJam = recipe.id.includes('jam');
  const isSoup = recipe.id.includes('soup');
  const isPowder = recipe.id.includes('powder');
  const batterColor = isJam
    ? '#dc2626'
    : isSoup
    ? '#f59e0b'
    : isPowder
    ? '#d6b48a'
    : '#fef3c7';
  const speckEmoji = isJam ? '🫧' : isSoup ? '💨' : '✨';

  const spawnPuff = (emoji: string) => {
    const id = Date.now() + Math.random();
    const rad = Math.random() * Math.PI * 2;
    const dist = 42 + Math.random() * 28;
    setPuffs(prev => [...prev.slice(-7), { id, x: Math.cos(rad) * dist, y: Math.sin(rad) * dist, emoji }]);
    window.setTimeout(() => setPuffs(prev => prev.filter(p => p.id !== id)), 450);
  };

  const addProgress = (delta: number) => {
    if (finishedRef.current) return;
    if (startTimeRef.current === null) startTimeRef.current = Date.now();
    progressRef.current = Math.min(100, progressRef.current + delta);
    setPct(progressRef.current);

    const now = Date.now();
    if (now - lastSoundRef.current > 180) {
      lastSoundRef.current = now;
      soundService.playClick();
      spawnPuff(speckEmoji);
    }

    if (progressRef.current >= 100) {
      finishedRef.current = true;
      const elapsedSec = (Date.now() - (startTimeRef.current ?? Date.now())) / 1000;
      const stars: StepStarRating = elapsedSec <= 6 ? 3 : elapsedSec <= 9.5 ? 2 : 1;
      setDoneStars(stars);
      soundService.playHarvest();
      window.setTimeout(() => onDone(stars, stars === 3 ? 'Mịn bông hoàn hảo!' : undefined), 650);
    }
  };

  const handlePointer = (clientX: number, clientY: number) => {
    const el = bowlRef.current;
    if (!el || finishedRef.current) return;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    if (Math.hypot(dx, dy) < 12) return;
    const cur = Math.atan2(dy, dx);
    if (prevAngleRef.current !== null) {
      let diff = cur - prevAngleRef.current;
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      const absDiff = Math.abs(diff);
      if (absDiff > 0.04 && absDiff < 1.2) {
        setAngle(a => a + (diff * 180) / Math.PI);
        addProgress(absDiff * 9.5);
      }
    }
    prevAngleRef.current = cur;
  };

  return (
    <div className="space-y-3 text-center">
      <div
        ref={bowlRef}
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setActive(true);
          prevAngleRef.current = null;
          handlePointer(e.clientX, e.clientY);
          addProgress(5);
        }}
        onPointerMove={e => {
          if (!active) return;
          handlePointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          setActive(false);
          prevAngleRef.current = null;
        }}
        onPointerCancel={() => {
          setActive(false);
          prevAngleRef.current = null;
        }}
        className="relative mx-auto w-48 h-48 rounded-full bg-gradient-to-b from-amber-100 to-orange-200 border-4 border-amber-800 shadow-inner flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing"
      >
        {/* Dashed guide ring */}
        <svg viewBox="0 0 180 180" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="90" cy="90" r="70" fill="none" stroke="#b45309" strokeWidth="2.5" strokeDasharray="8 8" opacity="0.5" />
          {/* Rotating swirl batter */}
          <g transform={`translate(90 90) rotate(${angle})`}>
            <circle r="54" fill={batterColor} stroke="#a16207" strokeWidth="2.5" />
            <path d="M-30,-8 Q0,-34 26,-10 Q34,18 4,28 Q-24,24 -30,-8 Z" fill="#ffffff" opacity="0.32" />
            <path d="M-18,0 C-18,-18 18,-18 18,0 C18,12 0,18 0,10" fill="none" stroke="#b45309" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            {/* Whisk / spoon handle */}
            <g transform="translate(26, -24)">
              <circle r="9" fill="#92400e" />
              <line x1="0" y1="0" x2="26" y2="-26" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
            </g>
          </g>
        </svg>

        <div className="relative z-10 pointer-events-none">
          <span className="text-3xl drop-shadow">{recipe.icon}</span>
          <div className="text-xs font-black text-amber-950 tabular-nums">{Math.round(pct)}%</div>
        </div>

        {puffs.map(p => (
          <span
            key={p.id}
            className="absolute text-lg pointer-events-none animate-ping"
            style={{ transform: `translate(${p.x}px, ${p.y}px)` }}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-black text-orange-900">
          <span>Độ mịn</span>
          <span className="tabular-nums">{Math.round(pct)}%</span>
        </div>
        <div className="h-3.5 bg-orange-100 rounded-full overflow-hidden border-2 border-orange-300">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-100"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Mịn bông hoàn hảo!' : undefined} />
      ) : (
        <p className="text-[11px] font-bold text-orange-800">
          Vẽ vòng tròn quanh tô bằng chuột hoặc ngón tay 🔄
        </p>
      )}
    </div>
  );
};

// ============================================================================
// 2. TAP PLACEMENT (Tạo hình / Rắc topping)
// ============================================================================
const PLACE_SLOTS = [
  { id: 0, x: 50, y: 27 },
  { id: 1, x: 72, y: 40 },
  { id: 2, x: 66, y: 66 },
  { id: 3, x: 34, y: 66 },
  { id: 4, x: 28, y: 40 },
  { id: 5, x: 50, y: 50 },
];

const PlaceMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const [placed, setPlaced] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const startRef = useRef(Date.now());
  const finishedRef = useRef(false);

  const toppingEmoji = recipe.id.includes('pizza')
    ? '🍅'
    : recipe.id.includes('pumpkin')
    ? '🎃'
    : recipe.id.includes('corn')
    ? '🌽'
    : recipe.id.includes('cookie')
    ? '🍫'
    : '🍓';

  const handleTapSlot = (id: number) => {
    if (finishedRef.current || placed.includes(id)) return;
    soundService.playPlant();
    const next = [...placed, id];
    setPlaced(next);
    if (next.length >= PLACE_SLOTS.length) {
      finishedRef.current = true;
      const elapsedSec = (Date.now() - startRef.current) / 1000;
      const stars: StepStarRating = misses === 0 && elapsedSec <= 6.5 ? 3 : misses <= 2 ? 2 : 1;
      setDoneStars(stars);
      soundService.playHarvest();
      window.setTimeout(() => onDone(stars, stars === 3 ? 'Trang trí đẹp mắt!' : undefined), 650);
    }
  };

  return (
    <div className="space-y-3 text-center">
      <div
        onPointerDown={e => {
          if (e.target === e.currentTarget && !finishedRef.current) {
            setMisses(m => m + 1);
          }
        }}
        className="relative mx-auto w-52 h-52 rounded-full bg-gradient-to-b from-amber-200 to-amber-300 border-4 border-amber-700 shadow-inner select-none touch-none"
      >
        <div className="absolute inset-3 rounded-full bg-gradient-to-b from-[#fffbeb] to-[#fde68a] border-2 border-amber-500/50 pointer-events-none" />
        {PLACE_SLOTS.map(slot => {
          const isDone = placed.includes(slot.id);
          return (
            <button
              key={slot.id}
              type="button"
              onPointerDown={e => {
                e.stopPropagation();
                handleTapSlot(slot.id);
              }}
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                isDone
                  ? 'bg-emerald-100 border-2 border-emerald-500 scale-110 shadow'
                  : 'bg-white/75 border-2 border-dashed border-rose-500 hover:scale-105 animate-pulse'
              }`}
              aria-label={`Đặt topping ${slot.id + 1}`}
            >
              <span className={`text-2xl leading-none ${isDone ? 'opacity-100' : 'opacity-25'}`}>
                {toppingEmoji}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-between text-[11px] font-black text-orange-900">
        <span>Đã đặt: {placed.length}/{PLACE_SLOTS.length}</span>
        {misses > 0 && <span className="text-rose-700">Lệch: {misses}</span>}
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Trang trí đẹp mắt!' : undefined} />
      ) : (
        <p className="text-[11px] font-bold text-orange-800">
          Chạm vào từng vòng tròn nhấp nháy để xếp {toppingEmoji} đều mặt bánh
        </p>
      )}
    </div>
  );
};

// ============================================================================
// 3. OVEN TIMING (Nướng lò / Chiên vàng / Đun cô đặc)
// ============================================================================
const OvenMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const [needle, setNeedle] = useState(10);
  const [locked, setLocked] = useState(false);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const [resultNote, setResultNote] = useState<string | undefined>(undefined);
  const [sparkles, setSparkles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const posRef = useRef(10);
  const dirRef = useRef(1);
  const lastTsRef = useRef<number | null>(null);

  const GOLD_MIN = 44;
  const GOLD_MAX = 64;
  const OK_MIN = 30;
  const OK_MAX = 78;

  useEffect(() => {
    if (locked) return;
    let raf = 0;
    lastTsRef.current = null;
    const speed = 78;
    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;
      let next = posRef.current + dirRef.current * speed * dt;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      posRef.current = next;
      setNeedle(next);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [locked]);

  const handlePullOut = () => {
    if (locked) return;
    setLocked(true);
    const v = posRef.current;
    let stars: StepStarRating = 1;
    let note = v > OK_MAX ? 'Hơi xém nhẹ!' : 'Chưa thật giòn';
    if (v >= GOLD_MIN && v <= GOLD_MAX) {
      stars = 3;
      note = 'Golden Crispy! ✨';
      soundService.playDing();
      soundService.playHarvest();
      setSparkles(
        Array.from({ length: 8 }, (_, i) => ({
          id: i,
          x: Math.cos((i / 8) * Math.PI * 2) * 52,
          y: Math.sin((i / 8) * Math.PI * 2) * 34,
        }))
      );
    } else if (v >= OK_MIN && v <= OK_MAX) {
      stars = 2;
      note = 'Chín vàng vừa!';
      soundService.playCoin();
    } else {
      soundService.playClick();
    }
    setDoneStars(stars);
    setResultNote(note);
    window.setTimeout(() => onDone(stars, note), 900);
  };

  const ovenGlow =
    needle >= GOLD_MIN && needle <= GOLD_MAX
      ? 'from-amber-200 via-yellow-300 to-orange-300'
      : needle > OK_MAX
      ? 'from-orange-300 via-rose-400 to-red-500'
      : 'from-sky-100 via-amber-100 to-orange-200';

  return (
    <div className="space-y-4 text-center">
      {/* Cozy Oven Window */}
      <div className={`relative mx-auto w-48 h-28 rounded-2xl bg-gradient-to-b ${ovenGlow} border-4 border-stone-800 shadow-inner flex items-center justify-center transition-colors`}>
        <span className={`text-5xl drop-shadow ${doneStars === 3 ? 'scale-110 transition-transform' : ''}`}>
          {recipe.icon}
        </span>
        <div className="absolute inset-x-3 bottom-2 h-1.5 rounded-full bg-stone-800/40" />
        {sparkles.map(sp => (
          <span
            key={sp.id}
            className="absolute text-xl pointer-events-none animate-ping"
            style={{ transform: `translate(${sp.x}px, ${sp.y}px)` }}
          >
            ✨
          </span>
        ))}
      </div>

      {/* Heat Gauge */}
      <div className="relative h-12 rounded-2xl bg-gradient-to-r from-sky-300 via-amber-200 to-red-500 border-3 border-orange-950 overflow-hidden shadow-inner">
        <div
          className="absolute top-0 bottom-0 bg-emerald-400/55 border-x border-white/80"
          style={{ left: `${OK_MIN}%`, width: `${OK_MAX - OK_MIN}%` }}
        />
        <div
          className="absolute top-0 bottom-0 bg-amber-400/95 border-x-2 border-white flex items-center justify-center"
          style={{ left: `${GOLD_MIN}%`, width: `${GOLD_MAX - GOLD_MIN}%` }}
        >
          <span className="text-[9.5px] font-black text-amber-950">Vàng</span>
        </div>
        <div
          className="absolute top-0 bottom-0 w-1.5 -ml-[3px] bg-white border border-stone-950 shadow-md"
          style={{ left: `${needle}%` }}
        >
          <div className="w-3.5 h-3.5 -ml-[4px] -mt-1.5 rounded-full bg-stone-950 border-2 border-white" />
        </div>
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={resultNote} />
      ) : (
        <button
          type="button"
          onClick={handlePullOut}
          className="w-full py-3 rounded-2xl bg-gradient-to-b from-amber-500 to-orange-600 hover:brightness-105 text-white font-black text-sm border-2 border-orange-950 shadow-[0_3px_0_#431407] active:translate-y-0.5 cursor-pointer"
        >
          Lấy bánh ra! 🔥
        </button>
      )}
    </div>
  );
};

// ============================================================================
// 4. SWIPE SLICE (Rửa & Thái trái cây — Fruit Ninja style nhẹ nhàng)
// ============================================================================
interface SliceTarget {
  id: number;
  emoji: string;
  x: number; // %
  y: number; // %
  sliced: boolean;
}

const SliceMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const fruitEmoji = recipe.ingredients[0]?.icon || recipe.icon;
  const [items, setItems] = useState<SliceTarget[]>(() => [
    { id: 0, emoji: fruitEmoji, x: 20, y: 58, sliced: false },
    { id: 1, emoji: fruitEmoji, x: 42, y: 34, sliced: false },
    { id: 2, emoji: fruitEmoji, x: 64, y: 60, sliced: false },
    { id: 3, emoji: fruitEmoji, x: 82, y: 38, sliced: false },
    { id: 4, emoji: fruitEmoji, x: 30, y: 74, sliced: false },
    { id: 5, emoji: fruitEmoji, x: 56, y: 26, sliced: false },
  ]);
  const [trail, setTrail] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const [drops, setDrops] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const [timeLeft, setTimeLeft] = useState(8);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const swipingRef = useRef(false);
  const finishedRef = useRef(false);

  const slicedCount = items.filter(i => i.sliced).length;

  const finish = (count: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const stars: StepStarRating = count >= items.length ? 3 : count >= 4 ? 2 : 1;
    setDoneStars(stars);
    soundService.playHarvest();
    window.setTimeout(() => onDone(stars, stars === 3 ? 'Cắt chuẩn không sót quả!' : undefined), 700);
  };

  useEffect(() => {
    if (finishedRef.current) return;
    if (slicedCount >= items.length) {
      finish(slicedCount);
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          window.clearInterval(id);
          finish(slicedCount);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [slicedCount, items.length]);

  const checkHit = (clientX: number, clientY: number) => {
    const el = boardRef.current;
    if (!el || finishedRef.current) return;
    const rect = el.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * 100;
    const py = ((clientY - rect.top) / rect.height) * 100;
    const tid = Date.now() + Math.random();
    setTrail(prev => [...prev.slice(-8), { x: px, y: py, id: tid }]);
    window.setTimeout(() => setTrail(prev => prev.filter(p => p.id !== tid)), 220);

    setItems(prev => {
      let hit = false;
      const next = prev.map(item => {
        if (!item.sliced && Math.hypot(item.x - px, item.y - py) < 15) {
          hit = true;
          const did = Date.now() + Math.random();
          setDrops(d => [...d.slice(-6), { x: item.x, y: item.y, id: did }]);
          window.setTimeout(() => setDrops(d => d.filter(x => x.id !== did)), 450);
          return { ...item, sliced: true };
        }
        return item;
      });
      if (hit) soundService.playSlice();
      return next;
    });
  };

  return (
    <div className="space-y-3 text-center">
      <div
        ref={boardRef}
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          swipingRef.current = true;
          checkHit(e.clientX, e.clientY);
        }}
        onPointerMove={e => {
          if (!swipingRef.current) return;
          checkHit(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          swipingRef.current = false;
        }}
        onPointerCancel={() => {
          swipingRef.current = false;
        }}
        className="relative mx-auto w-full h-48 rounded-2xl bg-gradient-to-b from-amber-100 to-amber-200 border-4 border-amber-800 shadow-inner overflow-hidden touch-none select-none cursor-crosshair"
      >
        {/* Wood grain lines */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[repeating-linear-gradient(90deg,#92400e_0_2px,transparent_2px_28px)]" />

        {/* Blade trail */}
        {trail.map(pt => (
          <span
            key={pt.id}
            style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
            className="absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_#fff] pointer-events-none"
          />
        ))}

        {/* Fruit targets */}
        {items.map(item => (
          <div
            key={item.id}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-200"
          >
            {item.sliced ? (
              <div className="flex items-center gap-1 opacity-75 scale-90">
                <span className="text-2xl -rotate-12 inline-block">{item.emoji}</span>
                <span className="text-2xl rotate-12 inline-block">{item.emoji}</span>
              </div>
            ) : (
              <span className="text-4xl drop-shadow-md inline-block animate-bounce">{item.emoji}</span>
            )}
          </div>
        ))}

        {drops.map(d => (
          <span
            key={d.id}
            style={{ left: `${d.x}%`, top: `${d.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-lg pointer-events-none animate-ping"
          >
            💦
          </span>
        ))}
      </div>

      <div className="flex justify-between text-[11px] font-black text-orange-900">
        <span>Đã cắt: {slicedCount}/{items.length}</span>
        <span className="tabular-nums">Còn: {timeLeft}s</span>
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Cắt chuẩn không sót quả!' : undefined} />
      ) : (
        <p className="text-[11px] font-bold text-orange-800">
          Vuốt ngang (hoặc chạm) để cắt đôi hết {items.length} quả {fruitEmoji}
        </p>
      )}
    </div>
  );
};

// ============================================================================
// 5. HOLD TO FILL (Ép / Xay / Rót nước đúng vạch xanh)
// ============================================================================
const FillMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const [fill, setFill] = useState(0);
  const [holding, setHolding] = useState(false);
  const [locked, setLocked] = useState(false);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const [note, setNote] = useState<string | undefined>(undefined);
  const fillRef = useRef(0);
  const lastSoundRef = useRef(0);

  const TARGET_MIN = 68;
  const TARGET_MAX = 86;

  const liquidColor = recipe.id.includes('watermelon')
    ? 'from-rose-400 to-rose-600'
    : recipe.id.includes('strawberry')
    ? 'from-pink-300 to-rose-500'
    : recipe.id.includes('pineapple')
    ? 'from-yellow-200 to-amber-400'
    : recipe.id.includes('lavender')
    ? 'from-violet-300 to-purple-500'
    : recipe.id.includes('green_tea') || recipe.id.includes('green_milk')
    ? 'from-emerald-300 to-green-600'
    : recipe.id.includes('coffee')
    ? 'from-amber-700 to-stone-900'
    : 'from-orange-300 to-orange-500';

  const evaluate = (val: number) => {
    if (locked) return;
    setHolding(false);
    setLocked(true);
    let stars: StepStarRating = 1;
    let label = val > 95 ? 'Bị tràn ly!' : 'Hơi ít nước';
    if (val >= TARGET_MIN && val <= TARGET_MAX) {
      stars = 3;
      label = 'Vừa vặn hoàn hảo! 💧';
      soundService.playHarvest();
    } else if (val >= TARGET_MIN - 14 && val <= 94) {
      stars = 2;
      label = 'Gần đúng vạch!';
      soundService.playCoin();
    } else {
      soundService.playClick();
    }
    setDoneStars(stars);
    setNote(label);
    window.setTimeout(() => onDone(stars, label), 800);
  };

  useEffect(() => {
    if (!holding || locked) return;
    const id = window.setInterval(() => {
      fillRef.current = Math.min(100, fillRef.current + 2.5);
      setFill(fillRef.current);
      const now = Date.now();
      if (now - lastSoundRef.current > 240) {
        lastSoundRef.current = now;
        soundService.playPour();
      }
      if (fillRef.current >= 100) {
        window.clearInterval(id);
        evaluate(100);
      }
    }, 45);
    return () => window.clearInterval(id);
  }, [holding, locked]);

  return (
    <div className="space-y-4 text-center">
      <div className="relative mx-auto w-28 h-44 rounded-b-3xl rounded-t-xl border-4 border-sky-900 bg-sky-50 overflow-hidden shadow-inner">
        {/* Green target band */}
        <div
          className="absolute inset-x-0 bg-emerald-400/35 border-y-2 border-dashed border-emerald-600 z-10 pointer-events-none flex items-center justify-center"
          style={{ bottom: `${TARGET_MIN}%`, height: `${TARGET_MAX - TARGET_MIN}%` }}
        >
          <span className="text-[9px] font-black text-emerald-900 bg-white/75 px-1 rounded">
            Vạch chuẩn
          </span>
        </div>

        {/* Liquid */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t ${liquidColor} transition-all duration-75`}
          style={{ height: `${fill}%` }}
        >
          {holding && (
            <div className="absolute -top-3 inset-x-0 flex justify-around text-xs animate-bounce">
              <span>🫧</span>
              <span>💧</span>
            </div>
          )}
        </div>
        <div className="relative z-20 pt-2 text-2xl opacity-60 pointer-events-none">{recipe.icon}</div>
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={note} />
      ) : (
        <button
          type="button"
          onPointerDown={() => {
            if (!locked) setHolding(true);
          }}
          onPointerUp={() => {
            if (holding) evaluate(fillRef.current);
          }}
          onPointerLeave={() => {
            if (holding) evaluate(fillRef.current);
          }}
          onPointerCancel={() => {
            if (holding) evaluate(fillRef.current);
          }}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-sky-400 to-cyan-600 text-white font-black text-sm border-2 border-sky-950 shadow-[0_3px_0_#082f49] active:translate-y-0.5 select-none touch-none cursor-pointer"
        >
          {holding ? `Đang rót... (${Math.round(fill)}%) — Nhả đúng vạch!` : 'Nhấn giữ để Xay / Rót'}
        </button>
      )}
    </div>
  );
};

// ============================================================================
// 6. RAPID SHAKE (Lắc pha chế sủi bọt đá lạnh)
// ============================================================================
const ShakeMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const [pct, setPct] = useState(0);
  const [shakeDir, setShakeDir] = useState(0);
  const [bubbles, setBubbles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const startRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const handleShakeTap = () => {
    if (finishedRef.current) return;
    if (startRef.current === null) startRef.current = Date.now();
    soundService.playClick();
    setShakeDir(d => (d === 1 ? -1 : 1));
    window.setTimeout(() => setShakeDir(0), 100);
    const bid = Date.now() + Math.random();
    setBubbles(prev => [
      ...prev.slice(-6),
      { id: bid, x: (Math.random() - 0.5) * 90, y: -30 - Math.random() * 40 },
    ]);
    window.setTimeout(() => setBubbles(prev => prev.filter(b => b.id !== bid)), 450);

    setPct(prev => {
      const next = Math.min(100, prev + 11);
      if (next >= 100 && !finishedRef.current) {
        finishedRef.current = true;
        const elapsed = (Date.now() - (startRef.current ?? Date.now())) / 1000;
        const stars: StepStarRating = elapsed <= 4.5 ? 3 : elapsed <= 7.5 ? 2 : 1;
        setDoneStars(stars);
        soundService.playHarvest();
        window.setTimeout(() => onDone(stars, stars === 3 ? 'Mát lạnh sủi bọt! 🧊' : undefined), 650);
      }
      return next;
    });
  };

  return (
    <div className="space-y-4 text-center">
      <div className="relative mx-auto flex items-center justify-center h-44">
        <button
          type="button"
          onPointerDown={handleShakeTap}
          style={{
            transform: `translateX(${shakeDir * 14}px) rotate(${shakeDir * 10}deg)`,
          }}
          className="relative w-32 h-40 rounded-3xl bg-gradient-to-b from-slate-200 via-sky-100 to-cyan-300 border-4 border-sky-900 shadow-lg flex flex-col items-center justify-center transition-transform duration-100 cursor-pointer touch-none select-none"
          aria-label="Lắc bình shaker"
        >
          <div className="w-16 h-4 rounded-t-lg bg-slate-500 border-2 border-slate-800 -mt-3 mb-2" />
          <span className="text-4xl">{recipe.icon}</span>
          <span className="text-xs font-black text-sky-950 mt-1 tabular-nums">{Math.round(pct)}%</span>
        </button>

        {bubbles.map(b => (
          <span
            key={b.id}
            style={{ transform: `translate(${b.x}px, ${b.y}px)` }}
            className="absolute text-xl pointer-events-none animate-ping"
          >
            🧊
          </span>
        ))}
      </div>

      <div className="h-3.5 bg-sky-100 rounded-full overflow-hidden border-2 border-sky-300">
        <div
          className="h-full bg-gradient-to-r from-sky-400 to-cyan-500 transition-all duration-100"
          style={{ width: `${pct}%` }}
        />
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Mát lạnh sủi bọt! 🧊' : undefined} />
      ) : (
        <button
          type="button"
          onPointerDown={handleShakeTap}
          className="w-full py-3 rounded-2xl bg-gradient-to-b from-cyan-500 to-sky-600 text-white font-black text-sm border-2 border-sky-950 shadow-[0_3px_0_#0c4a6e] active:translate-y-0.5 cursor-pointer"
        >
          Chạm liên tục để lắc! 🧊
        </button>
      )}
    </div>
  );
};

// ============================================================================
// 7. TRACE CUT (Làm sạch / Phi lê dọc đường nét đứt)
// ============================================================================
const TRACE_POINTS = [15, 32, 50, 68, 85];

const TraceMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const [cutIdx, setCutIdx] = useState(0); // next point index expected
  const [knifeX, setKnifeX] = useState(12);
  const [dragging, setDragging] = useState(false);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const handleMove = (clientX: number, clientY: number) => {
    const el = areaRef.current;
    if (!el || finishedRef.current) return;
    if (startRef.current === null) startRef.current = Date.now();
    const rect = el.getBoundingClientRect();
    const px = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const py = ((clientY - rect.top) / rect.height) * 100;
    setKnifeX(px);

    if (py >= 24 && py <= 76 && cutIdx < TRACE_POINTS.length && px >= TRACE_POINTS[cutIdx] - 6) {
      soundService.playSlice();
      const nextIdx = cutIdx + 1;
      setCutIdx(nextIdx);
      if (nextIdx >= TRACE_POINTS.length) {
        finishedRef.current = true;
        const elapsed = (Date.now() - (startRef.current ?? Date.now())) / 1000;
        const stars: StepStarRating = elapsed <= 4.5 ? 3 : elapsed <= 8 ? 2 : 1;
        setDoneStars(stars);
        soundService.playHarvest();
        window.setTimeout(() => onDone(stars, stars === 3 ? 'Đường phi lê sắc nét!' : undefined), 650);
      }
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div
        ref={areaRef}
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          handleMove(e.clientX, e.clientY);
        }}
        onPointerMove={e => {
          if (!dragging) return;
          handleMove(e.clientX, e.clientY);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative mx-auto w-full h-36 rounded-2xl bg-gradient-to-b from-amber-100 to-orange-200 border-4 border-amber-800 shadow-inner flex items-center justify-center touch-none select-none cursor-ew-resize overflow-hidden"
      >
        {/* Fish/meat silhouette */}
        <div className="relative w-[84%] h-20 rounded-full bg-gradient-to-r from-sky-200 via-cyan-100 to-sky-300 border-3 border-sky-800 flex items-center justify-center shadow">
          <span className="text-4xl opacity-45">{recipe.icon}</span>
        </div>

        {/* Dashed cut line */}
        <div className="absolute left-[12%] right-[12%] top-1/2 -translate-y-1/2 border-t-4 border-dashed border-rose-600 pointer-events-none" />

        {/* Progress checkpoints */}
        {TRACE_POINTS.map((x, idx) => (
          <div
            key={x}
            style={{ left: `${x}%` }}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 pointer-events-none transition-transform ${
              idx < cutIdx
                ? 'bg-emerald-500 border-white scale-110'
                : idx === cutIdx
                ? 'bg-amber-400 border-rose-700 animate-ping'
                : 'bg-white border-rose-400'
            }`}
          />
        ))}

        {/* Knife indicator */}
        <span
          style={{ left: `${knifeX}%` }}
          className="absolute top-[20%] -translate-x-1/2 text-3xl pointer-events-none drop-shadow"
        >
          🔪
        </span>
      </div>

      <div className="text-[11px] font-black text-orange-900">
        Tiến độ cắt: {cutIdx}/{TRACE_POINTS.length} điểm
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Đường phi lê sắc nét!' : undefined} />
      ) : (
        <p className="text-[11px] font-bold text-orange-800">
          Giữ và kéo từ trái sang phải dọc theo đường nét đứt đỏ
        </p>
      )}
    </div>
  );
};

// ============================================================================
// 8. SEASON SEQUENCE (Nêm gia vị đúng thứ tự trong 6 giây)
// ============================================================================
const SPICES = [
  { id: 'salt', name: 'Muối', icon: '🧂', bg: 'bg-slate-100 border-slate-500 text-slate-900' },
  { id: 'pepper', name: 'Tiêu', icon: '⚫', bg: 'bg-stone-200 border-stone-700 text-stone-900' },
  { id: 'lemongrass', name: 'Sả', icon: '🌿', bg: 'bg-emerald-100 border-emerald-600 text-emerald-950' },
  { id: 'chili', name: 'Ớt', icon: '🌶️', bg: 'bg-rose-100 border-rose-600 text-rose-950' },
];

const SeasonMiniGame: React.FC<{ onDone: (s: StepStarRating, note?: string) => void }> = ({ onDone }) => {
  const [sequence] = useState<string[]>(() => {
    const pool = [...SPICES].map(s => s.id);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 4);
  });
  const [stepIdx, setStepIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(6);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const finishedRef = useRef(false);

  const finish = (completed: number, errCount: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const stars: StepStarRating =
      completed >= sequence.length && errCount === 0 ? 3 : completed >= 3 ? 2 : 1;
    setDoneStars(stars);
    soundService.playHarvest();
    window.setTimeout(() => onDone(stars, stars === 3 ? 'Nêm nếm chuẩn vị!' : undefined), 700);
  };

  useEffect(() => {
    if (finishedRef.current) return;
    const id = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          window.clearInterval(id);
          finish(stepIdx, mistakes);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stepIdx, mistakes]);

  const handlePick = (spiceId: string) => {
    if (finishedRef.current) return;
    const expected = sequence[stepIdx];
    if (spiceId === expected) {
      soundService.playCoin();
      const next = stepIdx + 1;
      setStepIdx(next);
      if (next >= sequence.length) {
        finish(next, mistakes);
      }
    } else {
      soundService.playClick();
      setMistakes(m => m + 1);
    }
  };

  return (
    <div className="space-y-3 text-center">
      {/* Recipe sequence display */}
      <div className="bg-amber-100/90 border-2 border-amber-400 rounded-2xl px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10.5px] font-black text-amber-900">Thứ tự:</span>
          {sequence.map((id, idx) => {
            const sp = SPICES.find(x => x.id === id)!;
            const done = idx < stepIdx;
            const current = idx === stepIdx;
            return (
              <span
                key={`${id}-${idx}`}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-black border ${
                  done
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : current
                    ? 'bg-white border-amber-600 text-amber-950 ring-2 ring-amber-400'
                    : 'bg-white/70 border-amber-300 text-stone-600'
                }`}
              >
                {sp.icon} {sp.name}
              </span>
            );
          })}
        </div>
        <span className={`text-xs font-black tabular-nums shrink-0 ${timeLeft <= 2 ? 'text-rose-700' : 'text-amber-950'}`}>
          {timeLeft}s
        </span>
      </div>

      {/* Spice shelf */}
      <div className="grid grid-cols-2 gap-2.5">
        {SPICES.map(sp => {
          const isTarget = sequence[stepIdx] === sp.id && !doneStars;
          return (
            <button
              key={sp.id}
              type="button"
              onClick={() => handlePick(sp.id)}
              className={`py-3.5 px-3 rounded-2xl border-2 font-black text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5 cursor-pointer ${sp.bg} ${
                isTarget ? 'ring-3 ring-amber-400 scale-[1.02]' : ''
              }`}
            >
              <span className="text-2xl">{sp.icon}</span>
              <span>{sp.name}</span>
            </button>
          );
        })}
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Nêm nếm chuẩn vị!' : undefined} />
      ) : (
        <p className="text-[11px] font-bold text-orange-800">
          Chạm nhanh các hũ gia vị đang sáng đèn theo đúng thứ tự trên kệ
        </p>
      )}
    </div>
  );
};

// ============================================================================
// 9. FLIP & SIZZLE (Áp chảo / Nướng than lật mặt)
// ============================================================================
const FlipMiniGame: React.FC<{ recipe: ProcessingRecipe; onDone: (s: StepStarRating, note?: string) => void }> = ({
  recipe,
  onDone,
}) => {
  const [heat, setHeat] = useState(0); // 0 -> 100 per side
  const [side, setSide] = useState<1 | 2>(1);
  const [flipping, setFlipping] = useState(false);
  const [smoke, setSmoke] = useState<Array<{ id: number; x: number }>>([]);
  const [scoreTotal, setScoreTotal] = useState(0);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const finishedRef = useRef(false);

  const READY_MIN = 65;
  const READY_MAX = 90;
  const isReadyToFlip = heat >= READY_MIN && heat <= READY_MAX;

  useEffect(() => {
    if (finishedRef.current || flipping) return;
    const id = window.setInterval(() => {
      setHeat(prev => {
        const next = Math.min(100, prev + 3.2);
        return next;
      });
    }, 65);
    return () => window.clearInterval(id);
  }, [flipping, side]);

  const spawnSmoke = () => {
    const id = Date.now() + Math.random();
    setSmoke(prev => [...prev.slice(-4), { id, x: (Math.random() - 0.5) * 70 }]);
    window.setTimeout(() => setSmoke(prev => prev.filter(s => s.id !== id)), 650);
  };

  const handleFlip = () => {
    if (finishedRef.current || flipping) return;
    soundService.playSizzle();
    spawnSmoke();
    spawnSmoke();
    const pts = heat >= READY_MIN && heat <= READY_MAX ? 3 : heat >= 45 ? 2 : 1;
    const nextScore = scoreTotal + pts;
    setScoreTotal(nextScore);
    setFlipping(true);

    window.setTimeout(() => {
      setFlipping(false);
      if (side === 1) {
        setSide(2);
        setHeat(0);
      } else {
        finishedRef.current = true;
        const stars: StepStarRating = nextScore >= 6 ? 3 : nextScore >= 4 ? 2 : 1;
        setDoneStars(stars);
        soundService.playHarvest();
        window.setTimeout(() => onDone(stars, stars === 3 ? 'Chín vàng hai mặt!' : undefined), 750);
      }
    }, 360);
  };

  return (
    <div className="space-y-4 text-center">
      {/* Cast-iron pan */}
      <div className="relative mx-auto w-48 h-36 rounded-full bg-gradient-to-b from-stone-700 to-stone-900 border-4 border-stone-950 shadow-lg flex items-center justify-center">
        {/* Inner glowing oil surface */}
        <div
          className={`w-40 h-28 rounded-full flex flex-col items-center justify-center transition-colors ${
            heat > READY_MAX
              ? 'bg-red-900/60'
              : isReadyToFlip
              ? 'bg-amber-500/45'
              : 'bg-stone-800/80'
          }`}
        >
          <span
            className={`text-5xl transition-transform duration-300 ${
              flipping ? 'scale-y-0 -translate-y-4' : 'scale-100'
            }`}
          >
            {recipe.icon}
          </span>
          {isReadyToFlip && !flipping && (
            <span className="mt-1 px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 text-[10px] font-black animate-bounce">
              🔄 Lật ngay!
            </span>
          )}
        </div>

        {smoke.map(s => (
          <span
            key={s.id}
            style={{ transform: `translate(${s.x}px, -44px)` }}
            className="absolute text-2xl pointer-events-none animate-ping opacity-75"
          >
            💨
          </span>
        ))}
      </div>

      {/* Doneness bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-black text-orange-900">
          <span>Mặt {side}/2</span>
          <span className="tabular-nums">{Math.round(heat)}%</span>
        </div>
        <div className="relative h-4 rounded-full bg-stone-200 border-2 border-stone-700 overflow-hidden">
          <div
            className="absolute top-0 bottom-0 bg-amber-300/80 border-x border-amber-700"
            style={{ left: `${READY_MIN}%`, width: `${READY_MAX - READY_MIN}%` }}
          />
          <div
            className={`h-full transition-all duration-75 ${
              heat > READY_MAX ? 'bg-red-600' : isReadyToFlip ? 'bg-amber-500' : 'bg-orange-400'
            }`}
            style={{ width: `${heat}%` }}
          />
        </div>
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Chín vàng hai mặt!' : undefined} />
      ) : (
        <button
          type="button"
          onClick={handleFlip}
          className={`w-full py-3 rounded-2xl font-black text-sm border-2 transition cursor-pointer ${
            isReadyToFlip
              ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-amber-950 border-orange-950 shadow-[0_3px_0_#431407] animate-pulse'
              : 'bg-stone-700 hover:bg-stone-600 text-white border-stone-950'
          }`}
        >
          {side === 1 ? '🔄 Lật mặt' : '🔄 Hoàn tất & lấy ra'}
        </button>
      )}
    </div>
  );
};

// ============================================================================
// 10. DRAG SORT (Gỡ rối / Phân loại theo màu vào đúng giỏ)
// ============================================================================
type SortColor = 'rose' | 'sky';

const SortMiniGame: React.FC<{ onDone: (s: StepStarRating, note?: string) => void }> = ({ onDone }) => {
  const [items, setItems] = useState<Array<{ id: number; color: SortColor; icon: string; sorted: boolean }>>([
    { id: 0, color: 'rose', icon: '🧶', sorted: false },
    { id: 1, color: 'sky', icon: '🧵', sorted: false },
    { id: 2, color: 'rose', icon: '🎀', sorted: false },
    { id: 3, color: 'sky', icon: '💎', sorted: false },
  ]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const finishedRef = useRef(false);

  const assignToBasket = (itemId: number, basketColor: SortColor) => {
    if (finishedRef.current) return;
    const target = items.find(i => i.id === itemId && !i.sorted);
    if (!target) return;
    if (target.color === basketColor) {
      soundService.playCoin();
      const next = items.map(i => (i.id === itemId ? { ...i, sorted: true } : i));
      setItems(next);
      setSelectedId(null);
      if (next.every(i => i.sorted)) {
        finishedRef.current = true;
        const stars: StepStarRating = mistakes === 0 ? 3 : mistakes <= 1 ? 2 : 1;
        setDoneStars(stars);
        soundService.playHarvest();
        window.setTimeout(() => onDone(stars, stars === 3 ? 'Phân loại gọn gàng!' : undefined), 650);
      }
    } else {
      soundService.playClick();
      setMistakes(m => m + 1);
      setSelectedId(null);
    }
  };

  const remaining = items.filter(i => !i.sorted);

  return (
    <div className="space-y-4 text-center">
      {/* Unsorted yarn / material items */}
      <div className="min-h-[72px] p-2.5 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 flex items-center justify-center gap-3 flex-wrap">
        {remaining.length === 0 ? (
          <span className="text-xs font-black text-emerald-700">Đã phân loại hết! ✨</span>
        ) : (
          remaining.map(item => (
            <button
              key={item.id}
              type="button"
              draggable
              onDragStart={e => {
                e.dataTransfer.setData('text/plain', String(item.id));
                setSelectedId(item.id);
              }}
              onClick={() => setSelectedId(item.id)}
              className={`w-14 h-14 rounded-2xl border-3 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing transition ${
                item.color === 'rose'
                  ? 'bg-rose-100 border-rose-500'
                  : 'bg-sky-100 border-sky-500'
              } ${selectedId === item.id ? 'ring-3 ring-amber-400 scale-110' : ''}`}
            >
              <span className="text-2xl leading-none">{item.icon}</span>
              <span className="text-[9px] font-black mt-0.5 text-stone-800">
                {item.color === 'rose' ? 'Hồng' : 'Xanh'}
              </span>
            </button>
          ))
        )}
      </div>

      {/* Two color baskets */}
      <div className="grid grid-cols-2 gap-3">
        {(['rose', 'sky'] as SortColor[]).map(color => (
          <button
            key={color}
            type="button"
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              const id = Number(e.dataTransfer.getData('text/plain'));
              if (Number.isFinite(id)) assignToBasket(id, color);
            }}
            onClick={() => {
              if (selectedId !== null) assignToBasket(selectedId, color);
            }}
            className={`py-4 rounded-2xl border-3 font-black text-sm flex flex-col items-center gap-1 transition cursor-pointer ${
              color === 'rose'
                ? 'bg-rose-50 border-rose-500 text-rose-900 hover:bg-rose-100'
                : 'bg-sky-50 border-sky-500 text-sky-900 hover:bg-sky-100'
            }`}
          >
            <span className="text-3xl">🧺</span>
            <span>Giỏ {color === 'rose' ? 'Hồng' : 'Xanh'}</span>
          </button>
        ))}
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Phân loại gọn gàng!' : undefined} />
      ) : (
        <p className="text-[11px] font-bold text-orange-800">
          Kéo thả (hoặc chạm chọn cuộn rồi chạm giỏ) cùng màu
        </p>
      )}
    </div>
  );
};

// ============================================================================
// 11. RHYTHM TAP (Dệt / Đan theo nhịp kim trái/phải)
// ============================================================================
const RhythmMiniGame: React.FC<{ onDone: (s: StepStarRating, note?: string) => void }> = ({ onDone }) => {
  const TOTAL_BEATS = 6;
  const [pattern] = useState<Array<'L' | 'R'>>(() =>
    Array.from({ length: TOTAL_BEATS }, (_, i) => (i % 2 === 0 ? 'L' : 'R'))
  );
  const [beatIdx, setBeatIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [doneStars, setDoneStars] = useState<StepStarRating | null>(null);
  const startRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const handleTap = (side: 'L' | 'R') => {
    if (finishedRef.current) return;
    if (startRef.current === null) startRef.current = Date.now();
    if (pattern[beatIdx] === side) {
      soundService.playPlant();
      const next = beatIdx + 1;
      setBeatIdx(next);
      if (next >= TOTAL_BEATS) {
        finishedRef.current = true;
        const elapsed = (Date.now() - (startRef.current ?? Date.now())) / 1000;
        const stars: StepStarRating = mistakes === 0 && elapsed <= 5.5 ? 3 : mistakes <= 1 ? 2 : 1;
        setDoneStars(stars);
        soundService.playHarvest();
        window.setTimeout(() => onDone(stars, stars === 3 ? 'Mũi đan đều tăm tắp!' : undefined), 650);
      }
    } else {
      soundService.playClick();
      setMistakes(m => m + 1);
    }
  };

  const activeSide = pattern[beatIdx];

  return (
    <div className="space-y-4 text-center">
      {/* Woven fabric progress */}
      <div className="mx-auto w-44 rounded-2xl border-3 border-amber-800 bg-amber-50 p-2 space-y-1">
        {Array.from({ length: TOTAL_BEATS }).map((_, rowIdx) => {
          const done = rowIdx < beatIdx;
          return (
            <div
              key={rowIdx}
              className={`h-3 rounded-md transition-all ${
                done
                  ? rowIdx % 2 === 0
                    ? 'bg-rose-400'
                    : 'bg-amber-400'
                  : 'bg-stone-200'
              }`}
            />
          );
        })}
      </div>

      {/* Left / Right alternating needle buttons */}
      <div className="grid grid-cols-2 gap-3">
        {(['L', 'R'] as const).map(side => {
          const isLit = !doneStars && activeSide === side;
          return (
            <button
              key={side}
              type="button"
              onPointerDown={() => handleTap(side)}
              className={`py-4 rounded-2xl border-3 font-black text-base transition active:translate-y-0.5 cursor-pointer ${
                isLit
                  ? 'bg-gradient-to-b from-amber-300 to-orange-400 text-amber-950 border-orange-900 shadow-[0_3px_0_#7c2d12] scale-[1.03]'
                  : 'bg-white text-stone-500 border-stone-300'
              }`}
            >
              {side === 'L' ? '🧶 Trái' : '🧶 Phải'}
            </button>
          );
        })}
      </div>

      {doneStars ? (
        <ResultBanner stars={doneStars} detail={doneStars === 3 ? 'Mũi đan đều tăm tắp!' : undefined} />
      ) : (
        <p className="text-[11px] font-bold text-orange-800">
          Chạm đúng nút kim sáng lên xen kẽ ({beatIdx}/{TOTAL_BEATS})
        </p>
      )}
    </div>
  );
};

// ============================================================================
// MAIN DISPATCHER
// ============================================================================
export const FactoryMiniGame: React.FC<FactoryMiniGameProps> = ({
  recipe,
  step,
  stepIndex,
  totalSteps,
  onComplete,
}) => {
  const handleDone = (stars: StepStarRating) => {
    onComplete(stars);
  };

  return (
    <div className="p-4 sm:p-5 space-y-3">
      {/* Compact 1-line guidance header */}
      <div className="flex items-center justify-between gap-2 text-xs font-bold text-orange-900 bg-amber-100/80 border border-amber-300 rounded-xl px-3 py-1.5">
        <span className="truncate">
          {step.icon} {step.hint}
        </span>
        <span className="text-[10.5px] font-black text-orange-700 shrink-0 tabular-nums">
          {stepIndex + 1}/{totalSteps}
        </span>
      </div>

      {step.miniGameType === 'stir' && <StirMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'place' && <PlaceMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'oven' && <OvenMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'slice' && <SliceMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'fill' && <FillMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'shake' && <ShakeMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'trace' && <TraceMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'season' && <SeasonMiniGame onDone={handleDone} />}
      {step.miniGameType === 'flip' && <FlipMiniGame recipe={recipe} onDone={handleDone} />}
      {step.miniGameType === 'sort' && <SortMiniGame onDone={handleDone} />}
      {step.miniGameType === 'rhythm' && <RhythmMiniGame onDone={handleDone} />}
    </div>
  );
};
