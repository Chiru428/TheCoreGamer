import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import PolicyPage from '@/components/legal/PolicyPage';

export const metadata = buildMeta({
  title: 'Terms of Service — TheCoreGamer',
  description: 'The rules for using TheCoreGamer.',
  url: '/terms',
});

export default function TermsPage() {
  return (
    <PolicyPage
      group="policies"
      current="/terms"
      title="Terms of Service"
      intro="The rules for using TheCoreGamer. By using the site you agree to these terms and to our Privacy Policy."
      updated="1 January 2027"
      highlights={[
        { title: 'Be decent', text: 'No harassment, hate, spam or cheating the system. Breaking the rules can cost you your account.' },
        { title: 'Your posts stay yours', text: 'You give us permission to show what you post on the site.' },
        { title: 'Opinions, not promises', text: 'Reviews and guides are our honest view. Check prices and details with the store.' },
      ]}
      sections={[
        {
          id: 'who',
          title: 'Who can use the site',
          body: (
            <>
              <p>You must be at least <strong>13</strong>. If you are under 18, you need a parent or guardian’s permission.</p>
              <p>You can read the site without an account. Commenting, rating games and saving lists need one.</p>
            </>
          ),
        },
        {
          id: 'account',
          title: 'Your account',
          body: (
            <ul>
              <li>Give accurate details and keep your password to yourself. Two-factor sign-in is available in Settings.</li>
              <li>You are responsible for what happens under your account.</li>
              <li>Don’t impersonate anyone, or sell or hand over your account.</li>
              <li>If you think someone else has access, email <a href="mailto:support@thecoregamer.com">support@thecoregamer.com</a>.</li>
            </ul>
          ),
        },
        {
          id: 'content',
          title: 'What you post',
          body: (
            <>
              <p>You keep ownership of your comments, reviews, screenshots and lists. You give us a worldwide, free, non-exclusive licence to host, display, resize and share them as part of running and promoting the site.</p>
              <p>Only post what you have the right to post. We may remove content, and we are not obliged to publish it.</p>
            </>
          ),
        },
        {
          id: 'rules',
          title: 'Community rules',
          body: (
            <>
              <p>Do not:</p>
              <ul>
                <li>harass, threaten or bully anyone, or post hate speech;</li>
                <li>post sexual, illegal or violent content, or promote illegal activity;</li>
                <li>spam, advertise without permission or manipulate ratings and votes;</li>
                <li>post unmarked spoilers where a spoiler option is offered;</li>
                <li>upload malware, break into the site or scrape it without our written consent.</li>
              </ul>
              <p>Breaking these rules can lead to removal of content, a strike on your account, suspension or a ban. If you think we got it wrong, <Link href="/contact">tell us</Link> and we will look again.</p>
            </>
          ),
        },
        {
          id: 'ip',
          title: 'Our content',
          body: <p>Our articles, design and logos are protected by copyright and other laws. Link to us and quote short passages with credit. Don’t republish our work without written permission. Game names and artwork belong to their owners. To report infringement, see the <Link href="/dmca">DMCA Policy</Link>.</p>,
        },
        {
          id: 'links',
          title: 'Stores, links and ads',
          body: <p>We link to other sites and stores, and some links may earn us a commission (see the <Link href="/affiliate-disclosure">Affiliate Disclosure</Link>). Prices and availability change and come from third parties. Your purchase is with the store, under its terms. The site may also show advertising.</p>,
        },
        {
          id: 'ending',
          title: 'Closing an account',
          body: <p>You can delete your account under <Link href="/settings/security">Settings → Security</Link>. The <Link href="/privacy#retention">Privacy Policy</Link> explains what is removed and what stays. We may suspend or close accounts that break these terms.</p>,
        },
        {
          id: 'disclaimer',
          title: 'No warranty',
          body: <p>The site is provided “as is” and “as available”, without warranties of any kind. We don’t promise that it will always be up, error-free or secure. Reviews and scores are opinions at the time of writing, and guides may not match your game version.</p>,
        },
        {
          id: 'liability',
          title: 'Limits on our liability',
          body: (
            <>
              <p>As far as the law allows, we are not liable for indirect or consequential losses, including lost profits, data or saved games, arising from your use of the site.</p>
              <p>Our total liability is limited to the greater of what you paid us in the previous 12 months and US $100. Nothing here removes rights that the law does not allow us to remove.</p>
              <p>If your use of the site or your posts break these terms and someone makes a claim against us, you agree to cover our reasonable costs.</p>
            </>
          ),
        },
        {
          id: 'law',
          title: 'Law and disputes',
          body: (
            <>
              <p>The laws of the United States apply. Please contact us first so we can try to resolve a problem. If we can’t, disputes go to binding arbitration under the rules of the American Arbitration Association, in English, brought individually and not as a class action.</p>
              <p>Either side may still ask a court for urgent relief. Consumer protections where you live continue to apply.</p>
            </>
          ),
        },
        {
          id: 'changes',
          title: 'Changes and contact',
          body: <p>We may update these terms and will change the date above when we do. Continuing to use the site means you accept the new version. Questions go to <a href="mailto:legal@thecoregamer.com">legal@thecoregamer.com</a>.</p>,
        },
      ]}
    />
  );
}
