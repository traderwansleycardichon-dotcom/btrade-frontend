import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import {
  BillingInterval,
  FALLBACK_PLANS,
  FREE_PLAN,
  MONTHLY,
  MembershipPlan,
  PlanPrice,
  normalizePlan,
  readPlansPayload,
  shortName,
} from '../../lib/membership';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useSettings } from '../../contexts/SettingsContext';
import { IS_LOCAL_NO_AUTH } from '../../lib/localAuth';

export type PricingAction = 'subscribe' | 'upgrade' | 'resume' | 'manage';

export interface PricingCta {
  label: string;
  disabled: boolean;
  action: PricingAction;
}

/**
 * Catalogue des formules et parcours d'abonnement de la page publique.
 * Partagé par la section tarifs actuelle et la landing épurée : seule la présentation diffère.
 */
export const usePricingPlans = () => {
  const [paidPlans, setPaidPlans] = useState<MembershipPlan[]>(FALLBACK_PLANS);
  const [billingInterval, setBillingInterval] = useState<BillingInterval>(MONTHLY);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const { settings } = useSettings();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get('/api/billing/plans');
        const payload = readPlansPayload(data);
        if (!cancelled && payload) {
          setPaidPlans(payload.plans);
          setBillingInterval(payload.defaultInterval);
        }
      } catch {
        // silencieux : on garde le catalogue de secours déjà en state
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const rate = Number(settings?.USD_TO_HTG_RATE) || 0;
  const hasRealSession =
    isAuthenticated && (!IS_LOCAL_NO_AUTH || (typeof window !== 'undefined' && !!localStorage.getItem('btt_access_token')));
  const viewerPlan = normalizePlan(user?.plan);

  // Le palier gratuit n'est pas facturé, donc il ne vient pas du catalogue serveur.
  const plans = useMemo(() => [FREE_PLAN, ...paidPlans], [paidPlans]);

  // La meilleure économie annuelle du catalogue, pour l'étiquette du sélecteur.
  const bestYearlySaving = useMemo(
    () =>
      plans.reduce((best, plan) => {
        const percent = plan.yearlySaving?.savingPercent;
        return typeof percent === 'number' && percent > best ? percent : best;
      }, 0),
    [plans]
  );

  const resolveCta = (plan: MembershipPlan, price: PlanPrice): PricingCta => {
    if (plan.plan === 'free') {
      if (!hasRealSession) {
        return { label: 'Créer un compte gratuit', disabled: false, action: 'subscribe' };
      }
      return {
        label: viewerPlan === 'free' ? 'Votre plan actuel' : 'Déjà inclus dans votre abonnement',
        disabled: true,
        action: 'manage',
      };
    }
    if (plan.cta.isCurrent) {
      return { label: 'Votre plan actuel', disabled: true, action: 'manage' };
    }
    if (!price.available || price.amount === null) {
      return { label: 'Indisponible pour le moment', disabled: true, action: 'manage' };
    }
    if (!hasRealSession) {
      return { label: `Rejoindre ${shortName(plan.name)}`, disabled: false, action: 'subscribe' };
    }
    if (plan.cta.action === 'resume') {
      return { label: 'Reprendre mon abonnement', disabled: false, action: 'resume' };
    }
    if (plan.cta.action === 'upgrade') {
      return { label: `Passer à ${shortName(plan.name)}`, disabled: false, action: 'upgrade' };
    }
    if (plan.cta.action === 'manage') {
      return { label: 'Gérer mon abonnement', disabled: false, action: 'manage' };
    }
    return { label: "S'abonner", disabled: false, action: 'subscribe' };
  };

  const handleSubscribe = async (plan: MembershipPlan, action: PricingAction) => {
    // Palier gratuit : simple inscription, aucun paiement à reprendre.
    if (plan.plan === 'free') {
      try {
        sessionStorage.removeItem('btt_pending_plan');
        sessionStorage.removeItem('btt_pending_interval');
      } catch {}
      navigate('/register');
      return;
    }

    // Visiteur : on mémorise le plan choisi et on reprend le paiement après inscription.
    if (!hasRealSession) {
      try {
        sessionStorage.setItem('btt_pending_plan', plan.plan);
        sessionStorage.setItem('btt_pending_interval', billingInterval);
      } catch {}
      navigate(`/register?plan=${encodeURIComponent(plan.plan)}&interval=${billingInterval}`);
      return;
    }

    // Un abonné existant change de formule depuis son espace, pas depuis la page publique :
    // le backend refuse un second abonnement (SUBSCRIPTION_EXISTS).
    if (action !== 'subscribe') {
      navigate('/app/upgrade');
      return;
    }

    setCheckoutLoading(plan.plan);
    try {
      const { data } = await api.post('/api/billing/create-checkout-session', {
        plan: plan.plan,
        planId: plan.plan,
        billingInterval,
      });
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      addToast('Réponse de paiement invalide.', 'error');
      setCheckoutLoading(null);
    } catch (err: any) {
      if (err?.response?.data?.error === 'SUBSCRIPTION_EXISTS') {
        addToast(err.response.data.message || 'Vous avez déjà un abonnement actif.', 'error');
        navigate('/app/upgrade');
        return;
      }
      addToast(err?.response?.data?.error || 'Impossible de lancer le paiement.', 'error');
      setCheckoutLoading(null);
    }
  };

  return {
    plans,
    billingInterval,
    setBillingInterval,
    loading,
    checkoutLoading,
    bestYearlySaving,
    rate,
    resolveCta,
    handleSubscribe,
  };
};
