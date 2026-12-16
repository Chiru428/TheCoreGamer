import Link from 'next/link';
import { Bookmark, Check, Globe, Heart, Lock } from 'lucide-react';
import type { ReadingList, SystemListType } from '@/types';

const ORDER: SystemListType[] = ['FAVORITES', 'PLAYED', 'WISHLIST'];
const ICONS = { FAVORITES: Heart, PLAYED: Check, WISHLIST: Bookmark };

interface Props {
  lists: ReadingList[];
  onToggleVisibility: (list: ReadingList) => void;
}

/** The three default game lists, as cover cards. */
export default function GameListCards({ lists, onToggleVisibility }: Props) {
  const ordered = [...lists].sort((a, b) => ORDER.indexOf(a.systemType!) - ORDER.indexOf(b.systemType!));

  return (
    <div className="grid grid-cols-3 gap-3 md:gap-4">
      {ordered.map((list) => {
        const Icon = ICONS[list.systemType!];
        const count = list.itemCount ?? 0;
        return (
          <div key={list.id} className="rounded-xl border border-border dark:border-white/[0.08] p-3 md:p-4 flex flex-col items-center gap-3">
            <Link href={`/settings/lists/${list.id}`} className="group flex flex-col items-center gap-3 w-full">
              <div className="w-full max-w-[120px] aspect-[2/3] overflow-hidden rounded-lg flex items-center justify-center bg-black/5 dark:bg-white/[0.05]">
                {list.coverImageUrl ? (
                  <img src={list.coverImageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <Icon className="w-8 h-8 text-text-muted" />
                )}
              </div>
              <p className="text-[14px] md:text-[15px] font-bold text-text-primary text-center group-hover:text-accent transition-colors">
                {list.name} <span className="font-medium text-text-muted">({count})</span>
              </p>
            </Link>
            <button
              type="button"
              onClick={() => onToggleVisibility(list)}
              className="inline-flex items-center gap-1 text-[12px] text-text-muted hover:text-text-primary transition-colors"
              title={list.isPublic ? 'Make private' : 'Make public'}
            >
              {list.isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {list.isPublic ? 'Public' : 'Private'}
            </button>
          </div>
        );
      })}
    </div>
  );
}
