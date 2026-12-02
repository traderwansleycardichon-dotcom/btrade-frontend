import React from 'react';
import { Link } from 'react-router-dom';
import { formatUsd } from '../../lib/membership';
import { container, primaryButton } from './styles';

/** Façade du New York Stock Exchange, noir et blanc (Unsplash, licence gratuite). */
const NYSE_PHOTO = 'https://images.unsplash.com/photo-1723158597314-4760daf1aaae';
const photoUrl = (width: number) => `${NYSE_PHOTO}?auto=format&fit=crop&w=${width}&q=70`;

/* Aperçu illustratif : challenge de 100 000 $, phase 1. */
const rules = [
  { label: 'Objectif de profit', used: 6_200, limit: 10_000, sign: '+', fill: 'bg-win' },
  { label: 'Perte journalière', used: 1_100, limit: 5_000, sign: '', fill: 'bg-[color:var(--txt-2)]' },
  { label: 'Drawdown maximal', used: 3_400, limit: 10_000, sign: '', fill: 'bg-[color:var(--txt-2)]' },
];
const tradingDays = { done: 3, required: 4 };

const Bar: React.FC<{ ratio: number; fill: string }> = ({ ratio, fill }) => (
  <div aria-hidden className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-elevated">
    <div className={`rule-fill h-full rounded-full ${fill}`} style={{ width: `${Math.min(ratio, 1) * 100}%` }} />
  </div>
);

const RulesPanel: React.FC = () => (
  <figure aria-label="Aperçu illustratif du suivi des règles d'un challenge">
    <div className="rounded-2xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div>
          <p className="text-[15px] font-medium">Challenge 100K</p>
          <p className="text-[13px] text-txt-2">Phase 1</p>
        </div>
        <p className="flex items-center gap-2 text-[13px] font-medium text-win">
          <span aria-hidden className="h-2 w-2 rounded-full bg-win" />
          Dans les règles
        </p>
      </div>

      <ul className="space-y-5 px-6 py-6">
        {rules.map((rule) => (
          <li key={rule.label}>
            <div className="flex items-baseline justify-between gap-4 text-[14px]">
              <span className="text-txt-2">{rule.label}</span>
              <span className="tabular-nums">
                <span className="font-medium">
                  {rule.sign}
                  {formatUsd(rule.used)}
                </span>
                <span className="text-txt-2"> sur {formatUsd(rule.limit)}</span>
              </span>
            </div>
            <Bar ratio={rule.used / rule.limit} fill={rule.fill} />
          </li>
        ))}
        <li>
          <div className="flex items-baseline justify-between gap-4 text-[14px]">
            <span className="text-txt-2">Jours de trading</span>
            <span className="tabular-nums">
              <span className="font-medium">{tradingDays.done}</span>
              <span className="text-txt-2"> sur {tradingDays.required}</span>
            </span>
          </div>
          <Bar ratio={tradingDays.done / tradingDays.required} fill="bg-[color:var(--txt-2)]" />
        </li>
      </ul>

      <div className="flex items-start gap-3 border-t border-border px-6 py-4 text-[13px]">
        <span aria-hidden className="mt-[5px] h-2 w-2 shrink-0 rounded-full bg-accent" />
        <p>
          <span className="font-medium">Pause conseillée.</span>{' '}
          <span className="text-txt-2">3 pertes en 40 min aujourd'hui.</span>
        </p>
      </div>
    </div>
    <figcaption className="mt-3 text-[12px] text-txt-2">Aperçu illustratif.</figcaption>
  </figure>
);

export const EpureeHero: React.FC = () => (
  <section aria-label="Présentation" className="relative isolate overflow-hidden">
    <img
      src={photoUrl(1600)}
      srcSet={`${photoUrl(900)} 900w, ${photoUrl(1600)} 1600w, ${photoUrl(2400)} 2400w`}
      sizes="100vw"
      alt=""
      loading="eager"
      className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_30%] opacity-75"
    />
    <div aria-hidden className="hero-shade absolute inset-0 -z-10" />

    <div className={`${container} grid gap-12 py-16 md:py-24 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-14`}>
      <div>
        <h1 className="text-[42px] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-[56px] lg:text-[60px]">
          <span className="block lg:whitespace-nowrap">Passez le challenge.</span>
          <span className="block lg:whitespace-nowrap">Gardez le compte.</span>
        </h1>
        <p className="mt-6 max-w-[32rem] text-[18px] leading-[1.6] text-txt-2">
          Haitian Wall Street suit les règles de votre prop firm pendant que vous tradez, et vous
          prévient avant que vous ne les enfreigniez.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link to="/register" className={primaryButton('lg')}>
            Commencer gratuitement
          </Link>
          <p className="text-[14px] text-txt-2">7 jours gratuits, sans carte bancaire.</p>
        </div>
        <p className="mt-10 text-[13px] text-txt-2">Compatible avec FTMO, MyFundedFX et FundedNext.</p>
      </div>

      <RulesPanel />
    </div>
  </section>
);
