import Link from 'next/link';
import { Check, Gamepad2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReadingListItem } from '@/types';

interface Props {
  items: ReadingListItem[];
  /** Omit for visitors, who get no remove button. */
  onRemove?: (item: ReadingListItem) => void;
  /** Set while editing: cards are picked instead of opened. */
  selected?: Set<string>;
  onSelect?: (item: ReadingListItem, range: boolean) => void;
}

/** Cover grid for a default game list, on the owner's page and the shared one. */
export default function GameListGrid({ items, onRemove, selected, onSelect }: Props) {
  if (items.length === 0) {
    return (
      <div className="text-center py-16 bg-bg-surface border border-border rounded-2xl">
        <p className="text-text-muted mb-2">No games here yet.</p>
        <Link href="/games" className="text-accent hover:underline text-sm">Browse games</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-6">
      {items.map((item) => {
        if (!item.game) return null;
        const picked = !!selected?.has(item.id);
        const card = (
          <>
            <div
              className={cn(
                'relative aspect-2/3 w-full overflow-hidden rounded-xl border bg-bg-surface flex items-center justify-center',
                picked ? 'border-accent ring-2 ring-accent' : 'border-border'
              )}
            >
              {item.game.coverImageUrl ? (
                <img src={item.game.coverImageUrl} alt={item.game.title} className={cn('w-full h-full object-cover', picked && 'opacity-60')} loading="lazy" />
              ) : (
                <Gamepad2 className="w-8 h-8 text-text-muted" />
              )}
              {selected && (
                <span className={cn('absolute top-2 right-2 w-7 h-7 rounded-full grid place-items-center border-2', picked ? 'bg-accent border-accent text-white' : 'bg-black/50 border-white')}>
                  {picked && <Check className="w-4 h-4" />}
                </span>
              )}
            </div>
            <p className="pt-2 text-[15px] font-bold text-text-primary leading-tight group-hover:text-accent transition-colors">
              {item.game.title}
            </p>
          </>
        );
        return (
          <div key={item.id} className="relative">
            {selected ? (
              <button type="button" aria-pressed={picked} onClick={(e) => onSelect?.(item, e.shiftKey)} className="group block w-full text-left select-none">
                {card}
              </button>
            ) : (
              <Link href={`/games/${item.game.slug}`} className="group block">{card}</Link>
            )}
            {!selected && onRemove && (
              <button
                type="button"
                onClick={() => onRemove(item)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-danger transition-colors"
                aria-label={`Remove ${item.game.title}`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
