import type { Metadata } from 'next';
import { fetchTags } from '@/lib/api';
import { buildMeta } from '@/lib/seo';
import TagListing from '@/components/listings/TagListing';

export const revalidate = 120;
// Tag pages are generated on first request, then cached (ISR).
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let tag: { name?: string; description?: string | null } | null = null;
  try {
    const res = await fetchTags(120);
    tag = (res.data ?? []).find((t) => t.slug === slug) ?? null;
  } catch {}
  return buildMeta({
    title: `#${tag?.name ?? slug}`,
    description: tag?.description ?? `Articles tagged with ${slug}`,
    url: `/tags/${slug}`,
  });
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params;
  return <TagListing slug={slug} page={1} />;
}
