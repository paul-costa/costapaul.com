export interface LinkTile {
  label: string;
  detail: string;
  /** official logo in public/logos (from the CC0 "logos" set by gilbarbara) */
  logo: string;
  /** null shows the tile as "coming soon" */
  href: string | null;
}

export const LINKS: LinkTile[] = [
  {
    label: 'LinkedIn',
    detail: 'in/paul-costa',
    logo: 'logos/linkedin.svg',
    href: 'https://www.linkedin.com/in/paul-costa/',
  },
  {
    label: 'GitHub',
    detail: 'paul-costa',
    logo: 'logos/github.svg',
    href: 'https://github.com/paul-costa',
  },
  {
    label: 'App Store',
    detail: 'paul-costa',
    logo: 'logos/app-store.svg',
    href: 'https://apps.apple.com/developer/paul-costa/id6818039870',
  },
  {
    label: 'Google Play',
    detail: 'paul-costa',
    logo: 'logos/google-play.svg',
    // Play lists developers by their public name; the numeric dev?id= page needs a custom developer page
    href: 'https://play.google.com/store/apps/developer?id=Paul+C.',
  },
];

export const CONTACT_EMAIL = 'admin@costapaul.com';

export interface ProjectLink {
  label: string;
  url: string;
  /** Material Symbols name */
  icon: string;
}

/** Public projects in the burger menu, shown with and without sign-in */
export const PROJECTS: ProjectLink[] = [
  { label: 'wedding.costa', url: 'https://wedding.costapaul.com', icon: 'favorite' },
  { label: 'atm-finder', url: 'https://atm-finder.costapaul.com', icon: 'local_atm' },
];
