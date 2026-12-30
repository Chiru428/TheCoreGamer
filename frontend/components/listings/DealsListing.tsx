import { ADS_LIVE } from '@/lib/ads';
import { fetchPosts, throwIfBackendFailing } from '@/lib/api';
import Pagination from '@/components/ui/Pagination';
import AdSlot from '@/components/monetization/AdSlot';

const adsEnabled = ADS_LIVE;
import SharedListCard from '@/components/blog/SharedListCard';
import GamingComingSoon from '@/components/ui/GamingComingSoon';
import TrendingSidebarBox from '@/components/ui/TrendingSidebarBox';

import CategorySearch from '@/components/search/CategorySearch';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';


interface Props { page: number; sort?: string }

export default async function DealsListing({ page, sort }: Props) {

  const [mainRes, popularRes] = await Promise.all([
    fetchPosts({ page, sort, limit: 20, contentType: 'DEAL', revalidate: 120 }),
    fetchPosts({ page: 1, limit: 8, sort: 'popular', contentType: 'DEAL', revalidate: 120 }),
  ]);

  throwIfBackendFailing(mainRes, 'deals list');

  const articles = mainRes.data || [];
  const popularArticles = popularRes.data || [];
  const hasContent = articles.length > 0 || popularArticles.length > 0;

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
        <ContentTypeHeading title="DEALS" description="Game discounts, free titles and offers worth grabbing on PC and consoles.">
          {hasContent && <CategorySearch contentType="DEAL" placeholder="Search deals..." compact />}
        </ContentTypeHeading>

      {/* Two-column layout */}
      {!hasContent ? (
        <GamingComingSoon section="deals" />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-6 md:gap-8 items-start min-h-screen">

        {/* -- Main list ----------------------------------- */}
        <div className={'min-w-0'}>
          {articles.length === 0 ? (
            <div className="text-center py-20 text-text-muted">No deals yet. Check back soon!</div>
          ) : (
            articles.map((a, i) => (
              <div key={a.id}>
                {/* On phones every fourth deal gets a full-width image. */}
                <SharedListCard article={a} priority={i === 0} bigOnPhone={i % 4 === 3} />
                {/* TODO: In-feed ad every 5 posts — add <AdSlot slot="ADS-01"> here once monetized */}
              </div>
            ))
          )}
          {mainRes.pagination && (
            <Pagination
              currentPage={page}
              totalPages={mainRes.pagination.totalPages}
              basePath="/deals"
              pathStyle={!sort}
              className="mt-4"
            />
          )}


        </div>

        {/* -- Sidebar — reordered to the top on mobile (below the search bar), back to the right column at lg+ -- */}
        <aside className="order-first lg:order-0 flex flex-col gap-4 pb-0 md:pb-8 md:gap-6 md:w-full self-stretch">
          {/* Popular panel */}
          <TrendingSidebarBox title="Popular Deals" articles={popularArticles} />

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
