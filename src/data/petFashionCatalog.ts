/**
 * Dedicated Pet Fashion Catalog module (100% separated from human fashionConfig.ts).
 * Re-exports shared 6-style outfits, 6 Signature sets per species, and safe save sanitizers.
 */
export {
  PET_COLOR_SWATCHES,
  PET_OUTFIT_SLOTS,
  SHARED_PET_OUTFIT_CATALOG,
  PET_SIGNATURE_SETS,
  getSharedPetOutfitCatalog,
  getSignatureSetsForSpecies,
  getPetSignatureImageUrl,
  getPetSignatureImageCandidates,
  getPetCommonOutfitImageUrl,
  getPetCommonOutfitImageCandidates,
  findSignatureSetById,
  findPetOutfitItemById,
  findPetHairstyleById,
  getPetHairstylesForSpecies,
  getOrCreatePetCustomization,
  sanitizePetShopState,
  createDefaultPetShopState,
} from './petShopConfig';
export type {
  PetOutfitSlot,
  PetColorSwatch,
  PetHairstyleConfig,
  PetOutfitItemConfig,
  PetSignatureSetConfig,
  PetCustomizationEntry,
  PetShopState,
} from './petShopConfig';
