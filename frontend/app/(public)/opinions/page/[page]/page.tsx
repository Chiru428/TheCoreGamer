import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { buildMeta } from '@/lib/seo';
import OpinionsListing from '@/components/listings/OpinionsListing';

export const revalidate = 120;
// Pages 2-3 are prebuilt; deeper pages are generated on first request, then cached (ISR).
export async function generateStaticParams() {
  return [{ page: '2' }, { page: '3' }];
}

type Props = { params: Promise<{ page: string }> };

function parsePage(raw: string) {
  return /^\d{1,4}$/.test(raw) ? Number(raw) : NaN;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page: raw } = await params;
  const page = parsePage(raw);
  return buildMeta({
    title: `Opinions - Page ${Number.isFinite(page) ? page : ''}`.trim(),
    description: 'Gaming opinions, editorials and hot takes from theCoreGamer team',
    url: `/opinions/page/${Number.isFinite(page) ? page : 2}`,
  });
}

export default async function OpinionsPageN({ params }: Props) {
  const { page: raw } = await params;
  const page = parsePage(raw);
  if (!Number.isFinite(page) || page < 1) notFound();
  if (page === 1) permanentRedirect('/opinions');
  return <OpinionsListing page={page} />;
}
