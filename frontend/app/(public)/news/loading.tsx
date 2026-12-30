import Skeleton, { RowCardSkeleton, SidebarPanelSkeleton, ContentTypeHeadingSkeleton } from '@/components/ui/Skeleton';

export default function NewsLoading() {
  return (
    <>
      <ContentTypeHeadingSkeleton />
      <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pb-8">
        <div className="grid gap-5 sm:grid-cols-2 mb-8">
          <Skeleton className="aspect-video w-full rounded-2xl" />
          <Skeleton className="aspect-video w-full rounded-2xl" />
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start min-h-screen">
          {/* Main list */}
          <div>
            {Array.from({ length: 5 }).map((_, i) => (
              <RowCardSkeleton key={i} />
            ))}
          </div>

          {/* Sidebar */}
          <aside className="hidden lg:flex flex-col gap-6 w-full">
            <SidebarPanelSkeleton title="Popular News" />
            <div className="flex justify-center my-4">
              <Skeleton className="w-75 h-62.5 rounded-lg" />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

