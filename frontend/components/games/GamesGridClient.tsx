'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Loader2, X } from 'lucide-react';
import { useMemo, Fragment } from 'react';
import type { Game } from '@/types';
import { useAlgoliaGames } from '@/hooks/useAlgoliaGames';
import GamesFilterSidebar from './GamesFilterSidebar';
import { GAME_FILTER_KEYS } from '@/lib/games-order';
import Skeleton, { FilterBoxSkeleton } from '@/components/ui/Skeleton';
import SortDropdown from '@/components/ui/SortDropdown';
import EmptyState from '@/components/ui/empty/EmptyState';

const GAME_SORT_OPTIONS = [
  { value: 'latest', label: 'Latest Releases' },
  { value: 'newest', label: 'Release Date' },
  { value: 'alphabetical', label: 'Title' },
  { value: 'top-rated', label: 'Rating' },
  { value: 'popular', label: 'Popularity' },
];

interface Props {
  initialGames: Game[];
  totalPages: number;
}

export default function GamesGridClient({ initialGames, totalPages: initialTotalPages }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { hits, facets, isLoading, isLoadingMore, hasMore, loadMore, totalHits, page } = useAlgoliaGames({ searchParams });

  const filterKeys = GAME_FILTER_KEYS;
  
  const hasFilters = Array.from(searchParams.keys()).some(k => 
    [...filterKeys, 'search'].includes(k)
  );
  // The cached server list is the default order (latest releases); any other sort comes from Algolia.
  const customSort = (searchParams.get('sort') || 'latest') !== 'latest';

  const activeFilters = useMemo(() => {
    const filters: { key: string, value: string }[] = [];
    filterKeys.forEach(key => {
      const val = searchParams.get(key);
      if (val) {
        val.split(/,\s*(?![^()]*\))/).filter(Boolean).forEach(v => filters.push({ key, value: v.trim() }));
      }
    });
    return filters;
  }, [searchParams]);

  const removeFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const currentValues = (params.get(key) || '').split(/,\s*(?![^()]*\))/).filter(Boolean).map(v => v.trim());
    const newValues = currentValues.filter(v => v !== value);
    if (newValues.length > 0) {
      params.set(key, newValues.join(','));
    } else {
      params.delete(key);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    filterKeys.forEach(key => {
      params.delete(key);
    });
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Only use Algolia hits when we are actively filtering or have paginated beyond the first page.
  // Otherwise, use the server-rendered initialGames directly from the PostgreSQL database.
  // This prevents UI flicker and ensures newly created/deleted games reflect immediately
  // even before the Algolia sync worker has processed them.
  const displayGames = (hasFilters || customSort || page > 0) ? hits : initialGames;

  // Show Load More when Algolia has more pages to fetch.
  const showLoadMore = hasMore;

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      {/* Top Header Row with Sort and Filter Pills */}
      <div className="flex flex-col md:flex-row gap-4 md:gap-8 md:items-center">
        <div className="w-full md:w-62.5 xl:w-auto xl:flex-1 shrink-0 flex items-center justify-between gap-4">
          <SortDropdown options={GAME_SORT_OPTIONS} defaultValue="latest" />
        </div>
        
        {hasFilters && (
          <div className="w-full flex-1 xl:flex-none xl:w-237.5 flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="text-text-muted text-sm font-medium whitespace-nowrap">
              Showing <span className="text-text font-bold">{totalHits || displayGames.length}</span> results
            </p>
          
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeFilters.map((f, i) => (
                <button
                  key={`${f.key}-${f.value}-${i}`}
                  onClick={() => removeFilter(f.key, f.value)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] font-semibold text-text-primary bg-bg-elevated border border-border hover:border-(--brand-green) hover:text-(--brand-green) transition-colors group"
                >
                  {f.value}
                  <X className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
                </button>
              ))}
              {activeFilters.length > 1 && (
                <button 
                  onClick={clearAllFilters}
                  className="text-[13px] font-bold text-red-500 hover:underline ml-1"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>
        )}
      </div>


      <div className="flex flex-col md:flex-row gap-4 md:gap-8">
        {/* Sidebar - Shows on top on mobile, on the left on desktop */}
        <aside className="block order-first md:order-0 w-full md:w-62.5 xl:w-auto xl:flex-1 shrink-0 relative md:sticky md:top-32 md:max-h-[calc(100vh-8rem)] md:overflow-y-auto no-scrollbar md:pb-6 md:pr-2">
          {isLoading && hits.length === 0 ? (
            <FilterBoxSkeleton />
          ) : (
            <GamesFilterSidebar facets={facets} />
          )}
        </aside>

        {/* Main Grid */}
        <div className="flex-1 xl:flex-none xl:w-237.5 min-w-0">
          {isLoading && hits.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  {/* The wrapper holds the poster shape: .shimmer uses size containment, so as a flex
                      item with only an aspect ratio it collapses to nothing */}
                  <div className="aspect-2/3 w-full">
                    <Skeleton className="h-full w-full rounded-xl" />
                  </div>
                  <Skeleton className="w-3/4 h-4" />
                  <Skeleton className="w-1/2 h-3" />
                </div>
              ))}
            </div>
          ) : displayGames.length === 0 ? (
            <EmptyState
              scene="search"
              title="No games found"
              description="Try adjusting your filters to find what you're looking for."
              action={
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-2 bg-filter-accent text-black font-bold rounded hover:bg-filter-accent/90 transition-colors"
                >
                  Clear all filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
                {displayGames.map((g, index) => {
                  const id = 'id' in g ? g.id : g.objectID;
                  const title = g.title;
                  const slug = g.slug;
                  const coverImageUrl = g.coverImageUrl;
                  const publisher = g.publisher;
                  
                  let formattedDate = '';
                  const rawDate = 'releaseDate' in g ? g.releaseDate : undefined;
                  if (rawDate) {
                    const dateObj = typeof rawDate === 'number' ? new Date(rawDate * 1000) : new Date(rawDate);
                    formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase();
                  } else {
                    formattedDate = 'TBA';
                  }

                  return (
                    <Fragment key={id}>
                      <Link href={`/games/${slug}`} className="group block">
                        <div className="relative overflow-hidden aspect-2/3 w-full rounded-xl border border-border">
                          {coverImageUrl ? (
                            <img
                              src={coverImageUrl}
                              alt={title}
                              className="w-full h-full object-cover"
                              loading={index < 10 ? 'eager' : 'lazy'}
                              decoding="async"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-surface">
                              <span className="text-3xl opacity-20">🎮</span>
                            </div>
                          )}
                          {formattedDate && (
                            <div 
                              className="absolute bottom-0 left-0 right-0 text-center bg-[rgba(0,0,0,0.72)] backdrop-blur-xs text-[10px] font-bold tracking-[0.08em] py-1.25 px-1.5"
                              style={{ fontFamily: "'Gibson', sans-serif", color: "#00e5a0" }}
                            >
                              {formattedDate}
                            </div>
                          )}
                        </div>
                        <div className="pt-3">
                          <p className="text-[16px] md:text-[18px] font-bold text-text leading-tight">
                            <span className="hover-underline-animation">{title}</span>
                          </p>
                          {publisher && (
                            <p className="text-[14px] font-medium text-text-muted mt-1">
                              {publisher}
                            </p>
                          )}
                        </div>
                      </Link>
                      {/* TODO: Add <AdSlot slot="ADS-01" className="w-full" /> here (every 20 games) once monetized */}
                    </Fragment>
                  );
                })}
              </div>

              {showLoadMore && (
                <div className="mt-12 flex justify-center">
                  <button
                    onClick={loadMore}
                    disabled={isLoadingMore}
                    className="inline-flex items-center gap-2 px-8 py-3 rounded-full border-2 border-filter-accent text-filter-accent font-bold text-sm hover:bg-filter-accent hover:text-black transition-colors disabled:opacity-50"
                  >
                    {isLoadingMore ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Loading…</>
                    ) : (
                      'Load More'
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
