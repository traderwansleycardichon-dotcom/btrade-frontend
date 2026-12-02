import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import { useSettings } from '../../contexts/SettingsContext';
import {
  fieldInput,
  fieldLabel,
  focusRing,
  primaryButton,
  textLink,
} from '../../components/landing-epuree/styles';

export default function ForgotPasswordPage() {
  const [params] = useSearchParams();
  const theme = params.get('theme') === 'doux' ? 'doux' : 'sombre';
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { settings } = useSettings();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/api/auth/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-theme={theme}
      className="landing-epuree flex min-h-screen flex-col bg-bg text-[16px] text-txt antialiased"
    >
      <header className="flex h-16 items-center justify-between border-b border-border px-6 sm:px-10">
        <Link
          to="/"
          aria-label="Haitian Wall Street, accueil"
          className={`flex items-center gap-2.5 rounded-md ${focusRing}`}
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
          to="/login"
          className={`inline-flex items-center gap-2 rounded-sm text-[14px] text-txt-2 transition-colors hover:text-txt ${focusRing}`}
        >
          <ArrowLeft aria-hidden size={15} />
          Retour à la connexion
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[420px] rounded-3xl border border-border bg-surface p-7 sm:p-8">
          {sent ? (
            <div className="py-2 text-center">
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-win/30 bg-win/10">
                <CheckCircle aria-hidden size={22} className="text-win" />
              </div>
              <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Email envoyé</h1>
              <p className="mt-3 text-[15px] leading-relaxed text-txt-2">
                Si un compte existe pour <span className="font-medium text-txt">{email}</span>,
                vous recevrez un lien de réinitialisation dans quelques instants. Pensez à vérifier
                vos courriers indésirables.
              </p>
              <Link to="/login" className={`mt-6 inline-block text-[14px] ${textLink}`}>
                Retour à la connexion
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-7">
                <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em]">
                  Mot de passe oublié
                </h1>
                <p className="mt-2 text-[15px] leading-relaxed text-txt-2">
                  Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de
                  passe.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="forgot-email" className={`${fieldLabel} mb-2`}>
                    Adresse email
                  </label>
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@exemple.com"
                    className={fieldInput}
                  />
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
                      Envoi en cours…
                    </>
                  ) : (
                    'Envoyer le lien'
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
