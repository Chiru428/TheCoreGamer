import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export const GIBSON = { fontFamily: "'Gibson', sans-serif" };
export const PANEL = 'relative overflow-hidden rounded-2xl border border-border bg-white dark:bg-(--bg2)';

const GROUPS = {
  company: [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Advertise', href: '/advertise' },
    { label: 'Site Map', href: '/sitemap' },
  ],
  policies: [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
    { label: 'DMCA', href: '/dmca' },
    { label: 'Affiliate Disclosure', href: '/affiliate-disclosure' },
    { label: 'Review Policy', href: '/review-policy' },
    { label: 'Corrections', href: '/corrections' },
  ],
};

export function AccentBar() {
  return <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />;
}

interface PageShellProps {
  title: string;
  intro: ReactNode;
  group: keyof typeof GROUPS;
  /** Path of this page, to highlight it in the switcher. */
  current: string;
  updated?: string;
  children: ReactNode;
}

/** Header and page switcher shared by the footer pages. */
export default function PageShell({ title, intro, group, current, updated, children }: PageShellProps) {
  return (
    <div className="mx-auto w-full max-w-285 px-4 py-8 md:py-12">
      <header className={cn(PANEL, 'px-5 py-8 md:px-10 md:py-10')}>
        <AccentBar />
        <h1 className="text-[32px] font-bold leading-tight text-text-primary md:text-[44px]" style={GIBSON}>
          {title}
        </h1>
        <p className="mt-3 max-w-[70ch] text-[17px] leading-relaxed text-text-muted md:text-[19px]">{intro}</p>
        {updated && <p className="mt-4 text-[14px] text-text-dim">Last updated: {updated}</p>}
      </header>

      <nav aria-label={group === 'policies' ? 'Policies' : 'Company'} className="mt-4 flex flex-wrap gap-2">
        {GROUPS[group].map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === current ? 'page' : undefined}
            className={cn(
              'rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors',
              href === current
                ? 'border-(--brand-green) bg-(--brand-green) text-white dark:text-[#06140f]'
                : 'border-border text-text-muted hover:border-(--brand-green) hover:text-(--brand-green)',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}
