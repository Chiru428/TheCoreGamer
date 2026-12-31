'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { fetchUserComments } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { MessageSquare } from 'lucide-react';
import { CommentCard } from '@/components/profile/ProfileSections';
import PageHeader from '@/components/settings/PageHeader';
import Link from 'next/link';
import EmptyState from '@/components/ui/empty/EmptyState';

export default function CommentsSettingsPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login?callbackUrl=/settings/comments');
    }
  }, [isLoading, isAuthenticated, router]);

  const { data: comments, isLoading: isSWRLoading } = useSWR(isAuthenticated ? 'user-comments' : null, () => fetchUserComments().then(r => r.data || []));

  if (!isAuthenticated) return null;

  return (
    <div className="w-full space-y-6" style={{ fontFamily: "'Gibson', sans-serif" }}>

      <PageHeader icon={MessageSquare} title="Comments" description="Your recent comments across articles and games." />
      
      {isSWRLoading ? (
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-40 rounded-2xl shimmer" />)}
        </div>
      ) : comments?.length ? (
        <div className="space-y-5">
          {comments.map((c) =>
            c.article ? (
              <CommentCard
                key={c.id}
                displayName={user?.displayName ?? 'you'}
                status={c.status}
                post={{
                  id: c.id,
                  body: c.body,
                  gifUrl: c.gifUrl ?? null,
                  createdAt: c.createdAt,
                  upvotes: c.upvotes,
                  repliesCount: c.repliesCount ?? 0,
                  articleTitle: c.article.title,
                  articleSlug: c.article.slug,
                  articleContentType: c.article.contentType,
                  articleFeaturedImageUrl: null,
                }}
              />
            ) : null
          )}
        </div>
      ) : (
        <EmptyState
          scene="community"
          title="No comments yet"
          description="Join the discussion on our articles."
          action={<Link href="/news" className="btn-primary">Browse news</Link>}
          className="bg-white dark:bg-bg-surface"
        />
      )}
    </div>
  );
}
