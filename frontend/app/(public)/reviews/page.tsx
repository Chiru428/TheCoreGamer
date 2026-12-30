import { Suspense } from 'react';
import { ADS_LIVE } from '@/lib/ads';
import { fetchReviews, fetchReviewFacets, throwIfBackendFailing } from '@/lib/api';
import AdSlot from '@/components/monetization/AdSlot';
import TrendingSidebarBox from '@/components/ui/TrendingSidebarBox';

const adsEnabled = ADS_LIVE;
import { buildMeta } from '@/lib/seo';
import CategorySearch from '@/components/search/CategorySearch';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';
import ReviewsListClient from '@/components/reviews/ReviewsListClient';
import ArticleListFallback from '@/components/ui/ArticleListFallback';

// ISR: this page is cached and regenerated at most every 2 min. It must NOT read searchParams (that makes it
// dynamic again). It renders the default view (page 1, no filters); ReviewsListClient applies filters and
// pagination in the browser via Algolia, driven by the URL query string.
export const revalidate = 120;
export const metadata = buildMeta({ title: 'Reviews', description: 'In-depth gaming reviews with scores and verdicts', url: '/reviews' });

export default async function ReviewsListingPage() {
  const [mainRes, popularRes, facetsRes] = await Promise.all([
    fetchReviews({ page: 1, limit: 20, revalidate: 120 }),
    fetchReviews({ page: 1, limit: 8, sort: 'popular', revalidate: 120 }),
    fetchReviewFacets(300),
  ]);

  throwIfBackendFailing(mainRes, 'reviews list');

  const articles = mainRes.data || [];
  const popularArticles = popularRes.data || [];

  const sidebar = (
    <>
      {/* Popular Reviews panel */}
      <TrendingSidebarBox title="Popular Reviews" articles={popularArticles} />

      {/* Sticky Bottom Ad in Sidebar */}
      {adsEnabled && (
      <div className="hidden md:flex justify-center md:sticky md:top-(--sticky-offset) mt-4">
        <AdSlot slot="ADS-06" />
      </div>
      )}
    </>
  );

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
        <ContentTypeHeading title="REVIEWS" description="Scored reviews of new and popular games: what works, what doesn't and whether they're worth your time.">
          <CategorySearch contentType="REVIEW" placeholder="Search game reviews..." compact />
        </ContentTypeHeading>

      <Suspense fallback={<ArticleListFallback articles={articles} sidebarChildren={sidebar} emptyText="No reviews yet. Check back soon!" leadTitle="Latest reviews" />}>
        <ReviewsListClient
          initialReviews={articles}
          totalPages={mainRes.pagination?.totalPages || 1}
          initialFacets={facetsRes?.data || null}
          sidebarChildren={sidebar}
        />
      </Suspense>
    </div>
    </>
  );
}
