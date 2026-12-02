import React from 'react';
import { AboutEditorialChronicle } from '@/components/about/AboutEditorialChronicle';
import { AboutOpeningHero } from '@/components/about/AboutOpeningHero';
import { AboutScrollRevealStage } from '@/components/about/AboutScrollRevealStage';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      <main>
        <AboutOpeningHero />
        <AboutScrollRevealStage />
        <AboutEditorialChronicle />
      </main>

      <SiteFooter />
    </div>
  );
};
