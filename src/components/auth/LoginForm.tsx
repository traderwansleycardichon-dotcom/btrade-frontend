import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { fieldInput, fieldLabel, focusRing, primaryButton, textLink } from '../landing-epuree/styles';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      const { accessToken, refreshToken, user } = data.data;

      login(accessToken, refreshToken, user);
      if (user?.role === 'staff') {
        navigate('/admin/support', { replace: true });
      } else if (user?.role === 'admin' || user?.role === 'cto') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/app/dashboard', { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.025em]">
          Bon retour
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-txt-2">
          Connectez-vous pour accéder à votre journal et vos statistiques.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className={`${fieldLabel} mb-2`}>
            Adresse email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldInput}
            placeholder="nom@exemple.com"
          />
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-4">
            <label htmlFor="login-password" className={fieldLabel}>
              Mot de passe
            </label>
            <Link
              to="/forgot-password"
              className={`rounded-sm text-[13px] text-txt-2 transition-colors hover:text-txt ${focusRing}`}
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${fieldInput} pr-12`}
              placeholder="Votre mot de passe"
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

        <button
          type="submit"
          disabled={loading}
          className={`w-full ${primaryButton('lg')}`}
        >
          {loading ? (
            <>
              <Loader2 aria-hidden size={16} className="animate-spin motion-reduce:animate-none" />
              Connexion…
            </>
          ) : (
            'Se connecter'
          )}
        </button>

        <p className="pt-2 text-center text-[14px] text-txt-2">
          Pas encore de compte ?{' '}
          <button type="button" onClick={onSwitchToRegister} className={textLink}>
            Créer un compte
          </button>
        </p>
      </form>
    </div>
  );
};
