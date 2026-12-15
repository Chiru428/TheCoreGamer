import { notFound } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { fetchReview, throwIfBackendFailing } from '@/lib/api';
import { buildArticleMeta } from '@/lib/seo';
import { wordCount } from '@/lib/utils';
import ReadingProgress from '@/components/ui/ReadingProgress';
import ShareButtons from '@/components/ui/ShareButtons';
import ArticleBody from '@/components/blog/ArticleBody';
import ReadingManager from '@/components/blog/ReadingManager';
import ArticleLikeButton from '@/components/blog/ArticleLikeButton';
import ViewTracker from '@/components/blog/ViewTracker';
import AlgoliaEventTracker from '@/components/blog/AlgoliaEventTracker';
import ReviewHero from '@/components/review/ReviewHero';
import ReviewInfoCard from '@/components/review/ReviewInfoCard';
import VerdictBlock from '@/components/review/VerdictBlock';
import ScoreHistorySection from '@/components/review/ScoreHistorySection';
import AdSlot from '@/components/monetization/AdSlot';
import PollWidget from '@/components/blog/PollWidget';
import MuxPlayerEmbed from '@/components/ui/MuxPlayerEmbed';
import JsonLd from '@/components/seo/JsonLd';
import SaveToListDropdown from '@/components/public/lists/SaveToListDropdown';
import BookmarkButton from '@/components/blog/BookmarkButton';
import { AlertTriangle } from 'lucide-react';
import { SITE_URL } from '@/lib/constants';


const CommentSection = dynamic(() => import('@/components/blog/CommentSection'), {
  loading: () => <div className="mt-8 pt-8 border-t border-border space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="shimmer h-20" />)}</div>,
});

export const revalidate = 60;

// ISR: build nothing up front; render each page on first visit, then serve it from cache.
// Without generateStaticParams, a [slug] route is treated as fully dynamic (rendered on every request).
export async function generateStaticParams() {
  return [];
}

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const res = await fetchReview(slug, 60);
  if (!res.data) return {};
  return buildArticleMeta({ ...res.data, slug });
}

export default async function ReviewDetailPage({ params }: Props) {
  const { slug } = await params;
  const res = await fetchReview(slug, 60);
  if (!res.data) { throwIfBackendFailing(res, `review ${slug}`); notFound(); }
  const article = res.data;
  const review = article.gameReview;
  const wc = wordCount(article.content);

  return (
    <>
      <ReadingProgress slug={slug} />
      <ViewTracker slug={slug} />
      <AlgoliaEventTracker objectID={article.id} indexName="articles" />

      <JsonLd type="BreadcrumbList" data={{ items: [
        { name: 'Home', url: '/' },
        { name: 'Reviews', url: '/reviews' },
        { name: article.title, url: `/reviews/${slug}` },
      ]}} />
      {review && (
        <JsonLd type="Review" data={{
          gameTitle: review.gameTitle,
          score: Number(review.reviewScore),
          verdict: review.verdict,
          platforms: review.platforms,
          genres: review.genres,
          developer: review.developer,
          publisher: review.publisher,
          releaseDate: review.releaseDate,
          authorName: article.author?.displayName,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          url: `${SITE_URL}/reviews/${slug}`,
        }} />
      )}
      {article.videoAssets && article.videoAssets.length > 0 && (
        <JsonLd type="VideoObject" data={{
          name: article.title,
          description: article.videoAssets[0].transcript?.slice(0, 200) || article.excerpt || '',
          thumbnailUrl: article.videoAssets[0].thumbnailUrl ?? article.featuredImageUrl,
          uploadDate: new Date(article.videoAssets[0].createdAt).toISOString(),
          duration: article.videoAssets[0].duration ?? undefined,
          contentUrl: `https://stream.mux.com/${article.videoAssets[0].muxPlaybackId}.m3u8`,
          embedUrl: `${SITE_URL}/reviews/${slug}`,
        }} />
      )}

      <article className="relative">
        {/* Full-window hero. It is sticky, so the article below scrolls up and covers it. */}
        <ReviewHero article={article} />

        {/* Article — opaque and stacked above the hero so it slides over the image */}
        <div className="relative z-10 bg-[var(--bg)] shadow-[0_-24px_48px_rgba(0,0,0,0.35)]">
          {/* 1132px outer column = 1100px of content + 16px padding each side: body images use all 1100px, everything else is held to 910px */}
          <div className="relative max-w-[1132px] mx-auto px-4 pt-8 pb-10">

            {/* Sticky action bar, placed outside the 1100px image frame (left: -60px of the column) — xl+ only, it needs the side room */}
            <div
              className="hidden xl:block absolute top-8 bottom-0 w-[44px]"
              style={{ left: -60 }}
            >
              <div
                className="sticky flex flex-col bg-[var(--bg2)]"
                style={{ top: 'calc(var(--sticky-offset, 90px) + 16px)' }}
              >
                <ArticleLikeButton articleId={article.id} initialCount={article._count?.reactions ?? 0} hideCount={true} variant="sidebar" />
                <a
                  href="#comments"
                  className="flex items-center justify-center w-[44px] h-[44px] transition-colors text-text-muted bg-transparent hover:bg-black/10 dark:hover:bg-white/10 hover:text-text-primary"
                  aria-label="Jump to comments"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                </a>
                <BookmarkButton articleId={article.id} variant="sidebar" />
              </div>
            </div>

            {/* FTC disclosure — must be clear and conspicuous, not buried in fine print */}
            {article.isSponsored && (
              <div className="max-w-[910px] mx-auto mb-6">
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 16px',
                  background: 'rgba(245,158,11,0.08)',
                  border: '1px solid rgba(245,158,11,0.25)',
                  borderLeft: '4px solid #f59e0b',
                }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.1em',
                    textTransform: 'uppercase', color: '#f59e0b', flexShrink: 0 }}>
                    Sponsored
                  </span>
                  <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
                    This content is a paid partnership
                    {article.sponsorName ? ` with ${article.sponsorName}` : ''}.
                    Our editorial standards apply.
                  </span>
                  <a href="/affiliate-disclosure" style={{ fontSize: '11px', color: '#f59e0b',
                    textDecoration: 'underline', marginLeft: 'auto', flexShrink: 0, whiteSpace: 'nowrap' }}>
                    Disclosure
                  </a>
                </div>
              </div>
            )}

            <div id="article-content" className="w-full">
              {article.videoAssets && article.videoAssets.length > 0 && (
                <div className="max-w-[910px] mx-auto">
                  <MuxPlayerEmbed
                    playbackId={article.videoAssets[0].muxPlaybackId}
                    title={article.videoAssets[0].title || article.title}
                    aspectRatio={article.videoAssets[0].aspectRatio}
                    videoAssetId={article.videoAssets[0].id}
                  />
                </div>
              )}
              <ReadingManager slug={slug} wordCount={wc} showBanner={false} />
              {/* `review-article` (styles/gaming-content.css): text blocks are held to 910px and
                  centred; standalone images and captioned figures use the full 1100px. */}
              <div className="review-article -mx-5 md:mx-0">
                <ArticleBody content={article.content} slug={slug} />
              </div>

              {/* Everything after the body stays in the 910px reading column */}
              <div className="max-w-[910px] mx-auto">

              {/* Game details + score card, right above the verdict */}
              {review && <ReviewInfoCard article={article} review={review} />}

              {/* Score Update Notice */}
              {review?.scoreUpdatedAt && review.originalScore && review.showReviewDetails !== false && (
                <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 mb-6">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-400">Score Updated</p>
                    <p className="text-sm text-text-muted">
                      Original score: {Number(review.originalScore).toFixed(1)} → New score: {Number(review.reviewScore).toFixed(1)}
                      {review.scoreUpdateReason && <span> — {review.scoreUpdateReason}</span>}
                    </p>
                  </div>
                </div>
              )}

              {review && review.showReviewDetails !== false && (
                <>
                  <VerdictBlock verdict={review.verdict} />
                  <ScoreHistorySection history={review.ScoreHistory || []} />
                </>
              )}

              {article.polls && article.polls.length > 0 && (
                <div className="space-y-4 mt-8">
                  {article.polls.map(poll => <PollWidget key={poll.id} pollId={poll.id} />)}
                </div>
              )}

              {article.tags && article.tags.length > 0 && (
                <div className="mt-8">
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted mb-2">Related Tags</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {article.tags.map(({ tag }) => (
                      <Link
                        key={tag.id}
                        href={`/tags/${tag.slug}`}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold text-text-primary bg-bg-elevated border border-border hover:border-[var(--brand-green)] hover:text-[var(--brand-green)] transition-colors"
                      >
                        {tag.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-row flex-wrap items-center justify-start md:justify-between gap-4 mt-10">
                <ShareButtons title={article.title} url={`/reviews/${slug}`} />
                <div className="flex items-center gap-4 md:gap-2">
                  <ArticleLikeButton articleId={article.id} initialCount={article._count?.reactions ?? 0} />
                  <BookmarkButton articleId={article.id} />
                  <SaveToListDropdown articleId={article.id} />
                </div>
              </div>

              <div className="w-full flex justify-center">
                <AdSlot slot="ADS-02" className="w-full max-w-[728px]" />
              </div>
              <CommentSection articleId={article.id} />
              </div>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
