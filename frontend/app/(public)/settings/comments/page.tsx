'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { fetchUserComments } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { MessageSquare } from 'lucide-react';
import { CARD, CommentCard } from '@/components/profile/ProfileSections';
import { cn } from '@/lib/utils';
import PageHeader from '@/components/settings/PageHeader';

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
        <div className={cn(CARD, 'py-16 text-center')}>
          <MessageSquare className="w-12 h-12 text-text-muted mb-4 mx-auto" />
          <p className="text-[16px] font-semibold text-text-primary">No comments yet</p>
          <p className="text-[14px] text-text-muted mt-1">Join the discussion on our articles.</p>
        </div>
      )}
    </div>
  );
}
