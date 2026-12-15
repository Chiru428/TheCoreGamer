import { buildMeta } from '@/lib/seo';
import OpinionsListing from '@/components/listings/OpinionsListing';

// ISR: cached on Vercel's CDN, regenerated at most every 2 min (and instantly via /api/revalidate on publish).
// Do NOT read searchParams here — that would make the page dynamic again. Pagination lives at /opinions/page/[n].
export const revalidate = 120;
export const metadata = buildMeta({ title: 'Opinions', description: 'Gaming opinions, editorials and hot takes from theCoreGamer team', url: '/opinions' });

export default function OpinionsPage() {
  return <OpinionsListing page={1} />;
}
