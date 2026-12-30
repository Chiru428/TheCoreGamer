import Link from 'next/link';
import { Gamepad2, Newspaper } from 'lucide-react';
import { SectionHeading } from '@/components/profile/ProfileSections';
import GameListCards from './GameListCards';
import ListCollage from './ListCollage';
import type { ReadingList } from '@/types';

/** A member's public lists as their visitors see them: no switches or edit buttons. */
export default function PublicLists({ username, lists }: { username: string; lists: ReadingList[] }) {
  const hrefFor = (list: ReadingList) => `/users/${username}/lists/${list.slug}`;
  const games = lists.filter((l) => l.systemType);
  const articles = lists.filter((l) => !l.systemType);

  return (
    <div className="space-y-10">
      {games.length > 0 && (
        <section>
          <SectionHeading Icon={Gamepad2} title="Game Lists" count={games.length} />
          <GameListCards lists={games} hrefFor={hrefFor} />
        </section>
      )}
      {articles.length > 0 && (
        <section>
          <SectionHeading Icon={Newspaper} title="Article Lists" count={articles.length} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((list) => (
            <Link key={list.id} href={hrefFor(list)} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white dark:bg-bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-lg motion-reduce:transform-none">
              <div className="aspect-video overflow-hidden">
                <ListCollage images={list.coverImageUrls ?? []} />
              </div>
              <div className="px-4 py-3">
                <p className="font-bold text-[16px] text-text-primary truncate group-hover:text-accent transition-colors">{list.name}</p>
                {list.description && <p className="text-[13px] text-text-muted truncate mt-0.5">{list.description}</p>}
                <p className="text-[12px] text-text-muted mt-1">{list.itemCount} {list.itemCount === 1 ? 'article' : 'articles'}</p>
              </div>
            </Link>
          ))}
          </div>
        </section>
      )}
    </div>
  );
}
