/**
 * ContentTypeHeading
 * Shared heading card for all content-type listing pages (News, Reviews, etc.)
 */
import Link from 'next/link';

interface Props {
  title: string;
  description?: string;
  color?: string;
  preserveCase?: boolean;
  /** Sits beside the title on desktop and under it on smaller screens, e.g. a search field. */
  children?: React.ReactNode;
}

export default function ContentTypeHeading({ title, description, color, preserveCase = false, children }: Props) {
  const displayTitle = preserveCase ? title : title.charAt(0).toUpperCase() + title.slice(1).toLowerCase();

  return (
    // No overflow-hidden: a search field's results drop out below the card.
    <header className="relative w-full mb-6 md:mb-8 rounded-2xl border border-border bg-white dark:bg-(--bg2)">
      <div className="absolute inset-x-0 top-0 h-0.75 rounded-t-2xl bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
      <div className="flex flex-col gap-5 px-5 py-6 md:px-8 md:py-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.14em]" style={{ fontFamily: "'Gibson', sans-serif" }}>
            <Link href="/" className="text-[#f03a5f] hover:underline">Home</Link>
            <span className="text-text-muted opacity-50" aria-hidden>/</span>
            <span className="truncate text-text-muted">{displayTitle}</span>
          </nav>
          <h1
            className="text-3xl md:text-4xl lg:text-[44px]"
            style={{ fontFamily: "'Gibson', sans-serif", fontWeight: 900, lineHeight: 1.1, color: color || 'var(--text)' }}
          >
            {displayTitle}
          </h1>
          {description && (
            <p className="mt-2 max-w-155 text-[15px] md:text-[16px] font-bold leading-relaxed text-text-muted">{description}</p>
          )}
        </div>
        {children && <div className="w-full shrink-0 lg:w-90">{children}</div>}
      </div>
    </header>
  );
}
