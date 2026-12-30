import { Globe, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { value: false, label: 'Private', Icon: Lock },
  { value: true, label: 'Public', Icon: Globe },
] as const;

/** Compact Private/Public switch, showing both choices with the current one filled. */
export default function VisibilityToggle({ isPublic, onChange, label }: { isPublic: boolean; onChange: (isPublic: boolean) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex shrink-0 gap-0.5 p-0.5 rounded-full bg-black/5 dark:bg-white/6">
      {OPTIONS.map(({ value, label: text, Icon }) => {
        const active = isPublic === value;
        return (
          <button
            key={text}
            type="button"
            aria-pressed={active}
            onClick={() => !active && onChange(value)}
            className={cn(
              'inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[12px] font-semibold transition-colors',
              active ? 'bg-accent text-white' : 'text-text-muted hover:text-accent hover:bg-accent/10'
            )}
          >
            <Icon className="w-3 h-3" />
            {text}
          </button>
        );
      })}
    </div>
  );
}
