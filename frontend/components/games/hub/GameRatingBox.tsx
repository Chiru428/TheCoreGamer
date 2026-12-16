'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import useSWR, { useSWRConfig } from 'swr';
import { useSession } from 'next-auth/react';
import { Star, Loader2, Lock, PenLine } from 'lucide-react';
import { fetchGameRatings, createGameRating } from '@/lib/api';
import { formatDate, getScoreLabel } from '@/lib/utils';
import { contentTypePath } from '@/lib/seo';
import { isGameReleased } from '@/lib/gameRelease';
import { loginHref } from '@/lib/returnTo';
import { useUIStore } from '@/store/uiStore';
import type { GameHubData } from '@/types';

/** Green for strong scores, amber for middling, red for weak. */
function scoreColor(score10: number): string {
  if (score10 >= 8) return '#19d68a';
  if (score10 >= 6) return '#ffb020';
  return '#ff5a5f';
}

function ScoreRing({ score10, text, loading }: { score10: number | null; text?: string; loading?: boolean }) {
  const filled = score10 != null && !loading;
  return (
    <div
      className="relative w-[64px] h-[64px] rounded-full grid place-items-center shrink-0"
      style={{
        background: filled
          ? `conic-gradient(${scoreColor(score10)} ${Math.min(100, score10 * 10)}%, rgba(255,255,255,.14) 0)`
          : 'transparent',
        border: filled ? undefined : '2px dashed rgba(255,255,255,.3)',
      }}
    >
      <div className="w-[50px] h-[50px] rounded-full bg-[#183973] grid place-items-center text-center leading-none">
        {loading ? (
          <Loader2 size={20} className="animate-spin text-white/60" />
        ) : filled ? (
          <span className="text-[19px] font-black text-white">{text ?? score10.toFixed(1)}</span>
        ) : (
          <span className="text-[20px] text-white/50">?</span>
        )}
      </div>
    </div>
  );
}

function Tile({
  label,
  score10,
  text,
  verdict,
  meta,
  href,
  loading,
}: {
  label: string;
  score10: number | null;
  text?: string;
  verdict: string;
  meta?: string;
  /** When set, the whole tile links here (e.g. our review article) */
  href?: string;
  /** Live data still loading: show a spinner instead of numbers that may be out of date */
  loading?: boolean;
}) {
  const content = (
    <>
      <ScoreRing score10={score10} text={text} loading={loading} />
      <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-white/60 mt-0.5">{label}</span>
      <span className="text-[14px] font-bold text-white leading-tight">{loading ? 'Loading…' : verdict}</span>
      {!loading && meta && <span className="text-[12px] text-white/60 leading-tight">{meta}</span>}
    </>
  );
  const base = 'flex flex-col items-center text-center gap-1.5 px-1 min-w-0';

  if (href) {
    return (
      <Link
        href={href}
        title={`Read the ${label.toLowerCase()} article`}
        className={`${base} rounded-sm py-1 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#00E5A0]`}
      >
        {content}
      </Link>
    );
  }
  return <div className={base}>{content}</div>;
}

export default function GameRatingBox({ game, slug }: { game: GameHubData; slug: string }) {
  const { data: session, status: sessionStatus } = useSession();
  const { mutate: globalMutate } = useSWRConfig();
  const { addToast } = useUIStore();
  const viewerId = session?.user?.id;

  const released = isGameReleased(game);

  // Same SWR key the Reviews tab uses for its default view, so both stay in sync.
  const { data: ratingsRes, isLoading: ratingsLoading } = useSWR(
    released && viewerId ? `game-ratings-${slug}-helpful-1` : null,
    () => fetchGameRatings(slug, 1, 'helpful')
  );

  const [hover, setHover] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  // Saves run one after another in the background, so the last click is the one that sticks.
  const queue = useRef<Promise<void>>(Promise.resolve());
  const latestClick = useRef(0);

  // -- Unreleased games: no ratings, no reviews ------------------------------
  if (!released) {
    return (
      <div className="bg-[#183973] w-full max-w-[360px] mx-auto md:mx-0 md:w-[360px] shadow-sm text-white">
        <div className="px-5 py-6 flex items-start gap-3">
          <Lock size={22} className="text-white/60 shrink-0 mt-0.5" />
          <div>
            <p className="text-[16px] font-bold">Not released yet</p>
            <p className="text-[14px] text-white/70 mt-1">
              {game.releaseDate
                ? `Ratings and reviews open when the game releases on ${formatDate(game.releaseDate)}.`
                : 'Ratings and reviews open once the game has a release date and is out.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // -- Released games --------------------------------------------------------
  const review =
    game.GameReview?.find((r) => r.Article?.status === 'PUBLISHED') ?? game.GameReview?.[0] ?? null;
  const reviewScore = review ? Number(review.reviewScore) : 0;
  const reviewHref =
    review?.Article?.status === 'PUBLISHED' && review.Article.slug
      ? `/${contentTypePath(review.Article.contentType)}/${review.Article.slug}`
      : undefined;

  const criticScore = game.aggregatedRating && game.aggregatedRating > 0 ? game.aggregatedRating / 10 : null;

  // Prefer the live aggregate (updates right after rating) over the page's cached numbers
  const liveAgg = ratingsRes?.data?.aggregate;
  const playerCount = liveAgg?.totalRatings ?? game.userRatings?.count ?? 0;
  const playerAvg = liveAgg?.averageScore ?? game.userRatings?.average ?? 0;
  // Shown as soon as there is a single rating, with the count alongside
  const showPlayerAvg = playerCount > 0 && playerAvg > 0;

  const myRating = liveAgg?.userRating ?? null;
  const shownScore = pending ?? myRating?.score ?? 0;
  const display = hover ?? shownScore;
  const ratingStatusLoading = sessionStatus === 'loading' || (viewerId && !ratingsRes && ratingsLoading);

  const saveRating = (score: number) => {
    const click = ++latestClick.current;
    setPending(score); // The stars show the choice immediately.
    // Keep any written review text: a quick re-rate must not wipe it
    const body = myRating?.body ?? undefined;
    const isUpdate = !!myRating;

    queue.current = queue.current.then(async () => {
      if (click !== latestClick.current) return; // A newer click replaces this one.
      try {
        const res = await createGameRating(slug, { score, body });
        if (!res.success) throw new Error(res.error || 'Could not save your rating');
        if (click === latestClick.current) {
          addToast({ type: 'success', message: isUpdate ? 'Rating updated' : 'Thanks for rating!' });
        }
        // Revalidate this box and the Reviews tab (all sort/page variants)
        await globalMutate((key) => typeof key === 'string' && key.startsWith(`game-ratings-${slug}-`));
      } catch (err) {
        addToast({ type: 'error', message: err instanceof Error ? err.message : 'Could not save your rating' });
      }
      if (click === latestClick.current) setPending(null);
    });
  };

  const tiles = [
    <Tile
      key="ours"
      label="Our Review"
      score10={reviewScore > 0 ? reviewScore : null}
      verdict={reviewScore > 0 ? getScoreLabel(reviewScore) : 'Not reviewed yet'}
      meta={reviewScore > 0 ? 'TheCoreGamer' : undefined}
      href={reviewScore > 0 ? reviewHref : undefined}
    />,
    criticScore != null ? (
      <Tile
        key="critics"
        label="Critics"
        score10={criticScore}
        verdict={getScoreLabel(criticScore)}
        meta={
          game.aggregatedRatingCount
            ? `IGDB · ${game.aggregatedRatingCount} review${game.aggregatedRatingCount === 1 ? '' : 's'}`
            : 'IGDB'
        }
      />
    ) : null,
    <Tile
      key="players"
      label="Users"
      // The page data can be minutes old; for signed-in users wait for the live count
      // instead of flashing a stale average (e.g. a rating they just deleted)
      loading={!!ratingStatusLoading}
      score10={showPlayerAvg ? playerAvg : null}
      verdict={showPlayerAvg ? getScoreLabel(playerAvg) : 'Be the first to rate'}
      meta={showPlayerAvg ? `${playerCount} rating${playerCount === 1 ? '' : 's'}` : undefined}
    />,
  ].filter(Boolean);

  // Fewer tiles → narrower box (on phones too, where it is centred), so it does not look
  // empty when a game has no critic score.
  // (Full class names are written out so Tailwind can detect them.)
  const widthClass =
    tiles.length >= 3
      ? 'max-w-[420px] md:w-[420px]'
      : 'max-w-[320px] md:w-[320px]';

  return (
    <div className={`bg-[#183973] w-full mx-auto md:mx-0 ${widthClass} shadow-sm text-white`}>
      <div className="grid gap-2 px-3 py-5" style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}>
        {tiles}
      </div>

      {/* Action row */}
      <div className="px-5 py-3.5 border-t border-white/15 bg-[#1f4587]">
        {ratingStatusLoading ? (
          <div className="flex justify-center py-1">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : !viewerId ? (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[13.5px] text-white/70">Sign in to rate this game.</span>
            <Link
              href={loginHref(`/games/${slug}`)}
              className="bg-[#00E5A0] hover:bg-[#00C98A] text-black text-[14px] font-bold py-2 px-4 transition-colors"
            >
              Sign in to rate
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-white/70">
                {myRating || pending ? 'Your rating' : 'Rate this game'}
              </span>
              <span className="text-[13px] font-bold text-[#ffc933] min-h-[1em]">
                {display > 0 ? `${display}/10 · ${getScoreLabel(display)}` : ''}
              </span>
            </div>
            <div
              className="flex gap-0.5"
              onMouseLeave={() => setHover(null)}
              role="radiogroup"
              aria-label="Rate this game from 1 to 10"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={n === shownScore}
                  aria-label={`${n} out of 10`}
                  onMouseEnter={() => setHover(n)}
                  onClick={() => saveRating(n)}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className="w-[22px] h-[22px] transition-colors"
                    style={{ color: n <= display ? '#ffc933' : 'rgba(255,255,255,.3)' }}
                    fill={n <= display ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>
            {/* Solid green for writing a review; outlined once they already have one */}
            <Link
              href="?tab=reviews&write=1"
              scroll={false}
              className={`mt-1 inline-flex w-full items-center justify-center gap-2 py-2.5 px-4 text-[14px] font-bold transition-colors ${
                myRating?.body
                  ? 'border border-white/40 text-white hover:bg-white/10'
                  : 'bg-[#00E5A0] text-black hover:bg-[#00C98A] shadow-md'
              }`}
            >
              <PenLine size={16} />
              {myRating?.body ? 'Edit your review' : myRating ? 'Add a written review' : 'Write a full review'}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
