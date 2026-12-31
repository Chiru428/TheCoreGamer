'use client';

import { useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import useSWR from 'swr';
import { ArrowRight, Edit2, Lock, MessageSquare, Pencil, Star, ThumbsUp } from 'lucide-react';
import Skeleton from '@/components/ui/Skeleton';
import PublicLists from '@/components/public/lists/PublicLists';
import {
  ActivityTimeline, CARD, CommentCard, FeedList, GRADIENT, LoadMore, RatingCard, SectionHeading, StatTile, useFeed,
} from '@/components/profile/ProfileSections';
import { fetchPublicUserLists, fetchUserPosts, fetchUserReviews, fetchUserSummary } from '@/lib/api';
import { cn, formatNumber, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { UserPostItem, UserReviewItem } from '@/types';
import EmptyState from '@/components/ui/empty/EmptyState';

const PAGE_SIZE = 10;
/** Items shown per section on the Overview tab. */
const PREVIEW_SIZE = 3;

type Tab = 'overview' | 'comments' | 'ratings' | 'lists' | 'activity';

const ROLE_LABELS: Record<string, string> = { AUTHOR: 'Author', EDITOR: 'Editor', ADMIN: 'Admin' };

/** Public page of any user. Staff also get a link to their author page. */
export default function UserProfile({ username }: { username: string }) {
  const { user, isLoading: authLoading } = useAuthStore();
  const [tab, setTab] = useState<Tab>('overview');

  const { data: res } = useSWR(`user-summary:${username}`, () => fetchUserSummary(username));
  const profile = res?.data;
  const isOwner = !!user && user.username === username;
  const isHidden = profile?.profileVisibility === 'PRIVATE' && !isOwner;
  // Feeds wait for the session, so an owner's private profile doesn't flash as empty.
  const canLoadFeeds = !!profile && !isHidden && !authLoading;

  const posts = useFeed<UserPostItem>(canLoadFeeds ? `profile-posts:${username}` : null, (page) =>
    fetchUserPosts(username, page, PAGE_SIZE)
  );
  const { data: lists = [] } = useSWR(canLoadFeeds ? `profile-lists:${username}` : null, () =>
    fetchPublicUserLists(username).then((r) => r.data ?? [])
  );
  const reviews = useFeed<UserReviewItem>(canLoadFeeds ? `profile-reviews:${username}` : null, (page) =>
    fetchUserReviews(username, page, PAGE_SIZE)
  );

  if (res && !res.success) {
    if (res.error === 'User not found') notFound();
    return <p className="py-24 text-center text-text-muted">Couldn&apos;t load this profile. Please refresh.</p>;
  }

  if (!profile) {
    return (
      <div className="w-full max-w-300 mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  const joined = profile.joinedAt
    ? new Date(profile.joinedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : null;
  const tabs: { value: Tab; label: string }[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'comments', label: `Comments (${profile.commentsCount})` },
    { value: 'ratings', label: `Ratings (${profile.reviewsCount})` },
    // Only for members who have made a list public.
    ...(lists.length > 0 ? [{ value: 'lists' as const, label: `Lists (${lists.length})` }] : []),
    { value: 'activity', label: 'Activity' },
  ];

  return (
    <div className="w-full max-w-300 mx-auto px-4 py-8">
      {/* Player card, matching the signed-in profile tab */}
      <header className={cn(CARD, 'relative p-5 md:p-7')}>
        <div className={cn('absolute inset-x-0 top-0 h-1 bg-linear-to-r', GRADIENT)} aria-hidden />
        <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[#22d3ee]/15 blur-3xl pointer-events-none" aria-hidden />

        <div className="relative flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className={cn('p-0.75 rounded-full bg-linear-to-br shrink-0', GRADIENT)}>
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden bg-white dark:bg-bg-surface">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-4xl font-black text-text-primary">
                  {getInitials(profile.displayName || profile.username)}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-[26px] md:text-[34px] font-black font-display leading-tight text-text-primary wrap-break-word">{profile.displayName}</h1>
              {profile.isStaff && (
                <span className="rounded-full bg-accent/15 text-accent text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5">{ROLE_LABELS[profile.role]}</span>
              )}
            </div>
            <p className="text-[14px] text-text-muted">
              @{profile.username}
              {joined && <> · Joined {joined}</>}
            </p>
            {(isOwner || profile.isStaff) && (
              <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                {profile.isStaff && (
                  <Link
                    href={`/authors/${profile.username}`}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-accent text-[13px] font-semibold text-white hover:opacity-90 transition-opacity"
                  >
                    {ROLE_LABELS[profile.role]} page · {formatNumber(profile.articlesCount)} {profile.articlesCount === 1 ? 'article' : 'articles'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                {isOwner && (
                  <Link
                    href="/settings/profile"
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-border text-[13px] font-semibold text-text-primary hover:border-accent hover:text-accent hover:bg-accent/10 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" /> Edit profile
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {!isHidden && (
          <>
            <div className="relative grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
              <StatTile label="Reviews" value={profile.writtenReviewsCount} Icon={Pencil} onClick={() => setTab('ratings')} />
              <StatTile label="Ratings" value={profile.reviewsCount} Icon={Star} onClick={() => setTab('ratings')} />
              <StatTile label="Comments" value={profile.commentsCount} Icon={MessageSquare} onClick={() => setTab('comments')} />
              <StatTile label="Likes received" value={profile.likesCount} Icon={ThumbsUp} />
            </div>

            <nav className="relative flex flex-wrap justify-center gap-2 mt-5">
              {tabs.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={tab === value}
                  onClick={() => setTab(value)}
                  className={cn(
                    'h-9 px-4 rounded-full text-[13px] sm:text-[14px] font-semibold whitespace-nowrap transition-colors',
                    tab === value ? 'bg-accent text-white' : 'text-text-muted hover:text-accent hover:bg-accent/10'
                  )}
                >
                  {label}
                </button>
              ))}
            </nav>
          </>
        )}
      </header>

      {isOwner && profile.profileVisibility === 'PRIVATE' && (
        <div role="status" className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3">
          <Lock className="w-4 h-4 shrink-0 text-accent" />
          <p className="flex-1 min-w-50 text-[14px] text-text-primary">
            <b>Your profile is private.</b> Only you can see your activity and ratings here.
          </p>
          <Link href="/settings/profile" className="text-[13px] font-bold text-accent hover:underline">Change setting</Link>
        </div>
      )}

      {isHidden ? (
        <div className={cn(CARD, 'mt-8 p-12 text-center')}>
          <Lock className="w-9 h-9 mx-auto mb-3 text-text-muted" />
          <p className="text-[16px] font-bold text-text-primary">This profile is private</p>
          <p className="mt-2 max-w-md mx-auto text-[14px] text-text-muted">
            {profile.displayName}&apos;s activity, ratings and lists are only visible to them. Comments and ratings they post still appear on articles and game pages.
          </p>
        </div>
      ) : tab === 'overview' ? (
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_370px] items-start">
          <div className="min-w-0 space-y-10">
            <section>
              <SectionHeading Icon={MessageSquare} title="Latest Comments" count={posts.total} onSeeAll={() => setTab('comments')} />
              <FeedList
                feed={{ ...posts, items: posts.items.slice(0, PREVIEW_SIZE) }}
                empty="No comments yet."
                render={(post) => <CommentCard key={post.id} post={post} displayName={profile.displayName} />}
              />
            </section>
            <section>
              <SectionHeading Icon={Star} title="Latest Ratings" count={reviews.total} onSeeAll={() => setTab('ratings')} />
              <FeedList
                feed={{ ...reviews, items: reviews.items.slice(0, PREVIEW_SIZE) }}
                empty="No ratings yet."
                render={(review) => <RatingCard key={review.id} review={review} />}
              />
            </section>
          </div>
          <ActivityTimeline posts={posts} reviews={reviews} joinedAt={profile.joinedAt} onSeeAll={() => setTab('activity')} />
        </div>
      ) : tab === 'comments' ? (
        <section className="mt-8 max-w-3xl mx-auto">
          <FeedList feed={posts} empty={<EmptyState scene="community" title="No comments yet" className="bg-white dark:bg-bg-surface" />} render={(post) => <CommentCard key={post.id} post={post} displayName={profile.displayName} />} />
          <LoadMore feed={posts} />
        </section>
      ) : tab === 'lists' ? (
        <section className="mt-8">
          <PublicLists username={username} lists={lists} />
        </section>
      ) : tab === 'activity' ? (
        <div className="mt-8 max-w-3xl mx-auto">
          <ActivityTimeline posts={posts} reviews={reviews} joinedAt={profile.joinedAt} full />
        </div>
      ) : (
        <section className="mt-8 max-w-3xl mx-auto">
          <FeedList feed={reviews} empty={<EmptyState scene="community" title="No ratings yet" className="bg-white dark:bg-bg-surface" />} render={(review) => <RatingCard key={review.id} review={review} />} />
          <LoadMore feed={reviews} />
        </section>
      )}
    </div>
  );
}
