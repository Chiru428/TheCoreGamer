import { buildMeta } from '@/lib/seo';
import NewsListing from '@/components/news/NewsListing';

// ISR: cached on Vercel's CDN, regenerated at most every 2 min (and instantly via /api/revalidate on publish).
// Do NOT read searchParams here — that would make the page dynamic again. Pagination lives at /news/page/[n].
export const revalidate = 120;
export const metadata = buildMeta({ title: 'News', description: 'Latest gaming news and updates', url: '/news' });

export default function NewsPage() {
  return <NewsListing page={1} />;
}
