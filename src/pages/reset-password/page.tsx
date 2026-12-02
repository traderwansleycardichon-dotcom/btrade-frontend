import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../../lib/api';
import { useSettings } from '../../contexts/SettingsContext';
import {
  fieldInput,
  fieldLabel,
  focusRing,
  primaryButton,
  textLink,
} from '../../components/landing-epuree/styles';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token');
  const theme = params.get('theme') === 'doux' ? 'doux' : 'sombre';
  const { settings } = useSettings();

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post('/api/auth/reset-password', { token, newPassword });
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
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
          {!token ? (
            <div className="py-2 text-center">
              <AlertTriangle aria-hidden size={32} className="mx-auto mb-4 text-loss" />
              <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Lien invalide</h1>
              <p className="mt-2 text-[15px] text-txt-2">
                Ce lien de réinitialisation est manquant ou expiré.
              </p>
              <Link to="/forgot-password" className={`mt-6 inline-block text-[14px] ${textLink}`}>
                Demander un nouveau lien
              </Link>
            </div>
          ) : done ? (
            <div className="py-2 text-center">
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-win/30 bg-win/10">
                <CheckCircle aria-hidden size={22} className="text-win" />
              </div>
              <h1 className="text-[24px] font-semibold tracking-[-0.02em]">
                Mot de passe modifié
              </h1>
              <p className="mt-3 text-[15px] text-txt-2">
                Votre mot de passe a été réinitialisé. Redirection vers la connexion…
              </p>
            </div>
          ) : (
            <>
              <div className="mb-7">
                <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em]">
                  Nouveau mot de passe
                </h1>
                <p className="mt-2 text-[15px] text-txt-2">
                  Choisissez un mot de passe d&apos;au moins 8 caractères.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="reset-password" className={`${fieldLabel} mb-2`}>
                    Nouveau mot de passe
                  </label>
                  <div className="relative">
                    <input
                      id="reset-password"
                      name="newPassword"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="8 caractères minimum"
                      className={`${fieldInput} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((prev) => !prev)}
                      aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-txt-2 transition-colors hover:text-txt ${focusRing}`}
                    >
                      {showPwd ? <EyeOff aria-hidden size={18} /> : <Eye aria-hidden size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-confirm" className={`${fieldLabel} mb-2`}>
                    Confirmer le mot de passe
                  </label>
                  <input
                    id="reset-confirm"
                    name="confirmPassword"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Répétez le mot de passe"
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
                      Mise à jour…
                    </>
                  ) : (
                    'Réinitialiser le mot de passe'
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
