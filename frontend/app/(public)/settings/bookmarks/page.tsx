'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { fetchBookmarks, toggleBookmark } from '@/lib/api';
import { articlePath } from '@/lib/articlePath';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { Bookmark as BookmarkIcon, Loader2, X } from 'lucide-react';
import Skeleton from '@/components/ui/Skeleton';
import Pagination from '@/components/ui/Pagination';
import PageHeader from '@/components/settings/PageHeader';

export default function BookmarksSettingsPage() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10) || 1;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login?callbackUrl=/settings/bookmarks');
    }
  }, [isLoading, isAuthenticated, router]);

  const { data, isLoading: isSWRLoading, mutate } = useSWR(isAuthenticated ? 'bookmarks' : null, () => fetchBookmarks().then(r => r.data || []));

  const { addToast } = useUIStore();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const remove = async (articleId: string) => {
    setRemovingId(articleId);
    const res = await toggleBookmark(articleId);
    setRemovingId(null);
    // The endpoint toggles: if it was already removed elsewhere, this saves it again, so reload.
    if (res.success && res.data && !res.data.bookmarked) {
      mutate((cur) => (cur ?? []).filter((b) => b.articleId !== articleId), { revalidate: false });
      addToast({ type: 'success', message: 'Bookmark removed' });
    } else {
      if (!res.success) addToast({ type: 'error', message: res.error || 'Failed to remove bookmark' });
      mutate();
    }
  };

  if (!isAuthenticated) return null;

  const ITEMS_PER_PAGE = 15;
  const totalPages = Math.ceil((data?.length || 0) / ITEMS_PER_PAGE);
  // Removing the only bookmark on the last page steps back a page.
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const paginatedData = data?.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE) || [];

  return (
    <div className="space-y-6 w-full" style={{ fontFamily: "'Gibson', sans-serif" }}>

      <PageHeader icon={BookmarkIcon} title="Bookmarks" description="Articles you've saved to read later." />

      {isSWRLoading ? (
        <div className="rounded-2xl border border-border bg-white dark:bg-bg-surface p-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <Skeleton className="w-24 sm:w-28 aspect-[16/9] rounded-lg shrink-0" />
              <div className="flex-1 space-y-2 min-w-0">
                <Skeleton className="h-4 w-3/4 rounded-md" />
                <Skeleton className="h-3 w-32 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : data?.length ? (
        <>
          <ul className="rounded-2xl border border-border bg-white dark:bg-bg-surface p-2">
            {paginatedData.map((b) => b.article && (
              <li key={b.id} className="group flex items-center gap-2 rounded-xl pr-2 hover:bg-accent/10 transition-colors">
                <Link href={articlePath(b.article)} className="flex flex-1 items-center gap-3 p-2 min-w-0">
                  <div className="w-24 sm:w-28 aspect-[16/9] shrink-0 overflow-hidden rounded-lg bg-black/10 dark:bg-white/[0.06]">
                    {b.article.featuredImageUrl && <img src={b.article.featuredImageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-text-primary line-clamp-2 sm:line-clamp-1 group-hover:text-accent transition-colors">{b.article.title}</p>
                    <p className="text-[12px] text-text-muted mt-1">
                      <span className="capitalize">{b.article.contentType.toLowerCase()}</span>
                      {' · '}Saved {new Date(b.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => remove(b.articleId)}
                  disabled={removingId === b.articleId}
                  className="p-2 shrink-0 rounded-lg text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                  aria-label={`Remove ${b.article.title} from bookmarks`}
                  title="Remove bookmark"
                >
                  {removingId === b.articleId ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                </button>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="flex justify-center mt-10">
              <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/settings/bookmarks" />
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-border bg-white dark:bg-bg-surface py-16 text-center">
          <BookmarkIcon className="w-12 h-12 text-text-muted mb-4 mx-auto" />
          <p className="text-[16px] font-semibold text-text-primary">No bookmarks yet</p>
          <p className="text-[14px] text-text-muted mt-1">Save articles you want to read later.</p>
        </div>
      )}
    </div>
  );
}
