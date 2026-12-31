'use client';

import Link from 'next/link';
import HomePostCard from '@/components/blog/HomePostCard';
import SharedListCard from '@/components/blog/SharedListCard';
import { CalendarDays, Edit2, FileText, Heart, Sparkles, User } from 'lucide-react';
import CoverBanner from '@/components/public/authors/CoverBanner';
import Pagination from '@/components/ui/Pagination';
import { CARD, GRADIENT, StatTile } from '@/components/profile/ProfileSections';
import { CONTENT_TYPE_LABELS } from '@/lib/constants';
import { cn, formatNumber, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { Article, AuthorArticleItem, UserProfileSummary } from '@/types';
import EmptyState from '@/components/ui/empty/EmptyState';

const ROLE_LABELS: Record<string, string> = { AUTHOR: 'Author', EDITOR: 'Editor', ADMIN: 'Admin' };

/** Job titles for particular people, by account id (which survives a username change). */
const JOB_TITLES: Record<string, string> = {
  cmomkquox001qwndcl0qag1f5: 'Founder & Developer',
};

const BUTTON = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-semibold transition-colors';

/** Shows the **bold** parts of a bio as bold instead of printing the asterisks. */
function withBold(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

interface Props {
  profile: UserProfileSummary;
  /** The articles on this page of results. */
  articles: AuthorArticleItem[];
  failed: boolean;
  page: number;
  totalPages: number;
  type: string | null;
}

/** Public page of a staff writer, in the same style as the member profiles. */
export default function AuthorProfile({ profile, articles, failed, page, totalPages, type }: Props) {
  const { user } = useAuthStore();
  const basePath = `/authors/${profile.username}`;

  const joinedYear = profile.joinedAt ? new Date(profile.joinedAt).getFullYear() : null;
  const types = profile.availableContentTypes ?? [];
  const isOwner = user?.username === profile.username;

  return (
    <div className="w-full max-w-300 mx-auto px-4 py-8 space-y-8">
      <header className={CARD}>
        <CoverBanner />

        <div className="px-4 pb-4 md:px-6 md:pb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-5 text-center sm:text-left">
          {/* Overlaps the lower edge of the banner. */}
          <div className="relative -mt-16 md:-mt-20 w-32 h-32 md:w-40 md:h-40 shrink-0 rounded-full overflow-hidden bg-white ring-4 ring-bg-surface">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.displayName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full grid place-items-center text-4xl font-black text-black">
                {getInitials(profile.displayName || profile.username)}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 sm:pt-4">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-[24px] md:text-[28px] font-bold font-display leading-tight text-text-primary wrap-break-word">{profile.displayName}</h1>
              <span className="rounded-full bg-accent/15 text-accent text-[12px] font-bold uppercase tracking-wider px-3 py-1">{ROLE_LABELS[profile.role]}</span>
            </div>
            <p className="mt-1 text-[14px] text-text-muted">
              @{profile.username}
              {JOB_TITLES[profile.id] && <> · {JOB_TITLES[profile.id]}</>}
            </p>
            {profile.headline && <p className="mt-1 text-[17px] text-text-primary">{profile.headline}</p>}
          </div>

          <div className="flex flex-wrap justify-center gap-2 shrink-0 sm:pt-4">
            <Link href={`/users/${profile.username}`} className={cn(BUTTON, 'bg-accent text-white hover:opacity-90')}>
              <User className="w-4 h-4" /> View profile
            </Link>
            {isOwner && (
              <Link href="/settings/profile" className={cn(BUTTON, 'border border-border text-text-primary hover:border-accent hover:text-accent hover:bg-accent/10')}>
                <Edit2 className="w-4 h-4" /> Edit profile
              </Link>
            )}
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-6">
          {profile.bio && (
            <>
              <h2 className="text-[20px] font-bold text-text-primary">About</h2>
              {/* A blank line starts a new paragraph, spaced more tightly than an empty line would be. */}
              <div className="mt-2 space-y-2.5 text-[16px] leading-relaxed text-text-muted">
                {profile.bio.split(/\n\s*\n/).map((paragraph, i) => (
                  <p key={i} className="whitespace-pre-line">{withBold(paragraph.trim())}</p>
                ))}
              </div>
            </>
          )}
          {profile.expertise.length > 0 && (
            <div className="mt-5">
              <h3 className="flex items-center justify-center sm:justify-start gap-1.5 text-[12px] font-bold uppercase tracking-wider text-text-muted">
                <Sparkles className="w-4 h-4 text-accent" aria-hidden /> Expertise
              </h3>
              <ul className="mt-2.5 flex flex-wrap justify-center sm:justify-start gap-2">
                {profile.expertise.map((tag) => (
                  <li key={tag} className="inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-accent/10 px-3 py-1.5 text-[13px] font-semibold text-text-primary">
                    <span className={cn('w-1.5 h-1.5 rounded-full bg-linear-to-br', GRADIENT)} aria-hidden />
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatTile label="Articles" value={profile.articlesCount ?? 0} Icon={FileText} />
            {/* Left out until someone has liked an article. */}
            {!!profile.articleLikesCount && <StatTile label="Likes" value={profile.articleLikesCount} Icon={Heart} />}
            {joinedYear && <StatTile label="Joined" value={String(joinedYear)} Icon={CalendarDays} />}
          </div>
        </div>
        </div>
      </header>

      <section>
        {/* Title and count on one side, filters on the other, over a single rule. */}
        <div className="flex flex-col gap-x-6 gap-y-3 border-b-2 border-border pb-3 mb-6 md:flex-row md:items-center md:justify-between">
          <h2 className="flex items-center gap-3 text-[20px] font-bold text-text-primary">
            <span className={cn('w-1 h-6 rounded-full bg-linear-to-b', GRADIENT)} aria-hidden />
            Published Work
            <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[13px] font-bold text-accent">{formatNumber(profile.articlesCount ?? 0)}</span>
          </h2>

          {types.length > 1 && (
            <nav className="flex flex-wrap gap-2" aria-label="Filter by type">
              {[null, ...types].map((value) => (
                // Choosing a filter starts again from the first page.
                <Link
                  key={value ?? 'all'}
                  href={value ? `${basePath}?type=${value}` : basePath}
                  scroll={false}
                  aria-current={type === value ? 'page' : undefined}
                  className={cn(
                    'h-8 px-3.5 inline-flex items-center rounded-full text-[13px] font-semibold transition-colors',
                    type === value ? 'bg-accent text-white' : 'bg-black/5 dark:bg-white/5 text-text-muted hover:text-accent hover:bg-accent/10'
                  )}
                >
                  {value ? CONTENT_TYPE_LABELS[value] || value : 'All'}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {articles.length === 0 ? (
          failed ? (
            <p className={cn(CARD, 'p-10 text-center text-[14px] text-text-muted')}>Couldn&apos;t load the articles. Please refresh.</p>
          ) : (
            <EmptyState scene="articles" title={`No published articles yet${type ? ' of this type' : ''}`} className="bg-white dark:bg-bg-surface" />
          )
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-4 sm:gap-0">
              {articles.map((article, i) => (
                <div key={article.id}>
                  {/* Phones: two-column cards. */}
                  <div className="block sm:hidden h-full">
                    <HomePostCard
                      article={article as unknown as Article}
                      showBadge
                      hideMetaBadgeOnMobile
                      titleClassName="text-[16px]! leading-tight"
                      showExcerptOnMobile={false}
                      showExcerpt={false}
                      showBackground={false}
                      truncateTitle={false}
                      showViewArticle={false}
                      metaClassName="flex-col items-start gap-0.5"
                    />
                  </div>
                  {/* Wider screens: image on the left, details on the right. */}
                  <div className="hidden sm:block">
                    <SharedListCard showType article={article} priority={i === 0} />
                  </div>
                </div>
              ))}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} basePath={basePath} className="mt-8" />
          </>
        )}
      </section>
    </div>
  );
}
