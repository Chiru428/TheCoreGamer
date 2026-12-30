'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { Hourglass } from 'lucide-react';
import { ActivityTimeline, useFeed } from '@/components/profile/ProfileSections';
import PageHeader from '@/components/settings/PageHeader';
import { fetchUserPosts, fetchUserReviews, fetchUserSummary } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { UserPostItem, UserReviewItem } from '@/types';

const PAGE_SIZE = 10;

export default function ActivitySettingsPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login?callbackUrl=/settings/activity');
    }
  }, [isLoading, isAuthenticated, router]);

  const username = isAuthenticated ? user?.username : undefined;
  const posts = useFeed<UserPostItem>(username ? `profile-posts:${username}` : null, (page) =>
    fetchUserPosts(username!, page, PAGE_SIZE)
  );
  const reviews = useFeed<UserReviewItem>(username ? `profile-reviews:${username}` : null, (page) =>
    fetchUserReviews(username!, page, PAGE_SIZE)
  );

  // Same key as the profile tab, so the data is shared with it.
  const { data: summary } = useSWR(username ? ['profile-summary', username] : null, () =>
    fetchUserSummary(username!).then((r) => r.data ?? null)
  );

  if (!username) return null;

  return (
    <div className="w-full space-y-6">
      <PageHeader icon={Hourglass} title="Activity" description="Your comments and game ratings, newest first." />
      <ActivityTimeline posts={posts} reviews={reviews} joinedAt={summary?.joinedAt} full />
    </div>
  );
}
