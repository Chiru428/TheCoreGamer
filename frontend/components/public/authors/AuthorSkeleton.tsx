/** Shaped like the author page: the player card, then the list of articles. */
export default function AuthorSkeleton() {
  return (
    <div className="w-full max-w-300 mx-auto px-4 py-8 space-y-8" aria-busy="true">
      <div className="h-72 rounded-2xl shimmer" />
      <div className="space-y-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-60 lg:w-[320px] aspect-video shrink-0 rounded-md shimmer" />
            <div className="flex-1 space-y-3 py-2">
              <div className="h-3 w-32 rounded shimmer" />
              <div className="h-5 w-3/4 rounded shimmer" />
              <div className="h-12 w-full rounded shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
