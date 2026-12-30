import { ADS_LIVE } from '@/lib/ads';

const adsEnabled = ADS_LIVE;

function SectionHeadSkeleton({ className = "mb-4" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-start ${className}`}>
      <div className="w-15 h-1.5 bg-border mb-2 rounded" />
      <div className="shimmer h-7.5 w-45 rounded" />
    </div>
  );
}

function SeeMoreBtnSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`mt-7 flex justify-center sm:justify-start ${className}`}>
      <div className="shimmer h-8.25 w-full sm:w-40 rounded-full" />
    </div>
  );
}

function AdSlotSkeleton({ id }: { id: string }) {
  return (
    <div className="w-full flex items-center justify-center py-5 bg-(--bg2) border-y border-(--border) relative overflow-hidden">
      <div className="w-full max-w-242.5 min-h-62.5 flex flex-col items-center justify-center">
         <div className="w-25 h-3 bg-gray-800/30 rounded mb-4" />
         <div className="w-full max-w-182 h-22.5 shimmer rounded border border-border/50" />
      </div>
    </div>
  );
}

/* -- Exact PostCard shape ----------------------------- */
function PostCardSkeleton({ big = false, compact = false, horizontalMobile = false }) {
  return (
    <div className={`flex h-full ${horizontalMobile ? 'flex-row sm:flex-col items-start gap-3 sm:gap-0' : 'flex-col'}`}>
      <div className={`${horizontalMobile ? 'w-[45%] sm:w-full' : 'w-full'} aspect-video shrink-0 shimmer`} />
      <div className={`flex-1 flex flex-col w-full ${horizontalMobile ? 'pt-0 sm:pt-4' : 'pt-4'}`}>
        <div className={`w-full mb-2.5 ${big ? 'h-6' : 'h-5'} shimmer rounded`} />
        <div className={`w-3/4 mb-4 ${big ? 'h-6' : 'h-5'} shimmer rounded`} />
        {big && (
          <div className="space-y-2.5 mt-2 hidden md:block">
            <div className="h-4 w-full shimmer rounded" />
            <div className="h-4 w-2/3 shimmer rounded" />
          </div>
        )}
      </div>
    </div>
  );
}

/* -- Exactly Hero Section ----------------------------- */
function HeroSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pt-4 lg:pt-8 flex flex-col gap-5">
      <div className="contents lg:grid lg:gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="shimmer rounded-2xl aspect-4/3 sm:aspect-video lg:aspect-auto lg:min-h-110 xl:min-h-126.5" />

        {/* Top Stories */}
        <div className="order-last lg:order-0 rounded-2xl border border-(--border) p-4.5">
          <div className="shimmer h-4.5 w-32.5 rounded mb-4" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-2.5">
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-3 w-1/4 shimmer rounded" />
                <div className="h-4 w-full shimmer rounded" />
              </div>
              <div className="w-22 h-13.5 shrink-0 shimmer rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/* -- Exactly HomeReviews ----------------------------- */
function HomeReviewsSkeleton({ featuredLast = false }: { featuredLast?: boolean }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={`shimmer rounded-2xl min-h-80 lg:min-h-120 ${featuredLast ? 'lg:order-last' : ''}`} />
      <div className="grid grid-cols-2 content-start gap-3.5 sm:gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/* -- Exactly LatestNews ------------------------------ */
function LatestNewsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 sm:gap-5 py-4 sm:py-5">
            <div className="shimmer aspect-video w-39 sm:w-67.5 xl:w-[320px] shrink-0 rounded-[10px]" />
            <div className="flex-1 flex flex-col gap-2.5">
              <div className="h-3 w-1/4 shimmer rounded" />
              <div className="h-5 w-full shimmer rounded" />
              <div className="h-5 w-2/3 shimmer rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="shimmer self-start h-105 rounded-2xl" />
    </div>
  );
}

/* -- Exactly ReviewsGrid ----------------------------- */
function ReviewsGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
       {Array.from({ length: count }).map((_, i) => (
         <PostCardSkeleton key={i} big={i===0} horizontalMobile={i>0} />
       ))}
    </div>
  );
}

/* -- Exactly NewReleases ----------------------------- */
function NewReleasesSkeleton() {
  return (
    <section className="mb-10 md:mb-14">
      <SectionHeadSkeleton />
      <div className="grid grid-cols-3 gap-x-3.5 gap-y-5 lg:grid-cols-6 lg:gap-x-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <div className="shimmer aspect-2/3 w-full rounded-xl mb-2.5" />
            <div className="shimmer h-4 w-full rounded" />
          </div>
        ))}
      </div>
      <SeeMoreBtnSkeleton />
    </section>
  );
}

/* -- Exactly Core Picks ------------------------------ */
function CorePicksSkeleton() {
  return (
    <section className="mb-10 md:mb-14">
      <SectionHeadSkeleton />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 sm:gap-5 py-4 sm:py-5">
              <div className="shimmer aspect-video w-39 sm:w-67.5 xl:w-[320px] shrink-0 rounded-[10px]" />
              <div className="flex-1 flex flex-col gap-2.5">
                <div className="h-3 w-1/4 shimmer rounded" />
                <div className="h-5 w-full shimmer rounded" />
              </div>
            </div>
          ))}
        </div>
        <div className="shimmer self-start h-87.5 rounded-2xl" />
      </div>
    </section>
  );
}


export default function HomepageLoading() {
  return (
    <div className="home-page-root" style={{ background: 'var(--bg)' }}>
      {/* TOP AD */}
      {adsEnabled && (
        <div className="hidden sm:block">
          <AdSlotSkeleton id="ADS-01" />
        </div>
      )}
      
      <HeroSkeleton />
      
      {/* MOBILE AD */}
      {adsEnabled && (
        <div className="sm:hidden block">
          <AdSlotSkeleton id="ADS-01m" />
        </div>
      )}

      <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pt-10 md:pt-14 pb-0">
        
        {/* LATEST NEWS */}
        <section className="mb-14 md:mb-20">
           <SectionHeadSkeleton />
           <LatestNewsSkeleton />
           <SeeMoreBtnSkeleton />
        </section>

        {/* REVIEWS */}
        <section className="mb-10 md:mb-14">
           <SectionHeadSkeleton />
           <HomeReviewsSkeleton />
           <SeeMoreBtnSkeleton />
        </section>

        {/* AD SLOT 02 */}
        {adsEnabled && (
          <div className="mb-10 md:mb-14 flex justify-center w-full">
             <AdSlotSkeleton id="ADS-02" />
          </div>
        )}

        {/* NEW RELEASES */}
        <NewReleasesSkeleton />

        {/* DEALS */}
        <section className="mb-10 md:mb-14">
           <SectionHeadSkeleton />
           <ReviewsGridSkeleton count={6} />
           <SeeMoreBtnSkeleton />
        </section>

        {/* GUIDES */}
        <section className="mb-14 md:mb-20">
           <SectionHeadSkeleton />
           <HomeReviewsSkeleton featuredLast />
           <SeeMoreBtnSkeleton />
        </section>

        {/* DISCOVERY */}
        <section className="mb-14 md:mb-20">
           <CorePicksSkeleton />
        </section>

      </div>
    </div>
  );
}
