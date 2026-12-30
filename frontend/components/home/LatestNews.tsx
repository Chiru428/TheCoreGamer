import RankedStories from '@/components/ui/RankedStories';
import StoryRow from '@/components/ui/StoryRow';
import type { Article } from '@/types';

const FEED_SIZE = 5;
const TRENDING_SIZE = 5;

/** News as one row per story, beside the most viewed of the stories not already listed. */
export default function LatestNews({
  articles,
  actionButton,
}: {
  articles: Article[];
  actionButton?: React.ReactNode;
}) {
  if (!articles?.length) return null;

  const feed = articles.slice(0, FEED_SIZE);
  const trending = articles
    .slice(FEED_SIZE)
    .sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0))
    .slice(0, TRENDING_SIZE);

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <ul className="min-w-0">
          {feed.map((article) => (
            <li key={article.id}>
              <StoryRow article={article} />
            </li>
          ))}
        </ul>

        <RankedStories title="Trending News" articles={trending} className="self-start lg:sticky lg:top-24" />
      </div>

      {actionButton && <div className="mt-6 lg:mt-8 w-full">{actionButton}</div>}
    </>
  );
}
