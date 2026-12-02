import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../utils/test-utils';
import { render as rtlRender } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/pages/login';
import { SettingsProvider } from '@/contexts/SettingsContext';
import api from '@/lib/api';

vi.mock('@/lib/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

const loginMock = vi.fn();

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    login: loginMock,
    logout: vi.fn(),
    refreshUser: vi.fn(),
  }),
  useAuthStore: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    login: loginMock,
  }),
}));

describe('LoginPage (design épuré)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.get).mockRejectedValue(new Error('offline'));
  });

  it('utilise le thème épuré sombre par défaut et affiche le formulaire de connexion', () => {
    const { container } = render(<LoginPage />);

    expect(container.querySelector('.landing-epuree')).toHaveAttribute('data-theme', 'sombre');
    expect(screen.getByRole('heading', { name: /bon retour/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/adresse email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^mot de passe$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeEnabled();
  });

  it('permet de basculer entre connexion et inscription via les onglets', async () => {
    render(<LoginPage />);

    const registerTab = screen.getByRole('tab', { name: /inscription/i });
    expect(registerTab).toHaveAttribute('aria-selected', 'false');

    await userEvent.click(registerTab);

    expect(registerTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: /créer un compte/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/nom complet/i)).toBeInTheDocument();
  });

  it("affiche le formulaire d'inscription par défaut avec defaultRegister", () => {
    render(<LoginPage defaultRegister />);

    expect(screen.getByRole('tab', { name: /inscription/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: /créer un compte/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /commencer gratuitement/i })).toBeEnabled();
  });

  it('affiche la formule sélectionnée quand un plan payant est dans les paramètres', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    rtlRender(
      <QueryClientProvider client={queryClient}>
        <SettingsProvider>
          <MemoryRouter initialEntries={['/register?plan=pro&interval=YEARLY']}>
            <LoginPage />
          </MemoryRouter>
        </SettingsProvider>
      </QueryClientProvider>
    );

    expect(screen.getByText(/formule pro/i)).toBeInTheDocument();
    expect(screen.getByText(/annuel/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continuer vers le paiement/i })).toBeEnabled();
  });

  it('affiche une alerte accessible lorsque la connexion échoue', async () => {
    vi.mocked(api.post).mockRejectedValueOnce({
      response: { data: { error: 'Email ou mot de passe invalide.' } },
    });

    render(<LoginPage />);

    await userEvent.type(screen.getByLabelText(/adresse email/i), 'trader@example.com');
    await userEvent.type(screen.getByLabelText(/^mot de passe$/i), 'mauvaismdp');
    await userEvent.click(screen.getByRole('button', { name: /se connecter/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/email ou mot de passe invalide/i);
    });
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('connecte l utilisateur et appelle login() en cas de succès', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'tok-access',
          refreshToken: 'tok-refresh',
          user: { id: 'u1', email: 'trader@example.com', fullName: 'Alex', plan: 'pro', onboarded: true },
        },
      },
    } as any);

    render(<LoginPage />);

    await userEvent.type(screen.getByLabelText(/adresse email/i), 'trader@example.com');
    await userEvent.type(screen.getByLabelText(/^mot de passe$/i), 'supersecret');
    await userEvent.click(screen.getByRole('button', { name: /se connecter/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith(
        'tok-access',
        'tok-refresh',
        expect.objectContaining({ id: 'u1', email: 'trader@example.com' })
      );
    });
  });

  it("n'affiche pas de faux témoignages ni de mentions factices", () => {
    render(<LoginPage />);

    expect(screen.queryByText(/secured by aes-256/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/growth balance/i)).not.toBeInTheDocument();
  });
});
