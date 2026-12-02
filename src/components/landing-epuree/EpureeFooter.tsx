import React from 'react';
import { Link } from 'react-router-dom';
import { container, focusRing, primaryButton, sectionTitle } from './styles';

export const EpureeClosing: React.FC = () => (
  <section aria-labelledby="conclusion-titre" className="border-t border-border py-24">
    <div className={`${container} flex flex-col gap-8 md:flex-row md:items-center md:justify-between`}>
      <div>
        <h2 id="conclusion-titre" className={sectionTitle}>
          Essayez le journal pendant 7 jours.
        </h2>
        <p className="mt-3 text-txt-2">Sans carte bancaire et sans engagement.</p>
      </div>
      <Link to="/register" className={`${primaryButton('lg')} self-start md:self-auto`}>
        Commencer gratuitement
      </Link>
    </div>
  </section>
);

export const EpureeFooter: React.FC = () => (
  <footer className="border-t border-border">
    <div className={`${container} flex flex-col gap-6 py-10 text-[13px] leading-relaxed text-txt-2 md:flex-row md:items-start md:justify-between`}>
      <div className="max-w-md space-y-2">
        <p>© {new Date().getFullYear()} Haitian Wall Street Analytics. Tous droits réservés.</p>
        <p>
          Le trading comporte des risques importants. Assurez-vous de les comprendre avant de vous
          engager.
        </p>
      </div>
      <ul className="flex gap-6">
        <li>
          <Link to="/legal/privacy" className={`rounded-sm hover:text-txt ${focusRing}`}>
            Confidentialité
          </Link>
        </li>
        <li>
          <Link to="/legal/terms" className={`rounded-sm hover:text-txt ${focusRing}`}>
            Conditions
          </Link>
        </li>
      </ul>
    </div>
  </footer>
);
