import { ADS_LIVE } from '@/lib/ads';
import { fetchPosts, throwIfBackendFailing } from '@/lib/api';
import Pagination from '@/components/ui/Pagination';
import AdSlot from '@/components/monetization/AdSlot';

const adsEnabled = ADS_LIVE;
import StoryRow from '@/components/ui/StoryRow';
import TopStoryCards from '@/components/ui/TopStoryCards';
import LatestHeading from '@/components/ui/LatestHeading';
import TrendingSidebarBox from '@/components/ui/TrendingSidebarBox';
import GamingComingSoon from '@/components/ui/GamingComingSoon';

import CategorySearch from '@/components/search/CategorySearch';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';


interface Props { page: number; sort?: string }

export default async function OpinionsListing({ page, sort }: Props) {

  const [mainRes, popularRes] = await Promise.all([
    fetchPosts({ page, sort, limit: 20, contentType: 'OPINION', revalidate: 120 }),
    fetchPosts({ page: 1, limit: 8, sort: 'popular', contentType: 'OPINION', revalidate: 120 }),
  ]);

  throwIfBackendFailing(mainRes, 'opinions list');

  const articles = mainRes.data || [];
  const popularArticles = popularRes.data || [];
  const hasContent = articles.length > 0 || popularArticles.length > 0;
  // Same layout as News: the first page leads with the two newest pieces; the list carries on from the third.
  const hasTopCards = page === 1 && !sort && articles.length >= 3;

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
        <ContentTypeHeading title="OPINIONS" description="Takes and arguments on games and the industry from our writers.">
          {hasContent && <CategorySearch contentType="OPINION" placeholder="Search opinion articles..." compact />}
        </ContentTypeHeading>

      {!hasContent ? (
        <GamingComingSoon section="opinions" />
      ) : (
      <>
      {hasTopCards && (
        <div className="mb-8 md:mb-10">
          <TopStoryCards articles={articles} />
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-6 md:gap-8 items-start min-h-screen">
          <div className={'min-w-0'}>
            {hasTopCards && <LatestHeading>Latest</LatestHeading>}
            {articles.length === 0 ? (
              <div className="text-center py-20 text-text-muted">No opinion pieces yet. Check back soon!</div>
            ) : (
              articles.map((a, i) => {
                if (hasTopCards && i < 2) return null; // shown as cards above
                // On phones every fourth story in the list gets a full-width image.
                const bigOnPhone = (i - (hasTopCards ? 2 : 0)) % 4 === 3;
                return (
                  <div key={a.id}>
                    <StoryRow article={a} priority={!hasTopCards && i === 0} headingAs="h2" bigOnPhone={bigOnPhone} />
                    {/* TODO: In-feed ad every 5 posts — add <AdSlot slot="ADS-01"> here once monetized */}
                  </div>
                );
              })
            )}
            {mainRes.pagination && (
              <Pagination
                currentPage={page}
                totalPages={mainRes.pagination.totalPages}
                basePath="/opinions"
                pathStyle={!sort}
                className="mt-4"
              />
            )}
          </div>

          <aside className="order-first lg:order-0 flex flex-col gap-4 pb-0 md:pb-8 md:gap-6 md:w-full self-stretch">
            <TrendingSidebarBox title="Popular Opinions" articles={popularArticles} />
            {/* Sticky Bottom Ad in Sidebar */}
            {adsEnabled && (
            <div className="hidden md:flex justify-center md:sticky md:top-(--sticky-offset) mt-4">
              <AdSlot slot="ADS-06" />
            </div>
            )}
          </aside>
        </div>
      </>
      )}
      </div>
    </>
  );
}
