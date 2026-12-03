import type { ProductCategory } from '@/shared/types';

/**
 * Centralized mock visual assets for Shirone Mika prototype.
 * Replace these files in /public/mock/ or update paths here when official assets arrive.
 */
export const MOCK_MEDIA = {
  characterKeyVisual: '/mock/mika-character.jpg',
  celestialStage: '/mock/celestial-stage.jpg',
  celestialStageGalaxy: '/mock/celestial-stage-galaxy.jpg',
  /** Single full-viewport fixed background image rendered behind About page layers. */
  aboutGlobalBackdrop: '/mock/celestial-stage.jpg',
  /** Galaxy dark theme violet-plum variant for About page fixed backdrop. */
  aboutGlobalBackdropDark: '/mock/celestial-stage-galaxy.jpg',
  merch: {
    albums: '/mock/merch-album.jpg',
    standee: '/mock/merch-standee.jpg',
    prints: '/mock/merch-print.jpg',
    keychains: '/mock/merch-keychain.jpg',
  } satisfies Record<ProductCategory, string>,
};
