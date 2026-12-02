import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { fieldInput, fieldLabel, focusRing, primaryButton, textLink } from '../landing-epuree/styles';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
  initialPlan?: string | null;
  initialInterval?: string | null;
}

/** Noms lisibles des formules, pour ne pas afficher "VIP_INCUBATOR". */
const PLAN_LABELS: Record<string, string> = {
  pro: 'Pro',
  vip_incubator: 'VIP Incubator',
};

const normalizeInterval = (raw?: string | null): 'MONTHLY' | 'YEARLY' =>
  String(raw ?? '').toUpperCase() === 'YEARLY' ? 'YEARLY' : 'MONTHLY';

export const RegisterForm: React.FC<RegisterFormProps> = ({
  onSwitchToLogin,
  initialPlan,
  initialInterval,
}) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    plan: initialPlan || 'free',
    // Stripe est le seul processeur de paiement actif côté serveur.
    gateway: 'stripe',
    billingInterval: normalizeInterval(initialInterval),
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const isFree = formData.plan === 'free';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data } = await api.post('/api/auth/register', formData);

      if (data.checkoutUrl) {
        addToast('Redirection vers le paiement...', 'success');
        if (data.pendingId) {
          sessionStorage.setItem(`btt_pending_${formData.gateway}`, data.pendingId);
        }
        window.location.href = data.checkoutUrl;
        return;
      }

      // Plan payant mais checkoutUrl manquant — cas anormal
      if (!isFree) {
        const msg = 'URL de paiement non reçue. Vérifiez la configuration Stripe.';
        setError(msg);
        addToast(`Erreur : ${msg}`, 'error');
        setLoading(false);
        return;
      }

      // Inscription gratuite
      addToast('Inscription réussie !');
      login(data.data.accessToken, data.data.refreshToken, data.data.user);
      navigate('/app/dashboard', { replace: true });
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || "Erreur lors de l'inscription.";
      setError(msg);
      addToast(msg, 'error');
      console.error('[register] erreur:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.025em]">
          Créer un compte
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-txt-2">
          {isFree
            ? '7 jours gratuits, sans carte bancaire et sans engagement.'
            : 'Créez votre compte avant de finaliser votre abonnement sur Stripe.'}
        </p>
      </div>

      {!isFree && (
        <div className="mb-6 rounded-2xl border border-accent/50 bg-surface px-4 py-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[14px] font-medium text-txt">
              Formule {PLAN_LABELS[formData.plan] || formData.plan}
            </p>
            <span className="text-[13px] font-medium text-accent">
              {formData.billingInterval === 'YEARLY' ? 'Annuel' : 'Mensuel'}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-txt-2">
            Vous serez redirigé vers Stripe à l&apos;étape suivante.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="register-name" className={`${fieldLabel} mb-2`}>
            Nom complet
          </label>
          <input
            id="register-name"
            name="full_name"
            type="text"
            autoComplete="name"
            required
            placeholder="Votre nom"
            className={fieldInput}
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="register-email" className={`${fieldLabel} mb-2`}>
            Adresse email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="nom@exemple.com"
            className={fieldInput}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="register-password" className={`${fieldLabel} mb-2`}>
            Mot de passe
          </label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="8 caractères minimum"
              className={`${fieldInput} pr-12`}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-txt-2 transition-colors hover:text-txt ${focusRing}`}
            >
              {showPassword ? <EyeOff aria-hidden size={18} /> : <Eye aria-hidden size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-loss/30 bg-loss/10 px-4 py-3 text-[14px] text-loss"
          >
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className={`w-full ${primaryButton('lg')}`}>
          {loading ? (
            <>
              <Loader2 aria-hidden size={16} className="animate-spin motion-reduce:animate-none" />
              Création du compte…
            </>
          ) : isFree ? (
            'Commencer gratuitement'
          ) : (
            'Continuer vers le paiement'
          )}
        </button>

        <p className="text-[13px] leading-relaxed text-txt-2">
          En créant un compte, vous acceptez nos{' '}
          <Link to="/legal/terms" className={textLink}>
            conditions d&apos;utilisation
          </Link>{' '}
          et notre{' '}
          <Link to="/legal/privacy" className={textLink}>
            politique de confidentialité
          </Link>
          .
        </p>

        <p className="pt-1 text-center text-[14px] text-txt-2">
          Déjà un compte ?{' '}
          <button type="button" onClick={onSwitchToLogin} className={textLink}>
            Se connecter
          </button>
        </p>
      </form>
    </div>
  );
};
