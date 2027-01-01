import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import PolicyPage from '@/components/legal/PolicyPage';

export const metadata = buildMeta({
  title: 'Corrections Policy — TheCoreGamer',
  description: 'How TheCoreGamer handles factual errors, corrections and retractions.',
  url: '/corrections',
});

export default function CorrectionsPage() {
  return (
    <PolicyPage
      group="policies"
      current="/corrections"
      title="Corrections Policy"
      intro="We get things wrong sometimes. When we do, we fix it and say so."
      updated="1 January 2027"
      highlights={[
        { title: 'Tell us', text: 'Send the article link, what is wrong and where we can check it.' },
        { title: 'Quick reply', text: 'We aim to acknowledge reports within 48 hours on business days.' },
        { title: 'Open fixes', text: 'Corrections that change the meaning are noted on the article.' },
      ]}
      sections={[
        {
          id: 'report',
          title: 'Report an error',
          body: (
            <>
              <p>Use the <Link href="/contact">contact page</Link> and include:</p>
              <ul>
                <li>the link to the article;</li>
                <li>what you believe is wrong;</li>
                <li>a source or other evidence, if you have one.</li>
              </ul>
            </>
          ),
        },
        {
          id: 'timing',
          title: 'How fast we act',
          body: <p>We aim to acknowledge reports within <strong>48 hours</strong> on business days and to handle urgent errors the same day. Checks that need sources can take up to five business days.</p>,
        },
        {
          id: 'shown',
          title: 'How corrections appear',
          body: (
            <ul>
              <li><strong>Typos and small slips</strong> are fixed in the text.</li>
              <li><strong>Factual errors</strong> are fixed, with a note saying what changed and when.</li>
              <li><strong>Errors that change the meaning or conclusion</strong> get a clear notice on the article.</li>
              <li><strong>New information</strong>, such as a patch or a new release date, is marked as an update rather than a correction.</li>
            </ul>
          ),
        },
        {
          id: 'retraction',
          title: 'Retractions',
          body: <p>If an article is so wrong that fixing it is not enough, for example through fabrication or plagiarism, we withdraw it and explain why.</p>,
        },
        {
          id: 'disputes',
          title: 'Disagreements with a review',
          body: <p>A different opinion is not an error, but we welcome it in the comments. See the <Link href="/review-policy">Review Policy</Link> for how scores can change.</p>,
        },
      ]}
    />
  );
}
