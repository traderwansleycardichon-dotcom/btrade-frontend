import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import { HeroPane } from '../components/auth/HeroPane';
import { useSettings } from '../contexts/SettingsContext';
import api from '../lib/api';
import { useToast } from '../hooks/useToast';
import { IS_LOCAL_NO_AUTH } from '../lib/localAuth';
import { focusRing, secondaryButton } from '../components/landing-epuree/styles';

const LoginPage: React.FC<{ defaultRegister?: boolean }> = ({ defaultRegister = false }) => {
  const { isAuthenticated, isLoading, refreshUser, user, login } = useAuth();
  const { addToast } = useToast();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const queryPlan = params.get('plan');
  const queryInterval = params.get('interval');
  const queryCheckout = params.get('checkout');
  const theme = params.get('theme') === 'doux' ? 'doux' : 'sombre';
  const [isRegister, setIsRegister] = React.useState(defaultRegister || queryPlan !== null);

  React.useEffect(() => {
    setIsRegister(defaultRegister || queryPlan !== null);
  }, [defaultRegister, queryPlan]);

  React.useEffect(() => {
    if (queryCheckout === 'success') {
      window.history.replaceState({}, document.title, '/login');

      const stripePendingId = sessionStorage.getItem('btt_pending_stripe');
      const stripeSessionId = params.get('session_id');

      const handleVerifyResult = (res: any) => {
        if (res.data?.success) {
          const { accessToken, refreshToken, user: newUser } = res.data.data;
          login(accessToken, refreshToken, newUser);
          addToast('Paiement confirmé ! Bienvenue.', 'success');
          navigate('/app/dashboard', { replace: true });
        }
      };

      const handleVerifyError = (err: any) => {
        const code = err.response?.data?.error;
        if (code === 'already_processed') {
          addToast('Votre compte est prêt. Connectez-vous.', 'success');
        } else if (code === 'payment_not_confirmed') {
          addToast('Paiement non confirmé. Contactez le support si vous avez été débité.', 'error');
        } else {
          addToast('Paiement réussi ! Votre compte a été créé. Connectez-vous.', 'success');
        }
      };

      if (stripePendingId && stripeSessionId) {
        sessionStorage.removeItem('btt_pending_stripe');
        api
          .post('/api/auth/verify-stripe-payment', {
            pendingId: stripePendingId,
            sessionId: stripeSessionId,
          })
          .then(handleVerifyResult)
          .catch(handleVerifyError);
      } else {
        addToast('Paiement réussi ! Votre compte a été créé. Connectez-vous.', 'success');
      }
    } else if (queryCheckout === 'cancelled') {
      addToast("Paiement annulé. Votre inscription n'a pas été finalisée.", 'error');
      window.history.replaceState({}, document.title, '/login');
    }
  }, [queryCheckout, addToast, login, navigate, params]);

  React.useEffect(() => {
    // En mode local sans authentification, on laisse la page /login consultable librement.
    if (IS_LOCAL_NO_AUTH) return;

    if (isAuthenticated && !user && isLoading) {
      refreshUser();
    }

    if (isAuthenticated && !isLoading && user) {
      if (user.role === 'staff') {
        navigate('/admin/support', { replace: true });
        return;
      }
      if (user.role === 'admin' || user.role === 'cto') {
        navigate('/admin/dashboard', { replace: true });
        return;
      }

      // Reprise du checkout si un plan payant attendait
      const pending =
        queryPlan ||
        (typeof window !== 'undefined' ? sessionStorage.getItem('btt_pending_plan') : null);
      if (pending && pending !== 'free' && user.plan !== pending) {
        const pendingInterval =
          queryInterval ||
          (typeof window !== 'undefined' ? sessionStorage.getItem('btt_pending_interval') : null);
        const billingInterval =
          String(pendingInterval ?? '').toUpperCase() === 'YEARLY' ? 'YEARLY' : 'MONTHLY';
        try {
          sessionStorage.removeItem('btt_pending_plan');
          sessionStorage.removeItem('btt_pending_interval');
        } catch {}
        (async () => {
          try {
            const res = await api.post('/api/billing/create-checkout-session', {
              plan: pending,
              planId: pending,
              billingInterval,
            });
            if (res.data?.url) {
              window.location.href = res.data.url;
              return;
            }
          } catch (err) {
            console.error('Reprise checkout impossible:', err);
          }
          navigate('/app/dashboard', { replace: true });
        })();
        return;
      }

      navigate('/app/dashboard', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, user, refreshUser, queryPlan, queryInterval]);

  if (!IS_LOCAL_NO_AUTH && isLoading && isAuthenticated) {
    return (
      <div
        data-theme={theme}
        className="landing-epuree flex min-h-screen items-center justify-center bg-bg text-txt"
      >
        <div
          aria-label="Chargement"
          className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent motion-reduce:animate-none"
        />
      </div>
    );
  }

  return (
    <div
      data-theme={theme}
      className="landing-epuree min-h-screen bg-bg text-[16px] text-txt antialiased lg:grid lg:grid-cols-[1.05fr_0.95fr]"
    >
      <HeroPane />

      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border px-6 lg:justify-end lg:border-b-0 lg:px-10">
          <Link
            to="/"
            aria-label="Haitian Wall Street, accueil"
            className={`flex items-center gap-2.5 rounded-md lg:hidden ${focusRing}`}
          >
            {settings?.platform_logo ? (
              <img src={settings.platform_logo} alt="" className="h-8 w-auto object-contain" />
            ) : (
              <>
                <img src="/logo.svg" alt="" className="h-7 w-7" />
                <span className="text-[15px] font-semibold">Haitian Wall Street</span>
              </>
            )}
          </Link>

          <Link
            to="/"
            className={`inline-flex items-center gap-2 rounded-sm text-[14px] text-txt-2 transition-colors hover:text-txt ${focusRing}`}
          >
            <ArrowLeft aria-hidden size={15} />
            Retour au site
          </Link>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-[400px]">
            <div
              role="tablist"
              aria-label="Choix du mode"
              className="mb-8 grid grid-cols-2 rounded-full border border-border bg-surface p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isRegister}
                onClick={() => setIsRegister(false)}
                className={`h-9 rounded-full text-[14px] font-medium transition-colors ${focusRing} ${
                  !isRegister
                    ? 'bg-[var(--btn-bg)] text-[color:var(--btn-txt)]'
                    : 'text-txt-2 hover:text-txt'
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                onClick={() => setIsRegister(true)}
                className={`h-9 rounded-full text-[14px] font-medium transition-colors ${focusRing} ${
                  isRegister
                    ? 'bg-[var(--btn-bg)] text-[color:var(--btn-txt)]'
                    : 'text-txt-2 hover:text-txt'
                }`}
              >
                Inscription
              </button>
            </div>

            {isRegister ? (
              <RegisterForm
                onSwitchToLogin={() => setIsRegister(false)}
                initialPlan={queryPlan}
                initialInterval={queryInterval}
              />
            ) : (
              <LoginForm onSwitchToRegister={() => setIsRegister(true)} />
            )}

            {IS_LOCAL_NO_AUTH && (
              <div className="mt-8 rounded-2xl border border-border bg-surface p-4">
                <p className="text-[13px] font-medium text-txt">
                  Mode local actif (accès direct sans authentification)
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to="/app/dashboard" className={secondaryButton('md')}>
                    Dashboard
                  </Link>
                  <Link to="/app/trades" className={secondaryButton('md')}>
                    Trades
                  </Link>
                  <Link to="/admin/dashboard" className={secondaryButton('md')}>
                    Admin
                  </Link>
                </div>
              </div>
            )}
          </div>
        </main>

        <footer className="border-t border-border px-6 py-5 lg:border-t-0 lg:px-10">
          <div className="flex items-center justify-between text-[13px] text-txt-2">
            <span className="lg:hidden">© {new Date().getFullYear()} Haitian Wall Street</span>
            <ul className="flex gap-6 lg:ml-auto">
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
      </div>
    </div>
  );
};

export default LoginPage;
