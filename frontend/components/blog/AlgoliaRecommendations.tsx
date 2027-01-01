'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';
import { CONTENT_TYPE_LABELS, CONTENT_TYPE_COLORS } from '@/lib/constants';
import { contentTypePath } from '@/lib/seo';
import { formatDate, getGuideTypeColor, cn } from '@/lib/utils';
import { getAlgoliaUserToken, sendAlgoliaEvent } from '@/lib/algolia';
import ScoreBadge from '@/components/review/ScoreBadge';

interface RecommendationHit {
  objectID: string;
  title: string;
  slug: string;
  contentType?: string;
  guideType?: string;
  featuredImageUrl?: string | null;
  coverImageUrl?: string | null;
  reviewScore?: number | null;
  editorialScore?: number | null;
  authorName?: string | null;
  publishedAtISO?: string | null;
  platforms?: string[];
}

interface AlgoliaRecommendationsProps {
  objectID: string;
  indexName?: string;
  model?: string;
  title?: string;
  max?: number;
  layout?: 'grid' | 'list' | 'scroll' | 'sidebar';
  /** Render a horizontal divider below the title, above the recommendations. */
  showDivider?: boolean;
  /** Merged into the outer <section> className (e.g. to override the default mt-12). */
  className?: string;
  /** Merged into the title <h3> className (e.g. to override the default text-xl). */
  titleClassName?: string;
  /** Disable the bounce-on-hover animation for content type badges. */
  staticBadges?: boolean;
  /** If true, render nothing while loading (suppress the shimmer skeleton). */
  hideSkeleton?: boolean;
  /** Optional empty state when no recommendations are available. */
  emptyFallback?: ReactNode;
}

/* The sidebar uses the same panel as the homepage cards: rounded, bordered, gradient line on top.
   */
const SIDEBAR_PANEL =
  'relative mt-12 overflow-hidden rounded-2xl border border-border bg-white px-4 py-5 md:mt-0 md:px-5 dark:bg-(--bg2)';

function SidebarHeading({ title, className }: { title: string; className?: string }) {
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
      <h3 className={cn('mb-4 text-[20px] font-bold leading-snug text-text-primary md:mb-3 md:text-[24px]', className)} style={{ fontFamily: "'Gibson', sans-serif" }}>
        {title}
      </h3>
    </>
  );
}

export default function AlgoliaRecommendations({
  objectID,
  indexName = 'articles',
  model = 'related-products',
  title = 'Recommended',
  max = 6,
  layout = 'grid',
  showDivider = false,
  className,
  titleClassName,
  staticBadges = false,
  hideSkeleton = false,
  emptyFallback = null,
}: AlgoliaRecommendationsProps) {
  const { data: session } = useSession();
  const [hits, setHits] = useState<RecommendationHit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setHasError(false);

    const sp = new URLSearchParams({ objectID, index: indexName, model, max: String(max) });
    fetch(`/api/search/recommend?${sp}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        if (!json.success) throw new Error('recommend request failed');
        setHits(Array.isArray(json.data) ? json.data : []);
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [objectID, indexName, model, max]);

  const handleClick = (hit: RecommendationHit, position: number) => {
    sendAlgoliaEvent({
      eventType: 'click',
      eventName: 'Recommendation Clicked',
      index: indexName,
      objectIDs: [hit.objectID],
      positions: [position + 1],
      userToken: getAlgoliaUserToken(session?.user?.id),
    });
  };

  const hrefFor = (hit: RecommendationHit): string =>
    indexName === 'games' ? `/games/${hit.slug}` : `/${contentTypePath(hit.contentType)}/${hit.slug}`;

  if (isLoading) {
    if (hideSkeleton) return null;
    return (
      <section className={cn(layout === 'sidebar' ? SIDEBAR_PANEL : 'mt-12', className)}>
        {layout !== 'sidebar' ? (
          <>
            <h3 className={cn('section-title-bar', showDivider ? 'mb-3' : 'mb-6', titleClassName)}>
              {title}
            </h3>
            {showDivider && <hr className="border-border mb-6" />}
          </>
        ) : (
          <SidebarHeading title={title} className={titleClassName} />
        )}
        <div className={
          layout === 'sidebar' ? 'flex flex-col m-0 p-0 list-none'
          : layout === 'list' ? 'space-y-3'
          : layout === 'scroll' ? 'flex gap-4 overflow-x-hidden hide-scrollbar'
          : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4'
        }>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={cn(
              layout === 'sidebar' ? 'shimmer h-16 my-2 rounded-lg' : 'shimmer h-40 card-sm',
              layout === 'scroll' && 'w-55 shrink-0'
            )} />
          ))}
        </div>
      </section>
    );
  }

  if (hasError || hits.length === 0) return emptyFallback;

  return (
    <section className={cn(layout === 'sidebar' ? SIDEBAR_PANEL : 'mt-12', className)}>
      {layout !== 'sidebar' ? (
        <>
          <h3 className={cn('section-title-bar', showDivider ? 'mb-3' : 'mb-6', titleClassName)}>
            {title}
          </h3>
          {showDivider && <hr className="border-border mb-6" />}
        </>
      ) : (
        <SidebarHeading title={title} className={titleClassName} />
      )}

      {layout === 'scroll' ? (
        <div className="flex gap-4 overflow-x-auto pb-2 snap-x hide-scrollbar">
          {hits.map((hit, i) => {
            const score = hit.editorialScore ?? hit.reviewScore;
            const image = hit.coverImageUrl ?? hit.featuredImageUrl;
            const tc = CONTENT_TYPE_COLORS[hit.contentType ?? ''] || { bg: 'var(--accent)', color: '#fff' };
            return (
              <Link
                key={hit.objectID}
                href={hrefFor(hit)}
                onClick={() => handleClick(hit, i)}
                className="card-sm flex flex-col group w-55 sm:w-65 shrink-0 snap-start"
              >
                <div className={cn('relative w-full overflow-hidden bg-bg-elevated', indexName === 'games' ? 'aspect-3/4' : 'aspect-video')}>
                  {image ? (
                    <Image quality={100} src={image} alt={hit.title} fill className="object-cover transition-transform duration-1000 ease-out" sizes="260px" unoptimized />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Gamepad2 className="w-8 h-8 opacity-30" />
                    </div>
                  )}
                  {score != null && (
                    <div className="absolute bottom-2 right-2">
                      <ScoreBadge score={Number(score)} size="sm" />
                    </div>
                  )}
                </div>
                <div className="p-2.5 flex flex-col gap-1.5">
                  {indexName !== 'games' && hit.contentType && (
                    <span className={cn(!staticBadges && 'category-badge-bounce')} style={{ display: 'inline-block', fontSize: '10px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: (hit.contentType === 'GUIDE' && hit.guideType) ? getGuideTypeColor(hit.guideType) : (tc.textColor || tc.bg) }}>
                      {(hit.contentType === 'GUIDE' && hit.guideType) ? hit.guideType : (CONTENT_TYPE_LABELS[hit.contentType] || hit.contentType)}
                    </span>
                  )}
                  <p className="text-[16px] md:text-[18px] font-bold text-text-strong line-clamp-2" style={{ fontFamily: '"Gibson", sans-serif' }}>
                    {hit.title}
                  </p>
                  {indexName !== 'games' && hit.publishedAtISO && (
                    <span className="text-xs text-text-muted">{formatDate(hit.publishedAtISO)}</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : layout === 'sidebar' ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {hits.map((hit, i) => {
            // The featured image is 16:9, which suits these thumbnails better than a portrait cover
            const image = hit.featuredImageUrl ?? hit.coverImageUrl;
            const tc = CONTENT_TYPE_COLORS[hit.contentType ?? ''] || { bg: 'var(--accent)', color: '#fff' };
            const isGuide = hit.contentType === 'GUIDE' && hit.guideType;
            return (
              <li key={hit.objectID} className="min-w-0">
                <Link
                  href={hrefFor(hit)}
                  onClick={() => handleClick(hit, i)}
                  className="group flex items-start gap-3 py-2.5 no-underline"
                >
                  <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-bg-elevated">
                    {image ? (
                      <Image quality={100} src={image} alt="" fill className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" sizes="112px" unoptimized />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Gamepad2 className="h-6 w-6 opacity-30" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {hit.contentType && (
                      <span className={cn('block text-[11px] font-extrabold uppercase tracking-[0.14em]', !staticBadges && 'category-badge-bounce')} style={{ color: isGuide ? getGuideTypeColor(hit.guideType!) : (tc.textColor || tc.bg) }}>
                        {isGuide ? hit.guideType : (CONTENT_TYPE_LABELS[hit.contentType] || hit.contentType)}
                      </span>
                    )}
                    <p className="m-0 mt-1 line-clamp-3 text-[15px] font-bold leading-snug text-text-primary" style={{ fontFamily: "'Gibson', sans-serif" }}>
                      <span className="hover-underline-animation">{hit.title}</span>
                    </p>
                    <p className="m-0 mt-1.5 text-[13px] text-text-muted">
                      {hit.publishedAtISO && <span className="inline-block whitespace-nowrap">{formatDate(hit.publishedAtISO)}</span>}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : layout === 'list' ? (
        <div className="space-y-3">
          {hits.map((hit, i) => {
            const score = hit.editorialScore ?? hit.reviewScore;
            const image = hit.coverImageUrl ?? hit.featuredImageUrl;
            return (
              <Link
                key={hit.objectID}
                href={hrefFor(hit)}
                onClick={() => handleClick(hit, i)}
                className="flex items-center gap-3 card-sm p-2 group"
              >
                <div className="relative w-16 h-12 shrink-0 overflow-hidden rounded-none bg-bg-elevated">
                  {image ? (
                    <Image quality={100} src={image} alt={hit.title} fill className="object-cover" sizes="64px" unoptimized />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Gamepad2 className="w-4 h-4 opacity-30" />
                    </div>
                  )}
                </div>
                <p className="flex-1 min-w-0 text-sm font-bold text-text-strong line-clamp-2" style={{ fontFamily: '"Gibson", sans-serif' }}>
                  <span className="hover-underline-animation">{hit.title}</span>
                </p>
                {score != null && <ScoreBadge score={Number(score)} size="sm" />}
              </Link>
            );
          })}
        </div>
      ) : indexName === 'games' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {hits.map((hit, i) => (
            <Link
              key={hit.objectID}
              href={hrefFor(hit)}
              onClick={() => handleClick(hit, i)}
              className="card-sm flex flex-col group"
            >
              <div className="relative w-full aspect-3/4 overflow-hidden bg-bg-elevated">
                {hit.coverImageUrl ? (
                  <Image quality={100} src={hit.coverImageUrl} alt={hit.title} fill className="object-cover" sizes="(max-width: 640px) 50vw, 25vw" unoptimized />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Gamepad2 className="w-8 h-8 opacity-30" />
                  </div>
                )}
                {hit.editorialScore != null && (
                  <div className="absolute bottom-2 right-2">
                    <ScoreBadge score={Number(hit.editorialScore)} size="sm" />
                  </div>
                )}
              </div>
              <div className="p-2.5">
                <p className="text-sm font-bold text-text-strong line-clamp-2 group-hover:text-accent transition-colors" style={{ fontFamily: '"Gibson", sans-serif' }}>
                  <span className="hover-underline-animation">{hit.title}</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {hits.map((hit, i) => {
            const tc = CONTENT_TYPE_COLORS[hit.contentType ?? ''] || { bg: 'var(--accent)', color: '#fff' };
            return (
              <Link
                key={hit.objectID}
                href={hrefFor(hit)}
                onClick={() => handleClick(hit, i)}
                className="card-sm flex flex-col group"
              >
                <div className="relative w-full aspect-video overflow-hidden bg-bg-elevated">
                  {hit.featuredImageUrl ? (
                    <Image quality={100} src={hit.featuredImageUrl} alt={hit.title} fill className="object-cover" sizes="(max-width: 640px) 100vw, 33vw" unoptimized />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Gamepad2 className="w-8 h-8 opacity-30" />
                    </div>
                  )}
                  {hit.reviewScore != null && (
                    <div className="absolute bottom-2 right-2">
                      <ScoreBadge score={Number(hit.reviewScore)} size="sm" />
                    </div>
                  )}
                </div>
                <div className="p-2.5 flex flex-col gap-1.5">
                  {hit.contentType && (
                    <span className={cn(!staticBadges && 'category-badge-bounce')} style={{ display: 'inline-block', fontSize: '10px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: (hit.contentType === 'GUIDE' && hit.guideType) ? getGuideTypeColor(hit.guideType) : (tc.textColor || tc.bg) }}>
                      {(hit.contentType === 'GUIDE' && hit.guideType) ? hit.guideType : (CONTENT_TYPE_LABELS[hit.contentType] || hit.contentType)}
                    </span>
                  )}
                  <p className="text-sm font-bold text-text-strong line-clamp-2 group-hover:text-accent transition-colors" style={{ fontFamily: '"Gibson", sans-serif' }}>
                    <span className="hover-underline-animation">{hit.title}</span>
                  </p>
                  {hit.publishedAtISO && (
                    <span className="text-xs text-text-muted">{formatDate(hit.publishedAtISO)}</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
