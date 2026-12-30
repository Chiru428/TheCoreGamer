import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AuthorProfile from '@/components/public/authors/AuthorProfile';
import { fetchAuthorArticles, fetchUserSummary } from '@/lib/api';
import { CONTENT_TYPE_LABELS, SITE_NAME } from '@/lib/constants';

/** Divides evenly into the three- and two-column grids. */
const PAGE_SIZE = 18;

interface Props {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ page?: string; type?: string }>;
}

/** The page and filter from the address, ignoring anything that isn't one. */
function readQuery({ page, type }: { page?: string; type?: string }) {
  return {
    page: Math.max(1, Math.floor(Number(page)) || 1),
    type: type && type in CONTENT_TYPE_LABELS ? type : null,
  };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const profile = (await fetchUserSummary(username)).data;
  if (!profile?.isStaff) return {};

  const { page, type } = readQuery(query);
  // The root layout adds the site name to the tab title; Open Graph needs it spelled out.
  const title = `${profile.displayName}: ${type ? `${CONTENT_TYPE_LABELS[type]} articles` : 'articles and reviews'}${page > 1 ? `, page ${page}` : ''}`;
  const description = profile.bio?.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().slice(0, 160) || `Read the news, reviews and guides ${profile.displayName} has written for ${SITE_NAME}.`;

  // Each page of results is its own address, so older articles can be indexed.
  const search = new URLSearchParams();
  if (type) search.set('type', type);
  if (page > 1) search.set('page', String(page));
  const canonical = `/authors/${username}${search.size ? `?${search}` : ''}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, images: profile.avatarUrl ? [profile.avatarUrl] : undefined },
  };
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const { page, type } = readQuery(query);

  const [summary, articles] = await Promise.all([
    fetchUserSummary(username),
    fetchAuthorArticles(username, page, PAGE_SIZE, type),
  ]);

  if (!summary.success && summary.error === 'User not found') notFound();
  const profile = summary.data;
  if (!profile) return <p className="py-24 text-center text-text-muted">Couldn&apos;t load this author. Please refresh.</p>;
  // Only staff have an author page.
  if (!profile.isStaff) notFound();

  const totalPages = articles.pagination?.totalPages ?? 0;
  if (page > 1 && articles.success && page > totalPages) notFound();

  return (
    <AuthorProfile
      profile={profile}
      articles={articles.data ?? []}
      failed={!articles.success}
      page={page}
      totalPages={totalPages}
      type={type}
    />
  );
}
