import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';
import ScoreBadge from '@/components/review/ScoreBadge';
import { CONTENT_TYPE_LABELS, CONTENT_TYPE_COLORS } from '@/lib/constants';
import { contentTypePath } from '@/lib/seo';
import { cn, formatDate, getGuideTypeColor } from '@/lib/utils';

/** The parts of a story a row shows; listings and search results carry fewer fields than Article. */
export interface StoryArticle {
  slug: string;
  title: string;
  contentType: string;
  guideType?: string | null;
  excerpt?: string | null;
  featuredImageUrl?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
  author?: { displayName?: string | null } | null;
  gameReview?: { reviewScore?: number | string | null } | null;
}

/** A story as one row: image, then author, date, title and summary. */
export default function StoryRow({
  article,
  priority = false,
  headingAs: Heading = 'h3',
  showType = false,
  bigOnPhone = false,
  titleHtml,
}: {
  article: StoryArticle;
  priority?: boolean;
  headingAs?: 'h2' | 'h3';
  /** For guides, and for lists that mix content types. */
  showType?: boolean;
  /** Full-width image above the text on phones, to break up a long list. */
  bigOnPhone?: boolean;
  /** The title with search matches marked up (from Algolia), shown in place of the plain title. */
  titleHtml?: string;
}) {
  const guideType = article.contentType === 'GUIDE' ? article.guideType : null;
  const tc = CONTENT_TYPE_COLORS[article.contentType] || { bg: 'var(--accent)', color: '#fff' };
  const score = article.contentType === 'REVIEW' ? Number(article.gameReview?.reviewScore ?? 0) : 0;

  return (
    <Link href={`/${contentTypePath(article.contentType)}/${article.slug}`} className={cn('group flex gap-3 sm:gap-5 py-4 sm:py-5', bigOnPhone ? 'flex-col sm:flex-row sm:items-center' : 'items-center')}>
      <div
        className={cn(
          'relative aspect-video sm:w-67.5 xl:w-[320px] shrink-0 overflow-hidden rounded-[10px] bg-(--deep,#0d0d1a)',
          bigOnPhone ? 'w-full' : 'w-39'
        )}
      >
        {article.featuredImageUrl ? (
          <Image quality={100}
            src={article.featuredImageUrl}
            alt=""
            fill
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes={bigOnPhone ? '(max-width: 639px) 100vw, 320px' : '(max-width: 639px) 156px, 320px'}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center"><Gamepad2 className="w-6 h-6 opacity-30" /></div>
        )}
        {score > 0 && (
          <div className="absolute bottom-2 right-2">
            <ScoreBadge score={score} size="sm" />
          </div>
        )}
      </div>
      <div className={cn('min-w-0 flex-1', bigOnPhone && 'w-full')}>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {showType && (
            <span
              className="text-[11px] font-extrabold uppercase tracking-[0.14em]"
              style={{ color: guideType ? getGuideTypeColor(guideType) : tc.textColor || tc.bg }}
            >
              {guideType || CONTENT_TYPE_LABELS[article.contentType] || article.contentType}
            </span>
          )}
          {article.author?.displayName && (
            <span className="text-[13px] font-bold text-(--brand-green)">{article.author.displayName}</span>
          )}
          <span className="text-[13px] text-text-muted">{formatDate(article.publishedAt || article.createdAt || '')}</span>
        </div>
        <Heading
          className={cn(
            'post-card-title mt-1.5 line-clamp-3 sm:line-clamp-2 sm:text-[20px] font-bold leading-snug text-text-primary',
            bigOnPhone ? 'text-[18px]' : 'text-[15px]'
          )}
          style={{ fontFamily: "'Gibson', sans-serif" }}
        >
          {titleHtml ? (
            <span className="hover-underline-animation" dangerouslySetInnerHTML={{ __html: titleHtml }} />
          ) : (
            <span className="hover-underline-animation">{article.title}</span>
          )}
        </Heading>
        {article.excerpt && (
          <p className="mt-2 hidden sm:line-clamp-3 text-[16px] leading-normal text-text-muted">{article.excerpt}</p>
        )}
      </div>
    </Link>
  );
}
