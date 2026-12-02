import React from 'react';
import { AboutEditorialChronicle } from '@/components/about/AboutEditorialChronicle';
import { AboutGlobalBackdrop } from '@/components/about/AboutGlobalBackdrop';
import { AboutOpeningHero } from '@/components/about/AboutOpeningHero';
import { AboutRevealAperture } from '@/components/about/AboutRevealAperture';
import { AboutScrollProgressRail } from '@/components/about/AboutScrollChoreography';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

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
