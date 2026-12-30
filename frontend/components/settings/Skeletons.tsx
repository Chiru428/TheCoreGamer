/** Loading placeholders shaped like the account pages, so nothing jumps when the data arrives. */

const CARD = 'rounded-2xl border border-border bg-white dark:bg-bg-surface';

function HeaderSkeleton() {
  return (
    <div className={`${CARD} flex items-center gap-4 p-5 md:p-6`}>
      <div className="w-12 h-12 shrink-0 rounded-xl shimmer" />
      <div className="flex-1 space-y-2">
        <div className="h-6 w-40 rounded shimmer" />
        <div className="h-3 w-64 max-w-full rounded shimmer" />
      </div>
    </div>
  );
}

/** Any account tab, while its route loads. */
export function SettingsSkeleton() {
  return (
    <div className="w-full space-y-6" aria-busy="true">
      <HeaderSkeleton />
      {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 rounded-2xl shimmer" />)}
    </div>
  );
}

/** My Lists: the three game lists, then the article lists. */
export function ListsSkeleton() {
  return (
    <div className="w-full space-y-6" aria-busy="true">
      <HeaderSkeleton />
      <div className="h-5 w-32 rounded shimmer" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={`${CARD} flex flex-col items-center gap-3 p-3 md:p-4`}>
            <div className="h-44 md:h-52 grid place-items-center">
              <div className="w-24 md:w-28 aspect-2/3 rounded-lg shimmer" />
            </div>
            <div className="h-4 w-28 rounded shimmer" />
            <div className="h-8 w-36 rounded-full shimmer" />
          </div>
        ))}
      </div>
      <div className="h-5 w-32 rounded shimmer" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={`${CARD} overflow-hidden`}>
            <div className="aspect-video shimmer" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-24 rounded shimmer" />
              <div className="h-3 w-full rounded shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** One list: its title card and a cover grid. */
export function ListDetailSkeleton() {
  return (
    <div className="w-full px-4 pb-8 space-y-6" aria-busy="true">
      <div className="h-5 w-32 rounded shimmer" />
      <HeaderSkeleton />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-6">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-2/3 rounded-xl shimmer" />)}
      </div>
    </div>
  );
}
