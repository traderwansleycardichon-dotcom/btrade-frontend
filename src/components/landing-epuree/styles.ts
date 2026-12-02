/** Classes partagées par la landing épurée. Les couleurs viennent des variables de .landing-epuree. */

/** Contour de focus couleur encre : visible sur fond clair comme sombre. */
export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--txt)]';

type Size = 'md' | 'lg';

const sizes: Record<Size, string> = {
  md: 'h-10 px-5 text-[14px]',
  lg: 'h-12 px-7 text-[15px]',
};

const buttonBase = `inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

/** Bouton principal. La taille est un paramètre pour ne jamais empiler deux hauteurs Tailwind contradictoires. */
export const primaryButton = (size: Size = 'lg') =>
  `${buttonBase} ${sizes[size]} bg-[var(--btn-bg)] text-[color:var(--btn-txt)] hover:bg-[var(--btn-bg-hover)]`;

export const secondaryButton = (size: Size = 'lg') =>
  `${buttonBase} ${sizes[size]} border border-border bg-surface text-txt hover:border-[color:var(--border-hover)]`;

export const textLink = `rounded-sm font-medium text-txt underline decoration-border underline-offset-4 transition-colors hover:decoration-current ${focusRing}`;

export const fieldInput =
  'h-12 w-full rounded-xl border border-border bg-surface px-4 text-[15px] text-txt placeholder:text-txt-3 transition-colors hover:border-[color:var(--border-hover)] focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

export const fieldLabel = 'block text-[14px] font-medium text-txt';

export const container = 'mx-auto max-w-6xl px-6';

/** Titres de section : même taille, même graisse partout. */
export const sectionTitle = 'text-[30px] font-medium leading-tight tracking-[-0.02em] md:text-[34px]';
