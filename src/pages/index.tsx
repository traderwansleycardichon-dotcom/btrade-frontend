import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { EpureeNavbar } from '../components/landing-epuree/EpureeNavbar';
import { EpureeHero } from '../components/landing-epuree/EpureeHero';
import { EpureeFeatures } from '../components/landing-epuree/EpureeFeatures';
import { EpureePricing } from '../components/landing-epuree/EpureePricing';
import { EpureeFaq } from '../components/landing-epuree/EpureeFaq';
import { EpureeClosing, EpureeFooter } from '../components/landing-epuree/EpureeFooter';

/**
 * Page d'accueil publique (design épuré).
 * Thème sombre par défaut, ?theme=doux pour la variante claire.
 */
const LandingPage: React.FC = () => {
  const [params] = useSearchParams();
  const theme = params.get('theme') === 'doux' ? 'doux' : 'sombre';

  return (
    <div data-theme={theme} className="landing-epuree min-h-screen bg-bg text-[16px] text-txt antialiased">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--btn-bg)] focus:px-4 focus:py-2 focus:text-[color:var(--btn-txt)]"
      >
        Aller au contenu
      </a>
      <EpureeNavbar />
      <main id="contenu">
        <EpureeHero />
        <EpureeFeatures />
        <EpureePricing />
        <EpureeFaq />
        <EpureeClosing />
      </main>
      <EpureeFooter />
    </div>
  );
};

export default LandingPage;
