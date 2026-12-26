import React, { useEffect, useMemo, useState } from 'react';
import {
  PET_COLOR_SWATCHES,
  PET_OUTFIT_SLOTS,
  PetCustomizationEntry,
  PetOutfitSlot,
  PetShopState,
  PetSignatureSetConfig,
  findPetHairstyleById,
  findPetOutfitItemById,
  findSignatureSetById,
  getOrCreatePetCustomization,
  getPetCommonOutfitImageCandidates,
  getPetCommonOutfitImageUrl,
  getPetHairstylesForSpecies,
  getPetSignatureImageCandidates,
  getPetSignatureImageUrl,
  getSharedPetOutfitCatalog,
  getSignatureSetsForSpecies,
} from '../data/petFashionCatalog';
import { getPetSpecies } from '../data/petsConfig';
import { PetSpriteArt } from './PetSpriteArt';
import { soundService } from '../services/sound';

type PetShopTab = 'hair' | 'fur' | PetOutfitSlot | 'signature';

const PetSignatureArt: React.FC<{
  setId: string;
  petId: string;
  alt: string;
  className?: string;
  fallbackNode?: React.ReactNode;
  onImageError?: () => void;
}> = ({ setId, petId, alt, className = '', fallbackNode = null, onImageError }) => {
  const candidates = useMemo(
    () => getPetSignatureImageCandidates(setId, petId),
    [setId, petId]
  );
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setExhausted(false);
  }, [setId, petId, candidates.length]);

  const currentSrc = candidates[candidateIdx] ?? getPetSignatureImageUrl(setId, petId);

  if (exhausted) {
    return <>{fallbackNode}</>;
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => {
        if (candidateIdx + 1 < candidates.length) {
          setCandidateIdx(prev => prev + 1);
        } else {
          setExhausted(true);
          onImageError?.();
        }
      }}
    />
  );
};

const PetCommonOutfitArt: React.FC<{
  itemId: string;
  petId: string;
  colorHex: string;
  alt: string;
  className?: string;
  fallbackNode?: React.ReactNode;
}> = ({ itemId, petId, colorHex, alt, className = '', fallbackNode = null }) => {
  const candidates = useMemo(
    () => getPetCommonOutfitImageCandidates(itemId, petId),
    [itemId, petId]
  );
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setExhausted(false);
  }, [itemId, petId, candidates.length]);

  const currentSrc = candidates[candidateIdx] ?? getPetCommonOutfitImageUrl(itemId, petId);

  if (exhausted) {
    return <>{fallbackNode}</>;
  }

  return (
    <div className={`relative ${className}`}>
      <img
        src={currentSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-contain"
        onError={() => {
          if (candidateIdx + 1 < candidates.length) {
            setCandidateIdx(prev => prev + 1);
          } else {
            setExhausted(true);
          }
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: colorHex,
          mixBlendMode: 'multiply',
          opacity: 0.72,
          WebkitMaskImage: `url("${currentSrc}")`,
          maskImage: `url("${currentSrc}")`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />
    </div>
  );
};

/**
 * Layered SVG overlay rendering custom Pet Shop hairstyle, fur tint,
 * and 4 outfit slots (6 shared styles OR 6 Signature sets per species).
 * Safely ignores removed/invalid legacy item IDs (falls back to none).
 */
const COMMON_OVERLAY_LAYOUT: Record<PetOutfitSlot, string> = {
  hat: 'top-[4%] left-1/2 -translate-x-1/2 w-[56%] h-[42%]',
  outfit: 'top-[38%] left-1/2 -translate-x-1/2 w-[58%] h-[46%]',
  shoes: 'bottom-[4%] left-1/2 -translate-x-1/2 w-[48%] h-[28%]',
  glasses: 'top-[24%] left-1/2 -translate-x-1/2 w-[44%] h-[26%]',
};

/**
 * Layered overlay rendering custom Pet Shop hairstyle, fur tint,
 * and 4 outfit slots (real tinted PNGs with safe SVG fallback).
 */
export const PetCustomLayers: React.FC<{
  petId?: string;
  customization?: PetCustomizationEntry | null;
  className?: string;
}> = ({ petId, customization, className = '' }) => {
  if (!customization) return null;
  const hair = customization.hairstyleId ? findPetHairstyleById(customization.hairstyleId) : undefined;
  const hairColor = customization.hairColor || '#f4a261';
  const furColor = customization.furColor || null;
  const hatItem = customization.equippedBySlot.hat ? findPetOutfitItemById(customization.equippedBySlot.hat) : undefined;
  const outfitItem = customization.equippedBySlot.outfit ? findPetOutfitItemById(customization.equippedBySlot.outfit) : undefined;
  const shoesItem = customization.equippedBySlot.shoes ? findPetOutfitItemById(customization.equippedBySlot.shoes) : undefined;
  const glassesItem = customization.equippedBySlot.glasses ? findPetOutfitItemById(customization.equippedBySlot.glasses) : undefined;

  const hatColor = customization.slotColors.hat || hatItem?.defaultColor || '#f07167';
  const outfitColor = customization.slotColors.outfit || outfitItem?.defaultColor || '#76c7a8';
  const shoesColor = customization.slotColors.shoes || shoesItem?.defaultColor || '#63b3ed';
  const glassesColor = customization.slotColors.glasses || glassesItem?.defaultColor || '#374151';

  const resolvedPetId = petId || 'red_panda';

  return (
    <div className={`pointer-events-none absolute inset-0 w-full h-full overflow-visible ${className}`} aria-hidden="true">
      {/* Subtle fur dye & hairstyle SVG layer */}
      {(furColor || (hair && hair.styleIndex > 0)) && (
        <svg viewBox="0 0 200 185" className="absolute inset-0 w-full h-full overflow-visible">
          {furColor && (
            <ellipse
              cx="100"
              cy="104"
              rx="54"
              ry="58"
              fill={furColor}
              opacity="0.22"
              style={{ mixBlendMode: 'multiply' }}
            />
          )}
          {hair && hair.styleIndex > 0 && (
            <g fill={hairColor} stroke="#4a3531" strokeWidth="2" strokeLinejoin="round">
              {hair.styleIndex === 1 && (
                <>
                  <circle cx="85" cy="48" r="9" />
                  <circle cx="100" cy="42" r="11" />
                  <circle cx="115" cy="48" r="9" />
                </>
              )}
              {hair.styleIndex === 2 && (
                <path d="M 68 62 Q 72 34 100 34 Q 128 34 132 62 Q 116 52 100 54 Q 84 52 68 62 Z" />
              )}
              {hair.styleIndex === 3 && (
                <path d="M 76 52 L 84 30 L 96 44 L 104 24 L 112 44 L 124 32 L 126 54 Q 100 48 76 52 Z" />
              )}
              {hair.styleIndex === 4 && (
                <>
                  <circle cx="72" cy="44" r="11" />
                  <circle cx="128" cy="44" r="11" />
                  <path d="M 80 50 Q 100 38 120 50" fill="none" strokeWidth="6" stroke={hairColor} />
                </>
              )}
              {hair.styleIndex === 5 && (
                <path d="M 66 56 C 74 30 98 30 108 42 C 118 30 136 38 134 58 C 118 46 86 46 66 56 Z" />
              )}
            </g>
          )}
        </svg>
      )}

      {/* Outfit PNG layer (with SVG fallback) */}
      {outfitItem && (
        <PetCommonOutfitArt
          itemId={outfitItem.id}
          petId={resolvedPetId}
          colorHex={outfitColor}
          alt={outfitItem.name}
          className={`!absolute ${COMMON_OVERLAY_LAYOUT.outfit}`}
          fallbackNode={
            <svg viewBox="0 0 200 185" className="absolute inset-0 w-full h-full overflow-visible">
              <g stroke="#4a3531" strokeWidth="2.2" strokeLinejoin="round">
                <path d="M 68 112 Q 100 104 132 112 L 136 149 Q 100 156 64 149 Z" fill={outfitColor} />
                <circle cx="100" cy="126" r="3" fill="#fffdf7" opacity="0.9" strokeWidth="1.2" />
                <circle cx="100" cy="138" r="3" fill="#fffdf7" opacity="0.9" strokeWidth="1.2" />
              </g>
            </svg>
          }
        />
      )}

      {/* Shoes PNG layer (with SVG fallback) */}
      {shoesItem && (
        <PetCommonOutfitArt
          itemId={shoesItem.id}
          petId={resolvedPetId}
          colorHex={shoesColor}
          alt={shoesItem.name}
          className={`!absolute ${COMMON_OVERLAY_LAYOUT.shoes}`}
          fallbackNode={
            <svg viewBox="0 0 200 185" className="absolute inset-0 w-full h-full overflow-visible">
              <g stroke="#4a3531" strokeWidth="2">
                <ellipse cx="80" cy="162" rx="13" ry="7.5" fill={shoesColor} />
                <ellipse cx="120" cy="162" rx="13" ry="7.5" fill={shoesColor} />
              </g>
            </svg>
          }
        />
      )}

      {/* Glasses PNG layer (with SVG fallback) */}
      {glassesItem && (
        <PetCommonOutfitArt
          itemId={glassesItem.id}
          petId={resolvedPetId}
          colorHex={glassesColor}
          alt={glassesItem.name}
          className={`!absolute ${COMMON_OVERLAY_LAYOUT.glasses}`}
          fallbackNode={
            <svg viewBox="0 0 200 185" className="absolute inset-0 w-full h-full overflow-visible">
              <g stroke={glassesColor} strokeWidth="3" fill="rgba(255,255,255,0.28)">
                <rect x="69" y="74" width="26" height="17" rx="8" />
                <rect x="105" y="74" width="26" height="17" rx="8" />
                <line x1="95" y1="82" x2="105" y2="82" strokeWidth="2.8" />
              </g>
            </svg>
          }
        />
      )}

      {/* Hat PNG layer (with SVG fallback) */}
      {hatItem && (
        <PetCommonOutfitArt
          itemId={hatItem.id}
          petId={resolvedPetId}
          colorHex={hatColor}
          alt={hatItem.name}
          className={`!absolute ${COMMON_OVERLAY_LAYOUT.hat}`}
          fallbackNode={
            <svg viewBox="0 0 200 185" className="absolute inset-0 w-full h-full overflow-visible">
              <g fill={hatColor} stroke="#4a3531" strokeWidth="2.2" strokeLinejoin="round">
                <path d="M 72 48 C 72 24 128 24 128 48 Z" />
                <rect x="69" y="42" width="62" height="9" rx="4.5" />
                <circle cx="100" cy="22" r="6" fill="#fffdf7" />
              </g>
            </svg>
          }
        />
      )}
    </div>
  );
};

interface PetShopModalProps {
  ownedPets: string[];
  activePetId: string;
  petShop?: PetShopState;
  playerCoins: number;
  playerGems: number;
  onBuyOrEquipOutfit: (
    petId: string,
    itemId: string,
    colorHex?: string
  ) => { ok: boolean; reason?: string; alreadyOwned?: boolean };
  onEquipSignatureSet?: (petId: string, setId: string) => { ok: boolean; reason?: string };
  onUnequipSlot: (petId: string, slot: PetOutfitSlot) => boolean;
  onSetSlotColor: (petId: string, slot: PetOutfitSlot, colorHex: string) => boolean;
  onBuyOrSelectHairstyle: (
    petId: string,
    hairId: string,
    hairColor?: string
  ) => { ok: boolean; reason?: string };
  onBuyOrSelectFurColor: (petId: string, colorHex: string | null) => { ok: boolean; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const PetShopModal: React.FC<PetShopModalProps> = ({
  ownedPets,
  activePetId,
  petShop,
  playerCoins,
  playerGems,
  onBuyOrEquipOutfit,
  onEquipSignatureSet,
  onUnequipSlot,
  onSetSlotColor,
  onBuyOrSelectHairstyle,
  onBuyOrSelectFurColor,
  onShowToast,
  onClose,
}) => {
  const safeOwned = useMemo(() => (Array.isArray(ownedPets) ? ownedPets : []), [ownedPets]);
  const [selectedPetId, setSelectedPetId] = useState<string>(
    safeOwned.includes(activePetId) ? activePetId : safeOwned[0] ?? ''
  );
  const [tab, setTab] = useState<PetShopTab>('hat');
  const [pickedColor, setPickedColor] = useState<string>(PET_COLOR_SWATCHES[0].hex);
  const [previewSignatureSet, setPreviewSignatureSet] = useState<PetSignatureSetConfig | null>(null);
  const [previewImageFailed, setPreviewImageFailed] = useState(false);

  useEffect(() => {
    if (safeOwned.length === 0) {
      if (selectedPetId !== '') setSelectedPetId('');
      setPreviewSignatureSet(null);
      return;
    }
    if (!safeOwned.includes(selectedPetId)) {
      setSelectedPetId(safeOwned[0]);
    }
    setPreviewSignatureSet(null);
  }, [safeOwned, selectedPetId]);

  const species = getPetSpecies(selectedPetId || 'yellow_dog');
  const customization = getOrCreatePetCustomization(petShop, selectedPetId || 'yellow_dog');
  const ownedItemIds = new Set(petShop?.ownedItemIds ?? []);
  const ownedHairIds = new Set(petShop?.ownedHairstyleIds ?? []);
  const ownedFurColors = new Set(petShop?.ownedFurColors?.[selectedPetId] ?? []);
  const unlockedSignatureIds = new Set(petShop?.unlockedSignatureIds ?? []);

  const hairstyles = useMemo(() => getPetHairstylesForSpecies(selectedPetId), [selectedPetId]);
  const sharedSlotItems = useMemo(
    () => (tab === 'hair' || tab === 'fur' || tab === 'signature' ? [] : getSharedPetOutfitCatalog(tab)),
    [tab]
  );
  const signatureSets = useMemo(() => getSignatureSetsForSpecies(selectedPetId), [selectedPetId]);

  const equippedSignatureSet = useMemo(() => {
    const hatSetId = customization.equippedBySlot.hat
      ? findPetOutfitItemById(customization.equippedBySlot.hat)?.signatureSetId
      : undefined;
    if (!hatSetId) return undefined;
    const outfitSetId = customization.equippedBySlot.outfit
      ? findPetOutfitItemById(customization.equippedBySlot.outfit)?.signatureSetId
      : undefined;
    const shoesSetId = customization.equippedBySlot.shoes
      ? findPetOutfitItemById(customization.equippedBySlot.shoes)?.signatureSetId
      : undefined;
    const glassesSetId = customization.equippedBySlot.glasses
      ? findPetOutfitItemById(customization.equippedBySlot.glasses)?.signatureSetId
      : undefined;

    if (
      outfitSetId === hatSetId &&
      shoesSetId === hatSetId &&
      glassesSetId === hatSetId
    ) {
      return findSignatureSetById(hatSetId);
    }
    return undefined;
  }, [customization.equippedBySlot]);

  const displayedSignatureSet =
    previewSignatureSet && previewSignatureSet.petId === selectedPetId
      ? previewSignatureSet
      : equippedSignatureSet;

  useEffect(() => {
    setPreviewImageFailed(false);
  }, [displayedSignatureSet?.id, selectedPetId]);

  const previewCustomization: PetCustomizationEntry = useMemo(() => {
    if (!previewSignatureSet || previewSignatureSet.petId !== selectedPetId) {
      return customization;
    }
    return {
      ...customization,
      equippedBySlot: {
        hat: previewSignatureSet.items.hat.id,
        outfit: previewSignatureSet.items.outfit.id,
        shoes: previewSignatureSet.items.shoes.id,
        glasses: previewSignatureSet.items.glasses.id,
      },
      slotColors: {
        hat: previewSignatureSet.items.hat.defaultColor,
        outfit: previewSignatureSet.items.outfit.defaultColor,
        shoes: previewSignatureSet.items.shoes.defaultColor,
        glasses: previewSignatureSet.items.glasses.defaultColor,
      },
    };
  }, [customization, previewSignatureSet, selectedPetId]);

  const tabs: Array<{ id: PetShopTab; label: string; icon: string }> = [
    { id: 'hair', label: 'Kiểu tóc', icon: '💇' },
    { id: 'fur', label: 'Màu lông', icon: '🎨' },
    ...PET_OUTFIT_SLOTS.map(s => ({ id: s.id as PetShopTab, label: `${s.label} (6)`, icon: s.icon })),
    { id: 'signature', label: `Signature (${signatureSets.length})`, icon: '✨' },
  ];

  const handleApplyColor = (hex: string) => {
    soundService.playClick();
    setPickedColor(hex);
    if (previewSignatureSet) {
      setPreviewSignatureSet(null);
    }
    if (tab === 'hair' && customization.hairstyleId) {
      onBuyOrSelectHairstyle(selectedPetId, customization.hairstyleId, hex);
    } else if (tab !== 'hair' && tab !== 'fur' && tab !== 'signature' && customization.equippedBySlot[tab]) {
      onSetSlotColor(selectedPetId, tab, hex);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] bg-black/55 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4">
      <div className="bg-[#fffaf2] border-4 border-[#6c4732] rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-[0_18px_48px_rgba(48,28,16,0.45)]">
        {/* Header */}
        <div className="shrink-0 px-4 py-3 bg-gradient-to-r from-[#f08b7e] via-[#f4a28c] to-[#f7c59f] border-b-[3px] border-[#6c4732] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-white drop-shadow-[0_2px_0_rgba(108,71,50,0.6)] truncate">
              🎀 Pet Shop — Thời Trang Thú Cưng
            </h2>
            <p className="text-[11px] font-bold text-[#5a3320] truncate">
              6 kiểu đồ chung/slot (đổi màu bằng xu) · 6 bộ Signature riêng cho từng loài (mở qua nhiệm vụ)
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-1 rounded-xl bg-amber-100 border-2 border-amber-900 text-xs font-black text-amber-950 tabular-nums">
              🪙 {playerCoins.toLocaleString('vi-VN')}
            </span>
            <span className="hidden sm:inline px-2.5 py-1 rounded-xl bg-sky-100 border-2 border-sky-900 text-xs font-black text-sky-950 tabular-nums">
              💎 {playerGems}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-black border-2 border-rose-950 shadow-[0_2px_0_#881337] cursor-pointer"
              aria-label="Đóng Pet Shop"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Owned Pet Species Selector */}
        <div className="shrink-0 px-3 py-2 bg-[#f5e3cc] border-b border-[#d9b896] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-black text-[#6c4732] shrink-0">Chọn bé:</span>
          {safeOwned.map(pid => {
            const sp = getPetSpecies(pid);
            const active = pid === selectedPetId;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSelectedPetId(pid);
                  setPreviewSignatureSet(null);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-black border-2 whitespace-nowrap shrink-0 flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-[#6c4732] text-amber-50 border-[#4a2e1d] shadow-[0_2px_0_#3b2214]'
                    : 'bg-white text-[#6c4732] border-[#d9b896] hover:bg-[#fff3e2]'
                }`}
              >
                <span>{sp.icon}</span>
                <span>{sp.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Body: Live preview left + Catalog right */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Live Pet Preview */}
          <div className="shrink-0 md:w-[270px] p-3 bg-gradient-to-b from-[#fcefd8] to-[#f4e0c2] border-b md:border-b-0 md:border-r-2 border-[#dfc29e] flex flex-col items-center justify-between gap-2">
            <div className="text-center">
              <div className="text-sm font-black text-[#5c3a24]">{species.name}</div>
              <div className="text-[10.5px] font-bold text-[#8c6244]">
                {previewSignatureSet
                  ? `Đang xem trước: ${previewSignatureSet.name}`
                  : equippedSignatureSet
                  ? `Đang mặc: ${equippedSignatureSet.name}`
                  : 'Đồ chung mua bằng xu • Đổi màu tự do'}
              </div>
            </div>

            <div className="relative w-40 h-36 sm:w-48 sm:h-44 flex items-center justify-center rounded-3xl bg-white/75 border-2 border-[#d9b896] shadow-inner overflow-hidden">
              {displayedSignatureSet && !previewImageFailed ? (
                <PetSignatureArt
                  setId={displayedSignatureSet.id}
                  petId={selectedPetId}
                  alt={`${species.name} - ${displayedSignatureSet.name}`}
                  className="w-full h-full object-contain p-1.5"
                  onImageError={() => setPreviewImageFailed(true)}
                  fallbackNode={
                    <>
                      <PetSpriteArt
                        breed={species}
                        mood="happy"
                        className="w-full h-full"
                      />
                      <PetCustomLayers petId={selectedPetId} customization={previewCustomization} />
                    </>
                  }
                />
              ) : (
                <>
                  <PetSpriteArt
                    breed={species}
                    mood="happy"
                    className="w-full h-full"
                  />
                  <PetCustomLayers petId={selectedPetId} customization={previewCustomization} />
                </>
              )}
              {previewSignatureSet && (
                <button
                  type="button"
                  onClick={() => setPreviewSignatureSet(null)}
                  className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black border border-rose-900 shadow cursor-pointer"
                >
                  Thoát thử
                </button>
              )}
            </div>

            {/* Active Color Picker Swatches (for shared outfits & hair) */}
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-[10.5px] font-black text-[#6c4732]">
                <span>🎨 Bảng màu chọn nhanh</span>
                <span
                  className="w-4 h-4 rounded-full border border-[#5c3a24]"
                  style={{ backgroundColor: pickedColor }}
                />
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {PET_COLOR_SWATCHES.map(sw => (
                  <button
                    key={sw.id}
                    type="button"
                    title={sw.label}
                    onClick={() => handleApplyColor(sw.hex)}
                    style={{ backgroundColor: sw.hex }}
                    className={`w-full aspect-square rounded-full border-2 transition cursor-pointer ${
                      pickedColor === sw.hex
                        ? 'border-[#3e2415] scale-110 shadow-md'
                        : 'border-white/90 hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Catalog */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Slot Tabs */}
            <div className="shrink-0 px-3 py-2 bg-[#f8ecda] border-b border-[#e2c6a8] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {tabs.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab(t.id);
                    if (t.id !== 'signature') setPreviewSignatureSet(null);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border-2 whitespace-nowrap shrink-0 transition cursor-pointer ${
                    tab === t.id
                      ? t.id === 'signature'
                        ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white border-violet-900 shadow-[0_2px_0_#4c1d95]'
                        : 'bg-[#f08b7e] text-white border-[#be584b] shadow-[0_2px_0_#be584b]'
                      : 'bg-white text-[#6c4732] border-[#dfc29e] hover:bg-[#fff4e6]'
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* Catalog Items */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3">
              {tab === 'hair' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {hairstyles.map(hair => {
                    const isOwned = hair.priceCoins === 0 || ownedHairIds.has(hair.id);
                    const isEquipped = customization.hairstyleId === hair.id;
                    return (
                      <div
                        key={hair.id}
                        className={`rounded-2xl border-2 p-2.5 flex flex-col justify-between gap-2 bg-white shadow-sm ${
                          isEquipped ? 'border-emerald-500 bg-emerald-50/70' : 'border-[#e0c4a6]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{hair.icon}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-[#5c3a24] truncate">
                              {hair.name.replace(/\s*\([^)]*\)$/, '')}
                            </div>
                            <div className="text-[10px] font-bold text-[#8c6244]">
                              {hair.priceCoins === 0 ? 'Miễn phí' : `${hair.priceCoins} 🪙`}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const res = onBuyOrSelectHairstyle(selectedPetId, hair.id, pickedColor);
                            if (res.ok) {
                              soundService.playCoin();
                              onShowToast(`Đã áp dụng kiểu tóc cho ${species.shortName}!`, 'success');
                            } else {
                              onShowToast(res.reason ?? 'Không đủ Vàng!', 'error');
                            }
                          }}
                          className={`w-full py-1.5 rounded-xl text-[11px] font-black border-2 transition cursor-pointer ${
                            isEquipped
                              ? 'bg-emerald-500 text-white border-emerald-800'
                              : isOwned
                              ? 'bg-sky-500 hover:bg-sky-600 text-white border-sky-800'
                              : 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-amber-800'
                          }`}
                        >
                          {isEquipped ? 'Đang dùng' : isOwned ? 'Chọn & Đổi màu' : `Mở • ${hair.priceCoins}🪙`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'fur' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-2xl p-2.5">
                    <span className="text-xs font-bold text-amber-900">
                      Mỗi màu lông mới: <strong>250 🪙</strong> (mở 1 lần đổi lại miễn phí cho {species.shortName})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onBuyOrSelectFurColor(selectedPetId, null);
                        soundService.playClick();
                        onShowToast(`Đã khôi phục màu lông gốc cho ${species.shortName}.`, 'info');
                      }}
                      className="px-2.5 py-1 rounded-xl bg-white border border-amber-700 text-[11px] font-black text-amber-900 whitespace-nowrap cursor-pointer"
                    >
                      Màu gốc
                    </button>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {PET_COLOR_SWATCHES.map(sw => {
                      const isOwned = ownedFurColors.has(sw.hex);
                      const isActive = customization.furColor === sw.hex;
                      return (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() => {
                            const res = onBuyOrSelectFurColor(selectedPetId, sw.hex);
                            if (res.ok) {
                              soundService.playCoin();
                              onShowToast(`Đã nhuộm lông ${sw.label} cho ${species.shortName}!`, 'success');
                            } else {
                              onShowToast(res.reason ?? 'Không đủ Vàng!', 'error');
                            }
                          }}
                          className={`rounded-2xl border-2 p-2.5 flex flex-col items-center gap-1.5 bg-white transition cursor-pointer ${
                            isActive ? 'border-emerald-600 ring-2 ring-emerald-300' : 'border-[#e0c4a6] hover:border-[#b07d56]'
                          }`}
                        >
                          <span
                            className="w-10 h-10 rounded-full border-2 border-[#6c4732] shadow-inner"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <span className="text-[11px] font-black text-[#5c3a24]">{sw.label}</span>
                          <span className="text-[10px] font-bold text-amber-800">
                            {isActive ? 'Đang dùng' : isOwned ? 'Đã mở' : '250 🪙'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {tab === 'signature' && (
                <div className="space-y-2.5">
                  <div className="px-3 py-2 rounded-2xl bg-violet-50 border border-violet-300 text-[11px] font-bold text-violet-950">
                    ✨ Bộ <strong>Signature</strong> được thiết kế riêng cho <strong>{species.name}</strong> —{' '}
                    <strong>KHÔNG bán bằng xu</strong>, chỉ mở khóa thông qua Nhiệm vụ hoặc Sự kiện.
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {signatureSets.map(set => {
                      const isUnlocked = unlockedSignatureIds.has(set.id);
                      const isPreviewing = previewSignatureSet?.id === set.id;
                      const isFullyEquipped =
                        customization.equippedBySlot.hat === set.items.hat.id &&
                        customization.equippedBySlot.outfit === set.items.outfit.id &&
                        customization.equippedBySlot.shoes === set.items.shoes.id &&
                        customization.equippedBySlot.glasses === set.items.glasses.id;

                      return (
                        <div
                          key={set.id}
                          className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 bg-white shadow-sm ${
                            isFullyEquipped
                              ? 'border-emerald-500 bg-emerald-50/70'
                              : isPreviewing
                              ? 'border-violet-500 ring-2 ring-violet-200'
                              : isUnlocked
                              ? 'border-violet-400'
                              : 'border-[#e0c4a6]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className="w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl shrink-0 overflow-hidden"
                              style={{
                                backgroundColor: set.accentColor,
                                borderColor: set.themeColor,
                              }}
                            >
                              <PetSignatureArt
                                setId={set.id}
                                petId={selectedPetId}
                                alt={set.name}
                                className="w-full h-full object-contain p-0.5"
                                fallbackNode={<span>{set.icon}</span>}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-black text-[#5c3a24] leading-tight">
                                  {set.name}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-black border whitespace-nowrap ${
                                    isUnlocked
                                      ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                                      : 'bg-violet-100 text-violet-900 border-violet-300'
                                  }`}
                                >
                                  {isUnlocked ? '✓ Đã mở khóa' : 'Nhiệm vụ · Chưa mở'}
                                </span>
                              </div>
                              <p className="text-[10px] font-semibold text-[#8c6244] mt-0.5 leading-snug">
                                {set.description}
                              </p>
                            </div>
                          </div>

                          {/* 4 items inside the Signature set */}
                          <div className="grid grid-cols-2 gap-1 text-[9.5px] font-bold text-[#64422a]">
                            {([set.items.hat, set.items.outfit, set.items.shoes, set.items.glasses] as const).map(it => (
                              <div
                                key={it.id}
                                className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-[#fff7e6] border border-[#e6cfb5] truncate"
                              >
                                <span>{it.icon}</span>
                                <span className="truncate">{it.name}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                setPreviewSignatureSet(isPreviewing ? null : set);
                              }}
                              className={`flex-1 py-1.5 rounded-xl text-[10.5px] font-black border-2 transition cursor-pointer ${
                                isPreviewing
                                  ? 'bg-violet-600 text-white border-violet-900'
                                  : 'bg-violet-50 hover:bg-violet-100 text-violet-900 border-violet-300'
                              }`}
                            >
                              {isPreviewing ? 'Đang xem thử' : '👁 Xem trước'}
                            </button>

                            {isUnlocked ? (
                              <button
                                type="button"
                                onClick={() => {
                                  soundService.playClick();
                                  const res = onEquipSignatureSet?.(selectedPetId, set.id);
                                  if (res?.ok) {
                                    setPreviewSignatureSet(null);
                                    onShowToast(`Đã mặc trọn bộ ${set.name}!`, 'success');
                                  } else {
                                    onShowToast(res?.reason ?? 'Không thể mặc bộ Signature!', 'error');
                                  }
                                }}
                                className={`flex-1 py-1.5 rounded-xl text-[10.5px] font-black border-2 transition cursor-pointer ${
                                  isFullyEquipped
                                    ? 'bg-emerald-600 text-white border-emerald-900'
                                    : 'bg-sky-500 hover:bg-sky-600 text-white border-sky-800'
                                }`}
                              >
                                {isFullyEquipped ? '✓ Đang mặc' : 'Mặc cả bộ'}
                              </button>
                            ) : (
                              <span className="flex-1 py-1.5 rounded-xl text-[10px] font-black text-center bg-stone-100 text-stone-500 border-2 border-stone-300 select-none">
                                🔒 Chưa mở
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {tab !== 'hair' && tab !== 'fur' && tab !== 'signature' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  {sharedSlotItems.map((item, idx) => {
                    const isOwned = ownedItemIds.has(item.id);
                    const isEquipped = customization.equippedBySlot[item.slot] === item.id;
                    const activeColor = isEquipped
                      ? customization.slotColors[item.slot] ?? item.defaultColor
                      : pickedColor;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border-2 p-2.5 flex flex-col justify-between gap-2 bg-white shadow-sm ${
                          isEquipped ? 'border-emerald-500 bg-emerald-50/70' : 'border-[#e0c4a6]'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div
                            className="w-10 h-10 rounded-xl border-2 border-[#6c4732]/30 flex items-center justify-center text-xl shrink-0 overflow-hidden"
                            style={{ backgroundColor: `${activeColor}22` }}
                          >
                            <PetCommonOutfitArt
                              itemId={item.id}
                              petId={selectedPetId}
                              colorHex={activeColor}
                              alt={item.name}
                              className="w-full h-full p-0.5"
                              fallbackNode={<span>{item.icon}</span>}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11.5px] font-black text-[#5c3a24] leading-tight">
                              #{idx + 1} {item.name}
                            </div>
                            <div className="text-[9.5px] font-semibold text-[#8c6244] mt-0.5 line-clamp-2">
                              {item.description}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {isEquipped ? (
                            <button
                              type="button"
                              onClick={() => {
                                onUnequipSlot(selectedPetId, item.slot);
                                soundService.playClick();
                              }}
                              className="flex-1 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 border-2 border-rose-400 text-[11px] font-black cursor-pointer"
                            >
                              Tháo ra
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onBuyOrEquipOutfit(selectedPetId, item.id, pickedColor);
                                if (res.ok) {
                                  soundService.playCoin();
                                  onShowToast(
                                    res.alreadyOwned
                                      ? `Đã mặc ${item.name} cho ${species.shortName}!`
                                      : `Đã mua & mặc ${item.name} (dùng chung cho mọi bé)!`,
                                    'success'
                                  );
                                } else {
                                  onShowToast(res.reason ?? 'Không thể mua!', 'error');
                                }
                              }}
                              className={`flex-1 py-1.5 rounded-xl text-[11px] font-black border-2 transition cursor-pointer ${
                                isOwned
                                  ? 'bg-sky-500 hover:bg-sky-600 text-white border-sky-800'
                                  : 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-amber-800'
                              }`}
                            >
                              {isOwned ? 'Mặc ngay' : `${item.priceCoins}🪙`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
