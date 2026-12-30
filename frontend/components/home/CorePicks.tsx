import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';
import { CONTENT_TYPE_LABELS, CONTENT_TYPE_COLORS } from '@/lib/constants';
import { contentTypePath } from '@/lib/seo';
import { formatDate } from '@/lib/utils';
import type { Article } from '@/types';

const GIBSON = { fontFamily: "'Gibson', sans-serif" };

/** Curated lists, one row each. */
export default function CorePicks({ articles }: { articles: Article[] }) {
  if (!articles?.length) return null;

  return (
    <ul>
      {articles.map((article) => {
        const tc = CONTENT_TYPE_COLORS[article.contentType] || { bg: 'var(--accent)', color: '#fff' };
        return (
          <li key={article.id} className="first:[&>a]:pt-0">
            <Link href={`/${contentTypePath(article.contentType)}/${article.slug}`} className="group flex items-center gap-3 sm:gap-5 py-4 sm:py-5">
              <div className="relative aspect-video w-39 sm:w-67.5 xl:w-[320px] shrink-0 overflow-hidden rounded-[10px] bg-(--deep,#0d0d1a)">
                {article.featuredImageUrl ? (
                  <Image quality={100}
                    src={article.featuredImageUrl}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    sizes="(max-width: 639px) 156px, 320px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center"><Gamepad2 className="w-6 h-6 opacity-30" /></div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: tc.textColor || tc.bg }}>
                  {CONTENT_TYPE_LABELS[article.contentType] || article.contentType}
                </span>
                <h3 className="post-card-title mt-1.5 line-clamp-3 sm:line-clamp-2 text-[15px] sm:text-[20px] font-bold leading-snug text-text-primary" style={GIBSON}>
                  <span className="hover-underline-animation">{article.title}</span>
                </h3>
                {article.excerpt && (
                  <p className="mt-2 hidden sm:line-clamp-3 text-[16px] leading-normal text-text-muted">{article.excerpt}</p>
                )}
                <p className="mt-1.5 text-[13px] text-text-muted">
                  {article.author?.displayName && (
                    <span className="mr-2 font-bold text-(--brand-green)">{article.author.displayName}</span>
                  )}
                  {formatDate(article.publishedAt || article.createdAt)}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
