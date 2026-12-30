import { Fragment } from 'react';
import type { Article } from '@/types';
import SharedListCard from '@/components/blog/SharedListCard';
import TopStoryCards from '@/components/ui/TopStoryCards';
import LatestHeading from '@/components/ui/LatestHeading';

/**
 * Server-rendered version of a default article list (reviews, guides) (page 1, no filters).
 *
 * the list client component reads the query string (useSearchParams), so on a statically cached page it can only
 * render in the browser. This is used as the <Suspense> fallback so the cached HTML still contains the
 * review cards (for search engines and first paint) until the client component takes over.
 */
export default function ArticleListFallback({
  articles,
  sidebarChildren,
  emptyText = 'Nothing here yet. Check back soon!',
  leadTitle,
  leadLayout = 'pair',
}: {
  articles: Article[];
  sidebarChildren?: React.ReactNode;
  emptyText?: string;
  /** Leads with the newest articles as cards, and heads the rest of the list with this title. */
  leadTitle?: string;
  leadLayout?: 'pair' | 'trio';
}) {
  const hasTopCards = !!leadTitle && articles.length >= 3;
  const leadCount = hasTopCards ? (leadLayout === 'trio' ? 3 : 2) : 0;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {hasTopCards && (
        <div className="mb-2 md:mb-4">
          <TopStoryCards articles={articles} layout={leadLayout} />
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-4 lg:gap-8 items-start content-start min-h-screen">
        <div className="min-w-0">
          {hasTopCards && articles.length > leadCount && <LatestHeading>{leadTitle}</LatestHeading>}
          {articles.length === 0 ? (
            <div className="py-20 text-center text-text-muted">{emptyText}</div>
          ) : (
            <div className="flex flex-col">
              {articles.map((a, i) => (
                i < leadCount ? null : (
                  <Fragment key={a.id}>
                    <SharedListCard
                      article={a}
                      priority={!hasTopCards && i === 0}
                      bigOnPhone={!!leadTitle && (i - leadCount) % 4 === 3}
                    />
                  </Fragment>
                )
              ))}
            </div>
          )}
        </div>
        <aside className="order-first lg:order-0 flex flex-col gap-4 pb-0 md:pb-8 md:gap-6 md:w-full self-stretch">
          {sidebarChildren}
        </aside>
      </div>
    </div>
  );
}
