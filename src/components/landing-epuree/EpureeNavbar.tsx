import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../../contexts/SettingsContext';
import { container, focusRing, primaryButton } from './styles';

const links = [
  { href: '#fonctionnalites', label: 'Fonctionnalités' },
  { href: '#tarification', label: 'Tarifs' },
  { href: '#faq', label: 'Questions' },
];

const quietLink = `rounded-sm text-[14px] text-txt-2 transition-colors hover:text-txt ${focusRing}`;

export const EpureeNavbar: React.FC = () => {
  const { settings } = useSettings();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg">
      <nav aria-label="Navigation principale" className={`${container} flex h-16 items-center justify-between gap-4`}>
        <Link to="/" aria-label="Haitian Wall Street, accueil" className={`flex items-center gap-3 rounded-md ${focusRing}`}>
          {settings?.platform_logo ? (
            <img src={settings.platform_logo} alt="" className="h-9 w-auto object-contain" />
          ) : (
            <>
              <img src="/logo.svg" alt="" className="h-8 w-8" />
              <span className="hidden text-[15px] font-semibold sm:inline">Haitian Wall Street</span>
            </>
          )}
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={quietLink}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-5">
          <Link to="/login" className={quietLink}>
            Connexion
          </Link>
          <Link to="/register" className={primaryButton('md')}>
            Essai gratuit
          </Link>
        </div>
      </nav>
    </header>
  );
};
