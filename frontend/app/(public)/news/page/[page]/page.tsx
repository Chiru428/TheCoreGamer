import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { buildMeta } from '@/lib/seo';
import NewsListing from '@/components/news/NewsListing';

export const revalidate = 120;
// Pages are generated on first request, then cached (ISR). Keep unknown pages from being pre-built.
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
    title: `News - Page ${Number.isFinite(page) ? page : ''}`.trim(),
    description: 'Latest gaming news and updates',
    url: `/news/page/${Number.isFinite(page) ? page : 2}`,
  });
}

export default async function NewsPageN({ params }: Props) {
  const { page: raw } = await params;
  const page = parsePage(raw);
  if (!Number.isFinite(page) || page < 1) notFound();
  if (page === 1) permanentRedirect('/news');
  return <NewsListing page={page} />;
}
