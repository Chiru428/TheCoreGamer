'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { ArrowRight, Bookmark, Check, Edit2, ExternalLink, Gamepad2, Heart, Mail, MessageSquare, Plus, Star } from 'lucide-react';
import { fetchBookmarks, fetchUserComments, fetchUserList, fetchUserLists, fetchUserReviews, fetchUserSummary } from '@/lib/api';
import { articlePath } from '@/lib/articlePath';
import { cn } from '@/lib/utils';
import type { SystemListType, User } from '@/types';

/** White on the grey light background, raised surface on the dark one. */
const CARD = 'rounded-2xl border border-border bg-white dark:bg-bg-surface';
const ACTION =
  'inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors';

const SHELVES = [
  { type: 'FAVORITES', label: 'Favorites', Icon: Heart, empty: 'Games you love will show up here.' },
  { type: 'PLAYED', label: 'Played', Icon: Check, empty: 'Mark a game as played to start your history.' },
  { type: 'WISHLIST', label: 'Wishlist', Icon: Bookmark, empty: "Save games you're waiting for." },
  { type: 'RATED', label: 'Rated', Icon: Star, empty: 'Games you rate will show up here with your score.' },
] as const;

type ShelfType = SystemListType | 'RATED';


/** One row: five covers, three on phones. The list page has the rest. */
const SHELF_SIZE = 5;
const STAFF_ROLES = ['ADMIN', 'EDITOR', 'AUTHOR'];
const SHELF_LINK = 'mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-accent hover:underline';
const STAT_TILE =
  'flex items-center gap-3 rounded-xl p-3 text-left bg-black/[0.04] dark:bg-white/[0.04] hover:bg-accent/15 hover:ring-1 hover:ring-accent/50 transition-colors';

interface ShelfGame {
  key: string;
  title: string;
  slug: string;
  coverImageUrl: string | null;
  /** Your score out of 10, on the Rated tab. */
  score?: number;
}

/** The default game lists and your ratings as tabs, one row of covers each. */
function GameShelf({ username, type, onSelect }: { username: string; type: ShelfType; onSelect: (type: ShelfType) => void }) {
  const { data: ratings } = useSWR(['my-ratings', username], () => fetchUserReviews(username, 1, SHELF_SIZE));
  // Same keys as the Lists tab and the list page, so the data is shared with them.
  const { data: lists } = useSWR('user-lists', () => fetchUserLists().then((r) => r.data ?? []));
  const list = lists?.find((l) => l.systemType === type);
  const { data: detail } = useSWR(list ? `user-list-${list.id}` : null, () =>
    fetchUserList(list!.id).then((r) => r.data ?? null)
  );

  const rated = type === 'RATED';
  const ratedCount = ratings?.pagination?.total ?? ratings?.data?.length ?? 0;
  const all: ShelfGame[] = rated
    ? (ratings?.data ?? []).map((r) => ({ key: r.id, title: r.gameTitle, slug: r.gameSlug, coverImageUrl: r.gameCoverImageUrl, score: r.score }))
    : [...(detail?.items ?? [])]
        .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
        .flatMap((item) => (item.game ? [{ ...item.game, key: item.id }] : []));
  const games = all.slice(0, SHELF_SIZE);
  const loading = rated ? !ratings : !lists || (!!list && detail === undefined);
  const countOf = (value: ShelfType) =>
    value === 'RATED' ? ratedCount : lists?.find((l) => l.systemType === value)?.itemCount ?? 0;
  const shelf = SHELVES.find((s) => s.type === type)!;

  return (
    <section className={cn(CARD, 'p-4 md:p-5')}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-[18px] font-bold text-text-primary">Game shelf</h2>
        <div className="grid w-full grid-cols-4 gap-1 p-1 rounded-2xl bg-black/5 dark:bg-white/[0.05] sm:flex sm:w-auto sm:rounded-full">
          {SHELVES.map(({ type: value, label, Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => onSelect(value)}
              className={cn(
                ACTION,
                'h-8 px-3 min-w-0 max-sm:h-[52px] max-sm:px-1 max-sm:flex-col max-sm:justify-center max-sm:gap-1 max-sm:rounded-xl max-sm:text-[11px]',
                type === value ? 'bg-accent text-white' : 'text-text-muted hover:text-accent hover:bg-accent/10'
              )}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {/* Label and count share a line under the icon on phones. */}
              <span className="flex items-center gap-1 leading-none">
                {label}
              <span className="opacity-70">{countOf(value)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {Array.from({ length: SHELF_SIZE }).map((_, i) => <div key={i} className={cn('aspect-[2/3] rounded-xl shimmer', i >= 3 && 'max-sm:hidden')} />)}
        </div>
      ) : rated && ratings?.success === false ? (
        <p className="py-10 text-center text-[14px] text-text-muted">Couldn&apos;t load your ratings. Please refresh.</p>
      ) : games.length === 0 ? (
        <div className="py-10 text-center">
          <shelf.Icon className="w-9 h-9 mx-auto mb-3 text-text-muted" />
          <p className="text-[14px] text-text-muted mb-3">{shelf.empty}</p>
          <Link href="/games" className={cn(ACTION, 'bg-accent text-white')}>
            <Plus className="w-4 h-4" /> Browse games
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {games.map((game, i) => (
              <Link key={game.key} href={`/games/${game.slug}`} title={game.title} className={cn('group min-w-0', i >= 3 && 'max-sm:hidden')}>
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-border bg-black/5 dark:bg-white/[0.05] grid place-items-center transition-transform group-hover:-translate-y-1 group-hover:shadow-lg">
                  {game.coverImageUrl ? (
                    <img src={game.coverImageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <Gamepad2 className="w-7 h-7 text-text-muted" />
                  )}
                  {game.score !== undefined && (
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/80 px-2 py-0.5 text-[12px] font-bold text-white">
                      <Star className="w-3 h-3 fill-[#ffc933] text-[#ffc933]" /> {game.score}/10
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[13px] font-semibold text-text-primary truncate group-hover:text-accent">{game.title}</p>
              </Link>
            ))}
          </div>
          <Link href={rated ? '/settings/ratings' : `/settings/lists/${list!.id}`} className={SHELF_LINK}>
            Open {shelf.label} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </>
      )}
    </section>
  );
}

function Feed({ title, href, empty, loaded, children }: { title: string; href: string; empty: string; loaded: boolean; children: React.ReactNode[] }) {
  return (
    <section className={cn(CARD, 'p-3')}>
      <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-2">
        <h2 className="text-[16px] font-bold text-text-primary">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent hover:underline">
          See all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      {children.length > 0 ? children : <p className="px-2 pb-2 text-[13px] text-text-muted">{loaded ? empty : 'Loading…'}</p>}
    </section>
  );
}

const FEED_ROW = 'flex gap-3 p-2 rounded-xl hover:bg-accent/10 dark:hover:bg-white/[0.04] transition-colors';

interface Props {
  profile: User;
  onEdit: () => void;
  onViewPublic: () => void;
  /** Extra cards under the shelf. */
  children?: React.ReactNode;
}

/** The signed-in user's home tab: player card, game shelf and recent activity. */
export default function ProfileOverview({ profile, onEdit, onViewPublic, children }: Props) {
  const { data: summary } = useSWR(['profile-summary', profile.username], () =>
    fetchUserSummary(profile.username).then((r) => r.data ?? null)
  );
  const { data: lists } = useSWR('user-lists', () => fetchUserLists().then((r) => r.data ?? []));
  const { data: bookmarks } = useSWR('bookmarks', () => fetchBookmarks().then((r) => r.data || []));
  const { data: comments } = useSWR('user-comments', () => fetchUserComments().then((r) => r.data || []));

  const saved = (bookmarks ?? []).filter((b) => b.article).slice(0, 3);
  const recent = (comments ?? []).filter((c) => c.article).slice(0, 3);
  const [shelfType, setShelfType] = useState<ShelfType>('FAVORITES');
  const shelfRef = useRef<HTMLDivElement>(null);
  const showShelf = (type: ShelfType) => {
    setShelfType(type);
    shelfRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const joined = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : null;

  const stats = [
    { label: 'Games played', value: lists?.find((l) => l.systemType === 'PLAYED')?.itemCount, Icon: Gamepad2, shelf: 'PLAYED' as const },
    { label: 'Ratings', value: summary?.reviewsCount, Icon: Star, shelf: 'RATED' as const },
    { label: 'Comments', value: summary?.commentsCount, Icon: MessageSquare, href: '/settings/comments' },
    { label: 'Saved articles', value: bookmarks?.length, Icon: Bookmark, href: '/settings/bookmarks' },
  ];

  return (
    <div className="space-y-6">
      {/* Player card */}
      <section className={cn(CARD, 'relative overflow-hidden p-5 md:p-7')}>
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#3b82f6] via-[#22d3ee] to-[#62e3a5]" aria-hidden />
        <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[#22d3ee]/15 blur-3xl pointer-events-none" aria-hidden />

        <div className="relative flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="p-[3px] rounded-full bg-gradient-to-br from-[#3b82f6] via-[#22d3ee] to-[#62e3a5] shrink-0">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden bg-white dark:bg-bg-surface">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-4xl font-black text-text-primary">
                  {profile.displayName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-[26px] md:text-[34px] font-black font-display leading-tight text-text-primary break-words">{profile.displayName}</h1>
              {STAFF_ROLES.includes(profile.role) && (
                <span className="rounded-full bg-accent/15 text-accent text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5">{profile.role}</span>
              )}
            </div>
            <p className="text-[14px] text-text-muted">
              @{profile.username}
              {joined && <> · Joined {joined}</>}
            </p>
            {profile.email && (
              <p className="flex items-center justify-center sm:justify-start gap-1.5 mt-1 text-[14px] text-text-muted">
                <Mail className="w-4 h-4 shrink-0" />
                <span className="min-w-0 break-all">{profile.email}</span>
              </p>
            )}
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
              <button type="button" onClick={onEdit} className={cn(ACTION, 'bg-accent text-white hover:opacity-90')}>
                <Edit2 className="w-4 h-4" /> Edit profile
              </button>
              <button type="button" onClick={onViewPublic} className={cn(ACTION, 'border border-border text-text-primary hover:border-accent hover:text-accent hover:bg-accent/10')}>
                <ExternalLink className="w-4 h-4" /> Public view
              </button>
            </div>
          </div>
        </div>

        <div className="relative grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          {stats.map(({ label, value, Icon, href, shelf }) => {
            const tile = (
              <>
              <span className="w-10 h-10 shrink-0 rounded-lg grid place-items-center bg-accent/15 text-accent">
                <Icon className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[22px] font-black leading-none text-text-primary">{value ?? '–'}</span>
                <span className="block text-[12px] text-text-muted mt-1 leading-tight">{label}</span>
              </span>
              </>
            );
            // Game stats open the shelf below; the others have their own tab.
            return href ? (
              <Link key={label} href={href} className={STAT_TILE}>{tile}</Link>
            ) : (
              <button key={label} type="button" onClick={() => showShelf(shelf!)} className={STAT_TILE}>{tile}</button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
        <div className="space-y-6 min-w-0">
          <div ref={shelfRef}>
            <GameShelf username={profile.username} type={shelfType} onSelect={setShelfType} />
          </div>
          {children}
        </div>

        <div className="space-y-6 min-w-0">
          <Feed title="Saved for later" href="/settings/bookmarks" empty="No saved articles yet." loaded={!!bookmarks}>
            {saved.map((b) => (
              <Link key={b.id} href={articlePath(b.article!)} className={FEED_ROW}>
                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-black/10 dark:bg-white/[0.06]">
                  {b.article!.featuredImageUrl && <img src={b.article!.featuredImageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />}
                </div>
                <p className="self-center text-[14px] text-text-primary line-clamp-2">{b.article!.title}</p>
              </Link>
            ))}
          </Feed>

          <Feed title="Recent comments" href="/settings/comments" empty="No comments yet." loaded={!!comments}>
            {recent.map((c) => (
              <Link key={c.id} href={articlePath(c.article!)} className={cn(FEED_ROW, 'flex-col gap-1')}>
                <p className="text-[14px] text-text-primary line-clamp-2">{c.gifUrl && c.body.trim() === '[GIF]' ? 'GIF' : c.body}</p>
                <p className="text-[12px] text-text-muted truncate">on {c.article!.title}</p>
              </Link>
            ))}
          </Feed>
        </div>
      </div>
    </div>
  );
}
