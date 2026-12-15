import Link from 'next/link';
import type { Game } from '@/types';

/**
 * Server-rendered default game grid (newest, page 1, no filters), used as the <Suspense> fallback.
 * GamesGridClient reads the query string (useSearchParams), so on a cached page it only renders in the
 * browser. This keeps the game links and covers in the cached HTML until the client takes over.
 */
export default function GamesGridFallback({ games }: { games: Game[] }) {
  return (
    <div className="flex flex-col md:flex-row gap-4 md:gap-8 min-h-screen">
      <div className="hidden md:block md:w-[250px] xl:w-auto xl:flex-1 shrink-0" />
      <div className="flex-1 xl:flex-none xl:w-[950px] min-w-0">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
          {games.map((g, index) => (
            <Link key={g.id} href={`/games/${g.slug}`} className="group block">
              <div className="relative overflow-hidden aspect-[2/3] w-full rounded-none border border-[var(--text)]">
                {g.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.coverImageUrl} alt={g.title} className="w-full h-full object-cover" loading={index < 10 ? 'eager' : 'lazy'} decoding="async" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-surface"><span className="text-3xl opacity-20">🎮</span></div>
                )}
              </div>
              <div className="pt-3">
                <p className="text-[16px] md:text-[18px] font-bold text-text leading-tight">{g.title}</p>
                {g.publisher && <p className="text-[14px] font-medium text-text-muted mt-1">{g.publisher}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
