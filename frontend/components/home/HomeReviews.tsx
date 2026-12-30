import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';
import ScoreBadge from '@/components/review/ScoreBadge';
import { contentTypePath } from '@/lib/seo';
import { formatDate } from '@/lib/utils';
import type { Article } from '@/types';

const GIBSON = { fontFamily: "'Gibson', sans-serif" };

const articleHref = (a: Article) => `/${contentTypePath(a.contentType)}/${a.slug}`;
const articleDate = (a: Article) => formatDate(a.publishedAt || a.createdAt);
const scoreOf = (a: Article) => Number(a.gameReview?.reviewScore ?? 0);

function Cover({ article, sizes }: { article: Article; sizes: string }) {
  return article.featuredImageUrl ? (
    <Image quality={100}
      src={article.featuredImageUrl}
      alt=""
      fill
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      sizes={sizes}
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center"><Gamepad2 className="w-7 h-7 opacity-30" /></div>
  );
}

/** The newest review shown large, with the next four in a 2×2 grid beside it. */
export default function HomeReviews({ articles }: { articles: Article[] }) {
  if (!articles?.length) return null;

  const [featured, ...others] = articles;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Featured review, in the same panel style as Top Stories and Trending */}
      <Link
        href={articleHref(featured)}
        className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-white dark:bg-(--bg2) transition-colors hover:border-[#00866B] dark:hover:border-[#00e5a0]/50"
      >
        <div className="absolute inset-x-0 top-0 z-10 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
        <div className="relative aspect-video overflow-hidden bg-(--deep,#0d0d1a) lg:aspect-auto lg:min-h-80 lg:flex-1">
          <Cover article={featured} sizes="(max-width: 1023px) 100vw, 630px" />
          {scoreOf(featured) > 0 && (
            <div className="absolute bottom-3 right-3">
              <ScoreBadge score={scoreOf(featured)} size="sm" className="text-[20px] px-3 py-1" />
            </div>
          )}
        </div>
        <div className="p-4 sm:p-5">
          <h3 className="post-card-title text-[19px] sm:text-[24px] font-bold leading-snug text-text-primary" style={GIBSON}>
            <span className="hover-underline-animation">{featured.title}</span>
          </h3>
          {featured.excerpt && (
            <p className="mt-1.5 line-clamp-3 text-[16px] leading-normal text-text-muted">{featured.excerpt}</p>
          )}
          <p className="mt-1.5 text-[13px] text-text-muted">
            {featured.author?.displayName && (
              <span className="mr-2 font-bold text-(--brand-green)">{featured.author.displayName}</span>
            )}
            {articleDate(featured)}
          </p>
        </div>
      </Link>

      {/* The next four */}
      {others.length > 0 && (
        <div className="grid min-w-0 grid-cols-2 content-start gap-3.5 sm:gap-5">
          {others.slice(0, 4).map((article) => (
            <Link key={article.id} href={articleHref(article)} className="group block min-w-0">
              <div className="relative mb-2.5 aspect-video overflow-hidden rounded-xl bg-(--deep,#0d0d1a)">
                <Cover article={article} sizes="(max-width: 1023px) 50vw, 305px" />
                {scoreOf(article) > 0 && (
                  <div className="absolute bottom-2 right-2">
                    <ScoreBadge score={scoreOf(article)} size="sm" />
                  </div>
                )}
              </div>
              <h3 className="post-card-title text-[15px] sm:text-[17px] font-bold leading-snug text-text-primary" style={GIBSON}>
                <span className="hover-underline-animation">{article.title}</span>
              </h3>
              <p className="mt-1.5 text-[13px] text-text-muted">
                {article.author?.displayName && (
                  <span className="mr-2 font-bold text-(--brand-green)">{article.author.displayName}</span>
                )}
                {articleDate(article)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
