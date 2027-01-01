import type { ReactNode } from 'react';

const GIBSON = { fontFamily: "'Gibson', sans-serif" };

function Dots() {
  return (
    <div className="flex gap-1.5 opacity-30" aria-hidden>
      {[0, 1, 2, 3].map((dot) => (
        <div key={dot} className="h-1 w-1 rounded-full bg-gray-400 dark:bg-[#888]" />
      ))}
    </div>
  );
}

interface AuthCardProps {
  title: string;
  subtitle?: ReactNode;
  /** Shown in place of the logo, for result and status screens. */
  icon?: ReactNode;
  children?: ReactNode;
}

/** The panel every sign-in screen sits in, in the same style as the homepage feature cards. */
export default function AuthCard({ title, subtitle, icon, children }: AuthCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-white px-6 py-8 shadow-[0_8px_40px_rgba(0,0,0,0.1)] sm:px-8 lg:p-10 dark:bg-(--bg2) dark:shadow-2xl">
      <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />

      <div className="mb-6 flex items-center justify-center gap-4">
        <Dots />
        {icon ?? (
          <div className="flex items-center">
            <img src="/logo_black.svg?v=2" alt="TheCoreGamer" className="block h-5 w-auto dark:hidden" />
            <img src="/logo_white.svg?v=2" alt="TheCoreGamer" className="hidden h-5 w-auto dark:block" />
          </div>
        )}
        <Dots />
      </div>

      <h1 className="mb-1.5 text-center text-[24px] font-bold leading-snug text-text-primary" style={GIBSON}>
        {title}
      </h1>
      {subtitle && <p className="text-center text-[14px] text-text-dim">{subtitle}</p>}
      {children && <div className="mt-7">{children}</div>}
    </div>
  );
}
