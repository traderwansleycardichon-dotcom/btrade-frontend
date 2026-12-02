import React, { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import {
  BillingInterval,
  MONTHLY,
  MembershipPlan,
  YEARLY,
  formatHtg,
  formatUsd,
  intervalLabel,
  intervalSuffix,
  shortName,
} from '../../lib/membership';
import { usePricingPlans } from '../landing/usePricingPlans';
import { container, focusRing, primaryButton, secondaryButton, sectionTitle } from './styles';

/**
 * Lignes visibles par carte avant dépliage, la mention « Tout le plan Pro » comprise :
 * les trois cartes gardent à peu près la même hauteur.
 */
const VISIBLE_LINES = 4;

const priceDetails = (plan: MembershipPlan, interval: BillingInterval, rate: number): string[] => {
  const price = plan.prices[interval];
  if (plan.plan === 'free' || price.amount === null) return [];
  const lines: string[] = [];
  if (interval === YEARLY) lines.push(`soit ${formatUsd(Math.round(price.amount / 12))} par mois`);
  if (rate > 0) lines.push(`environ ${formatHtg(price.amount, rate)} ${intervalSuffix(interval)}`);
  if (interval === YEARLY && plan.yearlySaving) {
    lines.push(`${formatUsd(plan.yearlySaving.savingAmount)} économisés sur douze mois`);
  }
  return lines;
};

export const EpureePricing: React.FC = () => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const {
    plans,
    billingInterval,
    setBillingInterval,
    loading,
    checkoutLoading,
    bestYearlySaving,
    rate,
    resolveCta,
    handleSubscribe,
  } = usePricingPlans();

  // Même hauteur de bloc prix sur toutes les cartes, pour aligner les boutons.
  // Cartes de même hauteur tant qu'aucune n'est dépliée.
  const anyOpen = Object.values(expanded).some(Boolean);
  const detailLines = Math.max(0, ...plans.map((plan) => priceDetails(plan, billingInterval, rate).length));

  return (
    <section id="tarification" aria-labelledby="tarifs-titre" className="scroll-mt-16 border-t border-border py-24">
      <div className={container}>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 id="tarifs-titre" className={sectionTitle}>
              Tarifs
            </h2>
            <p className="mt-4 leading-[1.7] text-txt-2">
              7 jours pour essayer, puis Pro pour la plateforme complète ou VIP Incubator pour un
              accompagnement individuel. Sans engagement.
            </p>
          </div>

          <div className="inline-flex self-start rounded-full border border-border bg-surface p-1 md:self-auto">
            {([MONTHLY, YEARLY] as BillingInterval[]).map((option) => {
              const active = billingInterval === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setBillingInterval(option)}
                  aria-pressed={active}
                  className={`h-9 rounded-full px-4 text-[14px] font-medium transition-colors ${focusRing} ${
                    active ? 'bg-[var(--btn-bg)] text-[color:var(--btn-txt)]' : 'text-txt-2 hover:text-txt'
                  }`}
                >
                  {intervalLabel(option)}
                  {option === YEARLY && bestYearlySaving > 0 && (
                    <span className="ml-1.5 font-normal opacity-75">jusqu'à {Math.round(bestYearlySaving)} % en moins</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {loading && (
          <p className="mt-8 flex items-center gap-2 text-[13px] text-txt-2" role="status">
            <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" size={14} />
            Mise à jour des prix
          </p>
        )}

        <div className={`mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 ${anyOpen ? 'items-start' : 'items-stretch'}`}>
          {plans.map((plan) => {
            const featured = plan.recommended;
            const isFree = plan.plan === 'free';
            const price = plan.prices[billingInterval];
            const cta = resolveCta(plan, price);
            const isBusy = checkoutLoading === plan.plan;
            const isOpen = Boolean(expanded[plan.plan]);
            const allItems = plan.featureGroups.flatMap((group) => group.items);
            const visibleCount = plan.inherits ? VISIBLE_LINES - 1 : VISIBLE_LINES;
            const hiddenCount = allItems.length - visibleCount;
            const details = priceDetails(plan, billingInterval, rate);
            const toggle = () => setExpanded((prev) => ({ ...prev, [plan.plan]: !isOpen }));

            return (
              <article
                key={plan.plan}
                className={`flex flex-col rounded-3xl border bg-surface p-7 sm:p-8 ${
                  featured ? 'border-accent' : 'border-border'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[19px] font-semibold">{shortName(plan.name)}</h3>
                  {featured && <span className="text-[13px] font-medium text-accent">Recommandé</span>}
                </div>
                {/* Trois lignes réservées, coupées tant que la carte est repliée. */}
                <p
                  className={`mt-2 min-h-[4.875em] text-[14px] leading-relaxed text-txt-2 ${isOpen ? '' : 'line-clamp-3'}`}
                  title={isOpen ? undefined : plan.tagline}
                >
                  {plan.tagline}
                </p>

                <div className="mt-6">
                  <p className="flex items-baseline gap-1.5">
                    <span className="text-[40px] font-medium leading-none tracking-[-0.02em] tabular-nums">
                      {price.amount !== null ? formatUsd(price.amount) : 'Sur demande'}
                    </span>
                    {price.amount !== null && (
                      <span className="text-[14px] text-txt-2">{isFree ? '/ 7 jours' : intervalSuffix(billingInterval)}</span>
                    )}
                  </p>
                  <div className="mt-2 text-[13px] leading-5 text-txt-2" style={{ minHeight: `${detailLines * 1.25}rem` }}>
                    {details.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSubscribe(plan, cta.action)}
                  disabled={cta.disabled || isBusy}
                  className={`mt-6 w-full ${featured ? primaryButton('lg') : secondaryButton('lg')}`}
                >
                  {isBusy ? (
                    <>
                      <Loader2 aria-hidden size={14} className="animate-spin motion-reduce:animate-none" />
                      Redirection vers le paiement
                    </>
                  ) : (
                    cta.label
                  )}
                </button>

                <div className="mt-7 flex flex-1 flex-col border-t border-border pt-6">
                  {plan.inherits && <p className="mb-4 text-[14px] text-txt">Tout le plan Pro, et en plus :</p>}

                  {isOpen ? (
                    <div className="space-y-6">
                      {plan.featureGroups.map((group) => (
                        <div key={group.title}>
                          {group.title && <p className="mb-3 text-[14px] font-medium">{group.title}</p>}
                          <FeatureList items={group.items} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <FeatureList items={allItems.slice(0, visibleCount)} />
                  )}

                  {hiddenCount > 0 && (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={toggle}
                      className={`mt-auto self-start rounded-sm pt-5 text-[14px] font-medium text-txt underline decoration-border underline-offset-4 hover:decoration-current ${focusRing}`}
                    >
                      {isOpen ? 'Réduire' : `Voir tout ce qui est inclus (${hiddenCount} de plus)`}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const FeatureList: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="space-y-2.5">
    {items.map((item, i) => (
      <li key={`${i}-${item}`}className="flex items-start gap-3 text-[14px] leading-relaxed text-txt-2">
        <Check aria-hidden size={16} strokeWidth={2} className="mt-[3px] shrink-0 text-txt-3" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);
