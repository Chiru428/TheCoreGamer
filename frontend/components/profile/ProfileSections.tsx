'use client';

import Link from 'next/link';
import Image from 'next/image';
import useSWRInfinite from 'swr/infinite';
import { ArrowRight, Hourglass, Star } from 'lucide-react';
import Skeleton from '@/components/ui/Skeleton';
import { renderCommentBody } from '@/components/blog/renderCommentBody';
import { contentTypePath } from '@/lib/seo';
import { SITE_NAME } from '@/lib/constants';
import { cn, formatNumber, formatRelativeDate } from '@/lib/utils';
import type { ApiResponse, UserPostItem, UserReviewItem } from '@/types';

/** Cards shared by the signed-in profile tab and the public member page. */

/** Activity entries shown in the preview. */
const ACTIVITY_PREVIEW = 5;

/** Same surfaces and gradient as the signed-in profile tab. */
export const CARD = 'rounded-2xl border border-border bg-white dark:bg-bg-surface overflow-hidden';
export const GRADIENT = 'from-info via-[#22d3ee] to-[#62e3a5]';

const commentHref = (post: UserPostItem) => `/${contentTypePath(post.articleContentType)}/${post.articleSlug}#comments`;

/** The Reviews tab of a game page, scrolled to. */
export const gameReviewsHref = (slug: string) => `/games/${slug}?tab=reviews#reviews`;

const commentText = (post: UserPostItem) => (post.gifUrl && post.body.trim() === '[GIF]' ? '' : post.body);

/** Pages of one of the user's feeds, with "load more" state. */
export function useFeed<T>(key: string | null, fetcher: (page: number) => Promise<ApiResponse<T[]>>) {
  const { data, size, setSize, isValidating } = useSWRInfinite<ApiResponse<T[]>>(
    (index) => (key ? [key, index + 1] : null),
    ([, page]: [string, number]) => fetcher(page),
    { revalidateFirstPage: false }
  );
  const last = data?.[data.length - 1];
  return {
    items: data?.flatMap((res) => res.data ?? []) ?? [],
    total: data?.[0]?.pagination?.total,
    isLoading: !data && !!key,
    failed: data?.[0]?.success === false,
    hasMore: !!last?.pagination && last.pagination.page < last.pagination.totalPages,
    isLoadingMore: isValidating,
    loadMore: () => setSize(size + 1),
  };
}

export function SectionHeading({ Icon, title, count, onSeeAll, href }: { Icon: typeof Star; title: string; count?: number; onSeeAll?: () => void; href?: string }) {
  const seeAll = (
    <>
      See all <ArrowRight className="w-3.5 h-3.5" />
    </>
  );
  const seeAllClass =
    'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent/10 px-4 py-1.5 text-[12px] font-bold uppercase text-accent hover:bg-accent hover:text-white transition-colors';
  return (
    <div className="flex items-center gap-3 mb-5">
      <Icon className="w-5 h-5 shrink-0 text-accent" />
      <h2 className="text-[20px] font-bold font-display text-text-primary whitespace-nowrap">
        {title} {count !== undefined && <span className="text-[15px] text-text-muted">({count})</span>}
      </h2>
      <span className="h-px flex-1 bg-linear-to-r from-[#22d3ee]/60 to-transparent" aria-hidden />
      {href ? (
        <Link href={href} className={seeAllClass}>{seeAll}</Link>
      ) : onSeeAll ? (
        <button type="button" onClick={onSeeAll} className={seeAllClass}>{seeAll}</button>
      ) : null}
    </div>
  );
}

function ViewLink({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 font-bold text-accent hover:underline">
      View <ArrowRight className="w-3.5 h-3.5" />
    </Link>
  );
}

export function CommentCard({ post, displayName, status }: { post: UserPostItem; displayName: string; /** Shown only where the owner also sees unapproved comments. */ status?: string }) {
  const text = commentText(post);
  return (
    <article className={CARD}>
      <h3 className="px-4 py-3 bg-linear-to-r from-info/15 via-[#22d3ee]/10 to-transparent text-[16px] font-bold text-text-primary">
        <Link href={commentHref(post)} className="hover:text-accent transition-colors">{post.articleTitle}</Link>
      </h3>
      <div className="p-4">
        <blockquote className="border-l-2 border-accent pl-4 py-1">
          {post.gifUrl && (
            <Image src={post.gifUrl} alt="GIF" width={160} height={120} unoptimized className="mb-2 rounded-lg border border-border" style={{ maxWidth: '160px', width: '100%', height: 'auto' }} />
          )}
          {text && <p className="text-[16px] text-text-primary whitespace-pre-wrap wrap-break-word">{renderCommentBody(text)}</p>}
        </blockquote>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px] text-text-muted">
          <p className="flex flex-wrap items-center gap-2">
            Comment by {displayName} · {formatRelativeDate(post.createdAt)}
            {status && status !== 'APPROVED' && (
              <span className="rounded-full bg-[#ffc933]/15 px-2 py-0.5 text-[11px] font-bold uppercase text-[#b8860b] dark:text-[#ffc933]">
                {status === 'PENDING' ? 'Awaiting approval' : 'Not visible'}
              </span>
            )}
          </p>
          <div className="flex items-center gap-5">
            <span><b>{formatNumber(post.upvotes ?? 0)}</b> Upvoted</span>
            <span><b>{formatNumber(post.repliesCount ?? 0)}</b> Replies</span>
            <ViewLink href={commentHref(post)} />
          </div>
        </div>
      </div>
    </article>
  );
}

export function RatingCard({ review }: { review: UserReviewItem }) {
  const href = gameReviewsHref(review.gameSlug);
  return (
    <article className={cn(CARD, 'flex gap-4 p-4')}>
      <Link href={href} className="relative self-start w-20 aspect-2/3 shrink-0 overflow-hidden rounded-xl border border-border">
        {review.gameCoverImageUrl && (
          <Image src={review.gameCoverImageUrl} alt="" fill className="object-cover" sizes="80px" unoptimized />
        )}
      </Link>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[16px] font-bold text-text-primary">
            <Link href={href} className="hover:text-accent transition-colors">{review.gameTitle}</Link>
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[12px] font-bold text-white">
            <Star className="w-3 h-3 fill-[#ffc933] text-[#ffc933]" /> {review.score}/10
          </span>
        </div>
        {review.body && (review.containsSpoilers ? (
          <details className="mt-2 text-[15px] text-text-primary">
            <summary className="cursor-pointer text-[13px] font-semibold text-text-muted">Contains spoilers. Click to show.</summary>
            <p className="mt-2 whitespace-pre-wrap wrap-break-word">{review.body}</p>
          </details>
        ) : (
          <p className="mt-2 text-[15px] text-text-primary whitespace-pre-wrap wrap-break-word">{review.body}</p>
        ))}
        <div className="mt-auto pt-3 flex items-center justify-between gap-3 text-[13px] text-text-muted">
          <p>{review.body ? 'Reviewed' : 'Rated'} {formatRelativeDate(review.createdAt)}</p>
          <ViewLink href={href} />
        </div>
      </div>
    </article>
  );
}

interface Activity {
  key: string;
  createdAt: string;
  verb: string;
  title: string;
  /** Absent for joining, which has no page to open. */
  href?: string;
}

type Feed<T> = ReturnType<typeof useFeed<T>>;

/** Oldest loaded date of a feed with more pages; anything older may have gaps before it. */
const loadedUntil = (feed: Feed<{ createdAt: string }>) => (feed.hasMore ? feed.items[feed.items.length - 1]?.createdAt ?? '' : '');

/**
 * Comments and ratings merged into one timeline, grouped by day. The preview shows the newest few
 * under a heading; `full` lists everything with "Load more", for the dedicated view.
 */
export function ActivityTimeline({ posts, reviews, joinedAt, full, onSeeAll, href }: {
  posts: Feed<UserPostItem>;
  reviews: Feed<UserReviewItem>;
  joinedAt?: string;
  full?: boolean;
  onSeeAll?: () => void;
  href?: string;
}) {
  const loading = posts.isLoading || reviews.isLoading;
  const cutoff = [loadedUntil(posts), loadedUntil(reviews)].sort()[1];

  const all: Activity[] = [
    ...posts.items.map((p) => ({ key: p.id, createdAt: p.createdAt, verb: 'Commented on', title: p.articleTitle, href: commentHref(p) })),
    ...reviews.items.map((r) => ({
      key: r.id,
      createdAt: r.createdAt,
      verb: r.body ? 'Reviewed' : 'Rated',
      title: r.gameTitle,
      href: gameReviewsHref(r.gameSlug),
    })),
  ]
    .filter((item) => item.createdAt >= cutoff)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const hasMore = posts.hasMore || reviews.hasMore;
  // Joining is the oldest entry, so it shows only once everything after it has loaded.
  if (joinedAt && !loading && !hasMore && !posts.failed && !reviews.failed) {
    all.push({ key: 'joined', createdAt: joinedAt, verb: 'Joined', title: SITE_NAME });
  }
  const items = full ? all : all.slice(0, ACTIVITY_PREVIEW);
  const total = (posts.total ?? 0) + (reviews.total ?? 0);
  const loadMore = () => {
    if (posts.hasMore) posts.loadMore();
    if (reviews.hasMore) reviews.loadMore();
  };

  const days = new Map<string, Activity[]>();
  for (const item of items) {
    const day = new Date(item.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    days.set(day, [...(days.get(day) ?? []), item]);
  }

  return (
    <section>
      {!full && (
        <SectionHeading
          Icon={Hourglass}
          title="Activity"
          count={loading || total === 0 ? undefined : total}
          onSeeAll={total > ACTIVITY_PREVIEW ? onSeeAll : undefined}
          href={total > ACTIVITY_PREVIEW ? href : undefined}
        />
      )}
      <div className={cn(CARD, 'p-4 space-y-4')}>
        {items.length === 0 ? (
          <p className="text-[14px] text-text-muted">{loading ? 'Loading…' : 'No activity yet.'}</p>
        ) : (
          [...days].map(([day, entries]) => (
            <div key={day}>
              <div className="flex items-center gap-3 mb-2">
                <p className="text-[14px] font-bold text-text-primary whitespace-nowrap">{day}</p>
                <span className="h-px flex-1 bg-border" aria-hidden />
              </div>
              <ul className="list-disc rounded-xl bg-black/4 dark:bg-white/4 py-3 pr-3 pl-8 space-y-2 marker:text-accent">
                {entries.map((entry) => (
                  <li key={entry.key} className="text-[14px] text-text-primary">
                    {entry.verb}{' '}
                    {entry.href ? (
                      <Link href={entry.href} className="font-bold underline hover:text-accent">{entry.title}</Link>
                    ) : (
                      <b>{entry.title}</b>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
      {full && <LoadMore feed={{ hasMore, loadMore, isLoadingMore: posts.isLoadingMore || reviews.isLoadingMore }} />}
    </section>
  );
}

export function FeedList<T>({ feed, empty, render }: { feed: ReturnType<typeof useFeed<T>>; empty: React.ReactNode; render: (item: T) => React.ReactNode }) {
  if (feed.isLoading) return <Skeleton className="h-40 w-full rounded-2xl" />;
  if (feed.failed) return <p className={cn(CARD, 'p-8 text-center text-[14px] text-text-muted')}>Couldn&apos;t load this. Please refresh.</p>;
  if (feed.items.length === 0) {
    // A plain string gets the small card; anything else is shown as given.
    return typeof empty === 'string' ? <p className={cn(CARD, 'p-8 text-center text-[14px] text-text-muted')}>{empty}</p> : empty;
  }
  return <div className="space-y-5">{feed.items.map(render)}</div>;
}

export function LoadMore({ feed }: { feed: { hasMore: boolean; isLoadingMore: boolean; loadMore: () => void } }) {
  if (!feed.hasMore) return null;
  return (
    <div className="flex justify-center mt-6">
      <button
        type="button"
        onClick={feed.loadMore}
        disabled={feed.isLoadingMore}
        className="px-6 py-2 rounded-full border border-border text-sm font-bold text-accent hover:border-accent hover:bg-accent/10 transition-colors disabled:opacity-50"
      >
        {feed.isLoadingMore ? 'Loading…' : 'Load more'}
      </button>
    </div>
  );
}

export function StatTile({ label, value, Icon, onClick, href }: { label: string; value?: number | string; Icon: typeof Star; onClick?: () => void; href?: string }) {
  const tile = (
    <>
      <span className="w-10 h-10 shrink-0 rounded-lg grid place-items-center bg-accent/15 text-accent">
        <Icon className="w-5 h-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-[22px] font-black leading-none text-text-primary">{value === undefined ? '–' : typeof value === 'string' ? value : formatNumber(value)}</span>
        <span className="block text-[12px] text-text-muted mt-1 leading-tight">{label}</span>
      </span>
    </>
  );
  const base = 'flex items-center gap-3 rounded-xl p-3 text-left bg-black/4 dark:bg-white/4';
  const hover = 'hover:bg-accent/15 hover:ring-1 hover:ring-accent/50 transition-colors';
  if (href) return <Link href={href} className={cn(base, hover)}>{tile}</Link>;
  return onClick ? (
    <button type="button" onClick={onClick} className={cn(base, hover)}>{tile}</button>
  ) : (
    <div className={base}>{tile}</div>
  );
}
