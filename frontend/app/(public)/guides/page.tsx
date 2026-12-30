import { Suspense } from 'react';
import { ADS_LIVE } from '@/lib/ads';
import { fetchPosts, fetchGuideFacets, throwIfBackendFailing } from '@/lib/api';
import AdSlot from '@/components/monetization/AdSlot';
import { buildMeta } from '@/lib/seo';
import TrendingSidebarBox from '@/components/ui/TrendingSidebarBox';
import CategorySearch from '@/components/search/CategorySearch';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';
import GuidesListClient from '@/components/guides/GuidesListClient';
import GuidesHeading from '@/components/guides/GuidesHeading';
import ArticleListFallback from '@/components/ui/ArticleListFallback';

const adsEnabled = ADS_LIVE;

// ISR: cached, regenerated at most every 2 min. Must NOT read searchParams (that makes the page dynamic again).
// Renders the default view (page 1, no filters); GuidesListClient applies filters/pagination in the browser via Algolia.
export const revalidate = 120;
export const metadata = buildMeta({
  title: 'Guides',
  description: 'In-depth gaming guides, walkthroughs, and mod guides from theCoreGamer',
  url: '/guides',
});

export default async function GuidesPage() {
  const [mainRes, popularRes, facetsRes] = await Promise.all([
    fetchPosts({ page: 1, limit: 20, contentType: 'GUIDE', revalidate: 120 }),
    fetchPosts({ page: 1, limit: 8, sort: 'popular', contentType: 'GUIDE', revalidate: 120 }),
    fetchGuideFacets(300),
  ]);

  throwIfBackendFailing(mainRes, 'guides list');

  const articles        = mainRes.data        || [];
  const popularArticles = popularRes.data     || [];

  const sidebar = (
    <>
      {/* Popular guides */}
      <TrendingSidebarBox title="Popular Guides" articles={popularArticles} showBadge={true} />

      {/* Sticky bottom ad */}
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
        <Suspense fallback={<ContentTypeHeading title="GUIDES" description="Walkthroughs, mod guides, tips and how-tos to help you get more out of the games you play." />}>
          <GuidesHeading>
            <CategorySearch contentType="GUIDE" placeholder="Search guides..." compact />
          </GuidesHeading>
        </Suspense>

        <Suspense fallback={<ArticleListFallback articles={articles} sidebarChildren={sidebar} emptyText="No guides yet. Check back soon!" leadTitle="Latest guides" leadLayout="trio" />}>
          <GuidesListClient
            initialGuides={articles}
            totalPages={mainRes.pagination?.totalPages || 1}
            initialFacets={facetsRes?.data || null}
            sidebarChildren={sidebar}
          />
        </Suspense>
      </div>
    </>
  );
}
