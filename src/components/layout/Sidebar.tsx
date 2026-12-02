import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  BookOpen,
  BarChart3,
  Wallet,
  CreditCard,
  Settings,
  LifeBuoy,
  LogOut,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  GraduationCap,
  Sparkles,
  Landmark,
  TrendingUp,
  Brain,
  Activity,
  ArrowUpRight,
  Target,
  Globe,
  FileText,
  Lock,
  MessageSquare,
  Video,
  BrainCircuit,
  Flame,
  Sun,
  Moon,
  X,
  LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAccounts } from '../../hooks/useAccounts';
import { useMultiAccountTrades } from '../../hooks/useMultiAccountTrades';
import { usePlan } from '../../hooks/usePlan';
import { useSettings } from '../../contexts/SettingsContext';
import { Modal } from '../ui/Modal';
import { clsx, type ClassValue } from 'clsx';
import { useQueryClient } from '@tanstack/react-query';
import { twMerge } from 'tailwind-merge';
import { useTheme } from '../../contexts/ThemeContext';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NavItem {
  label: string;
  icon: LucideIcon;
  href: string;
  live?: boolean;
  badge?: string;
  proOnly?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onMobileClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { isFree } = usePlan();
  const { settings } = useSettings();
  const queryClient = useQueryClient();

  const handleReturnToAdmin = () => {
    queryClient.clear();
    navigate('/admin/dashboard');
  };

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = React.useState(false);
  const [selectedFeature, setSelectedFeature] = React.useState('');
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const navGroups: NavGroup[] = [
    {
      title: 'Trading',
      items: [
        { label: 'Dashboard', icon: LayoutDashboard, href: '/app/dashboard' },
        { label: 'Comptes', icon: Wallet, href: '/app/accounts' },
        { label: 'Mes Trades', icon: Activity, href: '/app/trades' },
        { label: 'Trader Simulator', icon: BrainCircuit, href: '/app/simulator', proOnly: true },
        { label: 'Calendrier', icon: Calendar, href: '/app/calendar' },
        { label: 'Playbooks', icon: FileText, href: '/app/playbooks' },
      ],
    },
    {
      title: 'Journal',
      items: [
        { label: 'Journal de trading', icon: BookOpen, href: '/app/journal' },
        { label: 'To-Do List', icon: CheckSquare, href: '/app/todo' },
        { label: 'Psychologie', icon: Brain, href: '/app/psychology' },
        { label: 'Analyses techniques', icon: BarChart3, href: '/app/reports', proOnly: true },
      ],
    },
    {
      title: 'Finance',
      items: [
        { label: 'Patrimoine', icon: Landmark, href: '/app/patrimoine', proOnly: true },
        { label: 'Budget', icon: CreditCard, href: '/app/finance', proOnly: true },
        { label: 'Objectifs', icon: Target, href: '/app/goals', proOnly: true },
        { label: 'Retraits', icon: ArrowUpRight, href: '/app/payouts', proOnly: true },
      ],
    },
    {
      title: 'Formation',
      items: [
        { label: 'Academy', icon: GraduationCap, href: '/app/formation', badge: 'New', proOnly: true },
      ],
    },
    {
      title: 'IA',
      items: [
        { label: 'Insights IA', icon: Sparkles, href: '/app/ai-insights', live: true, proOnly: true },
        { label: 'Calendrier Éco', icon: Globe, href: '/app/economic' },
      ],
    },
    {
      title: 'Système',
      items: [
        { label: 'Messages', icon: MessageSquare, href: '/app/messages' },
        { label: 'Coaching 1-on-1', icon: Video, href: '/app/coaching' },
        { label: 'Support & Aide', icon: LifeBuoy, href: '/app/support' },
        { label: 'Contrats', icon: FileText, href: '/app/contracts' },
        { label: 'Paramètres', icon: Settings, href: '/app/settings' },
      ],
    },
  ];

  const planLabel =
    user?.plan === 'vip_incubator'
      ? 'VIP Incubator'
      : user?.plan === 'pro'
      ? 'Pro'
      : 'Free';

  return (
    <>
      {/* Backdrop (mobile uniquement, au-dessus de la topbar et de la bannière d'essai) */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          className="lg:hidden fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          'bg-surface border-r border-border flex flex-col shrink-0',
          'fixed lg:sticky inset-y-0 left-0 z-[70] lg:z-auto',
          'h-[100dvh] lg:h-screen lg:top-0',
          'transition-all duration-300 ease-out',
          mobileOpen
            ? 'translate-x-0 w-64'
            : `-translate-x-full lg:translate-x-0 ${isCollapsed ? 'w-[72px]' : 'w-64'}`
        )}
      >
        {/* Header marque aligné sur la hauteur de TopBar */}
        <div
          className={cn(
            'h-14 sm:h-16 px-4 border-b border-border flex items-center shrink-0 gap-2',
            isCollapsed ? 'justify-center px-2' : 'justify-between'
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0 overflow-hidden whitespace-nowrap">
            {settings?.platform_logo ? (
              <img
                src={settings.platform_logo}
                alt="Logo Haitian Wall Street"
                className={cn(
                  'object-contain shrink-0',
                  isCollapsed ? 'h-7 w-7' : 'h-7 max-w-[165px]'
                )}
              />
            ) : (
              <>
                <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shrink-0">
                  <TrendingUp size={18} className="text-white" />
                </div>
                {!isCollapsed && (
                  <span className="font-bold text-[15px] tracking-tight truncate">
                    Haitian Wall Street
                  </span>
                )}
              </>
            )}
          </div>

          {/* Bouton fermer (mobile uniquement) */}
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Fermer le menu"
            className="lg:hidden p-1.5 rounded-lg text-txt-2 hover:text-txt hover:bg-elevated transition-colors shrink-0"
          >
            <X size={18} />
          </button>

          {/* Bouton réduire/déplier (desktop uniquement, intégré au header pour libérer la hauteur) */}
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              aria-label="Réduire la barre latérale"
              title="Réduire"
              className="hidden lg:flex p-1.5 rounded-lg text-txt-2 hover:text-txt hover:bg-elevated transition-colors shrink-0"
            >
              <PanelLeftClose size={16} />
            </button>
          )}
        </div>

        {/* Bouton rouvrir quand collapsé sur desktop */}
        {isCollapsed && (
          <div className="hidden lg:flex justify-center pt-2.5 pb-1">
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              aria-label="Déplier la barre latérale"
              title="Déplier"
              className="p-2 rounded-lg text-txt-2 hover:text-txt hover:bg-elevated transition-colors"
            >
              <PanelLeftOpen size={16} />
            </button>
          </div>
        )}

        {/* Navigation scrollable */}
        <nav
          aria-label="Navigation principale"
          className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {navGroups.map((group) => (
            <div key={group.title}>
              <div
                className={cn(
                  'px-2.5 mb-1.5 text-[10px] font-semibold text-txt-3 uppercase tracking-[0.16em]',
                  isCollapsed && 'text-center px-0'
                )}
              >
                {isCollapsed ? '·' : group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isLocked = item.proOnly && isFree;

                  return (
                    <NavLink
                      key={item.href}
                      to={isLocked ? '#' : item.href}
                      title={isCollapsed ? item.label : undefined}
                      onClick={(e) => {
                        if (isLocked) {
                          e.preventDefault();
                          setSelectedFeature(item.label);
                          setIsUpgradeModalOpen(true);
                        } else if (onMobileClose) {
                          onMobileClose();
                        }
                      }}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors group overflow-hidden whitespace-nowrap',
                          isCollapsed ? 'justify-center px-0' : 'justify-between',
                          isLocked
                            ? 'text-txt-3 hover:text-txt-2 hover:bg-elevated cursor-pointer'
                            : isActive
                            ? 'text-accent font-semibold [background:color-mix(in_srgb,var(--accent)_12%,transparent)]'
                            : 'text-txt-2 hover:text-txt hover:bg-elevated'
                        )
                      }
                    >
                      <div
                        className={cn(
                          'flex items-center gap-2.5 min-w-0',
                          isCollapsed && 'w-full justify-center'
                        )}
                      >
                        <item.icon
                          size={17}
                          className={cn('shrink-0', isLocked && 'opacity-70')}
                        />
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </div>
                      {!isCollapsed && (
                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          {isLocked ? (
                            <Lock
                              size={12}
                              className="text-txt-3 group-hover:text-accent transition-colors shrink-0"
                            />
                          ) : (
                            <>
                              {item.live && (
                                <span className="text-[9px] font-bold bg-accent text-white px-1.5 py-0.5 rounded leading-none">
                                  LIVE
                                </span>
                              )}
                              {item.badge && (
                                <span className="text-[10px] font-semibold bg-elevated border border-border text-txt-2 group-hover:text-txt px-1.5 py-0.5 rounded transition-colors shrink-0">
                                  {item.badge}
                                </span>
                              )}
                              <ChevronRight
                                size={13}
                                className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                              />
                            </>
                          )}
                        </div>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Winning Streak compact */}
        {!isCollapsed && <WinningStreakBlock />}

        {/* Footer Profil */}
        <div
          className={cn(
            'border-t border-border shrink-0',
            isCollapsed ? 'p-2 flex flex-col items-center gap-1.5' : 'p-3'
          )}
        >
          {isCollapsed ? (
            <>
              <div
                title={user?.fullName || 'Utilisateur'}
                className="w-8 h-8 rounded-full bg-accent flex items-center justify-center font-bold text-xs text-white overflow-hidden"
              >
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  (user?.fullName?.charAt(0) || 'U').toUpperCase()
                )}
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="p-1.5 rounded-lg text-txt-2 hover:text-txt hover:bg-elevated transition-colors"
                title={theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre'}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                type="button"
                onClick={logout}
                className="p-1.5 rounded-lg text-txt-2 hover:text-loss hover:bg-elevated transition-colors"
                title="Se déconnecter"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5 bg-elevated px-2.5 py-2 rounded-lg border border-border">
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center font-bold text-xs text-white overflow-hidden shrink-0">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    (user?.fullName?.charAt(0) || 'U').toUpperCase()
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-txt truncate leading-tight">
                    {user?.fullName || 'Utilisateur'}
                  </div>
                  <div className="text-[10px] font-semibold text-accent uppercase tracking-wide leading-tight mt-0.5">
                    Plan {planLabel}
                  </div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="p-1.5 rounded-md text-txt-2 hover:text-txt hover:bg-surface transition-colors"
                    title={theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre'}
                  >
                    {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="p-1.5 rounded-md text-txt-2 hover:text-loss hover:bg-surface transition-colors"
                    title="Se déconnecter"
                  >
                    <LogOut size={15} />
                  </button>
                </div>
              </div>

              {['admin', 'cto', 'staff'].includes(user?.role || '') && (
                <button
                  type="button"
                  onClick={handleReturnToAdmin}
                  className="w-full flex items-center justify-center gap-2 py-1.5 mt-2 [background:color-mix(in_srgb,var(--loss)_12%,transparent)] [border:1px_solid_color-mix(in_srgb,var(--loss)_25%,transparent)] text-loss rounded-lg font-semibold hover:opacity-90 transition-opacity text-xs"
                >
                  {user?.role === 'cto'
                    ? 'Retour CTO Panel'
                    : user?.role === 'staff'
                    ? 'Retour Staff Panel'
                    : 'Retour SuperAdmin'}
                </button>
              )}
            </>
          )}
        </div>
      </aside>

      {/* Upgrade Gating Modal */}
      <Modal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Fonctionnalité Premium Haitian Wall Street"
        size="md"
      >
        <div className="flex flex-col items-center text-center p-2">
          <div className="w-14 h-14 rounded-2xl [background:color-mix(in_srgb,var(--accent)_12%,transparent)] [border:1px_solid_color-mix(in_srgb,var(--accent)_25%,transparent)] flex items-center justify-center text-accent mb-4">
            <Sparkles size={24} />
          </div>

          <h3 className="text-lg font-bold mb-2">
            Débloquez l&apos;accès à : {selectedFeature}
          </h3>

          <p className="text-sm text-txt-2 max-w-sm mb-6 leading-relaxed">
            Cette fonctionnalité fait partie du plan <b>Haitian Wall Street Pro</b>. Passez au niveau supérieur avec nos outils professionnels complets.
          </p>

          <div className="w-full bg-elevated border border-border rounded-xl p-4 mb-6 text-left space-y-2.5">
            <div className="flex items-center gap-3">
              <span className="text-win font-bold">✓</span>
              <span className="text-xs text-txt-2 font-medium"><b>Academy</b> — Cours, formations et tutoriels exclusifs</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-win font-bold">✓</span>
              <span className="text-xs text-txt-2 font-medium"><b>Insights IA</b> — Analyses de performances par IA</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-win font-bold">✓</span>
              <span className="text-xs text-txt-2 font-medium"><b>Chat IA</b> — Assistant dédié à votre journal</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-win font-bold">✓</span>
              <span className="text-xs text-txt-2 font-medium"><b>Analyses avancées</b> — Suivi approfondi de vos setups</span>
            </div>
          </div>

          <div className="flex gap-3 w-full">
            <button
              type="button"
              onClick={() => setIsUpgradeModalOpen(false)}
              className="flex-1 py-2.5 rounded-lg border border-border font-semibold text-txt-2 hover:text-txt hover:bg-elevated transition-colors text-xs"
            >
              Plus tard
            </button>
            <button
              type="button"
              onClick={() => {
                setIsUpgradeModalOpen(false);
                navigate('/app/upgrade');
              }}
              className="flex-1 bg-accent hover:bg-accent-2 text-white py-2.5 rounded-lg font-semibold transition-colors text-xs"
            >
              Découvrir les plans Pro
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

// ── Winning Streak compact ─────────────────────────────────────────────
const WinningStreakBlock: React.FC = () => {
  const { accounts } = useAccounts();
  const ids = (Array.isArray(accounts) ? accounts : []).map((a: any) => a.id);
  const { trades } = useMultiAccountTrades(ids);

  const { current, history } = React.useMemo(() => {
    if (!trades || trades.length === 0) return { current: 0, history: [] as boolean[] };

    const byDay = new Map<string, number>();
    trades.forEach((t: any) => {
      const d = t.dateEntree ? new Date(t.dateEntree) : null;
      if (!d) return;
      const k = d.toISOString().slice(0, 10);
      byDay.set(k, (byDay.get(k) || 0) + Number(t.plNet ?? 0));
    });

    const days = Array.from(byDay.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
    if (days.length === 0) return { current: 0, history: [] };

    let streak = 0;
    for (const [, pl] of days) {
      if (pl > 0) streak++;
      else break;
    }

    const hist = days.slice(0, 10).map(([, pl]) => pl > 0).reverse();
    return { current: streak, history: hist };
  }, [trades]);

  return (
    <div className="px-3 py-2.5 border-t border-border shrink-0">
      <div className="bg-elevated rounded-lg px-3 py-2.5 border border-border">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <Flame size={13} className={current >= 3 ? 'text-accent' : 'text-txt-3'} />
            <span className="text-[10px] font-semibold text-txt-2 uppercase tracking-[0.12em]">
              Winning Streak
            </span>
          </div>
          <span className="text-[13px] font-bold text-txt tabular-nums">
            {current > 0 ? `${current} jour${current > 1 ? 's' : ''}` : '0 jour'}
          </span>
        </div>

        <div className="flex gap-1">
          {history.map((win, i) => (
            <div
              key={i}
              className={cn('h-1.5 flex-1 rounded-sm', win ? 'bg-accent' : 'bg-loss')}
              title={win ? 'Jour gagnant' : 'Jour perdant'}
            />
          ))}
          {Array.from({ length: Math.max(0, 10 - history.length) }).map((_, i) => (
            <div key={`pad-${i}`} className="h-1.5 flex-1 rounded-sm bg-border" />
          ))}
        </div>
      </div>
    </div>
  );
};
