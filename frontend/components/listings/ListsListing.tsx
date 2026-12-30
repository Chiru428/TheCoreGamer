import { ADS_LIVE } from '@/lib/ads';
import { fetchPosts, throwIfBackendFailing } from '@/lib/api';
import Pagination from '@/components/ui/Pagination';
import AdSlot from '@/components/monetization/AdSlot';

const adsEnabled = ADS_LIVE;
import SharedListCard from '@/components/blog/SharedListCard';
import TrendingSidebarBox from '@/components/ui/TrendingSidebarBox';
import TopStoryCards from '@/components/ui/TopStoryCards';
import LatestHeading from '@/components/ui/LatestHeading';

import CategorySearch from '@/components/search/CategorySearch';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';


interface Props { page: number; sort?: string }

export default async function ListsListing({ page, sort }: Props) {

  const [mainRes, popularRes] = await Promise.all([
    fetchPosts({ page, sort, limit: 20, contentType: 'LISTICLE', revalidate: 120 }),
    fetchPosts({ page: 1, limit: 8, sort: 'popular', contentType: 'LISTICLE', revalidate: 120 }),
  ]);

  throwIfBackendFailing(mainRes, 'lists list');

  const articles = mainRes.data || [];
  const popularArticles = popularRes.data || [];
  // The first page leads with the three newest lists; the rows below carry on from the fourth.
  const hasTopCards = page === 1 && !sort && articles.length >= 3;
  const rows = hasTopCards ? articles.slice(3) : articles;

  return (
    <>
      {/* -- TOP AD SLOT -- */}
      {adsEnabled && (
      <div className="hidden sm:flex w-full bg-[#D0D0D0] dark:bg-[#0A0A10] py-5 justify-center border-b border-black/5 dark:border-white/5">
        <div className="w-full max-w-242.5 min-h-62.5 flex items-center justify-center">
          <AdSlot slot="ADS-01" className="w-full" />
        </div>
      </div>
      )}

      <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pt-6 md:pt-10 pb-8">
        <ContentTypeHeading title="CORE PICKS" description="Our hand-picked game lists to help you decide what to play next.">
          <CategorySearch contentType="LISTICLE" placeholder="Search list articles..." compact />
        </ContentTypeHeading>
        {hasTopCards && (
          <div className="mb-8 md:mb-10">
            <TopStoryCards articles={articles} layout="trio" />
          </div>
        )}

        {/* With only the three cards to show, there are no rows or sidebar. */}
        {(!hasTopCards || rows.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-6 md:gap-8 items-start min-h-screen">
            <div className="min-w-0">
              {hasTopCards && <LatestHeading>Latest picks</LatestHeading>}
              {rows.length === 0 ? (
                <div className="text-center py-20 text-text-muted">No lists yet. Check back soon!</div>
              ) : (
                rows.map((a, i) => (
                  <div key={a.id}>
                    <SharedListCard article={a} priority={!hasTopCards && i === 0} bigOnPhone={i % 4 === 3} />
                  </div>
                ))
              )}
              {mainRes.pagination && (
                <Pagination
                  currentPage={page}
                  totalPages={mainRes.pagination.totalPages}
                  basePath="/lists"
                  pathStyle={!sort}
                  className="mt-4"
                />
              )}
            </div>

            <aside className="order-first lg:order-0 flex flex-col gap-4 pb-0 md:pb-8 md:gap-6 md:w-full self-stretch">
              <TrendingSidebarBox title="Popular Lists" articles={popularArticles} />
              {/* Sticky Bottom Ad in Sidebar */}
              {adsEnabled && (
              <div className="hidden md:flex justify-center md:sticky md:top-(--sticky-offset) mt-4">
                <AdSlot slot="ADS-06" />
              </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
