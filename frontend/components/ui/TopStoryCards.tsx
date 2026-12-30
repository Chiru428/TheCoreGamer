import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';
import { contentTypePath } from '@/lib/seo';
import { cn, formatDate, getGuideTypeColor } from '@/lib/utils';
import ScoreBadge from '@/components/review/ScoreBadge';
import type { Article } from '@/types';

/**
 * The newest stories above a listing, titles over the images. They stack on phones.
 * "pair" is two cards side by side; "trio" is one large card with two stacked to its right.
 */
export default function TopStoryCards({ articles, layout = 'pair' }: { articles: Article[]; layout?: 'pair' | 'trio' }) {
  const trio = layout === 'trio';

  return (
    <div className={cn('grid gap-5', trio ? 'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : 'sm:grid-cols-2')}>
      {articles.slice(0, trio ? 3 : 2).map((article, i) => {
        const lead = trio && i === 0;
        const side = trio && i > 0;
        return (
        <Link
          key={article.id}
          href={`/${contentTypePath(article.contentType)}/${article.slug}`}
          className={cn(
            'group relative block min-w-0 aspect-video overflow-hidden rounded-2xl bg-(--deep,#0d0d1a)',
            // The large card takes the height of the two beside it.
            lead && 'md:row-span-2 md:aspect-auto'
          )}
        >
          {article.featuredImageUrl ? (
            <Image quality={100}
              src={article.featuredImageUrl}
              alt=""
              fill
              priority
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              sizes={lead ? '(max-width: 767px) 100vw, 840px' : side ? '(max-width: 767px) 100vw, 420px' : '(max-width: 639px) 100vw, 630px'}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center"><Gamepad2 className="w-8 h-8 opacity-30" /></div>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/95 from-0% via-black/65 via-35% to-transparent to-70%" aria-hidden />
          {article.contentType === 'REVIEW' && Number(article.gameReview?.reviewScore) > 0 && (
            <div className="absolute left-3 top-3 lg:left-4 lg:top-4">
              <ScoreBadge score={Number(article.gameReview?.reviewScore)} size="sm" />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 p-4 lg:p-5">
            {article.contentType === 'GUIDE' && article.guideType && (
              <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: getGuideTypeColor(article.guideType) }}>
                {article.guideType}
              </span>
            )}
            <h2
              className={cn(
                'post-card-title line-clamp-3 text-[18px] font-bold leading-tight text-white',
                side ? 'md:line-clamp-2 lg:text-[19px]' : 'sm:text-[19px] lg:text-[26px]'
              )}
              style={{ fontFamily: "'Gibson', sans-serif" }}
            >
              <span className="hover-underline-animation">{article.title}</span>
            </h2>
            <p className="mt-2 text-[13px] text-white/70">
              {article.author?.displayName && (
                <span className="mr-2 font-bold text-[#00e5a0]">{article.author.displayName}</span>
              )}
              {formatDate(article.publishedAt || article.createdAt)}
            </p>
          </div>
        </Link>
        );
      })}
    </div>
  );
}
