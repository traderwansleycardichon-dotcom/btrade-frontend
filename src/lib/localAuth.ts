/**
 * Mode développement local sans authentification.
 *
 * Actif uniquement sur le serveur Vite local (`npm run dev`), jamais en
 * production (`vite build`) et jamais pendant les tests unitaires (`vitest`).
 */
export const IS_LOCAL_NO_AUTH =
  Boolean(import.meta.env.DEV) &&
  import.meta.env.MODE !== 'test' &&
  import.meta.env.VITE_DISABLE_AUTH !== 'false';

export interface LocalDevUser {
  id: string;
  email: string;
  fullName: string;
  plan: 'vip_incubator';
  role: 'admin';
  onboarded: boolean;
  phone: string;
  timezone: string;
  currency: string;
}

export const LOCAL_DEV_USER: LocalDevUser = {
  id: 'local-dev-user',
  email: 'dev@haitianwallst.local',
  fullName: 'Dev Local',
  plan: 'vip_incubator',
  role: 'admin',
  onboarded: true,
  phone: '+50900000000',
  timezone: 'America/Port-au-Prince',
  currency: 'USD',
};
