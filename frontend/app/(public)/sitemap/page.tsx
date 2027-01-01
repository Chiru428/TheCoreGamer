import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import PageShell, { AccentBar, GIBSON, PANEL } from '@/components/legal/PageShell';

export const metadata = buildMeta({ title: 'Site Map — TheCoreGamer', description: 'Every main section of TheCoreGamer.', url: '/sitemap' });

const GROUPS: { title: string; links: [string, string][] }[] = [
  { title: 'Read', links: [['News', '/news'], ['Reviews', '/reviews'], ['Guides', '/guides'], ['Lists', '/lists'], ['Opinions', '/opinions'], ['Deals', '/deals']] },
  { title: 'Explore', links: [['Games', '/games'], ['Platforms', '/platforms'], ['Series', '/series'], ['Awards', '/awards'], ['Search', '/search']] },
  { title: 'Company', links: [['About', '/about'], ['Contact', '/contact'], ['Advertise', '/advertise']] },
  { title: 'Policies', links: [['Privacy Policy', '/privacy'], ['Terms of Service', '/terms'], ['DMCA', '/dmca'], ['Affiliate Disclosure', '/affiliate-disclosure'], ['Review Policy', '/review-policy'], ['Corrections', '/corrections']] },
  { title: 'Feeds', links: [['All articles (RSS)', '/rss.xml'], ['Reviews (RSS)', '/rss/reviews.xml'], ['News (RSS)', '/rss/news.xml'], ['Guides (RSS)', '/rss/guides.xml'], ['Deals (RSS)', '/rss/deals.xml']] },
];

export default function SiteMapPage() {
  return (
    <PageShell group="company" current="/sitemap" title="Site Map" intro="Everything on TheCoreGamer, in one place.">
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GROUPS.map(({ title, links }) => (
          <section key={title} className={`${PANEL} p-6`}>
            <AccentBar />
            <h2 className="mb-3 text-[21px] font-bold text-text-primary" style={GIBSON}>{title}</h2>
            <ul>
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className="block py-1.5 text-[16px] text-text-muted transition-colors hover:text-(--brand-green)">{label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
