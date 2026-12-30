import Skeleton, { RowCardSkeleton } from '@/components/ui/Skeleton';

export default function SearchLoading() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pt-6 md:pt-10 pb-10">
      <Skeleton className="h-52 w-full rounded-2xl mb-6" />
      <div className="flex flex-wrap gap-2 mb-6">
        {[108, 96, 88].map((w, i) => (
          <Skeleton key={i} className="h-9 rounded-full" style={{ width: `${w}px` }} />
        ))}
      </div>
      <div className="grid gap-6 lg:gap-8 grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Skeleton className="h-15 lg:h-65 w-full rounded-2xl" />
        <div>
          {Array.from({ length: 5 }).map((_, i) => (
            <RowCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
