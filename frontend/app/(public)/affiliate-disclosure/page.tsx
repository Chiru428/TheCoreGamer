import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import PolicyPage from '@/components/legal/PolicyPage';

export const metadata = buildMeta({
  title: 'Affiliate Disclosure — TheCoreGamer',
  description: 'How store links may earn TheCoreGamer a commission, and why that does not affect our coverage.',
  url: '/affiliate-disclosure',
});

export default function AffiliateDisclosurePage() {
  return (
    <PolicyPage
      group="policies"
      current="/affiliate-disclosure"
      title="Affiliate Disclosure"
      intro="Some links to stores may earn us a commission if you buy something. Here is how that works."
      updated="1 January 2027"
      highlights={[
        { title: 'No extra cost', text: 'You pay the same price whether or not you use our link.' },
        { title: 'No bought scores', text: 'Commission plays no part in what we cover or how we score it.' },
        { title: 'Your choice', text: 'You are always free to go to the store yourself.' },
      ]}
      sections={[
        {
          id: 'how',
          title: 'How it works',
          body: <p>Reviews, game pages, guides and deals can include links to stores. Where a link is an affiliate link and you buy something after following it, the store or its affiliate network may pay us a commission. We make this disclosure in line with the US Federal Trade Commission’s guidance on endorsements.</p>,
        },
        {
          id: 'tracking',
          title: 'What we track',
          body: <p>When you follow a price or deal link we record the click, and we may add tags to the address (such as <strong>utm_source=thecoregamer</strong>) so the store can see it came from us. The <Link href="/privacy#collect">Privacy Policy</Link> lists what is recorded.</p>,
        },
        {
          id: 'independence',
          title: 'Editorial independence',
          body: <p>Our writers choose games and products on their merit and on what readers want. A game is not reviewed, recommended or scored differently because a link to it can earn money. Sponsored content, when we publish it, is labelled as sponsored.</p>,
        },
        {
          id: 'questions',
          title: 'Questions',
          body: <p>If something looks like advertising that isn’t labelled, <Link href="/contact">tell us</Link>. Our <Link href="/review-policy">Review Policy</Link> explains how we handle review copies and scores.</p>,
        },
      ]}
    />
  );
}
