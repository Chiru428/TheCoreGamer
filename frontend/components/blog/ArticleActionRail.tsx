import { MessageCircle } from 'lucide-react';
import ArticleLikeButton from '@/components/blog/ArticleLikeButton';
import BookmarkButton from '@/components/blog/BookmarkButton';

/**
 * The floating like / comments / bookmark bar beside an article.
 * Render it inside a sticky wrapper; it only draws the pill itself.
 */
export default function ArticleActionRail({ articleId, likeCount = 0 }: { articleId: string; likeCount?: number }) {
  return (
    <div
      role="toolbar"
      aria-label="Article actions"
      className="flex w-[52px] flex-col items-center gap-1 rounded-full border border-border bg-[var(--bg2)]/90 p-1.5 shadow-[0_6px_20px_rgba(0,0,0,0.25)] backdrop-blur-md"
    >
      <ArticleLikeButton articleId={articleId} initialCount={likeCount} hideCount variant="sidebar" />
      <a
        href="#comments"
        aria-label="Jump to comments"
        title="Jump to comments"
        className="flex h-10 w-10 items-center justify-center rounded-full text-text-muted transition-all duration-150 hover:scale-110 hover:bg-black/10 hover:text-text-primary active:scale-95 dark:hover:bg-white/10"
      >
        <MessageCircle size={20} />
      </a>
      <BookmarkButton articleId={articleId} variant="sidebar" />
    </div>
  );
}
