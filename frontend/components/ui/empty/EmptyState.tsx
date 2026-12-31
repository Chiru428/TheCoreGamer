import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import PixelScene, { type SceneName } from './PixelScene';

interface Props {
  scene: SceneName;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links shown under the text. */
  action?: ReactNode;
  compact?: boolean;
  /** No card around it, for full pages and overlays. */
  bare?: boolean;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export default function EmptyState({ scene, title, description, action, compact = false, bare = false, as: Heading = 'h3', className }: Props) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'min-h-52 px-4 py-6' : 'min-h-64 px-5 py-8',
        !bare && 'rounded-2xl border border-border bg-bg-surface',
        className,
      )}
    >
      <PixelScene name={scene} className={compact ? 'w-full max-w-60 mb-3' : 'w-full max-w-72 mb-4'} />
      <Heading
        className={cn('m-0 font-bold leading-snug text-text-primary', compact ? 'text-[19px]' : 'text-[clamp(18px,2vw,22px)]')}
        style={{ fontFamily: "'Gibson', sans-serif" }}
      >
        {title}
      </Heading>
      {description && <p className="mt-2.5 mb-0 max-w-md text-sm leading-relaxed text-text-muted">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  );
}
