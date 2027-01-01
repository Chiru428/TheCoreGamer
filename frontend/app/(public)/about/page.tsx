import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import PolicyPage from '@/components/legal/PolicyPage';
import ScoreScale from '@/components/legal/ScoreScale';

export const metadata = buildMeta({
  title: 'About TheCoreGamer',
  description: 'TheCoreGamer is an independent gaming site with reviews, guides, news and deals.',
  url: '/about',
});

export default function AboutPage() {
  return (
    <PolicyPage
      group="company"
      current="/about"
      title="About TheCoreGamer"
      intro="An independent gaming site for people who want a straight answer: is this game worth your time and money?"
      highlights={[
        { title: 'Reviews', text: 'Scores out of 10 with the platforms we played on.' },
        { title: 'Guides and news', text: 'Help when you’re stuck, and what’s happening in games.' },
        { title: 'Your say', text: 'Rate games, write reviews, keep lists and join the comments.' },
      ]}
      sections={[
        {
          id: 'mission',
          title: 'What we stand for',
          body: (
            <>
              <p>Players deserve honest, careful coverage. We don’t take payment for reviews, and publishers don’t decide what we cover or how we score it.</p>
              <p>When we earn money from store links or show sponsored content, <Link href="/affiliate-disclosure">we say so</Link>.</p>
            </>
          ),
        },
        {
          id: 'scores',
          title: 'What our scores mean',
          body: (
            <>
              <p>The full method is in our <Link href="/review-policy">Review Policy</Link>.</p>
              <ScoreScale />
            </>
          ),
        },
        {
          id: 'standards',
          title: 'Our standards',
          body: (
            <ul>
              <li>Free review copies are disclosed on the review.</li>
              <li>Score changes are shown with the reason.</li>
              <li>Errors are fixed under our <Link href="/corrections">Corrections Policy</Link>.</li>
              <li>Your data is handled as set out in our <Link href="/privacy">Privacy Policy</Link>.</li>
            </ul>
          ),
        },
        {
          id: 'touch',
          title: 'Get in touch',
          body: <p>Tips, feedback or a correction? <Link href="/contact">Contact us</Link>. Brands can read about <Link href="/advertise">advertising</Link>.</p>,
        },
      ]}
    />
  );
}
