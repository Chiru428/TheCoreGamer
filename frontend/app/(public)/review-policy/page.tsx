import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import PolicyPage from '@/components/legal/PolicyPage';
import ScoreScale from '@/components/legal/ScoreScale';

export const metadata = buildMeta({
  title: 'Review Policy — TheCoreGamer',
  description: 'How TheCoreGamer scores games, handles review copies, embargoes, score updates and conflicts of interest.',
  url: '/review-policy',
});

export default function ReviewPolicyPage() {
  return (
    <PolicyPage
      group="policies"
      current="/review-policy"
      title="Review Policy"
      intro="How we play, score and update our reviews, so you know what a number from us means."
      updated="1 January 2027"
      highlights={[
        { title: 'Scored out of 10', text: 'One overall judgment, not a sum of category marks.' },
        { title: 'Copies disclosed', text: 'If a publisher gave us the game, the review says so.' },
        { title: 'Changes shown', text: 'When a score changes, you see the old one, the new one and why.' },
      ]}
      sections={[
        {
          id: 'scale',
          title: 'The scoring scale',
          body: (
            <>
              <p>Scores run from 0 to 10, in steps of 0.1. We weigh gameplay, visuals, story, performance and value, then judge the game as a whole. A 5 is not a pass mark: it means mediocre, not broken.</p>
              <ScoreScale />
            </>
          ),
        },
        {
          id: 'platform',
          title: 'Platforms',
          body: <p>A score reflects the version we tested, at the time we tested it. Reviews list the platforms we played on. Performance and controls can differ elsewhere.</p>,
        },
        {
          id: 'copies',
          title: 'Review copies',
          body: <p>Publishers and developers sometimes give us a free or early copy. The review says so. A free copy never buys a better score or guaranteed coverage, and we do not take payment for reviews.</p>,
        },
        {
          id: 'embargo',
          title: 'Embargoes',
          body: <p>We honour agreed release embargoes so reviewers have time with a game. We don’t accept terms that control what we say or what score we give.</p>,
        },
        {
          id: 'updates',
          title: 'Score updates',
          body: <p>A major patch or expansion can change a game enough to change our score, up or down. The review then shows a “Score Updated” notice with the original score, the new score and the reason. Small bug fixes don’t trigger a re-score.</p>,
        },
        {
          id: 'conflicts',
          title: 'Conflicts of interest',
          body: <p>Reviewers don’t review games where they have a personal, financial or professional tie, including past employment, close friendships or crowdfunding backing. Advertisers have no say in scores. Ads from automated networks are chosen by the network, so you may see one for a game we have reviewed.</p>,
        },
        {
          id: 'player',
          title: 'Player reviews',
          body: <p>Ratings and reviews from readers are their own opinions and are shown separately from our critic score. They follow the <Link href="/terms#rules">community rules</Link>, and you can report one that breaks them.</p>,
        },
        {
          id: 'contact',
          title: 'Questions and corrections',
          body: <p><Link href="/contact">Contact the editorial team</Link>. For factual errors, see the <Link href="/corrections">Corrections Policy</Link>.</p>,
        },
      ]}
    />
  );
}
