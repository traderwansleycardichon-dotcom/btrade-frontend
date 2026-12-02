import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '../../utils/test-utils';
import userEvent from '@testing-library/user-event';
import LandingEpureePage from '@/pages/landing-epuree';
import { faqs } from '@/components/landing/FaqSection';
import api from '@/lib/api';

vi.mock('@/lib/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

// useAuth importe le queryClient depuis main.tsx, qui monte l'application.
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: null, isAuthenticated: false }),
  useAuthStore: () => ({ user: null, isAuthenticated: false }),
}));

describe('Landing épurée', () => {
  beforeEach(() => {
    // Sans réponse du serveur, la page garde le catalogue de secours.
    vi.mocked(api.get).mockRejectedValue(new Error('offline'));
  });

  it('utilise le thème sombre par défaut', () => {
    const { container } = render(<LandingEpureePage />);
    expect(container.querySelector('.landing-epuree')).toHaveAttribute('data-theme', 'sombre');
  });

  it("affiche un titre principal et un appel à l'action vers l'inscription dans le hero", () => {
    render(<LandingEpureePage />);

    const hero = screen.getByRole('region', { name: /présentation/i });
    expect(within(hero).getByRole('heading', { level: 1 })).toBeInTheDocument();
    const primary = within(hero).getByRole('link', { name: /commencer gratuitement/i });
    expect(primary).toHaveAttribute('href', '/register');
  });

  it('montre les règles du challenge prop firm dans un aperçu présenté comme illustratif', () => {
    render(<LandingEpureePage />);

    const preview = screen.getByRole('figure', { name: /aperçu illustratif/i });
    for (const rule of [/objectif de profit/i, /perte journalière/i, /drawdown maximal/i, /jours de trading/i]) {
      expect(within(preview).getByText(rule)).toBeInTheDocument();
    }
    expect(within(preview).getByText(/3 pertes en 40 min/i)).toBeInTheDocument();
  });

  it("décrit la photo de fond comme décorative pour les lecteurs d'écran", () => {
    const { container } = render(<LandingEpureePage />);
    const photo = container.querySelector('img[src*="images.unsplash.com"]');
    expect(photo).not.toBeNull();
    expect(photo).toHaveAttribute('alt', '');
  });

  it('relie chaque lien du menu à une section présente sur la page', () => {
    const { container } = render(<LandingEpureePage />);

    const nav = screen.getByRole('navigation', { name: /principale/i });
    const anchors = within(nav)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href') ?? '')
      .filter((href) => href.startsWith('#'));

    expect(anchors.length).toBeGreaterThan(0);
    for (const href of anchors) {
      expect(container.querySelector(href)).not.toBeNull();
    }
  });

  it('présente les trois formules avec leur bouton', () => {
    render(<LandingEpureePage />);

    const pricing = screen.getByRole('region', { name: /tarifs/i });
    for (const name of ['Découverte', 'Pro', 'VIP Incubator']) {
      expect(within(pricing).getByRole('heading', { level: 3, name })).toBeInTheDocument();
    }
    expect(within(pricing).getByRole('button', { name: /créer un compte gratuit/i })).toBeEnabled();
    expect(within(pricing).getByRole('button', { name: /rejoindre pro/i })).toBeEnabled();
  });

  it('garde chaque carte courte : 4 lignes au plus, le reste sur demande', async () => {
    render(<LandingEpureePage />);

    const card = (name: string) =>
      screen.getByRole('heading', { level: 3, name }).closest('article') as HTMLElement;
    for (const name of ['Découverte', 'Pro', 'VIP Incubator']) {
      expect(within(card(name)).getAllByRole('listitem').length).toBeLessThanOrEqual(4);
    }

    const proCard = card('Pro');
    const collapsed = within(proCard).getAllByRole('listitem').length;

    await userEvent.click(within(proCard).getByRole('button', { name: /voir tout ce qui est inclus/i }));
    expect(within(proCard).getAllByRole('listitem').length).toBeGreaterThan(collapsed);
    expect(within(proCard).getByRole('button', { name: /réduire/i })).toHaveAttribute('aria-expanded', 'true');
  });

  it("passe à la facturation annuelle quand on choisit l'option", async () => {
    render(<LandingEpureePage />);

    const yearly = screen.getByRole('button', { name: /annuel/i });
    expect(yearly).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(yearly);
    expect(yearly).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText('/ an').length).toBeGreaterThan(0);
  });

  it('reprend les questions fréquentes du site', () => {
    render(<LandingEpureePage />);

    for (const faq of faqs) {
      expect(screen.getByText(faq.q)).toBeInTheDocument();
    }
  });

  it("n'affiche pas de chiffres d'audience invérifiables", () => {
    render(<LandingEpureePage />);

    expect(screen.queryByText(/traders actifs/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/capital tracé/i)).not.toBeInTheDocument();
  });
});
