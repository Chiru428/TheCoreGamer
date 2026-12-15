import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { buildMeta } from '@/lib/seo';
import TagListing from '@/components/listings/TagListing';

export const revalidate = 120;
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; page: string }> };

function parsePage(raw: string) {
  return /^\d{1,4}$/.test(raw) ? Number(raw) : NaN;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page: raw } = await params;
  const page = parsePage(raw);
  return buildMeta({
    title: `#${slug} - Page ${Number.isFinite(page) ? page : ''}`.trim(),
    description: `Articles tagged with ${slug}`,
    url: `/tags/${slug}/page/${Number.isFinite(page) ? page : 2}`,
  });
}

export default async function TagPageN({ params }: Props) {
  const { slug, page: raw } = await params;
  const page = parsePage(raw);
  if (!Number.isFinite(page) || page < 2) notFound();
  return <TagListing slug={slug} page={page} />;
}
