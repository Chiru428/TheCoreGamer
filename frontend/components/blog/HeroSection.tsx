import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';
import ScoreBadge from '@/components/review/ScoreBadge';
import { CONTENT_TYPE_LABELS, CONTENT_TYPE_COLORS } from '@/lib/constants';
import { contentTypePath } from '@/lib/seo';
import { formatDate, getGuideTypeColor } from '@/lib/utils';
import type { Article } from '@/types';

const TOP_STORIES_SIZE = 5;
const GIBSON = { fontFamily: "'Gibson', sans-serif" };

const articleHref = (a: Article) => `/${contentTypePath(a.contentType)}/${a.slug}`;

/** The guide type for guides, otherwise the content type, with its color. */
function typeLabel(a: Article) {
  if (a.contentType === 'GUIDE' && a.guideType) {
    const color = getGuideTypeColor(a.guideType);
    return { text: a.guideType, bg: color, color: '#fff', textColor: color };
  }
  const tc = CONTENT_TYPE_COLORS[a.contentType] || { bg: 'var(--accent)', color: '#fff' };
  return {
    text: CONTENT_TYPE_LABELS[a.contentType] || a.contentType,
    bg: tc.bg,
    color: tc.color,
    textColor: tc.textColor || tc.bg,
  };
}

function TypeText({ article, className = '' }: { article: Article; className?: string }) {
  const label = typeLabel(article);
  return (
    <span className={`block font-extrabold uppercase tracking-[0.14em] ${className}`} style={{ color: label.textColor }}>
      {label.text}
    </span>
  );
}

/** Lead story beside a ranked Top Stories panel, with four cards underneath. */
export default function HeroSection({
  articles,
  popularArticles = [],
}: {
  articles: Article[];
  popularArticles?: Article[];
}) {
  if (!articles?.length) return null;

  const [lead, ...rest] = articles;
  const cards = rest.slice(0, 4);
  const topStories = (popularArticles.length > 0 ? popularArticles : articles).slice(0, TOP_STORIES_SIZE);
  const leadLabel = typeLabel(lead);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 lg:px-0 pt-4 lg:pt-8 flex flex-col gap-5">
      <div className="contents lg:grid lg:gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Lead story */}
        <Link
          href={articleHref(lead)}
          className="group relative block overflow-hidden rounded-2xl bg-(--deep,#0d0d1a) aspect-4/3 sm:aspect-video lg:aspect-auto lg:min-h-110 xl:min-h-126.5"
        >
          {lead.featuredImageUrl && (
            <Image quality={100}
              src={lead.featuredImageUrl}
              alt={lead.title}
              fill
              priority
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 1023px) 100vw, 900px"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/95 from-0% via-black/70 via-30% to-transparent to-65%" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
            <span
              className="inline-block rounded-md px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em]"
              style={{ background: leadLabel.bg, color: leadLabel.color }}
            >
              {leadLabel.text}
            </span>
            <h1
              className="post-card-title mt-3 max-w-190 font-bold text-white text-balance"
              style={GIBSON}
            >
              <span className="hover-underline-animation">{lead.title}</span>
            </h1>
            <p className="mt-2.5 text-[13px] text-white/70">
              {lead.author?.displayName && <>{lead.author.displayName} · </>}
              {formatDate(lead.publishedAt || lead.createdAt)}
            </p>
          </div>
        </Link>

        {/* Top stories */}
        <aside className="order-last lg:order-0 relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white dark:bg-(--bg2) px-2.5 pt-4 pb-2">
          <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
          <div className="gibson-label flex items-center gap-3 px-2 pb-2 text-[15px] font-extrabold uppercase tracking-[0.14em] text-[#00866B] dark:text-[#00e5a0]">
            Top Stories
            <span className="h-px flex-1 bg-border" aria-hidden />
          </div>
          <ol className="grid flex-1 auto-rows-fr gap-0.5">
            {topStories.map((article, i) => (
              <li key={article.id}>
                <Link
                  href={articleHref(article)}
                  className="group flex h-full items-center gap-3 rounded-xl p-2 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <div className="relative h-16 w-26 shrink-0 overflow-hidden rounded-lg bg-(--deep,#0d0d1a)">
                    {article.featuredImageUrl ? (
                      <Image quality={100} src={article.featuredImageUrl} alt="" fill className="object-cover transition-transform duration-500 group-hover:scale-110" sizes="104px" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center"><Gamepad2 className="w-4 h-4 opacity-30" /></div>
                    )}
                    <span
                      className={`absolute left-0 top-0 grid h-5.5 min-w-5.5 place-items-center rounded-br-lg text-[12px] font-extrabold ${
                        i === 0 ? 'bg-[#00e5a0] text-black' : 'bg-black/80 text-white'
                      }`}
                    >
                      {i + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <TypeText article={article} className="text-[10px]" />
                    <h3
                      className="post-card-title mt-1 line-clamp-2 text-[15px] font-bold leading-tight text-text-primary transition-colors group-hover:text-accent"
                      style={GIBSON}
                    >
                      {article.title}
                    </h3>
                    <p className="mt-1 text-[11px] text-text-muted">{formatDate(article.publishedAt || article.createdAt)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      {/* Cards */}
      {cards.length > 0 && (
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-5">
          {cards.map((article) => (
            <Link key={article.id} href={articleHref(article)} className="group block min-w-0">
              <div className="relative mb-3 aspect-video overflow-hidden rounded-[10px] bg-(--deep,#0d0d1a)">
                {article.featuredImageUrl ? (
                  <Image quality={100}
                    src={article.featuredImageUrl}
                    alt={article.title}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    sizes="(max-width: 1023px) 50vw, 305px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center"><Gamepad2 className="w-7 h-7 opacity-30" /></div>
                )}
                {article.contentType === 'REVIEW' && article.gameReview?.reviewScore && (
                  <div className="absolute bottom-2 right-2">
                    <ScoreBadge score={Number(article.gameReview.reviewScore)} size="sm" />
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="text-[13px] text-text-muted">{formatDate(article.publishedAt || article.createdAt)}</span>
                <TypeText article={article} className="text-[11px]" />
              </div>
              <h3
                className="post-card-title mt-1.5 line-clamp-3 text-[15px] sm:text-[17px] font-bold leading-snug text-text-primary"
                style={GIBSON}
              >
                <span className="hover-underline-animation">{article.title}</span>
              </h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
