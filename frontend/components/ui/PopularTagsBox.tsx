import Link from 'next/link';
import type { Tag } from '@/types';

interface PopularTagsBoxProps {
  title?: string;
  tags: Tag[];
}

/** A sidebar panel of tag pills, styled like the other sidebar panels. */
export default function PopularTagsBox({ title = "Popular Tags", tags }: PopularTagsBoxProps) {
  if (!tags || tags.length === 0) return null;

  return (
    <div className="relative hidden md:block w-full overflow-hidden rounded-2xl border border-border bg-white dark:bg-(--bg2) px-4.5 pt-4 pb-5">
      <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
      <div className="gibson-label flex items-center gap-3 pb-4 text-[15px] font-extrabold uppercase tracking-[0.14em] text-[#00866B] dark:text-[#00e5a0]">
        {title}
        <span className="h-px flex-1 bg-border" aria-hidden />
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Link
            key={tag.slug}
            href={`/tags/${tag.slug}`}
            className="inline-flex rounded-full border border-border px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.5px] text-text-primary no-underline transition-colors hover:border-(--brand-green) hover:bg-(--brand-green)/10 hover:text-(--brand-green)"
          >
            {tag.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
