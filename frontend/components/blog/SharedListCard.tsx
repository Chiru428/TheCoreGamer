import StoryRow, { type StoryArticle } from '@/components/ui/StoryRow';

interface SharedListCardProps {
  article: StoryArticle;
  priority?: boolean;
  /** Pass on pages that mix content types. Guides show their type either way. */
  showType?: boolean;
  /** Full-width image on phones, see StoryRow. */
  bigOnPhone?: boolean;
}

/** One story in a listing page, without dividers. */
export default function SharedListCard({ article, priority = false, showType = false, bigOnPhone = false }: SharedListCardProps) {
  return (
    <div>
      <StoryRow article={article} priority={priority} headingAs="h2" showType={showType || article.contentType === 'GUIDE'} bigOnPhone={bigOnPhone} />
    </div>
  );
}
