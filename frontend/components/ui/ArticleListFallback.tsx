import { Fragment } from 'react';
import type { Article } from '@/types';
import SharedListCard from '@/components/blog/SharedListCard';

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
}: {
  articles: Article[];
  sidebarChildren?: React.ReactNode;
  emptyText?: string;
}) {
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] xl:grid-cols-[900px_1fr] gap-4 lg:gap-8 items-start content-start min-h-screen">
        <div className="lg:border-r-2 lg:border-border lg:pr-8">
          {articles.length === 0 ? (
            <div className="py-20 text-center text-text-muted">{emptyText}</div>
          ) : (
            <div className="flex flex-col">
              {articles.map((a, i) => (
                <Fragment key={a.id}>
                  <SharedListCard article={a} priority={i === 0} isLast={i === articles.length - 1} />
                </Fragment>
              ))}
            </div>
          )}
        </div>
        <aside className="order-first lg:order-none flex flex-col gap-4 pb-0 md:pb-8 md:gap-6 md:w-full self-stretch">
          {sidebarChildren}
        </aside>
      </div>
    </div>
  );
}
