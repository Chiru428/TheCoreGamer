import Link from 'next/link';
import { contentTypePath } from '@/lib/seo';
import { CONTENT_TYPE_LABELS, CONTENT_TYPE_COLORS } from '@/lib/constants';
import { cn, formatDate, getGuideTypeColor } from '@/lib/utils';
import type { Article } from '@/types';

/** A panel of numbered headlines, for trending and popular stories. */
export default function RankedStories({
  title,
  articles,
  className,
  showType = false,
}: {
  title: string;
  articles: Article[];
  className?: string;
  showType?: boolean;
}) {
  if (!articles?.length) return null;

  return (
    <aside className={cn('relative overflow-hidden rounded-2xl border border-border bg-white dark:bg-(--bg2) px-2.5 pt-4 pb-2', className)}>
      <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
      <div className="gibson-label flex items-center gap-3 px-2 pb-2 text-[15px] font-extrabold uppercase tracking-[0.14em] text-[#00866B] dark:text-[#00e5a0]">
        {title}
        <span className="h-px flex-1 bg-border" aria-hidden />
      </div>
      <ol>
        {articles.map((article, i) => (
          <li key={article.id}>
            <Link
              href={`/${contentTypePath(article.contentType)}/${article.slug}`}
              className="group flex items-start gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <span className="w-5 shrink-0 text-[22px] font-extrabold leading-none text-text-muted opacity-50">{i + 1}</span>
              <div className="min-w-0">
                {showType && (
                  <span
                    className="mb-1 block text-[10px] font-extrabold uppercase tracking-[0.14em]"
                    style={{
                      color: article.guideType
                        ? getGuideTypeColor(article.guideType)
                        : CONTENT_TYPE_COLORS[article.contentType]?.textColor || CONTENT_TYPE_COLORS[article.contentType]?.bg,
                    }}
                  >
                    {article.guideType || CONTENT_TYPE_LABELS[article.contentType] || article.contentType}
                  </span>
                )}
                <h3
                  className="post-card-title line-clamp-3 text-[15px] font-bold leading-snug text-text-primary transition-colors group-hover:text-accent"
                  style={{ fontFamily: "'Gibson', sans-serif" }}
                >
                  {article.title}
                </h3>
                <p className="mt-1 text-[13px] text-text-muted">{formatDate(article.publishedAt || article.createdAt)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}
