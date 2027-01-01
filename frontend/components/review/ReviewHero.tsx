import Image from 'next/image';
import Link from 'next/link';
import { Zap, MessageCircle, ChevronDown } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import ArticleLikeButton from '@/components/blog/ArticleLikeButton';
import BookmarkButton from '@/components/blog/BookmarkButton';
import Badge from '@/components/ui/Badge';
import type { Article } from '@/types';

/**
 * Full-window hero for a review: the featured image fills the space under the site
 * header, with the title, subtitle, actions and byline laid over it.
 *
 * Two layers:
 *  1. the background image is `sticky`, so it stays pinned while the article (opaque, with
 *     a higher z-index) scrolls up and covers it;
 *  2. the text is ordinary page content pulled up over the image with a negative margin,
 *     so it scrolls up together with the article instead of staying behind.
 * The parent must contain both this hero and the article content.
 */
export default function ReviewHero({ article }: { article: Article }) {
  const review = article.gameReview;
  const author = article.author;
  const published = article.publishedAt || article.createdAt;
  const testedOn = review?.platformsTested ?? [];

  // Hero height: the window below the sticky site header, never shorter than 480px.
  // Both layers use the same value; the text layer pulls itself up by exactly this
  // amount so it sits on top of the pinned background.
  const heroHeight = 'max(480px, calc(100svh - var(--sticky-offset, 90px)))';

  return (
    <>
      {/* Layer 1 — background image. Sticky: it stays pinned while the article (opaque,
          higher z-index) scrolls up and covers it. */}
      <div
        aria-hidden
        className="sticky z-0 w-full overflow-hidden bg-[#0b0e13]"
        style={{ top: 'var(--sticky-offset, 90px)', height: heroHeight }}
      >
        {article.featuredImageUrl && (
          <Image
            src={article.featuredImageUrl}
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        {/* Readability: darken the whole image a little, more toward the bottom where the text sits */}
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-black/10" />
      </div>

      {/* Layer 2 — the text. Normal page flow, so it scrolls up together with the article
          instead of staying fixed over the pinned image. */}
      {/* data-theme="dark": the hero sits on a photo, so it must look the same in both themes.
          This pins the theme CSS variables used inside it (like count, bookmark colour…) to their
          dark values. Direct colours below avoid the light theme's .text-[#00e5a0] override. */}
      <section
        data-theme="dark"
        aria-label={`${article.title} — review header`}
        className="relative z-[5] flex flex-col items-center justify-center text-center text-white px-5 pb-16 pt-10"
        style={{ height: heroHeight, marginTop: `calc(-1 * ${heroHeight})` }}
      >
        {article.isBreaking && (
          <Badge variant="danger" className="mb-4 text-[10px] md:text-xs">
            <Zap className="w-3 h-3 mr-1" />
            Breaking
          </Badge>
        )}

        <Link
          href="/reviews"
          className="mb-4 text-[12px] md:text-[13px] font-extrabold uppercase tracking-[0.18em] hover:underline"
          style={{ color: '#00e5a0' }}
        >
          Review
        </Link>

        <h1 className="max-w-250 text-[32px] sm:text-[44px] lg:text-[58px] font-black leading-[1.08] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="mt-5 max-w-205 text-[16px] md:text-[21px] leading-snug text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
            {article.excerpt}
          </p>
        )}

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <ArticleLikeButton articleId={article.id} initialCount={article._count?.reactions ?? 0} />
          <BookmarkButton articleId={article.id} />
          <a
            href="#comments"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-(--bg2) px-4 text-[13px] font-bold text-text-muted transition-colors hover:border-(--brand-green)/50 hover:text-text-primary"
          >
            <MessageCircle size={16} />
            {(article._count?.comments ?? 0) > 0 ? `${article._count?.comments} Comments` : 'Comments'}
          </a>
        </div>

        {/* Byline */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[14px] md:text-[15px] font-semibold">
          <span className="inline-flex items-center gap-2.5">
            {author?.avatarUrl ? (
              <Image
                src={author.avatarUrl}
                alt=""
                width={32}
                height={32}
                unoptimized
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e07a1f] text-[14px] font-black">
                {(author?.displayName || 'U').charAt(0).toUpperCase()}
              </span>
            )}
            <span>
              By{' '}
              {author?.username ? (
                <Link href={`/authors/${author.username}`} className="review-hero-link underline underline-offset-2">
                  {author.displayName}
                </Link>
              ) : (
                <span className="underline underline-offset-2">{author?.displayName || 'Unknown'}</span>
              )}
            </span>
          </span>
          <span className="hidden sm:inline h-4 w-px bg-white/40" aria-hidden />
          <span>Published {formatDate(published)}</span>
        </div>

        {/* Image credit + review disclosures, kept visible on the image and carried up with the text */}
        {(article.featuredImageCredit || testedOn.length > 0 || review?.copyProvidedByPublisher) && (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-4 pb-3 text-[11px] text-white/75">
            <p>{article.featuredImageCredit ? `© ${article.featuredImageCredit}` : ''}</p>
            <p className="text-right">
              {testedOn.length > 0 && <span>Reviewed on: {testedOn.join(', ')}.</span>}
              {review?.copyProvidedByPublisher && <span className="ml-1">Review copy provided by publisher.</span>}
            </p>
          </div>
        )}

        <ChevronDown
          aria-hidden
          className="absolute bottom-9 left-1/2 h-6 w-6 -translate-x-1/2 animate-bounce text-white/70"
        />
      </section>
    </>
  );
}
