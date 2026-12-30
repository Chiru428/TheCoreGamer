'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, ChevronDown, Filter } from 'lucide-react';
import type { SearchMethodParams } from 'algoliasearch/lite';
import {
 algoliaSearchClient,
 getAlgoliaUserToken,
 sendAlgoliaEvent,
 ARTICLES_INDEX,
 ARTICLES_NEWEST,
 ARTICLES_POPULAR,
 ARTICLES_TOP_RATED,
 GAMES_INDEX,
 TAGS_INDEX,
} from '@/lib/algolia';
import { CONTENT_TYPE_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import StoryRow from '@/components/ui/StoryRow';
import Pagination from '@/components/ui/Pagination';
import type {
 AlgoliaArticleHit,
 AlgoliaGameHit,
 AlgoliaTagHit,
} from '@/types';

// -- Constants -----------------------------------------------------------------

type TabKey = 'articles' | 'games' | 'tags';

const TABS: { key: TabKey; label: string }[] = [
 { key: 'articles', label: 'Articles' },
 { key: 'games', label: 'Games' },
 { key: 'tags', label: 'Topics' },
];

const TAB_INDEX: Record<TabKey, string> = {
 articles: ARTICLES_INDEX,
 games: GAMES_INDEX,
 tags: TAGS_INDEX,
};

const TAB_FACETS: Record<TabKey, string[]> = {
 articles: ['contentType', 'platforms', 'genres'],
 games: ['platforms', 'genres'],
 tags: [],
};

const SORT_OPTIONS: { key: string; label: string; index: string }[] = [
 { key: 'relevant', label: 'Most Relevant', index: ARTICLES_INDEX },
 { key: 'newest', label: 'Newest First', index: ARTICLES_NEWEST },
 { key: 'popular', label: 'Most Viewed', index: ARTICLES_POPULAR },
 { key: 'rated', label: 'Highest Rated', index: ARTICLES_TOP_RATED },
];

const SORT_INDEX: Record<string, string> = Object.fromEntries(SORT_OPTIONS.map(o => [o.key, o.index]));

const PLATFORM_FALLBACK = ['PC', 'PlayStation 5', 'PlayStation 4', 'Xbox Series X|S', 'Xbox One', 'Nintendo Switch'];
const GENRE_FALLBACK = ['Action', 'Adventure', 'RPG', 'Shooter', 'Strategy', 'Simulation', 'Sports', 'Racing', 'Puzzle', 'Horror'];

const HITS_PER_PAGE = 30;
const HIGHLIGHT_PRE_TAG = '<mark class="search-highlight">';
const HIGHLIGHT_POST_TAG = '</mark>';

// -- Types ---------------------------------------------------------------------

interface ResultsState {
 hits: unknown[];
 nbHits: number;
 nbPages: number;
 facets?: Record<string, Record<string, number>>;
 queryID?: string;
}

interface Props {
 initialParams: Record<string, string | undefined>;
}

// -- Helpers -------------------------------------------------------------------

function activeIndexFor(tab: TabKey, sort: string): string {
 return tab === 'articles' ? (SORT_INDEX[sort] ?? ARTICLES_INDEX) : TAB_INDEX[tab];
}

// -- FilterDropdown ------------------------------------------------------------

interface DropdownOption {
 key: string;
 label: string;
 count?: number;
 active: boolean;
}

function FilterDropdown({
 label,
 selectedLabel,
 options,
 onSelect,
}: {
 label: string;
 selectedLabel: string;
 options: DropdownOption[];
 onSelect: (key: string) => void;
}) {
 const [open, setOpen] = useState(false);
 const ref = useRef<HTMLDivElement>(null);

 useEffect(() => {
  if (!open) return;
  const handle = (e: MouseEvent) => {
   if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
  };
  document.addEventListener('mousedown', handle);
  return () => document.removeEventListener('mousedown', handle);
 }, [open]);

 return (
  <div ref={ref} className="flex items-center gap-3">
   <h3 className="text-sm font-semibold text-text-primary shrink-0">{label}</h3>
   <div className="relative flex-1">
    <button
     type="button"
     onClick={() => setOpen(v => !v)}
     className="w-full flex items-center gap-2 px-3 py-2 bg-bg-elevated border border-border rounded-lg text-sm hover:border-(--brand-green) transition-colors"
    >
     <span className="flex-1 text-left text-text-primary truncate">{selectedLabel}</span>
     <ChevronDown className={cn('w-4 h-4 text-text-muted shrink-0 transition-transform duration-200', open && 'rotate-180')} />
    </button>

    {open && (
     <div className="dropdown-panel absolute top-full left-0 right-0 mt-1 z-50 bg-bg-surface border border-border rounded-xl shadow-2xl overflow-hidden py-1">
      {options.map(opt => (
       <button
        key={opt.key}
        type="button"
        onClick={() => { onSelect(opt.key); setOpen(false); }}
        className={cn(
         'w-full flex items-center justify-between px-3 py-2 text-sm transition-colors',
         opt.active
          ? 'bg-(--brand-green)/10 text-(--brand-green) font-medium'
          : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'
        )}
       >
        <span>{opt.label}</span>
        {opt.count !== undefined && (
         <span className={cn('text-xs ml-2', opt.active ? 'text-(--brand-green)' : 'text-text-dim')}>{opt.count}</span>
        )}
       </button>
      ))}
     </div>
    )}
   </div>
  </div>
 );
}

// -- FacetSection --------------------------------------------------------------

/** One collapsible group of single-choice filter options. */
function FacetSection({
 title,
 counts,
 fallback,
 selected,
 onSelect,
}: {
 title: string;
 counts?: Record<string, number>;
 fallback: readonly string[];
 selected: string;
 onSelect: (value: string | null) => void;
}) {
 const [open, setOpen] = useState(Boolean(selected));
 const options: [string, number | undefined][] = counts
  ? Object.entries(counts).sort((a, b) => b[1] - a[1])
  : fallback.map(value => [value, undefined]);
 // Keep the chosen option listed even when nothing matches it, so it can be unticked.
 if (selected && !options.some(([value]) => value === selected)) options.unshift([selected, undefined]);
 if (options.length === 0) return null;

 return (
  <div className="border-b border-border py-3 last:border-b-0">
   <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} className="group w-full flex items-center justify-between py-1">
    <h3 className="text-[14px] font-bold tracking-wide text-text-primary group-hover:text-(--brand-green) transition-colors">{title}</h3>
    <ChevronDown className={cn('w-5 h-5 text-text-muted transition-transform', open && 'rotate-180')} />
   </button>
   {open && (
    <div className="mt-2 flex max-h-80 flex-col gap-2 overflow-y-auto no-scrollbar py-1">
     {options.map(([value, count]) => (
      <label key={value} className="group flex cursor-pointer items-center justify-between gap-3 px-1">
       <span className="flex items-center gap-3">
        <input type="checkbox" className="w-4 h-4 shrink-0 accent-(--brand-green)" checked={selected === value} onChange={() => onSelect(selected === value ? null : value)} />
        <span className="text-[13px] font-medium text-text-primary group-hover:text-(--brand-green) transition-colors">{value}</span>
       </span>
       {count !== undefined && <span className="rounded-md bg-border px-1.5 py-0.5 font-mono text-[12px] text-text-muted">{count}</span>}
      </label>
     ))}
    </div>
   )}
  </div>
 );
}

// -- Page ----------------------------------------------------------------------

export default function SearchPageClient({ initialParams }: Props) {
 const router = useRouter();
 const pathname = usePathname();
 const searchParams = useSearchParams();
 const { data: session } = useSession();

 const tabParam = searchParams.get('tab');
 const tab: TabKey = TABS.some(t => t.key === tabParam) ? (tabParam as TabKey) : 'articles';
 const contentType = searchParams.get('contentType') || '';
 const platform = searchParams.get('platform') || '';
 const genre = searchParams.get('genre') || '';
 const sort = searchParams.get('sort') || 'relevant';
 const urlPage = Math.max(1, Number(searchParams.get('page')) || 1);
 const algoliaPage = urlPage - 1;

 const [query, setQuery] = useState(searchParams.get('q') || initialParams.q || '');
 const [debouncedQuery, setDebouncedQuery] = useState(query);
 const [results, setResults] = useState<ResultsState | null>(null);
 const [isLoading, setIsLoading] = useState(false);
 const [filtersOpen, setFiltersOpen] = useState(false);
 const [tabCounts, setTabCounts] = useState<Record<TabKey, number>>({
  articles: 0, games: 0, tags: 0,
 });

 const userToken = getAlgoliaUserToken(session?.user?.id);

 // -- Debounce query → debouncedQuery, sync to URL -------------------------

 useEffect(() => {
  const t = setTimeout(() => setDebouncedQuery(query), 300);
  return () => clearTimeout(t);
 }, [query]);

 useEffect(() => {
  const sp = new URLSearchParams(searchParams.toString());
  if (debouncedQuery) sp.set('q', debouncedQuery); else sp.delete('q');
  sp.delete('page');
  const next = sp.toString();
  const current = searchParams.toString();
  if (next !== current) {
   router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [debouncedQuery]);

 // -- Update URL params (tab/filters/sort) — resets pagination ------------

 function updateParams(updates: Record<string, string | null>) {
  const sp = new URLSearchParams(searchParams.toString());
  for (const [key, value] of Object.entries(updates)) {
   if (value === null || value === '') sp.delete(key);
   else sp.set(key, value);
  }
  sp.delete('page');
  router.push(sp.toString() ? `${pathname}?${sp.toString()}` : pathname, { scroll: false });
 }

 // -- Algolia query ---------------------------------------------------------

 useEffect(() => {
  if (!algoliaSearchClient) {
   setResults(null);
   return;
  }
  if (!debouncedQuery.trim()) {
   setResults(null);
   setTabCounts({ articles: 0, games: 0, tags: 0 });
   return;
  }

  let cancelled = false;
  setIsLoading(true);

  const activeIndex = activeIndexFor(tab, sort);
  const facetFilters: string[] = [];
  if (tab === 'articles' && contentType) facetFilters.push(`contentType:${contentType}`);
  if ((tab === 'articles' || tab === 'games') && platform) facetFilters.push(`platforms:${platform}`);
  if ((tab === 'articles' || tab === 'games') && genre) facetFilters.push(`genres:${genre}`);

  // Replica sort indices may not have attributesForFaceting configured, so:
  // 1. Always send a sidecar to the primary index for accurate facet counts.
  // 2. When filters are active on a replica, also use the sidecar for hits
  //  (replica can't filter by contentType/platform/genre without faceting config).
  const needsFacetSidecar = tab === 'articles' && sort !== 'relevant';
  const needsSidecarHits = needsFacetSidecar && facetFilters.length > 0;

  const requests = TABS.map(t => {
   const isActive = t.key === tab;
   const req: Record<string, unknown> = {
    indexName: isActive ? activeIndex : TAB_INDEX[t.key],
    query: debouncedQuery,
    hitsPerPage: isActive && !needsSidecarHits ? HITS_PER_PAGE : 0,
    page: isActive && !needsSidecarHits ? algoliaPage : 0,
    enablePersonalization: true,
    userToken,
    enableReRanking: true,
   };
   if (isActive) {
    if (!needsFacetSidecar && TAB_FACETS[t.key].length) req.facets = TAB_FACETS[t.key];
    if (facetFilters.length) req.facetFilters = facetFilters;
    if (!needsSidecarHits) {
     req.attributesToHighlight = t.key === 'articles' ? ['title', 'excerpt'] : ['title'];
     req.highlightPreTag = HIGHLIGHT_PRE_TAG;
     req.highlightPostTag = HIGHLIGHT_POST_TAG;
    }
   }
   return req;
  });

  if (needsFacetSidecar) {
   requests.push({
    indexName: ARTICLES_INDEX,
    query: debouncedQuery,
    hitsPerPage: needsSidecarHits ? HITS_PER_PAGE : 0,
    page: needsSidecarHits ? algoliaPage : 0,
    facets: TAB_FACETS.articles,
    ...(facetFilters.length ? { facetFilters } : {}),
    ...(needsSidecarHits ? {
     attributesToHighlight: ['title', 'excerpt'],
     highlightPreTag: HIGHLIGHT_PRE_TAG,
     highlightPostTag: HIGHLIGHT_POST_TAG,
    } : {}),
    enablePersonalization: true,
    userToken,
   });
  }

  algoliaSearchClient
   .search({ requests } as SearchMethodParams)
   .then(res => {
    if (cancelled) return;

    const counts = {} as Record<TabKey, number>;
    TABS.forEach((t, i) => {
     const r = res.results[i] as { nbHits?: number };
     counts[t.key] = r?.nbHits ?? 0;
    });

    const sidecarResult = needsFacetSidecar
     ? res.results[TABS.length] as { facets?: Record<string, Record<string, number>>; hits?: unknown[]; nbHits?: number; nbPages?: number; queryID?: string }
     : null;

    // When sidecar provides the hits, use its nbHits for the articles tab count too
    if (needsSidecarHits) counts.articles = sidecarResult?.nbHits ?? 0;
    setTabCounts(counts);

    const activeIdx = TABS.findIndex(t => t.key === tab);
    const activeResult = res.results[activeIdx] as {
     hits?: unknown[];
     nbHits?: number;
     nbPages?: number;
     facets?: Record<string, Record<string, number>>;
     queryID?: string;
    };

    setResults({
     hits:  needsSidecarHits ? (sidecarResult?.hits  ?? []) : (activeResult?.hits  ?? []),
     nbHits: needsSidecarHits ? (sidecarResult?.nbHits ?? 0) : (activeResult?.nbHits ?? 0),
     nbPages: needsSidecarHits ? (sidecarResult?.nbPages ?? 0) : (activeResult?.nbPages ?? 0),
     facets: sidecarResult?.facets ?? activeResult?.facets,
     queryID: needsSidecarHits ? sidecarResult?.queryID : activeResult?.queryID,
    });
   })
   .catch(() => {
    if (cancelled) return;
    setResults({ hits: [], nbHits: 0, nbPages: 0 });
    setTabCounts({ articles: 0, games: 0, tags: 0 });
   })
   .finally(() => {
    if (!cancelled) setIsLoading(false);
   });

  return () => { cancelled = true; };
 }, [debouncedQuery, tab, contentType, platform, genre, sort, algoliaPage, userToken]);

 // -- Click tracking --------------------------------------------------------

 function handleHitClick(objectID: string, position: number) {
  sendAlgoliaEvent({
   eventType: 'click',
   eventName: `${TABS.find(t => t.key === tab)?.label} Result Clicked`,
   index: activeIndexFor(tab, sort),
   objectIDs: [objectID],
   queryID: results?.queryID,
   positions: [position + 1],
   userToken,
  });
 }

 // -- Derived state ---------------------------------------------------------

 const hasQuery = Boolean(debouncedQuery.trim());
 const hasActiveFilters = Boolean(contentType || platform || genre || sort !== 'relevant');
 const showPlatformGenre = tab === 'articles' || tab === 'games';

 function clearAllFilters() {
  updateParams({ contentType: null, platform: null, genre: null, sort: null });
 }

 const filterCount = [contentType, platform, genre].filter(Boolean).length;

 // -- Render ----------------------------------------------------------------

 return (
  <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pt-6 md:pt-10 pb-10">
   {/* -- Header + search input ------------------------------------- */}
   <div className="relative rounded-2xl border border-border bg-white dark:bg-(--bg2) mb-6 p-5 md:p-8">
    <div className="absolute inset-x-0 top-0 h-0.75 rounded-t-2xl bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
    <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.14em]">
     <Link href="/" className="text-[#ff3d5a] hover:underline">Home</Link>
     <span className="text-text-muted">/</span>
     <span className="text-text-primary">Search</span>
    </nav>
    <h1 className="text-[28px] md:text-[40px] font-extrabold leading-tight text-text-primary wrap-break-word" style={{ fontFamily: "'Gibson', sans-serif" }}>
     {hasQuery ? `Results for “${debouncedQuery.trim()}”` : 'Search'}
    </h1>
    <div className="relative mt-4 w-full group">
     <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted transition-colors group-focus-within:text-(--brand-green)" />
     <input
      type="text"
      value={query}
      onChange={e => setQuery(e.target.value)}
      placeholder="Search articles, reviews, games, and more..."
      aria-label="Search"
      className="w-full rounded-full border border-border bg-bg-primary py-3.5 pl-12 pr-5 text-[17px] text-text-primary outline-none focus:border-(--brand-green) focus:ring-0 transition-colors placeholder:text-text-muted/60"
     />
    </div>
   </div>

   {/* -- Tabs ------------------------------------------------------- */}
   <div className="flex flex-wrap items-center gap-2 mb-6">
    {TABS.map(t => (
     <button
      key={t.key}
      type="button"
      onClick={() => updateParams({ tab: t.key === 'articles' ? null : t.key })}
      aria-pressed={tab === t.key}
      className={cn(
       'rounded-full border px-4 py-1.5 text-[14px] font-bold transition-colors',
       tab === t.key
        ? 'border-(--brand-green) bg-(--brand-green)/10 text-(--brand-green)'
        : 'border-border text-text-primary hover:border-(--brand-green)'
      )}
     >
      {t.label}
      {results && <span className="ml-2 text-[12px] font-medium text-text-muted">{tabCounts[t.key]}</span>}
     </button>
    ))}
   </div>

   {/* -- No query state -------------------------------------------- */}
   {!hasQuery && (
    <div className="text-center py-20">
     <Search className="w-12 h-12 mx-auto mb-4 text-text-muted opacity-30" />
     <h2 className="text-xl font-semibold text-text-primary mb-2">Start typing to search across all content</h2>
    </div>
   )}

   {/* -- Body: filter sidebar + results ---------------------------- */}
   {hasQuery && (
    <div className={cn('grid gap-6 lg:gap-8 grid-cols-1 items-start', showPlatformGenre && 'lg:grid-cols-[280px_minmax(0,1fr)]')}>
     {showPlatformGenre && (
     <aside className="relative rounded-2xl border border-border bg-white dark:bg-(--bg2) px-4.5">
      <div className="absolute inset-x-0 top-0 h-0.75 rounded-t-2xl bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
      <button
       type="button"
       onClick={() => setFiltersOpen(v => !v)}
       aria-expanded={filtersOpen}
       className="w-full h-15 lg:h-auto lg:pt-5 lg:pb-2 flex items-center justify-between lg:pointer-events-none"
      >
       <span className="gibson-label flex items-center gap-2 text-[15px] font-extrabold uppercase tracking-[0.14em] text-[#00866B] dark:text-[#00e5a0]">
        <Filter className="w-4 h-4" />
        Filter
        {filterCount > 0 && <span className="ml-1 w-2 h-2 rounded-full bg-(--brand-green)" />}
       </span>
       <ChevronDown className={cn('w-5 h-5 text-text-muted transition-transform lg:hidden', filtersOpen && 'rotate-180')} />
      </button>

      <div className={cn('flex-col pb-4 lg:flex', filtersOpen ? 'flex' : 'hidden')}>
       {tab === 'articles' && (
        <div className="flex flex-col gap-3 border-b border-border py-3">
         <FilterDropdown
          label="Sort by"
          selectedLabel={SORT_OPTIONS.find(o => o.key === sort)?.label ?? 'Most Relevant'}
          options={SORT_OPTIONS.map(opt => ({ key: opt.key, label: opt.label, active: sort === opt.key }))}
          onSelect={(key) => updateParams({ sort: key === 'relevant' ? null : key })}
         />
         <FilterDropdown
          label="Type"
          selectedLabel={contentType ? (CONTENT_TYPE_LABELS[contentType] ?? 'All Types') : 'All Types'}
          options={[
           { key: '', label: 'All Types', active: !contentType },
           ...Object.entries(CONTENT_TYPE_LABELS).map(([key, label]) => ({
            key,
            label,
            count: results?.facets?.contentType?.[key],
            active: contentType === key,
           })),
          ]}
          onSelect={(key) => updateParams({ contentType: key || null })}
         />
        </div>
       )}

       <FacetSection
        title="Platforms"
        counts={results?.facets?.platforms}
        fallback={PLATFORM_FALLBACK}
        selected={platform}
        onSelect={value => updateParams({ platform: value })}
       />
       <FacetSection
        title="Genres"
        counts={results?.facets?.genres}
        fallback={GENRE_FALLBACK}
        selected={genre}
        onSelect={value => updateParams({ genre: value })}
       />

       {hasActiveFilters && (
        <button type="button" onClick={clearAllFilters} className="mt-3 self-start text-[13px] font-bold text-red-500 hover:underline">
         Clear all filters
        </button>
       )}
      </div>
     </aside>
     )}

     {/* -- Results ------------------------------------------------ */}
     <div className="min-w-0">
      {isLoading && (
       <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
         <div key={i} className="shimmer h-24 rounded-2xl" />
        ))}
       </div>
      )}

      {!isLoading && results && results.hits.length === 0 && (
       <div className="text-center py-20">
        <Search className="w-12 h-12 mx-auto mb-4 text-text-muted opacity-30" />
        <h2 className="text-xl font-semibold text-text-primary mb-2">
         No results for &ldquo;{debouncedQuery}&rdquo;
        </h2>
        <p className="text-text-muted">Try different keywords</p>
       </div>
      )}

      {!isLoading && results && results.hits.length > 0 && (
       <>
        {tab === 'articles' && (
         <ArticlesResults hits={results.hits as AlgoliaArticleHit[]} onHitClick={handleHitClick} />
        )}
        {tab === 'games' && (
         <GamesResults hits={results.hits as AlgoliaGameHit[]} onHitClick={handleHitClick} />
        )}
        {tab === 'tags' && (
         <TagsResults hits={results.hits as AlgoliaTagHit[]} onHitClick={handleHitClick} />
        )}

        <Pagination
         currentPage={urlPage}
         totalPages={results.nbPages}
         basePath="/search"
         className="mt-8"
        />
       </>
      )}
     </div>
    </div>
   )}
  </div>
 );
}

// -- Result renderers ---------------------------------------------------------

interface HitClickHandler {
 onHitClick: (objectID: string, position: number) => void;
}

function ArticlesResults({ hits, onHitClick }: { hits: AlgoliaArticleHit[] } & HitClickHandler) {
 return (
  <div>
   {hits.map((hit, i) => (
    // StoryRow is its own link; the wrapper only records which result was clicked.
    <div key={hit.objectID} onClickCapture={() => onHitClick(hit.objectID, i)} className="[&>a]:pt-0">
     <StoryRow
      headingAs="h2"
      showType
      priority={i === 0}
      titleHtml={hit._highlightResult?.title?.value}
      article={{
       slug: hit.slug,
       title: hit.title,
       contentType: hit.contentType,
       guideType: hit.guideType,
       excerpt: hit.excerpt,
       featuredImageUrl: hit.featuredImageUrl,
       publishedAt: hit.publishedAtISO,
       author: { displayName: hit.authorName },
       gameReview: { reviewScore: hit.reviewScore },
      }}
     />
    </div>
   ))}
  </div>
 );
}

function GamesResults({ hits, onHitClick }: { hits: AlgoliaGameHit[] } & HitClickHandler) {
 return (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7 sm:gap-x-6">
   {hits.map((hit, i) => {
    const titleHtml = hit._highlightResult?.title?.value ?? hit.title;
    return (
     <Link
      key={hit.objectID}
      href={`/games/${hit.slug}`}
      onClick={() => onHitClick(hit.objectID, i)}
      className="group block"
     >
      <div className="relative overflow-hidden aspect-2/3 w-full rounded-xl border border-border">
       {hit.coverImageUrl ? (
        <Image quality={100} src={hit.coverImageUrl} alt={hit.title} fill className="object-cover " sizes="(max-width: 640px) 50vw, 20vw" unoptimized />
       ) : (
        <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1e1228 0%, #0a1628 100%)' }}>
         <span className="text-3xl opacity-20">🎮</span>
        </div>
       )}
      </div>
      <div className="pt-3">
       <p
        className="line-clamp-2"
        style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.35, marginBottom: hit.publisher ? '3px' : 0 }}
       >
         <span className="hover-underline-animation" dangerouslySetInnerHTML={{ __html: titleHtml }} />
       </p>
       {hit.publisher && (
        <p className="line-clamp-1" style={{ fontSize: '14px', fontWeight: 500, color: 'var(--muted)' }}>
         {hit.publisher}
        </p>
       )}
      </div>
     </Link>
    );
   })}
  </div>
 );
}

function TagsResults({ hits, onHitClick }: { hits: AlgoliaTagHit[] } & HitClickHandler) {
 return (
  <div className="flex flex-wrap gap-2">
   {hits.map((hit, i) => (
    <Link
     key={hit.objectID}
     href={`/tags/${hit.slug}`}
     onClick={() => onHitClick(hit.objectID, i)}
     className="rounded-full border border-border px-4 py-1.5 text-[14px] font-bold text-text-primary hover:border-(--brand-green) hover:text-(--brand-green) transition-colors"
    >
     #{hit.name} <span className="text-text-muted">{hit.articleCount}</span>
    </Link>
   ))}
  </div>
 );
}
