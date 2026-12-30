import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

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
      <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-info via-[#22d3ee] to-[#62e3a5]" aria-hidden />
      <div className="absolute -top-24 -right-16 w-64 h-64 rounded-full bg-[#22d3ee]/15 blur-3xl pointer-events-none" aria-hidden />
      {/* Phones give the description the full width, under the icon, title and button. */}
      <div className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4">
        <span className="w-12 h-12 rounded-xl grid place-items-center bg-accent/15 text-accent sm:row-span-2">
          <Icon className="w-6 h-6" />
        </span>
        <h1 className={cn('text-[22px] md:text-[26px] font-black font-display leading-tight text-text-primary wrap-break-word', description ? 'sm:self-end' : 'sm:row-span-2')}>{title}</h1>
        <div className="sm:row-span-2">{action}</div>
        {description && (
          <div className="col-span-3 mt-3 text-[13px] text-text-muted wrap-break-word sm:col-span-1 sm:col-start-2 sm:mt-0.5 sm:self-start">{description}</div>
        )}
      </div>
    </header>
  );
}
