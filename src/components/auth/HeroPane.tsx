import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../../contexts/SettingsContext';
import { focusRing } from '../landing-epuree/styles';

/** Façade du New York Stock Exchange, noir et blanc (cohérente avec le hero de la landing). */
const NYSE_PHOTO = 'https://images.unsplash.com/photo-1723158597314-4760daf1aaae';
const photoUrl = (width: number) => `${NYSE_PHOTO}?auto=format&fit=crop&w=${width}&q=70`;

const highlights = [
  {
    title: 'Import TopstepX',
    text: 'Importez votre historique CSV en un clic, sans doublons.',
  },
  {
    title: 'Règles prop firm',
    text: 'Suivez votre objectif de profit, perte journalière et drawdown.',
  },
  {
    title: 'Discipline',
    text: 'Repérez le revenge trading et la sur-exposition avant la faute.',
  },
];

export const HeroPane: React.FC = () => {
  const { settings } = useSettings();

  return (
    <aside
      aria-label="Présentation Haitian Wall Street"
      className="relative isolate hidden flex-col justify-between overflow-hidden border-r border-border bg-bg p-12 xl:p-16 lg:flex"
    >
      <img
        src={photoUrl(1400)}
        srcSet={`${photoUrl(900)} 900w, ${photoUrl(1400)} 1400w`}
        sizes="50vw"
        alt=""
        loading="eager"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_30%] opacity-60"
      />
      <div aria-hidden className="hero-shade absolute inset-0 -z-10" />

      <div>
        <Link
          to="/"
          aria-label="Haitian Wall Street, accueil"
          className={`inline-flex items-center gap-3 rounded-md ${focusRing}`}
        >
          {settings?.platform_logo ? (
            <img src={settings.platform_logo} alt="" className="h-9 w-auto object-contain" />
          ) : (
            <>
              <img src="/logo.svg" alt="" className="h-8 w-8" />
              <span className="text-[15px] font-semibold">Haitian Wall Street</span>
            </>
          )}
        </Link>
      </div>

      <div className="my-auto max-w-lg py-12">
        <h1 className="text-[40px] font-semibold leading-[1.06] tracking-[-0.035em] xl:text-[46px]">
          <span className="block">Tradez avec méthode.</span>
          <span className="block text-txt-2">Gardez le contrôle.</span>
        </h1>
        <p className="mt-5 max-w-[30rem] text-[16px] leading-[1.65] text-txt-2">
          Votre journal de trading, vos comptes prop firm et votre suivi de discipline dans une
          interface claire.
        </p>

        <dl className="mt-10 border-b border-border">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="grid gap-1 border-t border-border py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-5"
            >
              <dt className="text-[14px] font-medium text-txt">{item.title}</dt>
              <dd className="text-[14px] leading-relaxed text-txt-2">{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="text-[13px] text-txt-2">
        © {new Date().getFullYear()} Haitian Wall Street Analytics
      </p>
    </aside>
  );
};
