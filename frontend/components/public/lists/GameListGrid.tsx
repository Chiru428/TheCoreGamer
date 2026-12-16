import Link from 'next/link';
import { Gamepad2, Loader2, X } from 'lucide-react';
import type { ReadingListItem } from '@/types';

interface Props {
  items: ReadingListItem[];
  removingId: string | null;
  onRemove: (item: ReadingListItem) => void;
}

/** Cover grid for a default game list. */
export default function GameListGrid({ items, removingId, onRemove }: Props) {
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
      {items.map((item) => item.game && (
        <div key={item.id} className="relative">
          <Link href={`/games/${item.game.slug}`} className="group block">
            <div className="aspect-[2/3] w-full overflow-hidden border border-border bg-bg-surface flex items-center justify-center">
              {item.game.coverImageUrl ? (
                <img src={item.game.coverImageUrl} alt={item.game.title} className="w-full h-full object-cover" loading="lazy" />
              ) : (
                <Gamepad2 className="w-8 h-8 text-text-muted" />
              )}
            </div>
            <p className="pt-2 text-[15px] font-bold text-text-primary leading-tight group-hover:text-accent transition-colors">
              {item.game.title}
            </p>
          </Link>
          <button
            type="button"
            onClick={() => onRemove(item)}
            disabled={removingId === item.id}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-danger transition-colors"
            aria-label={`Remove ${item.game.title}`}
          >
            {removingId === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
          </button>
        </div>
      ))}
    </div>
  );
}
