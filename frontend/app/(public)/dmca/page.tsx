import { buildMeta } from '@/lib/seo';
import PolicyPage from '@/components/legal/PolicyPage';

export const metadata = buildMeta({
  title: 'DMCA Policy — TheCoreGamer',
  description: 'How to report copyright infringement on TheCoreGamer, and how to respond.',
  url: '/dmca',
});

const MAIL = <a href="mailto:dmca@thecoregamer.com">dmca@thecoregamer.com</a>;

export default function DMCAPage() {
  return (
    <PolicyPage
      group="policies"
      current="/dmca"
      title="Copyright and DMCA"
      intro="If something on TheCoreGamer uses your work without permission, tell us and we will look into it."
      updated="1 January 2027"
      highlights={[
        { title: 'Where to write', text: 'dmca@thecoregamer.com, with “DMCA Notice” in the subject.' },
        { title: 'What to include', text: 'Your work, the link to the copy, your contact details and two statements.' },
        { title: 'Disagree?', text: 'If your content was removed by mistake, you can send a counter-notice.' },
      ]}
      sections={[
        {
          id: 'notice',
          title: 'Report infringement',
          body: (
            <>
              <p>Email {MAIL} with all of the following:</p>
              <ul>
                <li>a description of the copyrighted work;</li>
                <li>the link to the material on our site;</li>
                <li>your full name, address, phone number and email;</li>
                <li>a statement that you believe in good faith the use is not authorised by the owner, its agent or the law;</li>
                <li>a statement that your notice is accurate and, under penalty of perjury, that you own the work or may act for the owner;</li>
                <li>your physical or electronic signature (typing your full name is enough).</li>
              </ul>
              <p>Knowingly making a false claim can make you liable for damages.</p>
            </>
          ),
        },
        {
          id: 'response',
          title: 'What happens next',
          body: (
            <ul>
              <li>We aim to acknowledge your notice within 2 business days.</li>
              <li>If it is complete, we remove or disable the material.</li>
              <li>We tell the person who posted it, share your notice with them and explain how to respond.</li>
              <li>If something is missing, we tell you what we need.</li>
            </ul>
          ),
        },
        {
          id: 'counter',
          title: 'Counter-notice',
          body: (
            <>
              <p>If your material was removed by mistake or misidentification, email {MAIL} with:</p>
              <ul>
                <li>what was removed and where it was;</li>
                <li>a statement under penalty of perjury that you believe in good faith it was removed by mistake;</li>
                <li>your full name, address, phone number and email;</li>
                <li>your consent to the jurisdiction of the US Federal District Court for your address (or, outside the US, any district where we may be found), and to accept service from the person who complained;</li>
                <li>your signature.</li>
              </ul>
              <p>We forward it to the complainant. Unless they tell us they have gone to court, we restore the material 10 to 14 business days later.</p>
            </>
          ),
        },
        {
          id: 'repeat',
          title: 'Repeat infringers',
          body: <p>We close the accounts of repeat infringers, generally after two or more valid notices in 12 months, and may act sooner in serious cases.</p>,
        },
        {
          id: 'scope',
          title: 'Our own articles',
          body: <p>For concerns about images or text in articles we published ourselves, email {MAIL} or <a href="mailto:legal@thecoregamer.com">legal@thecoregamer.com</a>.</p>,
        },
      ]}
    />
  );
}
