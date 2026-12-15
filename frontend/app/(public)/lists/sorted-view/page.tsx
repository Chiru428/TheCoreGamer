import { buildMeta } from '@/lib/seo';
import ListsListing from '@/components/listings/ListsListing';

// Sorted views (?sort=alphabetical etc.) are reached through a rewrite from /lists?sort=... (see next.config.ts).
// They stay dynamic because the sort comes from the query string. Not indexed: /lists is the canonical page.
export const dynamic = 'force-dynamic';
export const metadata = buildMeta({
  title: 'Lists',
  description: 'Top gaming lists, rankings and roundups from theCoreGamer',
  url: '/lists',
  noIndex: true,
});

interface Props { searchParams: Promise<Record<string, string | undefined>> }

export default async function ListsSortedPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  return <ListsListing page={page} sort={params.sort} />;
}
