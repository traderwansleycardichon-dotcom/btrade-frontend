import React from 'react';
import { container, sectionTitle } from './styles';

const features = [
  {
    title: 'Import des trades',
    text: 'Importez votre historique MT4 ou MT5 en CSV, ou synchronisez-le automatiquement. Tous vos comptes prop firm sont réunis au même endroit.',
  },
  {
    title: 'Analyse de vos habitudes',
    text: "L'analyse IA repère le revenge trading, le FOMO et la sur-exposition, puis calcule un score de discipline à partir de votre historique.",
  },
  {
    title: 'Règles de votre prop firm',
    text: 'Alertes de drawdown en temps réel, risque calculé pour chaque position, et export PDF pour votre dossier de financement.',
  },
];

export const EpureeFeatures: React.FC = () => (
  <section id="fonctionnalites" aria-labelledby="fonctionnalites-titre" className="scroll-mt-16 border-t border-border py-24">
    <div className={`${container} grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16`}>
      <h2 id="fonctionnalites-titre" className={sectionTitle}>
        Ce que fait le journal
      </h2>

      <dl className="border-b border-border">
        {features.map((feature) => (
          <div key={feature.title} className="grid gap-2 border-t border-border py-7 md:grid-cols-[15rem_1fr] md:gap-8">
            <dt className="text-[17px] font-medium">{feature.title}</dt>
            <dd className="max-w-[52ch] leading-[1.7] text-txt-2">{feature.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
