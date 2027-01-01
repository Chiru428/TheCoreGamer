import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import PageShell, { AccentBar, GIBSON, PANEL } from './PageShell';

export interface PolicySection {
  id: string;
  title: string;
  body: ReactNode;
}

type PolicyPageProps = Omit<ComponentProps<typeof PageShell>, 'children'> & {
  /** Plain-language summary shown as cards above the full text. */
  highlights?: { title: string; text: string }[];
  sections: PolicySection[];
};

// Lets each page write plain <p>, <ul> and <a> inside its sections.
const PROSE =
  'text-[16px] leading-[1.75] text-text-muted md:text-[17px] [&_a]:font-medium [&_a]:text-(--brand-green) [&_a]:underline [&_a]:underline-offset-2 [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_li]:mt-2 [&_p+p]:mt-4 [&_strong]:font-semibold [&_strong]:text-text-primary [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul+p]:mt-4';

function Contents({ sections }: { sections: PolicySection[] }) {
  return (
    <ol className="space-y-1">
      {sections.map(({ id, title }, index) => (
        <li key={id}>
          <a href={`#${id}`} className="flex gap-2.5 rounded-lg px-2 py-1.5 text-[14px] leading-snug text-text-muted transition-colors hover:bg-(--brand-green)/10 hover:text-(--brand-green)">
            <span className="w-5 shrink-0 text-text-dim">{index + 1}.</span>
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** A long policy: summary cards, a table of contents, and numbered sections. */
export default function PolicyPage({ highlights, sections, ...shell }: PolicyPageProps) {
  return (
    <PageShell {...shell}>
      {highlights && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {highlights.map(({ title, text }) => (
            <li key={title} className={cn(PANEL, 'p-5')}>
              <p className="text-[17px] font-bold text-text-primary" style={GIBSON}>{title}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-text-muted">{text}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 gap-8 lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
        <details className={cn(PANEL, 'mb-4 p-4 lg:hidden')}>
          <summary className="cursor-pointer text-[15px] font-bold text-text-primary">On this page</summary>
          <div className="mt-3"><Contents sections={sections} /></div>
        </details>
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
            <p className="mb-2 px-2 text-[12px] font-bold uppercase tracking-[2px] text-text-dim">On this page</p>
            <Contents sections={sections} />
          </nav>
        </aside>

        <article className={cn(PANEL, 'px-5 py-7 md:px-10 md:py-9')}>
          <AccentBar />
          {sections.map(({ id, title, body }, index) => (
            <section key={id} id={id} className="border-border py-7 first-of-type:pt-0 last-of-type:pb-0 not-first-of-type:border-t">
              <h2 className="mb-3 text-[21px] font-bold leading-snug text-text-primary md:text-[25px]" style={GIBSON}>
                {index + 1}. {title}
              </h2>
              <div className={PROSE}>{body}</div>
            </section>
          ))}
        </article>
      </div>
    </PageShell>
  );
}
