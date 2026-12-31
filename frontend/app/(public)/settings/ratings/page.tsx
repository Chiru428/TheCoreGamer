'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { gameReviewsHref } from '@/components/profile/ProfileSections';
import Link from 'next/link';
import useSWR from 'swr';
import { ChevronLeft, Gamepad2, Star } from 'lucide-react';
import { fetchUserReviews } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import Pagination from '@/components/ui/Pagination';
import PageHeader from '@/components/settings/PageHeader';
import EmptyState from '@/components/ui/empty/EmptyState';

const PER_PAGE = 24;
const GRID = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-6';

export default function RatedGamesPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login?callbackUrl=/settings/ratings');
    }
  }, [isLoading, isAuthenticated, router]);

  const { data, isLoading: ratingsLoading } = useSWR(
    isAuthenticated && user ? ['my-ratings', user.username, PER_PAGE, page] : null,
    () => fetchUserReviews(user!.username, page, PER_PAGE)
  );

  if (!isAuthenticated) return null;

  const ratings = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 0;

  return (
    <div className="w-full" style={{ fontFamily: "'Gibson', sans-serif" }}>
      <Link href="/settings/profile" className="inline-flex items-center gap-1.5 text-text-muted hover:text-accent transition-colors mb-6 font-medium">
        <ChevronLeft className="w-5 h-5 -ml-1" /> Back to profile
      </Link>

      <div className="mb-6">
        <PageHeader icon={Star} title="Rated games" description={data?.success ? `${total} ${total === 1 ? 'game' : 'games'}` : 'Your scores out of 10.'} />
      </div>

      {ratingsLoading || !data ? (
        <div className={GRID}>
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-2/3 rounded-xl shimmer" />)}
        </div>
      ) : !data.success ? (
        <p className="py-16 text-center text-text-muted">Couldn&apos;t load your ratings. Please refresh.</p>
      ) : ratings.length === 0 ? (
        <EmptyState
          scene="community"
          title={total ? 'Nothing on this page' : 'You haven’t rated any games yet'}
          action={
            <Link href={total ? '/settings/ratings' : '/games'} className="btn-primary">
              {total ? 'Go to the first page' : 'Browse games'}
            </Link>
          }
          className="bg-white dark:bg-bg-surface"
        />
      ) : (
        <>
          <div className={GRID}>
            {ratings.map((r) => (
              <Link key={r.id} href={gameReviewsHref(r.gameSlug)} className="group block min-w-0">
                <div className="relative aspect-2/3 overflow-hidden rounded-xl border border-border bg-black/5 dark:bg-white/5 grid place-items-center">
                  {r.gameCoverImageUrl ? (
                    <img src={r.gameCoverImageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <Gamepad2 className="w-8 h-8 text-text-muted" />
                  )}
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[13px] font-bold text-white">
                    <Star className="w-3.5 h-3.5 fill-[#ffc933] text-[#ffc933]" /> {r.score}/10
                  </span>
                </div>
                <p className="pt-2 text-[15px] font-bold text-text-primary leading-tight group-hover:text-accent transition-colors">{r.gameTitle}</p>
                <p className="text-[12px] text-text-muted mt-0.5">
                  Rated {new Date(r.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                </p>
              </Link>
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} basePath="/settings/ratings" className="mt-10" />
        </>
      )}
    </div>
  );
}
