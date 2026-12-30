import Skeleton, { ContentTypeHeadingSkeleton } from '@/components/ui/Skeleton';

export default function ListsLoading() {
  return (
    <>
      <ContentTypeHeadingSkeleton />
      <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pb-8">
        <div className="grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Skeleton className="aspect-video md:aspect-auto md:row-span-2 w-full h-full rounded-2xl" />
          <Skeleton className="aspect-video w-full rounded-2xl" />
          <Skeleton className="aspect-video w-full rounded-2xl" />
        </div>
      </div>
    </>
  );
}
