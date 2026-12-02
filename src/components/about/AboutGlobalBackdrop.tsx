import React from 'react';
import { useApp } from '@/context/AppContext';
import { MOCK_MEDIA } from '@/data/mockMedia';

interface AboutGlobalBackdropProps {
  /** Override path for the single page-wide fixed background image. */
  imageSrc?: string;
}

/**
 * Layer 1 — Global Fixed Background for About Page.
 * Renders once at viewport size (`position: fixed`) behind all scrolling sections
 * so transparent cutouts reveal a single continuous scene without moving with scroll.
 */
export const AboutGlobalBackdrop: React.FC<AboutGlobalBackdropProps> = ({
  imageSrc = MOCK_MEDIA.aboutGlobalBackdrop,
}) => {
  const { theme } = useApp();

  return (
    <div
      aria-hidden="true"
      data-about-global-backdrop="true"
      className="pointer-events-none fixed inset-0 z-0 h-[100dvh] w-full select-none overflow-hidden bg-[#202A56]"
    >
      <img
        src={imageSrc}
        alt=""
        className="h-full w-full object-cover object-[60%_38%] md:object-center"
      />

      {/* Subtle palette-harmonized tint across themes */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          theme === 'dark' ? 'bg-[#1D1230]/42' : 'bg-[#202A56]/20'
        }`}
      />

      {/* Continuous subtle viewport frame revealed inside open apertures */}
      <div className="anime-halftone-contrast absolute inset-0 opacity-35" />
      <div className="absolute inset-4 border border-[#F7E4A4]/22 sm:inset-7" />
    </div>
  );
};
