import Link from 'next/link';
import { Bookmark, Check, Globe, Heart, Lock } from 'lucide-react';
import type { ReadingList, SystemListType } from '@/types';

const ORDER: SystemListType[] = ['FAVORITES', 'PLAYED', 'WISHLIST'];
const ICONS = { FAVORITES: Heart, PLAYED: Check, WISHLIST: Bookmark };

/**
 * Where each cover sits, by how many there are (newest first, newest on top).
 * The second half of each entry spreads the fan further on hover.
 */
const FAN: Record<number, string[]> = {
  1: ['group-hover:scale-105'],
  2: [
    'z-10 -translate-x-[24%] -rotate-6 group-hover:-translate-x-[40%] group-hover:-rotate-12',
    'translate-x-[24%] rotate-6 group-hover:translate-x-[40%] group-hover:rotate-12',
  ],
  3: [
    'z-20 -translate-x-[38%] translate-y-[3%] -rotate-[9deg] group-hover:-translate-x-[55%] group-hover:-rotate-[15deg]',
    'z-10 -translate-y-[5%] group-hover:-translate-y-[11%]',
    'translate-x-[38%] translate-y-[3%] rotate-[9deg] group-hover:translate-x-[55%] group-hover:rotate-[15deg]',
  ],
};
const COVER =
  'absolute w-24 md:w-[112px] aspect-[2/3] overflow-hidden rounded-lg border border-border shadow-lg grid place-items-center bg-bg-elevated transition-all duration-300 ease-out motion-reduce:transition-none';

interface Props {
  lists: ReadingList[];
  /** Omit to hide the public/private switch. */
  onToggleVisibility?: (list: ReadingList) => void;
}

/** The three default game lists, as cover cards. */
export default function GameListCards({ lists, onToggleVisibility }: Props) {
  const ordered = [...lists].sort((a, b) => ORDER.indexOf(a.systemType!) - ORDER.indexOf(b.systemType!));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
      {ordered.map((list) => {
        const Icon = ICONS[list.systemType!];
        const count = list.itemCount ?? 0;
        const covers = list.coverImageUrls ?? [];
        return (
          <div key={list.id} className="rounded-2xl border border-border bg-white dark:bg-bg-surface p-3 md:p-4 flex flex-col items-center gap-3">
            <Link href={`/settings/lists/${list.id}`} className="group flex flex-col items-center gap-3 w-full">
              <div className="relative w-full h-44 md:h-52 grid place-items-center">
                {covers.length === 0 ? (
                  <div className={`${COVER} group-hover:scale-105`}>
                    <Icon className="w-8 h-8 text-text-muted" />
                  </div>
                ) : (
                  covers.map((url, i) => (
                    <div key={i} className={`${COVER} ${FAN[covers.length][i]}`}>
                      {url ? (
                        <img src={url} alt="" className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <Icon className="w-8 h-8 text-text-muted" />
                      )}
                    </div>
                  ))
                )}
              </div>
              <p className="text-[14px] md:text-[15px] font-bold text-text-primary text-center group-hover:text-accent transition-colors">
                {list.name} <span className="font-medium text-text-muted">({count})</span>
              </p>
            </Link>
            {onToggleVisibility && <button
              type="button"
              onClick={() => onToggleVisibility(list)}
              className="inline-flex items-center gap-1 text-[12px] text-text-muted hover:text-accent transition-colors"
              title={list.isPublic ? 'Make private' : 'Make public'}
            >
              {list.isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {list.isPublic ? 'Public' : 'Private'}
            </button>}
          </div>
        );
      })}
    </div>
  );
}
