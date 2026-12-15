import { fetchGames, throwIfBackendFailing } from '@/lib/api';
import { buildMeta } from '@/lib/seo';
import PageHeader from '@/components/ui/PageHeader';
import CategorySearch from '@/components/search/CategorySearch';
import { Suspense } from 'react';
import GamesGridFallback from '@/components/games/GamesGridFallback';
import GamesGridClient from '@/components/games/GamesGridClient';

export const revalidate = 120;
export const metadata = buildMeta({ title: 'Games', description: 'Browse all games on TheCoreGamer', url: '/games' });



export default async function GamesPage() {
  // Default view only (newest, page 1). Filters, search, sort and "load more" run in the browser
  // against Algolia, so this page can be cached and shared by every visitor.
  const res = await fetchGames({ fields: 'card', limit: 100, page: 1, sort: 'newest', revalidate: 120 });
  throwIfBackendFailing(res, 'games list');
  const games = res.data || [];

  return (
    <>
      <PageHeader title="Games" description="Browse games for reviews, mod guides, and news" />
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6 xl:px-0 pb-12">
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex justify-end pb-2">
          <CategorySearch indexName="games" placeholder="Search games..." />
        </div>
      </div>

      <Suspense fallback={<GamesGridFallback games={games} />}>
        <GamesGridClient
          initialGames={games}
          totalPages={res.pagination?.totalPages ?? 1}
        />
      </Suspense>
      </div>
    </>
  );
}
