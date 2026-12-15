export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const SITE_NAME = 'TheCoreGamer';
export const SITE_DESCRIPTION = 'Your ultimate gaming destination — reviews, mod guides, news, and more.';

export interface NavLink {
  label: string;
  href: string;
  exact?: boolean;
  /** Optional dropdown entries shown on hover under the parent link */
  children?: ReadonlyArray<{ label: string; href: string }>;
  unclickable?: boolean;
}

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Games", href: "/games", exact: true },
  { label: "News", href: "/news", exact: true },
  { label: "Reviews", href: "/reviews", exact: true },
  { label: "Guides", href: "/guides", exact: true },
  { label: "Opinions", href: "/opinions", exact: true },
  { label: "Core Picks", href: "/lists", exact: true },
  { label: "Deals", href: "/deals", exact: true },
] as const;

export const FOOTER_LINKS = {
  navigation: [
    { label: "Games", href: "/games", exact: true },
    { label: "Reviews", href: "/reviews", exact: true },
    { label: "News", href: "/news", exact: true },
    { label: "Opinions", href: "/opinions", exact: true },
    { label: "Lists", href: "/lists", exact: true },
    { label: "Guides", href: "/guides", exact: true },
    { label: "Deals", href: "/deals", exact: true },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'DMCA', href: '/dmca' },
    { label: 'Affiliate Disclosure', href: '/affiliate-disclosure' },
    { label: 'Review Policy', href: '/review-policy' },
    { label: 'Corrections', href: '/corrections' },
  ],
} as const;


export const AD_ZONES: Record<string, { name: string; format: string; width: number | string; height: number | string }> = {
  'ADS-01': { name: 'Below Hero',         format: 'horizontal', width: 728, height: 'auto' },
  'ADS-02': { name: 'In-Feed 1',          format: 'horizontal', width: '100%', height: 'auto' },
  'ADS-03': { name: 'In-Feed 2',          format: 'rectangle',  width: 336, height: 280 },
  'ADS-04': { name: 'Above Comments',     format: 'horizontal', width: 728, height: 'auto' },
  'ADS-05': { name: 'Sidebar Top',        format: 'rectangle',  width: 300, height: 250 },
  'ADS-06': { name: 'Sidebar Mid',        format: 'rectangle',  width: 300, height: 250 },
  'ADS-07': { name: 'Sidebar Sticky',     format: 'vertical',   width: 300, height: 600 },
  'ADS-08': { name: 'Footer Leaderboard', format: 'horizontal', width: 728, height: 'auto' },
};

export const CONTENT_TYPE_LABELS: Record<string, string> = {
  NEWS: 'News',
  REVIEW: 'Review',
  GUIDE: 'Guide',
  OPINION: 'Opinion',
  DEAL: 'Deal',
  LISTICLE: 'List',
};

export const CONTENT_TYPE_COLORS: Record<string, { bg: string; color: string; textColor?: string }> = {
  NEWS:       { bg: '#be123c', color: '#fff', textColor: 'var(--badge-news)' },
  REVIEW:     { bg: '#6d28d9', color: '#fff', textColor: 'var(--badge-review)' },
  GUIDE:      { bg: '#3b82f6', color: '#fff', textColor: 'var(--badge-guide)' },
  OPINION:    { bg: '#9d174d', color: '#fff', textColor: 'var(--badge-opinion)' },
  DEAL:       { bg: '#0e7490', color: '#fff', textColor: 'var(--badge-deal)' },
  LISTICLE:   { bg: '#78350f', color: '#fff', textColor: 'var(--badge-listicle)' },
};


/** Roles that get the "Articles" tab (instead of "Reviews") in the profile modal. */
export const STAFF_ROLES = ['AUTHOR', 'EDITOR', 'ADMIN'];



export const ARTICLE_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: 'Draft', color: 'bg-gray-500/20 text-gray-400' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-amber-500/20 text-amber-400' },
  IN_REVIEW: { label: 'In Review', color: 'bg-yellow-500/20 text-yellow-400' },
  APPROVED: { label: 'Approved', color: 'bg-blue-500/20 text-blue-400' },
  PUBLISHED: { label: 'Published', color: 'bg-emerald-500/20 text-emerald-400' },
  ARCHIVED: { label: 'Archived', color: 'bg-red-500/20 text-red-400' },
};


export const ITEMS_PER_PAGE = 24;


