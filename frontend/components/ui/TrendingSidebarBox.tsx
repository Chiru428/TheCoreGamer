import RankedStories from '@/components/ui/RankedStories';
import type { Article } from '@/types';

/** The popular stories beside a listing page. Hidden on small screens. */
export default function TrendingSidebarBox({ title, articles, showBadge = false }: { title: string; articles: Article[]; showBadge?: boolean }) {
  return <RankedStories title={title} articles={(articles ?? []).slice(0, 8)} showType={showBadge} className="hidden lg:block w-full" />;
}
