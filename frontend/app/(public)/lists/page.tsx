import { buildMeta } from '@/lib/seo';
import ListsListing from '@/components/listings/ListsListing';

// ISR: cached on Vercel's CDN, regenerated at most every 2 min (and instantly via /api/revalidate on publish).
// Do NOT read searchParams here — that would make the page dynamic again. Pagination lives at /lists/page/[n].
export const revalidate = 120;
export const metadata = buildMeta({ title: 'Lists', description: 'Top gaming lists, rankings and roundups from theCoreGamer', url: '/lists' });

export default function ListsPage() {
  return <ListsListing page={1} />;
}
