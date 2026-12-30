import Skeleton, { RowCardSkeleton, SidebarPanelSkeleton, ContentTypeHeadingSkeleton, FilterBoxSkeleton } from '@/components/ui/Skeleton';

export default function GuidesLoading() {
  return (
    <>
      <ContentTypeHeadingSkeleton />
      <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pb-8">
        <div className="grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] mb-8">
          <Skeleton className="aspect-video md:aspect-auto md:row-span-2 w-full h-full rounded-2xl" />
          <Skeleton className="aspect-video w-full rounded-2xl" />
          <Skeleton className="aspect-video w-full rounded-2xl" />
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start content-start min-h-screen">
          {/* Main list */}
          <div className="min-w-0">
            {Array.from({ length: 5 }).map((_, i) => (
              <RowCardSkeleton key={i} />
            ))}
          </div>

          {/* Sidebar */}
          <aside className="order-first lg:order-0 flex flex-col gap-4 pb-0 md:pb-8 md:gap-6 w-full self-stretch">
            <FilterBoxSkeleton />
            <SidebarPanelSkeleton title="Popular Guides" />
            <div className="flex justify-center my-4">
              <Skeleton className="w-75 h-62.5 rounded-lg" />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

