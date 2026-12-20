import React, { useState } from 'react';
import { AvatarConfig, EquippedOutfitState, FarmerActionPose } from '../types/game';
import {
  AVATAR_EYES,
  AVATAR_EYE_COLORS,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIR_STYLES,
  AVATAR_MOUTHS,
  AVATAR_NOSES,
  AVATAR_SKINS,
  normalizeAvatarConfig,
  randomAvatarFaceConfig,
} from '../data/avatarConfig';
import { DEFAULT_EQUIPPED_OUTFIT } from '../data/fashionConfig';
import { FarmerAvatarSvg } from './FarmerAvatarSvg';
import { soundService } from '../services/sound';
import { Check, Shuffle, Sparkles, X, Shirt } from 'lucide-react';

interface AvatarCreatorModalProps {
  initialConfig: AvatarConfig;
  equippedOutfit?: Partial<EquippedOutfitState> | null;
  playerName: string;
  isFirstTime?: boolean;
  onSave: (config: AvatarConfig) => void;
  onClose: () => void;
}

type CreatorTab = 'skin' | 'hair' | 'eyes' | 'mouth' | 'cheek';

export const AvatarCreatorModal: React.FC<AvatarCreatorModalProps> = ({
  initialConfig,
  equippedOutfit,
  playerName,
  isFirstTime = false,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<AvatarConfig>(() => normalizeAvatarConfig(initialConfig));
  const [tab, setTab] = useState<CreatorTab>('skin');
  const [viewMode, setViewMode] = useState<'face' | 'body'>('face');
  const [pose, setPose] = useState<FarmerActionPose>('idle');

  const POSES: Array<{ id: FarmerActionPose; label: string }> = [
    { id: 'idle', label: 'Đứng' },
    { id: 'walk', label: 'Chạy' },
    { id: 'water', label: 'Tưới' },
    { id: 'harvest', label: 'Gặt' },
    { id: 'wave', label: 'Chào' },
  ];

  // When creating a new character, strictly lock outfit to basic starter farmer clothing
  const previewOutfit: EquippedOutfitState = isFirstTime
    ? DEFAULT_EQUIPPED_OUTFIT
    : { ...DEFAULT_EQUIPPED_OUTFIT, ...(equippedOutfit ?? {}) };

  const update = <K extends keyof AvatarConfig>(key: K, value: AvatarConfig[K]) => {
    soundService.playClick();
    setDraft(prev => ({ ...prev, [key]: value }));
  };

  const handleRandomFace = () => {
    soundService.playClick();
    setDraft(prev => randomAvatarFaceConfig(prev));
  };

  const handleSave = () => {
    soundService.playLevelUp();
    onSave(normalizeAvatarConfig(draft));
  };

  const tabs: Array<{ id: CreatorTab; label: string }> = [
    { id: 'skin', label: 'Màu da' },
    { id: 'hair', label: 'Kiểu & Màu tóc' },
    { id: 'eyes', label: 'Mắt & Màu mắt' },
    { id: 'mouth', label: 'Mũi & Miệng' },
    { id: 'cheek', label: 'Má hồng / Tàn nhang' },
  ];

  return (
    <div
      className="z-[999] fixed inset-0 flex items-center justify-center bg-black/55 backdrop-blur-sm p-2.5 sm:p-4"
      onClick={isFirstTime ? undefined : onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden rounded-3xl bg-[#fffdf5] border-4 border-[#6c4732] shadow-[0_18px_46px_rgba(32,20,12,0.48)] animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-gradient-to-b from-[#6ab865] to-[#4b9249] border-b-4 border-[#335f32] text-white">
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-black drop-shadow-[0_2px_0_rgba(0,0,0,0.3)] truncate">
              {isFirstTime ? 'Tạo Nhân Vật Nông Dân' : 'Chỉnh Sửa Khuôn Mặt'}
            </h2>
            <p className="text-[11px] font-bold text-emerald-100 truncate">
              {playerName} · Tự chọn từng nét mặt theo ý thích
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomFace}
              title="Thử phối ngẫu nhiên nét mặt"
              className="px-2.5 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold border border-white/40 flex items-center gap-1 whitespace-nowrap"
            >
              <Shuffle size={12} /> <span className="hidden sm:inline">Ngẫu nhiên</span>
            </button>
            {!isFirstTime && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onClose();
                }}
                aria-label="Đóng"
                className="w-8 h-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-950 shadow-[0_2px_0_#881337] flex items-center justify-center active:translate-y-0.5"
              >
                <X size={16} strokeWidth={2.8} />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Left: Big Zoomed SVG Face / Full-Body Stage */}
          <div className="shrink-0 md:w-[270px] bg-gradient-to-b from-[#d9f3ff] via-[#f1fbff] to-[#a3dc86] border-b-2 md:border-b-0 md:border-r-2 border-[#d8c4ad] p-3.5 flex flex-col items-center justify-between gap-2.5">
            {/* Zoom Mode Toggle */}
            <div className="flex items-center gap-1 bg-white/75 p-1 rounded-xl border border-[#b79a7d]">
              <button
                type="button"
                onClick={() => setViewMode('face')}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition ${
                  viewMode === 'face' ? 'bg-[#4f8f4d] text-white shadow-sm' : 'text-[#5c3f2e]'
                }`}
              >
                Cận mặt
              </button>
              <button
                type="button"
                onClick={() => setViewMode('body')}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition ${
                  viewMode === 'body' ? 'bg-[#4f8f4d] text-white shadow-sm' : 'text-[#5c3f2e]'
                }`}
              >
                Toàn thân
              </button>
            </div>

            <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
              {viewMode === 'face' ? (
                <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-white/65 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                  <FarmerAvatarSvg
                    config={draft}
                    equippedOutfit={previewOutfit}
                    headOnly
                    className="w-36 h-36 sm:w-40 sm:h-40"
                  />
                </div>
              ) : (
                <FarmerAvatarSvg
                  config={draft}
                  equippedOutfit={previewOutfit}
                  pose={pose}
                  showShadow
                  className="w-36 h-44 sm:w-40 sm:h-48 drop-shadow-[0_6px_8px_rgba(45,62,32,0.18)]"
                />
              )}
            </div>

            {viewMode === 'body' && (
              <div className="w-full grid grid-cols-5 gap-1 pt-0.5 pb-3 shrink-0">
                {POSES.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setPose(p.id);
                    }}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-black border leading-tight whitespace-nowrap transition ${
                      pose === p.id
                        ? 'bg-[#4f8f4d] text-white border-[#2b542a] shadow-sm'
                        : 'bg-white/90 text-[#5c3f2e] border-[#c9b095] hover:border-[#4f8f4d]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            {/* Locked Starter Outfit Notice */}
            <div className="w-full rounded-2xl bg-[#fffaf0]/92 border border-[#c7ab8b] px-3 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-black text-[#5c3f2e]">
                <Shirt size={12} className="text-emerald-700" />
                {isFirstTime ? 'Trang phục mặc định cơ bản' : 'Trang phục đang mặc'}
              </div>
              <p className="text-[10px] font-bold text-[#7c5f48] mt-0.5 leading-snug">
                {isFirstTime
                  ? 'Áo thun trắng · Quần nâu · Giày bata cũ. Vào Cửa Hàng Thời Trang để mua thêm!'
                  : 'Muốn phối nón, áo, váy, vớ, giày, phụ kiện hãy mở mục Tủ Đồ!'}
              </p>
            </div>
          </div>

          {/* Right: Direct Manual Part Pickers */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#fffaf0]">
            {/* Category Tabs */}
            <div className="shrink-0 flex gap-1.5 px-3 sm:px-4 pt-3 pb-2.5 bg-[#f4e8d4] border-b border-[#dcc4a8] overflow-x-auto">
              {tabs.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab(t.id);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border-2 whitespace-nowrap transition active:translate-y-0.5 ${
                    tab === t.id
                      ? 'bg-[#4f8f4d] text-white border-[#2b542a] shadow-[0_2px_0_#2b542a]'
                      : 'bg-white text-[#5c3f2e] border-[#c9b095] hover:border-[#8f6849]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Scrollable Option Grid */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-5">
              {tab === 'skin' && (
                <section>
                  <h3 className="text-xs font-black text-[#5c3f2e] mb-2.5">Chọn màu da (6 tông tự nhiên)</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {AVATAR_SKINS.map(s => {
                      const active = draft.skin === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => update('skin', s.id)}
                          className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition ${
                            active
                              ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300'
                              : 'bg-white border-[#dfc9b2] hover:border-[#a6805f]'
                          }`}
                        >
                          <div className="w-11 h-11 rounded-full border-2 border-[#6e4a35] overflow-hidden shrink-0 bg-white flex items-center justify-center">
                            <FarmerAvatarSvg
                              config={{ ...draft, skin: s.id }}
                              equippedOutfit={{ ...previewOutfit, hat: null }}
                              headOnly
                              className="w-11 h-11"
                            />
                          </div>
                          <div className="text-left min-w-0">
                            <div className="text-xs font-black text-[#4e3424]">{s.label}</div>
                            <span
                              className="inline-block w-10 h-2.5 rounded-full border border-[#6e4a35]/40 mt-1"
                              style={{ backgroundColor: s.base }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {tab === 'hair' && (
                <>
                  <section>
                    <h3 className="text-xs font-black text-[#5c3f2e] mb-2">Kiểu tóc (10 kiểu)</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {AVATAR_HAIR_STYLES.map(h => {
                        const active = draft.hairStyle === h.id;
                        return (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => update('hairStyle', h.id)}
                            className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                              active
                                ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300'
                                : 'bg-white border-[#dfc9b2] hover:border-[#a6805f]'
                            }`}
                          >
                            <FarmerAvatarSvg
                              config={{ ...draft, hairStyle: h.id }}
                              equippedOutfit={{ ...previewOutfit, hat: null }}
                              headOnly
                              className="w-12 h-12"
                            />
                            <span className="text-[11px] font-black text-[#4e3424] whitespace-nowrap">
                              {h.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section>
                    <h3 className="text-xs font-black text-[#5c3f2e] mb-2">Màu tóc (12 màu)</h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {AVATAR_HAIR_COLORS.map(c => {
                        const active = draft.hairColor === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => update('hairColor', c.id)}
                            className={`p-2 rounded-2xl border-2 flex items-center gap-2 transition ${
                              active
                                ? 'bg-emerald-50 border-emerald-600 shadow-sm'
                                : 'bg-white border-[#dfc9b2] hover:border-[#a6805f]'
                            }`}
                          >
                            <span
                              className="w-6 h-6 rounded-full border-2 border-[#4e3424] shrink-0"
                              style={{ backgroundColor: c.base }}
                            />
                            <span className="text-[11px] font-black text-[#4e3424] truncate">
                              {c.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}

              {tab === 'eyes' && (
                <>
                  <section>
                    <h3 className="text-xs font-black text-[#5c3f2e] mb-2">Kiểu mắt (8 kiểu)</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {AVATAR_EYES.map(e => {
                        const active = draft.eyes === e.id;
                        return (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => update('eyes', e.id)}
                            className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                              active
                                ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300'
                                : 'bg-white border-[#dfc9b2] hover:border-[#a6805f]'
                            }`}
                          >
                            <FarmerAvatarSvg
                              config={{ ...draft, eyes: e.id }}
                              equippedOutfit={{ ...previewOutfit, hat: null, accessory: null }}
                              headOnly
                              className="w-12 h-12"
                            />
                            <span className="text-[11px] font-black text-[#4e3424] whitespace-nowrap">
                              {e.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section>
                    <h3 className="text-xs font-black text-[#5c3f2e] mb-2">Màu mắt (8 màu)</h3>
                    <div className="grid grid-cols-4 gap-2">
                      {AVATAR_EYE_COLORS.map(c => {
                        const active = (draft.eyeColor ?? 'dark_brown') === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => update('eyeColor', c.id)}
                            className={`p-2 rounded-2xl border-2 flex items-center gap-2 transition ${
                              active
                                ? 'bg-emerald-50 border-emerald-600 shadow-sm'
                                : 'bg-white border-[#dfc9b2] hover:border-[#a6805f]'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border-2 border-[#4e3424] shrink-0"
                              style={{ backgroundColor: c.base }}
                            />
                            <span className="text-[10.5px] font-black text-[#4e3424] truncate">
                              {c.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}

              {tab === 'mouth' && (
                <>
                  <section>
                    <h3 className="text-xs font-black text-[#5c3f2e] mb-2">Kiểu mũi (6 kiểu)</h3>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {AVATAR_NOSES.map(n => {
                        const active = (draft.nose ?? 'soft') === n.id;
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => update('nose', n.id)}
                            className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                              active
                                ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300'
                                : 'bg-white border-[#dfc9b2] hover:border-[#a6805f]'
                            }`}
                          >
                            <FarmerAvatarSvg
                              config={{ ...draft, nose: n.id }}
                              equippedOutfit={{ ...previewOutfit, hat: null, accessory: null }}
                              headOnly
                              className="w-11 h-11"
                            />
                            <span className="text-[10px] font-black text-[#4e3424] whitespace-nowrap">
                              {n.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section>
                    <h3 className="text-xs font-black text-[#5c3f2e] mb-2">Kiểu miệng (8 kiểu)</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {AVATAR_MOUTHS.map(m => {
                        const active = draft.mouth === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => update('mouth', m.id)}
                            className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                              active
                                ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300'
                                : 'bg-white border-[#dfc9b2] hover:border-[#a6805f]'
                            }`}
                          >
                            <FarmerAvatarSvg
                              config={{ ...draft, mouth: m.id }}
                              equippedOutfit={{ ...previewOutfit, hat: null, accessory: null }}
                              headOnly
                              className="w-12 h-12"
                            />
                            <span className="text-[11px] font-black text-[#4e3424] whitespace-nowrap">
                              {m.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}

              {tab === 'cheek' && (
                <section className="space-y-3">
                  <h3 className="text-xs font-black text-[#5c3f2e]">Má hồng &amp; Tàn nhang</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => update('blush', draft.blush === false ? true : false)}
                      className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition ${
                        draft.blush !== false
                          ? 'bg-pink-50 border-pink-500 ring-2 ring-pink-200'
                          : 'bg-white border-[#dfc9b2]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FarmerAvatarSvg
                          config={{ ...draft, blush: true }}
                          equippedOutfit={{ ...previewOutfit, hat: null, accessory: null }}
                          headOnly
                          className="w-12 h-12"
                        />
                        <div className="text-left">
                          <div className="text-xs font-black text-[#4e3424]">Má hồng phấn</div>
                          <div className="text-[11px] font-bold text-[#7c5f48]">
                            {draft.blush !== false ? 'Đang bật' : 'Đang tắt'}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-black ${
                          draft.blush !== false ? 'bg-pink-500 text-white' : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {draft.blush !== false ? 'BẬT' : 'TẮT'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => update('freckles', !draft.freckles)}
                      className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition ${
                        draft.freckles
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                          : 'bg-white border-[#dfc9b2]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FarmerAvatarSvg
                          config={{ ...draft, freckles: true }}
                          equippedOutfit={{ ...previewOutfit, hat: null, accessory: null }}
                          headOnly
                          className="w-12 h-12"
                        />
                        <div className="text-left">
                          <div className="text-xs font-black text-[#4e3424]">Tàn nhang dễ thương</div>
                          <div className="text-[11px] font-bold text-[#7c5f48]">
                            {draft.freckles ? 'Đang bật' : 'Đang tắt'}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-black ${
                          draft.freckles ? 'bg-amber-500 text-white' : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {draft.freckles ? 'BẬT' : 'TẮT'}
                      </span>
                    </button>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-3 bg-[#f4e8d4] border-t-2 border-[#d8c4ad] flex items-center justify-end gap-2.5">
          {!isFirstTime && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="px-4 py-2 rounded-2xl bg-white hover:bg-stone-100 text-[#5c3f2e] font-black text-xs border-2 border-[#b79a7d] active:translate-y-0.5"
            >
              Hủy
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:brightness-105 text-white font-black text-xs sm:text-sm border-2 border-emerald-950 shadow-[0_3px_0_#064e3b] active:translate-y-0.5 flex items-center gap-1.5 whitespace-nowrap"
          >
            {isFirstTime ? <Sparkles size={15} /> : <Check size={15} strokeWidth={3} />}
            {isFirstTime ? 'Bắt đầu làm nông' : 'Lưu khuôn mặt'}
          </button>
        </div>
      </div>
    </div>
  );
};
