import { buildMeta } from '@/lib/seo';
import DealsListing from '@/components/listings/DealsListing';

// ISR: cached on Vercel's CDN, regenerated at most every 2 min (and instantly via /api/revalidate on publish).
// Do NOT read searchParams here — that would make the page dynamic again. Pagination lives at /deals/page/[n].
export const revalidate = 120;
export const metadata = buildMeta({ title: 'Deals', description: 'Best gaming deals and discounts', url: '/deals' });

export default function DealsPage() {
  return <DealsListing page={1} />;
}
