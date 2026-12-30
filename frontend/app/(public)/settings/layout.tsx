'use client';

import { useEffect } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { User, Bookmark, MessageSquare, Bell, ShieldCheck, ListChecks, BarChart3, } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types';

const NAV = [
  { href: '/settings/profile', label: 'My Profile', short: 'Profile', icon: User },
  { href: '/settings/security', label: 'Security', short: 'Security', icon: ShieldCheck },
  { href: '/settings/bookmarks', label: 'Bookmarks', short: 'Saved', icon: Bookmark },
  { href: '/settings/lists', label: 'My Lists', short: 'Lists', icon: ListChecks },
  { href: '/settings/comments', label: 'Comments', short: 'Comments', icon: MessageSquare },
  { href: '/settings/notifications', label: 'Notifications', short: 'Alerts', icon: Bell },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // The profile tab is as wide as the public profile page; the other tabs are narrower.
  const wide = pathname === '/settings/profile';
  const hasRole = useAuthStore((s) => s.hasRole);

  const nav = hasRole([Role.AUTHOR, Role.EDITOR, Role.ADMIN])
    ? [...NAV, { href: '/settings/stats', label: 'My Performance', short: 'Stats', icon: BarChart3 }]
    : NAV;

  useEffect(() => {
    const timer = setTimeout(() => {
      const activeEl = document.getElementById('settings-nav-active');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [pathname, nav.length]);

  return (
    <div
      className={cn('w-full mx-auto px-4 py-4 md:py-8', wide ? 'max-w-300' : 'max-w-265')}
      style={{
        '--color-accent': '#1D84F5',
        '--accent': '#1D84F5',
        '--color-accent-light': '#3b9cfb',
        '--accent-light': '#3b9cfb',
        '--color-accent-hover': '#1565C0',
        '--accent-dim': 'rgba(29, 132, 245, 0.1)',
      } as React.CSSProperties}
    >
      <div className="flex flex-col gap-5 md:gap-8 min-h-[calc(100vh-200px)]">

        {/* Mobile: every tab at once, four to a row */}
        <nav className="md:hidden grid grid-cols-4 gap-2" aria-label="Account sections">
          {nav.map(({ href, label, short, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 h-14 px-1 min-w-0 rounded-xl border transition-colors',
                  active ? 'bg-accent border-accent text-white' : 'border-border bg-white dark:bg-bg-surface text-text-primary hover:border-accent hover:text-accent'
                )}
                style={{ fontFamily: "'Gibson', sans-serif" }}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span className="max-w-full truncate text-[12px] font-semibold leading-none">{short}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Nav */}
        <nav className="hidden md:flex w-fit max-w-full mx-auto gap-1 p-1 overflow-x-auto [&::-webkit-scrollbar]:hidden scrollbar-none rounded-full border border-border bg-white dark:bg-bg-surface">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                id={active ? 'settings-nav-active' : undefined}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2 rounded-full font-semibold whitespace-nowrap transition-colors',
                  active ? 'bg-accent text-white' : 'text-text-muted hover:text-accent hover:bg-accent/10'
                )}
                style={{ fontFamily: "'Gibson', sans-serif", fontSize: '14px' }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Content */}
        <div className={cn('w-full min-w-0 mx-auto md:py-8', !wide && 'max-w-265 md:px-4')}>
          {children}
        </div>

      </div>
    </div>
  );
}
