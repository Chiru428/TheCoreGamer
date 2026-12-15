import GenericArticlePage, { generateMetadata } from '@/components/blog/GenericArticlePage';

export { generateMetadata };

export const revalidate = 300;
// ISR: build nothing up front; render each page on first visit, then serve it from cache.
// Without generateStaticParams, a [slug] route is treated as fully dynamic (rendered on every request).
export async function generateStaticParams() {
  return [];
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <GenericArticlePage params={params} expectedPath="opinions" />;
}
