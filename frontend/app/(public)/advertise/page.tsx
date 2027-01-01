import { Check } from 'lucide-react';
import { buildMeta } from '@/lib/seo';
import PageShell, { AccentBar, GIBSON, PANEL } from '@/components/legal/PageShell';
import { AUTH_BUTTON } from '@/components/auth/AuthFields';
import { cn } from '@/lib/utils';

export const metadata = buildMeta({
  title: 'Advertise with TheCoreGamer',
  description: 'Newsletter sponsorships and custom campaigns on TheCoreGamer.',
  url: '/advertise',
});

const MAIL = 'partnerships@thecoregamer.com';

const PACKAGES = [
  { name: 'Standard', price: '$199', unit: 'per send', features: ['A sponsored section in one newsletter', 'Headline, text and button', 'Sent to all confirmed subscribers'] },
  { name: 'Featured', price: '$499', unit: '3 sends a month', featured: true, features: ['A sponsored section in three newsletters', 'Featured image, headline, text and button', 'Optional targeting by genre or platform'] },
  { name: 'Premium', price: '$1,499', unit: 'per month', features: ['A sponsored section in every weekly newsletter', 'Top placement and help with the creative', 'Report with open and click rates'] },
];

const STEPS = [
  { title: 'Tell us your goal', text: 'What you are promoting, who it is for, your dates and budget.' },
  { title: 'We suggest a plan', text: 'A package or a custom idea, with audience figures to go with it.' },
  { title: 'Approve and launch', text: 'You check the sponsored copy before it goes out.' },
];

const HEADING = 'mt-10 mb-4 text-[25px] font-bold text-text-primary';

export default function AdvertisePage() {
  return (
    <PageShell group="company" current="/advertise" title="Advertise with Us" intro="Reach people who play, through our newsletter or a campaign built around your release.">
      <h2 className={HEADING} style={GIBSON}>Newsletter sponsorship</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {PACKAGES.map(({ name, price, unit, features, featured }) => (
          <div key={name} className={cn(PANEL, 'flex flex-col p-6', featured && 'border-(--brand-green) dark:border-(--brand-green)')}>
            {featured && <AccentBar />}
            <p className="text-[13px] font-bold uppercase tracking-[2px] text-text-dim">{name}</p>
            <p className="mt-2 text-[36px] font-bold leading-none text-text-primary" style={GIBSON}>{price}</p>
            <p className="mt-1 text-[14px] text-text-dim">{unit}</p>
            <ul className="mt-5 space-y-2.5">
              {features.map((feature) => (
                <li key={feature} className="flex gap-2.5 text-[15px] leading-snug text-text-muted">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-green)" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className={HEADING} style={GIBSON}>How it works</h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className={cn(PANEL, 'p-6')}>
            <p className="text-[28px] font-bold text-(--brand-green)" style={GIBSON}>{index + 1}</p>
            <p className="mt-1 text-[17px] font-bold text-text-primary">{title}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-text-muted">{text}</p>
          </li>
        ))}
      </ol>

      <div className={cn(PANEL, 'mt-10 px-6 py-8 text-center md:px-10')}>
        <AccentBar />
        <h2 className="text-[25px] font-bold text-text-primary" style={GIBSON}>Start a conversation</h2>
        <p className="mx-auto mt-2 max-w-[60ch] text-[16px] leading-relaxed text-text-muted">
          Sponsored content is always labelled, and sponsorship never affects review scores.
        </p>
        <a href={`mailto:${MAIL}`} className={cn(AUTH_BUTTON, 'mx-auto mt-5 max-w-80')}>Email our partnerships team</a>
        <p className="mt-3 break-all text-[14px] text-text-dim">{MAIL}</p>
      </div>
    </PageShell>
  );
}
