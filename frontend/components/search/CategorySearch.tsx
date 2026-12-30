'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Loader2, Gamepad2 } from 'lucide-react';
import type { SearchMethodParams } from 'algoliasearch/lite';
import { algoliaSearchClient, getAlgoliaUserToken, ARTICLES_INDEX, GAMES_INDEX } from '@/lib/algolia';
import { CONTENT_TYPE_LABELS, CONTENT_TYPE_COLORS } from '@/lib/constants';
import { contentTypePath } from '@/lib/seo';
import ScoreBadge from '@/components/review/ScoreBadge';
import type { AlgoliaArticleHit, AlgoliaGameHit } from '@/types';

// -- Constants -----------------------------------------------------------------

const HITS_PER_PAGE = 8;
const DEBOUNCE_MS = 150;
const HIGHLIGHT_PRE_TAG = '<mark class="search-highlight">';
const HIGHLIGHT_POST_TAG = '</mark>';

// -- Props ---------------------------------------------------------------------

interface CategorySearchProps {
  contentType?: string;
  placeholder?: string;
  indexName?: 'articles' | 'games';
  /** A smaller, rounded field for use inside a card. */
  compact?: boolean;
}

type Hit = AlgoliaArticleHit | AlgoliaGameHit;

// -- Component ----------------------------------------------------------------

export default function CategorySearch({ contentType, placeholder, indexName = 'articles', compact = false }: CategorySearchProps) {
  const { data: session } = useSession();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setHits([]);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!algoliaSearchClient || query.trim().length < 2) {
      setHits([]);
      setIsLoading(false);
      return;
    }

    const client = algoliaSearchClient;
    let cancelled = false;
    setIsLoading(true);

    const timer = setTimeout(() => {
      const request: Record<string, unknown> = {
        indexName: indexName === 'games' ? GAMES_INDEX : ARTICLES_INDEX,
        query,
        hitsPerPage: HITS_PER_PAGE,
        attributesToHighlight: ['title'],
        highlightPreTag: HIGHLIGHT_PRE_TAG,
        highlightPostTag: HIGHLIGHT_POST_TAG,
        typoTolerance: false,
        enablePersonalization: true,
        userToken: getAlgoliaUserToken(session?.user?.id),
      };
      if (indexName === 'articles' && contentType) {
        request.facetFilters = [`contentType:${contentType}`];
      }

      client
        .search({ requests: [request] } as SearchMethodParams)
        .then(res => {
          if (cancelled) return;
          const result = res.results[0] as { hits?: Hit[] };
          setHits(result?.hits ?? []);
        })
        .catch(() => {
          if (!cancelled) setHits([]);
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, contentType, indexName, session?.user?.id]);

  function handleSelect() {
    setQuery('');
    setHits([]);
  }

  const seeAllHref = indexName === 'games'
    ? `/search?q=${encodeURIComponent(query)}&tab=games`
    : `/search?q=${encodeURIComponent(query)}${contentType ? `&contentType=${contentType}` : ''}`;

  return (
    <div ref={containerRef} className="relative w-full group">
      <Search className={`absolute top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-(--brand-green) ${compact ? 'left-4 w-4 h-4' : 'left-0 w-6 h-6 sm:w-7 sm:h-7'}`} />
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={
          compact
            ? 'w-full rounded-full border border-border bg-bg-primary py-2.5 pl-11 pr-11 text-[15px] text-text-primary outline-none focus:border-(--brand-green) transition-colors placeholder:text-text-muted/60'
            : 'w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-4 sm:py-5 bg-transparent border-0 border-b-[3px] border-border text-xl sm:text-2xl font-medium text-text-primary outline-none focus:border-accent focus:ring-0 transition-colors placeholder:text-text-muted/50'
        }
      />
      {isLoading && (
        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 text-text-muted animate-spin" />
      )}

      {hits.length > 0 && (
        <div className="dropdown-panel absolute left-0 right-0 top-full mt-2 z-50 card-sm overflow-hidden">
          {indexName === 'games' ? (
            <div className="max-h-100 overflow-y-auto no-scrollbar pt-1.5">
              {hits.map(hit => {
                const titleHtml = hit._highlightResult?.title?.value ?? hit.title;
                const game = hit as AlgoliaGameHit;
                // releaseDate is indexed in seconds.
                const year = game.releaseDate ? new Date(Number(game.releaseDate) * 1000).getUTCFullYear() : null;
                return (
                  <Link
                    key={hit.objectID}
                    href={`/games/${hit.slug}`}
                    onClick={handleSelect}
                    className="group/row flex items-center gap-3 px-3 py-2 hover:bg-bg-elevated transition-colors"
                  >
                    <div className="relative w-12 aspect-2/3 shrink-0 overflow-hidden rounded-md border border-border bg-bg-elevated">
                      {game.coverImageUrl ? (
                        <Image src={game.coverImageUrl} alt="" fill className="object-cover" sizes="48px" unoptimized />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Gamepad2 className="w-4 h-4 opacity-30" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p
                        className="font-semibold text-[15px] leading-snug text-text-strong line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: titleHtml }}
                      />
                      <p className="mt-0.5 text-[13px] text-text-muted truncate">
                        {[year, game.publisher].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    {game.editorialScore != null && <ScoreBadge score={game.editorialScore} size="sm" className="shrink-0" />}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="max-h-100 overflow-y-auto no-scrollbar pt-1.5">
              {hits.map(hit => {
                const titleHtml = hit._highlightResult?.title?.value ?? hit.title;
                const href = `/${contentTypePath((hit as AlgoliaArticleHit).contentType ?? contentType)}/${hit.slug}`;
                const image = (hit as AlgoliaArticleHit).featuredImageUrl;
                const score = (hit as AlgoliaArticleHit).reviewScore;
                const tc = CONTENT_TYPE_COLORS[(hit as AlgoliaArticleHit).contentType] || { bg: 'var(--accent)', color: '#fff' };
                return (
                  <Link
                    key={hit.objectID}
                    href={href}
                    onClick={handleSelect}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-bg-elevated transition-colors"
                  >
                    <div className="relative w-24 h-16 shrink-0 overflow-hidden rounded bg-bg-elevated">
                      {image ? (
                        <Image src={image} alt={hit.title} fill className="object-cover" sizes="96px" unoptimized />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Gamepad2 className="w-4 h-4 opacity-30" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: tc.textColor || tc.bg }}>
                        {CONTENT_TYPE_LABELS[(hit as AlgoliaArticleHit).contentType] || (hit as AlgoliaArticleHit).contentType}
                      </span>
                      <p
                        className="font-semibold text-text-strong line-clamp-1"
                        style={{ fontSize: '16px' }}
                        dangerouslySetInnerHTML={{ __html: titleHtml }}
                      />
                    </div>
                    {score != null && <ScoreBadge score={score} size="sm" className="shrink-0" />}
                  </Link>
                );
              })}
            </div>
          )}
          <Link
            href={seeAllHref}
            onClick={handleSelect}
            className="block px-3 py-2 text-sm font-semibold text-(--brand-green) text-center border-t border-border hover:bg-bg-elevated transition-colors"
          >
            See all results for &ldquo;{query}&rdquo; →
          </Link>
        </div>
      )}
    </div>
  );
}
