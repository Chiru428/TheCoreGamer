import { fetchGames, throwIfBackendFailing } from '@/lib/api';
import { releasedUpTo } from '@/lib/games-order';
import { buildMeta } from '@/lib/seo';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';
import CategorySearch from '@/components/search/CategorySearch';
import { Suspense } from 'react';
import GamesGridFallback from '@/components/games/GamesGridFallback';
import GamesGridClient from '@/components/games/GamesGridClient';

export const revalidate = 120;
export const metadata = buildMeta({ title: 'Games', description: 'Browse all games on TheCoreGamer', url: '/games' });



export default async function GamesPage() {
  // Default view only (latest releases, page 1). Filters, search, sort and "load more" run in the browser
  // against Algolia, so this page can be cached and shared by every visitor.
  const res = await fetchGames({ fields: 'card', limit: 100, page: 1, sort: 'newest', maxReleaseDate: releasedUpTo(), revalidate: 120 });
  throwIfBackendFailing(res, 'games list');
  const games = res.data || [];

  return (
    <>
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 xl:px-0 pt-6 md:pt-10 pb-12">
        <ContentTypeHeading title="GAMES" description="Browse our game database for release dates, ratings, reviews, guides and news.">
          <CategorySearch indexName="games" placeholder="Search games..." compact />
        </ContentTypeHeading>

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
