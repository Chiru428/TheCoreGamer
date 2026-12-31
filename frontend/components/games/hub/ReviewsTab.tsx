'use client';

import GameTabEmptyState from './GameTabEmptyState';

import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { loginHref } from '@/lib/returnTo';
import useSWR from 'swr';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { ThumbsUp, ChevronDown, Flag, EyeOff } from 'lucide-react';
import { PLAY_STATUS_LABELS } from '@/lib/playStatus';
import ReviewForm from './ReviewForm';
import { isGameReleased } from '@/lib/gameRelease';
import PlatformIcon, { shortPlatform } from './PlatformIcon';
import { fetchGameRatings, voteGameRating, deleteGameRating, reportGameRating } from '@/lib/api';
import { formatDate, getScoreColor, getScoreLabel } from '@/lib/utils';
import type { GameHubData, UserRating } from '@/types';
import styles from './gamehub.module.css';

type SortMode = 'helpful' | 'recent' | 'highest' | 'lowest';

const SORT_TABS: Array<{ id: SortMode; label: string }> = [
  { id: 'helpful', label: 'Most Helpful' },
  { id: 'recent', label: 'Most Recent' },
  { id: 'highest', label: 'Highest' },
  { id: 'lowest', label: 'Lowest' },
];

import { Trash2, Loader2, Pencil } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';

function RatingCard({ 
  rating, 
  slug, 
  canVote, 
  isOwn,
  onEdit,
  onDelete
}: { 
  rating: UserRating;
  slug: string;
  canVote: boolean;
  isOwn?: boolean;
  onEdit?: () => void;
  onDelete?: (deletedId: string) => void;
}) {
  const [helpful, setHelpful] = useState(rating.helpfulCount);
  const [myVote, setMyVote] = useState<number | null>(rating.myVote ?? null);
  const [deleting, setDeleting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [reported, setReported] = useState(!!rating.myReport);
  const voteRequestId = useRef(0);
  // Whether the clamped text is really cut off, which depends on the card's width
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const [isLong, setIsLong] = useState(false);
  const { addToast } = useUIStore();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleVote = async () => {
    if (!canVote || isOwn) return;

    // Apply the toggle instantly so rapid clicks feel responsive — the
    // request-id ref below discards any stale response if the user
    // toggles again before this one comes back.
    const prevHelpful = helpful;
    const prevMyVote = myVote;
    const wasHelpful = myVote === 1;
    setMyVote(wasHelpful ? null : 1);
    setHelpful(wasHelpful ? prevHelpful - 1 : prevHelpful + 1);

    const requestId = ++voteRequestId.current;
    const res = await voteGameRating(slug, rating.id, 1);
    if (requestId !== voteRequestId.current) return;

    if (res.success && res.data) {
      setHelpful(res.data.helpfulCount);
      setMyVote(res.data.myVote);
    } else {
      setHelpful(prevHelpful);
      setMyVote(prevMyVote);
    }
  };

  const handleReport = async () => {
    setReported(true);
    const res = await reportGameRating(slug, rating.id);
    if (res.success) {
      addToast({ type: 'success', message: 'Thanks. A moderator will take a look.' });
    } else {
      setReported(false);
      addToast({ type: 'error', message: res.error || 'Failed to report review' });
    }
  };

  const hidden = !!rating.containsSpoilers && !isOwn && !revealed;

  useEffect(() => {
    const el = bodyRef.current;
    if (!el || isExpanded) return;
    const measure = () => setIsLong(el.scrollHeight > el.clientHeight + 1);
    const observer = new ResizeObserver(measure); // also runs once on observe
    observer.observe(el);
    return () => observer.disconnect();
  }, [rating.body, hidden, isExpanded]);

  const handleDelete = async () => {
    if (!isOwn || !onDelete || deleting) return;
    setDeleting(true);
    const res = await deleteGameRating(slug);
    setDeleting(false);
    if (res.success) {
      addToast({ type: 'success', message: 'Review deleted' });
      onDelete(rating.id);
    } else {
      addToast({ type: 'error', message: res.error || 'Failed to delete review' });
    }
  };

  return (
    <article className={styles.ratingCard}>
      <div className="flex items-start gap-3">
        <div className="relative w-10 h-10 shrink-0 overflow-hidden rounded-full" style={{ background: 'var(--bg4)' }}>
          {rating.user.avatarUrl ? (
            <Image src={rating.user.avatarUrl} alt="" fill unoptimized className="object-cover" sizes="40px" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm font-bold" style={{ color: 'var(--muted2)' }}>
              {rating.user.displayName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link href={`/users/${rating.user.username}`} className="text-sm font-bold truncate text-text-primary hover:text-(--brand-green)">
              {rating.user.username}
            </Link>
            {isOwn && (
              <span className="shrink-0 text-[10px] uppercase font-black px-2 py-0.5 rounded-full tracking-wider bg-(--brand-green)/15 text-(--brand-green)">
                Your review
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={{ color: 'var(--muted2)' }}>
            <span>{formatDate(rating.createdAt)}</span>
            {rating.platform && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5">
                <PlatformIcon platform={rating.platform} /> {rating.platform}
              </span>
            )}
            {rating.playStatus && (
              <span className="rounded-full border border-border px-2 py-0.5">{PLAY_STATUS_LABELS[rating.playStatus]}</span>
            )}
          </div>
        </div>
        <div className={styles.reviewScore} style={{ '--score': getScoreColor(rating.score) } as React.CSSProperties}>
          <span className={styles.reviewScoreNumber}>
            {rating.score}
            <small>/10</small>
          </span>
          <span className={styles.reviewScoreLabel}>{getScoreLabel(rating.score)}</span>
        </div>
      </div>

      {rating.body && hidden && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-4 text-xs font-bold text-text-muted cursor-pointer hover:border-(--brand-green)"
        >
          <EyeOff size={14} /> Contains spoilers. Click to show.
        </button>
      )}

      {rating.body && !hidden && (
        <div className="mt-4">
          <p ref={bodyRef} className={`text-[15px] leading-relaxed text-text-muted whitespace-pre-line wrap-break-word ${isExpanded ? '' : 'line-clamp-4'}`}>
            {rating.body}
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              className="mt-2 text-[13px] font-bold text-(--brand-green) cursor-pointer hover:underline"
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        {isOwn ? (
          <>
            {rating.helpfulCount > 0 && (
              <span className="mr-auto text-xs text-text-muted">{rating.helpfulCount} found this helpful</span>
            )}
            {onEdit && (
              <button type="button" onClick={onEdit} className={styles.reviewAction}>
                <Pencil size={13} /> Edit
              </button>
            )}
            {onDelete && (confirmingDelete ? (
              <>
                <span className="text-xs text-text-muted">Delete this review?</span>
                <button type="button" onClick={handleDelete} disabled={deleting} className={`${styles.reviewAction} ${styles.reviewActionDanger}`}>
                  {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />} Yes, delete
                </button>
                <button type="button" onClick={() => setConfirmingDelete(false)} disabled={deleting} className={styles.reviewAction}>
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirmingDelete(true)} className={styles.reviewAction}>
                <Trash2 size={13} /> Delete
              </button>
            ))}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleVote}
              disabled={!canVote}
              aria-pressed={myVote === 1}
              className={`${styles.reviewAction} mr-auto ${myVote === 1 ? styles.reviewActionOn : ''}`}
              title={canVote ? 'Mark as helpful' : 'Sign in to vote'}
            >
              <ThumbsUp size={13} />
              Helpful{helpful > 0 ? ` (${helpful})` : ''}
            </button>
            {canVote && rating.body && (
              <button type="button" onClick={handleReport} disabled={reported} className={styles.reviewAction}>
                <Flag size={13} /> {reported ? 'Reported' : 'Report'}
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}

export default function ReviewsTab({ game, slug }: { game: GameHubData; slug: string }) {
  const { data: session, status: sessionStatus } = useSession();
  const viewerId = session?.user?.id;
  // The session can resolve before this tab hydrates, so anything that depends on it
  // waits for mount, to match what the server rendered.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [sort, setSort] = useState<SortMode>('helpful');
  const [page, setPage] = useState(1);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [focusEditor, setFocusEditor] = useState(false);
  const editorAnchorRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const wantsEditor = searchParams.get('write') === '1';
  // Ratings and reviews only open once the game is released (the API enforces this too)
  const released = isGameReleased(game);

  const { data: ratingsRes, isLoading, mutate } = useSWR(
    `game-ratings-${slug}-${sort}-${page}`,
    () => fetchGameRatings(slug, page, sort)
  );

  // "Write a review" / "Edit your review" buttons link here with ?write=1: open the editor,
  // scroll to it and focus the text box, then drop the flag so the same button works again.
  useEffect(() => {
    // Wait for the session too, otherwise a signed-in user would be treated as signed out
    if (!wantsEditor || isLoading || sessionStatus === 'loading') return;
    if (released && viewerId) {
      setIsEditing(true);
      setFocusEditor(true);
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          editorAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        )
      );
    }
    const sp = new URLSearchParams(searchParams.toString());
    sp.delete('write');
    router.replace(sp.toString() ? `${pathname}?${sp.toString()}` : pathname, { scroll: false });
  }, [wantsEditor, isLoading, sessionStatus, released, viewerId, searchParams, pathname, router]);

  const ratings = ratingsRes?.data?.ratings ?? [];
  const pagination = ratingsRes?.pagination;

  const review = game.GameReview?.find((r) => r.Article?.status === 'PUBLISHED') ?? game.GameReview?.[0] ?? null;
  const platformScores = review?.ReviewScorePlatforms ?? [];
  const scoreHistory = review?.ScoreHistory ?? [];
  const reviewPlatforms = review?.platformsTested?.length ? review.platformsTested : review?.platforms ?? [];
  const reviewScore = review ? Number(review.reviewScore) : 0;

  return (
    <div>
      {/* -- Editorial review ------------------------------------------- */}
      {review ? (
        <div className={styles.contentCard}>
          <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:gap-8 lg:items-center">
            <div className="order-2 flex flex-col items-start gap-4 lg:order-1">
              <div className="section-title-bar mb-0!">TheCoreGamer Review</div>

              <div className="flex items-center gap-4">
                <div className={`${styles.reviewScore} ${styles.reviewScoreLarge}`} style={{ '--score': getScoreColor(reviewScore) } as React.CSSProperties}>
                  <span className={styles.reviewScoreNumber}>
                    {reviewScore.toFixed(1)}
                    <small>/10</small>
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-2xl font-bold leading-tight text-text-primary">{getScoreLabel(reviewScore)}</p>
                  {reviewPlatforms.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
                      <span>Tested on</span>
                      {reviewPlatforms.map((p) => (
                        <span key={p} className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 font-bold">
                          <PlatformIcon platform={p} /> {shortPlatform(p)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {review.verdict && (
                <p className="line-clamp-4 border-l-3 border-(--brand-green) pl-4 text-[15px] leading-relaxed text-text-muted">
                  {review.verdict}
                </p>
              )}

              {review.Article && (
                <Link href={`/reviews/${review.Article.slug}`} className="btn-primary min-h-11 w-full justify-center sm:w-auto">
                  Read full review
                </Link>
              )}
            </div>

            {review.Article?.featuredImageUrl && (
              <Link href={`/reviews/${review.Article.slug}`} className="relative order-1 block aspect-video overflow-hidden rounded-xl lg:order-2" tabIndex={-1} aria-hidden>
                <Image
                  src={review.Article.featuredImageUrl}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-300 hover:scale-105 motion-reduce:transform-none"
                  sizes="(min-width: 1024px) 560px, 100vw"
                />
              </Link>
            )}
          </div>

          {/* Platform score breakdown */}
          {platformScores.length > 0 && (
            <div className="mt-6">
              <div className={styles.detailLabel} style={{ marginBottom: 10 }}>Score by Platform</div>
              <div className={styles.platformScoreGrid}>
                {platformScores.map((p) => (
                  <div key={p.id} className={`${styles.platformScoreCard} rounded-xl`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold" style={{ color: 'var(--text)' }}>{p.platform}</span>
                      <span className="text-base font-black" style={{ color: 'var(--brand-green)' }}>
                        {p.overall.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs" style={{ color: 'var(--muted2)' }}>
                      {p.gameplay != null && <span>Gameplay {p.gameplay.toFixed(1)}</span>}
                      {p.visuals != null && <span>Visuals {p.visuals.toFixed(1)}</span>}
                      {p.story != null && <span>Story {p.story.toFixed(1)}</span>}
                      {p.performance != null && <span>Performance {p.performance.toFixed(1)}</span>}
                      {p.value != null && <span>Value {p.value.toFixed(1)}</span>}
                    </div>
                    {p.notes && (
                      <p className="text-xs italic mt-2" style={{ color: 'var(--muted2)' }}>{p.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Score history accordion */}
          {scoreHistory.length > 0 && (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setHistoryOpen((v) => !v)}
                className="flex items-center gap-2 text-sm font-bold"
                style={{ color: 'var(--muted)' }}
              >
                <ChevronDown
                  size={16}
                  style={{ transform: historyOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}
                />
                Score History ({scoreHistory.length})
              </button>
              {historyOpen && (
                <div className="mt-2">
                  {scoreHistory.map((h) => (
                    <div key={h.id} className={styles.historyRow}>
                      <span style={{ color: 'var(--muted2)', flexShrink: 0 }}>{formatDate(h.changedAt)}</span>
                      <span className="font-bold" style={{ color: 'var(--text)' }}>
                        {h.oldScore.toFixed(1)} → {h.newScore.toFixed(1)}
                      </span>
                      <span style={{ color: 'var(--muted2)' }}>{h.reason}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className={styles.contentCard}>
          <div className="section-title-bar">TheCoreGamer Review</div>
          <GameTabEmptyState variant="review" compact />
        </div>
      )}

      {/* -- Community ratings ------------------------------------------ */}
      <div className="section-title-bar">Community Ratings</div>

      {!released && (
        <p
          className="text-sm mb-6 p-4 rounded-xl border border-border"
          style={{ color: 'var(--muted)', background: 'var(--bg3)' }}
        >
          <strong style={{ color: 'var(--text)' }}>Not released yet.</strong>{' '}
          {game.releaseDate
            ? `Ratings and reviews open when the game releases on ${formatDate(game.releaseDate)}.`
            : 'Ratings and reviews open once the game has a release date and is out.'}
        </p>
      )}

      <div ref={editorAnchorRef} className="scroll-mt-28" />
      {mounted && released && viewerId && !isLoading && (!ratingsRes?.data?.aggregate?.userRating || isEditing) && (
        <ReviewForm 
          autoFocus={focusEditor}
          slug={slug} 
          platforms={game.platforms ?? []}
          existing={ratingsRes?.data?.aggregate?.userRating ?? null} 
          onSaved={(saved) => {
            // Put the saved rating straight into the SWR cache, without re-fetching,
            // so the editor never flips back due to a stale cache response.
            mutate(
              (current) => {
                if (!current?.data) return current;
                const wasNew = !current.data.aggregate.userRating ||
                  current.data.aggregate.userRating.id?.startsWith('optimistic-');
                return {
                  ...current,
                  data: {
                    ...current.data,
                    ratings: wasNew
                      ? [saved, ...current.data.ratings.filter((r) => !r.id?.startsWith('optimistic-'))]
                      : current.data.ratings.map((r) => (r.userId === saved.userId ? saved : r)),
                    aggregate: { ...current.data.aggregate, userRating: saved },
                  },
                };
              },
              { revalidate: false }
            );
            setIsEditing(false);
          }}
          onCancel={ratingsRes?.data?.aggregate?.userRating ? () => setIsEditing(false) : undefined}
        />
      )}
      {mounted && released && sessionStatus === 'unauthenticated' && (
        <p className="text-sm mb-6 p-4 rounded-xl border border-border" style={{ color: 'var(--muted)', background: 'var(--bg3)' }}>
          <a href={loginHref(`/games/${slug}?tab=reviews`)} style={{ color: 'var(--accent)' }} className="underline hover:no-underline font-bold">Sign in</a> to leave a community review.
        </p>
      )}

      {ratings.length > 0 && (
      <div className={styles.sortTabs}>
        {SORT_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`${styles.sortTab} ${sort === t.id ? styles.sortTabActive : ''}`}
            onClick={() => { setSort(t.id); setPage(1); }}
          >
            {t.label}
          </button>
        ))}
      </div>

      )}

      {isLoading ? (
        <div className={styles.ratingGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="shimmer" style={{ height: 120 }} />
          ))}
        </div>
      ) : ratings.length > 0 ? (
        <>
          <div className={styles.ratingGrid}>
            {ratings.map((r) => {
              if (isEditing && viewerId === r.userId) return null;
              return (
                <RatingCard 
                  key={r.id} 
                  rating={r} 
                  slug={slug} 
                  canVote={!!viewerId && viewerId !== r.userId}
                  isOwn={viewerId === r.userId}
                  onEdit={released ? () => setIsEditing(true) : undefined}
                  onDelete={(deletedId) => {
                    mutate(
                      (current) => {
                        if (!current?.data) return current;
                        const stillOwnRating =
                          current.data.aggregate.userRating?.id === deletedId
                            ? null
                            : current.data.aggregate.userRating;
                        return {
                          ...current,
                          data: {
                            ...current.data,
                            ratings: current.data.ratings.filter((item) => item.id !== deletedId),
                            aggregate: { ...current.data.aggregate, userRating: stillOwnRating },
                          },
                        };
                      },
                      { revalidate: false }
                    );
                    // Reconcile aggregate stats after cache has had time to bust.
                    // revalidate:false keeps the optimistic removal intact.
                    setTimeout(() => mutate(undefined, { revalidate: false }), 2000);
                  }}
                />
              );
            })}
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className={styles.loadMoreWrap} style={{ gap: 10 }}>
              <button
                type="button"
                className="btn-ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="text-sm self-center" style={{ color: 'var(--muted2)' }}>
                Page {pagination.page} / {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn-ghost"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <GameTabEmptyState variant="community" compact />
      )}
    </div>
  );
}
