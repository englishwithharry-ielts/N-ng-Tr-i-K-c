import React, { useState, useRef } from 'react';
import { DogBreedConfig, PetMiniGameId } from '../types/game';
import { PET_MINIGAME_DAILY_LIMIT } from '../data/gameConfig';
import { PetSpriteArt, PetMood } from './PetSpriteArt';
import { ambientMusic } from '../services/ambientMusic';
import { Heart, Sparkles, Droplets, Scissors, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface MiniGameResult {
  rewarded: boolean;
  coins: number;
  xp: number;
  friendlinessGain: number;
  remaining: number;
}

interface PetMiniGamesModalProps {
  breed: DogBreedConfig;
  petName: string;
  equippedIds: string[];
  remainingByGame: Record<PetMiniGameId, number>;
  onComplete: (gameId: PetMiniGameId) => MiniGameResult;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

interface FoamBubble {
  id: number;
  x: number;
  y: number;
  r: number;
}

const NAIL_POSITIONS = [
  { id: 0, x: 52, y: 74, rot: -28 },
  { id: 1, x: 80, y: 42, rot: -12 },
  { id: 2, x: 112, y: 34, rot: 2 },
  { id: 3, x: 142, y: 48, rot: 18 },
  { id: 4, x: 160, y: 80, rot: 34 },
];

export const PetMiniGamesModal: React.FC<PetMiniGamesModalProps> = ({
  breed,
  petName,
  equippedIds,
  remainingByGame,
  onComplete,
  onShowToast,
  onClose,
}) => {
  const [selected, setSelected] = useState<PetMiniGameId | null>(null);
  const [completedResult, setCompletedResult] = useState<MiniGameResult | null>(null);
  const [mood, setMood] = useState<PetMood>('normal');
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const nextParticleId = useRef(1);

  // Petting state
  const [heartProgress, setHeartProgress] = useState(0);
  const [dislikeHint, setDislikeHint] = useState<string | null>(null);
  const pettingDoneRef = useRef(false);

  // Bath state
  const [bathPhase, setBathPhase] = useState<'soap' | 'rinse' | 'done'>('soap');
  const [bubbles, setBubbles] = useState<FoamBubble[]>([]);
  const [soapCount, setSoapCount] = useState(0);
  const nextBubbleId = useRef(1);
  const bathDoneRef = useRef(false);

  // Nail trim state
  const [trimmedNails, setTrimmedNails] = useState<number[]>([]);
  const [nailMissMsg, setNailMissMsg] = useState<string | null>(null);
  const nailDoneRef = useRef(false);

  const spawnParticle = (x: number, y: number, emoji: string) => {
    const id = nextParticleId.current++;
    setParticles(prev => [...prev.slice(-10), { id, x, y, emoji }]);
    window.setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 1050);
  };

  const resetGame = (gameId: PetMiniGameId | null) => {
    setSelected(gameId);
    setCompletedResult(null);
    setMood('normal');
    setParticles([]);
    setHeartProgress(0);
    setDislikeHint(null);
    pettingDoneRef.current = false;
    setBathPhase('soap');
    setBubbles([]);
    setSoapCount(0);
    bathDoneRef.current = false;
    setTrimmedNails([]);
    setNailMissMsg(null);
    nailDoneRef.current = false;
  };

  const finishGame = (gameId: PetMiniGameId) => {
    const res = onComplete(gameId);
    setCompletedResult(res);
    setMood(gameId === 'bath' ? 'bath_clean' : 'happy');
    if (res.rewarded) {
      onShowToast(
        `${petName} rất thích! +${res.coins}🪙 · +${res.xp} XP · +${res.friendlinessGain} thân thiện`,
        'success'
      );
    } else {
      onShowToast(`${petName} rất vui! (Đã hết lượt thưởng hôm nay)`, 'info');
    }
  };

  // --- Petting handlers ---
  const handlePetLike = (label: string, x: number, y: number) => {
    if (pettingDoneRef.current) return;
    ambientMusic.playHeart();
    spawnParticle(x, y, ['💗', '💖', '💕', '✨'][Math.floor(Math.random() * 4)]);
    setDislikeHint(null);
    setMood('happy');
    window.setTimeout(() => {
      if (!pettingDoneRef.current) setMood('normal');
    }, 520);

    setHeartProgress(prev => {
      const next = Math.min(100, prev + 16);
      if (next >= 100 && !pettingDoneRef.current) {
        pettingDoneRef.current = true;
        window.setTimeout(() => finishGame('petting'), 280);
      }
      return next;
    });
    if (label && Math.random() < 0.25) {
      setDislikeHint(`Bé thích được gãi ${label} lắm đó!`);
    }
  };

  const handlePetDislike = (x: number, y: number) => {
    if (pettingDoneRef.current) return;
    ambientMusic.playStartle();
    spawnParticle(x, y, '💦');
    setMood('startled');
    setDislikeHint('Á! Bé không thích chạm vào đuôi/chân đâu, thử gãi đầu hoặc cằm nhé!');
    setHeartProgress(prev => Math.max(0, prev - 6));
    window.setTimeout(() => {
      if (!pettingDoneRef.current) setMood('normal');
    }, 650);
  };

  // --- Bath handlers ---
  const handleBathPointer = (e: React.MouseEvent<HTMLDivElement>) => {
    if (bathDoneRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (bathPhase === 'soap') {
      ambientMusic.playBubblePop();
      const b: FoamBubble = {
        id: nextBubbleId.current++,
        x: Math.max(18, Math.min(82, x)),
        y: Math.max(20, Math.min(82, y)),
        r: 18 + Math.random() * 14,
      };
      setBubbles(prev => [...prev, b]);
      setSoapCount(prev => {
        const next = prev + 1;
        if (next >= 8) {
          setBathPhase('rinse');
          spawnParticle(50, 26, '🚿');
        }
        return next;
      });
    } else if (bathPhase === 'rinse') {
      ambientMusic.playBubblePop();
      spawnParticle(x, y, '💧');
      setBubbles(prev => {
        // Remove up to 2 nearest bubbles per tap
        const sorted = [...prev].sort(
          (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)
        );
        const removeIds = new Set(sorted.slice(0, 2).map(it => it.id));
        const left = prev.filter(it => !removeIds.has(it.id));
        if (left.length === 0 && !bathDoneRef.current) {
          bathDoneRef.current = true;
          setBathPhase('done');
          window.setTimeout(() => finishGame('bath'), 260);
        }
        return left;
      });
    }
  };

  // --- Nail Trim handler ---
  const handleTrimNail = (nailId: number, x: number, y: number) => {
    if (nailDoneRef.current || trimmedNails.includes(nailId)) return;
    ambientMusic.playSnip();
    setNailMissMsg(null);
    spawnParticle((x / 220) * 100, (y / 210) * 100, '✨');
    setTrimmedNails(prev => {
      const next = [...prev, nailId];
      if (next.length >= NAIL_POSITIONS.length && !nailDoneRef.current) {
        nailDoneRef.current = true;
        window.setTimeout(() => finishGame('nail_trim'), 300);
      }
      return next;
    });
  };

  const gameCards: Array<{
    id: PetMiniGameId;
    title: string;
    desc: string;
    icon: React.ReactNode;
    accent: string;
    rewardText: string;
  }> = [
    {
      id: 'petting',
      title: 'Vuốt ve',
      desc: 'Gãi đầu, cằm và bụng phát sáng để lấp đầy tim. Tránh chạm đuôi nhé!',
      icon: <Heart className="w-6 h-6 text-rose-500 fill-rose-200" />,
      accent: 'from-rose-50 to-amber-50 border-rose-200 hover:border-rose-400',
      rewardText: '+45🪙 · +18 XP · +10♥',
    },
    {
      id: 'bath',
      title: 'Tắm bọt xà phòng',
      desc: 'Chạm tạo bọt bông xốp phủ khắp bé, sau đó xả nước sạch bóng lấp lánh!',
      icon: <Droplets className="w-6 h-6 text-sky-500 fill-sky-100" />,
      accent: 'from-sky-50 to-cyan-50 border-sky-200 hover:border-sky-400',
      rewardText: '+70🪙 · +26 XP · +14♥',
    },
    {
      id: 'nail_trim',
      title: 'Cắt móng',
      desc: 'Bấm nhẹ vào từng đầu móng nhú ra trên bàn chân xinh để tỉa gọn gàng.',
      icon: <Scissors className="w-6 h-6 text-amber-600" />,
      accent: 'from-amber-50 to-orange-50 border-amber-200 hover:border-amber-400',
      rewardText: '+65🪙 · +24 XP · +12♥',
    },
  ];

  return (
    <div className="fixed inset-0 z-[60] bg-[#4c3a2d]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-lg rounded-[2rem] bg-[#fff9f0] border-3 border-[#b59376] shadow-[0_18px_45px_rgba(76,58,45,0.35)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Cozy Pastel Header */}
        <div className="shrink-0 px-4 py-3 bg-[#f3e5d2] border-b-2 border-[#d9bfa3] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {selected ? (
              <button
                type="button"
                onClick={() => resetGame(null)}
                className="w-8 h-8 rounded-full bg-[#fffaf3] hover:bg-[#f9efe0] border-2 border-[#c2a082] flex items-center justify-center text-[#6e4f3a] transition"
                aria-label="Quay lại danh sách"
              >
                <ArrowLeft size={16} strokeWidth={2.5} />
              </button>
            ) : null}
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-[#5c402d] truncate">
                {selected === 'petting'
                  ? '💗 Vuốt ve thú cưng'
                  : selected === 'bath'
                  ? '🫧 Tắm bọt xà phòng'
                  : selected === 'nail_trim'
                  ? '✂️ Cắt móng xinh'
                  : `🎮 Chơi cùng ${petName}`}
              </h3>
              <p className="text-[11px] font-bold text-[#8c6b53] truncate">
                {selected
                  ? `Còn ${remainingByGame[selected]}/${PET_MINIGAME_DAILY_LIMIT} lượt nhận thưởng hôm nay`
                  : 'Chọn 1 trò nhỏ để tăng độ thân thiện & nhận quà'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#e5a6a2] hover:bg-[#d98e89] border-2 border-[#8c524f] text-white font-black text-sm flex items-center justify-center"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {!selected && (
            <div className="flex flex-col gap-3">
              {gameCards.map(card => {
                const rem = remainingByGame[card.id];
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => resetGame(card.id)}
                    className={`w-full text-left rounded-2xl p-3.5 bg-gradient-to-r ${card.accent} border-2 transition active:scale-[0.99] shadow-[0_3px_0_rgba(140,107,83,0.16)] flex items-center gap-3`}
                  >
                    <div className="shrink-0 w-12 h-12 rounded-2xl bg-white/85 border-2 border-[#d9bfa3] flex items-center justify-center shadow-inner">
                      {card.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-[#5c402d] text-sm sm:text-base">{card.title}</span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                            rem > 0
                              ? 'bg-[#e8f4e5] text-[#456e3f] border-[#9ec498]'
                              : 'bg-[#efe6da] text-[#8c6b53] border-[#cbb198]'
                          }`}
                        >
                          {rem > 0 ? `Còn ${rem}/${PET_MINIGAME_DAILY_LIMIT}` : 'Chơi vui'}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-[#7d604b] mt-0.5 leading-snug">{card.desc}</p>
                      <span className="inline-block mt-1 text-[10px] font-black text-[#9e6f3d]">
                        {card.rewardText}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* MINI-GAME 1: VUỐT VE */}
          {selected === 'petting' && (
            <div className="flex flex-col items-center gap-3">
              {/* Heart Meter */}
              <div className="w-full max-w-xs">
                <div className="flex items-center justify-between text-xs font-black text-[#7a543e] mb-1">
                  <span className="flex items-center gap-1">
                    <Heart size={13} className="text-rose-500 fill-rose-400" /> Độ vui thích
                  </span>
                  <span>{heartProgress}%</span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-[#efe0cf] border-2 border-[#c2a082] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#f2a0a0] to-[#ea7b8b] transition-all duration-200 rounded-full"
                    style={{ width: `${heartProgress}%` }}
                  />
                </div>
              </div>

              {/* Interactive Pet Stage */}
              <div className="relative w-64 h-60 sm:w-72 sm:h-64 rounded-3xl bg-gradient-to-b from-[#fef4e8] to-[#f4e4d0] border-2 border-[#d4b79a] flex items-center justify-center overflow-hidden select-none">
                <PetSpriteArt
                  breed={breed}
                  equippedIds={equippedIds}
                  mood={mood}
                  className="w-56 h-52 sm:w-64 sm:h-56 pointer-events-none"
                />

                {/* Glowing LIKE zones (head, chin, belly) */}
                {!completedResult && (
                  <>
                    <button
                      type="button"
                      onClick={() => handlePetLike('đầu', 50, 26)}
                      onMouseEnter={() => {
                        if (!pettingDoneRef.current && Math.random() < 0.35) handlePetLike('đầu', 50, 26);
                      }}
                      className="absolute top-[16%] left-[34%] w-[32%] h-[16%] rounded-full border-2 border-dashed border-rose-300/90 bg-rose-200/20 hover:bg-rose-200/40 animate-pulse cursor-pointer"
                      aria-label="Vuốt đầu"
                      title="Vuốt đầu"
                    />
                    <button
                      type="button"
                      onClick={() => handlePetLike('cằm', 50, 52)}
                      className="absolute top-[47%] left-[39%] w-[22%] h-[12%] rounded-full border-2 border-dashed border-amber-300/90 bg-amber-200/20 hover:bg-amber-200/40 cursor-pointer"
                      aria-label="Gãi cằm"
                      title="Gãi cằm"
                    />
                    <button
                      type="button"
                      onClick={() => handlePetLike('bụng', 50, 68)}
                      className="absolute top-[61%] left-[38%] w-[24%] h-[16%] rounded-full border-2 border-dashed border-rose-300/80 bg-rose-100/25 hover:bg-rose-200/40 cursor-pointer"
                      aria-label="Xoa bụng"
                      title="Xoa bụng"
                    />
                    {/* DISLIKE zones (tail & paws) */}
                    <button
                      type="button"
                      onClick={() => handlePetDislike(76, 62)}
                      className="absolute top-[52%] right-[12%] w-[16%] h-[22%] rounded-full bg-transparent hover:bg-slate-400/15 cursor-pointer"
                      aria-label="Đuôi"
                    />
                    <button
                      type="button"
                      onClick={() => handlePetDislike(42, 85)}
                      className="absolute bottom-[6%] left-[32%] w-[36%] h-[13%] rounded-full bg-transparent hover:bg-slate-400/15 cursor-pointer"
                      aria-label="Chân"
                    />
                  </>
                )}

                {particles.map(p => (
                  <span
                    key={p.id}
                    className="pointer-events-none absolute text-2xl animate-zone-heart"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    {p.emoji}
                  </span>
                ))}
              </div>

              <p className="text-xs font-bold text-[#7d5e48] text-center min-h-[20px]">
                {dislikeHint ?? 'Chạm nhẹ vào vùng phát sáng (đầu, cằm, bụng) để vuốt ve bé!'}
              </p>
            </div>
          )}

          {/* MINI-GAME 2: TẮM BỌT XÀ PHÒNG */}
          {selected === 'bath' && (
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-xs flex items-center justify-between text-xs font-black text-[#4d6d7d] bg-[#e9f5f9] border-2 border-[#b7d9e4] rounded-2xl px-3 py-1.5">
                <span>
                  {bathPhase === 'soap'
                    ? `Bước 1: Tạo bọt (${Math.min(8, soapCount)}/8)`
                    : bathPhase === 'rinse'
                    ? `Bước 2: Xả sạch bọt (${bubbles.length} còn lại)`
                    : 'Bé thơm tho sạch bong! ✨'}
                </span>
                <span className="text-base">{bathPhase === 'soap' ? '🧼' : bathPhase === 'rinse' ? '🚿' : '🌟'}</span>
              </div>

              <div
                onClick={handleBathPointer}
                className="relative w-64 h-60 sm:w-72 sm:h-64 rounded-3xl bg-gradient-to-b from-[#edf8fc] to-[#d9eef5] border-2 border-[#9ec8d6] flex items-center justify-center overflow-hidden cursor-pointer select-none"
              >
                {/* Cozy wooden tub rim */}
                <div className="absolute bottom-2 w-56 h-12 rounded-[100%] bg-[#e6c8a8] border-2 border-[#a87e59] opacity-85" />

                <PetSpriteArt
                  breed={breed}
                  equippedIds={equippedIds}
                  mood={mood}
                  className="w-52 h-48 sm:w-60 sm:h-52 relative z-10 pointer-events-none"
                />

                {/* Interactive Foam Bubbles */}
                {bubbles.map(b => (
                  <div
                    key={b.id}
                    className="pointer-events-none absolute z-20 rounded-full bg-white/85 border-2 border-[#bfe3f0] shadow-[inset_-4px_-4px_8px_rgba(147,204,224,0.4)] animate-bubble-float"
                    style={{
                      left: `${b.x}%`,
                      top: `${b.y}%`,
                      width: `${b.r}px`,
                      height: `${b.r}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                ))}

                {particles.map(p => (
                  <span
                    key={p.id}
                    className="pointer-events-none absolute z-30 text-2xl animate-zone-heart"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    {p.emoji}
                  </span>
                ))}
              </div>

              <p className="text-xs font-bold text-[#5a7582] text-center">
                {bathPhase === 'soap'
                  ? 'Chạm quanh người bé để xoa bọt xà phòng bông mịn.'
                  : bathPhase === 'rinse'
                  ? 'Chạm vào các bong bóng bọt để xả nước sạch cho bé!'
                  : 'Tuyệt vời! Lông bé giờ sạch bóng thơm tho rồi!'}
              </p>
            </div>
          )}

          {/* MINI-GAME 3: CẮT MÓNG */}
          {selected === 'nail_trim' && (
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-xs flex items-center justify-between text-xs font-black text-[#7a543e] bg-[#f7ead8] border-2 border-[#d9bfa3] rounded-2xl px-3 py-1.5">
                <span>Tiến độ cắt móng</span>
                <span>
                  {trimmedNails.length}/{NAIL_POSITIONS.length} móng
                </span>
              </div>

              <div className="relative w-64 h-60 sm:w-72 sm:h-64 rounded-3xl bg-gradient-to-b from-[#fef4e8] to-[#f2e2ce] border-2 border-[#d4b79a] flex items-center justify-center overflow-hidden select-none">
                <svg viewBox="0 0 220 210" className="w-full h-full">
                  {/* Main soft paw */}
                  <g>
                    <ellipse cx="110" cy="146" rx="52" ry="44" fill={breed.furColor} stroke="#7a543e" strokeWidth="2.5" />
                    <ellipse cx="110" cy="150" rx="28" ry="22" fill="#f3b6b3" opacity="0.88" />
                    {/* 5 Toe beans + tappable protruding nails */}
                    {NAIL_POSITIONS.map(n => {
                      const trimmed = trimmedNails.includes(n.id);
                      return (
                        <g
                          key={n.id}
                          transform={`translate(${n.x}, ${n.y}) rotate(${n.rot})`}
                          className={trimmed ? '' : 'cursor-pointer'}
                          onClick={() => handleTrimNail(n.id, n.x, n.y)}
                        >
                          {/* Protruding tiny nail tip */}
                          {!trimmed && (
                            <g>
                              <path
                                d="M -6 -10 Q 0 -30 6 -10 Z"
                                fill="#fffdf7"
                                stroke="#c49464"
                                strokeWidth="2.2"
                              />
                              <circle cx="0" cy="-22" r="14" fill="rgba(251,191,36,0.22)" stroke="#e59e3c" strokeDasharray="3 3" strokeWidth="1.5" className="animate-pulse" />
                            </g>
                          )}
                          {/* Toe puff */}
                          <circle cx="0" cy="6" r="16" fill={breed.furColor} stroke="#7a543e" strokeWidth="2.2" />
                          {/* Pink toe pad */}
                          <ellipse cx="0" cy="9" rx="8.5" ry="7" fill="#f3b6b3" />
                          {trimmed && (
                            <text x="0" y="-12" textAnchor="middle" fontSize="13">
                              ✨
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                </svg>

                {particles.map(p => (
                  <span
                    key={p.id}
                    className="pointer-events-none absolute text-xl animate-zone-heart"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    {p.emoji}
                  </span>
                ))}
              </div>

              <p className="text-xs font-bold text-[#7d5e48] text-center">
                {nailMissMsg ?? 'Bấm vào từng đầu móng trắng đang nhấp nháy để cắt gọn cho bé!'}
              </p>
            </div>
          )}

          {/* Completion Summary Card */}
          {completedResult && (
            <div className="mt-4 rounded-2xl p-3.5 bg-[#edf7ea] border-2 border-[#9ec498] flex flex-col items-center gap-2 text-center animate-fade-in">
              <div className="flex items-center gap-1.5 text-[#3e6b3a] font-black text-sm">
                <CheckCircle2 size={18} />
                {completedResult.rewarded
                  ? `Hoàn thành! Nhận +${completedResult.coins}🪙 · +${completedResult.xp} XP · +${completedResult.friendlinessGain}♥`
                  : 'Hoàn thành! Bé rất vui khi được chơi cùng bạn!'}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => selected && resetGame(selected)}
                  className="px-4 py-1.5 rounded-xl bg-[#f5e1c3] hover:bg-[#ebd1ab] border-2 border-[#b58b60] text-[#5c402d] font-black text-xs"
                >
                  Chơi lại
                </button>
                <button
                  type="button"
                  onClick={() => resetGame(null)}
                  className="px-4 py-1.5 rounded-xl bg-[#8cb582] hover:bg-[#7aa370] border-2 border-[#4f7348] text-white font-black text-xs flex items-center gap-1"
                >
                  <Sparkles size={13} /> Chọn trò khác
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
