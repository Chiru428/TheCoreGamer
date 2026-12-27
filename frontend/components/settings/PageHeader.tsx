import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  title: string;
  description?: React.ReactNode;
  /** Button on the right. */
  action?: React.ReactNode;
}

/** Heading card for the account tabs, styled like the profile's player card. */
export default function PageHeader({ icon: Icon, title, description, action }: Props) {
  return (
    <header className="relative overflow-hidden rounded-2xl border border-border bg-white dark:bg-bg-surface p-5 md:p-6">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#3b82f6] via-[#22d3ee] to-[#62e3a5]" aria-hidden />
      <div className="absolute -top-24 -right-16 w-64 h-64 rounded-full bg-[#22d3ee]/15 blur-3xl pointer-events-none" aria-hidden />
      <div className="relative flex flex-wrap items-center gap-4">
        <span className="w-12 h-12 shrink-0 rounded-xl grid place-items-center bg-accent/15 text-accent">
          <Icon className="w-6 h-6" />
        </span>
        <div className="flex-1 min-w-0">
          <h1 className="text-[22px] md:text-[26px] font-black font-display leading-tight text-text-primary break-words">{title}</h1>
          {description && <p className="text-[13px] text-text-muted mt-0.5">{description}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}
