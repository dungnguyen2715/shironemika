import React from 'react';
import { useApp } from '@/shared/context/AppContext';
import { MOCK_MEDIA } from '@/shared/data/mockMedia';

interface AboutGlobalBackdropProps {
  /** Override path for Starlight theme fixed background image. */
  imageSrc?: string;
  /** Override path for Galaxy (dark violet) theme fixed background image. */
  darkImageSrc?: string;
}

/**
 * Layer 1 — Global Fixed Background for About Page.
 * Renders once at viewport size (`position: fixed`) behind all scrolling sections
 * and cross-fades between Starlight Midnight Blue and Galaxy Deep Nebula Violet.
 */
export const AboutGlobalBackdrop: React.FC<AboutGlobalBackdropProps> = ({
  imageSrc = MOCK_MEDIA.aboutGlobalBackdrop,
  darkImageSrc = MOCK_MEDIA.aboutGlobalBackdropDark,
}) => {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      data-about-global-backdrop="true"
      className={`pointer-events-none fixed inset-0 z-0 h-[100dvh] w-full select-none overflow-hidden transition-colors duration-500 ${
        isDark ? 'bg-[#35234F]' : 'bg-[#202A56]'
      }`}
    >
      {/* Starlight Light-Mode Celestial Stage */}
      <img
        src={imageSrc}
        alt=""
        className={`absolute inset-0 h-full w-full object-cover object-[60%_38%] transition-opacity duration-500 md:object-center ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Galaxy Dark-Mode Deep Nebula Violet Stage */}
      <img
        src={darkImageSrc}
        alt=""
        className={`absolute inset-0 h-full w-full object-cover object-[60%_38%] transition-opacity duration-500 md:object-center ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Theme-harmonized atmosphere tint */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isDark ? 'bg-[#35234F]/22' : 'bg-[#202A56]/18'
        }`}
      />

      {/* Continuous subtle viewport frame revealed inside open apertures */}
      <div className="anime-halftone-contrast absolute inset-0 opacity-35" />
      <div className="absolute inset-4 border border-[#F7E4A4]/25 sm:inset-7" />
    </div>
  );
};
