'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Flag, MessageCircle, Share2 } from 'lucide-react';
import ArticleLikeButton from '@/components/blog/ArticleLikeButton';
import BookmarkButton from '@/components/blog/BookmarkButton';
import { Bot } from '@/components/ui/empty/PixelScene';
import { useUIStore } from '@/store/uiStore';

const ACTION =
  'flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-150 hover:scale-105 active:scale-95 text-text-muted border-border bg-(--bg2) hover:border-(--brand-green)/50 hover:text-text-primary';

/** One button with its hover label and, when there is something to count, a small badge. */
function Item({ label, count = 0, children }: { label: string; count?: number; children: ReactNode }) {
  return (
    <div className="group/item relative">
      {children}
      {count > 0 && (
        <span className="pointer-events-none absolute -right-1.5 -top-1.5 min-w-4.5 rounded-full bg-(--brand-green) px-1 text-center text-[11px] font-extrabold leading-4.5 text-black">
          {count > 99 ? '99+' : count}
        </span>
      )}
      <span
        aria-hidden
        className="pointer-events-none absolute left-full top-1/2 z-20 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-border bg-(--bg2) px-2.5 py-1 text-[13px] font-semibold text-text-primary opacity-0 shadow-lg transition-opacity group-has-focus-visible/item:opacity-100 group-hover/item:opacity-100"
      >
        {label}
      </span>
    </div>
  );
}

/** The article ends where the comments start: progress is 1 once that point reaches the bottom of the screen. */
function readingEnd() {
  const comments = document.getElementById('comments');
  const bottom = comments
    ? comments.getBoundingClientRect().top + window.scrollY
    : document.documentElement.scrollHeight;
  return Math.max(1, bottom - window.innerHeight);
}

/**
 * The "quest line" beside an article: a track that fills as you read, with the mascot walking down it
 * towards a flag, and the like / comments / save / share buttons next to it.
 * Render it inside a sticky wrapper.
 */
export default function ArticleActionRail({
  articleId,
  likeCount = 0,
  commentCount = 0,
  trackClassName = '',
}: {
  articleId: string;
  likeCount?: number;
  commentCount?: number;
  /** Lets a page hide the progress line where there is no room for it beside the article. */
  trackClassName?: string;
}) {
  const { addToast } = useUIStore();
  const [progress, setProgress] = useState(0);
  const [still, setStill] = useState(false);
  const [likes, setLikes] = useState(likeCount);
  const [comments, setComments] = useState(commentCount);

  useEffect(() => {
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let frame = 0;
    const update = () => {
      frame = 0;
      setProgress(Math.min(1, Math.max(0, window.scrollY / readingEnd())));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Images and embeds loading late change the article's height.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const onLike = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail.articleId === articleId) setLikes(detail.count);
    };
    const onComments = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail.articleId === articleId) setComments(detail.count);
    };
    window.addEventListener('article_like_sync', onLike);
    window.addEventListener('commentCountUpdated', onComments);
    return () => {
      window.removeEventListener('article_like_sync', onLike);
      window.removeEventListener('commentCountUpdated', onComments);
    };
  }, [articleId]);

  const jump = (e: React.MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    // A keyboard "click" has no position, so it goes back to the top.
    const ratio = e.detail === 0 ? 0 : Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
    window.scrollTo({ top: ratio * readingEnd(), behavior: still ? 'auto' : 'smooth' });
  };

  const share = async () => {
    const url = window.location.href.split('#')[0];
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        addToast({ type: 'success', message: 'Link copied' });
      }
    } catch (err) {
      // Closing the share sheet is not an error.
      if (err instanceof Error && err.name === 'AbortError') return;
      addToast({ type: 'error', message: "Couldn't share this link" });
    }
  };

  const percent = Math.round(progress * 100);

  return (
    <div role="toolbar" aria-label="Article actions" className="flex w-max items-stretch gap-1.5">
      <button
        type="button"
        onClick={jump}
        aria-label={`Reading progress ${percent}%. Click to jump within the article`}
        title={`${percent}% read`}
        className={`relative w-4 shrink-0 cursor-pointer ${trackClassName}`}
      >
        <span className="absolute inset-y-0 left-1/2 w-0.75 -translate-x-1/2 rounded-full bg-border" />
        <span
          className="absolute left-1/2 top-0 w-0.75 -translate-x-1/2 rounded-full bg-linear-to-b from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]"
          style={{ height: `${percent}%` }}
        />
        <Flag
          className={`absolute -bottom-1 left-1/2 h-3.5 w-3.5 ${progress >= 1 ? 'fill-(--brand-green) text-(--brand-green)' : 'text-text-dim'}`}
          aria-hidden
        />
        {/* Stays at the start for readers who prefer reduced motion; the line still fills */}
        <svg
          viewBox="0 0 14 17"
          width="16"
          height="19"
          shapeRendering="crispEdges"
          aria-hidden
          className="absolute left-0"
          style={{ top: still ? 0 : `calc((100% - 32px) * ${progress})` }}
        >
          <Bot x={0} y={0} />
        </svg>
      </button>

      <div className="flex flex-col gap-4 py-1">
        <Item label="Like" count={likes}>
          <ArticleLikeButton articleId={articleId} initialCount={likeCount} hideCount variant="sidebar" />
        </Item>
        <Item label="Comments" count={comments}>
          <a href="#comments" aria-label="Jump to comments" className={ACTION}>
            <MessageCircle size={20} />
          </a>
        </Item>
        <Item label="Save">
          <BookmarkButton articleId={articleId} variant="sidebar" />
        </Item>
        <Item label="Share">
          <button type="button" onClick={share} aria-label="Share article" className={ACTION}>
            <Share2 size={20} />
          </button>
        </Item>
      </div>
    </div>
  );
}
