import React from 'react';
import { AboutEditorialChronicle } from '@/features/about/components/AboutEditorialChronicle';
import { AboutGlobalBackdrop } from '@/features/about/components/AboutGlobalBackdrop';
import { AboutOpeningHero } from '@/features/about/components/AboutOpeningHero';
import { AboutRevealAperture } from '@/features/about/components/AboutRevealAperture';
import { AboutScrollProgressRail } from '@/features/about/components/AboutScrollChoreography';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';

export const AboutPage: React.FC = () => {
  return (
    <div className="relative isolate min-h-[100dvh] text-[var(--text-main)]">
      {/* Top Scroll Reading Progress Line */}
      <AboutScrollProgressRail />

      {/* Layer 1: Single Fixed Page-Wide Background */}
      <AboutGlobalBackdrop />

      <SiteHeader />

      {/* Layer 2 & 3: Opaque & Transparent Content Bands Scrolling Above Layer 1 */}
      <main className="relative z-10">
        <AboutOpeningHero />
        <AboutRevealAperture />
        <AboutEditorialChronicle />
      </main>

      <div className="relative z-20 [&>footer]:mt-0">
        <SiteFooter />
      </div>
    </div>
  );
};
