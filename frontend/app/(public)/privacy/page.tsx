import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import PolicyPage from '@/components/legal/PolicyPage';

export const metadata = buildMeta({ title: 'Privacy Policy', description: 'What TheCoreGamer collects, why, and how to control it.', url: '/privacy' });

const MAIL = <a href="mailto:privacy@thecoregamer.com">privacy@thecoregamer.com</a>;

export default function PrivacyPage() {
  return (
    <PolicyPage
      group="policies"
      current="/privacy"
      title="Privacy Policy"
      intro="What we collect when you use TheCoreGamer, why we collect it, who helps us process it, and how you stay in control."
      updated="1 January 2027"
      highlights={[
        { title: 'We don’t sell your data', text: 'We use it to run the site, keep accounts safe and understand what people read.' },
        { title: 'You choose the extras', text: 'Analytics and ad slots stay off until you turn them on, and you can change your mind.' },
        { title: 'Take it or remove it', text: 'Download a copy of your account data or delete your account from Settings.' },
      ]}
      sections={[
        {
          id: 'collect',
          title: 'What we collect',
          body: (
            <>
              <h3>Things you give us</h3>
              <ul>
                <li><strong>Account:</strong> display name, username, email address, password (stored only as a one-way hash), and an avatar and bio if you add them.</li>
                <li><strong>What you post:</strong> comments, game ratings and reviews, screenshots, reading lists and bookmarks.</li>
                <li><strong>Newsletter:</strong> your email address and whether you have confirmed or unsubscribed.</li>
                <li><strong>Contact form:</strong> your name, email address and message, which are emailed to us.</li>
              </ul>
              <h3>Things recorded as you use the site</h3>
              <ul>
                <li><strong>Sign-in and device details:</strong> your browser, a shortened IP address and the country it points to, so you can review your sessions and we can warn you about a new device.</li>
                <li><strong>Reading activity:</strong> view counts, and for signed-in readers a list of recently viewed articles (the latest 50).</li>
                <li><strong>Searches:</strong> the terms you type, used to return results and to see what we are missing.</li>
                <li><strong>Store link clicks:</strong> the store and link, the page you came from, your IP address and browser, and your account if you are signed in.</li>
                <li><strong>Push notifications:</strong> a subscription address for your browser, only if you turn them on.</li>
              </ul>
              <h3>Social sign-in</h3>
              <p>If you use Google, Discord or Steam, we receive your account identifier with that service and, where it provides them, your name, picture and email address. We never see your password there.</p>
            </>
          ),
        },
        {
          id: 'use',
          title: 'Why we use it',
          body: (
            <ul>
              <li><strong>To provide what you asked for:</strong> your account, comments, lists, notifications and emails such as verification and password reset.</li>
              <li><strong>To keep the site safe:</strong> stopping spam and abuse, limiting repeated requests and moderating content.</li>
              <li><strong>To improve the site:</strong> seeing which pages and searches work, and fixing errors.</li>
              <li><strong>With your consent:</strong> analytics, advertising, the newsletter and push notifications.</li>
            </ul>
          ),
        },
        {
          id: 'public',
          title: 'What other people can see',
          body: <p>Your display name, username, avatar, bio, comments, game reviews, screenshots and any list you make public are visible to anyone. Your email address and password are never shown.</p>,
        },
        {
          id: 'services',
          title: 'Services that help us',
          body: (
            <>
              <p>These companies process data for us, or receive it because part of a page comes from them:</p>
              <ul>
                <li><strong>Database, hosting and caching</strong> providers, including Supabase and Upstash, store and serve the site.</li>
                <li><strong>Cloudinary</strong> stores uploaded images.</li>
                <li><strong>Resend</strong> delivers our emails.</li>
                <li><strong>ip-api.com</strong> may receive your IP address when you sign in, to work out the country.</li>
                <li><strong>Algolia</strong> powers search.</li>
                <li><strong>Sentry</strong> receives error and performance reports.</li>
                <li><strong>Google Fonts and Adobe Fonts</strong> supply typefaces, so your browser contacts them when pages load.</li>
                <li><strong>YouTube</strong> plays embedded videos and may set its own cookies on pages that include one.</li>
                <li><strong>Google Analytics 4</strong> and <strong>Microsoft Clarity</strong>, only if you allow analytics. Clarity records clicks, scrolling and session replays. Analytics data is kept for 14 months (Google) and 13 months (Microsoft).</li>
                <li><strong>Google AdSense</strong>, described below.</li>
              </ul>
              <p>Some of these companies are outside your country, including in the United States.</p>
            </>
          ),
        },
        {
          id: 'cookies',
          title: 'Cookies and your choices',
          body: (
            <>
              <p><strong>Necessary</strong> cookies and browser storage keep you signed in, protect forms, and remember your theme and consent choice. The site cannot work without them.</p>
              <p><strong>Analytics</strong> and <strong>advertising</strong> are off until you allow them. Change your choice at any time with “Cookie Settings” in the footer. We ask again after 12 months.</p>
            </>
          ),
        },
        {
          id: 'ads',
          title: 'Advertising',
          body: (
            <>
              <p>When advertising is running, ad spaces are filled only if you turn on advertising. Google’s ad script can still load with the page before you choose, which means Google receives your IP address and browser details.</p>
              <p>Google and its partners may use cookies to show ads based on your visits here and elsewhere. You can manage this in <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or at <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>, and read <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from sites that use its services</a>.</p>
            </>
          ),
        },
        {
          id: 'retention',
          title: 'How long we keep it, and deleting your account',
          body: (
            <>
              <p>We keep account data while your account exists. You can delete your account under <Link href="/settings/security">Settings → Security</Link>. If you only use social sign-in, set a password there first.</p>
              <h3>Removed straight away</h3>
              <ul>
                <li>Your email address, name, username, avatar, bio and password.</li>
                <li>Your bookmarks, reading lists, recently viewed articles and push subscriptions.</li>
                <li>Your sign-in history, linked social sign-in and two-factor settings.</li>
              </ul>
              <h3>Kept, without your name or email</h3>
              <ul>
                <li>Comments, game reviews, ratings and screenshots stay, shown as from a deleted user. Delete any comments or reviews you don’t want kept before closing your account.</li>
                <li>Some records, such as moderation decisions and store link clicks, may remain. Email us if you want them erased.</li>
              </ul>
              <p>After you unsubscribe from the newsletter we keep your address marked as unsubscribed, so we don’t email you again. Ask us if you want it erased.</p>
            </>
          ),
        },
        {
          id: 'rights',
          title: 'Your rights',
          body: (
            <>
              <p>Depending on where you live, including the EEA, UK and Switzerland, you can ask to see, correct, export or erase your data, object to how we use it, and withdraw consent. You can also complain to your data protection authority.</p>
              <p><Link href="/settings/security">Settings → Security</Link> lets you download your profile, comments, ratings, bookmarks, lists, notifications and reactions. For anything else, email {MAIL}.</p>
            </>
          ),
        },
        {
          id: 'children',
          title: 'Children',
          body: <p>TheCoreGamer is not for children under 13, and we don’t knowingly collect their data. If you believe a child has given us personal information, email {MAIL} and we will remove it.</p>,
        },
        {
          id: 'changes',
          title: 'Changes and contact',
          body: <p>When this policy changes we update the date at the top, and tell you about significant changes on the site or by email. Questions go to {MAIL}.</p>,
        },
      ]}
    />
  );
}
